/* Corrida de Cavalinho: cinco corredores que se empilham, e a mesa aposta neles ou atrapalha a pista. A partida é uma rodada só. */
const BICHOS = ['caramelo', 'pato', 'capivara', 'galinha', 'jegue'];
const CASAS = 16, FIM = CASAS + 1, N = 5; // casa 0 é a largada; 17, a chegada
const APOSTA = 25, PRIMEIRA = 40, LANCE = 1.4, PAGA = 12; // segundos; na primeira volta a mesa ainda está lendo

/* estado: uma lista por casa, de baixo para cima. Quem anda leva quem está em cima dele.
   Para a frente, entra por cima da pilha que encontrar; para trás, por baixo. Na largada, ninguém está empilhado. */
function anda(estado, corredor, casas) {
  const e = estado.map((l) => [...l]), de = e.findIndex((l) => l.includes(corredor)), at = e[de].indexOf(corredor);
  const vai = e[de].splice(at, de ? e[de].length : 1), para = Math.max(0, Math.min(FIM, de + casas));
  e[para] = casas < 0 ? [...vai, ...e[para]] : [...e[para], ...vai];
  return e;
}
const casaDe = (e, c) => e.findIndex((l) => l.includes(c));
const frente = (e) => e.findLast((l) => l.length).at(-1);

