'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { abre } = require('./mesa');
const { sozinho, ajuda } = require('./jogo');
const { monta } = require('../jogos/base');
const { juntas } = require('../jogos/iguais');
const jogos = require('../jogos');

const pub = (f) => fs.readFileSync(path.join(__dirname, '..', 'public', f), 'utf8');
const defs = jogos.map((d) => d(ajuda({ due() {} })));

// um jogo de mentira, só com o obrigatório e o que os testes precisam: todos tocam, e quem tocou ganha 1
const mentira = (f) => ({
  kind: 'mentirinha', nome: 'Mentirinha', min: 3, max: 5, tut: 2,
  skip: ['men_toca'], timed: ['men_toca', 'men_livre'], results: ['men_fim'], auto: ['men_toca'], zera: ['menVez'],
  cfgPadrao: { menN: 3 }, cfg: (atual, c) => ({ menN: f.clamp(c.menN, 1, 9, atual.menN) }),
  start(r, list, ids) { r.r = { ids, toques: {}, fila: [...ids], nada: null, segredo: 'abacate', delta: {} }; r.phase = 'men_toca'; for (const p of list) p.menVez++; f.due(r, r.cfg.menN * 10); },
  volta(r) { for (const p of r.players) p.menVez--; },
  close: {
    men_toca(r) { r.phase = 'men_livre'; },
    men_livre(r) { const x = r.r; for (const i of x.ids) x.delta[i] = x.toques[i] ? 1 : 0; f.pay(r); r.phase = 'men_fim'; },
  },
  done: (r, i) => !!r.r.toques[i],
  acts: {
    men_toque(r, p) { if (r.phase !== 'men_toca') return 'Agora não.'; r.r.toques[p.id] = true; },
  },
  view: (r, me) => ({ meu: !!r.r.toques[me.id], vez: me.menVez }),
  bot(r, b, acts) { acts.men_toque(r, b, {}); },
});
// o mesmo jogo com outro nome e outras fases, para provar que um módulo só serve a todos
const outra = () => ({ kind: 'outra', nome: 'Outra', min: 4, tut: 1, results: ['out_fim'], start(r, list, ids) { r.r = { ids, delta: {} }; r.phase = 'out_vai'; }, close: { out_vai(r) { r.phase = 'out_fim'; } }, done: () => false, acts: { out_oi() {} }, view: () => ({}), bot() {}, rodadas: () => 1, leave: () => false });
const de = (n, cfg) => sozinho('mentirinha', n, cfg, [mentira, outra]);

function completo(d) {
  assert.match(d.kind, /^[a-z]{1,16}$/);
  for (const k of ['nome', 'min', 'tut', 'results', 'start', 'close', 'done', 'acts', 'view', 'bot']) assert.ok(d[k], `${d.kind}: falta ${k}`);
  for (const k of ['skip', 'timed', 'auto']) for (const f of d[k] || []) assert.ok(d.close[f], `${d.kind}: ${k} cita ${f}, que não está em close`);
}

test('todo jogo novo está completo', () => {
  completo(mentira(ajuda()));
  for (const d of defs) {
    completo(d);
    const js = pub(`jogos/${d.kind}.js`);
    for (const f of [...Object.keys(d.close), ...d.results]) assert.ok(js.includes(f), `${d.kind}: a tela ${f} não existe`);
    assert.ok(!pub('index.html').includes(`/jogos/${d.kind}.js`), `${d.kind}: tire a tag de index.html, public/telas.js já traz este arquivo`);
  }
});

test('a página já sai com o nome e o mínimo de cada jogo novo, para a tela que chega depois', async () => {
  const html = await (await fetch((await abre()).url)).text();
  const telas = JSON.parse(html.match(/const TELAS = (\{.*\}), VER/)[1]);
  for (const d of defs) assert.deepEqual(telas[d.kind], [d.nome, d.min]);
  for (const d of defs) assert.ok(pub(`jogos/${d.kind}.js`).includes(`name: '${d.nome}'`), `${d.kind}: o nome na tela é outro`);
});

