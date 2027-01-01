'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./mesa');

test('mesa sem som: só quem comanda muda, a TV recebe, e a escolha continua na outra partida', async () => {
  const m = await abre(), a = await m.entra('Ana'), b = await m.entra('Zeca', a.code), tv = await m.tv(a.code); await m.entra('Cida', a.code);
  b.manda({ t: 'silencio', v: true }); await b.espera((c) => c.msgs.some((x) => x.t === 'error'));
  assert.ok(!b.st.cfg.silencio);
  a.manda({ t: 'silencio', v: true }); await Promise.all([a, b, tv].map((x) => x.espera((c) => c.st.cfg.silencio === true)));
  a.manda({ t: 'cfg', cfg: { rounds: 2 } }); a.manda({ t: 'kind', kind: 'impostor' }); await b.espera((c) => c.st.kind === 'impostor' && c.st.cfg.rounds === 2);
  assert.equal(b.st.cfg.silencio, true);
  a.manda({ t: 'start' }); await b.espera((c) => c.st.phase !== 'lobby');
  a.manda({ t: 'silencio', v: false }); await tv.espera((c) => c.st.cfg.silencio === false); // também no meio do jogo
  await Promise.all([a, b, tv].map((x) => x.sai()));
});
