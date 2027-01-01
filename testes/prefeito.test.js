'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { sozinho } = require('./jogo');
const { abre } = require('./mesa');
const { QUEIMADA } = require('../acervo/turma');

const papeis = (j) => { const { pref, sab, w } = j.r.r; return { pref, sab, w, gente: j.ids.filter((i) => i !== pref && i !== sab) }; };
const novo = (n = 4, cfg) => { const j = sozinho('prefeito', n, cfg); return { ...j, ...papeis(j) }; };
const comeca = (j) => { for (const i of j.ids) j.faz(i, 'pre_vi'); assert.equal(j.r.phase, 'pre_pergunta'); return j; };
const diz = (j, v) => j.faz(j.pref, 'pre_diz', { v });
const desfaz = (j, i = j.pref, n = j.r.r.falas.length) => j.faz(i, 'pre_desfaz', { n }), volta = (j, i = j.pref) => j.faz(i, 'pre_desfaz', { volta: true });
const acabaTempo = (j) => { j.r.r.end = Date.now(); j.passa(); };
const vota = (j, alvo) => { for (const i of j.ids) j.faz(i, 'pre_vota', { id: alvo(i) }); };
const noSab = (j) => vota(j, (i) => i === j.sab ? j.gente[0] : j.sab);
const noInocente = (j) => vota(j, (i) => i === j.gente[0] ? j.gente[1] : j.gente[0]);

test('só prefeito e sabotador recebem a palavra; ninguém mais sabe quem sabota', () => {
  for (let k = 0; k < 20; k++) {
    const j = novo(6);
    const olha = () => {
      for (const i of [...j.gente, 'fora']) {
        const v = j.ve(i), t = JSON.stringify(v);
        assert.ok(!t.includes(JSON.stringify(j.w)), `${i} recebeu a palavra em ${j.r.phase}`);
        assert.ok(!t.includes('sabotador') && !('sab' in v), `${i} soube do sabotador em ${j.r.phase}`);
        assert.equal(v.papel, i === 'fora' ? null : 'morador'); assert.equal(v.pref, j.pref);
      }
      assert.deepEqual([j.ve(j.pref).papel, j.ve(j.pref).w], ['prefeito', j.w]);
      assert.ok(!('sab' in j.ve(j.pref)) && !JSON.stringify(j.ve(j.pref)).includes('sabotador')); // nem o prefeito sabe
      assert.deepEqual([j.ve(j.sab).papel, j.ve(j.sab).w], ['sabotador', j.w]);
    };
    olha(); comeca(j); olha(); diz(j, 'sim'); olha(); diz(j, 'achou'); assert.equal(j.r.phase, 'pre_voto'); olha();
    noSab(j); assert.equal(j.r.phase, 'pre_fim');
    for (const i of [...j.ids, 'fora']) { assert.equal(j.ve(i).w, j.w); assert.equal(j.ve(i).sab, j.sab); }
  }
});

test('só o prefeito responde, e só com as respostas do jogo', () => {
  const j = novo(5);
  diz(j, 'sim'); assert.equal(j.r.phase, 'pre_papel');
  comeca(j);
  for (const i of [j.sab, ...j.gente]) { j.faz(i, 'pre_diz', { v: 'sim' }); j.faz(i, 'pre_diz', { v: 'achou' }); desfaz(j, i); }
  for (const v of ['oi', '', null, undefined, {}, ['sim'], '__proto__']) diz(j, v);
  assert.deepEqual(j.ve('a').falas, []);
  diz(j, 'sim'); diz(j, 'quente'); diz(j, 'nao');
  assert.deepEqual(j.ve(j.sab).falas, ['sim', 'quente', 'nao']); assert.equal(j.ve('fora').max, 36);
});

test('na 36ª resposta, vai para a votação', () => {
  const j = comeca(novo());
  for (let k = 0; k < 35; k++) { diz(j, ['sim', 'nao', 'talvez'][k % 3]); diz(j, 'quente'); } // "quente" não conta
  assert.equal(j.r.phase, 'pre_pergunta');
  diz(j, 'nao');
  assert.equal(j.r.phase, 'pre_voto'); assert.equal(j.ve('a').achou, false); assert.equal(j.ve('a').porque, 'respostas');
});

