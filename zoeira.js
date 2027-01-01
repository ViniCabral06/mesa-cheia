// Nem que a Vaca Tussa, Mentira Deslavada, Duvido!, Bomba-Relógio, Tribunal da Mesa e Sem Querer Querendo: as regras.
// Mesma forma de novos.js e times.js; as telas ficam em public/zoeira.js e o conteúdo em papos.js.
const { NUMEROS, FATOS_LOUCOS, RAROS, DESAFIOS, TEMAS_BOMBA, CRIMES, PENAS } = require('./papos');
const { FRASES_Q, CARTAS_Q } = require('./acervo/querendo');

module.exports = ({ pick, shuffle, rnd, clean, same, get, clamp, valid, online, tableOrder, unheard, played, pay, clock, boss, later }) => {
  const KINDS = ['vaca', 'mentira', 'duvido', 'bomba', 'tribunal', 'querendo'];
  const RESULTS = ['tossiu', 'verdade', 'provou', 'bum', 'sentenca', 'perola'];
  const MIN = { tribunal: 4 }, NO = { tribunal: 'Tribunal da Mesa' };
  const TIMED = ['sera', 'prova', 'pavio', 'promotor', 'advogado', 'combina'];
  const PROVA = 30, CADA = 25, COMBINA = 75, FALA = 60, MAO = 6, TOP = { vaca: 9999999, duvido: 60 };
  const kids = (r) => valid(r.cfg.packs).includes('criancas');
  function fresh(r, list, key) { // o que esta mesa já ouviu só volta quando a lista acabar
    const got = pick(unheard(r, list.filter((x) => !(x.adult && kids(r))), key));
    played(r, key(got)); return got;
  }
  const text = (x) => x.t;
  // a próxima pessoa da mesa, em ordem; pula quem está com a tela apagada, se houver outra
  function after(r, i, not = []) {
    const o = r.r.order, k = o.indexOf(i), l = [...o.slice(k + 1), ...o.slice(0, k + 1)].filter((j) => j !== i && !not.includes(j));
    return l.find((j) => online(get(r, j))) || l[0] || i;
  }
  const someone = (r, ids) => { const here = ids.filter((i) => online(get(r, i))); return pick(here.length ? here : ids); };
  function due(r, sec) { // relógio que sobrevive a um reinício do servidor
    const x = r.r; x.end = Date.now() + sec * 1000; x.k = (x.k || 0) + 1; arm(r);
  }
  function arm(r) {
    const x = r.r, k = x.k;
    if (x.end - Date.now() < 2000) x.end = Date.now() + 2000;
    later(r, x.end - Date.now(), () => { if (r.r === x && x.k === k && TIMED.includes(r.phase)) ring[r.phase](r); });
  }
  const ring = { sera: closeSera, prova: (r) => closeProof(r, false), pavio: boom, promotor: atrapalha, advogado: evidence, combina: toAccuse };

  /* ---------- lances: Nem que a Vaca Tussa e Duvido! ---------- */
  function lances(r, ids, extra) {
    const order = tableOrder(r, ids), last = r.first && ids.includes(r.first) ? r.first : null; // quem perdeu a última começa
    r.r = { ids, order, cur: last || someone(r, ids), bids: [], delta: {}, ...extra };
    r.phase = 'lance';
  }
  const vaca = (r, list, ids) => lances(r, ids, { q: fresh(r, NUMEROS, (x) => x.q) });
  const duvido = (r, list, ids) => lances(r, ids, { tema: fresh(r, DESAFIOS, (x) => x.t).t });
  function doubt(r, by) {
    const x = r.r, bid = x.bids.at(-1); x.by = by; x.who = bid.by; x.n = bid.n;
    if (r.kind === 'duvido') { // sobe ao palco; um terceiro conta e o resto palpita
      const rest = x.ids.filter((i) => i !== x.who && i !== by); x.juiz = rest.length ? someone(r, rest) : by;
      x.bets = {}; x.conta = 0; r.phase = 'palco'; return;
    }
    x.bets = {}; r.phase = 'sera'; due(r, 15); done(r); // quem não está na disputa palpita antes de a resposta sair
  }
  function closeSera(r) {
    const x = r.r, by = x.by;
    x.ok = x.n <= x.q.n; x.mosca = x.n === x.q.n; x.quase = x.ok && !x.mosca && x.q.n >= 20 && x.n >= x.q.n * 0.95; x.perdeu = x.ok ? by : x.who;
    for (const i of x.ids) x.delta[i] = i === x.perdeu ? 0 : i === (x.ok ? x.who : by) ? (x.mosca || x.quase ? 3 : 2) : x.bets[i] === (x.ok ? 'nao' : 'sim') ? 1 : 0;
    r.first = x.perdeu; pay(r); r.phase = 'tossiu';
  }
  function closeProof(r, ok) {
    const x = r.r; x.ok = ok; x.perdeu = ok ? x.by : x.who;
    for (const i of x.ids) x.delta[i] = i === x.who ? (ok ? 3 : 0) : i === x.by ? (ok ? 0 : 3) : i === x.juiz ? 1 : x.bets[i] === (ok ? 'sim' : 'nao') ? 1 : 0;
    r.first = x.perdeu; pay(r); r.phase = 'provou';
  }

  /* ---------- Mentira Deslavada ---------- */
  const caps = (t, model) => { const f = [...t]; f[0] = model === model.toLowerCase() || model[0] === model[0].toLowerCase() ? f[0].toLowerCase() : f[0].toUpperCase(); return f.join(''); }; // a maiúscula não pode entregar qual é a verdadeira
  function mentira(r, list, ids) {
    r.r = { ids, f: fresh(r, r.cfg.mentModo === 'dicionario' ? RAROS : FATOS_LOUCOS, (x) => x.q), says: {}, opts: [], votes: {}, delta: {} };
    r.phase = 'inventa';
  }
  function toPick(r) { // junta mentiras iguais, limita a lista e completa com mentiras prontas
    const x = r.r, l = [];
    for (const i of shuffle(Object.keys(x.says))) { const twin = l.find((o) => same(o.t, x.says[i])); if (twin) twin.by.push(i); else l.push({ t: x.says[i], by: [i] }); }
    const lies = l.slice(0, 8);
    for (const t of shuffle(x.f.m)) if (lies.length < 3 && !lies.some((o) => same(o.t, t))) lies.push({ t, by: [] });
    x.opts = shuffle([{ t: x.f.v, by: [], v: true }, ...lies]); x.votes = {}; r.phase = 'escolhe';
  }
  function closePick(r) {
    const x = r.r;
    for (const i of x.ids) x.delta[i] = 0;
    for (const i in x.votes) { const o = x.opts[x.votes[i]]; if (o.v) x.delta[i] += 2; else for (const j of o.by) if (x.ids.includes(j)) x.delta[j]++; }
    pay(r); r.phase = 'verdade';
  }

  /* ---------- Bomba-Relógio ---------- */
  const jeito = (t) => t.split(' ').slice(0, 2).join(' '); // "Coisas que tem na cozinha" e "Coisas que tem na rua" soam iguais: não saem seguidos
  function theme(r) { const l = TEMAS_BOMBA.filter((x) => jeito(x.t) !== r.jeito), t = fresh(r, l, (x) => x.t).t; r.jeito = jeito(t); return t; }
  function bomba(r, list, ids) {
    const order = tableOrder(r, ids);
    r.r = { ids, order, tema: theme(r), cur: r.first && ids.includes(r.first) ? r.first : someone(r, ids), n: 0, t0: 0, delta: {} };
    r.phase = 'acende';
  }
  function light(r) { r.r.t0 = Date.now(); r.phase = 'pavio'; due(r, 14 + rnd(Math.min(46, 18 + r.r.ids.length * 4))); }
  function boom(r) {
    const x = r.r; x.perdeu = x.cur; r.first = x.cur;
    for (const i of x.ids) x.delta[i] = i === x.cur ? 0 : 1;
    pay(r); r.phase = 'bum';
  }

  /* ---------- Tribunal da Mesa ---------- */
  function tribunal(r, list, ids) {
    const least = (l, k) => { const m = Math.min(...l.map((i) => get(r, i)[k] || 0)); const i = someone(r, l.filter((j) => (get(r, j)[k] || 0) === m)); get(r, i)[k] = m + 1; return i; }; // os papéis passam por todo mundo
    const reu = least(ids, 'reu'), prom = least(ids.filter((i) => i !== reu), 'prom'), eq = r.cfg.juriModo !== 'solo' && ids.length >= 5, alone = !eq && ids.length < 6; // em equipes: dois acusam, e o réu fala junto com quem defende
    const adv = alone ? reu : least(ids.filter((i) => i !== reu && i !== prom), 'adv');
    const prom2 = eq ? least(ids.filter((i) => ![reu, prom, adv].includes(i)), 'prom') : null;
    r.r = { ids, crime: fresh(r, CRIMES, (x) => x.t).t, reu, prom, adv, prom2, eq, ready: [], votes: {}, delta: {} };
    r.phase = 'denuncia';
  }
  const jury = (x) => x.ids.filter((i) => i !== x.reu && i !== x.prom && i !== x.adv && i !== x.prom2);
  const quemFala = (x, ph) => ph === 'advogado' ? (x.eq && x.volta ? x.reu : x.adv) : x.eq && x.volta && ph === 'promotor' ? x.prom2 : x.prom;
  // acusação, defesa, réplica e tréplica: a primeira fala traz 3 fatos, e a segunda, os outros. Sempre na ordem escrita, cada um pior que o anterior
  const ATE = 3, caso = (x, k) => x[k] ||= CRIMES.find((c) => c.t === x.crime)?.[k] || [];
  const teto = (x, k) => x.volta ? caso(x, k).length : Math.min(ATE, caso(x, k).length), falas = (x, k) => Math.max(1, x.volta ? caso(x, k).length - ATE : teto(x, k));
  function combine(r) { // em equipes, os dois lados veem os fatos antes de falar e têm tempo para combinar
    const x = r.r; x.fi = teto(x, 'favor'); x.pi = teto(x, 'provas'); x.ready = []; r.phase = 'combina'; due(r, x.volta ? COMBINA - 20 : COMBINA);
  }
  function abrir(r) { const x = r.r; x.volta = 0; x.pi = x.fi = 0; if (x.eq) combine(r); else toAccuse(r); }
  function toAccuse(r) { const x = r.r; if (x.eq) { r.phase = 'promotor'; due(r, FALA); return; } x.fi = x.volta ? Math.min(ATE, caso(x, 'favor').length) : 0; r.phase = 'promotor'; atrapalha(r); }
  function atrapalha(r) { const x = r.r; if (x.fi >= teto(x, 'favor')) return toDefense(r); x.fi++; due(r, CADA); } // fatos a favor do réu, que atrapalham a acusação
  function toDefense(r) { const x = r.r; if (x.eq) { r.phase = 'advogado'; due(r, FALA); return; } x.pi = x.volta ? Math.min(ATE, caso(x, 'provas').length) : 0; r.phase = 'advogado'; evidence(r); }
  function evidence(r) { const x = r.r; if (x.pi >= teto(x, 'provas')) return endDefense(r); x.pi++; due(r, CADA); } // fatos contra o réu, que atrapalham a defesa
  function endDefense(r) { const x = r.r; if (x.volta) return toJury(r); x.volta = 1; if (x.eq) combine(r); else toAccuse(r); }
  function toJury(r) { r.r.votes = {}; r.phase = 'juri'; }
  function closeTrial(r) {
    const x = r.r, v = Object.values(x.votes), c = v.filter((k) => k === 'c').length, i0 = v.length - c;
    x.culpa = c > i0; x.placar = [c, i0]; if (x.culpa) x.pena = fresh(r, PENAS, text).t; // empate: na dúvida, inocente
    for (const i of x.ids) x.delta[i] = i === x.prom || i === x.prom2 ? (x.culpa ? 3 : 0) : i === x.adv || (x.eq && i === x.reu) ? (x.culpa ? 0 : 3) : i === x.reu ? (x.culpa ? 0 : 1) : x.votes[i] && c !== i0 && (x.votes[i] === 'c') === x.culpa ? 1 : 0;
    pay(r); r.phase = 'sentenca';
  }

  /* ---------- Sem Querer Querendo ---------- */
  const from = (r, bank) => valid(r.cfg.packs).filter((k) => k !== 'geral' && bank[k]).map((k) => bank[k]);
  function deal(r, p, not = []) { // completa a mão: dois terços do grupo da mesa, um terço geral; ninguém tem a mesma carta
    p.mao ||= [];
    const held = new Set([...not, ...r.players.flatMap((q) => q.mao || [])]), ok = (x) => !held.has(x.t) && !(x.adult && kids(r));
    const own = from(r, CARTAS_Q).flat().filter(ok), all = CARTAS_Q.geral.filter(ok);
    while (p.mao.length < MAO) {
      const l = (p.mao.length % 3 && own.length) || !all.length ? own : all; if (!l.length) break;
      const c = pick(unheard(r, l, text)); l.splice(l.indexOf(c), 1); p.mao.push(c.t);
    }
  }
  function querendo(r, list, ids) {
    const packs = [FRASES_Q.geral, ...from(r, FRASES_Q)].map((l) => l.filter((x) => !(x.adult && kids(r)))), novo = packs.map((l) => ({ l, n: unheard(r, l, text) })).filter((x) => x.n.length);
    const minL = Math.min(...ids.map((i) => get(r, i).leitor || 0)), leitor = someone(r, ids.filter((i) => (get(r, i).leitor || 0) === minL));
    get(r, leitor).leitor = minL + 1;
    r.r = { ids, leitor, q: fresh(r, pick(novo).l, text).t, says: {}, novas: {}, trocou: {}, opts: [], votes: {}, delta: {} };
    for (const p of list) deal(r, p);
    r.phase = 'completa';
  }
  function toBest(r) { // embaralha sem dono; em mesa pequena entra uma carta da sorte
    const x = r.r, l = [];
    for (const i of shuffle(Object.keys(x.says))) { const twin = l.find((o) => same(o.t, x.says[i])); if (twin) twin.by.push(i); else l.push({ t: x.says[i], by: [i], nova: !!x.novas[i] }); }
    if (!l.length) return void skipBest(r);
    if (x.ids.length < 6) { const held = r.players.flatMap((p) => p.mao || []), c = CARTAS_Q.geral.filter((o) => !(o.adult && kids(r)) && !held.includes(o.t) && !l.some((e) => same(e.t, o.t))); if (c.length) l.push({ t: fresh(r, c, text).t, by: [] }); }
    x.opts = shuffle(l); x.votes = {}; r.phase = 'prefere';
  }
  function skipBest(r) { for (const i of r.r.ids) r.r.delta[i] = 0; r.phase = 'perola'; }
  function closeBest(r) {
    const x = r.r, n = x.opts.map(() => 0);
    for (const i of x.ids) x.delta[i] = 0;
    for (const i in x.votes) { n[x.votes[i]]++; for (const j of x.opts[x.votes[i]].by) if (x.ids.includes(j)) x.delta[j]++; }
    const top = Math.max(...n);
    x.top = top ? n.flatMap((k, i) => k === top ? [i] : []) : [];
    for (const k of x.top) for (const j of x.opts[k].by) if (x.ids.includes(j)) x.delta[j] += x.opts[k].nova ? 2 : 1; // mais votada (+1) e escrita na hora ganha bônus (+1)!
    pay(r); r.phase = 'perola';
  }

  /* ---------- o que o servidor chama ---------- */
  const close = {
    lance: (r) => { const x = r.r, b = x.bids.at(-1); x.cur = after(r, x.cur, b ? [b.by] : []); }, // pular a vez de quem sumiu
    sera: closeSera, palco: (r) => { r.phase = 'prova'; due(r, PROVA); }, prova: (r) => closeProof(r, false),
    inventa: toPick, escolhe: closePick, acende: light, pavio: (r) => { pass(r); }, denuncia: abrir, combina: toAccuse, promotor: toDefense, advogado: endDefense, juri: closeTrial, completa: toBest, prefere: closeBest,
  };
  function pass(r) { const x = r.r; x.prev = x.cur; x.cur = after(r, x.cur); x.n++; }
  function isDone(r, i) {
    const x = r.r;
    switch (r.phase) {
      case 'lance': case 'acende': case 'pavio': return i !== x.cur;
      case 'palco': return i === x.by || i === x.juiz || (i !== x.who && !!x.bets[i]);
      case 'sera': return i === x.by || i === x.who || !!x.bets[i];
      case 'prova': return i !== x.who;
      case 'inventa': return !!x.says[i];
      case 'completa': return !!x.says[i];
      case 'escolhe': case 'prefere': return x.votes[i] !== undefined;
      case 'denuncia': case 'promotor': return i !== quemFala(x, r.phase);
      case 'combina': return jury(x).includes(i) || x.ready.includes(i);
      case 'advogado': return i !== quemFala(x, r.phase);
      case 'juri': return !jury(x).includes(i) || !!x.votes[i];
    }
    return false;
  }
  const done = (r) => { if (['sera', 'inventa', 'escolhe', 'juri', 'combina', 'completa', 'prefere'].includes(r.phase) && r.r.ids.every((i) => isDone(r, i))) close[r.phase](r); };
  const mine = (r, p, ...ph) => KINDS.includes(r.kind) && ph.includes(r.phase) && r.r?.ids.includes(p.id);
  return {
    KINDS, RESULTS, MIN, TIMED, has: (k) => KINDS.includes(k), start: { vaca, mentira, duvido, bomba, tribunal, querendo }, settle() {}, done: isDone, next: () => false, arm, auto: done,
    few: (r, n) => MIN[r.kind] && n < MIN[r.kind] ? `${NO[r.kind]} precisa de pelo menos ${MIN[r.kind]} pessoas.` : '',
    force: (r) => close[r.phase]?.(r),
    leave(r, pid) { // devolve false quando a rodada precisa recomeçar
      const x = r.r;
      if (r.kind === 'tribunal' && ([x.reu, x.prom, x.adv, x.prom2].includes(pid) || x.ids.length <= MIN.tribunal)) return false;
      if ((r.kind === 'vaca' || r.kind === 'duvido') && (x.bids.at(-1)?.by === pid || [x.who, x.by, x.juiz].includes(pid))) return false;
      if (x.cur === pid) x.cur = after(r, pid, x.bids?.length ? [x.bids.at(-1).by] : []);
      x.ids = x.ids.filter((i) => i !== pid); if (x.order) x.order = x.order.filter((i) => i !== pid);
      for (const o of [x.votes, x.says, x.bets, x.delta]) if (o) delete o[pid];
      return true;
    },
    note(r, tried, count) {
      const x = r.r;
      if (r.kind === 'vaca') { tried(x.who, x.ok); tried(x.by, !x.ok); }
      if (r.kind === 'duvido') { tried(x.who, x.ok); tried(x.by, !x.ok); for (const i in x.bets) tried(i, x.bets[i] === (x.ok ? 'sim' : 'nao')); }
      if (r.kind === 'mentira') for (const i in x.votes) { const o = x.opts[x.votes[i]]; tried(i, !!o.v); for (const j of o.by) count(r, j, 'enganou'); }
    },
    PAYS: {
      vaca: (x) => [x.perdeu], duvido: (x) => [x.perdeu], bomba: (x) => [x.perdeu], tribunal: (x) => [x.culpa ? x.reu : x.prom],
      mentira: (x) => { const low = Math.min(...x.ids.map((i) => x.delta[i])), l = x.ids.filter((i) => x.delta[i] === low); return l.length < x.ids.length ? l : []; },
      querendo: (x) => { const low = Math.min(...x.ids.map((i) => x.delta[i])), l = x.ids.filter((i) => x.delta[i] === low); return l.length < x.ids.length ? l : []; },
    },
    acts: {
      lance(r, p, m) { // sobe o número; "at" evita lance atrasado
        const x = r.r;
        if (!mine(r, p, 'lance') || x.cur !== p.id || m.at !== x.bids.length) return;
        const n = Number(m.n), low = x.bids.at(-1)?.n || 0, top = x.q?.u === 'por cento' ? 100 : TOP[r.kind];
        if (!Number.isInteger(n) || n < 1) return 'Diga um número inteiro.';
        if (n <= low) return `Tem que ser mais que ${low}.`;
        const min = r.kind === 'vaca' && low ? Math.min(top, low + Math.max(1, Math.ceil(low / 10))) : low + 1; // subir de 1 em 1 travava a mesa
        if (n < min) return `Suba mais: diga ${min.toLocaleString('pt-BR')} ou mais.`;
        if (n > top) return 'Calma! Esse número não vale.';
        x.bids.push({ by: p.id, n }); x.cur = after(r, p.id, [p.id]); clock(r, p);
      },
      naovai(r, p, m) { const x = r.r; if (mine(r, p, 'lance') && x.cur === p.id && x.bids.length && m.at === x.bids.length) doubt(r, p.id); },
      palpita(r, p, m) { const x = r.r; if (mine(r, p, 'sera') && ![x.who, x.by].includes(p.id) && ['sim', 'nao'].includes(m.v)) { x.bets[p.id] = m.v; return done(r); } if (!mine(r, p, 'palco') || [x.who, x.by, x.juiz].includes(p.id) || !['sim', 'nao'].includes(m.v)) return; x.bets[p.id] = m.v; },
      subiu(r, p) { if (mine(r, p, 'palco') && r.r.who === p.id) close.palco(r); },
      conta(r, p, m) { // quem conta marca cada resposta; se sumir, quem comanda assume
        const x = r.r;
        if (!mine(r, p, 'prova') || !(p.id === x.juiz || (boss(r) === p.id && p.id !== x.who && !online(get(r, x.juiz))))) return;
        x.conta = Math.max(0, x.conta + (m.v === -1 ? -1 : 1)); if (x.conta >= x.n) closeProof(r, true);
      },
      inventa(r, p, m) {
        const x = r.r;
        if (!mine(r, p, 'inventa') || x.says[p.id]) return;
        const t = clean(m.text, 40).replace(/[\s.!?]+$/, ''); if (!t) return 'Escreva a sua mentira.';
        if (same(t, x.f.v)) return 'Essa é a verdade! Agora invente uma mentira.';
        x.says[p.id] = caps(t, x.f.v); clock(r, p); done(r);
      },
      escolhe(r, p, m) {
        const x = r.r, v = clamp(m.v, 0, x?.opts?.length - 1, null);
        if (!mine(r, p, 'escolhe') || v === null || x.votes[p.id] !== undefined || x.opts[v].by.includes(p.id)) return;
        x.votes[p.id] = v; clock(r, p); done(r);
      },
      completa(r, p, m) { // uma carta da mão ou uma escrita na hora
        const x = r.r;
        if (!mine(r, p, 'completa') || x.says[p.id]) return;
        if (m.text !== undefined) {
          const t = clean(m.text, 45).replace(/[\s.!?]+$/, ''); if (!t) return 'Escreva a sua carta.';
          x.says[p.id] = t; x.novas[p.id] = true;
        } else {
          const t = (p.mao || []).find((c) => c === m.v); if (!t) return;
          x.says[p.id] = t; p.mao = p.mao.filter((c) => c !== t); played(r, t);
        }
        clock(r, p); done(r);
      },
      trocamao(r, p) { const x = r.r; if (!mine(r, p, 'completa') || x.says[p.id] || x.trocou[p.id]) return; const old = p.mao; x.trocou[p.id] = true; p.mao = []; deal(r, p, old); }, // as devolvidas não voltam na mesma hora
      prefere(r, p, m) {
        const x = r.r, v = clamp(m.v, 0, x?.opts?.length - 1, null);
        if (!mine(r, p, 'prefere') || v === null || x.votes[p.id] !== undefined || x.opts[v].by.includes(p.id)) return;
        x.votes[p.id] = v; clock(r, p); done(r);
      },
      acende(r, p) { if (mine(r, p, 'acende') && r.r.cur === p.id) light(r); },
      passa(r, p, m) { const x = r.r; if (mine(r, p, 'pavio') && x.cur === p.id && m.at === x.n) pass(r); },
      papel(r, p, m) { // quem comanda escolhe os papéis antes da acusação; se a pessoa já tem papel, os dois trocam
        const x = r.r, ks = x.eq ? ['reu', 'prom', 'adv', 'prom2'] : ['reu', 'prom', 'adv'], k = m.k, id = m.id;
        if (r.kind !== 'tribunal' || r.phase !== 'denuncia' || boss(r) !== p.id || !ks.includes(k) || !x.ids.includes(id) || x[k] === id) return;
        const era = Object.fromEntries(ks.map((q) => [q, x[q]])), so = x.adv === x.reu; // so: o réu se defende sozinho
        const n = { ...era, [k]: id };
        if (x.eq) { const o = ks.find((q) => era[q] === id); if (o) n[o] = era[k]; }
        else if (k === 'reu') { if (era.prom === id) n.prom = era.reu; if (so) n.adv = id; else if (era.adv === id) n.adv = era.reu; }
        else if (k === 'prom') { if (era.reu === id) n.reu = era.prom; if (era.adv === id) n.adv = era.prom; }
        else if (era.prom === id) n.prom = so ? someone(r, jury(x)) : era.adv;
        for (const q of ks) { // a conta de quem já teve cada papel acompanha a troca
          const conta = (o, d) => { const g = !(q === 'adv' && o.adv === o.reu) && get(r, o[q]); const c = q === 'prom2' ? 'prom' : q; if (g) g[c] = Math.max(0, (g[c] || 0) + d); };
          conta(era, -1); conta(n, 1);
        }
        Object.assign(x, n);
      },
      combinado(r, p) { const x = r.r; if (!mine(r, p, 'combina') || jury(x).includes(p.id) || x.ready.includes(p.id)) return; x.ready.push(p.id); done(r); },
      sessao(r, p, m) { // quem fala abre e encerra a própria vez
        const x = r.r;
        if (!mine(r, p, 'denuncia', 'promotor', 'advogado') || m.at !== r.phase || p.id !== quemFala(x, r.phase)) return;
        close[r.phase](r);
      },
      juri(r, p, m) { const x = r.r; if (!mine(r, p, 'juri') || !jury(x).includes(p.id) || x.votes[p.id] || !['c', 'i'].includes(m.v)) return; x.votes[p.id] = m.v; clock(r, p); done(r); },
    },
    view(r, me) {
      const x = r.r, ph = r.phase, v = { delta: RESULTS.includes(ph) ? x.delta : undefined }, end = RESULTS.includes(ph);
      if (ph === 'sera') Object.assign(v, { ms: Math.max(0, x.end - Date.now()), tempo: 15, alvo: x.n, myBet: x.bets[me.id] || null });
      if (['prova', 'promotor', 'advogado', 'combina'].includes(ph)) Object.assign(v, { ms: Math.max(0, x.end - Date.now()) + (x.eq ? 0 : ph === 'advogado' ? (teto(x, 'provas') - x.pi) * CADA * 1000 : ph === 'promotor' ? (teto(x, 'favor') - x.fi) * CADA * 1000 : 0), tempo: ph === 'prova' ? PROVA : ph === 'combina' ? COMBINA - (x.volta ? 20 : 0) : x.eq ? FALA : falas(x, ph === 'advogado' ? 'provas' : 'favor') * CADA });
      if (r.kind === 'vaca' || r.kind === 'duvido') {
        Object.assign(v, { cur: x.cur, bids: x.bids, who: x.who || null, by: x.by || null });
        if (r.kind === 'vaca') { v.q = x.q.q; v.u = x.q.u; if (end) Object.assign(v, { certa: x.q.n, ok: x.ok, mosca: x.mosca, quase: !!x.quase, perdeu: x.perdeu, bets: x.bets }); } // a resposta só viaja no fim
        else {
          v.tema = x.tema;
          if (ph !== 'lance') Object.assign(v, { alvo: x.n, juiz: x.juiz, conta: x.conta, myBet: x.bets[me.id] || null });
          if (end) Object.assign(v, { ok: x.ok, perdeu: x.perdeu, bets: x.bets });
        }
      } else if (r.kind === 'mentira') {
        v.q = x.f.q; v.said = x.says[me.id] || null;
        if (ph === 'escolhe') { v.opts = x.opts.map((o) => ({ t: o.t, own: o.by.includes(me.id) })); v.my = x.votes[me.id] ?? null; }
        if (end) Object.assign(v, { opts: x.opts, votes: x.votes, v: x.f.v });
      } else if (r.kind === 'querendo') {
        v.q = x.q; v.leitor = x.leitor || null; v.said = x.says[me.id] || null;
        if (ph === 'completa') { v.mao = x.ids.includes(me.id) ? me.mao : []; v.trocou = !!x.trocou[me.id]; }
        if (ph === 'prefere') { v.opts = x.opts.map((o) => ({ t: o.t, own: o.by.includes(me.id) })); v.my = x.votes[me.id] ?? null; }
        if (end) Object.assign(v, { opts: x.opts, votes: x.votes, top: x.top || [] });
      } else if (r.kind === 'bomba') {
        Object.assign(v, { cur: x.cur, n: x.n, prev: x.prev || null, tema: ph === 'acende' ? null : x.tema, ha: x.t0 ? Date.now() - x.t0 : 0, perdeu: x.perdeu || null }); // a hora da explosão nunca vai para o celular
      } else {
        const ve = ph === 'sentenca' || (x.ids.includes(me.id) && !jury(x).includes(me.id)); // o júri só sabe o que as equipes contam: os fatos aparecem para ele depois da sentença
        // em equipes, o último fato de cada leva é segredo: o que é contra o réu só a acusação sabe, e o que é a favor, só a defesa
        const lado = !x.eq || ph === 'sentenca' ? '' : [x.prom, x.prom2].includes(me.id) ? 'a' : 'd', seg = x.volta ? 4 : ATE - 1;
        const meus = (k, n, outro) => ve ? (x[k] || []).slice(0, n || 0).filter((t, i) => !(lado === outro && i === seg)) : [];
        Object.assign(v, {
          segredo: ve && lado ? (lado === 'a' ? x.provas : x.favor)?.[seg] || null : null,
          crime: x.crime, reu: x.reu, prom: x.prom, adv: x.adv, prom2: x.prom2 || null, eq: !!x.eq, on: quemFala(x, ph), jurado: jury(x).includes(me.id), jury: jury(x), my: x.votes[me.id] || null, volta: x.volta || 0,
          provas: meus('provas', x.pi, 'd'), nprovas: (x.provas || []).length, favor: meus('favor', x.fi, 'a'), nfavor: (x.favor || []).length, // os próximos fatos ficam em segredo
        });
        if (end) Object.assign(v, { culpa: x.culpa, placar: x.placar, pena: x.pena || null, votes: x.votes });
      }
      return v;
    },
  };
};
