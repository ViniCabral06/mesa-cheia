'use strict';
/* Modo Estrada, lado do servidor: só guarda e repassa os lances. Quem sabe as regras e soma os pontos é o celular (public/estrada.js).
   Cada celular tem o histórico inteiro; se o servidor reiniciar, `b` muda e eles mandam tudo de novo. Por isso nada vai para o disco. */
const crypto = require('crypto');
const TTL = 5 * 864e5, MAX_VIAGEM = 8000, MAX_TOTAL = 150000;
const viagens = new Map(); // código -> { b, l: lances, ids, at }

function limpo(e) {
  if (!e || typeof e !== 'object') return null;
  const { i, t, p = '', g, a, v = '' } = e, now = Date.now();
  if (!/^[a-z0-9]{6,24}$/.test(i) || !Number.isFinite(t) || t < now - 2 * TTL || t > now + 2 * 864e5) return null;
  if (!/^[a-z0-9]{0,12}$/.test(p) || !/^[a-z]{1,10}$/.test(g) || !/^[a-z]{1,10}$/.test(a) || typeof v !== 'string' || v.length > 60) return null;
  return { i, t: Math.round(t), p, g, a, v };
}
function faxina() {
  const now = Date.now(); let n = 0;
  for (const [c, x] of viagens) if (now - x.at > TTL) viagens.delete(c); else n += x.l.length;
  for (const [c, x] of [...viagens].sort((p, q) => p[1].at - q[1].at)) { if (n <= MAX_TOTAL && viagens.size <= 2000) break; viagens.delete(c); n -= x.l.length; }
}
// m: { c: código, b: versão que o celular conhece, s: quantos lances já recebeu, e: lances novos dele }
function troca(m) {
  if (!m || !/^[A-Z]{4,6}$/.test(m.c)) return null;
  let x = viagens.get(m.c);
  if (!x) { faxina(); viagens.set(m.c, x = { b: crypto.randomBytes(4).toString('hex'), l: [], ids: new Set() }); }
  x.at = Date.now();
  const desde = m.b === x.b && Number.isInteger(m.s) && m.s >= 0 ? Math.min(m.s, x.l.length) : 0, meus = new Set();
  for (const q of Array.isArray(m.e) ? m.e.slice(0, 500) : []) {
    const e = limpo(q); if (!e || x.ids.has(e.i) || x.l.length >= MAX_VIAGEM) continue;
    x.ids.add(e.i); x.l.push(e); meus.add(e.i);
  }
  const fim = Math.min(x.l.length, desde + 1500);
  return { b: x.b, s: fim, tem: x.l.length, e: x.l.slice(desde, fim).filter((e) => !meus.has(e.i)), now: Date.now() };
}
module.exports = { troca };
