'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { sozinho, ajuda } = require('./jogo');
const { abre } = require('./mesa');
const memo = require('../memoria');
const { monta } = require('../jogos/base');
const { cabe } = require('../jogos/linha');
const { TEMAS, FATOS } = require('../acervo/linha');

const norma = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const ANO = new Map(FATOS.map((o) => [o.t, o.ano]));
const n = (j) => j.ve('a').n;
const lugar = (j, i) => { const { linha, carta } = j.ve(i); let at = 0; while (!cabe(linha, at, ANO.get(carta.t))) at++; return at; };
const fora = (j, i) => { const { linha, carta } = j.ve(i); return [0, linha.length].find((at) => !cabe(linha, at, ANO.get(carta.t))); };
const poe = (j, i, at) => j.faz(i, 'lin_poe', { n: n(j), at });
const acerta = (j, i) => poe(j, i, lugar(j, i));
// a primeira carta pode ter o mesmo ano da linha de alguém: aí não existe lugar errado
const erra = (j, i) => { const at = fora(j, i); if (at === undefined) return false; poe(j, i, at); return true; };

/* ---------- o conteúdo ---------- */
test('pelo menos 320 fatos, 40 por tema, com ano e fonte, sem repetir', () => {
  assert.ok(FATOS.length >= 320, `só ${FATOS.length}`);
  assert.equal(TEMAS.length, 8);
  for (const { k, nome } of TEMAS) { assert.match(k, /^[a-z]+$/, nome); assert.ok(FATOS.filter((o) => o.tema === k).length >= 40, nome); }
  assert.equal(new Set(FATOS.map((o) => norma(o.t))).size, FATOS.length);
  for (const o of FATOS) {
    assert.ok(Number.isInteger(o.ano) && o.ano >= 1000 && o.ano <= 2026, `${o.t}: ${o.ano}`);
    assert.match(o.fonte, /^https:\/\/\S+$/, o.t); assert.ok(o.t && [...o.t].length <= 70 && !/[|=]/.test(o.t), o.t);
  }
  assert.ok(FATOS.filter((o) => o.ano > 1950).length * 2 >= FATOS.length);
});

test('nenhum texto entrega o ano', () => {
  for (const o of FATOS) assert.doesNotMatch(o.t, /\b1\d{3}\b|\b20\d{2}\b/, o.t);
});

/* ---------- as regras ---------- */
test('cabe: entre, nas pontas e com ano igual', () => {
  const l = [{ ano: 1950 }, { ano: 1970 }, { ano: 1970 }];
  assert.ok(cabe(l, 1, 1960)); assert.ok(cabe(l, 0, 1900)); assert.ok(cabe(l, 3, 2000));
  for (const at of [1, 2, 3]) assert.ok(cabe(l, at, 1970));
  assert.ok(!cabe(l, 0, 1960)); assert.ok(!cabe(l, 3, 1960)); assert.ok(!cabe(l, 2, 1960));
});

test('cada um começa com um fato à vista, e a mesa toda recebe a mesma carta', () => {
  const j = sozinho('linha', 5);
  assert.equal(j.r.phase, 'lin_poe');
  const l = j.ids.map((i) => j.ve(i));
  for (const v of l) { assert.equal(v.linha.length, 1); assert.equal(v.linha[0].ano, ANO.get(v.linha[0].t)); assert.deepEqual(v.carta, l[0].carta); assert.equal(v.n, 1); }
  assert.equal(new Set([...l.map((v) => v.linha[0].t), l[0].carta.t]).size, 6);
});

test('a visão não traz o ano nem a fonte antes de virar', () => {
  const j = sozinho('linha', 3);
  acerta(j, 'a');
  for (const i of [...j.ids, 'fora']) {
    const v = j.ve(i);
    assert.deepEqual(Object.keys(v.carta).sort(), ['t', 'tema']);
    assert.ok(!('ano' in v) && !('certo' in v));
    assert.doesNotMatch(JSON.stringify(v), /http|fonte/);
  }
  assert.ok(!j.ve('fora').linha);
  assert.equal(j.ve('b').meu, null); assert.ok(!JSON.stringify(j.ve('b')).includes('"onde"')); // onde os outros puseram também é segredo
  j.passa();
  assert.equal(j.r.phase, 'lin_vira');
  assert.equal(j.ve('fora').ano, ANO.get(j.ve('a').carta.t));
  for (const i of j.ids) assert.doesNotMatch(JSON.stringify(j.ve(i)), /http|fonte/);
});

