'use strict';
/* Quem é a caixa de som da mesa. Arquivo próprio: o prazo para outro assumir é lido quando o servidor carrega. */
process.env.HOST_GRACE = '200';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./mesa');

async function mesaDeTres() {
  const m = await abre(), a = await m.entra('Ana'), b = await m.entra('Beto', a.code), c = await m.entra('Caio', a.code);
  await a.espera((x) => x.st.players.length === 3);
  a.manda({ t: 'co', id: c.st.me });
  await c.espera((x) => x.st.co === x.st.me);
  await b.espera((x) => x.st.co === c.st.me);
  return { a, b, c };
}

test('com co-anfitrião na sala, só quem comanda recebe caixa', async () => {
  const { a, b, c } = await mesaDeTres();
  assert.deepEqual([a, b, c].map((x) => x.st.caixa), [true, false, false]);
});

test('o dono some e outro assume: a caixa passa junto', async () => {
  const { a, b, c } = await mesaDeTres();
  const dono = a.st.me;
  await a.sai();
  await c.espera((x) => x.st.host !== dono);
  await b.espera((x) => x.st.host !== dono);
  assert.equal(c.st.host, c.st.me); // o co-anfitrião tem a preferência
  assert.deepEqual([b.st.caixa, c.st.caixa], [false, true]);
});

test('no Golpe o cofre não toma o lugar da caixa de som', async () => {
  const { a, b, c } = await mesaDeTres();
  a.manda({ t: 'lobby', kind: 'golpe' });
  a.manda({ t: 'start' });
  for (const x of [a, b, c]) await x.espera(() => x.st.phase === 'g_jogo');
  assert.deepEqual([a, b, c].map((x) => x.st.caixa), [true, false, false]);
  assert.equal(a.st.cofre, 0); // o dinheiro do cofre continua chegando, com outro nome
});
