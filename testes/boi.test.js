'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { sozinho, ajuda } = require('./jogo');
const { monta } = require('../jogos/base');
const { abre } = require('./mesa');
const { bois, poe } = require('../jogos/boi');

const joga = (j, i, c, n = j.r.r.vez) => j.faz(i, 'boi_carta', { c, n });
const chega = (j, id) => { j.r.players.push({ id, name: id, score: 0, away: 0 }); return j.m.entra(j.r, id); };
const arruma = (filas, maos) => { const j = sozinho('boi', Object.keys(maos).length); j.r.r.filas = structuredClone(filas); j.r.r.maos = structuredClone(maos); return j; };

test('bois: 5, 10, 11, 55 e 7', () => {
  assert.deepEqual([5, 10, 11, 55, 7].map(bois), [2, 3, 5, 7, 1]);
  assert.deepEqual([100, 110, 101, 155, 166].map(bois), [3, 3, 1, 2, 1]); // dois iguais é só com dois algarismos
});

test('entra na fila mais próxima; a sexta leva as cinco', () => {
  const filas = [[3], [10, 20], [15]], copia = JSON.stringify(filas);
  assert.deepEqual(poe(filas, 18), { filas: [[3], [10, 20], [15, 18]], fila: 2, levou: [] });
  assert.equal(JSON.stringify(filas), copia); // função pura
  assert.deepEqual(poe([[3], [10, 11, 12, 13, 14]], 20), { filas: [[3], [20]], fila: 1, levou: [10, 11, 12, 13, 14] });
  assert.deepEqual(poe([[3], [10, 11, 12, 13]], 20).filas[1], [10, 11, 12, 13, 20]); // a quinta ainda cabe
});

test('menor que todas leva a fila com menos bois', () => {
  assert.deepEqual(poe([[11], [21, 23], [30]], 2), { filas: [[11], [2], [30]], fila: 1, levou: [21, 23] });
  assert.deepEqual(poe([[22], [33]], 2).fila, 0); // empate: a de cima
});

test('3, 10 e 20 pessoas: ninguém recebe carta repetida', () => {
  for (const [n, filas] of [[3, 4], [10, 4], [11, 6], [20, 6]]) {
    const j = sozinho('boi', n), l = [...Object.values(j.r.r.maos), ...j.r.r.filas].flat();
    assert.equal(j.r.r.filas.length, filas);
    assert.equal(new Set(l).size, 8 * n + filas); assert.ok(Math.min(...l) >= 1 && Math.max(...l) <= 8 * n + filas + 8); // 8 ficam de reserva, para quem chegar
    assert.equal(j.r.r.topo, 8 * n + filas + 8);
    for (const i of j.ids) { const m = j.ve(i).mao; assert.equal(m.length, 8); assert.deepEqual(m, [...m].sort((a, b) => a - b)); }
  }
});

test('as cartas entram da menor para a maior, cada uma com o que levou', () => {
  const j = arruma([[10], [20, 21, 22, 23, 24], [40], [50]], { a: [30, 90], b: [5, 91], c: [25, 92] });
  joga(j, 'a', 30); joga(j, 'b', 5); joga(j, 'c', 25);
  assert.equal(j.r.phase, 'boi_mesa');
  const v = j.ve('a');
  assert.deepEqual(v.lances.map((l) => [l.by, l.c, l.fila, l.bois]), [['b', 5, 0, 3], ['c', 25, 1, 11], ['a', 30, 1, 0]]); // 20 a 24: 3 + 1 + 5 + 1 + 1
  assert.deepEqual(v.filas, [[10], [20, 21, 22, 23, 24], [40], [50]]); // o celular recebe a mesa de antes e anima
  assert.deepEqual(v.bois, { a: 0, b: 0, c: 0 });
  assert.deepEqual(j.r.r.bois, { a: 0, b: 3, c: 11 });
  assert.deepEqual(j.r.r.filas, [[5], [25, 30], [40], [50]]);
});

