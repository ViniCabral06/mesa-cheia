'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { sozinho } = require('./jogo');
const { abre } = require('./mesa');
const jogo = require('../jogos/corrida');
const { anda } = jogo;

const pista = (o) => Array.from({ length: 18 }, (_, i) => o[i] || []); // casas 0 (largada) a 17 (chegada), de baixo para cima
const onde = (e, c) => e.findIndex((l) => l.includes(c));
const joga = (j, i, tipo, v) => j.faz(i, 'cor_joga', { tipo, v });
// uma volta de mentira: a corrida já tem o resultado, falta só pagar
const corre = (j, { lider = 0, camp = null, lances } = {}) => {
  if (j.r.phase === 'cor_aposta') j.passa();
  assert.equal(j.r.phase, 'cor_corre');
  const x = j.r.r; x.lider = lider; x.camp = camp; x.lances = lances || [];
  j.passa();
};
const outraVolta = (j) => { assert.equal(j.r.phase, 'cor_paga'); j.passa(); assert.equal(j.r.phase, 'cor_aposta'); };

test('quem está embaixo carrega quem está em cima', () => {
  const antes = pista({ 4: [0, 1], 9: [2] }), copia = JSON.stringify(antes), e = anda(antes, 0, 2);
  assert.deepEqual([e[4], e[6]], [[], [0, 1]]); // b na frente: está em cima
  assert.equal(JSON.stringify(antes), copia); // função pura
  assert.deepEqual(anda(pista({ 4: [0, 1], 6: [2] }), 0, 2)[6], [2, 0, 1]); // sobe nas costas de quem já estava lá
});

test('quem está em cima anda sozinho', () => {
  const e = anda(pista({ 4: [0, 1, 2] }), 2, 1);
  assert.deepEqual([e[4], e[5]], [[0, 1], [2]]);
  assert.deepEqual(anda(pista({ 4: [0, 1, 2] }), 1, 1)[5], [1, 2]);
});

test('casca volta 1 e entra por baixo da pilha; turbo avança 1 e entra por cima', () => {
  assert.deepEqual(anda(pista({ 5: [0, 1], 4: [2] }), 0, -1)[4], [0, 1, 2]);
  assert.deepEqual(anda(pista({ 5: [0, 1], 6: [2] }), 0, 1)[6], [2, 0, 1]);
});

test('na largada ninguém carrega ninguém, e a chegada segura quem passa dela', () => {
  const e = anda(pista({ 0: [0, 1, 2, 3, 4] }), 1, 3);
  assert.deepEqual([e[0], e[3]], [[0, 2, 3, 4], [1]]);
  assert.deepEqual(anda(pista({ 16: [3, 4] }), 3, 3)[17], [3, 4]);
});

test('líder certo sozinho vale 5; acompanhado, 3; errado, -1', () => {
  const j = sozinho('corrida', 4);
  joga(j, 'a', 'volta', 2); joga(j, 'b', 'volta', 1); corre(j, { lider: 2 });
  assert.deepEqual(j.r.r.ganho, { a: 5, b: -1, c: 0, d: 0 });
  assert.deepEqual(j.r.r.pts, { a: 5, b: 0, c: 0, d: 0 }); // nunca abaixo de zero
  outraVolta(j);
  joga(j, 'a', 'volta', 0); joga(j, 'b', 'volta', 3); joga(j, 'c', 'volta', 3); corre(j, { lider: 3 });
  assert.deepEqual(j.r.r.ganho, { a: -1, b: 3, c: 3, d: 0 }); assert.deepEqual(j.r.r.pts, { a: 4, b: 3, c: 3, d: 0 });
});

test('campeão vale 8, 6, 4, 2, 2 conforme a volta, e só é pago no fim', () => {
  const j = sozinho('corrida', 6);
  ['a', 'b', 'c', 'd', 'e'].forEach((i, k) => {
    joga(j, i, 'final', 4);
    if (k === 4) joga(j, 'f', 'final', 1); if (k === 4) j.r.r.pts.f = 3;
    corre(j, { lider: 0, camp: k === 4 ? 4 : null });
    if (k < 4) { assert.deepEqual(Object.values(j.r.r.pts), [0, 0, 0, 0, 0, 0]); outraVolta(j); }
  });
  assert.equal(j.r.phase, 'cor_fim');
  assert.deepEqual(j.r.r.delta, { a: 8, b: 6, c: 4, d: 2, e: 2, f: 2 }); // campeão errado perde 1
  assert.deepEqual(j.r.players.map((p) => p.score), [8, 6, 4, 2, 2, 2]);
});

