'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { sozinho, ajuda } = require('./jogo');
const { monta } = require('../jogos/base');
const { abre } = require('./mesa');
const { NIVEIS, COPIAS, MESA, AJUDAS, EXPLODE } = require('../jogos/fio');

// uma mesa arrumada: os números que não aparecem contam como já cortados, na mão da última pessoa. 3.5 é vermelho
function mesa(maos, vez = 'a', fioNivel = 4) {
  const j = sozinho('fio', Object.keys(maos).length, { fioNivel }), x = j.r.r, l = Object.values(maos).flat();
  j.passa();
  for (const i in maos) x.fios[i] = maos[i].map((v) => ({ v, c: false, m: false }));
  for (let v = 1; v <= x.ate; v++) for (let k = l.filter((n) => n === v).length; k < COPIAS; k++) x.fios[j.ids.at(-1)].push({ v, c: true, m: false });
  Object.assign(x, { ordem: [...j.ids], vez });
  return j;
}
const aponta = (j, de, meu, id, at, n = j.r.r.n) => j.faz(de, 'fio_aponta', { n, meu, id, at });
const suspense = (j) => { assert.ok(!j.r.r.lance.res); j.vence(); };
const segue = (j) => { do j.vence(); while (j.r.phase === 'fio_corta'); };

test('cada nível reparte quatro fios de cada número e os vermelhos dele, com mãos do mesmo tamanho', () => {
  for (let nv = 1; nv <= 6; nv++) for (const n of [3, 4, 5, 6]) {
    const { r: { r: x } } = sozinho('fio', n, { fioNivel: nv }), l = Object.values(x.fios), t = l.flat(), [ate, verm] = NIVEIS[nv];
    for (let v = 1; v <= ate; v++) assert.equal(t.filter((o) => o.v === v).length, COPIAS);
    assert.equal(t.length, ate * COPIAS + verm);
    assert.equal(new Set(t.filter((o) => o.v % 1).map((o) => o.v)).size, verm);
    assert.ok(Math.max(...l.map((m) => m.length)) - Math.min(...l.map((m) => m.length)) <= 1);
    for (const m of l) assert.deepEqual(m.map((o) => o.v), m.map((o) => o.v).sort((a, b) => a - b));
  }
});

test('ninguém recebe o número de um fio fechado de outra pessoa', () => {
  const j = sozinho('fio', 4, { fioNivel: 6 }), x = j.r.r;
  for (const fase of ['fio_ve', 'fio_vez', 'fio_corta']) {
    assert.equal(j.r.phase, fase);
    const vs = [...j.ids, 'fora'].map((i) => [i, j.ve(i)]);
    for (const [i, v] of vs) {
      for (const id of j.ids) x.fios[id].forEach((o, k) => { const mostra = o.c || o.m; assert.deepEqual(v.fios[id][k], mostra ? [o.v, o.c ? 2 : 1] : 0); });
      assert.deepEqual(v.fios, vs[0][1].fios, 'a mesa é a mesma para todos');
      assert.equal(!!v.meus, i !== 'fora');
      const { fios, meus, ...resto } = v;
      assert.ok(!/"v":\d+\.5|"c":(true|false)/.test(JSON.stringify(resto)), 'nenhum fio do servidor escapa por outro campo');
    }
    if (fase === 'fio_ve') j.passa();
    else if (fase === 'fio_vez') {
      const de = x.vez, id = j.ids.find((i) => i !== de), meu = x.fios[de].find((o, k, l) => o.v % 1 === 0 && l.filter((q) => q.v === o.v).length < COPIAS).v;
      assert.equal(aponta(j, de, meu, id, x.fios[id].findIndex((o) => !o.m)), undefined);
      assert.equal(j.ve(id).lance.res, undefined, 'no suspense, nem o resultado sai daqui');
    }
  }
});

