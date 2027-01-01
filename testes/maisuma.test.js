'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { sozinho, ajuda } = require('./jogo');
const { monta } = require('../jogos/base');
const { abre } = require('./mesa');
const { baralho, soma } = require('../jogos/maisuma');

const quer = (j, i, v) => j.faz(i, 'mais_quer', { v, n: j.r.r.vez });
// arruma a mão de alguém e as próximas cartas: cada um que puxa leva a primeira do monte, na ordem da mesa
const mesa = (maos, topo = []) => { const j = sozinho('maisuma', Object.keys(maos).length); Object.assign(j.r.r.mao, structuredClone(maos)); j.r.r.monte = [...topo, ...j.r.r.monte]; return j; };
const decide = (j, o) => { for (const i in o) quer(j, i, o[i]); };

test('o baralho: n cópias do número n, 3 de cada especial, um a cada 6 pessoas', () => {
  const b = baralho(6), conta = (c) => b.filter((x) => x === c).length;
  assert.equal(b.length, 61);
  for (let n = 1; n <= 10; n++) assert.equal(conta(n), n);
  assert.deepEqual([conta('chance'), conta('dobro')], [3, 3]);
  assert.deepEqual([3, 7, 12, 13, 20].map((n) => baralho(n).length), [61, 122, 122, 183, 244]);
});

test('cada um começa com um número na mão, para já haver o que arriscar', () => {
  for (let k = 0; k < 30; k++) { const j = sozinho('maisuma', 20); for (const i of j.ids) { assert.equal(j.r.r.mao[i].length, 1); assert.ok(Number.isInteger(j.r.r.mao[i][0])); } assert.equal(j.r.r.monte.length, 224); }
});

test('repetiu, zera; com Segunda Chance, só perde a chance', () => {
  const j = mesa({ a: [4, 9], b: [4, 'chance', 7], c: [3] }, [9, 7]);
  decide(j, { a: 'puxa', b: 'puxa', c: 'para' });
  assert.equal(j.r.phase, 'mais_vira');
  const v = j.ve('c'); assert.deepEqual(v.maos, { a: [4, 9], b: [4, 'chance', 7], c: [3] }); // a carta nova vem à parte, e a tela vira quando for a hora
  assert.deepEqual(v.est, { a: 'estourou', b: 'joga', c: 'parou' });
  assert.deepEqual(v.veio, { a: 9, b: 7 }); assert.deepEqual(v.salvou, { b: true });
  j.passa();
  assert.deepEqual(j.r.r.mao.b, [4, 7]); // sai a chance e sai a repetida
  quer(j, 'b', 'para');
  assert.equal(j.r.phase, 'mais_fim');
  assert.deepEqual(j.r.r.delta, { a: 0, b: 11, c: 3 });
  assert.deepEqual(j.m.PAYS.maisuma(j.r.r), ['a']);
});

test('Dobro dobra a soma, e o bônus de 15 entra depois', () => {
  assert.equal(soma([4, 9]), 13); assert.equal(soma([4, 'dobro', 9]), 26); assert.equal(soma(['chance', 5]), 5); assert.equal(soma([4, 'dobro', 9, 'dobro']), 26); // só um conta
  assert.equal(soma([1, 2, 3, 4, 5, 6, 'dobro', 7]), 71);
  const j = mesa({ a: [1, 2, 3, 4, 5, 6, 'dobro'], b: [8], c: [9] }, [7]);
  decide(j, { b: 'para', c: 'para', a: 'puxa' }); j.passa();
  assert.equal(j.r.r.delta.a, 71);
});

test('sete diferentes encerra a rodada para todos', () => {
  const j = mesa({ a: [1, 2, 3, 4, 5, 6], b: [8, 2], c: [9] }, [7, 10, 9]);
  decide(j, { a: 'puxa', b: 'puxa', c: 'puxa' });
  assert.equal(j.ve('b').est.a, 'sete'); assert.equal(j.ve('b').acaba, true);
  j.passa();
  assert.equal(j.r.phase, 'mais_fim');
  assert.deepEqual(j.r.r.delta, { a: 43, b: 20, c: 0 }); // quem ainda jogava guarda o que tem; quem repetiu na mesma virada, não
});