test('a escolha dos outros só aparece na mesa', () => {
  const j = sozinho('boi', 4), chaves = ['bois', 'delta', 'eu', 'filas', 'mao', 'ms', 'tempo', 'vez', 'vezes'];
  const antes = JSON.stringify({ ...j.ve('b'), ms: 0 });
  joga(j, 'a', j.ve('a').mao[3]); joga(j, 'c', j.ve('c').mao[0]);
  assert.equal(JSON.stringify({ ...j.ve('b'), ms: 0 }), antes);
  for (const i of [...j.ids, 'fora']) assert.deepEqual(Object.keys(j.ve(i)).sort(), chaves);
  assert.deepEqual([j.ve('fora').mao, j.ve('fora').eu], [[], null]);
  const alheias = JSON.stringify(j.r.r.maos.a); j.passa();
  for (const i of ['b', 'fora']) { const t = JSON.stringify(j.ve(i)); assert.ok(!t.includes('maos') && !t.includes(alheias)); } // na mesa, só a carta jogada; o resto da mão segue em segredo
  assert.deepEqual(Object.keys(j.ve('b')).sort(), [...chaves, 'lances', 'passo'].sort());
});

test('quem não escolheu a tempo joga a menor carta da mão', () => {
  const j = sozinho('boi', 3), menor = j.ve('b').mao[0], outra = j.ve('a').mao[5];
  joga(j, 'a', outra); j.passa();
  assert.ok(!j.ve('b').mao.includes(menor)); assert.ok(!j.ve('a').mao.includes(outra)); assert.equal(j.ve('a').mao.length, 7);
  assert.equal(j.ve('a').lances.find((l) => l.by === 'b').c, menor);
});

test('carta que não é sua, repetida ou quebrada não vale', () => {
  const j = sozinho('boi', 3), [x, y] = j.ve('a').mao;
  for (const c of [j.ve('b').mao[0], 0, 999, '1', null, undefined, 1.5]) { joga(j, 'a', c); assert.equal(j.ve('a').eu, null); }
  joga(j, 'a', x); joga(j, 'a', y); assert.equal(j.ve('a').eu, x);
  j.passa(); joga(j, 'a', y); assert.equal(j.ve('a').eu, x); // com as cartas entrando, ninguém joga
  j.passa(); for (const n of [1, 3, undefined]) { j.faz('a', 'boi_carta', { c: y, n }); assert.equal(j.ve('a').eu, null); } // toque da vez que passou
  joga(j, 'a', y); assert.equal(j.ve('a').eu, y);
});

test('a última carta entra sozinha, e quem levou menos boi faz mais pontos', () => {
  const j = sozinho('boi', 5); let escolhas = 0, mesas = 0;
  while (j.r.phase !== 'boi_fim') { j.r.phase === 'boi_mesa' ? mesas++ : escolhas++; j.passa(); }
  assert.deepEqual([escolhas, mesas], [7, 8]);
  const { bois: b, delta } = j.r.r, m = Math.max(...Object.values(b));
  for (const i of j.ids) assert.equal(delta[i], m - b[i]);
  if (new Set(Object.values(b)).size > 1) assert.deepEqual(j.m.PAYS.boi(j.r.r), j.ids.filter((i) => b[i] === m));
  assert.equal(j.m.rodadas(j.r), 1);
});

test('nenhum boi some: o que foi levado mais o que ficou na mesa é o baralho todo', () => {
  for (const n of [3, 11, 20]) {
    const s = (l) => l.reduce((a, b) => a + b, 0), j = sozinho('boi', n), todos = s([j.r.r.filas, ...Object.values(j.r.r.maos)].flat(2).map(bois));
    while (j.r.phase !== 'boi_fim') j.passa();
    assert.equal(s(Object.values(j.r.r.bois)) + s(j.r.r.filas.flat().map(bois)), todos);
  }
});

test('a entrada das cartas cabe em 11 segundos, com qualquer mesa', () => {
  for (let n = 3; n <= 20; n++) { const j = sozinho('boi', n); j.passa(); assert.ok(j.ve('a').tempo <= 11, `${n}: ${j.ve('a').tempo}`); assert.ok(j.ve('a').passo >= 390); }
});

test('quem sai com as cartas na mesa deixa a carta, sem dono', () => {
  const j = sozinho('boi', 4); j.passa();
  const antes = j.ve('b').lances.map((l) => l.c);
  assert.ok(j.m.leave(j.r, 'a'));
  const v = j.ve('b');
  assert.deepEqual(v.lances.map((l) => l.c), antes); assert.equal(v.lances.filter((l) => l.by === null).length, 1); assert.ok(!('a' in v.bois));
  while (j.r.phase !== 'boi_fim') j.passa();
  assert.deepEqual(Object.keys(j.r.r.delta).sort(), ['b', 'c', 'd']);
});