test('a aposta no campeão vale uma vez por partida, e uma jogada por volta', () => {
  const j = sozinho('corrida', 3);
  joga(j, 'a', 'final', 1); joga(j, 'a', 'volta', 2);
  assert.deepEqual(j.r.r.jog.a, { tipo: 'final', v: 1 });
  corre(j); outraVolta(j);
  joga(j, 'a', 'final', 3); assert.equal(j.r.r.jog.a, undefined); assert.equal(j.r.r.finais.a.c, 1);
  joga(j, 'a', 'volta', 3); assert.deepEqual(j.r.r.jog.a, { tipo: 'volta', v: 3 });
});

test('jogada torta não entra: corredor que não existe, casa ocupada, toque da volta passada', () => {
  const j = sozinho('corrida', 3);
  j.r.r.pista = pista({ 0: [0, 1, 2], 5: [3, 4] });
  for (const [t, v] of [['volta', 5], ['volta', -1], ['volta', '1'], ['final', null], ['casca', 5], ['casca', 1], ['turbo', 17], ['turbo', 2.5], ['oi', 1], [undefined, 1], ['__proto__', 1]]) joga(j, 'a', t, v);
  j.faz('a', 'cor_joga', { tipo: 'volta', v: 1, n: 9 });
  assert.deepEqual(j.r.r.jog, {});
  j.faz('a', 'cor_joga', { tipo: 'turbo', v: 16, n: 1 }); assert.deepEqual(j.r.r.jog.a, { tipo: 'turbo', v: 16 });
});

test('a aposta dos outros não aparece antes de correr', () => {
  const j = sozinho('corrida', 4);
  joga(j, 'a', 'volta', 2); joga(j, 'b', 'casca', 3); joga(j, 'c', 'final', 4);
  for (const i of ['d', 'fora']) {
    const v = j.ve(i); assert.equal(v.meu, null);
    for (const k of ['jogs', 'pecas', 'finais', 'lances', 'jog']) assert.ok(!(k in v), `${k} vazou`);
  }
  assert.deepEqual(j.ve('a').meu, { tipo: 'volta', v: 2 }); assert.equal(j.ve('c').final.c, 4);
  j.passa(); assert.equal(j.r.phase, 'cor_corre');
  const v = j.ve('d'); assert.deepEqual(v.pista[0], [0, 1, 2, 3, 4]); // a pista é a de antes: a final só sai dos lances
  assert.ok(!('jogs' in v) && !('lider' in v) && !('ganho' in v) && !('camp' in v)); assert.ok(v.pecas.length === 1 && v.lances.length === 5);
  corre(j, { lider: 2 });
  assert.deepEqual(j.ve('d').jogs, { a: { tipo: 'volta', v: 2 }, b: { tipo: 'casca', v: 3 }, c: { tipo: 'final' } }); // no campeão, só que apostou
  assert.equal(j.ve('c').jogs.c.v, 4);
});

test('quem não escolheu não ganha nem perde', () => {
  const j = sozinho('corrida', 3); j.r.r.pts = { a: 4, b: 4, c: 4 };
  joga(j, 'a', 'volta', 1); corre(j, { lider: 0 });
  assert.deepEqual(j.r.r.pts, { a: 3, b: 4, c: 4 });
});

