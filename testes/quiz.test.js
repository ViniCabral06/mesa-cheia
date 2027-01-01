'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs'), { join } = require('node:path');
const { sozinho } = require('./jogo');
const { abre } = require('./mesa');
const { PERGUNTAS, CORREDOR } = require('../acervo/quiz');
const { NQ, PORTA, VOLTAS, VIVO, ESCAPA } = require('../jogos/quiz');

const norma = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const CERTA = new Map(PERGUNTAS.map((o) => [o.q, o.v])), TEMA = new Map(CORREDOR.map((o) => [o.tema, new Map(o.itens.map((i) => [i.txt, i.ok]))]));
const responde = (j, i, ok) => { const v = j.ve(i), c = v.q.ops.indexOf(CERTA.get(v.q.txt)); return j.faz(i, 'qui_resp', { n: v.passo, v: ok ? c : (c + 1) % 4 }); };
const verdade = (v) => v.itens.map((t) => TEMA.get(v.tema).get(t.txt ?? t));
const marca = (j, i, acertos) => { const v = j.ve(i); return j.faz(i, 'qui_marca', { n: v.passo, l: verdade(v).map((ok, k) => k < acertos ? ok : !ok) }); };
// responde a pergunta da vez e para na prova; quem está em "erram" erra
const pergunta = (j, erram = []) => { for (const i of j.ids) if (j.r.r.ids.includes(i)) responde(j, i, !erram.includes(i)); assert.equal(j.r.phase, 'qui_certa'); j.passa(); };
// leva quem erra até uma prova do tipo pedido
function prova(tipo, n, erram) {
  for (let t = 0; t < 400; t++) { const j = sozinho('quiz', n); pergunta(j, erram); if (j.r.r.prova.tipo === tipo) return j; }
  throw new Error(`a prova ${tipo} nunca saiu`);
}
const faz = (j, i, v) => j.faz(i, 'qui_prova', { n: j.r.r.passo, v });
// chega à largada com as almas pedidas
function largada(n, almas = []) {
  const j = sozinho('quiz', n);
  for (let k = 0; k < NQ; k++) pergunta(j);
  assert.equal(j.r.phase, 'qui_largada');
  for (const i of almas) { j.r.r.alma[i] = true; j.r.r.pos[i] = 0; }
  return j;
}

/* ---------- o conteúdo ---------- */
test('300 perguntas com fonte, 4 opções diferentes, sem repetir', () => {
  assert.equal(PERGUNTAS.length, 300);
  assert.equal(new Set(PERGUNTAS.map((o) => norma(o.q))).size, 300);
  for (const o of PERGUNTAS) {
    assert.equal(new Set([o.v, ...o.m].map(norma)).size, 4, o.q); assert.equal(o.m.length, 3, o.q);
    assert.match(o.fonte, /^https:\/\/\S+$/, o.q); assert.ok(o.assunto, o.q);
  }
});

test('60 temas do corredor, com 3 itens que fazem parte e 3 que não', () => {
  assert.equal(CORREDOR.length, 60);
  assert.equal(new Set(CORREDOR.map((o) => norma(o.tema))).size, 60);
  for (const o of CORREDOR) {
    assert.equal(new Set(o.itens.map((i) => norma(i.txt))).size, 6, o.tema);
    assert.equal(o.itens.filter((i) => i.ok).length, 3, o.tema); assert.match(o.fonte, /^https:\/\/\S+$/, o.tema);
  }
});

test('grupo Crianças: nada de álcool nem de série ou filme para adultos', () => {
  const adulto = PERGUNTAS.filter((o) => o.adult);
  for (const t of ['tequila', 'Breaking Bad', 'Poderoso Chefão', 'Psicose', 'La Casa de Papel', 'Stranger Things', 'Pasteur', 'Indianápolis']) assert.ok(adulto.some((o) => o.q.includes(t)), t);
  for (const o of PERGUNTAS) if (/tequila|cerveja|vinho|cacha[çc]a|champanhe|cigarro/i.test([o.q, o.v, ...o.m].join(' '))) assert.ok(o.adult, o.q);
  const sai = (packs, chega = () => false) => { const l = new Set(); for (let p = 0, j = sozinho('quiz', 3, { packs }); p < 40 && ![...l].some(chega); p++) { for (let k = 0; k < NQ; k++) { l.add(j.ve('a').q.txt); j.passa(); while (j.r.phase !== 'qui_pergunta' && j.r.phase !== 'qui_largada') j.passa(); } j.m.start.quiz(j.r, j.r.players, [...j.ids]); } return l; };
  const crianca = sai(['criancas']), eh = (q) => adulto.some((o) => o.q === q);
  assert.ok(crianca.size > 250); assert.deepEqual(adulto.filter((o) => crianca.has(o.q)), []); assert.ok([...sai(['geral'], eh)].some(eh));
});

