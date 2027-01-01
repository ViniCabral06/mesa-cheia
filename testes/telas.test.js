'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const fonte = fs.readFileSync(path.join(__dirname, '../public/telas.js'), 'utf8');

/* Um celular de mentira: cada arquivo pedido fica em c.pedidos, e o teste diz se ele chegou ou falhou. Os relógios só andam com c.anda(). */
function celular(st = null) {
  const relogios = [], ouve = {}, pedidos = [];
  const el = (tag) => ({ tag, remove() { this.saiu = true; } });
  const poe = (e) => { pedidos.push(e); };
  const c = {
    pedidos, desenhos: 0, scrollY: 0, S: { st },
    TELAS: { stop: ['Stop!', 2], boi: ['Fila do Boi', 3] },
    NEW_GAMES: { disse: { name: 'Antigo' } }, NEW_PAYS: {}, NEW_ACTS: {}, NEW_FORMS: {}, NEW_SCREENS: {}, NEW_TUT: {}, T_MIN: {}, CI: '', GAMES: {}, PAYS: {}, A: { jogar: 'do app' }, F: {}, SCREENS: {}, TUT: {},
    document: { createElement: el, body: { append: poe }, querySelector: () => ({ before: poe }) },
    addEventListener: (nome, fn) => { ouve[nome] = fn; },
    setTimeout: (fn, ms) => relogios.push({ fn, ms }), clearTimeout: (n) => { if (n) relogios[n - 1].fn = null; },
    render() { c.desenhos++; }, bar: () => '', adminBar: () => '',
    onde: (e) => e.src || e.href,
    abertos: () => pedidos.filter((e) => !e.feito).map(c.onde),
    chega(url) { const e = pedidos.findLast((x) => c.onde(x) === url); e.feito = true; const k = url.match(/^\/jogos\/(\w+)\.js$/)?.[1]; if (k) { c.NEW_TUT[k] = () => []; c.NEW_GAMES[k] = { name: k, art: 'de verdade' }; c.NEW_ACTS[k + 'Vai'] = k; c.NEW_ACTS.jogar = 'do jogo'; c.NEW_PAYS[k] = 'quem perdeu'; } e.onload(); },
    falha(url) { const e = pedidos.findLast((x) => c.onde(x) === url); e.feito = true; e.onerror(); },
    anda(ate) { for (const r of [...relogios]) if (r.fn && r.ms <= ate) { const { fn } = r; r.fn = null; fn(); } },
    volta: () => ouve.online(),
  };
  // cada jogo já tem nome e mínimo antes de o arquivo chegar; GAMES copia NEW_GAMES, como no app.js
  vm.createContext(c);
  vm.runInContext(fonte + '\nObject.assign(GAMES, NEW_GAMES); this.falta = falta; this.abreTelas = abreTelas; this.abrindo = abrindo;', c);
  return c;
}

test('antes de chegar, cada jogo novo já tem nome e mínimo de pessoas', () => {
  const c = celular();
  assert.equal(c.GAMES.stop.name, 'Stop!');
  assert.equal(c.T_MIN.stop, 2);
  assert.equal(c.T_MIN.boi, 3);
  assert.ok(c.falta('stop') && c.falta('boi'));
  assert.ok(!c.falta('disse') && !c.falta('cidade'), 'jogo antigo nunca espera');
  assert.deepEqual(c.pedidos, [], 'nada é pedido antes da hora');
});

test('pede tudo uma vez só, e primeiro o jogo que está na mesa', () => {
  const c = celular({ kind: 'boi' });
  c.abreTelas(); c.abreTelas();
  assert.deepEqual(c.abertos(), ['/jogos.css', '/jogos/boi.js', '/jogos/stop.js']);
});

test('o jogo só abre com o arquivo e o visual, e cada chegada redesenha a sala', () => {
  const c = celular({ kind: 'boi' });
  c.abreTelas();
  c.chega('/jogos/boi.js');
  assert.ok(c.falta('boi'), 'sem o visual ainda espera');
  c.chega('/jogos.css');
  assert.ok(!c.falta('boi') && c.falta('stop'), 'um jogo não espera pelo outro');
  assert.equal(c.desenhos, 2);
  assert.equal(c.GAMES.boi.art, 'de verdade');
  assert.equal(c.A.boiVai, 'boi');
  assert.equal(c.PAYS.boi, 'quem perdeu');
  assert.equal(c.A.jogar, 'do app', 'o que já era do app não muda');
});

