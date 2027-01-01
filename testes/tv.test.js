'use strict';
/* Modo TV: a tela que todo mundo vê só recebe o que a mesa toda já pode saber. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./mesa');

const SEMPRE = ['t', 'tv', 'me', 'code', 'kind', 'phase', 'round', 'rounds', 'game', 'notice', 'url', 'host', 'cfg', 'players', 'caixa', 'rew', 'sides'];
const PESSOA = ['id', 'name', 'g', 'av', 'skin', 'lk', 'nohat', 'cafe', 'score', 'wins', 'on', 'done', 'playing', 'tm'];
const GOLPE = ['et', 'k', 'vez', 'order', 'cartas', 'moedas', 'fam', 'lado', 'cofre', 'monte', 'chefe', 'trocaC', 'cop', 'ev', 'evn', 'mortos', 'volta1', 'jog', 'bloq', 'caida', 'por', 'ms', 'tempo', 'espera', 'quem', 'prova', 'barram'];
const RESULTADO = ['result', 'rated', 'tally', 'chosen', 'ended', 'quoted', 'owned', 'sorted', 'arted', 'espiado', 'exposto', 'campeao', 'tossiu', 'verdade', 'provou', 'bum', 'sentenca', 'perola', 'det_fim', 'pal_fim', 'esp_fim', 'per_fim', 'mim_fim', 'ct_match', 'dz_fim', 'mar_fim', 'dup_fim', 'quei_fim', 'tra_fim', 'cri_fim', 'sur_fim', 'g_fim', 'final',
  'sto_fim', 'lin_fim', 'pre_fim', 'cor_fim', 'cen_fim', 'mais_fim', 'boi_fim', 'qui_fim', 'ver_fim', 'lat_fim', 'cod_fim', 'fio_fim', 'dub_fim'];
// fases que a TV mostra com o jogo andando: o que quem está de fora vê nelas já é público. Entrou uma no jogo (tv: [...]), confira e ponha aqui
const VIVAS = ['mais_escolhe', 'mais_vira'];
// onde o celular de alguém guarda o que os outros não podem ler
const SEGREDOS = ['word', 'other', 'names', 'card', 'w', 'falsa', 'segredo', 'mao', 'crush', 'nova'];

/* Jogos novos e modos: o que o celular de cada um guarda e a mesa não pode ler, por fase. Uma lista de valores, procurados inteiros no que foi à TV. */
const letras = (s) => [s.meu, ...s.meu];
const palavras = (s) => [s.minhas, ...(s.minhas || []), s.cod, s.rasc];
const central = (s) => [s.painel, s.ordem];
const cartela = (s) => [s.said, s.cart, s.casa];
const GUARDA = {
  sto_escolhe: (s) => [s.meu], sto_escreve: letras, lin_poe: (s) => [s.linha], lin_vira: (s) => [s.linha],
  pre_papel: (s) => [s.w, s.papel], pre_pergunta: (s) => [s.w, s.papel], pre_voto: (s) => [s.w, s.papel],
  cor_aposta: (s) => [s.meu, s.final], cor_corre: (s) => [s.meu, s.final], cor_paga: (s) => [s.final], cen_pronto: central, cen_joga: central, cen_nivel: central,
  mais_escolhe: (s) => [s.eu], boi_escolhe: (s) => [s.mao], boi_mesa: (s) => [s.mao], qui_corredor: (s) => [s.meu], ver_escreve: (s) => [s.meu, ...(s.meu?.l || [])],
  cod_pista: palavras, cod_chute: palavras, cod_vira: palavras, fio_ve: (s) => [s.meus], fio_vez: (s) => [s.meus], fio_corta: (s) => [s.meus], dub_grava: (s) => [s.sons],
  inventa: (s) => [s.said], dup_escreve: cartela, dup_mesa: cartela,
};
// o que só existe na visão de quem joga: para quem está de fora, vem vazio
const SO_DE_QUEM_JOGA = ['meu', 'eu', 'mao', 'final', 'papel', 'w', 'minhas', 'cod', 'rasc', 'votos', 'chute', 'pode', 'painel', 'ordem', 'meus', 'linha', 'sons', 'certa', 'falsa'];
const vazio = (v) => !v || (typeof v === 'object' && Object.values(v).every(vazio));
function pedacos(v, out = new Set()) { // todo valor que existe dentro de v, em texto
  out.add(JSON.stringify(v));
  if (v && typeof v === 'object') for (const o of Object.values(v)) pedacos(o, out);
  return out;
}
function procuraNovos(msg, celulares, oQue) {
  const { t, code, kind, phase, url, cfg, players, notice, host, sides, ...resto } = msg, tem = pedacos(resto);
  for (const c of celulares) if (c.st.phase === msg.phase || (c.st.phase === 'cen_nivel' && msg.phase === 'cen_joga')) for (const v of GUARDA[c.st.phase]?.(c.st) || []) assert.ok(vazio(v) || !tem.has(JSON.stringify(v)), `${oQue}: ${JSON.stringify(v)} apareceu na TV`);
}