test('grupo Crianças: o corredor também respeita a marca', () => {
  const l = CORREDOR.slice(20); for (const o of l) o.adult = true;
  try {
    for (let t = 0; t < 30; t++) { const j = sozinho('quiz', 3, { packs: ['criancas'] }); for (let k = 0; k < NQ; k++) pergunta(j); j.passa(); assert.ok(!l.some((o) => o.tema === j.ve('a').tema)); }
  } finally { for (const o of l) delete o.adult; }
});

test('a pergunta do tutorial não está no acervo', () => {
  const [, l] = readFileSync(join(__dirname, '../public/jogos/quiz.js'), 'utf8').match(/const QUI_EX = \[(.+?)\];/) || [];
  assert.ok(l); const [q] = l.split("', '").map((t) => norma(t));
  assert.ok(!PERGUNTAS.some((o) => norma(o.q) === q)); assert.ok(!CERTA.has('Que bicho faz o mel?'));
});

/* ---------- as perguntas ---------- */
test('a certa não vai na visão antes da hora, e a ordem das opções varia', () => {
  const lugares = new Set();
  for (let t = 0; t < 60; t++) {
    const j = sozinho('quiz', 3), x = j.r.r;
    lugares.add(x.q.certa);
    responde(j, 'a', true);
    for (const i of ['a', 'b', 'fora']) {
      const v = j.ve(i);
      assert.deepEqual(Object.keys(v.q).sort(), ['ops', 'txt']);
      for (const k of ['certa', 'resp', 'reus']) assert.ok(!(k in v), k);
      assert.ok(!JSON.stringify(v).includes('http'));
    }
    assert.equal(j.ve('b').meu, null); assert.equal(j.ve('a').meu, x.q.certa);
  }
  assert.equal(lugares.size, 4);
});

test('toque atrasado, de outra tela, não vale em nenhuma', () => {
  for (const tipo of ['tacas', 'sombras', 'retratos']) { const j = prova(tipo, 4, ['a', 'b']), v = tipo === 'retratos' ? j.r.r.prova.ordem : 1; for (const n of [j.r.r.passo - 1, j.r.r.passo + 1, undefined]) j.faz('a', 'qui_prova', { n, v }); assert.equal(j.ve('a').meu, null); faz(j, 'a', v); assert.deepEqual(j.ve('a').meu, v); }
  const j = largada(3), n = j.r.r.passo; j.faz('a', 'qui_vai', { n: n - 1 }); assert.equal(j.m.done(j.r, 'a'), false); j.faz('a', 'qui_vai', { n }); assert.equal(j.m.done(j.r, 'a'), true); j.passa();
  for (const m of [n, n + 2, undefined]) j.faz('a', 'qui_marca', { n: m, l: [true, true, true] });
  assert.equal(j.ve('a').meu, null);
});

test('dá para trocar a resposta até o fim, e toque atrasado não vale na pergunta seguinte', () => {
  const j = sozinho('quiz', 3), n = j.ve('a').passo;
  responde(j, 'a', false); responde(j, 'a', true);
  for (const v of [-1, 4, 1.5, 'x', null, undefined]) j.faz('b', 'qui_resp', { n, v });
  assert.equal(j.ve('b').meu, null);
  responde(j, 'b', true); responde(j, 'c', true);
  assert.equal(j.r.phase, 'qui_certa'); assert.deepEqual(j.ve('a').reus, []);
  j.passa();
  assert.equal(j.r.phase, 'qui_pergunta'); assert.equal(j.ve('a').num, 2);
  j.faz('a', 'qui_resp', { n, v: 0 }); j.faz('a', 'qui_vai', { n });
  assert.equal(j.ve('a').meu, null);
});

test('todos acertaram: sem prova', () => {
  const j = sozinho('quiz', 4);
  for (let k = 1; k <= NQ; k++) { assert.equal(j.ve('a').num, k); pergunta(j); }
  assert.equal(j.r.phase, 'qui_largada'); assert.deepEqual(j.ve('a').alma, []);
  for (const i of j.ids) assert.equal(j.ve('a').pos[i], VIVO);
});