test('na tela inicial, redesenha uma vez só, quando o último arquivo chega', () => {
  const c = celular();
  c.abreTelas(); c.chega('/jogos/boi.js'); c.falha('/jogos/stop.js'); c.chega('/jogos.css');
  assert.equal(c.desenhos, 0);
  c.anda(1000); c.chega('/jogos/stop.js');
  assert.equal(c.desenhos, 1);
  c.pedidos.at(-1).onload(); // repetido não conta
  assert.equal(c.desenhos, 1);
});

test('o que a pessoa está lendo na tela inicial não muda de lugar', () => {
  const c = celular(); let topo = 300; const rolou = [];
  c.scrollY = 900; c.scrollBy = (o) => rolou.push(o.top);
  c.document.querySelectorAll = () => [{ getBoundingClientRect: () => ({ bottom: -5, top: -80 }) }, { isConnected: true, getBoundingClientRect: () => ({ bottom: 400, top: topo }) }];
  c.render = () => { c.desenhos++; topo = 340; };
  c.abreTelas(); for (const u of c.abertos()) c.chega(u);
  assert.equal(c.desenhos, 1); assert.deepEqual(rolou, [40]);
});

test('a rede falhou: avisa, tenta de novo sozinho e se recupera', () => {
  const c = celular({ kind: 'stop' });
  c.abreTelas(); c.chega('/jogos.css');
  assert.match(c.abrindo(), /Abrindo/);
  c.falha('/jogos/stop.js');
  assert.match(c.abrindo(), /internet/);
  assert.ok(!c.abertos().includes('/jogos/stop.js'));
  c.S.st.kind = 'boi';
  assert.doesNotMatch(c.abrindo(), /internet/, 'a falha de um jogo não é aviso de outro');
  c.anda(1000);
  assert.ok(c.abertos().includes('/jogos/stop.js'));
  c.chega('/jogos/stop.js');
  assert.ok(!c.falta('stop'));
});

test('o visual também tenta de novo, e o sinal de volta não espera o relógio', () => {
  const c = celular({ kind: 'stop' });
  c.abreTelas(); c.chega('/jogos/stop.js'); c.falha('/jogos.css');
  c.volta();
  assert.ok(c.abertos().includes('/jogos.css'));
  c.chega('/jogos.css');
  assert.ok(!c.falta('stop'));
  const antes = c.pedidos.length;
  c.volta(); c.anda(Infinity);
  assert.ok(!c.pedidos.slice(antes).some((e) => ['/jogos.css', '/jogos/stop.js'].includes(c.onde(e))), 'o que chegou não é pedido de novo');
});

test('a espera entre as tentativas cresce, até 8 segundos', () => {
  const c = celular({ kind: 'stop' }), pediu = () => c.abertos().includes('/jogos/stop.js');
  c.abreTelas();
  for (const ms of [1000, 2000, 4000, 8000, 8000]) {
    c.falha('/jogos/stop.js');
    c.anda(ms - 1); assert.ok(!pediu(), `antes de ${ms}`);
    c.anda(ms); assert.ok(pediu(), `${ms}`);
  }
});

test('arquivo que chega depois do prazo vale, sem esperar a nova tentativa', () => {
  const c = celular({ kind: 'stop' });
  c.abreTelas(); c.chega('/jogos.css'); c.anda(20000);
  assert.match(c.abrindo(), /internet/);
  const antes = c.desenhos, n = c.pedidos.length;
  c.chega('/jogos/stop.js');
  assert.ok(!c.falta('stop')); assert.equal(c.GAMES.stop.art, 'de verdade'); assert.ok(c.desenhos > antes);
  assert.match(c.abrindo(), /rapidinho/);
  c.anda(1000);
  assert.ok(!c.pedidos.slice(n).some((e) => c.onde(e) === '/jogos/stop.js'), 'não pede de novo');
});

test('pedido que nunca responde ganha outra tentativa', () => {
  const c = celular({ kind: 'stop' });
  c.abreTelas();
  c.anda(20000); c.anda(1000);
  assert.equal(c.pedidos.filter((e) => c.onde(e) === '/jogos/stop.js').length, 2);
});