const tvs = (c) => c.msgs.filter((m) => m.t === 'state');
// garante que o servidor já leu tudo o que este aparelho mandou, e que já chegou o que ele enviou antes disso
async function passou(c) {
  const desde = c.msgs.length;
  c.manda({ t: 'ping' });
  await c.espera(() => c.msgs.slice(desde).some((x) => x.t === 'pong'));
}
async function fase(c, msg, pronto) {
  c.manda(msg);
  await c.espera(() => pronto(c.st));
}
async function mesa(n) {
  const m = await abre(), a = await m.entra('Ana'), todos = [a];
  for (let i = 1; i < n; i++) todos.push(await m.entra('Pessoa ' + i, a.code));
  await a.espera((c) => c.st.players.length === n);
  return { a, todos, m, sai: (...mais) => Promise.all([...todos, ...mais].map((c) => c.sai())) };
}
async function liga(m, code) {
  const tv = await m.tv(code);
  await tv.espera(() => tv.st);
  return tv;
}

// as palavras de um valor qualquer, para procurar no que foi à TV
function textos(v, out) {
  if (typeof v === 'string') { if (v.length >= 3) out.add(v); } else if (v && typeof v === 'object') for (const o of Object.values(v)) textos(o, out);
  return out;
}
function confereTv(msg, celulares, oQue) {
  for (const p of msg.players) assert.deepEqual(Object.keys(p).filter((k) => !PESSOA.includes(k)), [], `${oQue}: pessoa`);
  assert.equal(msg.me, '', oQue);
  for (const k of ['isAdmin', 'botAuto', 'botCount', 'myVote', 'words', 'ideas']) assert.ok(!msg[k] || msg[k].length === 0, `${oQue}: ${k}`);
  assert.equal(!!msg.resultado, RESULTADO.includes(msg.phase), `${oQue}: marca de resultado`);
  if (msg.resultado) return;
  assert.equal(!!msg.vivo, VIVAS.includes(msg.phase), `${oQue}: marca de jogo ao vivo`);
  procuraNovos(msg, celulares, oQue);
  if (msg.vivo) return assert.deepEqual(SO_DE_QUEM_JOGA.filter((k) => !vazio(msg[k])), [], `${oQue}: coisa de quem joga`);
  const pode = [...SEMPRE, ...(msg.phase === 'lobby' ? ['sorteio'] : []), 'vezDe', 'ms', 'tempo', ...(msg.kind === 'golpe' && msg.phase === 'g_jogo' ? GOLPE : [])];
  assert.deepEqual(Object.keys(msg).filter((k) => !pode.includes(k)), [], `${oQue}: chave fora da lista`);
  for (const c of Object.values(msg.cartas || {})) for (const carta of c) if (!carta.up) assert.equal(carta.c, null, `${oQue}: carta fechada com nome`);
  const segredos = new Set();
  for (const c of celulares) for (const k of SEGREDOS) textos(c.st[k], segredos);
  const { cfg, kind, phase, url, code, players, sides, cartas, fam, ev, jog, bloq, ...resto } = msg; // o que sobra não tem por que citar nada disso
  const ida = JSON.stringify([...textos(resto, new Set())]); // só os valores: a carta "Caixa" não é a chave "caixa"
  for (const s of segredos) assert.equal(ida.includes(JSON.stringify(s).slice(1, -1)), false, `${oQue}: "${s}" apareceu na TV`);
}

