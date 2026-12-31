'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { abre } = require('./mesa');
const { podeTocar, SONS } = require('../public/sons.js');

const base = { mudo: false, oculto: false, caixa: true, kind: 'impostor', phase: 'talk' };
const MESA = ['giro', 'revela', 'suspense', 'podio', 'tempo', 'estouro', 'duvido', 'bloqueio', 'tiro', 'moeda'];
const MEU = ['vez', 'pancada'];

test('a tabela de sons está completa', () => {
  assert.deepEqual(Object.keys(SONS).filter((n) => SONS[n].de === 'mesa').sort(), [...MESA].sort());
  assert.deepEqual(Object.keys(SONS).filter((n) => SONS[n].de === 'meu').sort(), [...MEU].sort());
});

test('mudo e tela apagada calam tudo', () => {
  for (const nome of ['vez', 'giro']) {
    assert.equal(podeTocar(nome, base), true);
    assert.equal(podeTocar(nome, { ...base, mudo: true }), false);
    assert.equal(podeTocar(nome, { ...base, oculto: true }), false);
  }
});

test('som da mesa só sai de quem é a caixa de som', () => {
  for (const nome of MESA) {
    assert.equal(podeTocar(nome, base), true, nome);
    assert.equal(podeTocar(nome, { ...base, caixa: false }), false, nome);
  }
});

test('som pessoal toca mesmo sem ser a caixa', () => {
  for (const nome of MEU) assert.equal(podeTocar(nome, { ...base, caixa: false }), true, nome);
});

test('Cidade Dorme fica em silêncio entre os papéis e o fim', () => {
  // todas as fases do cidade.js, mais o sorteio dos papéis e uma que ainda não existe
  const { PHASES } = require('../cidade.js')({});
  const caladas = [...PHASES.filter((p) => p !== 'ended'), 'reveal', 'inventada', undefined];
  assert.ok(caladas.includes('night') && caladas.includes('shot') && caladas.includes('judge'));
  for (const nome of Object.keys(SONS)) for (const phase of caladas) assert.equal(podeTocar(nome, { ...base, kind: 'cidade', phase }), false, `${nome} em ${phase}`);
  for (const nome of Object.keys(SONS)) for (const phase of ['lobby', 'tutorial', 'writing', 'ended', 'final']) assert.equal(podeTocar(nome, { ...base, kind: 'cidade', phase }), true, `${nome} em ${phase}`);
});

test('nome que não existe não toca nem quebra', () => {
  for (const nome of ['xis', 'toString', '__proto__', undefined]) assert.equal(podeTocar(nome, base), false);
});

/* um navegador de mentira, para o motor: conta os nós criados, ligados e soltos */
function navegador({ estado = 'running', quebra = false } = {}) {
  const nos = [], toques = {}, guardado = {}, ctxs = [];
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const no = (fonte) => {
    const n = { fonte, ligado: false, comeca: null, para: null, onended: null, gain: param(), frequency: param(), detune: param(), Q: param(), playbackRate: param(), threshold: param(), knee: param(), ratio: param(), attack: param(), release: param(),
      connect(x) { n.ligado = true; return x; }, disconnect() { n.ligado = false; }, start(t = 0) { n.comeca = t; }, stop(t = 0) { n.para = t; }, setPeriodicWave() {} };
    nos.push(n);
    return n;
  };
  class Contexto {
    constructor() { this.state = estado; this.currentTime = 1; this.sampleRate = 8000; this.destination = {}; this.retomadas = 0; ctxs.push(this); }
    resume() { this.retomadas++; return Promise.reject(new Error('sem toque')); }
    createOscillator() { if (quebra) throw new Error('de propósito'); return no(true); }
    createBufferSource() { if (quebra) throw new Error('de propósito'); return no(true); }
    createGain() { return no(false); }
    createBiquadFilter() { return no(false); }
    createDynamicsCompressor() { return no(false); }
    createBuffer(canais, n) { const d = new Float32Array(n); return { getChannelData: () => d }; }
  }
  const globais = {
    AudioContext: Contexto,
    document: { hidden: false },
    addEventListener: (tipo, fn) => { (toques[tipo] ??= []).push(fn); },
    store: { get: (k) => guardado[k] ?? null, set: (k, v) => { guardado[k] = v; } },
    S: { st: { caixa: true, kind: 'impostor', phase: 'talk' } },
  };
  return { nos, toques, guardado, ctxs, globais };
}