test('a dica do começo: um fio azul à escolha, e quem demora mostra um qualquer', () => {
  const j = sozinho('fio', 3, { fioNivel: 2 }), x = j.r.r;
  x.fios.a = [1.5, 2, 2, 3, 4, 5, 6, 7].map((v) => ({ v, c: false, m: false }));
  assert.match(j.faz('a', 'fio_vi', { at: 0 }), /vermelho/);
  j.faz('a', 'fio_vi', { at: 99 }); assert.ok(!j.ve('a').dei);
  const { v } = x.fios.a[2]; j.faz('a', 'fio_vi', { at: 2 }); j.faz('a', 'fio_vi', { at: 7 });
  assert.equal(x.fios.a.find((o) => o.m).v, v); assert.equal(x.fios.a.filter((o) => o.m).length, 1);
  assert.ok(j.m.done(j.r, 'a')); assert.equal(j.r.phase, 'fio_ve');
  j.vence();
  assert.equal(j.r.phase, 'fio_vez');
  for (const i of j.ids) { const l = x.fios[i].filter((o) => o.m); assert.equal(l.length, 1); assert.ok(Number.isInteger(l[0].v)); }
});

test('acertar corta os dois; errar anda o detonador e mostra o fio', () => {
  const j = mesa({ a: [1, 2, 2, 5], b: [1, 2, 5], c: [2, 5, 5, 1, 1] }), x = j.r.r;
  aponta(j, 'a', 2, 'b', 1); suspense(j);
  assert.equal(x.lance.res, 'cortou'); assert.deepEqual(j.ve('c').fios.b, [0, [2, 2], 0]); assert.equal(j.ve('c').fios.a.filter(Boolean).length, 1);
  assert.equal(x.erros, 0); segue(j); assert.equal(x.vez, 'b');
  aponta(j, 'b', 1, 'a', 3); suspense(j);
  assert.equal(x.lance.res, 'errou'); assert.equal(x.erros, 1); assert.deepEqual(j.ve('c').fios.a[3], [5, 1]);
  assert.ok(x.fios.b.every((o) => o.v === 2 || !o.c)); assert.deepEqual(j.ve('a').disse.b, [1], 'a mesa lembra que b falou 1');
  segue(j); assert.equal(x.vez, 'c');
  aponta(j, 'c', 5, 'a', 3); // este já está à vista: sem suspense
  assert.equal(x.lance.res, 'cortou'); assert.ok(x.fios.a[3].c);
});

test('de dois iguais na mão, sai o que a mesa ainda não via', () => {
  const j = mesa({ a: [2, 2], b: [2, 2], c: [] }), x = j.r.r;
  x.fios.a[0].m = true; aponta(j, 'a', 2, 'b', 0); suspense(j);
  assert.deepEqual(x.fios.a.map((o) => o.c), [false, true]);
});

test('apontar vermelho explode na hora', () => {
  const j = mesa({ a: [1, 1], b: [1, 1.5], c: [1] }), x = j.r.r;
  aponta(j, 'a', 1, 'b', 1); suspense(j);
  assert.equal(x.lance.res, 'vermelho'); assert.ok(x.lance.bum); assert.equal(x.erros, 0);
  j.vence(); assert.equal(j.r.phase, 'fio_fim'); assert.equal(x.venceu, false);
  assert.deepEqual(x.delta, { a: 0, b: 0, c: 0 });
  assert.deepEqual(j.ve('c').fios.b, [[1, 1], [0, 1]], 'no fim, a mesa vê tudo');
});

test('nos níveis 2 e 3 o vermelho gasta dois erros e fica à vista; só explode se o detonador não aguentar', () => {
  assert.equal(EXPLODE, 4);
  for (const nv of [2, 3]) {
    const j = mesa({ a: [1, 1, 2], b: [1, 1.5, 2], c: [1, 2, 2, 2.5] }, 'a', nv), x = j.r.r; assert.equal(j.ve('a').explode, false);
    aponta(j, 'a', 1, 'b', 1); suspense(j);
    assert.equal(x.lance.res, 'vermelho'); assert.ok(!x.lance.bum); assert.equal(x.erros, 2); assert.deepEqual(j.ve('c').fios.b[1], [0, 1]);
    segue(j); assert.equal(x.vez, 'b'); aponta(j, 'b', 1, 'c', 3); suspense(j); assert.ok(x.lance.bum); segue(j); assert.equal(x.venceu, false);
  }
});

