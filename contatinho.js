// Contatinho: as amigas viram cupidos. Regras aqui, cartas em acervo/contatinho.txt e telas em public/contatinho.js.
// Fases: ct_monta (duas qualidades) > ct_sabota (uma bandeira vermelha no par de outra) > ct_desfile (vender, depois defender) > ct_escolhe > ct_match
const { BOAS, BANDEIRAS, DEPOIS, BIOS, NOMES } = require('./acervo/contatinho');
const CLIMA = ['Casar amanhã cedo', 'Só um beijo e tchau', 'Dividir o aluguel', 'Fazer ciúme em alguém', 'Companhia para o casamento da prima', 'Alguém que a minha mãe aprove', 'Uma história para contar', 'Viajar no feriado', 'Um colo e um brigadeiro', 'Dançar até o chão', 'Sossego e rede', 'Uma confusão das boas'];
module.exports = ({ pick, shuffle, rnd, get, valid, online, unheard, played, pay, clock, later }) => {
  const KINDS = ['contatinho'], RESULTS = ['ct_match'], TIMED = ['ct_monta', 'ct_sabota', 'ct_desfile', 'ct_escolhe'], MAX = 5;
  const T = { ct_monta: 70, ct_sabota: 45, ct_desfile: 35, ct_escolhe: 60 };
  const mine = (r, p, ...ph) => r.kind === 'contatinho' && ph.includes(r.phase) && r.r.ids.includes(p.id);
  function arm(r) {
    const x = r.r, k = x.k; if (x.end - Date.now() < 2000) x.end = Date.now() + 2000;
    later(r, x.end - Date.now(), () => { if (r.r === x && x.k === k && TIMED.includes(r.phase)) close[r.phase](r); });
  }
  function due(r) { const x = r.r; x.end = Date.now() + T[r.phase] * 1000; x.k = (x.k || 0) + 1; arm(r); }
  function cartas(r, list, n, not = []) { // o que a mesa já viu volta por último
    const ok = list.filter((c) => !(c.adult && valid(r.cfg.packs).includes('criancas'))), out = [];
    while (out.length < n) { const c = pick(unheard(r, ok.filter((o) => !out.includes(o.t) && !not.includes(o.t)), (o) => o.t)).t; out.push(c); }
    for (const c of out) played(r, c); return out;
  }
  function contatinho(r, list, ids) {
    const vez = (i) => get(r, i).solta || 0, m = Math.min(...ids.map(vez)), sol = pick(ids.filter((i) => vez(i) === m)); get(r, sol).solta = vez(sol) + 1;
    const cup = shuffle(ids.filter((i) => i !== sol)), faz = cup.slice(0, MAX), resto = cup.slice(MAX); // mesa grande: quem não monta um par sabota
    const usa = []; r.r = {
      ids, sol, faz, sab: {}, clima: shuffle(CLIMA).slice(0, 4), quer: null, par: get(r, sol).ctPar || null, mao: {}, escolha: {}, trocou: {}, ruins: {}, flag: {}, cand: {}, ordem: shuffle(faz), di: 0, passo: 0, reac: {}, aposta: {}, delta: {},
    };
    // cada par é sabotado por exatamente uma pessoa, que nunca é a dona dele
    const x = r.r; faz.forEach((f, k) => { x.sab[f] = resto[k] || faz[(k + 1) % faz.length]; });
    if (resto.length && resto.length < faz.length) { const sobra = faz.slice(resto.length); if (sobra.length > 1) sobra.forEach((f, k) => { x.sab[f] = sobra[(k + 1) % sobra.length]; }); else x.sab[sobra[0]] = faz[0]; }
    for (const f of faz) { x.mao[f] = cartas(r, BOAS, 5, usa); usa.push(...x.mao[f]); }
    r.phase = 'ct_monta'; due(r);
  }
  function fechaMonta(r) {
    const x = r.r, us = []; x.quer ||= pick(x.clima); x.par ||= 'mix';
    for (const f of x.faz) {
      x.escolha[f] ||= shuffle(x.mao[f]).slice(0, 2);
      const g = x.par === 'mix' ? pick(['m', 'f']) : x.par, nome = pick(NOMES[g].filter((n) => !us.includes(n))); us.push(nome);
      x.cand[f] = { nome, g, idade: 22 + rnd(24), km: 1 + rnd(40), bio: pick(BIOS), s: rnd(1e6) };
      x.ruins[f] = cartas(r, BANDEIRAS, 4, Object.values(x.ruins).flat());
    }
    r.phase = 'ct_sabota'; due(r);
  }
  function fechaSabota(r) { const x = r.r; for (const f of x.faz) x.flag[f] ||= pick(x.ruins[f]); x.di = 0; x.passo = 0; r.phase = 'ct_desfile'; due(r); }
  function anda(r) { // vender o par, depois explicar a bandeira vermelha
    const x = r.r;
    if (!x.passo) x.passo = 1; else { x.passo = 0; x.di++; }
    if (x.di >= x.ordem.length) { r.phase = 'ct_escolhe'; } due(r);
  }
  function fim(r) {
    const x = r.r; x.match ||= pick(x.faz); x.bloq ||= pick(x.faz.filter((f) => f !== x.match)); x.end = 0;
    for (const i of x.ids) x.delta[i] = (i === x.match ? 3 : 0) + (x.sab[x.bloq] === i ? 2 : 0) + (x.aposta[i] === x.match ? 1 : 0);
    x.depois = cartas(r, DEPOIS, 1)[0]; pay(r); r.phase = 'ct_match';
  }
  const close = { ct_monta: fechaMonta, ct_sabota: fechaSabota, ct_desfile: anda, ct_escolhe: fim };
  function isDone(r, i) {
    const x = r.r; if (!x || !x.ids.includes(i)) return true;
    if (r.phase === 'ct_monta') return i === x.sol ? !!x.quer && !!x.par : !x.faz.includes(i) || !!x.escolha[i];
    if (r.phase === 'ct_sabota') return x.faz.every((f) => x.sab[f] !== i || x.flag[f]);
    if (r.phase === 'ct_desfile') return i !== x.ordem[x.di];
    if (r.phase === 'ct_escolhe') return i === x.sol ? !!x.match && !!x.bloq : !!x.aposta[i];
    return false;
  }
  function done(r) { if (['ct_monta', 'ct_sabota', 'ct_escolhe'].includes(r.phase) && r.r.ids.every((i) => isDone(r, i))) close[r.phase](r); }
  return {
    KINDS, RESULTS, TIMED, has: (k) => k === 'contatinho', start: { contatinho }, settle() {}, done: isDone, next: () => false, arm, auto: done, few: () => '',
    force: (r) => close[r.phase]?.(r),
    leave(r, pid) {
      const x = r.r; if (pid === x.sol || x.faz.includes(pid) || x.ids.length <= 3) return false;
      x.ids = x.ids.filter((i) => i !== pid); for (const f of x.faz) if (x.sab[f] === pid) x.sab[f] = pick(x.faz.filter((o) => o !== f)); delete x.aposta[pid]; return true;
    },
    note(r, tried) { const x = r.r; for (const i in x.aposta) tried(i, x.aposta[i] === x.match); },
    PAYS: { contatinho: (x) => [x.bloq] },
    acts: {
      ctQuero(r, p, m) { const x = r.r; if (!mine(r, p, 'ct_monta') || p.id !== x.sol) return; if (x.clima.includes(m.quer)) x.quer = m.quer; if (['mix', 'm', 'f'].includes(m.par)) { x.par = m.par; p.ctPar = m.par; } done(r); },
      ctMonta(r, p, m) {
        const x = r.r, l = [...new Set(Array.isArray(m.l) ? m.l : [])].filter((c) => x.mao?.[p.id]?.includes(c));
        if (!mine(r, p, 'ct_monta') || !x.faz.includes(p.id) || x.escolha[p.id] || l.length !== 2) return; x.escolha[p.id] = l; clock(r, p); done(r);
      },
      ctTroca(r, p) { const x = r.r; if (!mine(r, p, 'ct_monta') || !x.mao[p.id] || x.escolha[p.id] || x.trocou[p.id]) return; x.trocou[p.id] = true; x.mao[p.id] = cartas(r, BOAS, 5, Object.values(x.mao).flat()); },
      ctSabota(r, p, m) { const x = r.r, f = m.f; if (!mine(r, p, 'ct_sabota') || x.sab[f] !== p.id || x.flag[f] || !x.ruins[f].includes(m.c)) return; x.flag[f] = m.c; clock(r, p); done(r); },
      ctAnda(r, p, m) { const x = r.r; if (mine(r, p, 'ct_desfile') && x.ordem[x.di] === p.id && m.at === x.di * 2 + x.passo) anda(r); },
      ctReac(r, p, m) { const x = r.r, c = x.ordem?.[x.di]; if (!mine(r, p, 'ct_desfile') || c === p.id || !['a', 'f'].includes(m.v)) return; (x.reac[c] ||= {})[p.id] = m.v; },
      ctEscolhe(r, p, m) {
        const x = r.r; if (!mine(r, p, 'ct_escolhe') || !x.faz.includes(m.f)) return;
        if (p.id !== x.sol) { if (m.f !== p.id && !x.aposta[p.id]) { x.aposta[p.id] = m.f; done(r); } return; }
        if (!x.match) { x.match = m.f; if (x.faz.length === 2) x.bloq = x.faz.find((f) => f !== m.f); } else if (!x.bloq && m.f !== x.match) x.bloq = m.f;
        done(r);
      },
    },
    view(r, me) {
      const x = r.r, ph = r.phase, eu = me.id, v = { sol: x.sol, faz: x.faz, quer: x.quer, climaS: x.clima, par: eu === x.sol ? x.par : null };
      if (TIMED.includes(ph)) Object.assign(v, { ms: Math.max(0, x.end - Date.now()), tempo: T[ph] });
      if (ph === 'ct_monta') Object.assign(v, { mao: x.mao[eu] || null, escolhi: x.escolha[eu] || null, trocou: !!x.trocou[eu] });
      const ficha = (f, flag) => ({ f, ...x.cand[f], boas: x.escolha[f], flag: flag ? x.flag[f] : null, sab: flag ? x.sab[f] : null });
      if (ph === 'ct_sabota') { v.meus = x.faz.filter((f) => x.sab[f] === eu && !x.flag[f]).map((f) => ({ ...ficha(f), ruins: x.ruins[f] })); v.meu = x.faz.includes(eu) ? ficha(eu) : null; }
      if (ph === 'ct_desfile') { const f = x.ordem[x.di]; Object.assign(v, { on: f, di: x.di, passo: x.passo, total: x.ordem.length, ficha: ficha(f, !!x.passo), reac: x.reac[f] || {} }); }
      if (ph === 'ct_escolhe' || ph === 'ct_match') v.fichas = x.ordem.map((f) => ficha(f, true));
      if (ph === 'ct_escolhe') Object.assign(v, { aposta: x.aposta[eu] || null, match: eu === x.sol ? x.match || null : null });
      if (ph === 'ct_match') Object.assign(v, { match: x.match, bloq: x.bloq, apostas: x.aposta, depois: x.depois, delta: x.delta });
      return v;
    },
  };
};
