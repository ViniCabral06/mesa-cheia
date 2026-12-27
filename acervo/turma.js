// Conteúdo de turma.js: lê turma.txt. Cada seção começa com "## "; uma entrada por linha; "+ " = fora do grupo Crianças.
const { readFileSync } = require('fs'), { join } = require('path');
const S = {};
let now;
for (const l of readFileSync(join(__dirname, 'turma.txt'), 'utf8').split(/\r?\n/)) {
  if (l.startsWith('## ')) now = S[l.slice(3).trim()] = [];
  else if (l.trim() && !l.startsWith('# ')) { const adult = l.startsWith('+ '); now.push({ t: l.slice(adult ? 2 : 0).trim(), ...(adult && { adult }) }); }
}
const par = (t, sep) => { const i = t.indexOf(sep); return [t.slice(0, i).trim(), t.slice(i + sep.length).trim()]; };
module.exports = {
  MARIA: S.maria.map((x) => { const [t, l] = par(x.t, '='); return { ...x, t, nao: l.split(',').map((o) => o.trim()) }; }), // pergunta = respostas proibidas, as óbvias demais
  DUPLA: S.dupla, QUEIMADA: S.queimada, CRIMES: S.crimes,
  TRACO: S.traco.map((x) => { const [cat, t] = par(x.t, '='); return { ...x, cat, t }; }),
  FICHA: S.ficha.map((x) => { const [q, l] = par(x.t, '='); return { ...x, t: q, ops: l.split('|').map((o) => { const [op, pista] = par(o, '>'); return { op, pista }; }) }; }), // pergunta = opção > pista | opção > pista
};
