// Memória da mesa: o que uma mesa já ouviu não volta, nem na outra noite, enquanto houver opção nova.
// Guarda só um número por frase (hash), por jogo, do mais antigo para o mais novo. A cópia cifrada viaja nos celulares.
const { chave } = require('./acervo/juntar');
const MAX = 1000; // por jogo: cabe quase tudo o que está escrito e a cópia continua pequena

function hash(s) { // FNV-1a de 32 bits, sem ligar para acento, maiúscula ou pontuação
  let h = 0x811c9dc5;
  for (const c of chave(s) || String(s)) h = Math.imul(h ^ c.codePointAt(0), 0x01000193);
  return h >>> 0;
}
const list = (r, kind = r.kind) => (r.past ||= {})[kind] ||= [];
function played(r, text) {
  const l = list(r), h = hash(text), i = l.indexOf(h);
  if (i >= 0) l.splice(i, 1); // saiu de novo: passa a ser a mais recente
  l.push(h); if (l.length > MAX) l.shift();
  r.pv = (r.pv || 0) + 1;
}
const heard = (r, text) => list(r).includes(hash(text));
// o que ainda não saiu; se faltar, completa com o que saiu há mais tempo (pelo menos um quarto da lista, para não virar sequência)
function unheard(r, all, key = (x) => x, n = 1, out = list(r)) {
  const at = new Map(out.map((h, i) => [h, i])), age = (x) => at.get(hash(key(x))) ?? -1;
  const novo = all.filter((x) => age(x) < 0);
  if (novo.length >= n) return novo;
  const velho = all.filter((x) => age(x) >= 0).sort((a, b) => age(a) - age(b));
  return [...novo, ...velho.slice(0, Math.max(n - novo.length, novo.length ? 0 : Math.ceil(velho.length / 4)))];
}
// junta a memória que alguém trouxe no celular: entra como mais antiga do que a da sala
function merge(r, past) {
  let grew = false;
  for (const k of Object.keys(past || {})) {
    const l = list(r, k), have = new Set(l), more = past[k].filter((h) => !have.has(h));
    if (more.length) { r.past[k] = [...more, ...l].slice(-MAX); grew = true; }
  }
  if (grew) r.pv = (r.pv || 0) + 1;
}
const pack = (past) => Object.fromEntries(Object.entries(past || {}).filter(([, l]) => l.length).map(([k, l]) => [k, Buffer.from(Uint32Array.from(l).buffer).toString('base64')]));
function unpack(o) {
  return Object.fromEntries(Object.entries(o).filter(([k]) => /^[a-z]{1,16}$/.test(k)).map(([k, s]) => {
    const b = Buffer.from(s, 'base64'); return [k, Array.from({ length: Math.min(MAX, b.length >> 2) }, (_, i) => b.readUInt32LE(i * 4))];
  }));
}
// sala de antes desta versão guardava o texto inteiro
function modern(r) { for (const k in r.past || {}) r.past[k] = [...new Set(r.past[k].map((x) => typeof x === 'number' ? x : hash(x)))].slice(-MAX); return r; }
module.exports = { hash, list, played, heard, unheard, merge, pack, unpack, modern };