test('o tempo acabou: vai para a votação sem a palavra', () => {
  const j = comeca(novo()); assert.ok(j.ve('a').ms > 230000 && j.ve('a').tempo === 240);
  acabaTempo(j); assert.equal(j.r.phase, 'pre_voto'); assert.equal(j.ve('a').achou, false); assert.equal(j.ve('a').porque, 'tempo');
});

test('a mesa foi para a votação antes da hora: o motivo é outro, e dá para voltar sem perder resposta', () => {
  const j = comeca(novo()); diz(j, 'sim'); j.passa();
  assert.equal(j.r.phase, 'pre_voto'); assert.equal(j.ve('a').porque, 'mesa'); assert.equal(j.ve('a').achou, false);
  assert.ok(j.ve(j.pref).volta); volta(j);
  assert.equal(j.r.phase, 'pre_pergunta'); assert.deepEqual(j.ve('a').falas, ['sim']); assert.ok(j.ve('a').ms > 230000);
});

test('desfazer com toque duplo apaga uma resposta só', () => {
  const j = comeca(novo()); for (const v of ['sim', 'nao', 'talvez']) diz(j, v);
  desfaz(j, j.pref, 3); desfaz(j, j.pref, 3); assert.deepEqual(j.ve('a').falas, ['sim', 'nao']);
  for (const n of [0, 1, 9, null, '2', undefined]) j.faz(j.pref, 'pre_desfaz', { n });
  assert.deepEqual(j.ve('a').falas, ['sim', 'nao']);
  diz(j, 'achou'); desfaz(j); assert.equal(j.r.phase, 'pre_voto'); // o toque atrasado não tira a mesa da votação
  volta(j); volta(j); assert.equal(j.r.phase, 'pre_pergunta'); assert.deepEqual(j.ve('a').falas, ['sim', 'nao']);
});

test('desfazer a 36ª resposta volta às perguntas com 35', () => {
  const j = comeca(novo()); for (let k = 0; k < 35; k++) diz(j, 'sim');
  diz(j, 'nao'); assert.equal(j.r.phase, 'pre_voto'); assert.ok(j.ve(j.pref).volta); volta(j);
  assert.equal(j.r.phase, 'pre_pergunta'); assert.equal(j.ve('a').falas.length, 35); assert.ok(!j.ve('a').falas.includes('nao'));
  diz(j, 'talvez'); assert.equal(j.r.phase, 'pre_voto');
});

test('toque errado se desfaz, inclusive o que levou à votação', () => {
  const j = comeca(novo(5));
  desfaz(j); // sem nada para desfazer
  diz(j, 'sim'); diz(j, 'nao'); desfaz(j);
  assert.deepEqual(j.ve('a').falas, ['sim']);
  j.r.r.end -= 100000;
  diz(j, 'achou'); j.faz(j.gente[0], 'pre_vota', { id: j.sab });
  for (const i of [j.sab, ...j.gente]) { volta(j, i); assert.equal(j.r.phase, 'pre_voto'); assert.ok(!j.ve(i).volta); }
  assert.ok(j.ve(j.pref).volta);
  volta(j);
  assert.equal(j.r.phase, 'pre_pergunta'); assert.deepEqual(j.ve('a').falas, ['sim']);
  const { ms, tempo } = j.ve('a'); assert.ok(ms > 135000 && ms <= 140000, `voltou com ${ms}`); assert.equal(tempo, 240);
  diz(j, 'achou'); assert.ok(!j.m.done(j.r, j.gente[0])); // o voto de antes não vale mais
});

test('desfazer no último segundo ainda dá um fôlego; se o tempo acabou, não volta', () => {
  const j = comeca(novo());
  j.r.r.end = Date.now() + 100; diz(j, 'achou'); volta(j);
  assert.ok(j.ve('a').ms > 9000);
  acabaTempo(j); assert.ok(!j.ve(j.pref).volta); volta(j); assert.equal(j.r.phase, 'pre_voto');
});