test('o detonador: um por pessoa no nível 1, três nos níveis 2 e 3, e depois o número de pessoas menos 1', () => {
  for (const n of [3, 4, 5, 6]) assert.deepEqual([1, 2, 3, 4, 5, 6].map((fioNivel) => sozinho('fio', n, { fioNivel }).r.r.aguenta), [n, 3, 3, n - 1, n - 1, n - 1]);
  const j = mesa({ a: [1, 3, 3, 3], b: [1, 2, 2, 2], c: [1, 1, 2, 3] }), x = j.r.r;
  aponta(j, 'a', 1, 'b', 1); segue(j); aponta(j, 'b', 1, 'a', 1); segue(j); assert.equal(j.r.phase, 'fio_vez');
  aponta(j, 'c', 1, 'a', 2); suspense(j); assert.ok(x.lance.bum); segue(j); assert.equal(j.r.phase, 'fio_fim');
});

test('corta sozinho só se tiver todos os que faltam', () => {
  const j = mesa({ a: [1, 1, 2, 2], b: [1, 1, 2], c: [2] }), x = j.r.r;
  assert.match(j.faz('a', 'fio_ultimos', { n: x.n, meu: 1 }), /outra pessoa/);
  j.faz('a', 'fio_ultimos', { n: x.n, meu: 7 }); assert.equal(j.r.phase, 'fio_vez');
  for (const o of x.fios.b) if (o.v === 1) o.c = true;
  assert.match(aponta(j, 'a', 1, 'c', 0), /sozinho/);
  j.faz('a', 'fio_ultimos', { n: x.n, meu: 1 });
  assert.equal(x.lance.qt, 2); assert.ok(x.fios.a.slice(0, 2).every((o) => o.c));
});

test('só com vermelho, ou sem fio, a vez passa', () => {
  const j = mesa({ a: [1, 2], b: [1.5], c: [], d: [1, 2, 1, 1, 2, 2] }), x = j.r.r;
  aponta(j, 'a', 1, 'd', 0); segue(j);
  assert.equal(x.vez, 'd');
  aponta(j, 'd', 2, 'a', 1); segue(j);
  assert.equal(x.vez, 'd', 'só d ainda tem o que cortar'); assert.ok(j.m.done(j.r, 'b'));
});

test('toque atrasado, fora da vez ou em fio que não existe não vale', () => {
  const j = mesa({ a: [1, 2], b: [1, 2], c: [1, 1, 2, 2] }), x = j.r.r;
  aponta(j, 'a', 1, 'b', 0, x.n - 1); aponta(j, 'b', 1, 'a', 0); aponta(j, 'a', 1, 'a', 0); aponta(j, 'a', 7, 'b', 0); aponta(j, 'a', 1, 'b', 9); aponta(j, 'a', 1, 'constructor', 0); aponta(j, 'a', 1, 'b', 'x');
  assert.equal(j.r.phase, 'fio_vez');
  x.fios.b[1].m = true; assert.match(aponta(j, 'a', 1, 'b', 1), /é um 2/); assert.equal(x.erros, 0);
});

test('a mira aparece ao vivo para a mesa, sem o número que a pessoa pensa em usar', () => {
  const j = mesa({ a: [1, 2], b: [1, 2], c: [1, 1, 2, 2] }), x = j.r.r;
  j.faz('a', 'fio_mira', { n: x.n, id: 'b', at: 1, meu: 2 });
  assert.deepEqual(j.ve('c').mira, { id: 'b', at: 1 });
  j.faz('b', 'fio_mira', { n: x.n, id: 'c', at: 0 }); assert.deepEqual(x.mira, { id: 'b', at: 1 });
  j.faz('a', 'fio_mira', { n: x.n }); assert.equal(x.mira, null);
});

test('mostrar um fio gasta a vez e uma ajuda, sem mexer no detonador', () => {
  const j = mesa({ a: [1, 1.5, 2], b: [1, 2], c: [1, 1, 2, 2] }), x = j.r.r;
  assert.match(j.faz('a', 'fio_ajuda', { n: x.n, at: 1 }), /vermelho/);
  j.faz('a', 'fio_ajuda', { n: x.n, at: 2 });
  assert.equal(x.lance.res, 'ajuda'); assert.equal(x.ajudas.a, AJUDAS - 1); assert.equal(x.erros, 0); assert.deepEqual(j.ve('b').fios.a[2], [2, 1]);
  segue(j); assert.equal(x.vez, 'b');
  x.vez = 'a'; x.ajudas.a = 0; j.faz('a', 'fio_ajuda', { n: x.n, at: 0 }); assert.equal(j.r.phase, 'fio_vez');
});

