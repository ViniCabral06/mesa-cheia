'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { sozinho } = require('./jogo');
const { abre } = require('./mesa');
const { abreApp, estado } = require('./tela');
const { IDEIAS, FRASE } = require('../jogos/verdades');

const frases = (i) => [`${i} dormiu na praia`, `${i} caiu do palco`, `${i} tem medo de pato`];
const diz = (j, i, falsa = 1, l = frases(i)) => j.faz(i, 'ver_diz', { l, falsa });
const mesa = (n, cfg, quem) => { const j = sozinho('verdades', n, cfg); for (const i of quem || j.ids) diz(j, i); if (quem) j.vence(); return j; };
// onde a mentira e uma verdade foram parar na vez atual, olhando por dentro
const lie = (j) => j.r.r.ordem.indexOf(j.r.r.ditas[j.r.r.autor].falsa), outra = (j) => (lie(j) + 1) % 3;
const chuta = (j, i, v) => j.faz(i, 'ver_chuta', { v, n: j.r.r.n });
const plateia = (j) => j.r.r.ids.filter((i) => i !== j.r.r.autor);

test('40 ideias, sem repetir e sem obrigar ninguém a escolher gênero', () => {
  assert.equal(IDEIAS.length, 40); assert.equal(new Set(IDEIAS.map((o) => o.t)).size, 40);
  assert.ok(IDEIAS.filter((o) => !o.adult).length >= 30); assert.ok(IDEIAS.some((o) => o.adult));
  for (const { t } of IDEIAS) { assert.ok(t.length <= 42, t); assert.ok(!/…|\.$/.test(t), t); assert.ok(!/\b(fui|fiquei) \w+[ao]\b/.test(t), t); }
});

test('toda ideia é um começo de frase, e nenhuma cutuca ferida', () => {
  const l = IDEIAS.map((o) => o.t);
  for (const t of l) assert.ok(!/para ex$|grupo errado$|todo mundo$|me chamavam|parei de falar|não sabe que/.test(t), t);
});

test('com Crianças na mesa, nenhuma ideia adulta', () => {
  const j = sozinho('verdades', 20, { packs: ['criancas'] }), adultas = new Set(IDEIAS.filter((o) => o.adult).map((o) => o.t));
  for (const i of j.ids) { const l = j.ve(i).ideias; assert.ok(l.length >= 12); assert.equal(new Set(l).size, l.length); assert.ok(l.every((t) => !adultas.has(t))); }
});

test('três frases iguais ou vazias são recusadas', () => {
  const j = sozinho('verdades', 3);
  for (const l of [['a b', 'c d', ''], ['', '  ', ''], null, ['um', 'dois'], 'abc', [1, 2, 3, 4]]) assert.match(diz(j, 'a', 0, l), /três frases/);
  for (const l of [['Dormi na praia', 'dormi na praia!', 'outra'], ['x y', 'x y', 'x y']]) assert.match(diz(j, 'a', 0, l), /iguais/);
  for (const falsa of [null, 3, -1, '1', 1.5]) assert.match(diz(j, 'a', falsa), /mentira/);
  assert.match(j.faz('a', 'ver_diz', { l: frases('a') }), /mentira/);
  assert.ok(!j.m.done(j.r, 'a')); assert.equal(diz(j, 'a', 2), undefined); assert.ok(j.m.done(j.r, 'a'));
});

test('a frase falsa não vai na visão antes de revelar', () => {
  const j = mesa(4); assert.equal(j.r.phase, 'ver_vota');
  for (const i of [...j.ids, 'fora']) {
    const v = j.ve(i); assert.deepEqual(Object.keys(v).sort(), ['autor', 'de', 'delta', 'frases', 'meu', 'ms', 'n', 'sem', 'tempo']);
    assert.deepEqual([...v.frases].sort(), [...frases(j.r.r.autor)].sort());
  }
  const outros = j.ids.filter((i) => i !== j.r.r.autor); for (const i of j.ids) for (const o of outros) assert.ok(!JSON.stringify(j.ve(i)).includes(`${o} dormiu`)); // nem as frases de quem ainda vai
  const antes = JSON.stringify({ ...j.ve(outros[1]), ms: 0 }); chuta(j, outros[0], lie(j)); assert.equal(JSON.stringify({ ...j.ve(outros[1]), ms: 0 }), antes); // nem o chute alheio
  const k = lie(j); j.passa(); assert.equal(j.ve('fora').falsa, k);
});

