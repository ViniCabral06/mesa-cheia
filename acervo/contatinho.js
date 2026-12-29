// Contatinho: lê contatinho.txt. Qualidade e defeito precisam ser de gente de verdade (“eu conheço alguém assim”); absurdo fica só para os seres de seres.js. "+ " = fora do grupo Crianças. {o ex|a ex} = o texto muda com quem está solteiro (homem|mulher): quem quer uma mulher solteira já namorou mulheres. As terminadas em m e f só saem para par homem ou par mulher, então podem ter “dele” e “sozinha”. As terminadas em 55 só saem para pretendentes raros, com mais de 55 anos.
const { readFileSync } = require('fs'), { join } = require('path');
const SEC = {}; let k = '';
for (const l of readFileSync(join(__dirname, 'contatinho.txt'), 'utf8').split(/\r?\n/)) {
  if (l.startsWith('## ')) SEC[k = l.slice(3).trim()] = []; else if (l.trim()) SEC[k].push(l.trim());
}
const adulto = (l) => l.startsWith('+ ') ? { t: l.slice(2), adult: true } : { t: l };
module.exports = { BOASG: { m: SEC.boasm.map(adulto), f: SEC.boasf.map(adulto) }, BANDEIRASG: { m: SEC.bandeirasm.map(adulto), f: SEC.bandeirasf.map(adulto) }, BOAS55: SEC.boas55.map(adulto), BANDEIRAS55: SEC.bandeiras55.map(adulto), BOAS: SEC.boas.map(adulto), BANDEIRAS: SEC.bandeiras.map(adulto), DEPOIS: SEC.depois.map(adulto), BIOS: SEC.bios, NOMES: Object.fromEntries(SEC.nomes.map((l) => [l[0], l.slice(2).split('|')])) };
