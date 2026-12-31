'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { sozinho } = require('./jogo');
const { GRUPOS, TODAS, PRONTAS } = require('../acervo/stop');

const norma = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/* ---------- a biblioteca e a escolha ---------- */
test('a biblioteca tem pelo menos 150 categorias, sem repetir, de até 28 letras', () => {
  const l = GRUPOS.flatMap((g) => g.l.map((o) => o.t));
  assert.ok(l.length >= 150, `só ${l.length}`);
  assert.equal(new Set(l.map(norma)).size, l.length);
  for (const t of l) assert.ok([...t].length <= 28, t);
  for (const g of GRUPOS) { assert.match(g.k, /^[a-z]+$/); assert.ok(g.l.length >= 10, g.nome); }
  assert.ok(GRUPOS.at(-1).l.every((o) => o.adult));
  for (const k in PRONTAS) { assert.equal(new Set(PRONTAS[k]).size, 8, k); for (const t of PRONTAS[k]) assert.ok(TODAS.has(t) && !TODAS.get(t).adult, `${k}: ${t}`); }
});

test('Crianças marcado: nenhuma adulta aparece na visão nem entra pela ação', () => {
  const j = sozinho('stop', 3, { packs: ['criancas'], stopN: 4 });
  assert.ok(!JSON.stringify(j.ve('a')).includes('Coisa de motel'));
  assert.ok(!j.ve('a').estante.some((g) => g.k === 'adultas'));
  for (const i of j.ids) j.faz(i, 'sto_marca', { l: ['Coisa de motel', 'Animal'], nova: 'coisa de MOTEL' });
  assert.notEqual(j.r.phase, 'sto_escolhe');
  assert.ok(!j.r.stopVale.includes('Coisa de motel'));
  assert.ok(sozinho('stop', 3, { packs: ['adultos'] }).ve('a').estante.some((g) => g.k === 'adultas'));
  const h = sozinho('stop', 3, { packs: ['criancas'], stopQuem: 'host', stopCats: ['Coisa de motel', 'Animal'] });
  assert.ok(!h.r.stopVale.includes('Coisa de motel'));
});

test('cada um marca as suas, e entram as mais marcadas', () => {
  const j = sozinho('stop', 4, { stopN: 4 }); // cada um marca 2
  assert.equal(j.r.phase, 'sto_escolhe');
  assert.equal(j.ve('a').cota, 2);
  j.faz('a', 'sto_marca', { l: ['Animal', 'Cor'] }); j.faz('b', 'sto_marca', { l: ['Animal', 'Fruta'] });
  j.faz('c', 'sto_marca', { l: ['Animal', 'Fruta'] }); j.faz('d', 'sto_marca', { l: ['Cor', 'Doce'] });
  assert.deepEqual([...j.r.stopVale].sort(), ['Animal', 'Cor', 'Doce', 'Fruta']);
  assert.notEqual(j.r.phase, 'sto_escolhe');
  const [um] = j.ve('a').cats; // a mais pedida vem primeiro, com quem pediu
  assert.equal(um.t, 'Animal'); assert.deepEqual(um.by, ['a', 'b', 'c']);
});

test('pedidos demais: ficam as mais marcadas e o tamanho certo', () => {
  const j = sozinho('stop', 5, { stopN: 4 }), l = [...TODAS.keys()].filter((t) => t !== 'Animal');
  j.ids.forEach((i, n) => j.faz(i, 'sto_marca', { l: ['Animal', l[n]] }));
  assert.equal(j.r.stopVale.length, 4);
  assert.equal(j.r.stopVale[0], 'Animal');
});

test('ninguém marca mais do que a cota, e marcar nada é recusado', () => {
  const j = sozinho('stop', 4, { stopN: 4 });
  assert.match(j.faz('a', 'sto_marca', { l: ['Categoria que não existe'] }), /pelo menos uma/);
  assert.match(j.faz('a', 'sto_marca', { l: 'Animal' }), /pelo menos uma/);
  j.faz('a', 'sto_marca', { l: ['Animal', 'Animal', 'Cor', 'Fruta', 'Doce'] });
  assert.deepEqual(j.ve('a').meu, ['Animal', 'Cor']);
  j.faz('b', 'sto_marca', { l: ['Animal', 'Cor'], nova: 'Coisa do Beto' }); // a inventada ocupa uma das vagas
  assert.deepEqual(j.ve('b').meu, ['Coisa do Beto', 'Animal']);
});

