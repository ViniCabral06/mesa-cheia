// Controles da Central de Comando: lê central.txt. "artigo Nome = Liga | Desliga" é chave, um verbo só é botão, e "Coloque em #" é roda.
const { readFileSync } = require('fs'), { join } = require('path');
const CONTROLES = [];
for (const l of readFileSync(join(__dirname, 'central.txt'), 'utf8').split(/\r?\n/)) {
  if (!l.trim() || l.startsWith('#')) continue;
  const [, art, nome, v] = l.match(/^(o|a) (.+?) = (.+)$/) || [], verbos = v?.split(' | ');
  if (!nome || verbos.length > 2) throw new Error(`central.txt: não entendi "${l}"`);
  CONTROLES.push({ nome, art, verbos, tipo: verbos.length === 2 ? 'chave' : v.includes('#') ? 'roda' : 'botao' });
}
module.exports = { CONTROLES };