test('enquanto todos escrevem, cada um só vê o que é seu', () => {
  const j = sozinho('verdades', 3); diz(j, 'a');
  assert.deepEqual(j.ve('a').meu, { l: frases('a'), falsa: 1 }); for (const i of ['b', 'fora']) assert.ok(!JSON.stringify(j.ve(i)).includes('dormiu'));
});

test('a ordem das frases embaralha', () => {
  const onde = new Set(); for (let k = 0; k < 60; k++) onde.add(lie(mesa(3))); assert.equal(onde.size, 3);
});

test('acertar vale 2; enganar vale 1 por pessoa, até 3', () => {
  const j = mesa(6), { autor } = j.r.r, [a, b, ...resto] = plateia(j); chuta(j, a, lie(j)); for (const i of resto) chuta(j, i, outra(j)); assert.equal(j.r.phase, 'ver_vota'); chuta(j, b, outra(j));
  assert.equal(j.r.phase, 'ver_revela'); assert.deepEqual(j.r.r.delta, { ...Object.fromEntries(j.ids.map((i) => [i, 0])), [a]: 2, [autor]: 3 }); // quatro caíram, valem três
  const k = mesa(4), [x, y] = plateia(k); chuta(k, x, outra(k)); chuta(k, y, lie(k)); k.vence(); // o terceiro não votou: não caiu nem acertou
  assert.equal(k.r.r.delta[k.r.r.autor], 1); assert.equal(k.r.r.delta[y], 2);
});

test('quem escreveu não vota na própria; toque atrasado, repetido ou quebrado não conta', () => {
  const j = mesa(4), { autor } = j.r.r, [a, b] = plateia(j);
  chuta(j, autor, 0); assert.ok(!(autor in j.r.r.votos)); for (const v of [3, -1, '0', null]) chuta(j, a, v); assert.ok(!(a in j.r.r.votos));
  chuta(j, a, 0); chuta(j, a, 1); assert.equal(j.r.r.votos[a], 0);
  j.faz(b, 'ver_chuta', { v: 0, n: 0 }); assert.ok(!(b in j.r.r.votos));
});

test('quem não escreveu é pulado; se ninguém escreveu, avisa', () => {
  const j = mesa(4, {}, ['a', 'c']), vistos = [];
  while (j.r.phase !== 'ver_fim') { if (j.r.phase === 'ver_vota') vistos.push(j.r.r.autor); j.passa(); }
  assert.deepEqual(vistos.sort(), ['a', 'c']);
  const k = sozinho('verdades', 3); assert.match(k.passa() || k.m.force(k.r), /Ninguém/); assert.equal(k.r.phase, 'ver_escreve'); // pela mão, espera
  k.vence(); assert.equal(k.r.phase, 'ver_fim'); assert.equal(k.ve('a').nada, true); assert.deepEqual(k.m.PAYS.verdades(k.r.r), []);
});

test('o tempo acabou: o que já estava completo na tela vale, o incompleto não', () => {
  const j = sozinho('verdades', 3); diz(j, 'a');
  assert.equal(j.faz('b', 'ver_rasc', { l: frases('b'), falsa: 0 }), j.m.QUIETO); j.faz('c', 'ver_rasc', { l: frases('c'), falsa: null });
  assert.ok(!j.m.done(j.r, 'b')); j.vence(); assert.deepEqual(Object.keys(j.r.r.ditas).sort(), ['a', 'b']);
  const k = sozinho('verdades', 3); k.faz('a', 'ver_rasc', { l: ['só uma', '', ''], falsa: null }); assert.match(k.m.force(k.r), /Ninguém/); assert.deepEqual(k.ve('a').meu.l, ['só uma', '', '']); // pela mão, o rascunho fica
  diz(k, 'b'); k.passa(); assert.equal(k.r.phase, 'ver_vota'); assert.equal(k.ve('a').de, 1); assert.equal(k.r.r.autor, 'b');
});

