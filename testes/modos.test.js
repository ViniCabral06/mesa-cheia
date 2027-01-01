'use strict';
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./mesa'); // antes do servidor: deixa os dados numa pasta temporária
const { ajuda } = require('./jogo');
const { RAROS, FATOS_LOUCOS } = require('../papos');

// monta a sala de um jogo antigo (turma.js ou zoeira.js), sem servidor
function sala(arquivo, kind, n, cfg = {}) {
  const m = require(arquivo)(ajuda()), ids = [...'abcdefghijklmnopqrstuvwxyz'].slice(0, n);
  const players = ids.map((id) => ({ id, name: id.toUpperCase(), score: 0, away: 0 }));
  const r = { code: 'TEST', kind, phase: 'lobby', round: 0, game: 1, players, r: null, cfg: { rounds: 5, packs: ['geral'], ...cfg } };
  const p = (id) => players.find((q) => q.id === id);
  return {
    r, m, ids, p,
    nova() { r.round++; m.start[kind](r, players, players.map((q) => q.id)); },
    faz: (id, acao, msg = {}) => m.acts[acao](r, p(id), msg),
    ve: (id) => JSON.parse(JSON.stringify(m.view(r, p(id) || { id }))), passa: () => m.force(r),
  };
}
const cartela = (n = 4) => sala('../turma', 'dupla', n, { dupModo: 'cartela' });
// uma rodada inteira: { a: [['Pastel', 0], ['Bolo', 1], ['Pipoca', 2]], ... }
function rodada(s, l) {
  s.nova();
  for (const i in l) assert.equal(s.faz(i, 'tu_diz', { l: l[i].map(([t]) => t), c: l[i].map(([, c]) => c) }), undefined);
  if (s.r.phase === 'dup_escreve') s.passa();
  s.passa();
  assert.equal(s.r.phase, 'dup_fim');
}
const so = (i, c = [0, 1, 2]) => c.map((k) => [`coisa só de ${i} número ${k}`, k]); // ninguém mais escreve isto

/* ---------- cartela ---------- */
test('cartela: estrela, ponto simples, riscada e bônus de linha e coluna', () => {
  const s = cartela(5);
  rodada(s, { a: [['Pastel', 0], ['Bolo', 1], ['Pipoca', 2]], b: [['Pastel', 0], ['Bolo', 3], ['Suco', 6]], c: [['Bolo', 4], ['Pipoca', 5], ['Gelo', 8]], d: so('d'), e: so('e') });
  const v = s.ve('a');
  assert.deepEqual(v.carts.a.slice(0, 4), ['e', 'p', 'e', null]);
  assert.deepEqual(v.carts.b, ['e', null, null, 'p', null, null, 'r', null, null]);
  assert.deepEqual(v.delta, { a: 2 + 1 + 2 + 2, b: 2 + 1, c: 1 + 2, d: 0, e: 0 }); // "a" fechou a linha de cima sem risco
  assert.deepEqual(v.cheias, { a: [[0, 1, 2]] });
  rodada(s, { a: [['Pastel', 3], ['Bolo', 4], ['Cola', 5]], b: [['Pastel', 1], ['Bolo', 2], ['Giz', 4]], c: so('c', [0, 1, 2]), d: so('d', [3, 4, 5]), e: so('e', [3, 4, 5]) });
  assert.deepEqual(s.ve('a').delta, { a: 4, b: 4 + 2, c: 0, d: 0, e: 0 }); // "b" fechou a de cima; a linha de "a" tem um risco
  rodada(s, { a: [['Pastel', 6], ['Bolo', 7], ['Cola', 8]], b: [['Pastel', 5], ['Bolo', 7], ['Cola', 8]], c: so('c', [3, 6, 7]), d: so('d', [6, 7, 8]), e: so('e', [6, 7, 8]) });
  assert.deepEqual(s.ve('a').delta, { a: 6 + 2 + 2 + 2, b: 6 + 2, c: 0, d: 0, e: 0 }); // a: linha de baixo e duas colunas; b: a coluna da direita
  assert.equal(s.p('a').score, 7 + 4 + 12);
});