const jogo = (f) => {
  const livre = (x) => f.pick(BICHOS.filter((b) => !x.cor.some((o) => o.b === b)));
  function aposta(r) {
    const x = r.r;
    x.volta++; x.jog = {}; x.vai = {};
    r.phase = 'cor_aposta'; f.due(r, x.volta === 1 ? PRIMEIRA : APOSTA);
  }
  // a volta inteira sai daqui; o celular só anima os lances
  function larga(r) {
    const x = r.r, por = {};
    for (const [by, { tipo, v }] of Object.entries(x.jog)) if (tipo === 'casca' || tipo === 'turbo') (por[v] ||= []).push({ casa: v, tipo, by });
    x.pecas = Object.values(por).filter((l) => l.length === 1).flat(); x.nulas = Object.keys(por).filter((v) => por[v].length > 1).map(Number);
    x.antes = x.pista; x.lances = []; x.camp = null;
    for (const c of f.shuffle([...Array(N).keys()])) {
      const casas = 1 + f.rnd(3), de = casaDe(x.pista, c);
      let e = anda(x.pista, c, casas);
      const meio = casaDe(e, c), pilha = e[meio].slice(e[meio].indexOf(c)), p = x.pecas.find((o) => o.casa === meio); // um efeito por lance, sem cadeia
      if (p) e = anda(e, c, p.tipo === 'casca' ? -1 : 1);
      const para = casaDe(e, c);
      x.lances.push({ c, casas, de, meio, para, pilha, depois: e, ...(p && { peca: p.tipo, by: p.by }) });
      x.pista = e;
      if (para === FIM) { x.camp = frente(e); break; }
    }
    x.lider = frente(x.pista);
    r.phase = 'cor_corre'; f.due(r, (x.lances.length + 2) * LANCE);
  }
  const vale = (volta) => Math.max(2, 8 - 2 * (volta - 1));
  function conta(r) {
    const x = r.r, certos = x.ids.filter((i) => x.jog[i]?.tipo === 'volta' && x.jog[i].v === x.lider).length;
    x.ganho = {};
    for (const i of x.ids) {
      const { tipo, v } = x.jog[i] || {};
      x.ganho[i] = tipo === 'volta' ? (v !== x.lider ? -1 : certos === 1 ? 5 : 3) : x.lances.filter((l) => l.by === i).length;
      if (tipo === 'volta') x.palpites[i].push(v === x.lider);
      x.pts[i] = Math.max(0, x.pts[i] + x.ganho[i]);
    }
    if (x.camp === null) { r.phase = 'cor_paga'; f.due(r, PAGA); return; }
    x.premio = {};
    for (const i of x.ids) {
      const a = x.finais[i];
      if (a) { x.premio[i] = a.c === x.camp ? vale(a.volta) : -1; x.palpites[i].push(a.c === x.camp); }
      x.delta[i] = x.pts[i] = Math.max(0, x.pts[i] + (x.premio[i] || 0));
    }
    f.pay(r); r.phase = 'cor_fim';
  }

  return {
    kind: 'corrida', nome: 'Corrida de Cavalinho', min: 3, tut: 4,
    timed: ['cor_aposta', 'cor_corre', 'cor_paga'], results: ['cor_fim'], tv: ['cor_fim'], auto: ['cor_aposta', 'cor_paga'],
    rodadas: () => 1,
    start(r, list, ids) {
      const ja = r.corJa || [], gente = [...f.shuffle(ids.filter((i) => !ja.includes(i))), ...f.shuffle(ids.filter((i) => ja.includes(i)))].slice(0, N);
      const cor = f.shuffle([...gente.map((p) => ({ p })), ...f.shuffle(BICHOS).slice(0, N - gente.length).map((b) => ({ b }))]);
      r.corJa = gente;
      const zero = (v) => Object.fromEntries(ids.map((i) => [i, v()]));
      r.r = { ids, delta: {}, cor, pista: Array.from({ length: FIM + 1 }, (_, i) => i ? [] : [0, 1, 2, 3, 4]), volta: 0, finais: {}, pts: zero(() => 0), palpites: zero(() => []) };
      aposta(r);
    },
    close: { cor_aposta: larga, cor_corre: conta, cor_paga: aposta },
    done: (r, i) => r.phase === 'cor_aposta' ? !!r.r.jog[i] : r.phase === 'cor_paga' && !!r.r.vai[i],
    leave(r, pid) { // quem corria vira bicho, e as apostas nele continuam valendo
      const x = r.r, c = x.cor.findIndex((o) => o.p === pid);
      if (c >= 0) x.cor[c] = { b: livre(x) };
      for (const o of [...(x.lances || []), ...(x.pecas || [])]) if (o.by === pid) o.by = null;
      return f.tira(r, pid);
    },
    // chegou no meio: começa com 0. Com a conta da volta na tela, não segura a mesa
    entra(r, pid) {
      const x = r.r;
      x.pts[pid] = 0; x.palpites[pid] = []; (x.tarde ||= {})[pid] = true;
      if (r.phase === 'cor_paga') x.vai[pid] = true;
    },
    pays(x) { // quem entrou tarde teve menos voltas: não paga
      const ids = x.ids.filter((i) => !x.tarde?.[i]), m = Math.min(...ids.map((i) => x.delta[i])), l = ids.filter((i) => x.delta[i] === m);
      return l.length < ids.length ? l : [];
    },
    note(r, tried) { for (const i of r.r.ids) for (const ok of r.r.palpites[i]) tried(i, ok); },
    acts: {
      cor_joga(r, p, m) {
        const x = r.r, { tipo, v } = m;
        if (r.phase !== 'cor_aposta' || x.jog[p.id] || (m.n !== undefined && m.n !== x.volta) || !Number.isInteger(v)) return;
        if (tipo === 'volta' || tipo === 'final') {
          if (v < 0 || v >= N || (tipo === 'final' && x.finais[p.id])) return;
          if (tipo === 'final') x.finais[p.id] = { c: v, volta: x.volta };
        } else if ((tipo !== 'casca' && tipo !== 'turbo') || v < 2 || v > CASAS || x.pista[v].length) return;
        x.jog[p.id] = { tipo, v }; f.clock(r, p);
      },
      cor_vai(r, p, m) { if (r.phase === 'cor_paga' && (m.n === undefined || m.n === r.r.volta)) r.r.vai[p.id] = true; },
    },
    view(r, me) {
      const x = r.r, corre = r.phase === 'cor_corre';
      const v = { volta: x.volta, cor: x.cor, pista: corre ? x.antes : x.pista, pts: x.pts, meu: x.jog[me.id] || null, final: x.finais[me.id] || null, vale: vale(x.volta) };
      if (r.phase === 'cor_aposta') return v;
      Object.assign(v, { pecas: x.pecas, nulas: x.nulas, lances: x.lances });
      if (corre) return v;
      const fim = r.phase === 'cor_fim';
      return { ...v, lider: x.lider, ganho: x.ganho, jogs: Object.fromEntries(Object.entries(x.jog).map(([i, o]) => [i, o.tipo === 'final' && !fim && i !== me.id ? { tipo: 'final' } : o])), ...(fim && { camp: x.camp, finais: x.finais, premio: x.premio }) };
    },
    bot(r, b, acts) {
      const x = r.r;
      if (r.phase === 'cor_paga') return acts.cor_vai(r, b, {});
      if (r.phase !== 'cor_aposta' || x.jog[b.id]) return;
      const t = f.rnd(6), perto = [...Array(8).keys()].map((k) => casaDe(x.pista, f.rnd(N)) + 1 + k % 4).filter((c) => c > 1 && c <= CASAS && !x.pista[c].length);
      if (t < 2 && perto.length) return acts.cor_joga(r, b, { tipo: t ? 'turbo' : 'casca', v: f.pick(perto) });
      acts.cor_joga(r, b, { tipo: t === 2 && !x.finais[b.id] ? 'final' : 'volta', v: f.rnd(N) });
    },
  };
};

module.exports = Object.assign(jogo, { anda });
