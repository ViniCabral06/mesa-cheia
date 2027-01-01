'use strict';
/* "Seguir sem esperar" leva a fase que o anfitrião estava vendo: se ela já mudou, a seguinte não é pulada. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { abre } = require('./mesa');

async function mesa(kind) {
  const m = await abre(), a = await m.entra('Ana'), l = [a]; for (const nome of ['Beto', 'Caio']) l.push(await m.entra(nome, a.code));
  a.manda({ t: 'kind', kind }); await a.espera((x) => x.st.kind === kind && x.st.players.length === 3); a.manda({ t: 'start' });
  return l;
}
// o servidor responde a todo toque com o estado: dois toques depois, o primeiro já foi tratado
const parado = async (a) => { const antes = a.msgs.length; a.manda({ t: 'ping' }); await a.espera((x) => x.msgs.slice(antes).some((m) => m.t === 'pong')); return a.st; };
const em = (s, ...mais) => Object.fromEntries(['phase', 'game', 'round', ...mais].map((k) => [k, s[k]]));

test('jogo antigo: o seguir da fase passada é ignorado, o da fase certa vale, e a página antiga também', async () => {
  const l = await mesa('provavel'), [a] = l; await a.espera((x) => x.st.phase === 'writing'); a.manda({ t: 'force', em: em(a.st) }); a.manda({ t: 'force', em: em(a.st) });
  await a.espera((x) => x.st.phase === 'likely'); assert.equal((await parado(a)).phase, 'likely'); const visto = em(a.st);
  a.manda({ t: 'force', em: visto }); await a.espera((x) => x.st.phase === 'tally');
  a.manda({ t: 'next' }); await a.espera((x) => x.st.phase === 'likely' && x.st.round === 2);
  a.manda({ t: 'force', em: visto }); assert.equal((await parado(a)).phase, 'likely'); // mesma fase, rodada passada
  a.manda({ t: 'force', em: { ...em(a.st), phase: 'choose' } }); assert.equal((await parado(a)).phase, 'likely');
  a.manda({ t: 'force' }); await a.espera((x) => x.st.phase === 'tally');
  for (const x of l) await x.sai();
});

test('jogo novo: votação que fechou na hora do toque não leva a revelação junto', async () => {
  const l = await mesa('verdades'), [a] = l;
  for (const x of l) { await x.espera((y) => y.st.phase === 'ver_escreve'); x.manda({ t: 'ver_diz', l: ['um barco', 'dois patos', 'um tombo'], falsa: 0 }); }
  await a.espera((x) => x.st.phase === 'ver_vota'); const voto = em(a.st, 'n');
  a.manda({ t: 'force', em: voto }); a.manda({ t: 'force', em: voto }); // o segundo chega com a fase já trocada
  await a.espera((x) => x.st.phase === 'ver_revela'); assert.equal((await parado(a)).phase, 'ver_revela');
  a.manda({ t: 'force', em: em(a.st, 'n') }); await a.espera((x) => x.st.phase === 'ver_vota' && x.st.n === 2);
  a.manda({ t: 'force', em: voto }); assert.equal((await parado(a)).phase, 'ver_vota'); // mesma fase, vez da pessoa anterior
  a.manda({ t: 'force', em: 'lixo' }); await a.espera((x) => x.st.phase === 'ver_revela');
  for (const x of l) await x.sai();
});

test('nenhuma tela manda o seguir sem dizer o que estava vendo', () => {
  const pub = path.join(__dirname, '..', 'public'), js = [pub, path.join(pub, 'jogos')].flatMap((d) => fs.readdirSync(d).filter((n) => n.endsWith('.js')).map((n) => path.join(d, n)));
  for (const f of js) assert.ok(!/t: 'force' \}/.test(fs.readFileSync(f, 'utf8')), f);
});