test('acabou o tempo: o detonador anda; com o celular apagado, só se a mesa inteira parar', () => {
  const j = mesa({ a: [1, 2], b: [1, 2], c: [1, 1, 2, 2] }), x = j.r.r;
  j.vence(); assert.equal(x.lance.res, 'tempo'); assert.equal(x.erros, 1); segue(j); assert.equal(x.vez, 'b');
  for (const p of j.r.players) p.away = 1;
  for (const i of ['b', 'c']) { assert.equal(x.vez, i); j.vence(); assert.equal(x.lance.res, 'passou'); assert.equal(x.erros, 1); segue(j); }
  let k = 0; while (j.r.phase !== 'fio_fim') { j.vence(); assert.ok(++k < 40, 'ninguém ligado, e a partida não acaba'); }
  assert.equal(x.venceu, false);
});

test('com 7 pessoas, avisa que vai até 6', () => {
  const j = sozinho('fio', 3);
  assert.equal(j.m.few(j.r, 7), 'Corte o Fio vai até 6 pessoas.'); assert.equal(j.m.few(j.r, 6), ''); assert.equal(j.m.few(j.r, 2), 'Corte o Fio precisa de pelo menos 3 pessoas.'); assert.equal(j.m.TUT.fio, 5);
});

// joga olhando tudo: se tem o par em algum lugar, corta
function vidente(j) {
  const x = j.r.r, i = x.vez, v = x.fios[i].find((o) => !o.c && o.v % 1 === 0).v;
  for (const id in x.fios) if (id !== i) { const at = x.fios[id].findIndex((o) => !o.c && o.v === v); if (at >= 0) { if (x.fios[i].filter((o) => !o.c && o.v === v).length === COPIAS - Object.values(x.fios).flat().filter((o) => o.c && o.v === v).length) break; return aponta(j, i, v, id, at); } }
  return j.faz(i, 'fio_ultimos', { n: x.n, meu: v });
}
test('dá para ganhar: 300 partidas de quem joga olhando tudo, nível 6, todas vencidas', () => {
  for (let k = 0; k < 300; k++) {
    const j = sozinho('fio', 3 + k % 4, { fioNivel: 6 }); let voltas = 0;
    j.passa();
    while (j.r.phase !== 'fio_fim') { assert.ok(++voltas < 200); if (j.r.phase === 'fio_vez') assert.equal(vidente(j), undefined); else j.vence(); }
    assert.ok(j.r.r.venceu); assert.equal(j.r.r.erros, 0);
  }
});

test('vitória dá 3 a cada um e leva ao próximo nível; derrota não dá nada e fica no mesmo', () => {
  const j = mesa({ a: [1, 1], b: [1, 1], c: [] }, 'a', 2), x = j.r.r;
  aponta(j, 'a', 1, 'b', 0); segue(j); assert.equal(x.vez, 'b'); aponta(j, 'b', 1, 'a', x.fios.a.findIndex((o) => !o.c)); segue(j);
  assert.equal(j.r.phase, 'fio_fim'); assert.deepEqual(x.delta, { a: 3, b: 3, c: 3 }); assert.deepEqual(j.r.players.map((p) => p.score), [3, 3, 3]);
  assert.equal(j.ve('a').nivel, 2); assert.equal(j.ve('a').prox, 3); assert.deepEqual(j.m.PAYS.fio(x), []);
  j.m.start.fio(j.r, j.r.players, j.ids); assert.equal(j.r.r.nivel, 3);
  const k = mesa({ a: [1, 1], b: [1, 1.5], c: [1] }); aponta(k, 'a', 1, 'b', 1); segue(k);
  assert.equal(k.ve('a').prox, 4); assert.deepEqual(k.ve('a').boom, { id: 'b', at: 1 }); assert.deepEqual(k.m.PAYS.fio(k.r.r), ['a', 'b', 'c'], 'a prenda sai no sorteio entre todos');
  const u = sozinho('fio', 3, { fioNivel: 6 }); u.passa(); while (u.r.phase !== 'fio_fim') if (u.r.phase === 'fio_vez') vidente(u); else u.vence();
  assert.equal(u.ve('a').prox, 6);
});

test('o nível fica entre 1 e 6', () => {
  for (const [c, n] of [[{}, 1], [{ fioNivel: 4 }, 4], [{ fioNivel: 99 }, 6], [{ fioNivel: 'x' }, 1]]) assert.equal(sozinho('fio', 3, c).r.cfg.fioNivel, n);
});

