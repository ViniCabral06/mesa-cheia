'use strict';
/* Um celular só: a partida inteira por uma conexão, e o segredo de cada um só depois do toque dele. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { abre } = require('./mesa');
const { JOGOS } = require('../passa');

const nomes = ['Bruno', 'Cida', 'Dudu', 'Edna'];
async function sala(kind, cfg, extra = nomes) {
  const m = await abre(), a = await m.entra('Ana');
  for (const [i, name] of extra.entries()) { a.manda({ t: 'adota', name, g: 'm' }); await a.espera((c) => c.st.players.length === i + 2); }
  a.manda({ t: 'kind', kind }); await a.espera((c) => c.st.kind === kind);
  if (cfg) { a.manda({ t: 'cfg', cfg }); await a.espera((c) => Object.entries(cfg).every(([k, v]) => c.st.cfg[k] === v)); }
  return { m, a };
}
// o que só a pessoa da vez pode ver
const SO_DELE = ['word', 'mao', 'said', 'w', 'note', 'num', 'my', 'myVote', 'cart', 'casa'];
function joga(s) { // um toque de quem está com o celular, ou da mesa
  const outro = s.players.find((p) => p.id !== s.me && p.playing).id, n = s.round + s.players.findIndex((p) => p.id === s.me);
  switch (s.phase) {
    case 'writing': return { t: 'words', words: Array.from({ length: s.cfg.words }, (_, i) => `coisa ${s.me} ${i}`) };
    case 'reveal': return { t: 'seen' };
    case 'talk': return { t: 'turn', at: s.turn };
    case 'more': return { t: 'more', v: 'b' };
    case 'vote': return { t: 'vote', targets: s.players.filter((p) => p.id !== s.me).slice(0, s.nImps).map((p) => p.id) };
    case 'guess': if (!s.junto) return { t: 'guess', text: 'chute errado' }; return { t: 'judge', id: s.caught.find((i) => s.guesses[i]?.ok === null), ok: false };
    case 'likely': return { t: 'likely', target: outro };
    case 'choose': return s.myVote ? { t: 'bet', v: 1 } : { t: 'choose', v: 'a', bet: 1 };
    case 'quote': return { t: 'quote', v: s.duo[0][0] };
    case 'confess': return { t: 'confess', text: `segredo de ${s.me}` };
    case 'whose': return { t: 'whose', target: outro };
    case 'inventa': return { t: 'inventa', text: `resposta ${s.me}` };
    case 'escolhe': return { t: 'escolhe', v: s.opts.findIndex((o) => !o.own) };
    case 'completa': return { t: 'completa', v: s.mao[0], text: s.mao[0] };
    case 'prefere': return { t: 'prefere', v: s.opts.findIndex((o) => !o.own) };
    case 'mar_escreve': case 'dup_escreve': return { t: 'tu_diz', l: [`palavra${n}`, `outra${n}`, `mais${n}`], c: [0, 1, 2].map((i) => i + 3 * (s.round - 1)) };
    case 'mar_mesa': case 'dup_mesa': return { t: 'tu_conta' };
    case 'quei_dica': return { t: 'tu_diz', l: [`zu${n}x`, `vu${n}k`] };
    case 'quei_ver': return { t: 'quei_mostra' };
    case 'quei_chute': return { t: 'tu_chuta', text: 'nada a ver' };
    case 'quei_julga': return { t: 'tu_julga', ok: false };
  }
}
async function partida({ a }, kind) {
  const viu = new Set(), fases = new Set(); let preso = 0;
  a.manda({ t: 'start' }); await a.espera((c) => c.st.phase !== 'lobby');
  for (let i = 0; i < 400 && a.st.phase !== 'final'; i++) {
    const s = a.st, antes = a.msgs.length; let msg;
    fases.add(s.phase);
    if (s.passa) {
      assert.equal(s.me, ''); assert.equal(s.junto, true);
      for (const k of SO_DELE) assert.ok(s[k] == null || (k === 'cart' && !s.cart) || (k === 'mao' && !s.mao.length), `${kind} ${s.phase}: ${k} chegou antes do toque`);
      msg = { t: 'peguei', id: s.passa };
    } else {
      if (!s.junto) viu.add(s.me);
      msg = s.junto && !['guess', 'talk', 'mar_mesa', 'dup_mesa'].includes(s.phase) ? null : joga(s);
      if (!msg) msg = { t: ['tutorial'].includes(s.phase) || !/result|tally|chosen|quoted|owned|verdade|perola|_fim/.test(s.phase) ? 'force' : 'next' };
      if (!s.junto && JOGOS[kind].includes(s.phase)) assert.notEqual(msg.t, 'force', `${kind} ${s.phase}: não sei jogar esta fase`);
    }
    a.manda({ ...msg, como: s.me });
    await a.espera((c) => c.msgs.length > antes && c.msgs.slice(antes).some((x) => x.t === 'state' || x.t === 'error'));
    const erro = a.msgs.slice(antes).find((x) => x.t === 'error');
    assert.ok(!erro || ++preso < 3, `${kind} ${s.phase}: ${erro?.text}`);
  }
  assert.equal(a.st.phase, 'final', `${kind} parou em ${a.st.phase}`);
  assert.equal(viu.size, 5, `${kind}: todos pegaram o celular`);
  return fases;
}
for (const kind of Object.keys(JOGOS)) test(`${kind}: a partida inteira em um celular`, async () => {
  const s = await sala(kind, { rounds: 2 });
  const fases = await partida(s, kind);
  assert.ok([...fases].some((f) => JOGOS[kind].includes(f)));
  await s.a.sai();
});
test('temas escritos pela mesa: cada um escreve na sua vez', async () => {
  const s = await sala('impostor', { rounds: 1, write: true, words: 1 });
  assert.ok((await partida(s, 'impostor')).has('writing'));
  await s.a.sai();
});
test('Só Nós Dois com a cartela', async () => {
  const s = await sala('dupla', { rounds: 2, dupModo: 'cartela' });
  await partida(s, 'dupla');
  await s.a.sai();
});
test('Quem Disse Isso? com frases da mesa', async () => {
  const s = await sala('disse', { rounds: 1, fonte: 'mesa' });
  assert.ok((await partida(s, 'disse')).has('confess'));
  await s.a.sai();
});

test('toque atrasado de quem passou o celular não conta, nem toque antes da cortina', async () => {
  const { a } = await sala('provavel');
  a.manda({ t: 'start' }); await a.espera((c) => c.st.passa);
  const primeiro = a.st.passa, alvo = a.st.players[1].id;
  a.manda({ t: 'likely', target: alvo, como: '' });
  a.manda({ t: 'peguei', id: primeiro, como: '' }); await a.espera((c) => c.st.me === primeiro);
  a.manda({ t: 'likely', target: alvo, como: primeiro }); await a.espera((c) => c.st.passa && c.st.passa !== primeiro);
  const segundo = a.st.passa;
  a.manda({ t: 'peguei', id: segundo, como: '' }); await a.espera((c) => c.st.me === segundo);
  a.manda({ t: 'likely', target: alvo, como: primeiro });
  const d = a.msgs.length; a.manda({ t: 'ping' }); await a.espera((c) => c.msgs.slice(d).some((x) => x.t === 'pong'));
  assert.equal(a.st.me, segundo); assert.equal(a.st.myVote, null);
  assert.equal(a.st.players.filter((p) => p.done).length, 1);
  await a.sai();
});

test('o aparelho cai e volta com todos; quem arruma um celular fica com os pontos', async () => {
  const { m, a } = await sala('provavel'), b = await m.entra('Zeca', a.code);
  await a.sai(); await b.espera((c) => c.st.players.filter((p) => !p.on).length === 5);
  assert.equal(b.st.host === b.st.me || b.st.host === b.st.players[0].id, true);
  const a2 = await m.entra('Ana', a.code); await b.espera((c) => c.st.players.every((p) => p.on));
  const id = a2.st.players.find((p) => p.name === 'Bruno').id, c = await m.entra('Bruno', a.code);
  assert.equal(c.st.me, id); await a2.espera((x) => !x.st.gente.includes(id)); assert.equal(a2.st.players.length, 6);
  a2.manda({ t: 'leave' }); await b.espera((x) => x.st.players.length === 2);
  assert.deepEqual(b.st.players.map((p) => p.name).sort(), ['Bruno', 'Zeca']);
  await Promise.all([a2, b, c].map((x) => x.sai()));
});

test('jogo que pede um celular por pessoa é recusado, e a TV diz com quem está o celular', async () => {
  const { m, a } = await sala('stop');
  a.manda({ t: 'start' }); await a.espera((c) => c.msgs.some((x) => x.t === 'error' && /celular por pessoa/.test(x.text)));
  assert.equal(a.st.phase, 'lobby');
  a.manda({ t: 'kind', kind: 'impostor' }); a.manda({ t: 'start' }); await a.espera((c) => c.st.passa);
  const tv = await m.tv(a.code); await tv.espera((c) => c.st?.vezDe);
  assert.equal(tv.st.vezDe, a.st.passa); assert.equal(tv.st.word, undefined);
  await Promise.all([a, tv].map((x) => x.sai()));
});

test('a aba da tela e a regra do servidor listam os mesmos jogos', () => {
  const l = fs.readFileSync(path.join(__dirname, '../public/app.js'), 'utf8').match(/um: \['Um celular'.*?(\[[^\]]*\])\]/)[1];
  assert.deepEqual(eval(l), Object.keys(JOGOS));
});