// o que só o toque de alguém destrava; o resto anda com "seguir sem esperar" de quem comanda
function jogaFase(c) {
  const s = c.st, eu = s.me, manda = c.manda;
  switch (s.phase) {
    case 'trial': return manda({ t: 'accuse', target: s.alive[0] });
    case 'judge': return manda({ t: 'judge', v: 'sim' });
    case 'lance': return s.cur === eu && manda(s.bids.length ? { t: 'naovai', at: s.bids.length } : { t: 'lance', n: 1, at: 0 });
    case 'acende': return s.cur === eu && manda({ t: 'acende' });
    case 'dica': return s.chief?.[s.vez] === eu && manda({ t: 'dica', w: 'zzz', n: 1 });
    case 'aponta': return manda({ t: 'aponta', i: s.o.findIndex((o) => !o), at: s.last?.n || 0 });
    case 'vai': return s.who === eu && manda({ t: 'valendo' });
    case 'fala': return s.kind === 'tempos' && s.who === eu && manda({ t: 'carta', at: s.n, v: 'sim' });
    case 'ct_idade': manda({ t: 'ctIdade', v: 's' }); return manda({ t: 'ctIdade', par: 'mix' });
    case 'mar_escreve': case 'quei_dica': return manda({ t: 'tu_diz', l: ['zebra', 'jiló', 'tambor'] });
    case 'cri_ficha': return manda({ t: 'cri_resp', v: s.qs.map(() => 0) });
  }
}

// o lance de cada um nos jogos novos. Quem é chamado não é a mesa toda: se todos jogassem, a fase fecharia antes de dar para procurar
function jogaNovo(c, k) {
  const s = c.st, manda = c.manda, tres = ['zebra', 'jiló', 'tambor'];
  switch (s.phase) {
    case 'sto_escolhe': return manda({ t: 'sto_marca', nova: `Coisa ${k}`, l: [] });
    case 'sto_escreve': return manda({ t: 'sto_rasc', l: s.cats.map((_, i) => `${s.letra}aba${i}x${k}`) });
    case 'lin_poe': return manda({ t: 'lin_poe', at: 0, n: s.n });
    case 'cor_aposta': return manda({ t: 'cor_joga', tipo: k % 2 ? 'final' : 'volta', v: k % 5, n: s.volta });
    case 'mais_escolhe': return manda({ t: 'mais_quer', v: 'para', n: s.vez });
    case 'boi_escolhe': return manda({ t: 'boi_carta', c: s.mao[0], n: s.vez });
    case 'qui_pergunta': return manda({ t: 'qui_resp', v: k % 4, n: s.passo });
    case 'qui_corredor': return manda({ t: 'qui_marca', l: [true, k % 2 === 0, false], n: s.passo });
    case 'ver_escreve': return manda({ t: 'ver_diz', l: tres.map((w, i) => `Eu já comi ${w} ${k} ${i}`), falsa: 1 });
    case 'ver_vota': return manda({ t: 'ver_chuta', v: k % 3, n: s.n });
    case 'cod_pista': return s.cod && manda({ t: 'cod_rasc', n: s.n, l: tres });
    case 'dup_escreve': return manda({ t: 'tu_diz', l: tres, c: [0, 4, 8] });
    case 'inventa': return manda({ t: 'inventa', text: `mentira cabeluda ${k}` });
    case 'dub_grava': return s.momentos.forEach((m) => manda({ t: 'dub_som', k: m, pronto: (k + m) % 12, n: s.n }));
  }
}

test('a TV não conta como pessoa', async () => {
  const { a, m, sai } = await mesa(2);
  const tv = await liga(m, a.code);
  assert.deepEqual(tv.msgs[0], { t: 'tv', code: a.code, ver: tv.msgs[0].ver });
  assert.ok(tv.msgs[0].ver);
  assert.equal(tv.st.players.length, 2);
  assert.equal(tv.st.tv, true);
  assert.equal(tv.st.host, a.st.me);
  assert.equal(a.st.players.length, 2);
  await sai(tv);
});

test('sala que não existe avisa, e cabem no máximo 4 TVs por sala', async () => {
  const { a, m, sai } = await mesa(1);
  const nada = await m.tv('ZZZZ');
  assert.equal(nada.msgs[0].text, 'Não achei essa sala. Confira as 4 letras.');
  const quatro = [];
  for (let i = 0; i < 4; i++) quatro.push(await liga(m, a.code));
  const quinta = await m.tv(a.code);
  assert.equal(quinta.msgs[0].t, 'error');
  await quatro[0].sai();
  await passou(a);
  const outra = await liga(m, a.code);
  await sai(nada, quinta, outra, ...quatro);
});

