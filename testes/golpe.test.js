'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./mesa');
const retrospectiva = require('../retrospectiva');

// o Golpe sozinho, sem servidor: sem relógio e com sorteio previsível
function mesaDeGolpe() {
  const golpe = require('../golpe')({ pick: (a) => a[0], shuffle: (a) => [...a], rnd: () => 0, get: () => null, online: () => true, later: () => {}, tableOrder: (r, ids) => ids, pay: () => {}, clock: () => {} });
  const r = { kind: 'golpe', cfg: {}, players: [{ id: 'a' }, { id: 'b' }] };
  golpe.start.golpe(r, r.players, ['a', 'b']);
  return { golpe, r };
}

test('último vivo sai durante a queda do rival: vence quem caiu por último', () => {
  const { golpe, r } = mesaDeGolpe();
  golpe.force(r); // todo mundo viu as cartas
  r.r.vez = 'a'; r.r.moedas.a = 7; r.r.mao.b[0].up = true; // b só tem mais uma carta
  golpe.acts.gJoga(r, { id: 'a' }, { a: 'golpe', alvo: 'b', k: r.r.k });
  golpe.force(r); // o golpe acerta
  assert.equal(r.r.et, 'queda');
  assert.deepEqual(r.r.mortos, ['b']);
  golpe.leave(r, 'a');
  assert.equal(r.phase, 'g_fim');
  assert.equal(r.r.win, 'b');
});

test('quem vence depois de cair não paga a prenda', () => {
  const { golpe, r } = mesaDeGolpe();
  golpe.force(r);
  r.r.vez = 'a'; r.r.moedas.a = 7; r.r.mao.b[0].up = true;
  golpe.acts.gJoga(r, { id: 'a' }, { a: 'golpe', alvo: 'b', k: r.r.k });
  golpe.force(r);
  golpe.leave(r, 'a'); // b, o único que caiu, é também quem vence
  assert.deepEqual(golpe.PAYS.golpe(r.r), []);
});

test('quem vence o Golpe ganha o prêmio na retrospectiva', () => {
  const { cards } = retrospectiva([{ id: 'a', key: 'a', s: { golpes: 2, pontos: 2 } }, { id: 'b', key: 'b', s: {} }], { rodadas: 2 });
  assert.deepEqual(cards.find((c) => c.k === 'golpista').ids, ['a']);
});

test('sala criada e segunda pessoa entra', async () => {
  const m = await abre(), a = await m.entra('Ana'), b = await m.entra('Beto', a.code);
  await a.espera((c) => c.st.players.length === 2);
  assert.equal(b.st.code, a.code);
});
