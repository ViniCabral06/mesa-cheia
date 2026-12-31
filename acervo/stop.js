// Categorias do Stop: lê stop.txt. Cada grupo começa com "## "; uma categoria por linha; "+ " = fora do grupo Crianças.
const { readFileSync } = require('fs'), { join } = require('path');
const CHAVES = { 'Clássicas': 'classicas', Comida: 'comida', 'Casa e rua': 'casa', Mundo: 'mundo', Cultura: 'cultura', Zoeira: 'zoeira', 'Da nossa mesa': 'mesa', Adultas: 'adultas' }; // a cor e o desenho de cada um ficam na tela
const GRUPOS = [];
for (const l of readFileSync(join(__dirname, 'stop.txt'), 'utf8').split(/\r?\n/)) {
  if (l.startsWith('## ')) { const nome = l.slice(3).trim(); GRUPOS.push({ k: CHAVES[nome], nome, l: [] }); }
  else if (l.trim()) { const adult = l.startsWith('+ '); GRUPOS.at(-1).l.push({ t: l.slice(adult ? 2 : 0).trim(), ...(adult && { adult }) }); }
}
const TODAS = new Map(GRUPOS.flatMap((g) => g.l.map((o) => [o.t, o])));
// conjuntos de 8 para quem não quer escolher uma por uma
const PRONTAS = {
  classico: ['Nome de pessoa', 'Animal', 'Cidade', 'Cor', 'Fruta', 'Objeto', 'Profissão', 'Comida'],
  zoeira: ['Desculpa para faltar', 'Motivo de briga', 'Coisa que fede', 'Presente ruim', 'Nome de cachorro', 'Coisa que some em casa', 'Superpoder inútil', 'Nome de grupo de zap'],
  familia: ['Nome de pessoa', 'Animal', 'Comida de festa', 'Coisa da cozinha', 'Brinquedo', 'Personagem de desenho', 'Parente ou vizinho', 'Mania de alguém da mesa'],
};
module.exports = { GRUPOS, TODAS, PRONTAS };