test('dá para mudar de ideia enquanto a mesa escreve, e o texto volta', () => {
  const j = sozinho('verdades', 3); diz(j, 'a'); j.faz('a', 'ver_muda'); assert.ok(!j.m.done(j.r, 'a')); assert.deepEqual(j.ve('a').meu.l, frases('a'));
  diz(j, 'b'); j.faz('b', 'ver_rasc', { l: ['x', '', ''], falsa: null }); assert.deepEqual(j.ve('b').meu.l, frases('b')); // rascunho que chega depois do pronto
  diz(j, 'c'); assert.equal(j.r.phase, 'ver_escreve'); diz(j, 'a', 2); assert.equal(j.r.phase, 'ver_vota'); assert.equal(j.r.r.ditas.a.falsa, 2);
  j.faz('a', 'ver_rasc', { l: ['x', 'y', 'z'], falsa: 0 }); assert.deepEqual(j.r.r.ditas.a.l, frases('a')); // rascunho atrasado
});

test('frase longa é cortada e quebra de linha vira espaço', () => {
  const j = sozinho('verdades', 3); diz(j, 'a', 0, ['x'.repeat(300), 'um\n\ndois', '<b>oi</b>']);
  assert.deepEqual(j.ve('a').meu.l, ['x'.repeat(FRASE), 'um dois', '<b>oi</b>']);
});

test('quem escreveu, e só quem escreveu, passa para a próxima; no fim, o resumo', () => {
  const j = mesa(3); let n = 0;
  while (j.r.phase !== 'ver_fim') {
    for (const i of plateia(j)) chuta(j, i, outra(j)); assert.equal(j.r.phase, 'ver_revela');
    j.faz(plateia(j)[0], 'ver_segue', { n: j.r.r.n }); j.faz(j.r.r.autor, 'ver_segue', { n: j.r.r.n - 1 }); assert.equal(j.r.phase, 'ver_revela');
    j.faz(j.r.r.autor, 'ver_segue', { n: j.r.r.n }); assert.ok(++n < 4);
  }
  assert.equal(n, 3); const v = j.ve('fora'); assert.equal(v.hist.length, 3); for (const o of v.hist) { assert.equal(o.caiu, 2); assert.equal(o.mentira, `${o.i} caiu do palco`); }
  assert.deepEqual(v.delta, { a: 2, b: 2, c: 2 }); assert.deepEqual(j.r.players.map((p) => p.score), [2, 2, 2]);
});

test('mesa grande: 10 têm a vez, e quem ficou sem ela sai na frente na próxima', () => {
  const j = mesa(20); assert.equal(j.ve('a').de, 10); const foram = new Set();
  while (j.r.phase !== 'ver_fim') { foram.add(j.r.r.autor); j.passa(); } assert.equal(foram.size, 10);
  j.m.start.verdades(j.r, j.r.players, j.ids); for (const i of j.ids) diz(j, i); const agora = new Set(); while (j.r.phase !== 'ver_fim') { agora.add(j.r.r.autor); j.passa(); }
  assert.ok([...agora].every((i) => !foram.has(i)));
  assert.equal(mesa(20, { verVezes: 0 }).ve('a').de, 20); assert.equal(mesa(20, { verVezes: 6 }).ve('a').de, 6); assert.equal(mesa(8).ve('a').de, 8);
  assert.equal(mesa(3, { verVezes: 99 }).r.cfg.verVezes, 10);
});

// joga uma partida em que todos escrevem e devolve quem teve a vez
const partida = (j, nova = true) => { if (nova) j.m.start.verdades(j.r, j.r.players, j.ids); for (const i of j.ids) diz(j, i); const l = []; while (j.r.phase !== 'ver_fim') { l.push(j.r.r.autor); j.passa(); } return [...new Set(l)]; };