test('bots jogam a partida inteira sozinhos', () => {
  const j = sozinho('boi', 12); let voltas = 0;
  while (j.r.phase !== 'boi_fim') { assert.ok(voltas++ < 40); for (const p of j.r.players) j.m.bot(j.r, p, j.m.acts); if (j.r.phase === 'boi_mesa') j.passa(); }
});

test('pelo servidor: todos jogam, as cartas entram e a mão de ninguém vaza', async () => {
  const m = await abre(), a = await m.entra('Ana'), l = [a, await m.entra('Beto', a.code), await m.entra('Caio', a.code)];
  a.manda({ t: 'kind', kind: 'boi' }); await a.espera((x) => x.st.kind === 'boi' && x.st.players.length === 3); a.manda({ t: 'start' });
  for (const x of l) { await x.espera((y) => y.st.phase === 'boi_escolhe'); assert.equal(x.st.mao.length, 8); assert.ok(!('maos' in x.st)); }
  for (const x of l) x.manda({ t: 'boi_carta', c: x.st.mao[7], n: 1 });
  await a.espera((x) => x.st.phase === 'boi_mesa'); assert.equal(a.st.lances.length, 3); assert.equal(a.st.mao.length, 7);
});

test('as cartas saem embaralhadas', () => {
  const iguais = Array.from({ length: 10 }, () => sozinho('boi', 3)).filter((j) => j.r.r.filas.flat().join() === '1,2,3,4').length;
  assert.ok(iguais < 2); assert.ok(new Set(Array.from({ length: 10 }, () => JSON.stringify(sozinho('boi', 3).r.r.maos))).size > 5);
});

test('30 s para escolher; na mesa, o tempo das cartas e mais 2,4 s para ver o fim', () => {
  for (const [n, t] of [[3, 2.7 + 2.4], [8, 7.2 + 2.4], [20, 8 + 2.4]]) { const j = sozinho('boi', n); assert.equal(j.ve('a').tempo, 30); j.passa(); assert.ok(Math.abs(j.ve('a').tempo - t) < 0.01, `${n}: ${j.ve('a').tempo}`); }
});

test('os pontos vão para o placar, e o tempo de resposta conta uma vez por carta', () => {
  const l = [], m = monta([require('../jogos/boi')], ajuda({ clock: (r, p) => l.push(p.id) })), ids = ['a', 'b', 'c'], players = ids.map((id) => ({ id, score: 2 })), r = { kind: 'boi', cfg: {}, players };
  m.start.boi(r, players, ids);
  const [x, y] = r.r.maos.a; for (const c of [999, x, y]) m.acts.boi_carta(r, players[0], { c, n: 1 });
  assert.deepEqual(l, ['a']);
  while (r.phase !== 'boi_fim') m.force(r);
  for (const p of players) assert.equal(p.score, 2 + r.r.delta[p.id]);
  assert.ok(ids.some((i) => r.r.delta[i] > 0) || new Set(Object.values(r.r.bois)).size === 1);
});

/* ---------- quem chega no meio ---------- */
test('chegou no meio, em qualquer vez e fase: a partida não recomeça e ninguém fica com carta repetida', () => {
  for (const fase of ['boi_escolhe', 'boi_mesa']) for (let vez = 1; vez <= (fase === 'boi_mesa' ? 8 : 7); vez++) for (const n of [3, 10]) {
    const j = sozinho('boi', n), x = j.r.r; while (x.vez !== vez || j.r.phase !== fase) j.passa();
    const antes = JSON.stringify([x.filas, x.maos.a, x.bois.a]);
    for (const id of ['x', 'y', 'z']) assert.ok(chega(j, id));
    assert.equal(j.r.phase, fase); assert.equal(JSON.stringify([x.filas, x.maos.a, x.bois.a]), antes);
    const l = [...x.filas, ...Object.values(x.maos)].flat(); assert.equal(new Set(l).size, l.length);
    for (const id of ['x', 'y', 'z']) { const { mao } = j.ve(id); assert.equal(mao.length, x.maos.a.length); assert.deepEqual(mao, [...mao].sort((a, b) => a - b)); assert.ok(Number.isInteger(j.ve(id).bois[id])); }
    while (j.r.phase !== 'boi_fim') j.passa();
    for (const i of x.ids) assert.ok(x.delta[i] >= 0); assert.ok(!chega(j, 'w'));
  }
});