test('com a TV, o som sai dela; sem ela, volta a quem comanda', async () => {
  const { a, todos, m, sai } = await mesa(2);
  assert.equal(a.st.caixa, true);
  const tv = await liga(m, a.code);
  await a.espera((c) => c.st.caixa === false);
  assert.equal(tv.st.caixa, true);
  assert.equal(todos[1].st.caixa, false);
  await tv.sai();
  await a.espera((c) => c.st.caixa === true);
  assert.equal(todos[1].st.caixa, false);
  await sai();
});

test('a TV não manda nada e não abre joguinho', async () => {
  const { a, todos, m, sai } = await mesa(3);
  const tv = await liga(m, a.code);
  await passou(a);
  const antes = a.msgs.length;
  for (const o of [{ t: 'start' }, { t: 'kind', kind: 'nota' }, { t: 'voto', kind: 'nota' }, { t: 'kick', id: todos[1].st.me }, { t: 'toss', target: a.st.me, k: 'neve' }, { t: 'emote', k: 'rindo' }, { t: 'esp', do: 'entra', k: 'bola' }, { t: 'pics', ids: [] }]) tv.manda(o);
  await passou(tv);
  await passou(a);
  assert.deepEqual(a.msgs.slice(antes).filter((x) => x.t !== 'pong'), []);
  assert.equal(tv.msgs.some((x) => ['gone', 'error', 'esp', 'pics'].includes(x.t)), false);
  await sai(tv);
});

test('a TV vê o arremesso e o emote; no Cidade Dorme em andamento o emote não vai', async () => {
  const { a, todos, m, sai } = await mesa(6), b = todos[1];
  const tv = await liga(m, a.code);
  a.manda({ t: 'toss', target: b.st.me, k: 'neve' });
  await tv.espera(() => tv.msgs.some((x) => x.t === 'toss' && x.to === b.st.me));
  b.manda({ t: 'emote', k: 'rindo' });
  await tv.espera(() => tv.msgs.some((x) => x.t === 'emote' && x.from === b.st.me));
  await fase(a, { t: 'kind', kind: 'cidade' }, (s) => s.kind === 'cidade');
  await fase(a, { t: 'start' }, (s) => s.phase === 'reveal');
  const antes = tv.msgs.length;
  await new Promise((ok) => setTimeout(ok, 1750)); // o intervalo entre um emote e outro
  b.manda({ t: 'emote', k: 'rindo' });
  await passou(b);
  await passou(tv);
  assert.equal(tv.msgs.slice(antes).some((x) => x.t === 'emote'), false);
  await sai(tv);
});

test('jogo ou fase que ninguém listou só manda o básico', () => {
  const visaoTv = require('../tv.js');
  const base = () => ({ t: 'state', code: 'ABCD', kind: 'x', phase: 'p', round: 1, rounds: 2, game: 1, notice: null, url: 'u', host: 'h', cfg: {}, players: [{ id: 'h', name: 'Ana', done: true, papel: 'segredo' }], segredo: 'x' });
  const visao = () => ({ word: 'segredo', ms: 10, tempo: 5, prox: {}, delta: {} });
  const basico = ['caixa', 'cfg', 'code', 'game', 'host', 'kind', 'me', 'notice', 'phase', 'players', 'round', 'rounds', 't', 'tv', 'url'];
  for (const [kind, phase] of [['jogo_novo', 'tally'], ['jogo_novo', 'final'], ['jogo_novo', 'inventada'], ['impostor', 'inventada'], ['golpe', 'inventada']]) {
    const v = visaoTv({ kind, phase, r: {} }, { base: () => ({ ...base(), kind, phase }), visao });
    assert.deepEqual(Object.keys(v).sort(), kind === 'impostor' || kind === 'golpe' ? [...basico, 'ms', 'tempo'].sort().filter((k) => k in v) : basico, `${kind} ${phase}`);
    assert.equal('word' in v || 'papel' in v.players[0], false, `${kind} ${phase}`);
    if (kind === 'jogo_novo') assert.equal(v.players[0].done, false, 'quem já terminou pode entregar um papel');
  }
});