test('quem errou ou não respondeu vai para a prova; fantasma que erra, não', () => {
  const j = sozinho('quiz', 4);
  j.r.r.alma.d = true;
  responde(j, 'a', true); responde(j, 'b', false); responde(j, 'd', false); j.passa();
  assert.deepEqual(j.ve('a').reus, ['b', 'c']);
  j.passa();
  assert.equal(j.r.phase, 'qui_prova');
  const so = sozinho('quiz', 3); so.r.r.alma.a = true; pergunta(so, ['a']);
  assert.equal(so.r.phase, 'qui_pergunta');
});

test('pergunta não repete na partida nem na seguinte', () => {
  const j = sozinho('quiz', 3), saiu = [];
  for (let p = 0; p < 20; p++) { for (let k = 0; k < NQ; k++) { saiu.push(j.ve('a').q.txt); pergunta(j); } j.m.start.quiz(j.r, j.r.players, [...j.ids]); }
  assert.equal(new Set(saiu).size, 20 * NQ);
});

/* ---------- as provas ---------- */
const ESPERA = { qui_pergunta: 20, qui_certa: 7, qui_prova: 14, qui_prova_fim: 7, qui_largada: 10, qui_corredor: 15, qui_corre: 6 };
const sorteio = (vezes, fn) => new Set(Array.from({ length: vezes }, () => JSON.stringify(fn())));
test('cada tela dura o combinado, e a prova dos retratos tem mais tempo', () => {
  for (const tipo of ['tacas', 'sombras', 'retratos']) {
    const j = prova(tipo, 4, ['a', 'b']), viu = new Set(), olha = () => { const ph = j.r.phase; viu.add(ph); assert.equal(j.r.r.sec, ph === 'qui_prova' && tipo === 'retratos' ? 20 : ESPERA[ph], ph); };
    if (tipo === 'retratos') { const { ver } = j.ve('a'); assert.ok(ver > 6500 && ver <= 7000, ver); }
    for (let k = 0; j.r.phase !== 'qui_fim' && k < 90; k++) { olha(); j.passa(); if (j.r.r.num > 1 && j.r.phase === 'qui_prova') break; }
    assert.ok(viu.has('qui_prova') && viu.has('qui_prova_fim') && viu.has('qui_pergunta'));
  }
  const j = largada(3); for (let k = 0; k < 3; k++) { assert.equal(j.r.r.sec, ESPERA[j.r.phase]); j.passa(); }
});

test('a visão de cada tela tem só o que ela pode mostrar', () => {
  const sempre = ['passo', 'num', 'nq', 'alma', 'certas', 'ms', 'tempo', 'delta'], pista = ['porta', 'pos', 'volta', 'voltas'], p = ['tipo', 'reus', 'casas', 'torce'], viu = new Set();
  const pode = (s) => ({ qui_pergunta: ['q', 'meu'], qui_certa: ['q', 'certa', 'resp', 'reus', 'vem'], qui_prova: [...p, 'so', 'meu', ...(s.tipo === 'retratos' ? ['cartas', 'ver', ...(s.ver ? ['ordem'] : [])] : [])],
    qui_prova_fim: [...p, 'faz', 'caiu', 'palpites', 'vem', { tacas: 'ruins', sombras: 'acesos', retratos: 'ordem' }[s.tipo]], qui_largada: [...pista, 'frente'],
    qui_corredor: [...pista, 'tema', 'itens', 'meu'], qui_corre: [...pista, 'tema', 'itens', 'meu', 'anda', 'venceu'], qui_fim: [...pista, 'venceu'] });
  const olha = (j) => { for (const i of [...j.ids, 'fora']) { const s = j.ve(i), ph = j.r.phase; viu.add(ph); assert.deepEqual(Object.keys(s).filter((k) => !sempre.includes(k)).sort(), pode(s)[ph].sort(), ph); if (s.q) assert.deepEqual(Object.keys(s.q).sort(), ['ops', 'txt']); } };
  for (const tipo of ['tacas', 'sombras', 'retratos']) for (const erram of [['a'], ['a', 'b']]) {
    const j = prova(tipo, 4, erram); olha(j); faz(j, 'a', tipo === 'retratos' ? j.r.r.prova.ordem : 1); olha(j); if (tipo === 'retratos') { j.r.r.mostra = 0; olha(j); }
    while (j.r.phase !== 'qui_fim') { j.passa(); olha(j); }
  }
  assert.equal(viu.size, 8);
});