test('acertou, a carta entra na linha; errou, a carta some e a pessoa vê onde era', () => {
  for (let k = 0; k < 20; k++) {
    const j = sozinho('linha', 3), t = j.ve('a').carta.t;
    acerta(j, 'a'); const errou = erra(j, 'b'); if (!errou) continue;
    acerta(j, 'c');
    assert.equal(j.r.phase, 'lin_vira'); // todos puseram: vira sozinha
    const a = j.ve('a'), b = j.ve('b');
    assert.equal(a.linha.length, 2); assert.equal(a.linha[a.onde].t, t); assert.ok(a.certo.a);
    assert.ok(a.linha[0].ano <= a.linha[1].ano);
    assert.equal(b.linha.length, 1); assert.ok(!b.certo.b); assert.ok(cabe(b.linha, b.onde, b.ano)); assert.notEqual(b.onde, b.meu);
    assert.deepEqual(a.tam, { a: 2, b: 1, c: 2 });
    return;
  }
  assert.fail('em 20 partidas ninguém pôde errar');
});

test('quem não jogou a tempo perde a carta, e o jogo segue', () => {
  const j = sozinho('linha', 3);
  acerta(j, 'a'); j.passa();
  assert.equal(j.r.phase, 'lin_vira');
  const b = j.ve('b');
  assert.equal(b.meu, null); assert.equal(b.linha.length, 1); assert.ok(!b.certo.b); assert.ok(cabe(b.linha, b.onde, b.ano));
  j.passa();
  assert.equal(j.r.phase, 'lin_poe'); assert.equal(n(j), 2); assert.equal(j.ve('a').meu, null);
});

test('todos prontos: a próxima carta vem sem esperar o relógio', () => {
  const j = sozinho('linha', 3);
  j.passa();
  j.faz('a', 'lin_vai', { n: 1 }); j.faz('b', 'lin_vai', { n: 1 });
  assert.equal(j.r.phase, 'lin_vira'); assert.ok(j.m.done(j.r, 'a')); assert.ok(!j.m.done(j.r, 'c'));
  j.faz('c', 'lin_vai', { n: 1 });
  assert.equal(j.r.phase, 'lin_poe'); assert.equal(n(j), 2);
});

test('toque atrasado, repetido ou quebrado não estraga nada', () => {
  const j = sozinho('linha', 3);
  j.passa(); j.passa();
  j.faz('a', 'lin_poe', { n: 1, at: 0 }); assert.equal(j.ve('a').meu, null); // carta que já passou
  for (const at of [-1, 2, 0.5, '0', null, undefined, NaN]) { j.faz('a', 'lin_poe', { n: 2, at }); assert.equal(j.ve('a').meu, null, String(at)); }
  j.faz('a', 'lin_poe', { n: 2, at: 1 }); j.faz('a', 'lin_poe', { n: 2, at: 0 });
  assert.equal(j.ve('a').meu, 1); // confirmou, está confirmado
  j.passa(); j.faz('b', 'lin_vai', { n: 1 }); assert.ok(!j.m.done(j.r, 'b'));
});