test('visão que estoura não para a TV: vai só o básico', (t) => {
  const visaoTv = require('../tv.js');
  const erro = t.mock.method(console, 'error', () => {});
  const v = visaoTv({ kind: 'impostor', phase: 'result', r: {} }, { base: () => ({ code: 'ABCD', kind: 'impostor', phase: 'result', players: [] }), visao: () => { throw new Error('nó'); } });
  assert.equal(v.code, 'ABCD');
  assert.equal(erro.mock.callCount(), 1);
});

// uma partida de cada [jogo, ajustes], com n pessoas e uma TV ligada
async function partidas(t, n, quais, guardam) {
  let a = null;
  // o pavio da Bomba só acaba no relógio dele: aqui, em um instante
  const relogio = global.setTimeout;
  t.mock.method(global, 'setTimeout', (fn, ms, ...mais) => relogio(fn, ms >= 14000 && ms <= 60000 && a?.st.phase === 'acende' ? 150 : ms, ...mais));
  // um estouro na visão cai no básico e passaria batido: aqui ele derruba o teste
  const erro = t.mock.method(console, 'error', () => {});
  const sala = await mesa(n), { todos, m, sai } = sala;
  a = sala.a;
  const tv = await liga(m, a.code);
  await fase(a, { t: 'cfg', cfg: { write: false, own: false, temposOwn: false, chaveOwn: false, rounds: 1, voltas: 1, gPartidas: 1 } }, (s) => s.cfg.rounds === 1);
  const erros = [];
  let lidas = tv.msgs.length;
  const confere = (oQue) => {
    for (const msg of tv.msgs.slice(lidas)) if (msg.t === 'state') confereTv(msg, todos, `${oQue} ${msg.phase}`);
    lidas = tv.msgs.length;
  };
  const acabou = (p) => RESULTADO.includes(p), comSegredo = new Set();
  for (const [kind, modo] of quais) {
    await fase(a, { t: 'lobby', kind }, (s) => s.phase === 'lobby' && s.kind === kind);
    for (const k in modo) await fase(a, { t: 'cfg', cfg: modo }, (s) => s.cfg[k] === modo[k]);
    await passou(tv);
    confere(kind);
    await fase(a, { t: 'start' }, (s) => s.phase !== 'lobby');
    const vistas = [];
    for (let passo = 0; passo < 400 && !acabou(a.st.phase); passo++) {
      await passou(a);
      await Promise.all(todos.map(passou));
      await passou(tv);
      // o estado de todos é o desta fase: é com ele que se procura o segredo
      confere(kind);
      vistas.push(a.st.phase);
      // na Central, o começo de cada nível é uma folga que só o celular de quem joga conhece
      if (a.st.phase === 'cen_nivel') { await a.espera((c) => c.st.phase === 'cen_joga', 9000); await Promise.all(todos.map(passou)); }
      const antes = a.st.phase;
      todos.forEach(jogaFase);
      todos.slice(0, -1).forEach(jogaNovo);
      await Promise.all(todos.map(passou));
      await passou(tv);
      confere(kind);
      // a procura funciona? No celular de quem joga o segredo está lá, e ela tem que achar
      for (const c of todos) if (GUARDA[c.st.phase]?.(c.st).some((v) => !vazio(v))) { comSegredo.add(c.st.phase); assert.throws(() => procuraNovos(c.st, [c], ''), /apareceu na TV/, `${kind} ${c.st.phase}: o segredo passou batido`); }
      if (a.st.phase !== antes) continue;
      if (kind === 'tempos' && antes === 'fala') continue; // aqui a vez acaba quando as cartas acabam
      a.manda({ t: antes === 'tutorial' ? 'start' : 'force' });
      await passou(a);
      if (a.st.phase === antes) a.manda({ t: 'next' }); // fases que só "seguir" destrava
    }
    await passou(tv);
    confere(kind);
    if (!acabou(a.st.phase)) erros.push(`${kind}: parou em ${[...new Set(vistas)].join(', ')}`);
    else if (!tvs(tv).some((x) => x.kind === kind && x.phase === a.st.phase)) erros.push(`${kind}: a TV não viu ${a.st.phase}`);
  }
  assert.deepEqual(erros, []);
  assert.deepEqual(guardam.filter((k) => !comSegredo.has(k)), [], 'fase em que não havia segredo nenhum para procurar');
  assert.deepEqual(erro.mock.calls.map((c) => String(c.arguments[0]?.stack || c.arguments[0])), []);
  await sai(tv);
}
const NO_FIO = (k) => k.startsWith('fio_');

