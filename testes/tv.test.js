'use strict';
/* Modo TV: a tela que todo mundo vê só recebe o que a mesa toda já pode saber. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./mesa');

const SEMPRE = ['t', 'tv', 'me', 'code', 'kind', 'phase', 'round', 'rounds', 'game', 'notice', 'url', 'host', 'cfg', 'players', 'caixa', 'rew', 'sides'];
const PESSOA = ['id', 'name', 'g', 'av', 'skin', 'lk', 'nohat', 'cafe', 'score', 'wins', 'on', 'done', 'playing', 'tm'];
const GOLPE = ['et', 'k', 'vez', 'order', 'cartas', 'moedas', 'fam', 'lado', 'cofre', 'monte', 'chefe', 'trocaC', 'cop', 'ev', 'evn', 'mortos', 'volta1', 'jog', 'bloq', 'caida', 'por', 'ms', 'tempo', 'espera', 'quem', 'prova', 'barram'];
const RESULTADO = ['result', 'rated', 'tally', 'chosen', 'ended', 'quoted', 'owned', 'sorted', 'arted', 'espiado', 'exposto', 'campeao', 'tossiu', 'verdade', 'provou', 'bum', 'sentenca', 'perola', 'det_fim', 'pal_fim', 'esp_fim', 'per_fim', 'mim_fim', 'ct_match', 'dz_fim', 'mar_fim', 'dup_fim', 'quei_fim', 'tra_fim', 'cri_fim', 'sur_fim', 'g_fim', 'final'];
// onde o celular de alguém guarda o que os outros não podem ler
const SEGREDOS = ['word', 'other', 'names', 'card', 'w', 'falsa', 'segredo', 'mao', 'crush', 'nova'];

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
  if (RESULTADO.includes(msg.phase)) return;
  const pode = [...SEMPRE, ...(msg.phase === 'lobby' ? ['sorteio'] : []), 'vezDe', 'ms', 'tempo', ...(msg.kind === 'golpe' && msg.phase === 'g_jogo' ? GOLPE : [])];
  assert.deepEqual(Object.keys(msg).filter((k) => !pode.includes(k)), [], `${oQue}: chave fora da lista`);
  for (const c of Object.values(msg.cartas || {})) for (const carta of c) if (!carta.up) assert.equal(carta.c, null, `${oQue}: carta fechada com nome`);
  const segredos = new Set();
  for (const c of celulares) for (const k of SEGREDOS) textos(c.st[k], segredos);
  const { cfg, kind, phase, url, code, players, sides, cartas, fam, ev, jog, bloq, ...resto } = msg; // o que sobra não tem por que citar nada disso
  const ida = JSON.stringify(resto);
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
    case 'mar_escreve': case 'dup_escreve': case 'quei_dica': return manda({ t: 'tu_diz', l: ['zebra', 'jiló', 'tambor'] });
    case 'cri_ficha': return manda({ t: 'cri_resp', v: s.qs.map(() => 0) });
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

test('uma partida de cada jogo: nada secreto vai para a TV antes do resultado, e o resultado aparece', async (t) => {
  let a = null;
  // o pavio da Bomba só acaba no relógio dele: aqui, em um instante
  const relogio = global.setTimeout;
  t.mock.method(global, 'setTimeout', (fn, ms, ...mais) => relogio(fn, ms >= 14000 && ms <= 60000 && a?.st.phase === 'acende' ? 150 : ms, ...mais));
  const { jogos } = require('../server.js');
  const sala = await mesa(8), { todos, m, sai } = sala;
  a = sala.a;
  const tv = await liga(m, a.code);
  await fase(a, { t: 'cfg', cfg: { write: false, own: false, temposOwn: false, chaveOwn: false, rounds: 1, voltas: 1, gPartidas: 1 } }, (s) => s.cfg.rounds === 1);
  const erros = [];
  let lidas = tv.msgs.length;
  const confere = (oQue) => {
    for (const msg of tv.msgs.slice(lidas)) if (msg.t === 'state') confereTv(msg, todos, `${oQue} ${msg.phase}`);
    lidas = tv.msgs.length;
  };
  const acabou = (p) => RESULTADO.includes(p);
  for (const kind of jogos) {
    await fase(a, { t: 'lobby', kind }, (s) => s.phase === 'lobby' && s.kind === kind);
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
      const antes = a.st.phase;
      todos.forEach(jogaFase);
      await Promise.all(todos.map(passou));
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
  await sai(tv);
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
});