test('especial não conta para os sete', () => {
  const j = mesa({ a: [1, 2, 3, 4, 5, 'dobro'], b: [8], c: [9] }, ['chance']);
  decide(j, { a: 'puxa', b: 'para', c: 'para' });
  assert.equal(j.r.r.est.a, 'joga'); j.passa(); assert.equal(j.r.phase, 'mais_escolhe');
});

test('quem parou não recebe mais carta', () => {
  const j = mesa({ a: [4], b: [5], c: [6] }, [1, 2, 3]);
  decide(j, { a: 'para', b: 'puxa', c: 'puxa' }); j.passa();
  assert.ok(j.m.done(j.r, 'a')); // a mesa não espera por quem parou
  quer(j, 'a', 'puxa'); assert.equal(j.ve('a').eu, null); // nem aceita quem se arrependeu
  quer(j, 'a', 'puxa'); decide(j, { b: 'puxa', c: 'para' });
  assert.deepEqual(j.r.r.mao.a, [4]); assert.ok(!('a' in j.r.r.veio));
});

test('quem não escolheu a tempo para, e guarda o que tem', () => {
  const j = mesa({ a: [4], b: [5], c: [6] }, [1]);
  quer(j, 'a', 'puxa'); j.passa();
  assert.deepEqual(j.r.r.est, { a: 'joga', b: 'parou', c: 'parou' });
  j.passa(); j.passa();
  assert.equal(j.r.phase, 'mais_fim'); assert.deepEqual(j.r.r.delta, { a: 5, b: 5, c: 6 });
});

test('todos param: a rodada acaba sem virada, e ninguém paga', () => {
  const j = sozinho('maisuma', 3);
  decide(j, { a: 'para', b: 'para', c: 'para' });
  assert.equal(j.r.phase, 'mais_fim'); assert.deepEqual(j.m.PAYS.maisuma(j.r.r), []);
});

test('20 pessoas puxando sempre: o baralho não acaba', () => {
  for (const n of [3, 6, 12, 18, 20]) for (let k = 0; k < 150; k++) {
    const j = sozinho('maisuma', n); let voltas = 0;
    while (j.r.phase !== 'mais_fim') {
      assert.ok(voltas++ < 60);
      if (j.r.phase === 'mais_escolhe') for (const i of j.ids) quer(j, i, 'puxa'); else j.passa();
      assert.ok(Object.values(j.r.r.mao).flat().every(Boolean));
    }
  }
});

test('o baralho não vai para nenhuma visão, e a escolha dos outros é segredo até virar', () => {
  const j = sozinho('maisuma', 4), chaves = ['delta', 'est', 'eu', 'maos', 'ms', 'tempo', 'vez'];
  const antes = JSON.stringify({ ...j.ve('b'), ms: 0 });
  quer(j, 'a', 'puxa'); quer(j, 'c', 'para');
  for (const i of [...j.ids, 'fora']) assert.deepEqual(Object.keys(j.ve(i)).sort(), chaves);
  assert.equal(JSON.stringify({ ...j.ve('b'), ms: 0 }), antes);
  assert.equal(j.ve('a').eu, 'puxa'); assert.equal(j.ve('fora').eu, null);
  j.passa();
  for (const i of [...j.ids, 'fora']) assert.deepEqual(Object.keys(j.ve(i)).sort(), [...chaves, 'acaba', 'salvou', 'veio'].sort());
  j.passa(); while (j.r.phase !== 'mais_fim') j.passa();
  assert.ok(!('monte' in j.ve('a')));
});

test('toque atrasado, repetido ou quebrado não muda nada', () => {
  const j = mesa({ a: [4], b: [5], c: [6] }, [1, 2, 3, 7]);
  for (const v of ['', null, 1, 'puxar']) { j.faz('a', 'mais_quer', { v, n: 1 }); assert.equal(j.ve('a').eu, null); }
  quer(j, 'a', 'para'); quer(j, 'a', 'puxa'); assert.equal(j.ve('a').eu, 'para');
  decide(j, { b: 'puxa', c: 'puxa' }); quer(j, 'b', 'para'); assert.equal(j.r.r.est.b, 'joga');
  j.passa(); j.faz('b', 'mais_quer', { v: 'para', n: 1 }); assert.equal(j.ve('b').eu, null); // toque da virada que passou
});

