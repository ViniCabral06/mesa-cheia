// Respostas iguais: "As coxinhas" e "coxinha" contam como a mesma; o resto quem comanda junta na tela.
const soEmoji = (t) => t.replace(/[^\p{Extended_Pictographic}]/gu, '');
const raiz = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').trim().replace(/^(o|a|os|as|um|uma) (?=\S)/, '').split(/\s+/).map((w) => w.length > 3 ? w.replace(/s$/, '') : w).join('') || soEmoji(String(t));
const acentos = (t) => (t.match(/[à-úÀ-Ú]/g) || []).length; // a grafia mais caprichada representa o grupo
function juntas(list) { // [texto, dono] -> grupos
  const l = [];
  for (const [t, i] of list) { const k = raiz(t), g = l.find((o) => o.k === k); if (!g) l.push({ k, t, by: [i] }); else { if (acentos(t) > acentos(g.t)) g.t = t; if (!g.by.includes(i)) g.by.push(i); } }
  for (const g of l) g.t = g.t[0].toUpperCase() + g.t.slice(1);
  return l;
}
module.exports = { raiz, juntas };
