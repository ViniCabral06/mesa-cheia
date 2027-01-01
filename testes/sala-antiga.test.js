'use strict';
/* Sala guardada por uma versão anterior, parada no pódio sem a votação: não pode quebrar. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const { abre } = require('./mesa');

test('sala antiga no pódio, sem votação, segue funcionando', async () => {
  // o servidor lê a cópia ao ser carregado, então ela é escrita antes de abrir
  fs.writeFileSync(process.env.DATA_FILE, JSON.stringify([{
    code: 'BBBB', kind: 'provavel', phase: 'final', round: 1, game: 1, rev: 1, touched: Date.now(), owner: 'aa',
    players: [{ id: 'aa', token: 't1', name: 'Ana', g: 'f', av: 1, skin: '', lk: '', score: 1, wins: 1, away: 0 }],
    pool: [], used: [], r: { ids: ['aa'], delta: {}, votes: {} }, cfg: { rounds: 5, words: 3, packs: ['geral'], dir: 1 },
  }]));
  const c = await (await abre()).tv('BBBB');
  c.manda({ t: 'resume', code: 'BBBB', token: 't1' });
  await c.espera(() => c.st);
  assert.equal(c.st.phase, 'final');
  assert.equal(c.st.prox, undefined);
  const antes = c.msgs.length;
  c.manda({ t: 'voto', kind: 'provavel' });
  c.manda({ t: 'prox' });
  c.manda({ t: 'lobby' });
  await c.espera(() => c.st.phase === 'lobby');
  assert.deepEqual(c.msgs.slice(antes).filter((m) => m.t === 'error'), []);
  await c.sai();
});
