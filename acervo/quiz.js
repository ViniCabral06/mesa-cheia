// Perguntas e temas do Quiz do Casarão: lê quiz.txt. Em "# perguntas", "pergunta = certa / errada / errada / errada | fonte"; em "# corredor", "tema = +faz parte, -não faz | fonte". "+ " no começo da linha = fora do grupo Crianças.
const { readFileSync } = require('fs'), { join } = require('path');
const PERGUNTAS = [], CORREDOR = [];
let parte = '', assunto = '';
for (const l of readFileSync(join(__dirname, 'quiz.txt'), 'utf8').split(/\r?\n/)) {
  if (l.startsWith('## ')) { assunto = l.slice(3).trim(); continue; }
  if (l.startsWith('# ')) { parte = l.slice(2).trim(); continue; }
  const [, mais, q, resto, fonte] = l.match(/^(\+ )?(.+?) = (.+) \| (\S+)$/) || [], adult = mais && { adult: true };
  if (q && parte === 'perguntas') { const [v, ...m] = resto.split(' / '); PERGUNTAS.push({ q, v, m, assunto, fonte, ...adult }); }
  else if (q && parte === 'corredor') CORREDOR.push({ tema: q, itens: resto.split(', ').map((i) => ({ txt: i.slice(1), ok: i[0] === '+' })), fonte, ...adult });
  else if (l.trim()) throw new Error(`quiz.txt: não entendi "${l}"`);
}
module.exports = { PERGUNTAS, CORREDOR };