test('saiu quem estava na vez: os fios dele ficam abertos à mesa e a vez segue', () => {
  const j = mesa({ a: [1, 3.5], b: [1, 2], c: [1, 2], d: [1, 2, 2] }), x = j.r.r;
  assert.ok(j.m.leave(j.r, 'a'));
  assert.equal(j.r.phase, 'fio_vez'); assert.equal(x.vez, 'b'); assert.deepEqual(j.ve('b').fios[MESA], [[1, 1], [0, 1]]); assert.ok(!x.fios.a); assert.deepEqual(j.ve('b').foi, { a: 'A' }, 'o nome de quem saiu fica para as frases');
  assert.match(aponta(j, 'b', 1, MESA, 1), /vermelho/);
  aponta(j, 'b', 1, MESA, 0); assert.equal(x.lance.res, 'cortou'); segue(j); assert.equal(x.vez, 'c');
});

test('saiu quem estava sendo apontado: quem apontava escolhe de novo', () => {
  const j = mesa({ a: [1, 2], b: [1, 2], c: [1, 2], d: [1, 2], e: [] }), x = j.r.r, n = x.n;
  j.faz('a', 'fio_mira', { n, id: 'b', at: 0 }); assert.ok(j.m.leave(j.r, 'b')); assert.equal(x.mira, null); assert.equal(x.vez, 'a');
  aponta(j, 'a', 1, 'c', 0); assert.ok(j.m.leave(j.r, 'c'));
  assert.equal(j.r.phase, 'fio_vez'); assert.equal(x.vez, 'a'); assert.ok(x.n > n); assert.equal(x.erros, 0);
});

test('saiu quem cortava, no suspense ou depois dele: a partida segue', () => {
  for (const depois of [false, true]) {
    const j = mesa({ a: [1, 2], b: [1, 2], c: [1, 2], d: [1, 2] }), x = j.r.r;
    aponta(j, 'a', 1, 'b', 0); if (depois) j.vence();
    assert.ok(j.m.leave(j.r, 'a')); if (depois) segue(j);
    assert.equal(j.r.phase, 'fio_vez'); assert.equal(x.vez, 'b'); assert.equal(x.fios.b[0].c, depois);
  }
});

test('o número que só sobrou entre os fios abertos sai sozinho, e pode até vencer a partida', () => {
  const j = mesa({ a: [1, 1, 2, 2], b: [1, 1, 2, 2], c: [3.5], d: [], e: [] }), x = j.r.r;
  assert.ok(j.m.leave(j.r, 'a')); assert.equal(x.vez, 'b'); assert.ok(j.m.leave(j.r, 'b'));
  assert.equal(x.venceu, true); assert.equal(j.r.phase, 'fio_fim');
});

test('saindo gente em qualquer fase, sempre dá para terminar', () => {
  for (let k = 0; k < 300; k++) {
    const j = sozinho('fio', 4 + k % 3, { fioNivel: 1 + k % 6 }), x = j.r.r, quando = new Set([k % 7, 9 + k % 11]); let voltas = 0;
    while (j.r.phase !== 'fio_fim') {
      assert.ok(++voltas < 400);
      if (quando.has(voltas) && x.ids.length > 3) { assert.ok(j.m.leave(j.r, x.ids[k % x.ids.length])); j.m.auto(j.r); continue; }
      if (j.r.phase === 'fio_vez') assert.equal(vidente(j), undefined); else j.vence();
    }
    assert.ok(x.venceu);
  }
});

test('abaixo de 3 a rodada não continua, e quem chega no meio espera a próxima', () => {
  const j = sozinho('fio', 3); assert.ok(!j.m.vivo(j.r)); assert.equal(j.m.leave(j.r, 'a'), false);
});

test('os robôs terminam a partida sem ver o que não podem', () => {
  for (let k = 0; k < 40; k++) {
    const j = sozinho('fio', 3 + k % 4, { fioNivel: 1 + k % 6 }); let voltas = 0;
    while (j.r.phase !== 'fio_fim') {
      assert.ok(++voltas < 500);
      const antes = `${j.r.phase}${j.r.r.n}`;
      for (const p of j.r.players) { j.m.bot(j.r, p, j.m.acts); if (`${j.r.phase}${j.r.r.n}` !== antes) break; }
      if (j.r.phase === 'fio_vez') assert.notEqual(`${j.r.phase}${j.r.r.n}`, antes, 'o robô da vez ficou parado'); else if (j.r.phase === 'fio_corta') j.vence();
    }
  }
});