test('a tabela de pontos, nos quatro casos: quem votou no sabotador ganha 1 a mais', () => {
  // votam certo o prefeito e a 1ª pessoa; com "pego", também a 2ª. Sem ela, o sabotador empata e escapa
  const joga = (achou, pego) => {
    const j = comeca(novo(5)), [a, b, c] = j.gente; if (achou) diz(j, 'achou'); else j.passa();
    for (const [i, id] of [[j.pref, j.sab], [a, j.sab], [b, pego ? j.sab : c], [c, b], [j.sab, pego ? a : b]]) j.faz(i, 'pre_vota', { id });
    assert.equal(j.r.phase, 'pre_fim'); assert.equal(j.ve('a').pego, pego);
    return [j.pref, a, b, c, j.sab].map((i) => j.r.r.delta[i]);
  };
  assert.deepEqual(joga(true, true), [3, 3, 3, 2, 0]);
  assert.deepEqual(joga(true, false), [2, 2, 1, 1, 2]);
  assert.deepEqual(joga(false, true), [2, 2, 2, 1, 0]);
  assert.deepEqual(joga(false, false), [1, 1, 0, 0, 3]);
});

test('empate na votação: o sabotador escapa; sem voto nenhum, também', () => {
  const j = comeca(novo(4)); j.passa();
  j.faz(j.pref, 'pre_vota', { id: j.sab }); j.faz(j.gente[0], 'pre_vota', { id: j.sab });
  j.faz(j.sab, 'pre_vota', { id: j.gente[0] }); j.faz(j.gente[1], 'pre_vota', { id: j.gente[0] });
  assert.equal(j.r.phase, 'pre_fim'); assert.equal(j.ve('a').pego, false);
  const k = comeca(novo(4)); k.passa(); k.passa(); assert.equal(k.r.phase, 'pre_fim'); assert.equal(k.r.r.delta[k.sab], 3);
});

test('não dá para votar em si, no prefeito nem em quem está de fora, nem trocar o voto', () => {
  const j = comeca(novo(5)); j.passa(); const [a, b, c] = j.gente;
  for (const id of [a, j.pref, 'fora', null, {}]) { j.faz(a, 'pre_vota', { id }); assert.ok(!j.m.done(j.r, a)); }
  j.faz(a, 'pre_vota', { id: b }); j.faz(a, 'pre_vota', { id: c });
  assert.equal(j.ve(a).meu, b); assert.ok(!('votes' in j.ve(c)));
});

test('o prefeito ou o sabotador saiu: a rodada recomeça', () => {
  for (const quem of ['pref', 'sab']) { const j = comeca(novo(6)); assert.equal(j.m.leave(j.r, j[quem]), false); }
  const j = comeca(novo(4)); assert.equal(j.m.leave(j.r, j.gente[0]), false); // sobraram 3
});

test('outra pessoa saiu: a rodada segue, e o voto nela não conta', () => {
  const j = comeca(novo(6)); j.passa(); const [a, b, c] = j.gente;
  j.faz(b, 'pre_vota', { id: a }); j.faz(c, 'pre_vota', { id: j.sab });
  assert.ok(j.m.leave(j.r, a)); assert.ok(!j.m.done(j.r, b)); assert.ok(j.m.done(j.r, c));
});

const proxima = (j) => { j.r.round++; j.m.start.prefeito(j.r, j.r.players, j.ids); };
test('os dois papéis passam por todo mundo ao longo da partida', () => {
  for (let k = 0; k < 30; k++) {
    const j = novo(6), pref = [], sab = [];
    for (let n = 0; n < 18; n++) { const p = papeis(j); assert.notEqual(p.pref, p.sab); pref.push(p.pref); sab.push(p.sab); j.r.phase = 'pre_fim'; proxima(j); }
    for (let n = 0; n < 18; n += 6) assert.equal(new Set(pref.slice(n, n + 6)).size, 6);
    const v = j.ids.map((i) => sab.filter((s) => s === i).length); assert.ok(Math.min(...v) >= 1 && Math.max(...v) - Math.min(...v) <= 3, v.join());
  }
});

test('rodada refeita devolve a vez, e quem está sem conexão não vira prefeito', () => {
  const j = novo(5), soma = (k) => j.r.players.reduce((s, p) => s + p[k], 0);
  for (let n = 0; n < 6; n++) { proxima(j); assert.equal(soma('prePref'), 1); assert.equal(soma('preSab'), 1); }
  for (let k = 0; k < 30; k++) { for (const p of j.r.players) p.away = p.id < 'c' ? 0 : 1; proxima(j); assert.ok(j.r.r.pref < 'c' && j.r.r.sab < 'c'); }
});