test('sorteios: veneno, lanterna, retratos e itens do corredor mudam de lugar', () => {
  assert.equal(sorteio(60, () => prova('tacas', 3, ['a']).r.r.prova.ruins).size, 4);
  assert.equal(sorteio(60, () => prova('sombras', 3, ['a']).r.r.prova.luz).size, 5);
  for (let t = 0, igual = 0; t < 40; t++) { const { cartas, ordem } = prova('retratos', 3, ['a']).r.r.prova; igual += cartas.every((k, i) => k === ordem[i]); assert.ok(igual < 10); }
  assert.ok(sorteio(40, () => prova('retratos', 3, ['a']).r.r.prova.ordem).size > 20);
  const lugar = sorteio(90, () => { const j = largada(3); j.passa(); const v = j.ve('a'); return v.itens.map((t) => CORREDOR.find((o) => o.tema === v.tema).itens.findIndex((i) => i.txt === t)); });
  assert.ok(lugar.size > 30); assert.equal(new Set([...lugar].flatMap((l) => JSON.parse(l))).size, 6);
});

test('Taças: cai quem bebeu veneno e quem não bebeu', () => {
  const j = prova('tacas', 5, ['a', 'b', 'c']), { ruins } = j.r.r.prova, boa = [0, 1, 2, 3].find((i) => !ruins.includes(i));
  assert.equal(ruins.length, 1); assert.ok(!('ruins' in j.ve('a')) && !('ruins' in j.ve('e')));
  faz(j, 'a', boa); faz(j, 'b', ruins[0]); faz(j, 'b', boa); faz(j, 'd', boa); faz(j, 'c', 7);
  assert.equal(j.r.phase, 'qui_prova'); j.passa();
  assert.deepEqual(j.ve('a').caiu, ['b', 'c']); assert.deepEqual(j.ve('a').alma, ['b', 'c']);
  assert.deepEqual(j.ve('e').faz, { a: boa, b: ruins[0] });
});

test('Sombras: cai quem repetiu o esconderijo de outra pessoa', () => {
  const j = prova('sombras', 5, ['a', 'b', 'c', 'd']);
  faz(j, 'a', 2); faz(j, 'b', 2); faz(j, 'c', 4);
  assert.deepEqual(Object.keys(j.ve('e')).filter((k) => ['faz', 'luz', 'ordem'].includes(k)), []);
  faz(j, 'd', 0); assert.equal(j.r.phase, 'qui_prova'); faz(j, 'd', 5);
  j.m.auto(j.r); assert.equal(j.r.phase, 'qui_prova'); j.faz('e', 'qui_torce', { n: j.r.r.passo, id: 'd' }); // a torcida vale: a mesa espera por ela
  assert.equal(j.r.phase, 'qui_prova_fim'); assert.deepEqual(j.ve('a').caiu, ['a', 'b']); assert.deepEqual(j.ve('a').acesos, [2]);
});

test('Sombras: o motivo não muda se alguém sair com o resultado na tela', () => {
  const j = prova('sombras', 5, ['a', 'b']); faz(j, 'a', 3); faz(j, 'b', 3); j.passa(); j.m.leave(j.r, 'b');
  assert.deepEqual(j.ve('a').caiu, ['a']); assert.deepEqual(j.ve('a').acesos, [3]);
  const k = prova('sombras', 5, ['a', 'b']); faz(k, 'a', 1); faz(k, 'b', 2); k.passa(); k.m.leave(k.r, 'b'); assert.deepEqual(k.ve('a').acesos, []);
});

test('Sombras, com uma pessoa só: cai se escolher onde a lanterna bate', () => {
  for (const cai of [true, false]) {
    const j = prova('sombras', 3, ['b']), { luz } = j.r.r.prova;
    assert.equal(j.ve('b').so, true); assert.ok(luz >= 1 && luz <= 5);
    faz(j, 'b', cai ? luz : luz % 5 + 1); j.passa();
    assert.deepEqual(j.ve('a').caiu, cai ? ['b'] : []); assert.deepEqual(j.ve('a').acesos, [luz]);
  }
});