test('pelo relógio de verdade: o suspense vira resultado, e o resultado vira a próxima vez', () => {
  const fila = [], f = ajuda({ later: (r, ms, fn) => fila.push([ms, fn]) }), m = monta([require('../jogos/fio')], f);
  const ids = ['a', 'b', 'c'], players = ids.map((id) => ({ id, name: id, score: 0, away: 0 })), r = { kind: 'fio', round: 1, players, cfg: { packs: ['geral'], fioNivel: 1 } };
  const anda = () => { const [ms, fn] = fila.at(-1); fila.length = 0; fn(); return ms; };
  m.start.fio(r, players, ids); assert.ok(anda() > 59000); assert.equal(r.phase, 'fio_vez'); assert.ok(m.view(r, players[0]).ms > 0);
  const x = r.r, de = x.vez, id = ids.find((i) => i !== de), meu = x.fios[de].find((o) => !o.m).v;
  m.acts.fio_aponta(r, players.find((p) => p.id === de), { n: 1, meu, id, at: x.fios[id].findIndex((o) => !o.m) });
  if (r.phase === 'fio_corta') { const ms = anda(); assert.ok(x.lance.res, `suspense de ${ms}`); anda(); assert.ok(['fio_vez', 'fio_fim'].includes(r.phase)); }
});

test('pelo servidor: três celulares dão a dica, o primeiro joga e ninguém vê o que é dos outros', async (t) => {
  const m = await abre(), l = []; t.after(async () => { for (const c of l) await c.sai(); });
  l.push(await m.entra('Ana')); l.push(await m.entra('Beto', l[0].code)); l.push(await m.entra('Caio', l[0].code));
  const [a] = l;
  a.manda({ t: 'kind', kind: 'fio' }); await a.espera((x) => x.st.kind === 'fio' && x.st.players.length === 3);
  a.manda({ t: 'cfg', cfg: { fioNivel: 2 } }); await a.espera((x) => x.st.cfg.fioNivel === 2); a.manda({ t: 'start' });
  for (const c of l) { await c.espera((x) => x.st.phase === 'fio_ve'); assert.equal(c.st.meus.length, 11); assert.ok(Object.values(c.st.fios).flat().every((o) => o === 0)); }
  for (const c of l) c.manda({ t: 'fio_vi', at: c.st.meus.findIndex(([n]) => n) });
  await a.espera((x) => x.st.phase === 'fio_vez');
  const vez = l.find((c) => c.st.me === a.st.daVez); await vez.espera((x) => x.st.phase === 'fio_vez');
  vez.manda({ t: 'fio_ajuda', n: 1, at: vez.st.meus.findIndex(([n, e]) => n && !e) });
  await a.espera((x) => x.st.phase === 'fio_corta' && x.st.lance.res === 'ajuda');
  await a.espera((x) => x.st.phase === 'fio_vez' && x.st.n === 2, 6000);
});

/* ---------- o que já passou com o código quebrado ---------- */
// chave nova na visão precisa entrar aqui de propósito: é assim que um segredo vaza sem ninguém notar
test('cada fase manda só as chaves de sempre, e o suspense não adianta o resultado', () => {
  const base = ['aguenta', 'ate', 'delta', 'erros', 'explode', 'fios', 'foi', 'nivel', 'verm'], chaves = (o) => Object.keys(o).filter((k) => !['ms', 'tempo'].includes(k)).sort();
  const jogo = [...base, 'ajudas', 'daVez', 'disse', 'lance', 'meus', 'mira', 'n', 'ordem'].sort();
  assert.deepEqual(chaves(sozinho('fio', 3).ve('a')), [...base, 'dei', 'meus'].sort());
  for (const at of [0, 1, 2]) { // certo, vermelho e errado: no suspense, tudo igual
    const j = mesa({ a: [1, 1, 2], b: [1, 1.5, 2], c: [1, 2, 2] });
    assert.deepEqual(chaves(j.ve('c')), jogo); assert.equal(j.ve('b').ajudas, AJUDAS);
    aponta(j, 'a', 1, 'b', at);
    for (const i of ['a', 'b', 'c']) { assert.deepEqual(chaves(j.ve(i)), jogo); assert.deepEqual(j.ve(i).lance, { de: 'a', v: 1, alvo: 'b', at }); }
    assert.equal(j.ve('c').fios.b[at], 0);
  }
  const j = mesa({ a: [1, 1], b: [1, 1.5], c: [1] }); aponta(j, 'a', 1, 'b', 1); segue(j);
  assert.deepEqual(chaves(j.ve('a')), [...base, 'boom', 'prox', 'venceu'].sort());
});