test('6 sorteados em mesa de 13 ou mais: quem espera há mais partidas vai primeiro', () => {
  for (const n of [13, 16, 20]) for (let k = 0; k < 8; k++) {
    const j = sozinho('verdades', n, { verVezes: 6 }), sem = Object.fromEntries(j.ids.map((i) => [i, 0]));
    for (let p = 0; p < 6; p++) {
      const foram = partida(j, p > 0); assert.equal(foram.length, 6);
      const pior = Math.min(...foram.map((i) => sem[i])); for (const i of j.ids) if (!foram.includes(i)) assert.ok(sem[i] <= pior, `${n}, partida ${p}: ${i} esperava há ${sem[i]}`);
      for (const i of j.ids) sem[i] = foram.includes(i) ? 0 : sem[i] + 1; assert.ok(Math.max(...Object.values(sem)) < Math.ceil(n / 6));
    }
  }
});

test('a fila da próxima: sala antiga com a lista, quem não escreveu desta vez e quem foi embora', () => {
  const j = sozinho('verdades', 8, { verVezes: 6 }); j.r.verFalta = ['g', 'h', 'zz']; const foram = partida(j, false); assert.ok(foram.includes('g') && foram.includes('h')); assert.ok(!('zz' in j.r.verFalta));
  const [x] = Object.keys(j.r.verFalta); assert.equal(j.r.verFalta[x], 1); j.m.start.verdades(j.r, j.r.players, j.ids); for (const i of j.ids) if (i !== x) diz(j, i); j.vence(); while (j.r.phase !== 'ver_fim') j.passa(); assert.equal(j.r.verFalta[x], 1); // não escreveu: o lugar na fila continua guardado
});

test('escreveu e não teve a vez: mais 2, avisado na hora e no fim', () => {
  const j = mesa(8, { verVezes: 6 }), { fila, autor } = j.r.r, vao = [autor, ...fila], sem = j.ids.filter((i) => !vao.includes(i)); assert.equal(sem.length, 2);
  for (const i of j.ids) { assert.equal(j.r.r.delta[i], sem.includes(i) ? 2 : 0); assert.equal(j.ve(i).sem, sem.includes(i)); }
  while (j.r.phase !== 'ver_fim') j.passa(); assert.deepEqual(j.ve('fora').sem.sort(), sem); for (const i of sem) assert.equal(j.r.players.find((p) => p.id === i).score, 2);
  const k = sozinho('verdades', 8, { verVezes: 6 }); for (const i of k.ids.slice(0, 6)) diz(k, i); k.vence(); assert.ok(Object.values(k.r.r.delta).every((d) => !d)); // quem não entregou não ganha
  assert.deepEqual(mesa(5).r.r.sem, []);
});

test('o suspense é mais curto quando a mesa foi em peso na mesma frase', () => {
  const j = mesa(5), l = plateia(j); for (const i of l) chuta(j, i, 0); assert.equal(j.ve('fora').rufa, 1700);
  const k = mesa(5), m = plateia(k); m.forEach((i, n) => chuta(k, i, n % 2)); assert.ok(!k.ve('fora').rufa);
});

test('paga prenda quem fez menos pontos, sem contar quem chegou no meio', () => {
  const { m } = sozinho('verdades', 3), x = (delta, tarde = {}) => ({ ids: Object.keys(delta), delta, tarde });
  assert.deepEqual(m.PAYS.verdades(x({ a: 6, b: 1, c: 1 })), ['b', 'c']); assert.deepEqual(m.PAYS.verdades(x({ a: 6, b: 1, c: 0 }, { c: true })), ['b']); assert.deepEqual(m.PAYS.verdades(x({ a: 2, b: 2 })), []);
});

