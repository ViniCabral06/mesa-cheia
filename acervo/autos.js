// Tribunal da Mesa: lê historias.txt. Cada crime ("# ") tem 5 revelações ("- ") que caem na ordem escrita, cada uma pior que a anterior. "+ " = fora do grupo Crianças.
const { readFileSync } = require('fs'), { join } = require('path');
const CRIMES = [];
for (const l of readFileSync(join(__dirname, 'historias.txt'), 'utf8').split(/\r?\n/)) {
  if (l.startsWith('# ')) { const adult = l.startsWith('# + '); CRIMES.push({ t: l.slice(adult ? 4 : 2).trim(), ...(adult && { adult }), provas: [] }); }
  else if (l.startsWith('- ')) CRIMES.at(-1).provas.push(l.slice(2).trim());
}
module.exports = { CRIMES };