test('cartela: não dá para escrever em casa ocupada', () => {
  const s = cartela(); rodada(s, { a: so('a', [0, 4, 8]), b: so('b'), c: so('c'), d: so('d') });
  s.nova();
  const diz = (c, l = ['Um', 'Dois', 'Três']) => s.faz('a', 'tu_diz', { l, c });
  for (const c of [[0, 1, 2], [1, 1, 2], [1, 2], [1, 2, 9], [-1, 1, 2], ['1', 2, 3], undefined, 'abc']) { assert.match(diz(c), /casas vazias/, JSON.stringify(c)); assert.equal(s.ve('a').said, null); }
  assert.match(diz([1, 2, 3], ['Um', 'um', 'Dois']), /repetida/);
  assert.equal(diz([1, 2, 3]), undefined);
  assert.deepEqual(s.ve('a').casa, [1, 2, 3]);
  assert.deepEqual(s.ve('a').cart.map((c) => !!c), [true, false, false, false, true, false, false, false, true]); // só entra na cartela quando os pontos saem
});

test('cartela: juntar respostas vale para as casas, e a mesma coisa duas vezes conta uma só', () => {
  const s = cartela(); s.nova();
  s.faz('a', 'tu_diz', { l: ['Geladeira', 'Refrigerador', 'Copo'], c: [0, 1, 2] });
  s.faz('b', 'tu_diz', { l: ['Frigidaire', 'Caneca', 'Prato'], c: [0, 1, 2] });
  s.faz('c', 'tu_diz', { l: ['Caneco', 'Garfo', 'Pires'], c: [0, 1, 2] });
  s.passa();
  const k = (t) => s.r.r.g.find((g) => g.t === t).k, junta = (x, y) => s.faz('a', 'tu_junta', { a: k(x), b: k(y) });
  junta('Geladeira', 'Frigidaire'); junta('Caneca', 'Caneco');
  junta(s.r.r.g.find((g) => g.by.length === 2 && g.by.includes('a')).t, 'Refrigerador');
  s.passa();
  const v = s.ve('a');
  assert.deepEqual(v.carts.a.slice(0, 3), ['e', 'r', 'r']);
  assert.deepEqual(v.carts.b.slice(0, 3), ['e', 'e', 'r']);
  assert.deepEqual(v.carts.c.slice(0, 3), ['e', 'r', 'r']);
  assert.deepEqual(v.delta, { a: 2, b: 4, c: 2, d: 0 });
});

test('juntar um grupo que já era junção leva todas as respostas dele, nos dois sentidos', () => {
  for (const grandePrimeiro of [true, false]) {
    const s = cartela(); s.nova();
    s.faz('a', 'tu_diz', { l: ['Geladeira', 'Copo', 'Pires'], c: [0, 1, 2] }); s.faz('b', 'tu_diz', { l: ['Frigidaire', 'Garfo', 'Faca'], c: [0, 1, 2] });
    s.faz('c', 'tu_diz', { l: ['Refrigerador', 'Panela', 'Colher'], c: [0, 1, 2] }); s.faz('d', 'tu_diz', { l: ['Gelador', 'Prato', 'Bule'], c: [0, 1, 2] }); // todos escreveram: já abre a mesa
    const g = (i) => s.r.r.g.find((x) => x.by.includes(i) && !/Copo|Pires|Garfo|Faca|Panela|Colher|Prato|Bule/.test(x.t)), junta = (x, y) => s.faz('a', 'tu_junta', { a: g(x).k, b: g(y).k });
    junta('a', 'b'); junta('c', 'd'); // dois grupos de 2, cada um já uma junção
    if (grandePrimeiro) junta('a', 'c'); else junta('c', 'a');
    assert.deepEqual([...g('a').by].sort(), ['a', 'b', 'c', 'd']);
    s.passa();
    for (const i of 'abcd') assert.equal(s.ve(i).cart[0].c, 'p', i); // 4 pessoas: 1 ponto, e ninguém fica com a casa riscada
  }
});

test('cartela: desfazer o que juntou também desfaz nas casas', () => {
  const s = cartela(); s.nova();
  s.faz('a', 'tu_diz', { l: ['Geladeira', 'Mesa', 'Copo'], c: [0, 1, 2] }); s.faz('b', 'tu_diz', { l: ['Frigidaire', 'Caneca', 'Prato'], c: [0, 1, 2] });
  s.passa(); s.faz('a', 'tu_junta', { a: 'geladeira', b: 'frigidaire' }); s.faz('a', 'tu_separa'); s.passa();
  assert.deepEqual(s.ve('a').delta, { a: 0, b: 0, c: 0, d: 0 });
});

