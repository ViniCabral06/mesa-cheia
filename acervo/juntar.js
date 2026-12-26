// Junta o reforço com o que já existia, sem repetir. A mesma chave serve para a memória da mesa.
const chave = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
function juntar(base, mais, key = (x) => x) {
  const tem = new Set(), out = [];
  for (const x of [...base, ...mais]) { const k = chave(key(x)); if (!tem.has(k)) { tem.add(k); out.push(x); } }
  return out;
}
module.exports = { chave, juntar };
