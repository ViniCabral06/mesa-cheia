'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { sozinho } = require('./jogo');
const { abre } = require('./mesa');
const { bois, poe } = require('../jogos/boi');

const joga = (j, i, c) => j.faz(i, 'boi_carta', { c });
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
    assert.deepEqual(l.sort((a, b) => a - b), Array.from({ length: 8 * n + filas }, (_, i) => i + 1));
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
    const j = sozinho('boi', n); while (j.r.phase !== 'boi_fim') j.passa();
    const s = (l) => l.reduce((a, b) => a + b, 0);
    assert.equal(s(Object.values(j.r.r.bois)) + s(j.r.r.filas.flat().map(bois)), s(Array.from({ length: 8 * n + j.r.r.filas.length }, (_, i) => bois(i + 1))));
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
  for (const x of l) x.manda({ t: 'boi_carta', c: x.st.mao[7] });
  await a.espera((x) => x.st.phase === 'boi_mesa'); assert.equal(a.st.lances.length, 3); assert.equal(a.st.mao.length, 7);
});