test('a tela de um jogo novo não depende da de outro: elas chegam em qualquer ordem', () => {
  const dono = {};
  for (const d of defs) for (const [, n] of pub(`jogos/${d.kind}.js`).matchAll(/^(?:const|let|(?:async )?function) ([\w$]+)/gm)) { assert.ok(!dono[n], `${n} está em ${dono[n]} e em ${d.kind}`); dono[n] = d.kind; }
  for (const d of defs) {
    const usa = new Set(pub(`jogos/${d.kind}.js`).match(/[\w$]+/g));
    for (const n in dono) assert.ok(dono[n] === d.kind || !usa.has(n), `${d.kind} usa ${n}, de ${dono[n]}`);
  }
});

test('nenhuma fase nem ação repete nome entre módulos', () => {
  const antigos = ['novos', 'times', 'zoeira', 'festa', 'contatinho', 'turma', 'golpe'].map((n) => require('../' + n)(ajuda()));
  const fases = new Set(antigos.flatMap((m) => [...m.RESULTS, ...(m.TIMED || [])])), acoes = new Set(antigos.flatMap((m) => Object.keys(m.acts)));
  const nova = (set, d, k) => { assert.match(k, /^[a-z]+_/, `${d.kind}: ${k} precisa do prefixo do jogo`); assert.ok(!set.has(k), `${d.kind}: ${k} já existe`); set.add(k); }; // o prefixo separa dos nomes que são do próprio server.js
  for (const d of defs) {
    for (const f of [...Object.keys(d.close), ...d.results]) nova(fases, d, f);
    for (const a of Object.keys(d.acts)) nova(acoes, d, a);
  }
  assert.equal(new Set(defs.map((d) => d.kind)).size, defs.length);
});

test('juntas une "As coxinhas" e "coxinha", e guarda a grafia com acento', () => {
  assert.deepEqual(juntas([['As coxinhas', 'a'], ['coxinha', 'b'], ['agua', 'a'], ['água', 'c']]).map((g) => [g.t, g.by]), [['As coxinhas', ['a', 'b']], ['Água', ['a', 'c']]]);
  assert.equal(juntas([['🍕', 'a'], ['🍔', 'b']]).length, 2);
});

test('depois de reiniciar, o relógio dá pelo menos 2 s; no meio do jogo, respeita prazo curto', () => {
  const marcados = [], m = monta([mentira], ajuda({ later: (r, ms, fn) => marcados.push({ ms, fn }) }));
  const r = { kind: 'mentirinha', cfg: { menN: 3 }, players: [] };
  m.start.mentirinha(r, [], ['a', 'b', 'c']);
  assert.equal(r.r.sec, 30); assert.equal(r.r.k, 1);
  r.r.end = Date.now() + 500; m.arm(r);
  assert.ok(marcados.at(-1).ms <= 500);
  r.r.end = Date.now() - 9000; m.arm(r, true);
  assert.ok(marcados.at(-1).ms > 1900 && marcados.at(-1).ms <= 2000);
  r.r.end = Date.now() + 20000; m.arm(r, true);
  assert.ok(marcados.at(-1).ms > 19000);
  marcados.at(-1).fn();
  assert.equal(r.phase, 'men_livre');
});

test('relógio de uma fase não fecha a seguinte, mesmo que ela também use relógio', () => {
  const marcados = [], m = monta([mentira], ajuda({ later: (r, ms, fn) => marcados.push(fn) }));
  const r = { kind: 'mentirinha', cfg: { menN: 3 }, players: [] };
  m.start.mentirinha(r, [], ['a', 'b', 'c']);
  m.force(r); // men_livre desta vez não marcou relógio
  marcados[0]();
  assert.equal(r.phase, 'men_livre');
  m.arm(r, true); // o servidor reiniciou agora: continua sem relógio
  assert.equal(marcados.length, 1);
  assert.equal(m.view(r, { id: 'a' }).ms, undefined);
});

