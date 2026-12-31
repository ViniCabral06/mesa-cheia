'use strict';
/* O servidor voltou com salas salvas no meio de uma fase, e o relógio delas venceu enquanto ele estava fora. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const { abre } = require('./mesa');

require('../jogos').push((f) => ({
  kind: 'mentirinha', nome: 'Mentirinha', min: 3, tut: 1, timed: ['men_toca'], results: ['men_fim'],
  start() {}, close: { men_toca(r) { r.phase = 'men_fim'; } }, done: () => false, acts: {}, view: () => ({}), bot() {},
}));

function sala(code, kind, phase, x, pessoa = {}) {
  const ids = ['a', 'b', 'c', 'd'].map((i) => code + i);
  return {
    code, kind, phase, round: 1, game: 1, rev: 1, owner: ids[0], pool: [], used: [], touched: Date.now(), cfg: { rounds: 5, packs: ['geral'], dir: 1 },
    players: ['Ana', 'Beto', 'Caio', 'Duda'].map((name, i) => ({ id: ids[i], token: 't' + ids[i], name, g: 'm', av: i, score: 0, away: 0, ...pessoa })),
    r: { ids, k: 1, end: Date.now() - 60000, sec: 30, delta: {}, votes: {}, ready: [], ...x },
  };
}
const adulto = { ctMaior: 's', ctPar: 'mix' }; // com eles, fechar ct_idade começaria a rodada
fs.writeFileSync(process.env.DATA_FILE, JSON.stringify([
  sala('TRAC', 'traco', 'tra_vez', { falso: 'TRACa', w: 'Gato', cat: 'Bicho', cor: {}, fila: ['TRACa', 'TRACb'], at: 0, tr: [] }),
  sala('MENT', 'mentirinha', 'men_toca', { relogio: 'men_toca' }),
  sala('CTMP', 'contatinho', 'ct_idade', { faz: [], sab: {} }, adulto),
  sala('CSEM', 'contatinho', 'ct_idade', { faz: [], sab: {}, sem: true, end: 0 }, adulto),
]));

test('alguém volta e a fase vencida anda em cerca de 2 s', async () => {
  const m = await abre(), t0 = Date.now();
  const [traco, men, idade] = await Promise.all(['TRAC', 'MENT', 'CTMP'].map((c) => m.entra('Ana', c)));
  assert.equal(men.st.phase, 'men_toca'); assert.equal(traco.st.at, 0);
  await Promise.all([traco.espera((c) => c.st.at === 1, 4000), men.espera((c) => c.st.phase === 'men_fim', 4000), idade.espera((c) => c.st.phase !== 'ct_idade', 4000)]);
  assert.ok(Date.now() - t0 > 1500, 'fechou antes de a mesa ver a tela');
});

test('contatinho sem relógio continua parado', async () => {
  const c = await (await abre()).entra('Ana', 'CSEM');
  await new Promise((ok) => setTimeout(ok, 2600));
  assert.equal(c.st.phase, 'ct_idade');
  assert.equal(c.st.sem, true);
});
