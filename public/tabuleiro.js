'use strict';
/* Tabuleiro do Casarão: usado pelo servidor (regras) e pelo celular (desenho e animação). 7 colunas por 8 linhas; cada cômodo ocupa 2 x 2. */
const TAB = {
  W: 7, H: 8,
  salas: {
    cozinha: { nome: 'Cozinha', x: 0, y: 0, portas: ['2,1', '1,2'], tubo: 'adega' },
    fria: { nome: 'Câmara Fria', x: 5, y: 0, portas: ['4,1', '5,2'], tubo: 'horta' },
    despensa: { nome: 'Despensa', x: 0, y: 3, portas: ['2,3', '1,5'] },
    salao: { nome: 'Salão', x: 5, y: 3, portas: ['4,4', '5,2'] },
    horta: { nome: 'Horta', x: 0, y: 6, portas: ['2,6', '1,5'], tubo: 'fria' },
    adega: { nome: 'Adega', x: 5, y: 6, portas: ['4,6', '5,5'], tubo: 'cozinha' },
  },
  livre(x, y) { // corredor: a coluna do meio (menos o corpo) e as duas faixas que cruzam a casa
    if (x < 0 || y < 0 || x > 6 || y > 7 || (x === 3 && (y === 3 || y === 4))) return false;
    return (x >= 2 && x <= 4) || y === 2 || y === 5;
  },
  viz(n) {
    if (TAB.salas[n]) { const s = TAB.salas[n]; return s.tubo ? [...s.portas, s.tubo] : s.portas; }
    const [x, y] = n.split(',').map(Number), out = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([a, b]) => TAB.livre(a, b)).map((p) => p.join(','));
    for (const k in TAB.salas) if (TAB.salas[k].portas.includes(n)) out.push(k);
    return out;
  },
  alcance(de, passos) { // { destino: caminho }; cômodo é fim de linha
    const via = { [de]: [de] }, fila = [de];
    while (fila.length) {
      const n = fila.shift(), c = via[n];
      if (c.length > passos || (n !== de && TAB.salas[n])) continue;
      for (const v of TAB.viz(n)) if (!via[v]) { via[v] = [...c, v]; fila.push(v); }
    }
    return via;
  },
  corredor: [],
};
for (let y = 0; y < TAB.H; y++) for (let x = 0; x < TAB.W; x++) if (TAB.livre(x, y)) TAB.corredor.push(`${x},${y}`);
if (typeof module !== 'undefined') module.exports = TAB;