test('relógio da rodada anterior não fecha a nova, com a mesma fase e o mesmo número', () => {
  const marcados = [], m = monta([mentira], ajuda({ later: (r, ms, fn) => marcados.push(fn) }));
  const r = { kind: 'mentirinha', cfg: { menN: 3 }, players: [] };
  m.start.mentirinha(r, [], ['a', 'b', 'c']); m.start.mentirinha(r, [], ['a', 'b', 'c']); // Pular refaz a rodada
  marcados[0]();
  assert.equal(r.phase, 'men_toca');
  marcados[1]();
  assert.equal(r.phase, 'men_livre');
});

test('due com 0 é sem relógio, e apaga o que estava correndo', () => {
  const marcados = [], m = monta([(f) => ({ ...mentira(f), acts: { men_solta(r) { f.due(r, 0); } } })], ajuda({ later: (r, ms, fn) => marcados.push(fn) }));
  const r = { kind: 'mentirinha', cfg: { menN: 3 }, players: [] };
  m.start.mentirinha(r, [], ['a', 'b', 'c']);
  m.acts.men_solta(r, { id: 'a' }, {});
  assert.equal(marcados.length, 1);
  marcados[0]();
  assert.equal(r.phase, 'men_toca');
  for (const k of ['relogio', 'end', 'sec']) assert.equal(r.r[k], undefined);
  const v = m.view(r, { id: 'a' });
  assert.ok(!('ms' in v) && !('tempo' in v));
  m.arm(r, true);
  assert.equal(marcados.length, 1);
});

test('no teste sozinho, como no servidor, ninguém fica com menos de 0', () => {
  const j = de(3), f = ajuda();
  j.r.r.delta = { a: -5, b: 2 }; f.pay(j.r);
  assert.deepEqual(j.r.players.map((p) => p.score), [0, 2, 0]);
});

test('com gente de menos ou de mais, avisa', () => {
  const { m, r } = de(4);
  assert.equal(m.few(r, 2), 'Mentirinha precisa de pelo menos 3 pessoas.');
  assert.equal(m.few(r, 3), ''); assert.equal(m.few(r, 5), '');
  assert.equal(m.few(r, 6), 'Mentirinha vai até 5 pessoas.');
  assert.equal(m.few({ ...r, kind: 'outra' }, 20), '');
  assert.equal(m.few({ ...r, kind: 'golpe' }, 2), '');
});

test('fecha sozinha quando todos terminaram, e só nas fases em auto', () => {
  const j = de(3);
  j.faz('a', 'men_toque'); j.faz('b', 'men_toque');
  assert.equal(j.r.phase, 'men_toca');
  j.faz('c', 'men_toque');
  assert.equal(j.r.phase, 'men_livre'); // todos prontos aqui também, mas esta espera
  assert.equal(j.faz('a', 'men_toque'), 'Agora não.');
  j.passa();
  assert.equal(j.r.phase, 'men_fim');
  assert.deepEqual(j.r.players.map((p) => p.score), [1, 1, 1]);
  j.passa(); // no resultado não há o que fechar
  assert.equal(j.r.phase, 'men_fim');
});

test('quem está fora da rodada, ou em outro jogo, não age', () => {
  const j = de(3);
  j.m.acts.men_toque(j.r, { id: 'z' }, {});
  assert.deepEqual(j.r.r.toques, {});
  j.m.acts.men_toque({ ...j.r, kind: 'outra' }, { id: 'a' }, {});
  assert.deepEqual(j.r.r.toques, {});
  assert.equal(j.m.done(j.r, 'z'), false);
  assert.equal(j.ve('z').meu, false);
});

test('padrões: quem sai some da rodada, e com menos que o mínimo ela recomeça', () => {
  const j = de(4);
  j.faz('d', 'men_toque'); j.r.r.delta.d = 1;
  assert.equal(j.m.leave(j.r, 'd'), true);
  assert.deepEqual(j.r.r.ids, ['a', 'b', 'c']); assert.deepEqual(j.r.r.fila, ['a', 'b', 'c']);
  assert.deepEqual(j.r.r.toques, {}); assert.deepEqual(j.r.r.delta, {});
  assert.equal(j.r.r.segredo, 'abacate');
  assert.equal(j.m.leave(j.r, 'c'), false);
  assert.equal(sozinho('outra', 6, {}, [mentira, outra]).m.leave({ kind: 'outra', r: {} }, 'a'), false); // a definição manda
});