test('chegou ao alvo: a partida acaba, com 1 ponto por carta e mais 3 pela maior linha', () => {
  const j = sozinho('linha', 3, { linAlvo: 5 });
  for (let k = 1; k <= 4; k++) { assert.equal(j.r.phase, 'lin_poe'); assert.equal(n(j), k); acerta(j, 'a'); if (k < 3) acerta(j, 'b'); j.passa(); assert.equal(j.ve('a').acaba, k === 4); j.passa(); }
  assert.equal(j.r.phase, 'lin_fim');
  const v = j.ve('c');
  assert.deepEqual(v.delta, { a: 7, b: 2, c: 0 });
  assert.equal(j.r.players[0].score, 7);
  assert.equal(v.linhas.a.length, 5); assert.deepEqual(v.maior, ['a']);
  assert.deepEqual(v.linhas.a.map((o) => o.ano), v.linhas.a.map((o) => o.ano).sort((x, y) => x - y));
  assert.doesNotMatch(JSON.stringify(v), /http|fonte/);
  assert.deepEqual(j.m.PAYS.linha(j.r.r), ['c']); // paga a menor linha
  assert.equal(j.m.rodadas(j.r), 1);
});

test('dois chegam ao alvo na mesma carta: os dois ganham o bônus', () => {
  const j = sozinho('linha', 3, { linAlvo: 5 });
  while (j.r.phase !== 'lin_fim') { if (j.r.phase === 'lin_poe') { acerta(j, 'a'); acerta(j, 'b'); } j.passa(); }
  assert.deepEqual(j.r.r.delta, { a: 7, b: 7, c: 0 }); assert.deepEqual(j.ve('a').maior, ['a', 'b']);
});

test('para em 15 cartas; ninguém acertou nada, ninguém ganha bônus nem paga', () => {
  const j = sozinho('linha', 3); let cartas = 0;
  while (j.r.phase !== 'lin_fim') { if (j.r.phase === 'lin_poe') cartas++; j.passa(); assert.ok(cartas < 30); }
  assert.equal(cartas, 15);
  assert.deepEqual(j.r.r.delta, { a: 0, b: 0, c: 0 }); assert.deepEqual(j.ve('a').maior, []); assert.deepEqual(j.m.PAYS.linha(j.r.r), []);
});

test('fato não repete na partida nem volta nas seguintes enquanto houver outros', () => {
  const j = sozinho('linha', 4), vi = new Set(); let total = 0;
  const olha = () => { for (const i of j.ids) for (const o of j.ve(i).linha) if (n(j) === 1) { vi.add(o.t); total++; } };
  for (let p = 0; p < 10; p++) {
    if (p) j.m.start.linha(j.r, j.r.players, j.ids);
    olha();
    while (j.r.phase !== 'lin_fim') { if (j.r.phase === 'lin_poe') { vi.add(j.ve('a').carta.t); total++; } j.passa(); }
  }
  assert.equal(total, 190); assert.equal(vi.size, 190);
  assert.equal(memo.list(j.r).length, 190);
});

test('só saem os temas marcados; nenhum marcado são todos', () => {
  const j = sozinho('linha', 20, { linTemas: ['musica'] }), tema = (v) => v.tema === 'musica';
  while (j.r.phase !== 'lin_fim') { if (j.r.phase === 'lin_poe') assert.ok(tema(j.ve('a').carta)); j.passa(); }
  assert.ok(j.ids.every((i) => j.r.r.linhas[i].every(tema)));
  assert.deepEqual(sozinho('linha', 3).r.cfg.linTemas, []);
});

test('ajuste inválido é ignorado', () => {
  const j = sozinho('linha', 3), set = (c, atual = {}) => { const { linAlvo, linTemas } = j.m.setCfg(atual, c); return { linAlvo, linTemas }; };
  assert.deepEqual(set({}), { linAlvo: 7, linTemas: [] });
  assert.deepEqual(set({ linAlvo: 6, linTemas: 'musica' }), { linAlvo: 7, linTemas: [] });
  assert.deepEqual(set({ linAlvo: 10, linTemas: ['musica', 'musica', 'nada', {}, 'brasil'] }), { linAlvo: 10, linTemas: ['brasil', 'musica'] });
  assert.deepEqual(set({ linTemas: TEMAS.map((o) => o.k) }), { linAlvo: 7, linTemas: [] }); // todos marcados é o mesmo que nenhum
  assert.deepEqual(set({ rounds: 3 }, { linAlvo: 5, linTemas: ['games'] }), { linAlvo: 5, linTemas: ['games'] });
});

