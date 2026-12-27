// Contatinho: lê contatinho.txt. "+ " = fora do grupo Crianças.
const { readFileSync } = require('fs'), { join } = require('path');
const SEC = {}; let k = '';
for (const l of readFileSync(join(__dirname, 'contatinho.txt'), 'utf8').split(/\r?\n/)) {
  if (l.startsWith('## ')) SEC[k = l.slice(3).trim()] = []; else if (l.trim()) SEC[k].push(l.trim());
}
const adulto = (l) => l.startsWith('+ ') ? { t: l.slice(2), adult: true } : { t: l };
module.exports = { BOAS: SEC.boas.map(adulto), BANDEIRAS: SEC.bandeiras.map(adulto), DEPOIS: SEC.depois.map(adulto), BIOS: SEC.bios, NOMES: Object.fromEntries(SEC.nomes.map((l) => [l[0], l.slice(2).split('|')])) };