test('Sombras, com muita gente: há esconderijo para todos', () => {
  for (let n = 1; n <= 20; n++) { const ids = Array.from({ length: n }, (_, i) => String.fromCharCode(97 + i)); assert.ok(prova('sombras', Math.max(3, n), ids).ve('a').casas >= Math.max(5, Math.min(20, n * 1.5))); }
});

test('Retratos: cai quem errou a ordem, e ela some depois de mostrada', () => {
  const j = prova('retratos', 4, ['a', 'b', 'c']), v = j.ve('a'), { ordem } = v;
  assert.equal(new Set(ordem).size, 5); assert.ok(v.ver > 0); assert.deepEqual([...v.cartas].sort(), [...ordem].sort());
  j.r.r.mostra = Date.now() - 1;
  for (const i of [...j.ids, 'fora']) assert.ok(!('ordem' in j.ve(i)));
  for (const ruim of ['x', [], ordem.slice(1), [...ordem.slice(1), ordem[1]], [...ordem, ordem[0]]]) faz(j, 'a', ruim);
  assert.equal(j.ve('a').meu, null);
  faz(j, 'a', ordem); faz(j, 'b', [...ordem].reverse()); j.passa();
  assert.deepEqual(j.ve('d').caiu, ['b', 'c']); assert.deepEqual(j.ve('d').ordem, ordem);
});

test('a prova não repete logo em seguida, e as três saem', () => {
  const j = sozinho('quiz', 3), l = [];
  for (let k = 0; k < 6; k++) { pergunta(j, ['a']); l.push(j.r.r.prova.tipo); j.r.r.alma = {}; j.passa(); j.r.r.alma = {}; j.passa(); }
  assert.equal(new Set(l.slice(0, 3)).size, 3); assert.equal(new Set(l.slice(3)).size, 3); assert.notEqual(l[2], l[3]);
});

test('torcida: só de quem não está na prova, para quem está', () => {
  const j = prova('tacas', 5, ['a', 'b']), n = j.r.r.passo;
  j.faz('c', 'qui_torce', { n, id: 'a' }); j.faz('d', 'qui_torce', { n, id: 'c' }); j.faz('a', 'qui_torce', { n, id: 'b' }); j.faz('e', 'qui_torce', { n: n - 1, id: 'a' });
  assert.deepEqual(j.ve('a').torce, { c: 'a' });
  j.faz('c', 'qui_torce', { n, id: 'b' }); assert.deepEqual(j.ve('a').torce, { c: 'b' });
});

test('torcida: quem mais acerta larga 1 casa à frente, e a mesa espera por ela', () => {
  const j = prova('tacas', 5, ['a', 'b']), n = j.r.r.passo, [ruim] = j.r.r.prova.ruins;
  faz(j, 'a', ruim); faz(j, 'b', (ruim + 1) % 4); j.m.auto(j.r); assert.equal(j.r.phase, 'qui_prova');
  j.faz('c', 'qui_torce', { n, id: 'b' }); j.faz('d', 'qui_torce', { n, id: 'a' }); j.m.auto(j.r); assert.equal(j.r.phase, 'qui_prova');
  j.faz('e', 'qui_torce', { n, id: 'b' }); j.m.auto(j.r); assert.equal(j.r.phase, 'qui_prova_fim');
  assert.deepEqual(j.ve('a').palpites, { a: 0, b: 0, c: 1, d: 0, e: 1 });
  j.r.r.alma.e = true; j.passa(); while (j.r.phase !== 'qui_largada') { assert.equal(j.r.phase, 'qui_pergunta'); pergunta(j); }
  assert.deepEqual(j.ve('a').frente, ['c', 'e']); assert.deepEqual(j.ve('a').pos, { a: 0, b: VIVO, c: VIVO + 1, d: VIVO, e: 1 });
  assert.deepEqual(largada(3).ve('a').frente, []); // ninguém torceu: ninguém ganha
});

test('quem chega no meio da prova não segura a mesa', () => {
  const j = prova('tacas', 3, ['a']); faz(j, 'a', 0); j.r.players.push({ id: 'v', name: 'V', score: 0 }); assert.ok(j.m.entra(j.r, 'v'));
  for (const i of ['b', 'c']) j.faz(i, 'qui_torce', { n: j.r.r.passo, id: 'a' });
  j.m.auto(j.r); assert.equal(j.r.phase, 'qui_prova_fim'); assert.equal(j.ve('v').palpites.v, 0);
});