test('alguém sai no meio: a linha some com a pessoa e a partida segue', () => {
  const j = sozinho('linha', 4);
  acerta(j, 'a'); acerta(j, 'b'); acerta(j, 'c');
  assert.ok(j.m.leave(j.r, 'd')); j.m.auto(j.r);
  assert.equal(j.r.phase, 'lin_vira'); assert.deepEqual(j.ve('a').tam, { a: 2, b: 2, c: 2 });
});

test('estatísticas: cada carta jogada conta como chute', () => {
  const j = sozinho('linha', 3, { linAlvo: 5 }), l = [];
  while (j.r.phase !== 'lin_fim') { if (j.r.phase === 'lin_poe') acerta(j, 'a'); j.passa(); }
  j.m.note(j.r, (i, ok) => l.push([i, ok]), () => {});
  assert.deepEqual(l, Array(4).fill(['a', true]));
});

test('bots jogam uma partida inteira sozinhos', () => {
  const j = sozinho('linha', 5, { linAlvo: 10 }); let voltas = 0;
  while (j.r.phase !== 'lin_fim') { assert.ok(voltas++ < 200); for (const p of j.r.players) j.m.bot(j.r, p, j.m.acts); }
  assert.ok(Object.values(j.r.r.linhas).some((l) => l.length > 1));
});

/* ---------- o que cada celular recebe e quando ---------- */
test('lin_poe: a visão tem só estas chaves, e nada do que os outros escolheram', () => {
  const j = sozinho('linha', 3), chaves = ['alvo', 'carta', 'delta', 'linha', 'meu', 'ms', 'n', 'nc', 'tam', 'tempo'];
  const antes = JSON.stringify({ ...j.ve('b'), ms: 0 });
  poe(j, 'a', 0); poe(j, 'c', 1);
  for (const i of [...j.ids, 'fora']) { const v = j.ve(i); assert.deepEqual(Object.keys(v).sort(), chaves, i); assert.equal(v.delta, undefined); assert.equal(v.tempo, 45); assert.ok(v.ms > 44000 && v.ms <= 45000); }
  assert.equal(JSON.stringify({ ...j.ve('b'), ms: 0 }), antes); // os outros jogaram, e para "b" nada mudou
  assert.equal(j.ve('a').meu, 0); assert.equal(j.ve('c').meu, 1); assert.equal(j.ve('fora').meu, null);
});

test('lin_vira: relógio próprio, e o resultado de todos', () => {
  const j = sozinho('linha', 3);
  acerta(j, 'a'); j.passa();
  for (const i of [...j.ids, 'fora']) { const v = j.ve(i); assert.equal(v.tempo, 14); assert.ok(v.ms > 13000 && v.ms <= 14000); assert.deepEqual(v.certo, { a: true, b: false, c: false }); }
});

test('viraram antes da hora ou o tempo acabou: a visão diz qual', () => {
  const j = sozinho('linha', 3);
  j.passa(); assert.equal(j.ve('a').cedo, true);
  j.passa(); j.r.r.end = Date.now(); j.passa();
  assert.equal(j.r.phase, 'lin_vira'); assert.equal(j.ve('a').cedo, false);
});

test('um tema só, 20 pessoas e segunda partida: nenhum fato repete dentro da partida', () => {
  const j = sozinho('linha', 20, { linTemas: ['musica'] });
  for (let p = 0; p < 2; p++) {
    if (p) j.m.start.linha(j.r, j.r.players, j.ids);
    const vi = j.ids.map((i) => j.ve(i).linha[0].t);
    while (j.r.phase !== 'lin_fim') { if (j.r.phase === 'lin_poe') vi.push(j.ve('a').carta.t); j.passa(); }
    assert.equal(vi.length, 35); assert.equal(new Set(vi).size, 35, `partida ${p + 1}`);
  }
});

test('com 2 pessoas, a partida não começa', () => {
  const j = sozinho('linha', 3);
  assert.equal(j.m.few(j.r, 2), 'Linha do Tempo precisa de pelo menos 3 pessoas.'); assert.equal(j.m.few(j.r, 3), ''); assert.equal(j.m.few(j.r, 20), '');
});

