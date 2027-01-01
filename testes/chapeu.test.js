'use strict';
/* O chapéu de festa (gorro de Natal, cone de Ano Novo) é escolha de cada um. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./mesa');

test('quem tira o chapéu de festa aparece sem ele para a mesa toda, e só ele', async () => {
  const m = await abre(), a = await m.entra('Ana'), b = await m.entra('Beto', a.code);
  const de = (c, nome) => c.st.players.find((p) => p.name === nome).nohat;
  await a.espera((c) => c.st.players.length === 2);
  assert.equal(de(b, 'Ana'), false);
  a.manda({ t: 'look', nohat: true });
  await b.espera((c) => de(c, 'Ana') === true);
  assert.equal(de(b, 'Beto'), false);
  a.manda({ t: 'look', lk: '0123' }); // mexer no resto do boneco não devolve o chapéu
  await b.espera((c) => c.st.players.find((p) => p.name === 'Ana').lk === '0123');
  assert.equal(de(b, 'Ana'), true);
  a.manda({ t: 'look', nohat: false });
  await b.espera((c) => de(c, 'Ana') === false);
  await a.sai(); await b.sai();
});