/* ---------- o corredor ---------- */
test('vivo larga na frente; anda 1 por acerto, e a visão não entrega as respostas', () => {
  const j = largada(4, ['d']); j.passa();
  assert.equal(j.r.phase, 'qui_corredor');
  const v = j.ve('a');
  assert.equal(v.itens.length, 3); assert.ok(v.itens.every((t) => typeof t === 'string')); assert.ok(!('marca' in v) && !('anda' in v));
  marca(j, 'a', 0); marca(j, 'b', 1); marca(j, 'd', 2); j.passa();
  const d = j.ve('a');
  assert.equal(j.r.phase, 'qui_corre');
  assert.deepEqual(d.pos, { a: VIVO, b: VIVO + 1, c: VIVO, d: 2 }); assert.deepEqual(d.anda, { a: 0, b: 1, c: 0, d: 2 });
  assert.deepEqual(d.itens.map((t) => t.ok), verdade(d));
});

test('fantasma que acerta os 3 atravessa a parede e anda 4; vivo anda 3', () => {
  const j = largada(3, ['c']); j.passa();
  marca(j, 'a', 3); marca(j, 'c', 3); j.passa();
  assert.deepEqual(j.ve('a').anda, { a: 3, b: 0, c: 4 }); assert.equal(j.ve('a').pos.c, 4);
});

test('marca pela metade vale o que já foi marcado, e só a completa deixa a pessoa pronta', () => {
  const j = largada(3); j.passa();
  const v = j.ve('a'), l = verdade(v);
  j.faz('a', 'qui_marca', { n: v.passo, l: [l[0], null, null] });
  assert.equal(j.m.done(j.r, 'a'), false); assert.deepEqual(j.ve('a').meu, [l[0], null, null]);
  for (const ruim of [null, [], [true, true], [1, 0, 1], [true, true, true, true]]) j.faz('b', 'qui_marca', { n: v.passo, l: ruim });
  assert.equal(j.ve('b').meu, null);
  j.passa(); assert.equal(j.ve('a').anda.a, 1);
});

test('quem chega primeiro vence; empate: vivo ganha do fantasma e, entre iguais, quem respondeu antes', () => {
  const roda = (almas, em) => { const j = largada(4, almas); for (const i of ['a', 'b', 'c']) j.r.r.pos[i] = PORTA - 1; j.passa(); for (const i of ['a', 'b', 'c', 'd']) marca(j, i, i === 'd' ? 0 : 3); return [j, em]; };
  const antes = (em, almas) => {
    const j = largada(4, almas); for (const i of ['a', 'b', 'c']) j.r.r.pos[i] = PORTA - 1; j.passa();
    for (const i of ['a', 'b', 'c']) marca(j, i, 3);
    j.r.r.em = em; marca(j, 'd', 0); return j;
  };
  assert.equal(roda([])[0].r.phase, 'qui_corre'); assert.equal(roda([])[0].ve('a').pos.a, PORTA); // ninguém passa da porta
  assert.equal(antes({ a: 30, b: 10, c: 20 }, []).ve('a').venceu, 'b');
  assert.equal(antes({ a: 30, b: 10, c: 20 }, ['b']).ve('a').venceu, 'c');
  assert.equal(antes({ a: 30, b: 10, c: 20 }, ['a', 'b', 'c']).ve('a').venceu, 'b');
});

test('no empate, o fantasma que torceu melhor passa junto com os vivos', () => {
  for (const [frente, v] of [[[], 'a'], [['b'], 'b']]) {
    const j = largada(3, ['b']); j.r.r.frente = frente; j.r.r.pos.a = j.r.r.pos.b = PORTA - 1; j.passa();
    marca(j, 'b', 3); marca(j, 'a', 3); j.r.r.em = { a: 20, b: 10 }; j.passa(); assert.equal(j.ve('a').venceu, v);
  }
});

test('empate: conta a hora do último toque, não a do primeiro', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const j = largada(3); j.r.r.pos.a = j.r.r.pos.b = PORTA - 1; j.passa();
  marca(j, 'a', 3); t.mock.timers.tick(100); marca(j, 'b', 3); t.mock.timers.tick(100); marca(j, 'a', 3); j.passa();
  assert.equal(j.ve('a').venceu, 'b');
});

