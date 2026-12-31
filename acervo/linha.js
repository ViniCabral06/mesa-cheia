// Fatos da Linha do Tempo: lê linha.txt. Cada tema começa com "## "; uma linha por fato, "ano = texto | fonte"; "+ " = fora do grupo Crianças.
const { readFileSync } = require('fs'), { join } = require('path');
const CHAVES = { 'História': 'historia', Brasil: 'brasil', 'Invenções': 'invencoes', 'TV e cinema': 'tela', 'Futebol e esporte': 'esporte', 'Música': 'musica', 'Brinquedos e games': 'games', 'Comidas e marcas': 'comida' }; // a cor e o desenho de cada um ficam na tela
const TEMAS = [], FATOS = [];
for (const l of readFileSync(join(__dirname, 'linha.txt'), 'utf8').split(/\r?\n/)) {
  if (l.startsWith('## ')) { const nome = l.slice(3).trim(); TEMAS.push({ k: CHAVES[nome], nome }); continue; }
  const [, adult, ano, t, fonte] = l.match(/^(\+ )?(\d{4}) = (.+?) \| (\S+)$/) || [];
  if (ano) FATOS.push({ t, ano: Number(ano), tema: TEMAS.at(-1).k, fonte, ...(adult && { adult: true }) });
  else if (l.trim()) throw new Error(`linha.txt: não entendi "${l}"`);
}
module.exports = { TEMAS, FATOS };