test('uma partida de cada jogo: nada secreto vai para a TV antes do resultado, e o resultado aparece', async (t) => {
  const { jogos } = require('../server.js');
  // os dois modos novos são jogos que já existiam, com outra regra
  await partidas(t, 8, [...jogos.filter((k) => k !== 'fio').map((k) => [k, {}]), ['dupla', { dupModo: 'cartela' }], ['mentira', { mentModo: 'dicionario' }]], Object.keys(GUARDA).filter((k) => !NO_FIO(k) && k !== 'cen_nivel'));
});
test('o mesmo no Corte o Fio, que só vai até 6 pessoas', (t) => partidas(t, 6, [['fio', {}]], Object.keys(GUARDA).filter(NO_FIO)));

test('jogo de tempo real não enche a TV de mensagens, e quem liga no meio recebe a tela', async () => {
  const { a, todos, m, sai } = await mesa(4);
  const tv = await liga(m, a.code);
  await fase(a, { t: 'kind', kind: 'central' }, (s) => s.kind === 'central');
  await fase(a, { t: 'start' }, (s) => s.phase !== 'lobby');
  for (let i = 0; i < 9 && a.st.phase !== 'cen_pronto'; i++) { a.manda({ t: 'start' }); await passou(a); }
  await fase(a, { t: 'force' }, (s) => s.phase === 'cen_nivel');
  await a.espera((c) => c.st.phase === 'cen_joga', 9000);
  await passou(tv);
  const antes = tvs(tv).length, celular = a.msgs.length;
  for (let i = 0; i < 40; i++) { const c = todos[i % 4], p = c.st.painel?.[i % c.st.painel.length]; if (p) c.manda({ t: 'cen_mexe', c: p.id, v: p.tipo === 'chave' ? 1 - p.v : 1, q: i }); await passou(c); }
  await passou(tv);
  assert.ok(a.msgs.slice(celular).filter((x) => x.t === 'state').length > 5, 'a mesa mexeu de verdade');
  assert.ok(tvs(tv).length - antes <= 2, `a TV recebeu ${tvs(tv).length - antes} telas`);
  const outra = await liga(m, a.code);
  assert.equal(outra.st.kind, 'central');
  await sai(tv, outra);
});

test('sessão da Dublagem com TV: quem comanda continua sendo a caixa de som e tem o botão; a TV não recebe som', async () => {
  const { a, todos, m, sai } = await mesa(3);
  const tv = await liga(m, a.code);
  await fase(a, { t: 'kind', kind: 'dublagem' }, (s) => s.kind === 'dublagem');
  await fase(a, { t: 'start' }, (s) => s.phase !== 'lobby');
  for (let i = 0; i < 9 && a.st.phase !== 'dub_grava'; i++) { a.manda({ t: 'start' }); await passou(a); }
  await Promise.all(todos.map(passou));
  assert.equal(a.st.caixa, false);
  todos.forEach((c, k) => { jogaNovo(c, k); c.manda({ t: 'dub_pronto', n: c.st.n }); });
  await a.espera((c) => c.st.phase === 'dub_passa');
  await passou(tv);
  assert.deepEqual([a.st.caixa, todos[1].st.caixa, tv.st.phase, tv.st.caixa, 'versoes' in tv.st], [true, false, 'dub_passa', false, false]);
  await sai(tv);
});