test('o faro conta as mentiras pegas, e cada chute vai para a estatística', () => {
  const j = mesa(3), certo = {}; for (const i of j.ids) certo[i] = [0, 0];
  for (let n = 0; n < 3; n++) { const [a, b] = plateia(j).sort(); chuta(j, a, lie(j)); certo[a][0]++; certo[a][1]++; if (n) { const v = outra(j); chuta(j, b, v); certo[b][1]++; } if (j.r.phase === 'ver_vota') j.vence(); assert.equal(j.r.r.hist[n].de, n ? 2 : 1); assert.equal(j.r.r.hist[n].caiu, n ? 1 : 0); j.passa(); }
  const faro = Object.fromEntries(Object.entries(certo).filter(([, [, t]]) => t)); assert.deepEqual(j.ve('fora').faro, faro);
  const conta = {}; j.m.note(j.r, (i, ok) => { (conta[i] ||= [0, 0])[1]++; if (ok) conta[i][0]++; }); assert.deepEqual(conta, faro);
});

test('180 s para escrever; 45 s de voto, ou 30 s em mesa grande; 75 s para a história', () => {
  const j = sozinho('verdades', 8); assert.equal(j.ve('a').tempo, 180); for (const i of j.ids) diz(j, i); assert.equal(j.ve('a').tempo, 45); j.passa(); assert.equal(j.ve('a').tempo, 75);
  assert.equal(mesa(9).ve('a').tempo, 30);
});

test('quem sai: na vez dela a mesa segue; votando, não trava', () => {
  const j = mesa(5), { autor, n } = j.r.r; assert.ok(j.m.leave(j.r, autor)); j.m.auto(j.r); assert.equal(j.r.phase, 'ver_vota'); assert.notEqual(j.r.r.autor, autor); assert.equal(j.r.r.n, n + 1); assert.ok(j.ve('a').frases.length);
  const [a, b, c] = plateia(j); chuta(j, a, 0); chuta(j, b, 0); j.m.leave(j.r, c); j.m.auto(j.r); assert.equal(j.r.phase, 'ver_revela'); assert.ok(!j.r.r.fila.includes(c));
  const k = mesa(4); k.passa(); k.m.leave(k.r, k.r.r.autor); assert.equal(k.r.phase, 'ver_vota');
  const u = mesa(4, {}, ['a']); u.m.leave(u.r, 'a'); assert.equal(u.r.phase, 'ver_fim'); // era a última vez
});

test('quem chega no meio: escreve, ou só vota e não paga prenda', () => {
  const chega = (j) => { j.r.players.push({ id: 'z', name: 'Z', score: 0, away: 0 }); return j.m.entra(j.r, 'z'); };
  const j = sozinho('verdades', 3); assert.ok(chega(j)); assert.equal(j.ve('z').ideias.length, j.ve('a').ideias.length); for (const i of ['a', 'b', 'c']) diz(j, i); assert.equal(j.r.phase, 'ver_escreve'); diz(j, 'z'); assert.equal(j.ve('a').de, 4); assert.ok(!j.r.r.tarde.z); // escreveu como todo mundo: paga como todo mundo
  const k = mesa(3); assert.ok(chega(k)); chuta(k, 'z', lie(k)); for (const i of plateia(k)) chuta(k, i, lie(k)); assert.equal(k.r.phase, 'ver_revela'); assert.equal(k.r.r.delta.z, 2);
  assert.ok(k.r.r.tarde.z); assert.ok(!k.r.r.fila.includes('z')); assert.equal(k.r.r.sem.length, 0);
  while (k.r.phase !== 'ver_fim') k.passa(); assert.ok(!k.m.PAYS.verdades(k.r.r).includes('z'));
});

test('bots jogam a partida inteira', () => {
  const j = sozinho('verdades', 8); let voltas = 0; while (j.r.phase !== 'ver_fim') { assert.ok(voltas++ < 80); for (const p of j.r.players) j.m.bot(j.r, p, j.m.acts); }
});

test('3 cenas de tutorial, mínimo de 3 e uma rodada só', () => {
  const j = sozinho('verdades', 3); assert.equal(j.m.TUT.verdades, 3); assert.equal(j.m.few(j.r, 2), 'Duas Verdades e uma Mentira precisa de pelo menos 3 pessoas.'); assert.equal(j.m.rodadas(j.r), 1);
});

