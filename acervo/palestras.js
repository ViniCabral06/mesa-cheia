// Apresentação às cegas: lê palestras.txt. Cada tema tem 6 partes na ordem da história, com 2 versões prontas de cada uma.
const { readFileSync } = require('fs'), { join } = require('path');
const PARTES = ['capa', 'prova', 'grafico', 'antes', 'depo', 'passos'], PRONTAS = [];
for (const l of readFileSync(join(__dirname, 'palestras.txt'), 'utf8').split(/\r?\n/)) {
  if (l.startsWith('# ')) { PRONTAS.push({ t: l.slice(2).trim(), partes: PARTES.map(() => []) }); continue; }
  const m = /^(\w+): (.*)$/.exec(l); if (!m) continue;
  const [a, b, c, d] = m[2].split(' | ').map((x) => x.trim());
  const s = {
    capa: { kind: 'capa', cap: a, t1: a, t2: b }, prova: { kind: 'prova', art: a, cap: b }, grafico: { kind: 'grafico', cap: a, t1: a, bars: [b, c, d] },
    antes: { kind: 'antes_depois', art: a, t1: b, art2: c, t2: d, cap: `${b} → ${d}` }, depo: { kind: 'depoimento', cap: `“${a}”`, t1: a, t2: b }, passos: { kind: 'passos', cap: `Plano: ${a}`, steps: [a, b, c] },
  }[m[1]];
  PRONTAS.at(-1).partes[PARTES.indexOf(m[1])].push(s);
}
module.exports = { PRONTAS };