test('o tempo de resposta conta uma vez por carta, só para quem escolheu', () => {
  const l = [], m = monta([require('../jogos/linha')], ajuda({ clock: (r, p) => l.push(p.id) })), ids = ['a', 'b', 'c'], players = ids.map((id) => ({ id, score: 0 }));
  const r = { kind: 'linha', cfg: { packs: ['geral'], ...m.DEF }, players };
  m.start.linha(r, players, ids);
  m.acts.lin_poe(r, players[0], { n: 1, at: 9 }); assert.deepEqual(l, []);
  m.acts.lin_poe(r, players[0], { n: 1, at: 0 }); m.acts.lin_poe(r, players[0], { n: 1, at: 1 });
  assert.deepEqual(l, ['a']);
});

/* ---------- quem chega no meio ---------- */
const chega = (j, id) => { j.r.players.push({ id, name: id, score: 0, away: 0 }); return j.m.entra(j.r, id); };

test('chegou com a carta na mesa: ganha a primeira carta e já joga, sem recomeçar', () => {
  const j = sozinho('linha', 3), t = j.ve('a').carta.t;
  acerta(j, 'a'); assert.ok(chega(j, 'd'));
  assert.equal(j.r.phase, 'lin_poe'); assert.equal(n(j), 1); assert.equal(j.ve('a').carta.t, t); assert.equal(j.ve('a').meu, j.r.r.pos.a);
  assert.equal(j.ve('d').linha.length, 1); assert.notEqual(j.ve('d').linha[0].t, t);
  acerta(j, 'b'); acerta(j, 'c'); assert.equal(j.r.phase, 'lin_poe'); // espera também quem entrou
  acerta(j, 'd'); assert.equal(j.r.phase, 'lin_vira'); assert.equal(j.ve('d').linha.length, 2);
  assert.ok(!j.m.entra(j.r, 'd')); // já está dentro
});

test('chegou com a carta virada: assiste a esta e joga a próxima', () => {
  const j = sozinho('linha', 3);
  j.passa(); chega(j, 'd');
  const v = j.ve('d');
  assert.equal(v.fora, true); assert.ok(!('d' in v.certo) && !('d' in v.tam)); assert.ok(!('fora' in j.ve('a')));
  for (const i of ['a', 'b', 'c']) j.faz(i, 'lin_vai', { n: 1 }); // não espera quem nem jogou
  assert.equal(j.r.phase, 'lin_poe'); assert.equal(n(j), 2);
  assert.ok(!j.ve('d').fora); assert.equal(j.ve('d').linha.length, 1); assert.equal(j.ve('a').tam.d, 1);
});

test('quem entrou tarde não paga prenda; com o resultado na tela, ninguém entra', () => {
  const j = sozinho('linha', 3, { linAlvo: 5 });
  acerta(j, 'a'); acerta(j, 'b'); j.passa(); chega(j, 'd'); j.passa();
  while (j.r.phase !== 'lin_fim') { if (j.r.phase === 'lin_poe') { acerta(j, 'a'); acerta(j, 'b'); if (n(j) === 2) acerta(j, 'c'); } j.passa(); }
  assert.deepEqual(j.r.r.delta, { a: 7, b: 7, c: 1, d: 0 });
  assert.deepEqual(j.m.PAYS.linha(j.r.r), ['c']);
  assert.ok(!j.m.vivo(j.r)); assert.ok(!chega(j, 'e'));
});