test('ajuda, corte sozinho e mira: atrasados ou fora da vez não valem', () => {
  const j = mesa({ a: [1, 1, 2], b: [3, 3, 2], c: [2, 2] }), x = j.r.r, n = x.n;
  for (const [i, k] of [['a', n - 1], ['a', undefined], ['b', n]]) {
    j.faz(i, 'fio_ajuda', { n: k, at: 0 }); j.faz(i, 'fio_ultimos', { n: k, meu: i === 'a' ? 1 : 3 }); j.faz(i, 'fio_mira', { n: k, id: 'c', at: 0 });
    assert.equal(j.r.phase, 'fio_vez'); assert.equal(x.mira, null); assert.equal(x.ajudas[i], AJUDAS);
  }
  j.faz('a', 'fio_ultimos', { n, meu: 1 }); assert.equal(x.lance.res, 'cortou');
});

test('fio cortado, vermelho usado como número e fio já visto não valem', () => {
  const j = mesa({ a: [1, 1.5, 2], b: [1, 2, 1], c: [2, 2, 1] }), x = j.r.r, n = x.n;
  x.fios.b[0].c = true; aponta(j, 'a', 1, 'b', 0); j.faz('a', 'fio_mira', { n, id: 'b', at: 0 }); assert.equal(x.mira, null);
  aponta(j, 'a', 1.5, 'b', 1); j.faz('a', 'fio_ultimos', { n, meu: 1.5 });
  x.fios.a[0].m = true; j.faz('a', 'fio_ajuda', { n, at: 0 }); x.fios.a[2].c = true; j.faz('a', 'fio_ajuda', { n, at: 2 });
  assert.equal(j.r.phase, 'fio_vez'); assert.equal(x.ajudas.a, AJUDAS); assert.equal(x.n, n);
});

test('a mira some quando a vez muda, e cada vez tem o próprio número', () => {
  const j = mesa({ a: [1, 2], b: [1, 2], c: [1, 1, 2, 2] }), x = j.r.r, n = x.n;
  j.faz('a', 'fio_mira', { n, id: 'b', at: 1 }); assert.ok(x.mira); j.vence(); assert.equal(x.mira, null, 'e já no aviso do tempo'); segue(j);
  assert.equal(x.mira, null); assert.equal(x.n, n + 1);
});

test('sobras: cortado o último par da mão, o resto do número nos fios abertos sai junto, sem esperar a vez', () => {
  const j = mesa({ a: [1, 2, 2], b: [1, 1, 1, 3], c: [2, 3, 3], d: [2, 3] }), x = j.r.r;
  j.m.leave(j.r, 'b'); assert.deepEqual(j.ve('a').fios[MESA].map(([v]) => v).slice(0, 4), [1, 1, 1, 3]);
  aponta(j, 'a', 1, MESA, 0);
  assert.ok(x.fios[MESA].filter((o) => o.v === 1).every((o) => o.c)); assert.ok(!x.fios[MESA].find((o) => o.v === 3).c);
  const k = mesa({ a: [1, 2], b: [1, 1, 1], c: [2], d: [2, 2] }); k.r.r.fios.a[0].c = true;
  k.m.leave(k.r, 'b'); assert.ok(k.r.r.fios[MESA].every((o) => o.c), 'também na hora em que a pessoa sai');
});

test('os fios de quem saiu ficam em ordem, mesmo com duas pessoas saindo', () => {
  const j = mesa({ a: [1, 5, 9], b: [2, 3.5, 7], c: [1, 2, 5], d: [7, 9], e: [1] }), x = j.r.r;
  j.m.leave(j.r, 'b'); j.m.leave(j.r, 'a');
  const l = x.fios[MESA].map((o) => o.v); assert.deepEqual(l, [1, 2, 3.5, 5, 7, 9]);
});