test('ninguém marcou: entra o conjunto Clássico', () => {
  const j = sozinho('stop', 3);
  j.passa();
  assert.deepEqual([...j.r.stopVale].sort(), [...PRONTAS.classico].sort());
  const g = sozinho('stop', 3, { stopN: 12 }); g.passa();
  assert.equal(new Set(g.r.stopVale).size, 12);
});

test('categoria inventada passa pela limpeza e não repete uma da biblioteca', () => {
  const j = sozinho('stop', 3, { stopN: 4 });
  j.faz('a', 'sto_marca', { l: [], nova: ' animal ' });
  assert.deepEqual(j.ve('a').meu, ['Animal']);
  j.faz('b', 'sto_marca', { l: ['Cor'], nova: `  coisa   do ${'x'.repeat(60)}` });
  assert.match(j.ve('b').meu[0], /^Coisa do x+$/); assert.equal([...j.ve('b').meu[0]].length, 28);
  j.faz('c', 'sto_marca', { l: [], nova: 'cóisa do ' + 'x'.repeat(60) }); // a mesma, escrita de outro jeito
  assert.equal(j.r.stopVale.filter((t) => /oisa do x/.test(t)).length, 1);
});

test('modo de quem comanda pula a escolha e usa a lista dos Ajustes', () => {
  const j = sozinho('stop', 3, { stopQuem: 'host', stopCats: ['Animal', 'Doce', 'Cor'], stopNossas: ['Coisa da tia Lu', ' fruta '] });
  assert.notEqual(j.r.phase, 'sto_escolhe');
  assert.deepEqual(j.r.stopVale, ['Animal', 'Doce', 'Cor', 'Fruta', 'Coisa da tia Lu']);
  const p = sozinho('stop', 3, { stopQuem: 'host', stopCats: ['Doce'] }); // lista curta: o Clássico completa até 4
  assert.equal(p.r.stopVale.length, 4); assert.equal(p.r.stopVale[0], 'Doce');
});

test('ajuste inválido é ignorado', () => {
  const j = sozinho('stop', 3), set = (c, atual = {}) => j.m.setCfg(atual, c);
  assert.deepEqual(set({ stopCats: ['Animal', 'Não existe', 'Animal', 7] }).stopCats, ['Animal']);
  assert.equal(set({ stopN: 99 }).stopN, 12); assert.equal(set({ stopN: 1 }).stopN, 4); assert.equal(set({ stopN: 'x' }).stopN, 8);
  assert.equal(set({ stopQuem: 'eu' }).stopQuem, 'mesa'); assert.equal(set({ stopLetras: 'zz' }).stopLetras, 'faceis');
  assert.equal(set({ stopTempo: 7 }).stopTempo, 90); assert.equal(set({ stopTempo: 0 }).stopTempo, 0);
  assert.deepEqual(set({ stopNossas: 'Animal' }).stopNossas, []);
  assert.deepEqual(set({ stopCats: 'Animal' }, { stopCats: ['Cor'] }).stopCats, ['Cor']);
  const muitas = set({ stopCats: [...TODAS.keys()], stopNossas: ['Uma nossa'] });
  assert.ok(muitas.stopCats.length + muitas.stopNossas.length <= 12);
  assert.ok(muitas.stopNossas.includes('Uma nossa'));
});

test('alguém sai na escolha: o pedido dela some, e a mesa não trava', () => {
  const j = sozinho('stop', 4, { stopN: 4 });
  j.faz('d', 'sto_marca', { l: ['Doce'] });
  for (const i of ['a', 'b', 'c']) if (i !== 'c') j.faz(i, 'sto_marca', { l: ['Animal'] });
  assert.equal(j.m.leave(j.r, 'd'), true);
  j.faz('c', 'sto_marca', { l: ['Animal'] });
  assert.notEqual(j.r.phase, 'sto_escolhe');
  assert.ok(!j.r.stopVale.includes('Doce'));
});

test('na sala, só quem comanda recebe a estante', () => {
  const j = sozinho('stop', 3); j.r.phase = 'lobby'; j.r.r = null;
  assert.ok(j.m.sala(j.r, { id: 'a' }).estante.length === 8);
  assert.equal(j.m.sala(j.r, { id: 'b' }).estante, undefined);
});