test('quem chega leva a média dos bois da mesa, e a mesa espera a carta dessa pessoa', () => {
  const j = sozinho('boi', 3); j.r.r.bois = { a: 4, b: 9, c: 3 }; chega(j, 'z'); assert.equal(j.ve('a').bois.z, 5);
  for (const i of ['a', 'b', 'c']) joga(j, i, j.ve(i).mao[0]); assert.equal(j.r.phase, 'boi_escolhe');
  joga(j, 'z', j.ve('z').mao[0]); assert.equal(j.r.phase, 'boi_mesa');
  const k = sozinho('boi', 3); k.passa(); k.r.r.boisAntes = { a: 1, b: 1, c: 1 }; k.r.r.bois = { a: 1, b: 1, c: 7 }; chega(k, 'z');
  joga(k, 'z', k.ve('z').mao[0]); assert.ok(!k.r.r.esc.z); // com as cartas entrando, ainda não é hora de jogar
  assert.equal(k.ve('a').bois.z, 1); assert.equal(k.r.r.bois.z, 3); // a tela ainda mostra os bois de antes da entrada
});

test('quem chega na primeira carta recebe uma mão espalhada, não só as altas', () => {
  let baixas = 0; const N = 200;
  for (let g = 0; g < N; g++) { const j = sozinho('boi', 5), meio = j.r.r.topo / 2; chega(j, 'z'); baixas += j.ve('z').mao.filter((c) => c <= meio).length; }
  assert.ok(Math.abs(baixas / N - 4) < 0.6, `${baixas / N} cartas baixas em 8`);
});

test('quem entrou tarde não paga prenda', () => {
  const j = sozinho('boi', 3); while (j.r.r.vez < 8) j.passa(); chega(j, 'z');
  j.r.r.bois = { a: 2, b: 6, c: 1, z: 9 }; j.passa(); assert.equal(j.r.r.delta.z, 0); assert.deepEqual(j.m.PAYS.boi(j.r.r), ['b']);
  j.r.r.bois = { a: 2, b: 2, c: 2, z: 9 }; assert.deepEqual(j.m.PAYS.boi(j.r.r), []);
});

test('pelo servidor: "Pôr na mesa" e a troca de quem saiu não recomeçam a partida', async () => {
  const m = await abre(), a = await m.entra('Ana'), b = await m.entra('Beto', a.code), c = await m.entra('Caio', a.code);
  a.manda({ t: 'kind', kind: 'boi' }); await a.espera((x) => x.st.kind === 'boi'); a.manda({ t: 'start' });
  for (const x of [a, b, c]) { await x.espera((y) => y.st.phase === 'boi_escolhe'); x.manda({ t: 'boi_carta', c: x.st.mao[0], n: 1 }); }
  await a.espera((x) => x.st.phase === 'boi_mesa'); a.manda({ t: 'force' }); await a.espera((x) => x.st.phase === 'boi_escolhe' && x.st.vez === 2);
  const { filas, mao, bois: tem } = a.st, d = await m.entra('Duda', a.code);
  await a.espera((x) => x.st.entra?.ids.includes(d.st.me)); assert.equal(a.st.entra.modo, 'vivo'); a.manda({ t: 'poe', id: d.st.me, modo: 'vivo' });
  await d.espera((x) => !x.st.fora); assert.equal(d.st.vez, 2); assert.equal(d.st.mao.length, 7); assert.deepEqual(d.st.filas, filas); assert.ok(Number.isInteger(d.st.bois[d.st.me]));
  b.manda({ t: 'leave' }); await a.espera((x) => x.st.players.length === 3);
  const e = await m.entra('Elis', a.code); c.manda({ t: 'leave' }); // sobravam 3: quem espera fica com o lugar
  await e.espera((x) => !x.st.fora); assert.equal(e.st.vez, 2); assert.equal(e.st.mao.length, 7);
  await a.espera((x) => x.st.players.length === 3); assert.deepEqual([a.st.filas, a.st.mao, a.st.bois[a.st.me]], [filas, mao, tem[a.st.me]]);
  for (const x of [a, b, c, d, e]) await x.sai();
});
