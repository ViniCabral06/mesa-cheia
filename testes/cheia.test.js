'use strict';
/* Jogo com limite de gente e mais uma pessoa na sala: a noite não trava, e quem sobrou entra na frente na próxima. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./mesa');

const fora = (l) => l.filter((c) => c.st.fora);
// fecha a partida: quem comanda toca em seguir até o resultado
async function acaba(a, fim) {
  for (let k = 0; a.st.phase !== fim; k++) {
    assert.ok(k < 200, 'a partida não acabou');
    const n = a.msgs.length; a.manda({ t: 'force' }); await a.espera((x) => x.msgs.length > n);
  }
}
for (const [kind, max, fim, ajuste] of [['fio', 6, 'fio_fim', { fioNivel: 2 }], ['nalata', 12, 'lat_fim', {}]]) {
  test(`${kind}: com ${max + 1} na sala, a partida seguinte começa, e quem fica de fora reveza`, { timeout: 60000 }, async (t) => {
    const m = await abre(), l = []; t.after(async () => { for (const c of l) await c.sai(); });
    l.push(await m.entra('P0')); const [a] = l;
    for (let k = 1; k < max; k++) l.push(await m.entra('P' + k, a.code));
    a.manda({ t: 'kind', kind }); await a.espera((x) => x.st.kind === kind && x.st.players.length === max);
    a.manda({ t: 'cfg', cfg: ajuste }); a.manda({ t: 'start' });
    await a.espera((x) => !['lobby'].includes(x.st.phase));
    const z = await m.entra('Zeca', a.code); l.push(z);
    await a.espera((x) => x.st.players.length === max + 1 && x.st.cheia); await z.espera((x) => x.st.fora && x.st.cheia);
    assert.ok(!a.st.entra, 'mesa cheia não oferece pôr ninguém');
    a.manda({ t: 'poe', id: z.st.me, modo: 'vivo' }); a.manda({ t: 'poe', id: z.st.me, modo: 'refaz' });
    await a.espera((x) => x.msgs.filter((q) => q.t === 'error').length >= 2); assert.ok(z.st.fora);

    const ficaram = [z.st.me];
    for (let k = 0; k < 4; k++) {
      await acaba(a, fim);
      const { game, round } = a.st; a.manda({ t: 'next' });
      await a.espera((x) => x.st.round > round || x.st.phase === 'final');
      if (a.st.phase === 'final') { a.manda({ t: 'again' }); await a.espera((x) => x.st.game > game); }
      const agora = a.st; for (const c of l) await c.espera((x) => x.st.game === agora.game && x.st.round === agora.round && x.st.phase !== fim && x.st.phase !== 'final');
      assert.equal(a.msgs.filter((q) => q.t === 'error').length, 2, 'nenhuma recusa nova');
      const f = fora(l); assert.equal(f.length, 1); assert.ok(!ficaram.includes(f[0].st.me), 'ninguém fica de fora duas vezes antes de todos'); ficaram.push(f[0].st.me);
    }
  });
}

test('na sala, mesa grande demais continua só com o aviso', async (t) => {
  const m = await abre(), l = [await m.entra('P0')]; t.after(async () => { for (const c of l) await c.sai(); });
  for (let k = 1; k < 7; k++) l.push(await m.entra('P' + k, l[0].code));
  const [a] = l; a.manda({ t: 'kind', kind: 'fio' }); await a.espera((x) => x.st.kind === 'fio' && x.st.players.length === 7); a.manda({ t: 'start' });
  await a.espera((x) => x.msgs.some((q) => q.t === 'error')); assert.equal(a.msgs.find((q) => q.t === 'error').text, 'Corte o Fio vai até 6 pessoas.'); assert.equal(a.st.phase, 'lobby');
});

test('saiu alguém da mesa cheia e a rodada recomeça: quem jogava continua, e quem esperava é quem entra', async (t) => {
  const m = await abre(), l = [await m.entra('P0')]; t.after(async () => { for (const c of l) await c.sai(); });
  for (let k = 1; k < 6; k++) l.push(await m.entra('P' + k, l[0].code));
  const [a] = l; a.manda({ t: 'kind', kind: 'fio' }); await a.espera((x) => x.st.kind === 'fio' && x.st.players.length === 6); a.manda({ t: 'start' }); await a.espera((x) => x.st.phase === 'fio_ve');
  for (const nome of ['Zeca', 'Yara']) l.push(await m.entra(nome, a.code));
  const yara = l.at(-1); await a.espera((x) => x.st.players.length === 8);
  l[3].manda({ t: 'leave' }); await a.espera((x) => x.st.players.length === 7 && x.st.entra);
  assert.equal(a.st.entra.modo, 'refaz'); a.manda({ t: 'poe', id: yara.st.me, modo: 'refaz' });
  await yara.espera((x) => !x.st.fora); await l[6].espera((x) => x.st.fora); for (const k of [0, 1, 2, 4, 5]) assert.ok(!l[k].st.fora);
});