// a tela de verdade: a pessoa a olha, e quem escreveu é "autor"; votos na ordem a, b, c, d, sem o autor
test('a revelação tem uma frase para cada desfecho, para quem votou e para quem escreveu', () => {
  const app = abreApp({ telas: { verdades: ['Duas Verdades e uma Mentira', 3] } }); app.evento('load'); app.anda(0); app.chega('/jogos/verdades.js'); app.chega('/jogos.css');
  const mostra = (autor, l) => { const votos = Object.fromEntries(['a', 'b', 'c', 'd'].filter((i) => i !== autor).map((i, k) => [i, l[k]]).filter(([, v]) => v !== null));
    app.ouve(estado({ kind: 'verdades', phase: 'ver_revela', n: 1, de: 4, autor, frases: ['um', 'dois', 'três'], falsa: 0, votos, meu: votos.a ?? null, ms: 9000, tempo: 75 })); app.roda('S.suspense = false; render()'); return /role="status"><h1[^>]*>([^<]*)<\/h1><p>([^<]*)</.exec(app.tela()).slice(1).join(' '); };
  assert.equal(mostra('b', [1, 2, 1]), 'Todo mundo caiu! Mais 3 para Beto.'); assert.equal(mostra('b', [0, 0, 0]), 'Ninguém caiu nessa! Mais 2 para cada um. Mentira fraca!');
  assert.equal(mostra('b', [0, 1, 2]), 'Só você pegou! Mais 2. Caio e Duda caíram.'); assert.equal(mostra('b', [1, 0, 0]), 'Só você caiu! O resto da mesa nem piscou.');
  assert.equal(mostra('b', [0, 0, 1]), 'Você pegou a mentira! Mais 2. Duda caiu.'); assert.equal(mostra('b', [1, 0, 2]), 'Você caiu! Você e Duda caíram.'); assert.equal(mostra('b', [null, 0, 1]), 'Era mentira! Duda caiu.'); assert.equal(mostra('b', [null, null, null]), 'Era mentira! Ninguém votou.');
  assert.equal(mostra('a', [1, 1, 1]), 'Enganou a mesa toda! Mais 3 para você. Que cara de pau!'); assert.equal(mostra('a', [0, 0, 0]), 'Ninguém caiu! A mesa conhece você bem demais.'); assert.equal(mostra('a', [0, 1, 1]), 'Quase todos caíram! Mais 2. Só Beto desconfiou.');
  assert.equal(mostra('a', [0, 0, 1]), 'Você enganou 1! Mais 1 para você. Duda caiu.'); assert.equal(mostra('a', [0, 1, null]), 'Você enganou 1! Mais 1 para você. Caio caiu.');
});

test('pelo servidor: escrever, votar, revelar e chegar ao fim', async () => {
  const m = await abre(), a = await m.entra('Ana'), l = [a, await m.entra('Beto', a.code), await m.entra('Caio', a.code)];
  a.manda({ t: 'kind', kind: 'verdades' }); await a.espera((x) => x.st.kind === 'verdades' && x.st.players.length === 3); a.manda({ t: 'start' });
  for (const x of l) { await x.espera((y) => y.st.phase === 'ver_escreve'); x.manda({ t: 'ver_diz', l: frases(x.st.me), falsa: 0 }); }
  for (let n = 1; n <= 3; n++) {
    for (const x of l) { await x.espera((y) => y.st.phase === 'ver_vota' && y.st.n === n); assert.ok(!('falsa' in x.st)); }
    const autor = l.find((x) => x.st.me === a.st.autor); for (const x of l) if (x !== autor) x.manda({ t: 'ver_chuta', v: 0, n });
    await autor.espera((x) => x.st.phase === 'ver_revela'); autor.manda({ t: 'ver_segue', n });
  }
  await a.espera((x) => x.st.phase === 'ver_fim' && x.st.hist.length === 3); for (const x of l) await x.sai();
});