test('pontos: 1 por pergunta certa, e quem escapa sempre ganha a partida', () => {
  const j = largada(3, ['c']); j.r.r.certas.c = 0; j.r.r.pos.c = PORTA - 1; j.passa();
  marca(j, 'c', 3); marca(j, 'a', 0); marca(j, 'b', 1); j.passa();
  assert.equal(j.r.phase, 'qui_fim');
  assert.deepEqual(j.ve('a').delta, { a: NQ, b: NQ, c: ESCAPA }); assert.ok(ESCAPA > NQ);
  assert.equal(j.ve('a').venceu, 'c'); assert.deepEqual(j.ve('a').alma, ['c']);
});

test('todos fantasmas: o corredor acontece e alguém vence', () => {
  const j = sozinho('quiz', 4);
  for (const i of j.ids) j.r.r.alma[i] = true;
  for (let k = 0; k < NQ; k++) { pergunta(j, j.ids); }
  assert.equal(j.r.phase, 'qui_largada'); j.passa();
  for (let k = 0; k < 20 && j.r.phase !== 'qui_fim'; k++) { if (j.r.phase === 'qui_corredor') marca(j, 'b', 3); j.passa(); }
  assert.equal(j.r.phase, 'qui_fim'); assert.equal(j.ve('a').venceu, 'b');
});

test('o corredor acaba em até 12 rodadas', () => {
  assert.equal(VOLTAS, 12);
  for (let t = 0; t < 200; t++) {
    const n = 3 + t % 18, j = largada(n, t % 2 ? ['a', 'b'] : []), p = Math.random(); j.passa();
    for (let k = 0; j.r.phase !== 'qui_fim'; k++) {
      assert.ok(k < 24); assert.ok(j.ve('a').volta <= 12);
      if (j.r.phase === 'qui_corredor') for (const i of j.ids) marca(j, i, [0, 1, 2].filter(() => Math.random() < p).length);
      j.passa();
    }
    assert.ok(j.ids.includes(j.ve('a').venceu));
  }
});

test('na 12ª rodada, vence quem está mais longe', () => {
  const j = largada(3); j.r.r.pos.b = 5; j.passa();
  for (let k = 1; k < VOLTAS; k++) { j.passa(); assert.equal(j.ve('a').venceu, null); j.passa(); }
  assert.equal(j.ve('a').volta, 12); j.passa();
  assert.equal(j.ve('a').venceu, 'b'); j.passa(); assert.equal(j.r.phase, 'qui_fim');
});

/* ---------- gente que entra e sai ---------- */
test('quem chega na 1ª pergunta entra vivo; depois, entra como fantasma, joga já e não paga prenda', () => {
  const j = sozinho('quiz', 4), chega = (id) => { j.r.players.push({ id, name: id, score: 0 }); assert.ok(j.m.entra(j.r, id)); };
  chega('v'); assert.deepEqual(j.ve('v').alma, []); responde(j, 'v', true);
  pergunta(j); chega('w'); assert.deepEqual(j.ve('a').alma, ['w']);
  responde(j, 'w', true); responde(j, 'v', true); for (const i of j.ids) responde(j, i, true);
  assert.equal(j.r.phase, 'qui_certa'); assert.equal(j.ve('w').certas.w, 1);
  const k = sozinho('quiz', 3); for (const i of k.ids) responde(k, i, true); k.r.players.push({ id: 'u', name: 'U', score: 0 });
  assert.equal(k.r.phase, 'qui_certa'); assert.ok(k.m.entra(k.r, 'u')); assert.deepEqual(k.ve('u').alma, ['u']); // a resposta da 1ª já apareceu
  chega('y'); assert.equal(j.m.done(j.r, 'y'), true); // a tela do resultado não espera quem acabou de chegar
  while (j.r.phase !== 'qui_corredor') j.passa();
  chega('z'); assert.equal(j.ve('z').pos.z, 0); marca(j, 'z', 1); j.passa(); assert.equal(j.ve('z').pos.z, 1);
  assert.ok(j.m.PAYS.quiz(j.r.r).every((i) => !['w', 'y', 'z'].includes(i)));
});

test('alguém sai no meio da prova, da torcida ou com a porta aberta: o jogo segue', () => {
  const j = prova('tacas', 5, ['a']);
  j.faz('b', 'qui_torce', { n: j.r.r.passo, id: 'a' });
  assert.equal(j.m.leave(j.r, 'a'), true); assert.deepEqual(j.ve('b').torce, {});
  j.m.auto(j.r); assert.equal(j.r.phase, 'qui_pergunta');
  const k = largada(5); k.r.r.pos.a = k.r.r.pos.b = PORTA - 1; k.passa();
  marca(k, 'a', 3); marca(k, 'b', 2); k.passa(); assert.equal(k.ve('c').venceu, 'a');
  k.m.leave(k.r, 'a'); assert.equal(k.ve('c').venceu, 'b');
  k.m.leave(k.r, 'b'); assert.equal(k.ve('c').venceu, null); k.passa(); assert.equal(k.r.phase, 'qui_corredor');
});