test('a volta: cada corredor anda uma vez, de 1 a 3, e os lances contam a mesma história que a pista', () => {
  for (let k = 0; k < 60; k++) {
    const j = sozinho('corrida', 5);
    joga(j, 'a', 'casca', 2); joga(j, 'b', 'turbo', 3); joga(j, 'c', 'casca', 4); joga(j, 'd', 'turbo', 4);
    let e = j.ve('a').pista; j.passa();
    const { lances, pecas, nulas } = j.ve('e');
    assert.deepEqual(pecas, [{ casa: 2, tipo: 'casca', by: 'a' }, { casa: 3, tipo: 'turbo', by: 'b' }]); assert.deepEqual(nulas, [4]); // duas na mesma casa se anulam
    assert.deepEqual(lances.map((l) => l.c).sort(), [0, 1, 2, 3, 4]);
    let a = 0, b = 0;
    for (const l of lances) {
      assert.ok(l.casas >= 1 && l.casas <= 3); assert.equal(onde(e, l.c), l.de);
      e = anda(e, l.c, l.casas); assert.deepEqual(e[l.meio].slice(-l.pilha.length), l.pilha);
      if (l.peca) { assert.equal(l.meio, l.peca === 'casca' ? 2 : 3); e = anda(e, l.c, l.peca === 'casca' ? -1 : 1); if (l.peca === 'casca') a++; else b++; }
      assert.equal(onde(e, l.c), l.para); assert.deepEqual(l.depois, e);
    }
    assert.deepEqual(j.r.r.pista, e);
    j.passa(); assert.equal(j.r.r.ganho.a, a); assert.equal(j.r.r.ganho.b, b); assert.equal(j.r.r.ganho.c, 0);
    const casa = Math.max(...e.map((l, i) => l.length ? i : 0)); assert.equal(j.r.r.lider, e[casa].at(-1));
  }
});

test('200 partidas com jogadas ao acaso terminam em até 12 voltas', () => {
  for (let k = 0; k < 200; k++) {
    const n = 3 + k % 18, j = sozinho('corrida', n); let voltas = 0;
    while (j.r.phase !== 'cor_fim') {
      if (j.r.phase === 'cor_aposta') {
        assert.ok(++voltas <= 12, 'corrida sem fim'); assert.equal(j.r.r.volta, voltas);
        for (const i of j.ids) j.m.bot(j.r, j.r.players.find((p) => p.id === i), j.m.acts);
        assert.equal(j.r.phase, 'cor_corre'); // todos jogaram: larga sem esperar o relógio
      }
      assert.deepEqual(j.r.r.pista.flat().sort(), [0, 1, 2, 3, 4]);
      j.passa();
    }
    const { camp, pista: p, delta } = j.r.r;
    assert.equal(p[17].at(-1), camp); assert.ok(Object.values(delta).every((d) => d >= 0) && Object.keys(delta).length === n);
  }
});

test('os corredores são gente da mesa; os bichos completam, e quem não correu tem preferência', () => {
  let j = sozinho('corrida', 3), c = j.ve('a').cor;
  assert.deepEqual(c.filter((o) => o.p).map((o) => o.p).sort(), ['a', 'b', 'c']); assert.equal(new Set(c.filter((o) => o.b).map((o) => o.b)).size, 2);
  j = sozinho('corrida', 10); const um = j.ve('a').cor.map((o) => o.p);
  j.r.phase = 'lobby'; j.m.start.corrida(j.r, j.r.players, [...j.ids]);
  assert.equal(new Set([...um, ...j.ve('a').cor.map((o) => o.p)]).size, 10);
});

test('alguém sai: o corredor vira bicho, a corrida segue, e com menos de 3 recomeça', () => {
  const j = sozinho('corrida', 5), k = j.r.r.cor.findIndex((o) => o.p === 'b');
  joga(j, 'a', 'volta', k); joga(j, 'b', 'casca', 2);
  assert.equal(j.m.leave(j.r, 'b'), true);
  assert.ok(j.r.r.cor[k].b); assert.equal(j.r.r.jog.a.v, k); assert.ok(!('b' in j.r.r.jog) && !('b' in j.r.r.pts));
  j.passa(); assert.deepEqual(j.r.r.pecas, []);
  assert.equal(j.m.leave(j.r, 'c'), true); j.passa();
  assert.equal(new Set(j.r.r.cor.map((o) => o.p || o.b)).size, 5);
  assert.equal(j.m.leave(j.r, 'd'), false);
});

test('o dono da casca sai no meio da corrida: ninguém fica com nome de quem não está', () => {
  const j = sozinho('corrida', 5); joga(j, 'b', 'casca', 2); joga(j, 'c', 'turbo', 3); j.passa();
  j.m.leave(j.r, 'b'); assert.ok(!JSON.stringify(j.ve('a')).includes(':"b"')); j.passa();
  assert.ok(!('b' in j.r.r.pts) && !('b' in j.r.r.ganho));
});