test('fases que o "seguir" pula: mais uma volta, chute, defesa, modo mesa, desempate e Minerva', async (t) => {
  const erro = t.mock.method(console, 'error', () => {});
  const { a, todos, m, sai } = await mesa(4);
  const tv = await liga(m, a.code);
  const vistas = new Set();
  let lidas = tv.msgs.length;
  async function ve() {
    await Promise.all(todos.map(passou));
    await passou(tv);
    for (const msg of tv.msgs.slice(lidas)) if (msg.t === 'state') { confereTv(msg, todos, `${msg.kind} ${msg.phase}`); vistas.add(`${msg.kind} ${msg.phase}`); }
    lidas = tv.msgs.length;
  }
  const todosMandam = async (fn) => { todos.forEach((c) => { const o = fn(c.st, c); if (o) c.manda(o); }); await ve(); };
  // "seguir sem esperar" até chegar na fase pedida
  async function ate(fase) {
    for (let i = 0; i < 30 && a.st.phase !== fase; i++) { a.manda({ t: a.st.phase === 'tutorial' ? 'start' : 'force' }); await ve(); }
    assert.equal(a.st.phase, fase);
  }
  async function comeca(kind, cfg) {
    await fase(a, { t: 'lobby', kind }, (s) => s.phase === 'lobby' && s.kind === kind);
    await fase(a, { t: 'cfg', cfg: { write: false, own: false, chaveOwn: false, rounds: 1, ...cfg } }, (s) => !s.cfg.write);
    await fase(a, { t: 'start' }, (s) => s.phase !== 'lobby');
  }

  await comeca('impostor', {});
  await ate('talk');
  for (let i = 0; i < 12 && a.st.phase === 'talk'; i++) { a.manda({ t: 'turn', at: a.st.turn }); await ve(); }
  assert.equal(a.st.phase, 'more');
  await todosMandam(() => ({ t: 'more', v: 'b' }));
  const imp = todos.find((c) => c.st.role === 'impostor').st.me;
  await todosMandam((s) => ({ t: 'vote', target: s.me === imp ? s.order.find((i) => i !== imp) : imp }));
  assert.equal(a.st.phase, 'guess');
  await todosMandam((s) => s.me === imp && { t: 'guess', text: 'chute torto' });

  await comeca('cidade', { court: true });
  await ate('trial');
  const reu = a.st.alive[1];
  await todosMandam((s) => s.alive.includes(s.me) && { t: 'accuse', target: s.me === reu ? 'none' : reu });
  assert.equal(a.st.phase, 'defense');
  await ate('judge');

  await comeca('disse', { fonte: 'mesa' });
  await ate('confess');
  await todosMandam((s) => ({ t: 'confess', text: 'resposta de ' + s.me }));
  await ate('whose');
  await ate('owned');

  await comeca('chave', {});
  await ate('duelo');
  const metade = (c) => ({ t: 'duelo', m: c.st.m, v: todos.indexOf(c) % 2 });
  await todosMandam((s, c) => metade(c));
  assert.equal(a.st.phase, 'desempate');
  await todosMandam((s, c) => metade(c));
  await ate('minerva');
  await ate('dfim');

  const faltam = ['impostor more', 'impostor guess', 'cidade defense', 'cidade judge', 'disse confess', 'disse whose', 'disse owned', 'chave duelo', 'chave desempate', 'chave minerva'].filter((f) => !vistas.has(f));
  assert.deepEqual(faltam, []);
  assert.equal(erro.mock.callCount(), 0);
  await sai(tv);
});

test('com várias TVs o som sai de uma só: a primeira ligada; se ela cair, da próxima', async () => {
  const { a, m, sai } = await mesa(2);
  const tvs = [await liga(m, a.code), await liga(m, a.code), await liga(m, a.code)];
  await passou(tvs[0]);
  assert.deepEqual(tvs.map((tv) => tv.st.caixa), [true, false, false]);
  await tvs[0].sai();
  await tvs[1].espera(() => tvs[1].st.caixa === true);
  await passou(tvs[2]);
  assert.equal(tvs[2].st.caixa, false);
  assert.equal(a.st.caixa, false);
  await sai(...tvs);
});

test('quem vira TV durante a espera do apelido repetido não entra como pessoa', async () => {
  const { a, m, sai } = await mesa(1);
  const b = await m.tv('ZZZZ');
  b.manda({ t: 'join', code: a.code, name: 'Ana', g: 'f' });
  b.manda({ t: 'tv', code: a.code });
  await b.espera(() => b.st);
  await new Promise((ok) => setTimeout(ok, 1700));
  await passou(b);
  assert.equal(b.msgs.some((x) => x.t === 'hello' || x.text?.startsWith('Já tem')), false);
  await sai(b);
});