test('palavra não repete na partida, e as adultas somem com Crianças', () => {
  const j = sozinho('prefeito', 4, { packs: ['criancas'] }), adultas = new Set(QUEIMADA.filter((o) => o.adult).map((o) => o.t)), vi = new Set();
  const n = QUEIMADA.length - adultas.size;
  for (let k = 0; k < n; k++) { assert.ok(!adultas.has(j.r.r.w), j.r.r.w); vi.add(j.r.r.w); j.r.phase = 'pre_fim'; proxima(j); }
  assert.equal(vi.size, n);
});

test('prenda e estatística: paga o sabotador pego ou, se escapou, quem errou o voto', () => {
  const a = comeca(novo(5)); a.passa(); noSab(a); assert.deepEqual(a.m.PAYS.prefeito(a.r.r), [a.sab]);
  const b = comeca(novo(5)); b.passa(); noInocente(b); assert.deepEqual(b.m.PAYS.prefeito(b.r.r).sort(), b.ids.filter((i) => i !== b.sab));
  const l = []; a.m.note(a.r, (i, ok) => l.push(ok), () => {}); assert.deepEqual(l, [true, true, true, true]);
});

test('chegou no meio: vira morador, sem recomeçar e sem saber de nada', () => {
  for (const fase of ['pre_papel', 'pre_pergunta', 'pre_voto']) {
    const j = novo(5); if (fase !== 'pre_papel') { comeca(j); diz(j, 'sim'); } if (fase === 'pre_voto') j.passa();
    j.r.players.push({ id: 'z', name: 'Z', score: 0, away: 0 }); assert.ok(j.m.entra(j.r, 'z'));
    assert.equal(j.r.phase, fase); const v = j.ve('z'); assert.equal(v.papel, 'morador'); assert.ok(!('w' in v) && !('sab' in v));
    assert.deepEqual([j.r.r.pref, j.r.r.sab, j.r.r.w], [j.pref, j.sab, j.w]); assert.ok(!j.m.done(j.r, 'z'));
    if (fase === 'pre_papel') { for (const i of j.ids) if (i !== 'z') j.faz(i, 'pre_vi'); assert.equal(j.r.phase, fase); j.faz('z', 'pre_vi'); }
    if (j.r.phase === 'pre_pergunta') j.passa();
    j.faz('z', 'pre_vota', { id: j.sab }); noSab(j); assert.equal(j.r.phase, 'pre_fim'); assert.equal(j.r.r.delta.z, 2);
    assert.ok(!j.m.entra(j.r, 'y'));
  }
});

test('quem está de fora recebe só estes campos', () => {
  const j = novo(5), campos = () => Object.keys(j.ve('fora')).filter((k) => j.ve('fora')[k] !== undefined).sort(), base = ['falas', 'max', 'papel', 'pref'];
  assert.deepEqual(campos(), base); comeca(j); assert.deepEqual(campos(), [...base, 'ms', 'tempo'].sort());
  diz(j, 'achou'); assert.deepEqual(campos(), [...base, 'achou', 'meu', 'porque', 'volta'].sort());
  j.faz(j.gente[0], 'pre_vota', { id: j.sab }); assert.equal(j.ve('fora').meu, null); assert.equal(j.ve(j.gente[1]).meu, null); assert.equal(j.ve(j.gente[0]).meu, j.sab); // "meu" é o meu voto
  assert.ok(!j.ve('fora').volta);
});

// a tela de verdade, com as peças comuns de app.js trocadas por texto
const fonte = require('fs').readFileSync(require('path').join(__dirname, '../public/jogos/prefeito.js'), 'utf8');
function tela(st) {
  const S = { st, pick: null }, nada = () => '';
  const caixa = { S, NEW_SECRET: {}, NEW_OPTIONS: {}, T_MIN: {}, NEW_RESULTS: [], NEW_SUSP: [], NEW_ESPIA: [], NEW_SCREENS: {}, NEW_ACTS: {}, NEW_GAMES: {}, NEW_PAYS: {}, NEW_TUT: {}, CI: '', cs: nada, orn: nada, rkey: (k) => k,
    P: (i) => st.players.find((p) => p.id === i), esc: String, main: (...a) => a.join('|'), cron: nada, buzz: nada, inPlay: () => st.players, missing: () => 'faltam', ballot: nada, crowd: nada, gift: nada,
    btn: (a, t) => `[${t}]`, force: (t) => st.host === st.me ? `[${t}]` : '', outside: (k, cta = '') => `fora|${cta}` };
  require('node:vm').runInNewContext(fonte, caixa);
  return caixa.NEW_SCREENS[st.phase]();
}
const celular = (j, i, mais) => tela({ ...j.ve(i), me: i, phase: j.r.phase, players: j.r.players, fora: !j.r.r.ids.includes(i), host: 'a', ...mais });