// carrega uma cópia nova do sons.js dentro do navegador de mentira
function carrega(t, n) {
  const antes = {};
  for (const [k, v] of Object.entries(n.globais)) { antes[k] = Object.getOwnPropertyDescriptor(globalThis, k); Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true }); }
  const onde = require.resolve('../public/sons.js'), guardada = require.cache[onde];
  delete require.cache[onde];
  t.after(() => {
    require.cache[onde] = guardada;
    for (const [k, d] of Object.entries(antes)) d ? Object.defineProperty(globalThis, k, d) : delete globalThis[k];
  });
  return require(onde);
}

test('cada toque retoma o áudio parado, sem criar outro', (t) => {
  const n = navegador({ estado: 'interrupted' }); // o iPhone deixa assim ao voltar de outro aplicativo
  const sons = carrega(t, n);
  for (const tipo of ['pointerdown', 'pointerup', 'touchend']) assert.ok(n.toques[tipo]?.length, tipo); // no toque de dedo, o iPhone só libera o áudio no fim dele
  n.toques.pointerdown[0]();
  n.toques.touchend[0]();
  assert.equal(n.ctxs.length, 1);
  assert.equal(n.ctxs[0].retomadas, 2);
  sons.som('vez');
  assert.equal(n.nos.filter((x) => x.fonte).length, 0); // parado não agenda: senão sai tudo junto quando voltar
});

test('som() respeita o mudo e a caixa, e todo nó para e se desliga', (t) => {
  const n = navegador(), sons = carrega(t, n);
  sons.som('vez'); // antes do primeiro toque não há áudio
  assert.equal(n.nos.length, 0);
  n.toques.pointerdown[0]();
  const doMotor = n.nos.length;
  n.guardado.semSom = true;
  assert.equal(sons.mudo(), true);
  sons.som('vez');
  assert.equal(n.nos.length, doMotor);
  n.guardado.semSom = null;
  n.globais.S.st.caixa = false;
  sons.som('revela');
  assert.equal(n.nos.length, doMotor);
  n.globais.S.st.caixa = true;
  for (const nome of Object.keys(sons.SONS)) {
    const de = n.nos.length;
    sons.som(nome, nome === 'giro' ? [80, 120, 200] : undefined);
    const novos = n.nos.slice(de), fontes = novos.filter((x) => x.fonte);
    assert.ok(fontes.length, nome);
    for (const f of fontes) assert.ok(f.comeca !== null && f.para > f.comeca && f.onended, nome);
    for (const f of fontes) f.onended();
    assert.equal(novos.filter((x) => x.ligado).length, 0, `${nome} deixou nó ligado`);
  }
});

test('o mesmo som repetido em menos de 80 ms sai uma vez só', (t) => {
  const n = navegador(), sons = carrega(t, n);
  n.toques.pointerdown[0]();
  const conta = (nome) => { const de = n.nos.length; sons.som(nome); return n.nos.length - de; };
  assert.ok(conta('pancada') > 0);
  for (let i = 0; i < 9; i++) assert.equal(conta('pancada'), 0); // dez pancadas juntas não estouram
  n.ctxs[0].currentTime += 0.05;
  assert.equal(conta('pancada'), 0);
  assert.ok(conta('vez') > 0); // outro nome não espera
  n.ctxs[0].currentTime += 0.05;
  assert.ok(conta('pancada') > 0);
});

test('com a tela apagada o motor não agenda nada', (t) => {
  const n = navegador(), sons = carrega(t, n);
  n.toques.pointerdown[0]();
  const doMotor = n.nos.length;
  n.globais.document.hidden = true;
  for (const nome of Object.keys(sons.SONS)) sons.som(nome);
  assert.equal(n.nos.length, doMotor);
});

test('a página carrega o sons.js antes do app.js', () => {
  const html = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf8');
  const onde = (nome) => html.indexOf(`<script src="/${nome}"></script>`);
  assert.ok(onde('sons.js') > 0);
  assert.ok(onde('sons.js') < onde('app.js'));
});

test('som() nunca lança erro, nem com o áudio quebrado ou sem nada', (t) => {
  const n = navegador({ quebra: true }), sons = carrega(t, n);
  n.toques.pointerdown[0]();
  for (const nome of [...Object.keys(sons.SONS), 'xis']) assert.doesNotThrow(() => sons.som(nome));
  delete globalThis.S;
  delete globalThis.store;
  delete globalThis.document;
  assert.doesNotThrow(() => sons.som('vez'));
});

test('só quem comanda recebe caixa', async () => {
  const m = await abre(), a = await m.entra('Ana'), b = await m.entra('Beto', a.code);
  await a.espera((c) => c.st.players.length === 2);
  assert.equal(a.st.caixa, true);
  assert.equal(b.st.caixa, false);
});