test('o que alguém disse errando some quando um fio desse número sai da mão dela', () => {
  const j = mesa({ a: [1, 1, 2], b: [1, 2, 3], c: [1, 2, 2, 3] }), x = j.r.r;
  aponta(j, 'a', 1, 'b', 1); segue(j); assert.deepEqual(x.disse.a, [1]);
  aponta(j, 'b', 1, 'a', 0); suspense(j); assert.deepEqual(x.disse.a, []);
});

test('uma jogada de verdade zera a conta da mesa parada', () => {
  for (const joga of [(j) => j.faz('b', 'fio_ajuda', { n: j.r.r.n, at: 0 }), (j) => { aponta(j, 'b', 1, 'a', 0); j.vence(); }]) {
    const j = mesa({ a: [1, 2], b: [1, 2], c: [1, 1, 2, 2] }), x = j.r.r;
    for (const p of j.r.players) p.away = 1;
    j.vence(); assert.equal(x.parados, 1); segue(j); joga(j); assert.equal(x.parados, 0);
  }
});

test('quem só recebeu vermelho não segura a dica do começo', () => {
  const j = sozinho('fio', 3, { fioNivel: 4 }); j.r.r.fios.a = [{ v: 1.5, c: false, m: false }];
  assert.ok(j.m.done(j.r, 'a')); assert.ok(!j.m.done(j.r, 'b'));
  for (const i of ['b', 'c']) j.faz(i, 'fio_vi', { at: j.r.r.fios[i].findIndex((o) => o.v % 1 === 0) });
  assert.equal(j.r.phase, 'fio_vez'); assert.ok(j.r.r.fios.a.every((o) => !o.m));
});

test('duas ajudas para cada um, e um minuto por vez', () => {
  const j = sozinho('fio', 3); assert.equal(AJUDAS, 2); assert.deepEqual(j.r.r.ajudas, { a: 2, b: 2, c: 2 });
  assert.equal(j.ve('a').tempo, 60); j.passa(); assert.equal(j.ve('a').tempo, 60);
});

test('entre fios iguais, qual sai é sorteio: a posição não conta onde estão os outros', () => {
  const vistos = { corte: new Set(), ajuda: new Set(), dica: new Set() };
  for (let k = 0; k < 80; k++) {
    const j = mesa({ a: [2, 2, 2], b: [2], c: [1] }), x = j.r.r;
    aponta(j, 'a', 2, 'b', 0); j.vence(); vistos.corte.add(x.lance.meu);
    const q = mesa({ a: [2, 2, 2], b: [2], c: [1] }); q.faz('a', 'fio_ajuda', { n: q.r.r.n, at: 0 }); vistos.ajuda.add(q.r.r.lance.at); assert.ok(q.r.r.fios.a[q.r.r.lance.at].m);
    const d = sozinho('fio', 3); d.r.r.fios.a = [2, 2, 2].map((v) => ({ v, c: false, m: false })); d.faz('a', 'fio_vi', { at: 0 }); vistos.dica.add(d.r.r.fios.a.findIndex((o) => o.m));
  }
  for (const k in vistos) assert.equal(vistos[k].size, 3, k);
});

test('a vez segue a ordem da mesa quando sai quem estava jogando, no meio da fila', () => {
  const j = mesa({ a: [1, 2], b: [1, 2], c: [1, 2], d: [1, 2], e: [] }, 'c'), x = j.r.r;
  j.m.leave(j.r, 'c'); assert.equal(x.vez, 'd');
});

test('a dica do começo é uma só por pessoa', () => {
  const j = sozinho('fio', 3), x = j.r.r;
  for (let at = 0; at < x.fios.a.length; at++) j.faz('a', 'fio_vi', { at });
  assert.equal(x.fios.a.filter((o) => o.m).length, 1);
});

test('quem começa é sorteado, e o vermelho pode cair entre quaisquer dois números', () => {
  const quem = new Set(), onde = new Set();
  for (let k = 0; k < 400; k++) { const { r: { r: x } } = sozinho('fio', 3, { fioNivel: 2 }); quem.add(x.ordem[0]); onde.add(Object.values(x.fios).flat().find((o) => o.v % 1).v); }
  assert.equal(quem.size, 3); assert.deepEqual([...onde].sort(), [1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5]);
});
