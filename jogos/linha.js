/* Linha do Tempo: a mesa toda recebe o mesmo fato, sem o ano, e cada um encaixa na própria linha. A partida é uma rodada só. */
const { TEMAS, FATOS } = require('../acervo/linha');

const CARTAS = 15, POE = 45, VIRA = 14; // segundos
const ALVOS = [5, 7, 10], CHAVES = TEMAS.map((o) => o.k);

// a carta entra na posição "at"; ano igual ao do vizinho vale dos dois lados
const cabe = (linha, at, ano) => (at === 0 || linha[at - 1].ano <= ano) && (at === linha.length || ano <= linha[at].ano);

const jogo = (f) => {
  // a fonte fica no servidor
  function sorteia(r) {
    const x = r.r, crianca = f.valid(r.cfg.packs).includes('criancas'), temas = r.cfg.linTemas;
    const livres = FATOS.filter((o) => !x.saiu.includes(o.t) && !(crianca && o.adult)), dosTemas = livres.filter((o) => !temas.length || temas.includes(o.tema));
    const { t, ano, tema } = f.pick(f.unheard(r, dosTemas.length ? dosTemas : livres, (o) => o.t));
    x.saiu.push(t); f.played(r, t);
    return { t, ano, tema };
  }
  function carta(r) {
    const x = r.r;
    x.n++; x.carta = sorteia(r); x.pos = {}; x.certo = {}; x.onde = {}; x.vai = {};
    r.phase = 'lin_poe'; f.due(r, POE);
  }
  const acaba = (r) => r.r.n >= CARTAS || r.r.ids.some((i) => r.r.linhas[i].length >= r.cfg.linAlvo);
  const tam = (x) => Object.fromEntries(x.ids.map((i) => [i, x.linhas[i].length]));
  // todo mundo começa com uma carta: linha de uma só não é a maior de ninguém
  const maior = (x) => { const m = Math.max(...x.ids.map((i) => x.linhas[i].length)); return m > 1 ? x.ids.filter((i) => x.linhas[i].length === m) : []; };
  function fim(r) {
    const x = r.r, topo = maior(x);
    for (const i of x.ids) x.delta[i] = x.linhas[i].length - 1 + (topo.includes(i) ? 3 : 0);
    f.pay(r); r.phase = 'lin_fim';
  }

  return {
    kind: 'linha', nome: 'Linha do Tempo', min: 3, tut: 3,
    timed: ['lin_poe', 'lin_vira'], results: ['lin_fim'], tv: ['lin_fim'], auto: ['lin_poe', 'lin_vira'],
    cfgPadrao: { linAlvo: 7, linTemas: [] },
    cfg(atual, c) {
      const l = CHAVES.filter((k) => (Array.isArray(c.linTemas) ? c.linTemas : atual.linTemas).includes(k));
      return { linAlvo: ALVOS.includes(c.linAlvo) ? c.linAlvo : atual.linAlvo, linTemas: l.length < CHAVES.length ? l : [] }; // vazio é todos
    },
    rodadas: () => 1,
    start(r, list, ids) {
      r.r = { ids, delta: {}, n: 0, saiu: [], linhas: {}, chutes: {} };
      for (const i of ids) { r.r.linhas[i] = [sorteia(r)]; r.r.chutes[i] = []; }
      carta(r);
    },
    close: {
      lin_poe(r) {
        const x = r.r;
        x.cedo = x.end - Date.now() > 500; // viraram sem esperar o relógio
        for (const i of x.ids) {
          const l = x.linhas[i], at = x.pos[i], jogou = at !== undefined, ok = jogou && cabe(l, at, x.carta.ano);
          let onde = ok ? at : 0;
          while (!cabe(l, onde, x.carta.ano)) onde++;
          x.certo[i] = ok; x.onde[i] = onde;
          if (jogou) x.chutes[i].push(ok);
          if (ok) l.splice(at, 0, x.carta);
        }
        r.phase = 'lin_vira'; f.due(r, VIRA);
      },
      lin_vira: (r) => acaba(r) ? fim(r) : carta(r),
    },
    // chegou no meio: ganha a primeira carta e já joga a atual. Com a carta virada, assiste até a próxima
    entra(r, pid) {
      const x = r.r;
      x.linhas[pid] = [sorteia(r)]; x.chutes[pid] = []; (x.tarde ||= {})[pid] = true;
      if (r.phase === 'lin_vira') x.vai[pid] = true;
    },
    done: (r, i) => r.phase === 'lin_poe' ? r.r.pos[i] !== undefined : !!r.r.vai[i],
    pays(x) {
      const ids = x.ids.filter((i) => !x.tarde?.[i]), m = Math.min(...ids.map((i) => x.linhas[i].length)), l = ids.filter((i) => x.linhas[i].length === m); // quem entrou tarde teve menos cartas
      return l.length < ids.length ? l : []; // todas do mesmo tamanho: ninguém paga
    },
    note(r, tried) { for (const i of r.r.ids) for (const ok of r.r.chutes[i]) tried(i, ok); },
    acts: {
      lin_poe(r, p, m) {
        const x = r.r;
        if (r.phase !== 'lin_poe' || m.n !== x.n || x.pos[p.id] !== undefined) return;
        if (!Number.isInteger(m.at) || m.at < 0 || m.at > x.linhas[p.id].length) return;
        x.pos[p.id] = m.at; f.clock(r, p);
      },
      lin_vai(r, p, m) { if (r.phase === 'lin_vira' && m.n === r.r.n) r.r.vai[p.id] = true; },
    },
    view(r, me) {
      const x = r.r, { t, tema, ano } = x.carta;
      if (r.phase === 'lin_fim') return { linhas: x.linhas, maior: maior(x) };
      const v = { n: x.n, nc: CARTAS, alvo: r.cfg.linAlvo, carta: { t, tema }, linha: x.linhas[me.id], meu: x.pos[me.id] ?? null, tam: tam(x) };
      if (r.phase !== 'lin_vira') return v;
      const jogou = (i) => i in x.certo; // quem entrou com a carta já virada fica de fora só desta
      return { ...v, tam: Object.fromEntries(Object.entries(v.tam).filter(([i]) => jogou(i))), ...(!jogou(me.id) && { fora: true }), ano, certo: x.certo, onde: x.onde[me.id], cedo: x.cedo, acaba: acaba(r) };
    },
    bot(r, b, acts) {
      const x = r.r, l = x.linhas[b.id];
      if (r.phase === 'lin_vira') return acts.lin_vai(r, b, { n: x.n });
      if (x.pos[b.id] !== undefined) return;
      const certas = Array.from({ length: l.length + 1 }, (_, at) => at).filter((at) => cabe(l, at, x.carta.ano));
      acts.lin_poe(r, b, { n: x.n, at: f.rnd(3) ? f.pick(certas) : f.rnd(l.length + 1) }); // erra de vez em quando, como gente
    },
  };
};

module.exports = Object.assign(jogo, { cabe });