test('uma peça por lance: quem escorrega numa casca não pega a peça da casa de trás', () => {
  let n = 0;
  for (let k = 0; k < 60; k++) {
    const j = sozinho('corrida', 4); joga(j, 'a', 'casca', 3); joga(j, 'b', 'turbo', 2); j.passa(); // da casa 3 volta para a 2, que tem turbo
    for (const l of j.r.r.lances) if (l.peca) { n++; assert.deepEqual([l.meio, l.para], l.peca === 'casca' ? [3, 2] : [2, 3]); }
  }
  assert.ok(n > 40);
});

test('o dado vai de 1 a 3, e a ordem de saída é sorteada', () => {
  const dados = new Set(), primeiros = new Set();
  for (let k = 0; k < 80; k++) { const j = sozinho('corrida', 3); j.passa(); primeiros.add(j.r.r.lances[0].c); for (const l of j.r.r.lances) dados.add(l.casas); }
  assert.deepEqual([...dados].sort(), [1, 2, 3]); assert.equal(primeiros.size, 5);
});

test('os tempos: 40 s na primeira aposta, 25 s nas outras e 12 s para ver a conta', () => {
  const j = sozinho('corrida', 3), t = () => j.ve('a').tempo;
  assert.equal(t(), 40); j.passa(); j.passa(); assert.equal(j.r.phase, 'cor_paga'); assert.equal(t(), 12); j.passa(); assert.equal(t(), 25);
});

test('"próxima volta" atrasado, da volta que passou, não vale nesta', () => {
  const j = sozinho('corrida', 3); corre(j); outraVolta(j); corre(j); assert.equal(j.r.r.volta, 2);
  j.faz('a', 'cor_vai', { n: 1 }); assert.ok(!j.m.done(j.r, 'a')); j.faz('a', 'cor_vai', { n: 2 }); assert.ok(j.m.done(j.r, 'a'));
});

const chega = (j, id) => { j.r.players.push({ id, name: id, score: 0, away: 0 }); return j.m.entra(j.r, id); };
test('chegou no meio, em qualquer fase: entra com 0 ponto, e a corrida não recomeça', () => {
  for (const fase of ['cor_aposta', 'cor_corre', 'cor_paga']) {
    const j = sozinho('corrida', 3); j.r.r.pts = { a: 4, b: 2, c: 1 };
    while (j.r.phase !== fase) j.passa();
    const antes = JSON.stringify([j.r.r.pista, j.r.r.cor, j.r.r.volta]); assert.ok(chega(j, 'z'));
    assert.equal(j.r.phase, fase); assert.equal(JSON.stringify([j.r.r.pista, j.r.r.cor, j.r.r.volta]), antes); assert.equal(j.ve('z').pts.z, 0);
    if (fase === 'cor_paga') { for (const i of ['a', 'b', 'c']) j.faz(i, 'cor_vai', { n: 1 }); assert.equal(j.r.phase, 'cor_aposta'); } // quem chegou não segura a mesa
    if (fase !== 'cor_corre') { joga(j, 'z', 'volta', 2); assert.deepEqual(j.r.r.jog.z, { tipo: 'volta', v: 2 }); }
    while (j.r.phase !== 'cor_fim') j.passa();
    assert.ok(j.r.r.delta.z >= 0); assert.ok(!chega(j, 'y'));
  }
});

test('quem entrou tarde não paga prenda', () => {
  const j = sozinho('corrida', 3); j.r.r.pts = { a: 5, b: 2, c: 3 }; chega(j, 'z'); corre(j, { camp: 0 });
  assert.equal(j.r.r.delta.z, 0); assert.deepEqual(j.m.PAYS.corrida(j.r.r), ['b']);
  const k = sozinho('corrida', 3); k.r.r.pts = { a: 2, b: 2, c: 2 }; chega(k, 'z'); corre(k, { camp: 0 }); assert.deepEqual(k.m.PAYS.corrida(k.r.r), []); // empate geral
});

