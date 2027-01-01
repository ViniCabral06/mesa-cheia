'use strict';
/* Um celular só, com relógio: cada pessoa ganha o tempo inteiro, e quem demora não trava a mesa. Os relógios daqui correm depressa. */
process.env.TEMPO_X = '0.02'; // 60 segundos viram 1,2
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./mesa');

async function sala(kind, cfg) {
  const m = await abre(), a = await m.entra('Ana');
  for (const [i, name] of ['Bruno', 'Cida'].entries()) { a.manda({ t: 'adota', name, g: 'm' }); await a.espera((c) => c.st.players.length === i + 2); }
  a.manda({ t: 'kind', kind }); a.manda({ t: 'cfg', cfg }); await a.espera((c) => c.st.kind === kind && Object.entries(cfg).every(([k, v]) => c.st.cfg[k] === v));
  return { m, a };
}
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));

test('Stop: a letra só aparece na vez, o tempo é de cada um, e o que já estava escrito vale', async () => {
  const { m, a } = await sala('stop', { rounds: 1, stopQuem: 'host', stopTempo: 60 });
  a.manda({ t: 'start' }); await a.espera((c) => c.st.phase === 'sto_lista'); a.manda({ t: 'force' });
  await a.espera((c) => c.st.phase === 'sto_escreve');
  await espera(1500); // a cortina não gasta o tempo de ninguém
  assert.equal(a.st.phase, 'sto_escreve');
  const tv = await m.tv(a.code); assert.ok(!('letra' in tv.st) || !tv.st.letra, 'a TV não entrega a letra antes da vez'); await tv.sai();
  const foram = [];
  for (let i = 0; i < 3; i++) {
    const id = a.st.passa; assert.ok(id); assert.equal(a.st.letra, ''); assert.equal(a.st.ms, undefined); foram.push(id);
    a.manda({ t: 'peguei', id, como: '' }); await a.espera((c) => c.st.me === id);
    assert.ok(a.st.ms > 900 && a.st.tempo === 1.2, `tempo cheio: ${a.st.ms}`); assert.match(a.st.letra, /^[A-Z]$/);
    a.manda({ t: 'sto_rasc', le: a.st.letra, l: a.st.cats.map(() => `${a.st.letra}oisa${'abc'[i]}`), como: id });
    if (i < 2) await a.espera((c) => c.st.passa && c.st.passa !== id); // ninguém tocou: o tempo acabou e o celular seguiu
  }
  await a.espera((c) => c.st.phase === 'sto_confere');
  assert.equal(new Set(foram).size, 3); assert.equal(a.st.grupos.length, 3); assert.equal(a.st.gritou, null);
  await a.sai();
});

test('mesa sem som: só quem comanda muda, a TV recebe, e a escolha continua na outra partida', async () => {
  const { m, a } = await sala('stop', { rounds: 1 }), b = await m.entra('Zeca', a.code), tv = await m.tv(a.code);
  b.manda({ t: 'silencio', v: true }); await b.espera((c) => c.msgs.some((x) => x.t === 'error'));
  assert.ok(!b.st.cfg.silencio);
  a.manda({ t: 'silencio', v: true }); await Promise.all([a, b, tv].map((x) => x.espera((c) => c.st.cfg.silencio === true)));
  a.manda({ t: 'cfg', cfg: { rounds: 2 } }); a.manda({ t: 'kind', kind: 'impostor' }); await b.espera((c) => c.st.kind === 'impostor' && c.st.cfg.rounds === 2);
  assert.equal(b.st.cfg.silencio, true);
  a.manda({ t: 'start' }); await b.espera((c) => c.st.phase !== 'lobby');
  a.manda({ t: 'silencio', v: false }); await tv.espera((c) => c.st.cfg.silencio === false); // também no meio do jogo
  await Promise.all([a, b, tv].map((x) => x.sai()));
});
