/* Duas Verdades e uma Mentira: três frases sobre si, e a mesa caça a falsa. As ideias ficam em acervo/verdades.txt. */
const { readFileSync } = require('fs'), { join } = require('path');
const ESCREVE = 180, VOTA = 45, VOTA_CHEIA = 30, HISTORIA = 75; // segundos
const CHEIA = 8; // acima disso, o voto é mais curto
const FRASE = 80, SUGERE = 15, ENGANA = 3, SEM_VEZ = 2; // SEM_VEZ empata a partida: com 20 pessoas e 10 vezes, quem só vota vence metade delas
const VEZES = [6, 10, 0]; // quantas pessoas têm a vez; 0 é todo mundo

// começos de frase, um por linha; "+ " = fora do grupo Crianças
const IDEIAS = readFileSync(join(__dirname, '../acervo/verdades.txt'), 'utf8').split(/\r?\n/).filter((l) => l.trim()).map((l) => { const adult = l.startsWith('+ '); return { t: l.slice(adult ? 2 : 0).trim(), ...(adult && { adult }) }; });

const jogo = (f) => {
  const limpas = (l) => Array.from({ length: 3 }, (_, i) => Array.isArray(l) && typeof l[i] === 'string' ? f.clean(l[i], FRASE) : '');
  const qual = (v) => [0, 1, 2].includes(v) ? v : null;
  function recusa({ l, falsa }) {
    if (l.some((t) => !t)) return 'Escreva as três frases.';
    if (f.same(l[0], l[1]) || f.same(l[0], l[2]) || f.same(l[1], l[2])) return 'Duas frases estão iguais.';
    if (falsa === null) return 'Marque qual delas é a mentira.';
  }
  const ideias = (r) => f.shuffle(IDEIAS.filter((o) => !o.adult || !f.valid(r.cfg.packs).includes('criancas'))).slice(0, SUGERE).map((o) => o.t);

  function proxima(r) {
    const x = r.r;
    if (!x.fila.length) return fim(r);
    x.autor = x.fila.shift(); x.n++; x.votos = {}; x.ordem = f.shuffle([0, 1, 2]);
    r.phase = 'ver_vota'; f.due(r, x.ids.length > CHEIA ? VOTA_CHEIA : VOTA);
  }
  function fim(r) { f.pay(r); r.phase = 'ver_fim'; }

  return {
    kind: 'verdades', nome: 'Duas Verdades e uma Mentira', min: 3, tut: 3,
    timed: ['ver_escreve', 'ver_vota', 'ver_revela'], results: ['ver_fim'], tv: ['ver_fim'], auto: ['ver_escreve', 'ver_vota'],
    cfgPadrao: { verVezes: 10 },
    cfg: (atual, c) => ({ verVezes: VEZES.includes(c.verVezes) ? c.verVezes : atual.verVezes }),
    rodadas: () => 1,
    start(r, list, ids) {
      r.r = { ids, delta: Object.fromEntries(ids.map((i) => [i, 0])), ideias: Object.fromEntries(ids.map((i) => [i, ideias(r)])), ditas: {}, ok: {}, fila: [], sem: [], n: 0, hist: [], chutes: {}, tarde: {} };
      r.phase = 'ver_escreve'; f.due(r, ESCREVE);
    },
    close: {
      ver_escreve(r, mao) {
        const x = r.r;
        for (const i in x.ditas) if (recusa(x.ditas[i])) { if (!mao) delete x.ditas[i]; } // com o tempo esgotado, o que estava completo na tela vale
        const l = f.shuffle(x.ids.filter((i) => x.ditas[i] && !recusa(x.ditas[i])));
        if (!l.length) { if (mao) return 'Ninguém terminou as três frases ainda.'; x.nada = true; return fim(r); }
        // quantas partidas cada um espera a vez: quem espera há mais tempo sai na frente (sala antiga guardava só a lista)
        const antes = Array.isArray(r.verFalta) ? Object.fromEntries(r.verFalta.map((i) => [i, 1])) : r.verFalta || {}, vez = r.cfg.verVezes || l.length;
        const falta = r.verFalta = Object.fromEntries(Object.entries(antes).filter(([i]) => f.get(r, i)));
        l.sort((a, b) => (falta[b] || 0) - (falta[a] || 0));
        x.fila = l.slice(0, vez); x.sem = l.slice(vez);
        for (const i of x.fila) delete falta[i];
        for (const i of x.sem) { falta[i] = (falta[i] || 0) + 1; x.delta[i] += SEM_VEZ; }
        proxima(r);
      },
      ver_vota(r) {
        const x = r.r, falsa = x.ordem.indexOf(x.ditas[x.autor].falsa); let caiu = 0;
        for (const i in x.votos) {
          const ok = x.votos[i] === falsa; (x.chutes[i] ||= []).push(ok);
          if (ok) x.delta[i] += 2; else caiu++;
        }
        x.delta[x.autor] += Math.min(ENGANA, caiu);
        x.hist.push({ i: x.autor, mentira: x.ditas[x.autor].l[x.ditas[x.autor].falsa], caiu, de: Object.keys(x.votos).length });
        r.phase = 'ver_revela'; f.due(r, HISTORIA);
      },
      ver_revela: proxima,
    },
    done: (r, i) => r.phase === 'ver_escreve' ? !!r.r.ok[i] : r.phase === 'ver_vota' && (i === r.r.autor || i in r.r.votos),
    leave(r, pid) {
      const fica = f.tira(r, pid), x = r.r;
      if (fica && x.autor === pid && r.phase !== 'ver_escreve') { x.autor = null; proxima(r); }
      return fica;
    },
    // chegou no meio: se a mesa ainda escreve, escreve também; depois disso, só vota
    entra(r, pid) {
      const x = r.r; x.delta[pid] = 0; x.ideias[pid] = ideias(r);
      if (r.phase !== 'ver_escreve') x.tarde[pid] = true;
    },
    pays(x) {
      const ids = x.nada ? [] : x.ids.filter((i) => !x.tarde[i]), m = Math.min(...ids.map((i) => x.delta[i])), l = ids.filter((i) => x.delta[i] === m);
      return l.length < ids.length ? l : [];
    },
    note(r, tried) { for (const i in r.r.chutes) for (const ok of r.r.chutes[i]) tried(i, ok); },
    acts: {
      ver_diz(r, p, m) {
        const x = r.r, o = { l: limpas(m.l), falsa: qual(m.falsa) };
        if (r.phase !== 'ver_escreve') return;
        const nao = recusa(o); if (nao) return nao;
        x.ditas[p.id] = o; if (!x.ok[p.id]) f.clock(r, p); x.ok[p.id] = true;
      },
      ver_rasc(r, p, m) { // o que está na tela enquanto a pessoa digita
        const x = r.r;
        if (r.phase === 'ver_escreve' && !x.ok[p.id]) x.ditas[p.id] = { l: limpas(m.l), falsa: qual(m.falsa) };
        return f.QUIETO;
      },
      ver_muda(r, p) { if (r.phase === 'ver_escreve') delete r.r.ok[p.id]; },
      ver_chuta(r, p, { v, n }) {
        const x = r.r;
        if (r.phase !== 'ver_vota' || n !== x.n || p.id === x.autor || p.id in x.votos || qual(v) === null) return;
        x.votos[p.id] = v; f.clock(r, p);
      },
      ver_segue(r, p, { n }) { if (r.phase === 'ver_revela' && n === r.r.n && p.id === r.r.autor) proxima(r); },
    },
    view(r, me) {
      const x = r.r;
      if (r.phase === 'ver_escreve') return { meu: x.ditas[me.id] || null, ideias: x.ideias[me.id] || [], vezes: r.cfg.verVezes };
      if (r.phase === 'ver_fim') return { hist: x.hist, nada: !!x.nada, sem: x.sem || [], faro: Object.fromEntries(Object.entries(x.chutes).map(([i, l]) => [i, [l.filter(Boolean).length, l.length]])) };
      const v = { n: x.n, de: x.n + x.fila.length, autor: x.autor, frases: x.ordem.map((k) => x.ditas[x.autor].l[k]), meu: x.votos[me.id] ?? null, sem: !!x.sem?.includes(me.id) };
      return r.phase === 'ver_revela' ? { ...v, rufa: new Set(Object.values(x.votos)).size < 2 ? 1700 : undefined, falsa: x.ordem.indexOf(x.ditas[x.autor].falsa), votos: x.votos } : v;
    },
    bot(r, b, acts) {
      const x = r.r;
      if (r.phase === 'ver_escreve' && !x.ok[b.id]) return acts.ver_diz(r, b, { l: f.shuffle(x.ideias[b.id]).slice(0, 3).map((t, k) => `${t} ${['uma padaria', 'um pato', 'um casamento'][k]}`), falsa: f.rnd(3) });
      if (r.phase === 'ver_vota') return acts.ver_chuta(r, b, { n: x.n, v: f.rnd(3) });
      if (r.phase === 'ver_revela' && !f.rnd(3)) acts.ver_segue(r, b, { n: x.n });
    },
  };
};

module.exports = Object.assign(jogo, { IDEIAS, FRASE });
