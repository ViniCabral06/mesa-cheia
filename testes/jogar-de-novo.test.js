'use strict';
/* "Jogar de novo" recusado não pode estragar o pódio que está na tela. */
process.env.AWAY_LIMIT = '150'; // antes do servidor carregar: quem caiu deixa de contar quase na hora
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./mesa');

test('jogar de novo recusado: o pódio, os pontos e os votos ficam como estavam', async () => {
  const m = await abre(), a = await m.entra('Ana'), b = await m.entra('Beto', a.code), c = await m.entra('Caio', a.code);
  const todos = [a, b, c];
  await a.espera(() => a.st.players.length === 3);
  a.manda({ t: 'cfg', cfg: { write: false, rounds: 1 } });
  a.manda({ t: 'kind', kind: 'provavel' });
  a.manda({ t: 'start' });
  for (const q of todos) await q.espera(() => q.st.phase === 'likely');
  for (const q of todos) q.manda({ t: 'likely', target: a.st.me });
  await a.espera(() => a.st.phase === 'tally');
  a.manda({ t: 'finish' });
  for (const q of todos) await q.espera(() => q.st.phase === 'final');
  a.manda({ t: 'voto', kind: 'provavel' });
  b.manda({ t: 'voto', kind: 'provavel' });
  await a.espera(() => Object.keys(a.st.prox.votos).length === 2);
  const pontos = () => a.st.players.map((p) => p.score), antes = pontos(), prox = a.st.prox;
  assert.ok(antes.some((n) => n > 0), 'o teste precisa de alguém com ponto');

  await c.sai();
  await a.espera(() => a.st.players.some((p) => !p.on));
  await new Promise((ok) => setTimeout(ok, 250)); // passou do AWAY_LIMIT: sobram 2 para a próxima
  const desde = a.msgs.length;
  a.manda({ t: 'again' });
  await a.espera(() => a.msgs.slice(desde).some((x) => x.t === 'state'));
  assert.equal(a.msgs.slice(desde).find((x) => x.t === 'error')?.text, 'Precisa de pelo menos 3 pessoas conectadas.');
  assert.equal(a.st.phase, 'final');
  assert.deepEqual(pontos(), antes);
  assert.deepEqual(a.st.prox, prox);
  await Promise.all([a.sai(), b.sai()]);
});