test('padrões: rodadas, prenda e o que é opcional', () => {
  const { m, r } = de(3);
  assert.equal(m.rodadas(r), 5); assert.equal(m.rodadas({ ...r, kind: 'outra' }), 1);
  assert.deepEqual(m.PAYS.mentirinha({ ids: ['a', 'b', 'c'], delta: { a: 1, b: 0, c: 0 } }), ['b', 'c']);
  assert.deepEqual(m.PAYS.mentirinha({ ids: ['a', 'b'], delta: { a: 1, b: 1 } }), []); // todos iguais: ninguém paga
  assert.doesNotThrow(() => { m.note(r); m.volta(r); m.settle(r); });
  assert.equal(m.next(r), false);
  assert.deepEqual(m.SKIP, { mentirinha: ['men_toca'], outra: [] });
  assert.deepEqual(m.TUT, { mentirinha: 2, outra: 1 });
  assert.deepEqual(m.zera, ['menVez']);
});

test('ajustes: valem os do jogo, validados, e sala antiga ganha o padrão', () => {
  const { m } = de(3);
  assert.deepEqual(m.DEF, { menN: 3 });
  assert.deepEqual(m.setCfg({}, {}), { menN: 3 });
  assert.deepEqual(m.setCfg({ menN: 5, rounds: 9 }, { menN: 99, rounds: 2 }), { menN: 9 });
  assert.deepEqual(m.setCfg({ menN: 5 }, { menN: 'x' }), { menN: 5 });
  assert.equal(de(3, { menN: 7 }).r.cfg.menN, 7);
});

test('a visão traz o relógio na fase com tempo e os pontos só no resultado', () => {
  const j = de(3), v = j.ve('a');
  assert.ok(v.ms > 29000 && v.ms <= 30000); assert.equal(v.tempo, 30); assert.equal(v.delta, undefined);
  assert.ok(!JSON.stringify(v).includes('abacate'));
  j.passa(); assert.equal(j.ve('a').ms, undefined);
  j.passa(); assert.deepEqual(j.ve('a').delta, { a: 0, b: 0, c: 0 });
});

test('bot só joga nas fases abertas', () => {
  const j = de(3), chamou = [], acts = { men_toque: (r, b) => chamou.push(b.id) };
  j.m.bot(j.r, { id: 'a' }, acts);
  j.passa(); j.passa(); j.m.bot(j.r, { id: 'a' }, acts); // men_fim
  assert.deepEqual(chamou, ['a']);
});

/* ---------- pelo servidor ---------- */
jogos.push(mentira, outra); // antes do primeiro abre(), que é quem carrega o servidor

async function mesa(kind, n, cfg) {
  const m = await abre(), l = [await m.entra('Ana')], nomes = ['Beto', 'Caio', 'Duda', 'Eva', 'Fabi'];
  for (const nome of nomes.slice(0, n - 1)) l.push(await m.entra(nome, l[0].code));
  await l[0].espera((c) => c.st.players.length === n);
  l[0].manda({ t: 'kind', kind });
  if (cfg) l[0].manda({ t: 'cfg', cfg });
  await l[0].espera((c) => c.st.kind === kind);
  return l;
}