test('pelo servidor: "Pôr na mesa" e a troca de quem saiu não zeram a corrida', async () => {
  const m = await abre(), a = await m.entra('Ana'), b = await m.entra('Beto', a.code), c = await m.entra('Caio', a.code);
  a.manda({ t: 'kind', kind: 'corrida' }); await a.espera((x) => x.st.kind === 'corrida'); a.manda({ t: 'start' });
  for (const x of [a, b, c]) { await x.espera((y) => y.st.phase === 'cor_aposta'); x.manda({ t: 'cor_joga', tipo: 'volta', v: 0, n: 1 }); }
  await a.espera((x) => x.st.phase === 'cor_corre'); a.manda({ t: 'force' }); await a.espera((x) => x.st.phase === 'cor_paga');
  const { pista, pts } = a.st, d = await m.entra('Duda', a.code);
  await a.espera((x) => x.st.entra?.ids.includes(d.st.me)); assert.equal(a.st.entra.modo, 'vivo'); a.manda({ t: 'poe', id: d.st.me, modo: 'vivo' });
  await d.espera((x) => !x.st.fora); assert.equal(d.st.volta, 1); assert.deepEqual(d.st.pista, pista); assert.deepEqual(d.st.pts, { ...pts, [d.st.me]: 0 });
  b.manda({ t: 'leave' }); await a.espera((x) => x.st.players.length === 3);
  const e = await m.entra('Elis', a.code); c.manda({ t: 'leave' }); // sobravam 3: quem espera fica com o lugar
  await e.espera((x) => !x.st.fora); assert.equal(e.st.volta, 1); assert.deepEqual(e.st.pista, pista); assert.equal(a.st.pts[a.st.me], pts[a.st.me]);
  for (const x of [a, b, c, d, e]) await x.sai();
});

test('acerto e erro contam na retrospectiva; todo mundo pronto adianta a volta', () => {
  const j = sozinho('corrida', 3), l = [];
  joga(j, 'a', 'volta', 0); joga(j, 'b', 'final', 1); joga(j, 'c', 'casca', 2); corre(j, { lider: 0 });
  for (const i of j.ids) j.faz(i, 'cor_vai', { n: 1 }); assert.equal(j.r.phase, 'cor_aposta');
  corre(j, { lider: 1, camp: 1 }); j.m.note(j.r, (i, ok) => l.push(i + ok), () => {});
  assert.deepEqual(l.sort(), ['atrue', 'btrue']);
});

test('pelo servidor: uma partida inteira com 4 celulares, e quem reconecta vê a mesma corrida', async () => {
  const m = await abre(), a = await m.entra('Ana'), l = [a]; for (const n of ['Beto', 'Caio', 'Duda']) l.push(await m.entra(n, a.code));
  a.manda({ t: 'kind', kind: 'corrida' }); await a.espera((x) => x.st.kind === 'corrida' && x.st.rounds === 1); a.manda({ t: 'start' });
  for (let n = 1; n <= 12 && a.st.phase !== 'cor_fim'; n++) {
    for (const x of l) { await x.espera((y) => y.st.phase === 'cor_aposta' && y.st.volta === n); x.manda({ t: 'cor_joga', tipo: 'volta', v: 0, n }); }
    await a.espera((x) => x.st.phase === 'cor_corre'); assert.ok(a.st.ms > 0 && a.st.ms <= a.st.tempo * 1000 + 1);
    assert.ok(Math.abs(a.st.tempo - (a.st.lances.length + 2) * 1.4) < 0.01);
    if (n === 1) { const f = await m.entra('Fora', a.code); assert.deepEqual([f.st.lances, f.st.pista, f.st.meu], [a.st.lances, a.st.pista, null]); f.manda({ t: 'leave' }); await f.espera((x) => x.msgs.some((o) => o.t === 'gone')); }
    a.manda({ t: 'force' }); await a.espera((x) => ['cor_paga', 'cor_fim'].includes(x.st.phase));
    if (a.st.phase === 'cor_paga') for (const x of l) { await x.espera((y) => y.st.phase === 'cor_paga'); x.manda({ t: 'cor_vai', n }); }
  }
  assert.equal(a.st.phase, 'cor_fim'); a.manda({ t: 'next' }); await a.espera((x) => x.st.phase === 'final');
  for (const x of l) await x.sai();
});
