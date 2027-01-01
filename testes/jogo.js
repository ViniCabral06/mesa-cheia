'use strict';
/* Roda um jogo de jogos/ sozinho, sem servidor: sem relógio, com todo mundo conectado. */
const { valid } = require('../temas');
const memo = require('../memoria');
const { monta } = require('../jogos/base');

const rnd = (n) => Math.floor(Math.random() * n);
const pick = (a) => a[rnd(a.length)];
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clean = (s, max) => [...String(s ?? '').replace(/\s+/g, ' ').trim()].slice(0, max).join('').trim();
const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}\p{Extended_Pictographic}]/gu, '');
const get = (r, i) => r.players.find((p) => p.id === i);

// o que o servidor passa para monta(); "troca" substitui uma peça, como later ou online
const ajuda = (troca = {}) => ({
  pick, shuffle, rnd, clean, norm, get, valid,
  same: (a, b) => (norm(a) || a) === (norm(b) || b),
  clamp: (v, lo, hi, d) => { v = Math.round(Number(v)); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; },
  online: (p) => !p.away, later() {}, clock() {}, count() {},
  tableOrder: (r, ids) => ids, rotate: (a, k) => [...a.slice(k), ...a.slice(0, k)], boss: (r) => r.players[0].id,
  unheard: memo.unheard, played: memo.played,
  pay: (r) => { for (const i in r.r.delta) { const p = get(r, i); if (p) p.score = Math.max(0, p.score + r.r.delta[i]); } },
  ...troca,
});

// jogos: outra lista de definições, para testar com um jogo de mentira
function sozinho(kind, n = 4, cfg = {}, jogos = require('../jogos')) {
  const m = monta(jogos, ajuda()), ids = Array.from({ length: n }, (_, i) => String.fromCharCode(97 + i));
  const players = ids.map((id) => ({ id, name: id.toUpperCase(), score: 0, away: 0, ...Object.fromEntries(m.zera.map((k) => [k, 0])) }));
  const r = { code: 'TEST', kind, phase: 'lobby', round: 1, game: 1, players, r: null, cfg: { rounds: 5, packs: ['geral'], dir: 1, ...cfg, ...m.setCfg({}, cfg) } };
  m.start[kind](r, players, ids);
  return { r, m, ids, faz: (id, acao, msg = {}) => m.acts[acao](r, get(r, id), msg), passa: () => m.force(r), vence: () => m.vence(r), ve: (id) => m.view(r, get(r, id) || { id }) };
}

module.exports = { sozinho, ajuda };
