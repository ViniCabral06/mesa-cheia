/* Fila do Boi: todos escolhem uma carta em segredo, e a sexta de cada fila leva o gado inteiro. A partida é uma mão só. */
const MAO = 8, CABE = 5, ESCOLHE = 30;
const PASSO = 0.9, TODAS = 8, FOLGA = 2.4; // segundos: por carta, no máximo para todas, e o que sobra para ver o fim

const bois = (c) => c === 55 ? 7 : c > 10 && c < 100 && c % 11 === 0 ? 5 : c % 10 === 0 ? 3 : c % 10 === 5 ? 2 : 1;
// uma carta de cada pedaço da lista, para a mão não sair só de um lado
const espalha = (f, l, n) => Array.from({ length: n }, (_, k) => { const de = Math.floor(k * l.length / n); return l[de + f.rnd(Math.floor((k + 1) * l.length / n) - de)]; });
const conta = (l) => l.reduce((a, c) => a + bois(c), 0);
// a carta vai para a fila cuja última é a maior abaixo dela. Não há nenhuma: leva a fila com menos bois
function poe(filas, carta) {
  const fim = filas.map((l) => l.at(-1)), perto = Math.max(...fim.filter((c) => c < carta)), achou = perto > 0;
  const fila = achou ? fim.indexOf(perto) : filas.map(conta).indexOf(Math.min(...filas.map(conta)));
  const levou = !achou || filas[fila].length >= CABE ? [...filas[fila]] : [];
  return { filas: filas.map((l, k) => k !== fila ? [...l] : levou.length ? [carta] : [...l, carta]), fila, levou };
}

const jogo = (f) => {
  function escolhe(r) {
    const x = r.r;
    x.vez++; x.esc = {};
    if (x.vez === MAO) return entram(r); // com uma carta só, não há o que escolher
    r.phase = 'boi_escolhe'; f.due(r, ESCOLHE);
  }
  function entram(r) {
    const x = r.r;
    for (const i of x.ids) { x.esc[i] ??= Math.min(...x.maos[i]); x.maos[i] = x.maos[i].filter((c) => c !== x.esc[i]); }
    x.filasAntes = x.filas; x.boisAntes = { ...x.bois };
    x.lances = x.ids.map((by) => ({ by, c: x.esc[by] })).sort((a, b) => a.c - b.c);
    for (const l of x.lances) {
      const { filas, fila, levou } = poe(x.filas, l.c);
      l.fila = fila; l.bois = conta(levou); x.filas = filas; x.bois[l.by] += l.bois;
    }
    x.passo = Math.min(PASSO, TODAS / x.lances.length);
    r.phase = 'boi_mesa'; f.due(r, x.lances.length * x.passo + FOLGA);
  }
  function fim(r) {
    const x = r.r, m = Math.max(...x.ids.map((i) => x.bois[i]));
    for (const i of x.ids) x.delta[i] = m - x.bois[i];
    f.pay(r); r.phase = 'boi_fim';
  }

  return {
    kind: 'boi', nome: 'Fila do Boi', min: 3, tut: 4,
    timed: ['boi_escolhe', 'boi_mesa'], results: ['boi_fim'], tv: ['boi_fim'], auto: ['boi_escolhe'],
    rodadas: () => 1,
    start(r, list, ids) {
      const n = ids.length > 10 ? 6 : 4, topo = MAO * (ids.length + 1) + n, monte = f.shuffle(Array.from({ length: topo }, (_, i) => i + 1)); // uma mão fica de reserva, para quem chegar: só com números novos, essa pessoa teria apenas cartas altas
      r.r = { ids, delta: {}, vez: 0, topo, filas: monte.splice(0, n).map((c) => [c]), bois: Object.fromEntries(ids.map((i) => [i, 0])), maos: {} };
      for (const i of ids) r.r.maos[i] = monte.splice(0, MAO).sort((a, b) => a - b);
      escolhe(r);
    },
    close: { boi_escolhe: entram, boi_mesa: (r) => r.r.vez >= MAO ? fim(r) : escolhe(r) },
    done: (r, i) => r.phase === 'boi_escolhe' && !!r.r.esc[i],
    leave(r, pid) { // a carta já jogada fica na mesa
      for (const l of r.r.lances || []) if (l.by === pid) l.by = null;
      return f.tira(r, pid);
    },
    // chegou no meio: cartas que ninguém tem, e números novos se faltar; os bois são a média da mesa
    entra(r, pid) {
      const x = r.r, falta = MAO - x.vez + (r.phase === 'boi_escolhe' ? 1 : 0), outros = x.ids.filter((i) => i !== pid), media = (b) => Math.round(outros.reduce((a, i) => a + b[i], 0) / outros.length);
      const usadas = new Set([...x.filas, ...(x.filasAntes || []), ...Object.values(x.maos), (x.lances || []).map((l) => l.c)].flat());
      const livres = Array.from({ length: x.topo }, (_, i) => i + 1).filter((c) => !usadas.has(c));
      while (livres.length < falta) livres.push(++x.topo);
      x.maos[pid] = espalha(f, livres, falta); x.bois[pid] = media(x.bois); (x.tarde ||= {})[pid] = true;
      if (r.phase === 'boi_mesa') x.boisAntes[pid] = media(x.boisAntes);
    },
    pays(x) { // quem levou mais bois, menos quem entrou tarde
      const ids = x.ids.filter((i) => !x.tarde?.[i]), m = Math.max(...ids.map((i) => x.bois[i])), l = ids.filter((i) => x.bois[i] === m);
      return l.length < ids.length ? l : [];
    },
    acts: {
      boi_carta(r, p, { c, n }) {
        const x = r.r;
        if (r.phase !== 'boi_escolhe' || n !== x.vez || x.esc[p.id] || !x.maos[p.id].includes(c)) return;
        x.esc[p.id] = c; f.clock(r, p);
      },
    },
    view(r, me) {
      const x = r.r, v = { vez: x.vez, vezes: MAO, filas: x.filas, bois: x.bois, mao: x.maos[me.id] || [], eu: x.esc[me.id] || null };
      return r.phase === 'boi_mesa' ? { ...v, filas: x.filasAntes, bois: x.boisAntes, lances: x.lances, passo: x.passo * 1000 } : v;
    },
    bot(r, b, acts) { // prefere a carta que entra sem levar nada, mais perto da fila
      const x = r.r, mao = x.maos[b.id];
      if (r.phase !== 'boi_escolhe' || x.esc[b.id]) return;
      const boas = mao.map((c) => ({ c, ...poe(x.filas, c) })).filter((o) => !o.levou.length && o.filas[o.fila].length < CABE).sort((p, q) => (p.c - x.filas[p.fila].at(-1)) - (q.c - x.filas[q.fila].at(-1)));
      acts.boi_carta(r, b, { n: x.vez, c: boas.length && f.rnd(4) ? boas[0].c : f.pick(mao) });
    },
  };
};

module.exports = Object.assign(jogo, { bois, poe });