test('jogo da lista funciona no servidor: ajuste, pular, pontos, próxima rodada e alguém que sai', async () => {
  const l = await mesa('mentirinha', 4, { menN: 50, rounds: 2 }), [a, b, c, d] = l;
  await a.espera((x) => x.st.cfg.menN === 9);
  a.manda({ t: 'start' });
  await a.espera((x) => x.st.phase === 'men_toca' && x.st.pula && x.st.rounds === 2);
  a.manda({ t: 'pular' });
  await a.espera((x) => x.st.notice?.text.includes('Vem outra') && x.st.round === 1);
  for (const x of [a, b, c]) x.manda({ t: 'men_toque' });
  await a.espera((x) => x.st.players.filter((p) => p.done).length === 3);
  d.manda({ t: 'leave' }); // faltava só quem saiu
  await a.espera((x) => x.st.phase === 'men_livre' && x.st.players.length === 3);
  a.manda({ t: 'force' });
  await b.espera((x) => x.st.phase === 'men_fim' && x.st.players.every((p) => p.score === 1));
  a.manda({ t: 'next' });
  await a.espera((x) => x.st.phase === 'men_toca' && x.st.round === 2);
  c.manda({ t: 'leave' }); // abaixo do mínimo
  await a.espera((x) => x.st.phase === 'lobby');
});

test('começar sem abrir os Ajustes usa o padrão do jogo', async () => {
  const [a] = await mesa('mentirinha', 3);
  a.manda({ t: 'start' });
  await a.espera((c) => c.st.phase === 'men_toca');
  assert.equal(a.st.tempo, 30);
  assert.ok(a.st.ms > 25000);
});

test('rodadas, a vez de cada um ao pular, quem entra no meio e o recomeço', async () => {
  const l = await mesa('mentirinha', 3, { rounds: 2 }), [a, b, c] = l;
  const joga = async (n) => { for (const x of l) x.manda({ t: 'men_toque' }); await a.espera((x) => x.st.phase === 'men_livre'); a.manda({ t: 'force' }); await a.espera((x) => x.st.phase === 'men_fim' && x.st.round === n); };
  a.manda({ t: 'start' });
  await a.espera((x) => x.st.phase === 'men_toca' && x.st.vez === 1);
  a.manda({ t: 'pular' });
  await a.espera((x) => x.st.notice?.text.includes('Vem outra'));
  assert.equal(a.st.vez, 1);
  const d = await (await abre()).entra('Duda', a.code);
  await joga(1);
  a.manda({ t: 'next' });
  await d.espera((x) => x.st.phase === 'men_toca' && x.st.vez === 1); // sem o campo zerado seria NaN
  await a.espera((x) => x.st.vez === 2);
  l.push(d);
  await joga(2);
  a.manda({ t: 'next' });
  await a.espera((x) => x.st.phase === 'final');
  a.manda({ t: 'again' });
  await a.espera((x) => x.st.phase === 'men_toca' && x.st.vez === 1 && x.st.round === 1);
  a.manda({ t: 'lobby', kind: 'outra' });
  await a.espera((x) => x.st.phase === 'lobby' && x.st.kind === 'outra' && x.st.rounds === 1); // rodadas() do jogo, e não o ajuste
});

test('gente demais no pódio: a partida seguinte começa com quem cabe, e quem esperava está nela', async () => {
  const l = await mesa('mentirinha', 5, { rounds: 1 }), [a] = l, m = await abre();
  a.manda({ t: 'start' });
  await a.espera((x) => x.st.phase === 'men_toca');
  for (const x of l) x.manda({ t: 'men_toque' });
  await a.espera((x) => x.st.phase === 'men_livre');
  await m.entra('Gil', a.code); await m.entra('Hugo', a.code);
  a.manda({ t: 'force' }); await a.espera((x) => x.st.phase === 'men_fim');
  a.manda({ t: 'next' }); await a.espera((x) => x.st.phase === 'final');
  a.manda({ t: 'again' });
  await a.espera((x) => x.st.phase === 'men_toca');
  assert.deepEqual(a.st.players.map((p) => p.playing), [true, true, true, false, false, true, true]);
});

test('alguém sai, a rodada recomeça com gente demais na sala: entra quem cabe', async () => {
  const l = await mesa('mentirinha', 3), [a, b] = l, m = await abre();
  a.manda({ t: 'start' });
  await a.espera((x) => x.st.phase === 'men_toca');
  for (const n of ['Gil', 'Hugo', 'Ivo', 'Júlia']) await m.entra(n, a.code);
  b.manda({ t: 'leave' });
  await a.espera((x) => x.st.notice && x.st.phase === 'men_toca');
  assert.deepEqual(a.st.players.map((p) => p.playing), [true, true, true, true, true, false]);
});