test('quem sai não trava a mesa, nem na escolha nem na virada', () => {
  const j = mesa({ a: [4], b: [5], c: [6], d: [7] }, [1, 2]);
  decide(j, { a: 'para', b: 'para', c: 'para' });
  assert.equal(j.r.phase, 'mais_escolhe');
  assert.ok(j.m.leave(j.r, 'd')); j.m.auto(j.r);
  assert.equal(j.r.phase, 'mais_fim'); assert.deepEqual(j.r.r.delta, { a: 4, b: 5, c: 6 });
  const k = mesa({ a: [4], b: [5], c: [6], d: [7] }, [1]);
  decide(k, { a: 'para', b: 'para', c: 'para', d: 'puxa' }); k.m.leave(k.r, 'd');
  assert.ok(!('d' in k.ve('a').veio)); k.passa(); assert.equal(k.r.phase, 'mais_fim');
});

test('bots jogam a rodada inteira sozinhos', () => {
  const j = sozinho('maisuma', 8); let voltas = 0;
  while (j.r.phase !== 'mais_fim') { assert.ok(voltas++ < 60); for (const p of j.r.players) j.m.bot(j.r, p, j.m.acts); if (j.r.phase === 'mais_vira') j.passa(); }
});

test('pelo servidor: a rodada vai até o resultado e ninguém recebe o monte', async () => {
  const m = await abre(), a = await m.entra('Ana'), l = [a, await m.entra('Beto', a.code), await m.entra('Caio', a.code)];
  a.manda({ t: 'kind', kind: 'maisuma' }); await a.espera((x) => x.st.kind === 'maisuma' && x.st.players.length === 3); a.manda({ t: 'start' });
  for (const x of l) { await x.espera((y) => y.st.phase === 'mais_escolhe'); assert.ok(!JSON.stringify(x.st).includes('monte')); }
  a.manda({ t: 'mais_quer', v: 'puxa', n: 1 }); for (const x of l.slice(1)) x.manda({ t: 'mais_quer', v: 'para', n: 1 });
  await a.espera((x) => x.st.phase === 'mais_vira' && a.st.me in x.st.veio);
  await a.espera((x) => ['mais_escolhe', 'mais_fim'].includes(x.st.phase), 5000);
  if (a.st.phase === 'mais_escolhe') a.manda({ t: 'mais_quer', v: 'para', n: a.st.vez });
  await a.espera((x) => x.st.phase === 'mais_fim');
});

test('começa com 3 pessoas, tem 3 cenas de tutorial, e com 2 avisa', () => {
  const j = sozinho('maisuma', 3);
  assert.equal(j.m.TUT.maisuma, 3); assert.equal(j.m.few(j.r, 2), 'Só Mais Uma precisa de pelo menos 3 pessoas.'); assert.equal(j.m.few(j.r, 3), '');
});

test('o monte sai embaralhado', () => {
  const montes = Array.from({ length: 10 }, () => sozinho('maisuma', 3).r.r.monte.join());
  assert.ok(new Set(montes).size > 5); assert.ok(new Set(Array.from({ length: 20 }, () => sozinho('maisuma', 3).r.r.mao.a[0])).size > 1);
});

test('10 s para escolher, 2,6 s de virada, e 3,8 s na virada que encerra', () => {
  const j = mesa({ a: [4], b: [5], c: [6] }, [1, 1]); assert.equal(j.ve('a').tempo, 10);
  decide(j, { a: 'puxa', b: 'para', c: 'para' }); assert.equal(j.ve('a').tempo, 2.6);
  const k = mesa({ a: [4], b: [5], c: [6] }, [4]); decide(k, { a: 'puxa', b: 'para', c: 'para' }); assert.equal(k.ve('a').tempo, 3.8);
});

test('os pontos vão para o placar, e o tempo de resposta conta uma vez por escolha', () => {
  const l = [], m = monta([require('../jogos/maisuma')], ajuda({ clock: (r, p) => l.push(p.id) })), ids = ['a', 'b', 'c'], players = ids.map((id) => ({ id, score: 2 })), r = { kind: 'maisuma', cfg: {}, players };
  m.start.maisuma(r, players, ids); for (const v of ['nada', 'para', 'puxa']) m.acts.mais_quer(r, players[0], { v, n: 1 });
  assert.deepEqual(l, ['a']); m.force(r);
  assert.equal(r.phase, 'mais_fim'); for (const p of players) { assert.ok(r.r.delta[p.id] > 0); assert.equal(p.score, 2 + r.r.delta[p.id]); }
});