test('a tela de quem sabota é igual à dos moradores, palavra por palavra', () => {
  for (let k = 0; k < 10; k++) {
    const j = comeca(novo(6)), iguais = () => { const t = celular(j, j.sab, { host: null }); for (const i of j.gente) assert.equal(celular(j, i, { host: null }), t); assert.ok(t.length > 50 && !t.includes(j.w)); };
    iguais(); diz(j, 'sim'); iguais(); diz(j, 'achou'); iguais();
    const [a, b] = j.gente; for (const i of [j.sab, a]) j.faz(i, 'pre_vota', { id: b });
    assert.equal(celular(j, j.sab, { host: null }), celular(j, a, { host: null }));
  }
});

test('quem comanda de fora tem o botão de seguir, e quem assiste sabe quando entra', () => {
  const j = novo(5), fora = (host) => celular(j, 'fora', { host });
  assert.match(fora('fora'), /\[Seguir sem esperar\]/); assert.doesNotMatch(fora('a'), /\[/);
  comeca(j); assert.match(fora('a'), /entra na próxima rodada/); assert.match(fora('fora'), /\[Ir para a votação\]/); assert.doesNotMatch(celular(j, j.sab), /próxima rodada/);
  j.passa(); assert.match(fora('fora'), /\[Revelar sem esperar\]/); assert.doesNotMatch(celular(j, j.sab), /Acabou o tempo/);
});

test('"Pular" só vale enquanto os papéis estão na tela', () => assert.deepEqual(novo().m.SKIP.prefeito, ['pre_papel']));

test('bots jogam uma rodada inteira sozinhos', () => {
  const j = novo(6); let voltas = 0;
  while (j.r.phase !== 'pre_fim') { assert.ok(voltas++ < 500); for (const p of j.r.players) j.m.bot(j.r, p, j.m.acts); }
});

test('pelo servidor: com 5 celulares, quem chega depois não descobre nada', async () => {
  const m = await abre(), a = await m.entra('Ana'), l = [a]; for (const n of ['Beto', 'Caio', 'Duda', 'Edu']) l.push(await m.entra(n, a.code));
  a.manda({ t: 'kind', kind: 'prefeito' }); a.manda({ t: 'cfg', cfg: { rounds: 2 } });
  await a.espera((x) => x.st.cfg.rounds === 2 && x.st.kind === 'prefeito'); a.manda({ t: 'start' });
  for (let n = 1; n <= 2; n++) {
    for (const x of l) { await x.espera((y) => y.st.phase === 'pre_papel' && y.st.round === n); x.manda({ t: 'pre_vi' }); }
    await a.espera((x) => x.st.phase === 'pre_pergunta');
    for (const x of l) await x.espera((y) => y.st.phase === 'pre_pergunta');
    const pref = l.find((x) => x.st.papel === 'prefeito'), sab = l.find((x) => x.st.papel === 'sabotador'), { w } = pref.st;
    if (n === 1) {
      const f = await m.entra('Fora', a.code); assert.ok(f.st.fora && !JSON.stringify(f.st).includes(JSON.stringify(w)) && f.st.papel === null); f.manda({ t: 'leave' }); await f.espera((x) => x.msgs.some((o) => o.t === 'gone'));
    }
    pref.manda({ t: 'pre_diz', v: 'sim' }); pref.manda({ t: 'pre_diz', v: 'achou' });
    for (const x of l) { await x.espera((y) => y.st.phase === 'pre_voto'); assert.ok(x === pref || x === sab || !JSON.stringify(x.st).includes(JSON.stringify(w))); }
    for (const x of l) x.manda({ t: 'pre_vota', id: x === sab ? l.find((y) => y !== sab && y !== pref).st.me : sab.st.me });
    await a.espera((x) => x.st.phase === 'pre_fim'); assert.equal(a.st.w, w); assert.equal(a.st.delta[sab.st.me], 0); assert.equal(a.st.delta[pref.st.me], 3);
    a.manda({ t: 'next' });
  }
  await a.espera((x) => x.st.phase === 'final');
  for (const x of l) await x.sai();
});