test('retrospectiva: conta só o que a pessoa respondeu', () => {
  const j = sozinho('quiz', 3), l = []; responde(j, 'a', true); responde(j, 'b', false); j.passa();
  j.m.note(j.r, (i, ok) => l.push(i + ok), () => {}); assert.deepEqual(l, ['atrue', 'bfalse']);
});

test('quem paga: quem ficou mais longe da porta; todos juntos, ninguém', () => {
  const j = largada(3, ['b']);
  assert.deepEqual(j.m.PAYS.quiz(j.r.r), ['b']); j.r.r.pos.b = VIVO; assert.deepEqual(j.m.PAYS.quiz(j.r.r), []);
});

test('bots jogam partidas inteiras sozinhos', () => {
  for (const n of [3, 8, 20]) {
    const j = sozinho('quiz', n);
    for (let k = 0; j.r.phase !== 'qui_fim'; k++) {
      assert.ok(k < 400, j.r.phase); const ph = j.r.r.passo;
      if (j.r.phase === 'qui_corre') j.passa();
      else for (const p of j.r.players) if (j.r.r.passo === ph) j.m.bot(j.r, p, j.m.acts);
      assert.notEqual(j.r.r.passo, ph, `parou em ${j.r.phase}`);
    }
    assert.ok(j.r.players.some((p) => p.score >= ESCAPA));
  }
});

test('pelo servidor: 4 celulares, um chega no meio, até o pódio e a revanche', async () => {
  const m = await abre(), a = await m.entra('Ana'), l = [a]; for (const nome of ['Beto', 'Caio', 'Duda']) l.push(await m.entra(nome, a.code));
  a.manda({ t: 'kind', kind: 'quiz' }); await a.espera((x) => x.st.kind === 'quiz' && x.st.players.length === 4); a.manda({ t: 'start' });
  const e = { c: null };
  for (let fim = Date.now() + 15000; a.st.phase !== 'qui_fim';) {
    assert.ok(Date.now() < fim, a.st.phase);
    const { passo, phase } = a.st;
    if (!phase.startsWith('qui_')) { await a.espera((x) => x.st.phase.startsWith('qui_')); continue; }
    if (phase === 'qui_pergunta' && a.st.num === 2 && !e.c) {
      e.c = await m.entra('Elis', a.code); await a.espera((x) => x.st.entra?.ids.includes(e.c.st.me)); assert.equal(a.st.entra.modo, 'vivo');
      a.manda({ t: 'poe', id: e.c.st.me, modo: 'vivo' }); await e.c.espera((x) => x.st.fora === false); assert.ok(e.c.st.alma.includes(e.c.st.me)); assert.equal(a.st.num, 2); l.push(e.c);
    }
    if (phase === 'qui_corre') a.manda({ t: 'force' });
    else for (const x of l) {
      await x.espera((y) => y.st.passo >= passo); if (x.st.passo !== passo) break;
      const s = x.st; assert.ok(!JSON.stringify(s).includes('wikipedia') && s.ms > 0);
      if (phase === 'qui_pergunta') x.manda({ t: 'qui_resp', n: passo, v: s.q.ops.indexOf(CERTA.get(s.q.txt)) });
      else if (phase === 'qui_corredor') x.manda({ t: 'qui_marca', n: passo, l: verdade(s).map((ok) => x === a ? ok : !ok) });
      else x.manda({ t: 'qui_vai', n: passo });
    }
    await a.espera((x) => x.st.passo !== passo || x.st.phase === 'qui_fim');
  }
  assert.equal(a.st.venceu, a.st.me); assert.equal(a.st.players.find((p) => p.id === a.st.me).score, NQ + ESCAPA); assert.equal(a.st.rounds, 1);
  a.manda({ t: 'next' }); await a.espera((x) => x.st.phase === 'final');
  a.manda({ t: 'again' }); await a.espera((x) => x.st.phase === 'qui_pergunta' && x.st.num === 1 && !x.st.alma.length);
});
