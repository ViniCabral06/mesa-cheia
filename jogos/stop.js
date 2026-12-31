/* Stop! (a Adedonha): a mesa escolhe as categorias, sai uma letra e todos escrevem ao mesmo tempo. */
const { GRUPOS, TODAS, PRONTAS } = require('../acervo/stop');

const MAX = 12, MINIMO = 4, TAM = 28;

module.exports = (f) => {
  const { clean, norm, shuffle, clamp } = f;
  const porNome = new Map([...TODAS.keys()].map((t) => [norm(t), t]));
  const kids = (packs) => f.valid(packs).includes('criancas');
  const pode = (t, crianca) => !(crianca && TODAS.get(t)?.adult);
  const unicas = (l) => { const ja = new Set(); return l.filter((t) => { const k = norm(t) || t; return !ja.has(k) && ja.add(k); }); };
  // inventada igual a uma da biblioteca vira a da biblioteca, com a grafia de lá
  const inventa = (t) => { const c = typeof t === 'string' ? clean(t, TAM) : ''; return porNome.get(norm(c)) || (norm(c) ? c[0].toUpperCase() + c.slice(1) : ''); };
  const daEstante = (l, crianca) => unicas((Array.isArray(l) ? l : []).filter((t) => typeof t === 'string' && TODAS.has(t) && pode(t, crianca)));
  const estante = (crianca) => GRUPOS.map((g) => ({ k: g.k, nome: g.nome, l: g.l.map((o) => o.t).filter((t) => pode(t, crianca)) })).filter((g) => g.l.length);
  // o que faltar vem do conjunto Clássico e, se ainda faltar, das outras clássicas
  const completa = (l, n) => unicas([...l, ...shuffle(PRONTAS.classico), ...shuffle(GRUPOS[0].l.map((o) => o.t))]).slice(0, Math.max(n, l.length));

  const cota = (r) => Math.max(2, Math.ceil(r.cfg.stopN / r.r.ids.length));
  function lista(r) { r.phase = 'sto_lista'; }

  const padrao = { stopQuem: 'mesa', stopCats: PRONTAS.classico, stopNossas: [], stopN: 8, stopLetras: 'faceis', stopTempo: 90 };
  return {
    kind: 'stop', nome: 'Stop!', min: 3, tut: 4,
    timed: [], results: [], auto: ['sto_escolhe'],
    cfgPadrao: padrao,
    cfg(atual, c) {
      const um = (k, l) => l.includes(c[k]) ? c[k] : atual[k], crianca = kids(c.packs === undefined ? atual.packs : c.packs);
      const ditas = unicas((Array.isArray(c.stopNossas) ? c.stopNossas : atual.stopNossas).slice(0, 40).map(inventa).filter(Boolean));
      const nossas = ditas.filter((t) => !TODAS.has(t)).slice(0, MAX);
      const cats = daEstante([...(Array.isArray(c.stopCats) ? c.stopCats : atual.stopCats), ...ditas], crianca).slice(0, MAX - nossas.length);
      return { stopQuem: um('stopQuem', ['mesa', 'host']), stopCats: cats, stopNossas: nossas, stopN: clamp(c.stopN, MINIMO, MAX, atual.stopN), stopLetras: um('stopLetras', ['faceis', 'todas']), stopTempo: um('stopTempo', [60, 90, 120, 0]) };
    },
    // o que quem comanda precisa na sala, antes de começar
    sala: (r, me) => me.id === f.boss(r) ? { estante: estante(kids(r.cfg.packs)), stoNovo: Object.keys(padrao).every((k) => JSON.stringify(r.cfg[k] ?? padrao[k]) === JSON.stringify(padrao[k])) } : {},
    start(r, list, ids) {
      const antes = r.r; // vazio só quando a partida começa; rodada refeita não pede as categorias de novo
      if (!antes) r.stopVale = null;
      r.r = { ids, delta: {}, marcas: {}, pronto: {} };
      if (r.stopVale) return lista(r);
      if (r.cfg.stopQuem === 'host') {
        const crianca = kids(r.cfg.packs);
        r.stopVale = completa([...daEstante(r.cfg.stopCats, crianca), ...r.cfg.stopNossas], MINIMO);
        return lista(r);
      }
      for (const i of ids) if (antes?.marcas?.[i]) r.r.marcas[i] = antes.marcas[i]; // chegou alguém no meio da escolha: o pedido dos outros continua
      r.phase = 'sto_escolhe';
    },
    close: {
      sto_escolhe(r) {
        const votos = new Map();
        for (const i of r.r.ids) for (const t of r.r.marcas[i] || []) { const k = norm(t) || t; votos.set(k, { t: votos.get(k)?.t || t, n: (votos.get(k)?.n || 0) + 1 }); }
        r.stopVale = completa(shuffle([...votos.values()]).sort((a, b) => b.n - a.n).slice(0, r.cfg.stopN).map((o) => o.t), r.cfg.stopN);
        lista(r);
      },
      sto_lista() {},
    },
    done(r, i) {
      const x = r.r;
      return r.phase === 'sto_escolhe' ? !!x.marcas[i] : !!x.pronto[i];
    },
    acts: {
      sto_marca(r, p, m) {
        const x = r.r;
        if (r.phase !== 'sto_escolhe' || x.marcas[p.id]) return;
        const crianca = kids(r.cfg.packs), nova = inventa(m.nova);
        const l = unicas([...(nova && pode(nova, crianca) ? [nova] : []), ...daEstante(m.l, crianca)]).slice(0, cota(r));
        if (!l.length) return 'Escolha pelo menos uma categoria.';
        x.marcas[p.id] = l;
      },
    },
    view(r, me) {
      const x = r.r;
      if (r.phase === 'sto_escolhe') return { estante: estante(kids(r.cfg.packs)), cota: cota(r), meu: x.marcas[me.id] || null };
      return { cats: r.stopVale.map((t) => ({ t, by: x.ids.filter((i) => x.marcas[i]?.some((o) => norm(o) === norm(t))) })) };
    },
    bot(r, b, acts) {
      if (r.phase === 'sto_escolhe') return acts.sto_marca(r, b, { l: shuffle([...TODAS.keys()].filter((t) => !TODAS.get(t).adult)).slice(0, cota(r)) });
    },
  };
};
