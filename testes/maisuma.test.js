'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { sozinho } = require('./jogo');
const { abre } = require('./mesa');
const { baralho, soma } = require('../jogos/maisuma');

const quer = (j, i, v) => j.faz(i, 'mais_quer', { v, n: j.r.r.vez });
// arruma a mão de alguém e as próximas cartas: cada um que puxa leva a primeira do monte, na ordem da mesa
const mesa = (maos, topo = []) => { const j = sozinho('maisuma', Object.keys(maos).length); Object.assign(j.r.r.mao, structuredClone(maos)); j.r.r.monte = [...topo, ...j.r.r.monte]; return j; };
const decide = (j, o) => { for (const i in o) quer(j, i, o[i]); };

test('o baralho: n cópias do número n, 3 de cada especial, um a cada 6 pessoas', () => {
  const b = baralho(6), conta = (c) => b.filter((x) => x === c).length;
  assert.equal(b.length, 61);
  for (let n = 1; n <= 10; n++) assert.equal(conta(n), n);
  assert.deepEqual([conta('chance'), conta('dobro')], [3, 3]);
  assert.deepEqual([3, 7, 12, 13, 20].map((n) => baralho(n).length), [61, 122, 122, 183, 244]);
});

test('cada um começa com um número na mão, para já haver o que arriscar', () => {
  for (let k = 0; k < 30; k++) { const j = sozinho('maisuma', 20); for (const i of j.ids) { assert.equal(j.r.r.mao[i].length, 1); assert.ok(Number.isInteger(j.r.r.mao[i][0])); } assert.equal(j.r.r.monte.length, 224); }
});

test('repetiu, zera; com Segunda Chance, só perde a chance', () => {
  const j = mesa({ a: [4, 9], b: [4, 'chance', 7], c: [3] }, [9, 7]);
  decide(j, { a: 'puxa', b: 'puxa', c: 'para' });
  assert.equal(j.r.phase, 'mais_vira');
  const v = j.ve('c');
  assert.deepEqual(v.est, { a: 'estourou', b: 'joga', c: 'parou' });
  assert.deepEqual(v.veio, { a: 9, b: 7 }); assert.deepEqual(v.salvou, { b: true });
  j.passa();
  assert.deepEqual(j.r.r.mao.b, [4, 7]); // sai a chance e sai a repetida
  quer(j, 'b', 'para');
  assert.equal(j.r.phase, 'mais_fim');
  assert.deepEqual(j.r.r.delta, { a: 0, b: 11, c: 3 });
  assert.deepEqual(j.m.PAYS.maisuma(j.r.r), ['a']);
});

test('Dobro dobra a soma, e o bônus de 15 entra depois', () => {
  assert.equal(soma([4, 9]), 13); assert.equal(soma([4, 'dobro', 9]), 26); assert.equal(soma(['chance', 5]), 5); assert.equal(soma([4, 'dobro', 9, 'dobro']), 26); // só um conta
  assert.equal(soma([1, 2, 3, 4, 5, 6, 'dobro', 7]), 71);
  const j = mesa({ a: [1, 2, 3, 4, 5, 6, 'dobro'], b: [8], c: [9] }, [7]);
  decide(j, { b: 'para', c: 'para', a: 'puxa' }); j.passa();
  assert.equal(j.r.r.delta.a, 71);
});

test('sete diferentes encerra a rodada para todos', () => {
  const j = mesa({ a: [1, 2, 3, 4, 5, 6], b: [8, 2], c: [9] }, [7, 10, 9]);
  decide(j, { a: 'puxa', b: 'puxa', c: 'puxa' });
  assert.equal(j.ve('b').est.a, 'sete'); assert.equal(j.ve('b').acaba, true);
  j.passa();
  assert.equal(j.r.phase, 'mais_fim');
  assert.deepEqual(j.r.r.delta, { a: 43, b: 20, c: 0 }); // quem ainda jogava guarda o que tem; quem repetiu na mesma virada, não
});

test('especial não conta para os sete', () => {
  const j = mesa({ a: [1, 2, 3, 4, 5, 'dobro'], b: [8], c: [9] }, ['chance']);
  decide(j, { a: 'puxa', b: 'para', c: 'para' });
  assert.equal(j.r.r.est.a, 'joga'); j.passa(); assert.equal(j.r.phase, 'mais_escolhe');
});

test('quem parou não recebe mais carta', () => {
  const j = mesa({ a: [4], b: [5], c: [6] }, [1, 2, 3]);
  decide(j, { a: 'para', b: 'puxa', c: 'puxa' }); j.passa();
  assert.ok(j.m.done(j.r, 'a')); // a mesa não espera por quem parou
  quer(j, 'a', 'puxa'); decide(j, { b: 'puxa', c: 'para' });
  assert.deepEqual(j.r.r.mao.a, [4]); assert.ok(!('a' in j.r.r.veio));
});

test('quem não escolheu a tempo para, e guarda o que tem', () => {
  const j = mesa({ a: [4], b: [5], c: [6] }, [1]);
  quer(j, 'a', 'puxa'); j.passa();
  assert.deepEqual(j.r.r.est, { a: 'joga', b: 'parou', c: 'parou' });
  j.passa(); j.passa();
  assert.equal(j.r.phase, 'mais_fim'); assert.deepEqual(j.r.r.delta, { a: 5, b: 5, c: 6 });
});