test('Desenho sem Fio: a TV recebe só os desenhos do resultado, uma vez', async () => {
  const { a, todos, m, sai } = await mesa(4);
  const tv = await liga(m, a.code);
  await fase(a, { t: 'kind', kind: 'desenho' }, (s) => s.kind === 'desenho');
  await fase(a, { t: 'start' }, (s) => s.phase !== 'lobby');
  for (let i = 0; i < 30 && a.st.phase !== 'art'; i++) {
    await Promise.all(todos.map(passou));
    if (a.st.phase === 'draw') for (const [k, c] of todos.entries()) c.manda({ t: 'sketch', step: c.st.step, d: `0${k % 4}00100010.` });
    await Promise.all(todos.map(passou));
    a.manda({ t: a.st.phase === 'tutorial' ? 'start' : 'force' });
    await passou(a);
  }
  await Promise.all(todos.map(passou));
  assert.equal(a.st.phase, 'art');
  await passou(tv);
  assert.equal(tv.msgs.some((x) => x.t === 'pics'), false, 'antes do resultado, nenhum desenho');
  // todo mundo vota no primeiro desenho que não é seu
  for (const c of todos) c.manda({ t: 'art', v: c.st.gallery.find((d) => !d.own).id });
  await tv.espera(() => tv.st.phase === 'arted' && tv.msgs.some((x) => x.t === 'pics'));
  const publicos = new Set([...tv.st.best, ...tv.st.rank].map((d) => d.id));
  const pics = () => tv.msgs.filter((x) => x.t === 'pics').flatMap((x) => Object.keys(x.pics));
  assert.deepEqual(pics().sort(), [...publicos].sort());
  const outra = await liga(m, a.code); // reenvia o estado às TVs
  await passou(tv);
  assert.deepEqual(pics().sort(), [...publicos].sort(), 'não manda de novo o que a TV já tem');
  await outra.espera(() => outra.msgs.some((x) => x.t === 'pics'));
  await sai(tv, outra);
});

test('no resultado a TV recebe o que a mesa toda vê; antes dele, quem está na vez', async () => {
  const { a, todos, m, sai } = await mesa(4);
  const tv = await liga(m, a.code);
  await fase(a, { t: 'cfg', cfg: { write: false, rounds: 1 } }, (s) => !s.cfg.write);
  await fase(a, { t: 'start' }, (s) => s.phase === 'reveal');
  await fase(a, { t: 'force' }, (s) => s.phase === 'talk');
  await tv.espera(() => tv.st.phase === 'talk');
  assert.equal(tv.st.vezDe, a.st.order[a.st.turn % a.st.order.length]);
  for (let i = 0; i < 6 && a.st.phase !== 'result'; i++) { a.manda({ t: 'force' }); await passou(a); }
  await tv.espera(() => tv.st.phase === 'result');
  const dono = todos.find((c) => c.st.role === 'palavra') || a;
  assert.equal(tv.st.word, dono.st.word);
  assert.deepEqual(tv.st.imps, a.st.imps);
  await fase(a, { t: 'finish' }, (s) => s.phase === 'final');
  await tv.espera(() => tv.st.phase === 'final' && tv.st.prox);
  assert.deepEqual(tv.st.prox, a.st.prox);
  await sai(tv);
});

test('o sorteio do jogo aparece na TV, e a sala só com a TV continua sem ninguém', async () => {
  const { a, m, sai } = await mesa(3);
  const tv = await liga(m, a.code);
  await fase(a, { t: 'sorteia' }, (s) => s.sorteio);
  await tv.espera(() => tv.st.sorteio?.id === a.st.sorteio.id);
  await sai();
  await tv.espera(() => tv.st.players.every((p) => !p.on));
  await sai(tv);
});

test('a sala fecha: a TV é avisada', async () => {
  const { a, m } = await mesa(1);
  const tv = await liga(m, a.code);
  a.manda({ t: 'leave' });
  await tv.espera(() => tv.msgs.some((x) => x.t === 'gone'));
  await a.sai();
  await tv.sai();
});

test('/tv abre a mesma página', async () => {
  const m = await abre();
  const [raiz, tv] = await Promise.all([m.url + '/', m.url + '/tv'].map((u) => fetch(u)));
  assert.equal(tv.status, 200);
  assert.equal(await tv.text(), await raiz.text());
  // com barra no fim ou em maiúsculas (controle remoto), vai para /tv sem perder o código
  for (const [de, para] of [['/tv/', '/tv'], ['/TV', '/tv'], ['/Tv/?s=ABCD', '/tv?s=ABCD']]) {
    const r = await fetch(m.url + de, { redirect: 'manual' });
    assert.deepEqual([r.status, r.headers.get('location')], [302, para], de);
  }
});