test('cartela: quem chega depois ou não escreve fica com casas vazias, que não fecham linha', () => {
  const s = cartela(); rodada(s, { a: [['Pastel', 0], ['Bolo', 1], ['Suco', 3]], b: [['Pastel', 0], ['Bolo', 1], ['Chá', 3]] });
  assert.deepEqual(s.ve('c').carts.c, Array(9).fill(null));
  assert.deepEqual(s.ve('a').cheias, {});
  s.r.players.push({ id: 'z', name: 'Zeca', score: 0, away: 0 }); s.nova();
  assert.deepEqual(s.ve('z').cart, Array(9).fill(null));
  assert.equal(s.faz('z', 'tu_diz', { l: ['Um', 'Dois', 'Três'], c: [0, 4, 8] }), undefined);
});

test('cartela: a rodada refeita não gasta casa, e partida nova começa em branco', () => {
  const s = cartela(); rodada(s, { a: so('a'), b: so('b'), c: so('c'), d: so('d') });
  s.nova(); s.faz('a', 'tu_diz', { l: ['Um', 'Dois', 'Três'], c: [3, 4, 5] });
  s.r.round--; s.nova(); // pularam o tema
  assert.equal(s.faz('a', 'tu_diz', { l: ['Um', 'Dois', 'Três'], c: [3, 4, 5] }), undefined);
  s.r.round = 0; s.nova();
  assert.deepEqual(s.ve('a').cart, Array(9).fill(null));
});

test('cartela: ninguém vê a casa dos outros antes de contar os pontos', () => {
  const s = cartela(); s.nova(); s.faz('b', 'tu_diz', { l: ['Segredo', 'Dois', 'Três'], c: [6, 7, 8] });
  for (const i of ['a', 'fora']) assert.doesNotMatch(JSON.stringify(s.ve(i)), /Segredo|"carts"/i);
  s.passa(); for (const i of ['a', 'fora']) assert.doesNotMatch(JSON.stringify(s.ve(i)), /"carts"|"by"/);
});

test('cartela: alguém sai no meio e a conta continua certa', () => {
  const s = cartela(5); s.nova();
  for (const i of 'abcd') s.faz(i, 'tu_diz', { l: ['Pastel', `Dois ${i}`, `Três ${i}`], c: [0, 1, 2] });
  for (const i of ['c', 'd']) { s.r.players = s.r.players.filter((q) => q.id !== i); if (s.r.r.ids.length > 4) assert.equal(s.m.leave(s.r, i), true); }
  s.passa(); s.passa();
  assert.equal(s.r.phase, 'dup_fim');
  assert.equal(s.ve('a').carts.a[0], 'p');
  assert.equal(s.ve('a').carts.c, undefined);
});

/* ---------- dicionário ---------- */
test('dicionário só sorteia palavra rara; fatos, só fatos', () => {
  const raras = new Set(RAROS.map((x) => x.q)), fatos = new Set(FATOS_LOUCOS.map((x) => x.q));
  for (const [cfg, certa] of [[{ mentModo: 'dicionario' }, raras], [{ mentModo: 'fatos' }, fatos], [{}, fatos]]) {
    const s = sala('../zoeira', 'mentira', 4, cfg), saiu = new Set();
    for (let k = 0; k < 80; k++) { s.nova(); assert.ok(certa.has(s.ve('a').q), s.ve('a').q); saiu.add(s.ve('a').q); }
    if (certa === raras) assert.equal(saiu.size, 80); // não repete antes de acabar
  }
});

test('dicionário: completa com definição pronta, e a fonte nunca vai para o celular', () => {
  const s = sala('../zoeira', 'mentira', 4, { mentModo: 'dicionario' }); s.nova();
  s.passa();
  const v = s.ve('a'), f = s.r.r.f;
  assert.equal(v.opts.length, 4); assert.deepEqual(v.opts.map((o) => o.t).sort(), [f.v, ...f.m].sort());
  assert.ok(v.opts.every((o) => o.v === undefined));
  s.passa(); assert.doesNotMatch(JSON.stringify([s.ve('a'), s.r]), /https?:/);
});