test('todos param: a rodada acaba sem virada, e ninguém paga', () => {
  const j = sozinho('maisuma', 3);
  decide(j, { a: 'para', b: 'para', c: 'para' });
  assert.equal(j.r.phase, 'mais_fim'); assert.deepEqual(j.m.PAYS.maisuma(j.r.r), []);
});

test('20 pessoas puxando sempre: o baralho não acaba', () => {
  for (const n of [3, 6, 12, 18, 20]) for (let k = 0; k < 150; k++) {
    const j = sozinho('maisuma', n); let voltas = 0;
    while (j.r.phase !== 'mais_fim') {
      assert.ok(voltas++ < 60);
      if (j.r.phase === 'mais_escolhe') for (const i of j.ids) quer(j, i, 'puxa'); else j.passa();
      assert.ok(Object.values(j.r.r.mao).flat().every(Boolean));
    }
  }
});

test('o baralho não vai para nenhuma visão, e a escolha dos outros é segredo até virar', () => {
  const j = sozinho('maisuma', 4), chaves = ['delta', 'est', 'eu', 'maos', 'ms', 'tempo', 'vez'];
  const antes = JSON.stringify({ ...j.ve('b'), ms: 0 });
  quer(j, 'a', 'puxa'); quer(j, 'c', 'para');
  for (const i of [...j.ids, 'fora']) assert.deepEqual(Object.keys(j.ve(i)).sort(), chaves);
  assert.equal(JSON.stringify({ ...j.ve('b'), ms: 0 }), antes);
  assert.equal(j.ve('a').eu, 'puxa'); assert.equal(j.ve('fora').eu, null);
  j.passa();
  for (const i of [...j.ids, 'fora']) assert.deepEqual(Object.keys(j.ve(i)).sort(), [...chaves, 'acaba', 'salvou', 'veio'].sort());
  j.passa(); while (j.r.phase !== 'mais_fim') j.passa();
  assert.ok(!('monte' in j.ve('a')));
});

test('toque atrasado, repetido ou quebrado não muda nada', () => {
  const j = mesa({ a: [4], b: [5], c: [6] }, [1, 2, 3, 7]);
  for (const v of ['', null, 1, 'puxar']) { j.faz('a', 'mais_quer', { v, n: 1 }); assert.equal(j.ve('a').eu, null); }
  quer(j, 'a', 'para'); quer(j, 'a', 'puxa'); assert.equal(j.ve('a').eu, 'para');
  decide(j, { b: 'puxa', c: 'puxa' }); quer(j, 'b', 'para'); assert.equal(j.r.r.est.b, 'joga');
  j.passa(); j.faz('b', 'mais_quer', { v: 'para', n: 1 }); assert.equal(j.ve('b').eu, null); // toque da virada que passou
});

test('quem sai não trava a mesa, nem na escolha nem na virada', () => {
  const j = mesa({ a: [4], b: [5], c: [6], d: [7] }, [1, 2]);
  decide(j, { a: 'para', b: 'para', c: 'para' });
  assert.equal(j.r.phase, 'mais_escolhe');
  assert.ok(j.m.leave(j.r, 'd')); j.m.auto(j.r);
  assert.equal(j.r.phase, 'mais_fim'); assert.deepEqual(j.r.r.delta, { a: 4, b: 5, c: 6 });
  const k = mesa({ a: [4], b: [5], c: [6], d: [7] }, [1]);
  decide(k, { a: 'para', b: 'para', c: 'para', d: 'puxa' }); k.m.leave(k.r, 'd');
  assert.ok(!('d' in k.ve('a').veio)); k.passa(); assert.equal(k.r.phase, 'mais_fim');
});

test('bots jogam a rodada inteira sozinhos', () => {
  const j = sozinho('maisuma', 8); let voltas = 0;
  while (j.r.phase !== 'mais_fim') { assert.ok(voltas++ < 60); for (const p of j.r.players) j.m.bot(j.r, p, j.m.acts); if (j.r.phase === 'mais_vira') j.passa(); }
});

test('pelo servidor: a rodada vai até o resultado e ninguém recebe o monte', async () => {
  const m = await abre(), a = await m.entra('Ana'), l = [a, await m.entra('Beto', a.code), await m.entra('Caio', a.code)];
  a.manda({ t: 'kind', kind: 'maisuma' }); await a.espera((x) => x.st.kind === 'maisuma' && x.st.players.length === 3); a.manda({ t: 'start' });
  for (const x of l) { await x.espera((y) => y.st.phase === 'mais_escolhe'); assert.ok(!JSON.stringify(x.st).includes('monte')); }
  a.manda({ t: 'mais_quer', v: 'puxa', n: 1 }); for (const x of l.slice(1)) x.manda({ t: 'mais_quer', v: 'para', n: 1 });
  await a.espera((x) => x.st.phase === 'mais_vira' && a.st.me in x.st.veio);
  await a.espera((x) => ['mais_escolhe', 'mais_fim'].includes(x.st.phase), 5000);
  if (a.st.phase === 'mais_escolhe') a.manda({ t: 'mais_quer', v: 'para', n: a.st.vez });
  await a.espera((x) => x.st.phase === 'mais_fim');
});
