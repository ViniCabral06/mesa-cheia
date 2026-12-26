// Tribunal da Mesa: lê autos.txt. Cada crime ("# ") traz as próprias provas ("- "), para a prova absurda ficar sempre dentro da história. "+ " = só adultos.
const { readFileSync } = require('fs'), { join } = require('path');
const CRIMES = [];
for (const l of readFileSync(join(__dirname, 'autos.txt'), 'utf8').split(/\r?\n/)) {
  if (l.startsWith('# ')) { const adult = l.startsWith('# + '); CRIMES.push({ t: l.slice(adult ? 4 : 2).trim(), ...(adult && { adult }), provas: [] }); }
  else if (l.startsWith('- ')) CRIMES.at(-1).provas.push(l.slice(2).trim());
}
module.exports = { CRIMES };