test('80 palavras raras: definição e três mentiras de até 40 letras, com fonte', () => {
  assert.equal(RAROS.length, 80); assert.equal(new Set(RAROS.map((x) => x.q)).size, 80);
  for (const x of RAROS) {
    assert.match(x.q, /^“[\p{L}-]+” quer dizer ___\.$/u); assert.equal(x.m.length, 3);
    const l = [x.v, ...x.m]; assert.equal(new Set(l.map((t) => t.toLowerCase())).size, 4);
    for (const t of l) { assert.ok(t && [...t].length <= 40, t); assert.doesNotMatch(t, /[#|=]|http/); assert.equal(t, t.trim()); }
    assert.equal(typeof x.adult, 'boolean');
    assert.ok(!x.v.includes(',') || x.m.some((t) => t.includes(',')), `${x.q} só a certa tem vírgula, e isso entrega a resposta`);
  }
  const linhas = require('../acervo/papos').RAROS.trim().split('\n');
  assert.ok(linhas.every((l) => / # https:\/\/\S+$/.test(l)));
  const s = sala('../zoeira', 'mentira', 4, { mentModo: 'dicionario', packs: ['criancas'] }), adultas = new Set(RAROS.filter((x) => x.adult).map((x) => x.q));
  for (let k = 0; k < 100; k++) { s.nova(); assert.ok(!adultas.has(s.ve('a').q)); }
});

/* ---------- o que já existia, e o servidor ---------- */
test('sem mexer no modo, os dois jogos continuam como antes', () => {
  const s = sala('../turma', 'dupla', 4); s.nova();
  assert.equal(s.faz('a', 'tu_diz', { l: ['Pastel', 'Bolo', 'Suco'] }), undefined);
  s.faz('b', 'tu_diz', { l: ['Pastel', 'Bolo', 'Chá'] }); s.faz('c', 'tu_diz', { l: ['Bolo', 'Giz', 'Lápis'] }); s.faz('d', 'tu_diz', { l: ['Um', 'Dois', 'Três'] });
  s.passa();
  const v = s.ve('a');
  assert.deepEqual(v.delta, { a: 4, b: 4, c: 1, d: 0 });
  for (const k of ['cart', 'carts', 'casa', 'cheias']) assert.equal(k in v, false, k);
  assert.equal(s.r.cart, undefined);
});

let mesa; const abertos = [];
const entra = async (...a) => { mesa ||= await abre(); const c = await mesa.entra(...a); abertos.push(c); return c; };
after(() => Promise.all(abertos.map((c) => c.sai())));

test('cartela tem 3 rodadas, seja qual for o ajuste, e vai até o pódio', async () => {
  const a = await entra('Ana'), l = [a]; for (const n of ['Bia', 'Caio', 'Davi']) l.push(await entra(n, a.code));
  a.manda({ t: 'kind', kind: 'dupla' }); await a.espera((c) => c.st.kind === 'dupla');
  assert.equal(a.st.cfg.dupModo, 'lista'); assert.equal(a.st.rounds, a.st.cfg.rounds); // sala que nunca viu o ajuste
  a.manda({ t: 'cfg', cfg: { rounds: 9, dupModo: 'cartela' } }); await a.espera((c) => c.st.cfg.dupModo === 'cartela' && c.st.rounds === 3);
  a.manda({ t: 'cfg', cfg: { dupModo: 'outro' } }); a.manda({ t: 'cfg', cfg: { rounds: 7 } }); await a.espera((c) => c.st.cfg.rounds === 7 && c.st.cfg.dupModo === 'cartela' && c.st.rounds === 3);
  a.manda({ t: 'start' });
  for (let n = 1; n <= 3; n++) {
    await a.espera((c) => c.st.phase === 'dup_escreve' && c.st.round === n);
    const c = [0, 1, 2].map((k) => k + (n - 1) * 3);
    for (const x of l) x.manda({ t: 'tu_diz', l: l.indexOf(x) < 2 ? ['Pastel', 'Bolo', 'Suco'] : ['Um', 'Dois', 'Três'].map((t) => t + x.st.me), c });
    await a.espera((x) => x.st.phase === 'dup_mesa'); a.manda({ t: 'tu_conta' });
    await a.espera((x) => x.st.phase === 'dup_fim'); a.manda({ t: 'next' });
  }
  await a.espera((c) => c.st.phase === 'final');
  assert.deepEqual(a.st.players.map((p) => p.score), [18 + 12, 18 + 12, 0, 0]);
  a.manda({ t: 'again' }); await a.espera((c) => c.st.phase === 'dup_escreve' && c.st.round === 1);
  assert.deepEqual(a.st.cart, Array(9).fill(null));
});

test('o modo da Mentira passa pelo servidor, e valor estranho é ignorado', async () => {
  const a = await entra('Ana');
  a.manda({ t: 'kind', kind: 'mentira' }); await a.espera((c) => c.st.kind === 'mentira'); assert.equal(a.st.cfg.mentModo, 'fatos');
  a.manda({ t: 'cfg', cfg: { mentModo: 'dicionario' } }); await a.espera((c) => c.st.cfg.mentModo === 'dicionario');
  a.manda({ t: 'cfg', cfg: { mentModo: 'xis', rounds: 2 } }); await a.espera((c) => c.st.cfg.rounds === 2); assert.equal(a.st.cfg.mentModo, 'dicionario');
});