test('quem fez sete sai durante a virada: a rodada acaba do mesmo jeito', () => {
  const j = mesa({ a: [1, 2, 3, 4, 5, 6], b: [8], c: [9], d: [7] }, [7, 10, 3, 2]);
  decide(j, { a: 'puxa', b: 'puxa', c: 'puxa', d: 'puxa' }); assert.equal(j.ve('b').acaba, true);
  assert.ok(j.m.leave(j.r, 'a')); assert.equal(j.ve('b').acaba, true);
  j.passa(); assert.equal(j.r.phase, 'mais_fim'); assert.deepEqual(j.r.r.delta, { b: 18, c: 12, d: 9 });
});

/* ---------- quem chega no meio ---------- */
const chega = (j, id) => { j.r.players.push({ id, name: id, score: 0, away: 0 }); return j.m.entra(j.r, id); };

test('chegou na escolha: ganha um número e já decide, sem a rodada recomeçar', () => {
  const j = mesa({ a: [4], b: [5], c: [6] }); quer(j, 'a', 'puxa'); assert.ok(chega(j, 'z'));
  assert.equal(j.r.phase, 'mais_escolhe'); assert.equal(j.ve('a').eu, 'puxa'); assert.ok(Number.isInteger(j.ve('a').maos.z[0])); assert.equal(j.ve('z').est.z, 'joga');
  decide(j, { b: 'para', c: 'para' }); assert.equal(j.r.phase, 'mais_escolhe'); quer(j, 'z', 'para'); assert.equal(j.r.phase, 'mais_vira');
});

test('chegou na virada: aparece com a carta e joga a próxima; se a rodada já acabou, só guarda a carta', () => {
  const j = mesa({ a: [4], b: [5], c: [6] }, [1]); decide(j, { a: 'puxa', b: 'para', c: 'para' }); chega(j, 'z');
  assert.equal(j.ve('a').maos.z.length, 1); assert.ok(!('z' in j.ve('a').veio)); j.passa(); assert.equal(j.r.phase, 'mais_escolhe'); assert.ok(!j.m.done(j.r, 'z'));
  const k = mesa({ a: [4], b: [5], c: [6] }, [4]); decide(k, { a: 'puxa', b: 'para', c: 'para' }); chega(k, 'z');
  assert.equal(k.ve('a').acaba, true); assert.equal(k.ve('a').est.z, 'parou'); k.passa(); assert.equal(k.r.phase, 'mais_fim'); assert.equal(k.r.r.delta.z, k.r.r.mao.z[0]); assert.ok(!chega(k, 'y'));
});

test('gente entrando e saindo a rodada toda: o monte não acaba', () => {
  for (let g = 0; g < 150; g++) {
    const j = sozinho('maisuma', 3 + g % 4); let k = 0, n = 0;
    while (j.r.phase !== 'mais_fim' && k++ < 80) {
      if (n < 30) { assert.ok(chega(j, 'n' + n++)); if (n > 3) { j.m.leave(j.r, j.r.r.ids[0]); j.m.auto(j.r); if (j.r.phase === 'mais_fim') break; } }
      if (j.r.phase === 'mais_escolhe') for (const i of [...j.r.r.ids]) quer(j, i, 'puxa'); else if (j.r.phase === 'mais_vira') j.passa();
      assert.ok(Object.values(j.r.r.mao).flat().every(Boolean));
    }
  }
});

test('pelo servidor: "Pôr na mesa" não recomeça a rodada', async () => {
  const m = await abre(), a = await m.entra('Ana'), b = await m.entra('Beto', a.code), c = await m.entra('Caio', a.code);
  a.manda({ t: 'kind', kind: 'maisuma' }); await a.espera((x) => x.st.kind === 'maisuma' && x.st.players.length === 3); a.manda({ t: 'start' });
  await a.espera((x) => x.st.phase === 'mais_escolhe'); const { maos } = a.st, d = await m.entra('Duda', a.code);
  await a.espera((x) => x.st.entra?.ids.includes(d.st.me)); assert.equal(a.st.entra.modo, 'vivo'); a.manda({ t: 'poe', id: d.st.me, modo: 'vivo' });
  await d.espera((x) => !x.st.fora && x.st.maos[x.st.me]); assert.equal(d.st.vez, 1); assert.deepEqual({ ...d.st.maos, [d.st.me]: undefined }, { ...maos, [d.st.me]: undefined });
  for (const x of [a, b, c, d]) await x.sai();
});