test('pelo servidor: entrar, assistir e ocupar o lugar de quem saiu, sem recomeçar', async () => {
  const m = await abre(), a = await m.entra('Ana'), b = await m.entra('Beto', a.code), c = await m.entra('Caio', a.code);
  a.manda({ t: 'kind', kind: 'linha' }); a.manda({ t: 'start' });
  const joga = async (l, k) => { for (const x of l) { await x.espera((y) => y.st.phase === 'lin_poe' && y.st.n === k && !y.st.fora); const { linha, carta } = x.st; let at = 0; while (!cabe(linha, at, ANO.get(carta.t))) at++; x.manda({ t: 'lin_poe', n: k, at }); } await a.espera((y) => y.st.phase === 'lin_vira'); };
  const segue = async (l, k) => { for (const x of l) x.manda({ t: 'lin_vai', n: k }); await a.espera((y) => y.st.phase === 'lin_poe' && y.st.n === k + 1); };
  const poe = async (x) => { await a.espera((y) => y.st.entra?.ids.includes(x.st.me)); assert.equal(a.st.entra.modo, 'vivo'); a.manda({ t: 'poe', id: x.st.me, modo: 'vivo' }); await a.espera((y) => y.st.players.find((p) => p.id === x.st.me).playing); };
  await joga([a, b, c], 1); await segue([a, b, c], 1);
  const d = await m.entra('Duda', a.code), t = a.st.carta.t;
  assert.equal(d.st.fora, true);
  await poe(d); await d.espera((y) => !y.st.fora && y.st.linha.length === 1);
  assert.equal(a.st.n, 2); assert.equal(a.st.carta.t, t); assert.equal(a.st.linha.length, 2);
  await joga([a, b, c, d], 2);
  const e = await m.entra('Elis', a.code);
  await poe(e); await e.espera((y) => y.st.fora && y.st.phase === 'lin_vira');
  await segue([a, b, c, d], 2); await e.espera((y) => !y.st.fora && y.st.linha?.length === 1);
  for (const x of [d, e]) { x.manda({ t: 'leave' }); await a.espera((y) => !y.st.players.some((p) => p.id === x.st.me)); }
  const f = await m.entra('Fabi', a.code), minha = JSON.stringify(a.st.linha);
  await a.espera((y) => y.st.players.length === 4);
  c.manda({ t: 'leave' }); await f.espera((y) => y.st.fora === false); await a.espera((y) => y.st.players.length === 3);
  assert.equal(JSON.stringify(a.st.linha), minha); assert.equal(a.st.n, 3); assert.equal(a.st.phase, 'lin_poe'); assert.equal(a.st.notice.text, 'Fabi entrou no lugar de Caio.');
  b.manda({ t: 'leave' }); await a.espera((y) => y.st.phase === 'lobby'); // com 2 não dá
  assert.match(a.st.notice.text, /pelo menos 3/);
});

test('pelo servidor: partida inteira com 3 celulares, até o pódio e a revanche', async () => {
  const m = await abre(), a = await m.entra('Ana'), l = [a, await m.entra('Beto', a.code), await m.entra('Caio', a.code)];
  a.manda({ t: 'kind', kind: 'linha' }); a.manda({ t: 'cfg', cfg: { linAlvo: 5 } });
  await a.espera((x) => x.st.kind === 'linha' && x.st.cfg.linAlvo === 5 && x.st.players.length === 3);
  a.manda({ t: 'start' });
  for (let k = 1; k <= 4; k++) {
    for (const x of l) {
      await x.espera((y) => y.st.phase === 'lin_poe' && y.st.n === k);
      assert.ok(x.st.ms > 0 && x.st.ms <= 45000 && !JSON.stringify(x.st).includes('wikipedia'));
      const ano = ANO.get(x.st.carta.t), { linha } = x.st;
      x.manda({ t: 'lin_poe', n: k, at: Array.from({ length: linha.length + 1 }, (_, at) => at).find((at) => cabe(linha, at, ano)) });
    }
    for (const x of l) { await x.espera((y) => y.st.phase === 'lin_vira' && y.st.n === k); assert.equal(x.st.linha.length, k + 1); x.manda({ t: 'lin_vai', n: k }); }
  }
  await a.espera((x) => x.st.phase === 'lin_fim');
  assert.ok(a.st.players.every((p) => p.score === 7)); assert.equal(a.st.rounds, 1);
  a.manda({ t: 'next' }); await a.espera((x) => x.st.phase === 'final');
  a.manda({ t: 'again' }); await a.espera((x) => x.st.phase === 'lin_poe' && x.st.n === 1 && x.st.linha.length === 1);
});
