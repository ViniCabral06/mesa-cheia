'use strict';
/* O app de verdade (os scripts de index.html, na ordem) num celular de mentira: sem navegador, só com o que as telas precisam para virar texto.
   As telas dos jogos novos ficam pedidas e só chegam com chega(); a conexão é falsa, e hear() faz o papel do servidor. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const pub = (f) => fs.readFileSync(path.join(__dirname, '../public', f), 'utf8');

function abreApp({ telas = { stop: ['Stop!', 2], boi: ['Fila do Boi', 3] }, ver = 'v1', guardado = {}, endereco = 'http://localhost/' } = {}) {
  const ouve = {}, pedidos = [], enviados = [], relogios = [], mora = new Map(Object.entries(guardado)), sessao = new Map();
  const nada = () => {}, faz = new Proxy(nada, { get: (_, k) => k === Symbol.toPrimitive ? () => 0 : faz, apply: () => faz });
  class El {
    constructor(tag = 'div') { Object.assign(this, { tag, nodeName: tag.toUpperCase(), nodeType: 1, children: [], childNodes: [], attributes: [], dataset: {}, style: { setProperty: nada }, offsetHeight: 0, scrollHeight: 0, scrollTop: 0, hidden: false }); this.classList = { add: nada, remove: nada, toggle: nada, contains: () => false }; }
    set innerHTML(h) { this.html = h; const m = /^\s*<main([^>]*)>/.exec(h); if (m) { const f = new El('main'); f.html = h; f.dataset = { tone: /data-tone="([^"]*)/.exec(m[1])?.[1], key: /data-key="([^"]*)/.exec(m[1])?.[1] }; this.firstElementChild = f; } }
    get innerHTML() { return this.html || ''; }
    append(e) { if (/^(script|link)$/.test(e.tag)) pedidos.push(e); else if (this === app) app.tela = e.html; }
    before(e) { pedidos.push(e); }
    remove() {} removeAttribute() {} setAttribute() {} hasAttribute() { return false; } getAttribute() { return null; } addEventListener() {} insertBefore() {} animate() { return faz; } focus() {} blur() {} setSelectionRange() {}
    querySelector() { return null; } querySelectorAll() { return []; } getContext() { return faz; } closest() { return null; } matches() { return false; }
    getBoundingClientRect() { return { top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 }; }
  }
  const app = new El(), fixos = { '#app': app };
  const document = Object.assign(new El(), { body: new El(), documentElement: new El(), head: new El(), hidden: false, activeElement: null, createElement: (t) => new El(t), createElementNS: (_, t) => new El(t),
    querySelector: (q) => fixos[q] || (/^(#over|#fx|#toast|meta|link)/.test(q) ? fixos[q] = new El() : null), addEventListener: (n, fn) => (ouve[n] ||= []).push(fn) });
  const guarda = (m) => ({ getItem: (k) => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) });
  class WebSocket { constructor() { this.readyState = 1; c.sock = this; } send(t) { enviados.push(JSON.parse(t)); } close() {} }
  const u = new URL(endereco), c = {
    console, URL, Intl, document, navigator: {}, localStorage: guarda(mora), sessionStorage: guarda(sessao), WebSocket, Image: El, Audio: El, location: { href: u.href, host: u.host, hostname: u.hostname, origin: u.origin, protocol: u.protocol, recargas: 0, reload() { this.recargas++; } },
    history: { replaceState: (_, __, x) => { c.endereco = x; }, pushState: nada, back: nada }, matchMedia: () => ({ matches: true, addEventListener: nada }), fetch: async () => ({}), performance: { now: () => 1e6 }, innerWidth: 375, innerHeight: 667, devicePixelRatio: 1, scrollX: 0, scrollY: 0,
    scrollTo: nada, scrollBy: nada, getComputedStyle: () => ({}), requestAnimationFrame: nada, cancelAnimationFrame: nada, setInterval: nada, clearInterval: nada,
    setTimeout: (fn, ms = 0) => relogios.push({ fn, ms }), clearTimeout: (n) => { if (relogios[n - 1]) relogios[n - 1].fn = null; },
    addEventListener: (n, fn) => (ouve[n] ||= []).push(fn), removeEventListener: nada,
  };
  c.window = c.self = c; vm.createContext(c);
  const html = pub('index.html').replace('{{TELAS}}', JSON.stringify(telas)).replace('{{VER}}', ver);
  for (const [, src, dentro] of html.matchAll(/<script(?: src="\/([^"]+)")?>([^<]*)<\/script>/g)) vm.runInContext(src ? pub(src) : dentro, c, { filename: src || 'index.html' });
  const roda = (js) => vm.runInContext(js, c), onde = (e) => e.src || e.href;
  return {
    c, roda, enviados, app,
    pedidos: () => pedidos.map(onde),
    evento: (n, e = {}) => { for (const fn of ouve[n] || []) fn(e); },
    anda(ms = 0) { for (const r of [...relogios]) if (r.fn && r.ms <= ms) { const { fn } = r; r.fn = null; fn(); } },
    chega(url) { const e = pedidos.findLast((x) => onde(x) === url); if (url.endsWith('.js')) vm.runInContext(pub(url), c, { filename: url }); e.onload(); },
    ouve: (m) => c.sock.onmessage({ data: JSON.stringify(m) }),
    tela: () => { c.__tela = null; roda(`{ const cria = document.createElement; document.createElement = (t) => { const e = cria(t); if (t === 'div' && !globalThis.__tela) globalThis.__tela = e; return e; }; try { render(); } finally { document.createElement = cria; } }`); return c.__tela.html; },
  };
}
const gente = (n) => Array.from({ length: n }, (_, i) => ({ id: 'abcdefgh'[i], name: ['Ana', 'Beto', 'Caio', 'Duda', 'Edu', 'Fê', 'Gil', 'Hugo'][i], g: 'm', av: i, score: 0, wins: 0, on: true, playing: true }));
const estado = (mais) => ({ t: 'state', code: 'ABCD', kind: 'stop', phase: 'lobby', round: 1, game: 1, turn: 0, rounds: 5, me: 'a', host: 'a', players: gente(4), url: 'http://localhost', order: ['a', 'b', 'c', 'd'], cfg: { packs: ['geral'], rounds: 5 }, prendas: { on: false }, ...mais });
module.exports = { abreApp, estado, gente };