test('pular com gente demais na sala: recomeça com quem já jogava, e a vez não anda', async () => {
  const [a] = await mesa('mentirinha', 3), m = await abre();
  a.manda({ t: 'start' });
  await a.espera((x) => x.st.phase === 'men_toca');
  for (const n of ['Gil', 'Hugo', 'Ivo']) await m.entra(n, a.code);
  await a.espera((x) => x.st.players.length === 6);
  a.manda({ t: 'pular' });
  await a.espera((x) => x.st.notice);
  assert.equal(a.st.vez, 1); assert.deepEqual(a.st.players.slice(0, 3).map((p) => p.playing), [true, true, true]);
});

test('gente demais: o servidor avisa e a sala continua onde está', async () => {
  const [a] = await mesa('mentirinha', 6);
  a.manda({ t: 'start' });
  await a.espera((c) => c.msgs.some((m) => m.t === 'error' && m.text === 'Mentirinha vai até 5 pessoas.'));
  assert.equal(a.st.phase, 'lobby');
});

test('Maria Vai com as Outras continua igual', async () => {
  const l = await mesa('maria', 4), [a, , , d] = l;
  a.manda({ t: 'start' });
  await a.espera((c) => c.st.phase === 'mar_escreve');
  await d.espera((c) => c.st.phase === 'mar_escreve');
  ['Os zabumbas', 'zabumba', 'Zabumba', 'Berimbau'].forEach((t, i) => l[i].manda({ t: 'tu_diz', l: [t] }));
  await a.espera((c) => c.st.phase === 'mar_mesa');
  assert.deepEqual(a.st.g.map((g) => g.n), [3, 1]);
  a.manda({ t: 'tu_conta' });
  await a.espera((c) => c.st.phase === 'mar_fim');
  assert.deepEqual(l.map((c) => a.st.players.find((p) => p.id === c.st.me).score), [2, 2, 2, 0]);
});

test('quem chega no meio: sem o gancho entra, continua como antes; com ele, entra até o max', async () => {
  const j = de(3);
  assert.equal(j.m.vivo(j.r), false); assert.equal(j.m.entra(j.r, 'd'), false); assert.deepEqual(j.r.r.ids, ['a', 'b', 'c']);
  assert.equal(j.m.vivo({ ...j.r, kind: 'golpe' }), false);
  const deu = [], g = sozinho('mentirinha', 4, {}, [(f) => ({ ...mentira(f), entra: (r, pid) => { deu.push(pid); } })]); // vai até 5
  assert.equal(g.m.vivo(g.r), true); assert.equal(g.m.entra(g.r, 'a'), false); assert.equal(g.m.entra(g.r, 'e'), true);
  assert.equal(g.m.vivo(g.r), false); assert.equal(g.m.entra(g.r, 'f'), false);
  assert.deepEqual(g.r.r.ids, ['a', 'b', 'c', 'd', 'e']); assert.deepEqual(deu, ['e']);
  g.r.r.ids.pop(); g.passa(); g.passa(); assert.equal(g.r.phase, 'men_fim'); assert.equal(g.m.entra(g.r, 'e'), false);
  // no servidor, o Stop não tem o gancho: a rodada recomeça com todos
  const m = await abre(), a = await m.entra('Ana'); await m.entra('Beto', a.code); await m.entra('Caio', a.code);
  a.manda({ t: 'kind', kind: 'stop' }); a.manda({ t: 'start' }); await a.espera((x) => x.st.phase === 'sto_escolhe');
  const d = await m.entra('Duda', a.code); await a.espera((x) => x.st.entra?.ids.length === 1);
  assert.equal(a.st.entra.modo, 'refaz');
  a.manda({ t: 'poe', id: d.st.me, modo: 'refaz' }); await d.espera((x) => !x.st.fora);
  assert.equal(a.st.notice.text, 'Duda entrou, e a rodada recomeçou.');
});
