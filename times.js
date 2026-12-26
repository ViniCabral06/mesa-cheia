// Jogos de times (Agentes na Mesa, Palavra Proibida, Três Tempos, Infiltrado) e o Mata-mata do Cinema: as regras.
// Mesma forma de novos.js; as telas ficam em public/times.js e o conteúdo em cultura.js.
const { CHAVES, CHAVE_NOMES, AGENTES, PROIBIDAS, SINTONIAS, FATOS } = require('./cultura');
const { PACKS } = require('./temas');

module.exports = ({ pick, shuffle, rnd, id, clean, norm, same, get, clamp, valid, online, past, played, pay, clock, boss, later, toFinal }) => {
  const KINDS = ['agentes', 'proibida', 'tempos', 'infiltrado', 'chave'];
  const TEAMS = ['agentes', 'proibida', 'tempos', 'infiltrado'], WHOLE = ['agentes', 'proibida', 'tempos']; // WHOLE: quem vence a partida é o time inteiro
  const RESULTS = ['espiado', 'exposto', 'campeao'];
  const MIN = { agentes: 4, proibida: 4, tempos: 4, infiltrado: 6 };
  const NO = { agentes: 'Agentes na Mesa', proibida: 'Palavra Proibida', tempos: 'Três Tempos', infiltrado: 'Infiltrado' };
  const COLORS = ['vermelho', 'azul', 'verde', 'amarelo', 'rosa', 'laranja'], SIDES = ['a', 'b'];
  const DEF = { voltas: 2, vez: 1, tempo: 60, chave: 'filmes' };
  const cfg = (r, k) => r.cfg[k] ?? DEF[k];
  const other = (t) => t === 'a' ? 'b' : 'a';
  const kids = (r) => valid(r.cfg.packs).includes('criancas');
  // sorteia n itens que ainda não saíram nesta noite
  function many(r, list, n, key) {
    const old = new Set(past(r)), l = shuffle(list.filter((x) => !old.has(key(x)))), got = l.slice(0, n);
    if (got.length < n) got.push(...shuffle(list.filter((x) => !got.includes(x))).slice(0, n - got.length));
    for (const x of got) played(r, key(x));
    return got;
  }

  /* ---------- os times ---------- */
  const colors = (r) => r.cores ||= { a: 'vermelho', b: 'azul' };
  const team = (r, t, ids) => r.players.filter((p) => p.tm === t && (!ids || ids.includes(p.id))).map((p) => p.id);
  const tmOf = (r, i) => get(r, i)?.tm;
  function place(r) { // quem chega cai no time com menos gente
    for (const p of r.players) if (!SIDES.includes(p.tm)) p.tm = team(r, 'a').length <= team(r, 'b').length ? 'a' : 'b';
  }
  function even(r, ids, need) { // só mexe nos times que alguém arrumou se faltar gente em um deles
    place(r);
    for (const t of SIDES) while (team(r, t, ids).length < need && team(r, other(t), ids).length > need) get(r, team(r, other(t), ids).at(-1)).tm = t;
  }
  const split = (r, ids) => ({ a: team(r, 'a', ids), b: team(r, 'b', ids) });
  function crown(r, x, win) { // o time que venceu a rodada; empate não dá ponto
    for (const i of x.ids) x.delta[i] = tmOf(r, i) === win ? 3 : 0;
    x.win = win;
  }

  /* ---------- Agentes na Mesa ---------- */
  function agentes(r, list, ids) {
    even(r, ids, 2);
    const t = r.round % 2 === (r.first ??= rnd(2)) ? 'a' : 'b', S2 = split(r, ids), chief = {};
    for (const s of SIDES) { // chefia passa pelo time
      const here = S2[s].filter((i) => online(get(r, i))), all = here.length ? here : S2[s], least = Math.min(...all.map((i) => get(r, i).chief || 0));
      chief[s] = pick(all.filter((i) => (get(r, i).chief || 0) === least)); get(r, chief[s]).chief = least + 1;
    }
    r.r = { ids, w: many(r, AGENTES, 16, (w) => w), k: shuffle([...t.repeat(6), ...other(t).repeat(5), ...'nnnn', 'x']), o: Array(16).fill(false), t, chief, clue: null, clues: [], pt: {}, last: null, delta: {} };
    r.phase = 'dica';
  }
  const missingOf = (x, t) => x.k.filter((k, i) => k === t && !x.o[i]).length;
  const agents = (r, x) => team(r, x.t, x.ids).filter((i) => i !== x.chief[x.t]);
  function turnOver(r) { const x = r.r; x.t = other(x.t); x.clue = null; x.pt = {}; r.phase = 'dica'; }
  function endBoard(r, win, why) { const x = r.r; x.why = why; crown(r, x, win); r.tp[win]++; pay(r); r.phase = 'espiado'; }
  function openWord(r, i) {
    const x = r.r, k = x.k[i], t = x.t;
    x.o[i] = true; x.pt = {}; x.last = { i, k, t, n: (x.last?.n || 0) + 1 };
    if (k === 'x') return endBoard(r, other(t), 'bomba');
    if (SIDES.includes(k) && !missingOf(x, k)) return endBoard(r, k, 'todas');
    if (k !== t || --x.clue.left <= 0) turnOver(r);
  }
  function pointed(r) { // abre quando todos os agentes conectados apontam para o mesmo lugar
    const x = r.r, all = agents(r, x), here = all.filter((i) => online(get(r, i))), need = here.length ? here : all, v = x.pt[need[0]];
    if (v === undefined || !need.every((i) => x.pt[i] === v)) return;
    if (v < 0) turnOver(r); else openWord(r, v);
  }

  /* ---------- Palavra Proibida e Três Tempos ---------- */
  function proibida(r, list, ids) {
    even(r, ids, 2);
    const s = split(r, ids), n = Math.max(s.a.length, s.b.length) * cfg(r, 'vez') * 2;
    r.r = { ids, deck: [], turn: 0, turns: n, first: rnd(2), at: { a: 0, b: 0 }, n: 0, prev: null, best: {}, delta: {} };
    toGo(r);
  }
  function tempos(r, list, ids) {
    even(r, ids, 2);
    const words = [...new Set(valid(r.cfg.packs).flatMap((k) => PACKS[k].quemsou))], deck = many(r, words, clamp(ids.length * 3, 15, 30), (w) => w);
    r.r = { ids, all: deck, deck: shuffle(deck), stage: 0, turn: 0, first: rnd(2), at: { a: 0, b: 0 }, n: 0, prev: null, best: {}, delta: {} };
    toGo(r);
  }
  const card = (r) => { // a carta da vez; a Palavra Proibida sorteia na hora
    const x = r.r;
    if (r.kind === 'proibida' && !x.deck.length) x.deck = many(r, PROIBIDAS.filter((c) => !(c.adult && kids(r))), 12, (c) => c.w);
    return x.deck[0];
  };
  function toGo(r) {
    const x = r.r; x.t = SIDES[(x.turn + x.first) % 2];
    const l = team(r, x.t, x.ids); x.who = l[x.at[x.t] % l.length]; x.log = []; x.skips = 0; x.end = 0;
    r.phase = 'vai';
  }
  function go(r) { const x = r.r; card(r); x.end = Date.now() + cfg(r, 'tempo') * 1000; r.phase = 'fala'; arm(r); }
  function arm(r) { // depois de um reinício, a vez recomeça a contar com o tempo que faltava
    const x = r.r, turn = x.turn;
    if (x.end - Date.now() < 3000) x.end = Date.now() + 3000;
    later(r, x.end - Date.now(), () => { if (r.phase === 'fala' && r.r === x && x.turn === turn) stop(r); });
  }
  function stop(r) { // acabou o tempo ou acabaram as cartas
    const x = r.r, pts = x.log.reduce((s, l) => s + (l.ok === 'sim' ? 1 : l.ok === 'falta' ? -1 : 0), 0);
    const left = r.kind === 'proibida' ? x.deck.shift()?.w : x.deck[0];
    x.prev = { t: x.t, who: x.who, log: x.log, pts, left: left || null, stage: x.stage };
    const got = x.log.filter((l) => l.ok === 'sim').length; if (got) x.best[x.who] = (x.best[x.who] || 0) + got;
    x.at[x.t]++; x.turn++;
    if (r.kind === 'tempos') {
      if (!x.deck.length) { x.stage++; x.deck = shuffle(x.all); x.prev.fim = true; } else x.deck = shuffle(x.deck);
      if (x.stage > 2) return closeTalk(r);
    } else if (x.turn >= x.turns) return closeTalk(r);
    toGo(r);
  }
  function closeTalk(r) {
    const x = r.r, { a, b } = r.tp;
    crown(r, x, a === b ? null : a > b ? 'a' : 'b'); pay(r); toFinal(r);
  }

  /* ---------- Infiltrado ---------- */
  function infiltrado(r, list, ids) {
    even(r, ids, 3);
    const s = split(r, ids), spy = {}, plan = shuffle(['sintonia', 'fato', 'cofre', 'fato']);
    for (const t of SIDES) { const here = s[t].filter((i) => online(get(r, i))); spy[t] = pick(here.length ? here : s[t]); }
    const mis = plan.map((k) => {
      if (k === 'cofre') return Object.fromEntries(SIDES.map((t) => [t, { k, n: s[t].length, alvo: s[t].length * 3 + rnd(s[t].length * 5 + 1) }]));
      const two = many(r, k === 'fato' ? FATOS : SINTONIAS, 2, (q) => q.q);
      return Object.fromEntries(SIDES.map((t, i) => { const q = two[i], op = k === 'fato' ? shuffle(q.op) : q.op; return [t, { k, q: q.q, op, certa: k === 'fato' ? op.indexOf(q.op[0]) : null }]; }));
    });
    r.r = { ids, spy, mis, m: 0, ans: {}, pts: { a: 0, b: 0 }, res: [], votes: {}, seen: [], delta: {} };
    r.phase = 'reveal';
  }
  function rate(r, t) { // resultado da missão de um time, sem dizer quem marcou o quê
    const x = r.r, q = x.mis[x.m][t], l = team(r, t, x.ids), v = l.map((i) => x.ans[i]).filter((n) => n !== undefined);
    if (q.k === 'cofre') { const sum = v.reduce((a, b) => a + b, 0), off = Math.abs(sum - q.alvo); return { pts: off === 0 ? 2 : off <= 3 ? 1 : 0, sum }; }
    const n = q.op.map((_, i) => v.filter((k) => k === i).length), top = Math.max(...n);
    if (q.k === 'fato') return { n, pts: top && n[q.certa] === top ? (n.filter((k) => k === top).length === 1 ? 2 : 1) : 0 };
    const off = l.length - top; return { n, pts: off === 0 ? 2 : off <= (l.length > 5 ? 2 : 1) ? 1 : 0 };
  }
  function closeMission(r) {
    const x = r.r, res = { a: rate(r, 'a'), b: rate(r, 'b') };
    for (const t of SIDES) x.pts[t] += res[t].pts;
    x.res.push(res); r.phase = 'mfim';
  }
  function closeAccuse(r) {
    const x = r.r; x.caught = {}; x.mpts = { ...x.pts };
    for (const t of SIDES) {
      const n = {}; for (const i of team(r, t, x.ids)) if (x.votes[i]) n[x.votes[i]] = (n[x.votes[i]] || 0) + 1;
      const mine = n[x.spy[t]] || 0; x.caught[t] = mine > 0 && Object.keys(n).every((i) => i === x.spy[t] || n[i] < mine);
      x.pts[x.caught[t] ? t : other(t)] += 3;
    }
    const { a, b } = x.pts; x.win = a === b ? null : a > b ? 'a' : 'b';
    for (const i of x.ids) {
      const t = tmOf(r, i), spy = x.spy[t] === i, side = spy ? other(t) : t;
      x.delta[i] = (x.win === side ? 3 : x.win ? 0 : 1) + (spy ? (x.caught[t] ? 0 : 1) : x.votes[i] === x.spy[t] ? 1 : 0);
    }
    pay(r); r.phase = 'exposto';
  }

  /* ---------- Mata-mata ---------- */
  function chave(r, list, ids) {
    const k = CHAVES[cfg(r, 'chave')] ? cfg(r, 'chave') : cfg(r, 'chave') === 'surpresa' ? pick(Object.keys(CHAVES)) : 'filmes';
    r.r = { ids, tema: k, it: many(r, CHAVES[k].itens, 8, (x) => k + x.n), w: [], m: 0, bets: {}, votes: {}, log: [], delta: {} };
    r.phase = 'aposta';
  }
  const duel = (x, m) => m < 4 ? [m * 2, m * 2 + 1] : m < 6 ? [x.w[(m - 4) * 2], x.w[(m - 4) * 2 + 1]] : [x.w[4], x.w[5]];
  function closeDuel(r) {
    const x = r.r, d = duel(x, x.m), n = d.map((_, i) => Object.values(x.votes).filter((v) => v === i).length), tie = n[0] === n[1], w = tie ? rnd(2) : n[0] > n[1] ? 0 : 1;
    x.w[x.m] = d[w]; x.log.push({ d, n, w, tie, votes: x.votes });
    if (x.m < 6) { r.phase = 'dfim'; return; }
    for (const i of x.ids) { const b = x.bets[i]; x.delta[i] = b === undefined ? 0 : b === x.w[6] ? 3 : x.w[4] === b || x.w[5] === b ? 2 : x.w.slice(0, 4).includes(b) ? 1 : 0; }
    pay(r); r.phase = 'campeao';
  }

  /* ---------- o que o servidor chama ---------- */
  const close = {
    dica: turnOver, vai: go, fala: stop, reveal: (r) => { r.phase = 'missao'; }, missao: closeMission, acusa: closeAccuse, aposta: (r) => { r.r.votes = {}; r.phase = 'duelo'; }, duelo: closeDuel,
    aponta(r) { // sem consenso, vale o mais apontado; sem ninguém, passa a vez
      const n = {}; for (const v of Object.values(r.r.pt)) n[v] = (n[v] || 0) + 1;
      const top = Object.keys(n).sort((a, b) => n[b] - n[a])[0];
      if (top === undefined || +top < 0) turnOver(r); else openWord(r, +top);
    },
    mfim: (r) => { next(r); }, dfim: (r) => { next(r); },
  };
  const WAITS = ['reveal', 'missao', 'acusa', 'aposta', 'duelo'];
  function isDone(r, i) {
    const x = r.r;
    switch (r.phase) {
      case 'reveal': return x.seen.includes(i);
      case 'missao': return x.ans[i] !== undefined;
      case 'acusa': return !!x.votes[i];
      case 'aposta': return x.bets[i] !== undefined;
      case 'duelo': return x.votes[i] !== undefined;
      case 'dica': return i !== x.chief.a && i !== x.chief.b; // chefe nunca fica "à toa": um emote dele seria uma dica
      case 'aponta': return i !== x.chief.a && i !== x.chief.b && tmOf(r, i) !== x.t;
      case 'vai': return i !== x.who;
      case 'mfim': case 'dfim': return true;
    }
    return false;
  }
  const done = (r) => { if (WAITS.includes(r.phase) && r.r.ids.every((i) => isDone(r, i))) close[r.phase](r); };
  const mine = (r, p, ...ph) => KINDS.includes(r.kind) && ph.includes(r.phase) && r.r?.ids.includes(p.id);
  function next(r) {
    const x = r.r;
    if (r.phase === 'mfim') { x.ids = x.ids.filter((i) => get(r, i)); x.ans = {}; if (++x.m < x.mis.length) r.phase = 'missao'; else r.phase = 'acusa'; return true; }
    if (r.phase === 'dfim') { x.m++; x.votes = {}; r.phase = 'duelo'; return true; }
    return false;
  }
  return {
    KINDS, RESULTS, MIN, TEAMS, WHOLE, DEF, CHAVE_NOMES, place, has: (k) => KINDS.includes(k), start: { agentes, proibida, tempos, infiltrado, chave }, settle() {}, done: isDone, next, arm,
    few: (r, n) => MIN[r.kind] && n < MIN[r.kind] ? `${NO[r.kind]} precisa de pelo menos ${MIN[r.kind]} pessoas.` : '',
    auto: done,
    force: (r) => close[r.phase]?.(r),
    leave(r, pid) { // devolve false quando a rodada precisa recomeçar; a pessoa já saiu de r.players
      const x = r.r;
      if (r.kind === 'infiltrado' && (SIDES.some((t) => x.spy[t] === pid) || SIDES.some((t) => team(r, t, x.ids).length < 3))) return false;
      if (WHOLE.includes(r.kind) && SIDES.some((t) => team(r, t, x.ids).length < 2)) return false;
      x.ids = x.ids.filter((i) => i !== pid);
      for (const o of [x.votes, x.ans, x.bets, x.pt, x.delta]) if (o) delete o[pid];
      if (r.phase === 'acusa') for (const i in x.votes) if (x.votes[i] === pid) delete x.votes[i];
      if (x.seen) x.seen = x.seen.filter((i) => i !== pid);
      if (r.kind === 'agentes') { for (const t of SIDES) if (x.chief[t] === pid) x.chief[t] = pick(team(r, t, x.ids)); if (r.phase === 'aponta') pointed(r); }
      if (x.who === pid) { if (r.phase === 'fala') stop(r); else toGo(r); }
      return true;
    },
    note(r, tried) {
      const x = r.r;
      if (r.kind === 'infiltrado') for (const i in x.votes) if (x.spy[tmOf(r, i)] !== i) tried(i, x.votes[i] === x.spy[tmOf(r, i)]);
      if (r.kind === 'chave') for (const i in x.bets) tried(i, x.bets[i] === x.w[6]);
    },
    PAYS: {
      agentes: (x) => x.ids.filter((i) => !x.delta[i]), proibida: (x) => x.win ? x.ids.filter((i) => !x.delta[i]) : [], tempos: (x) => x.win ? x.ids.filter((i) => !x.delta[i]) : [],
      infiltrado: (x) => { const low = Math.min(...x.ids.map((i) => x.delta[i])); return x.ids.filter((i) => x.delta[i] === low); },
      chave: (x) => { const low = Math.min(...x.ids.map((i) => x.delta[i])), l = x.ids.filter((i) => x.delta[i] === low); return l.length < x.ids.length ? l : []; },
    },
    acts: {
      lado(r, p, m) { // no lobby: cada um troca o próprio time; quem comanda troca o de qualquer pessoa
        const q = r.phase === 'lobby' && (m.id === p.id || boss(r) === p.id) && get(r, m.id);
        if (q) { place(r); q.tm = other(q.tm); }
      },
      cor(r, p, m) { // qualquer pessoa do time escolhe a cor; a do outro time não vale
        if (r.phase !== 'lobby' || !SIDES.includes(m.tm) || !COLORS.includes(m.c) || (p.tm !== m.tm && boss(r) !== p.id)) return;
        const c = colors(r); if (c[other(m.tm)] === m.c) return 'O outro time já pegou essa cor.';
        c[m.tm] = m.c;
      },
      dica(r, p, m) {
        const x = r.r;
        if (!mine(r, p, 'dica') || x.chief[x.t] !== p.id) return;
        const w = clean(m.w, 20), n = clamp(m.n, 1, 6, 0), k = norm(w);
        if (!w || !k) return 'Escreva a dica.';
        if (/\s/.test(w)) return 'A dica é uma palavra só.';
        if (!n) return 'Escolha para quantas palavras vale.';
        if (x.w.some((o, i) => { const b = norm(o); return !x.o[i] && (b === k || (b.length > 3 && k.includes(b)) || (k.length > 3 && b.includes(k))); })) return 'Essa palavra está na mesa. Dê outra dica.';
        x.clue = { w, n, left: n + 1 }; x.clues.push({ t: x.t, w, n }); x.pt = {}; clock(r, p); r.phase = 'aponta';
      },
      aponta(r, p, m) {
        const x = r.r, i = clamp(m.i, -1, 15, null);
        if (!mine(r, p, 'aponta') || i === null || m.at !== (x.last?.n || 0) || !agents(r, x).includes(p.id) || (i >= 0 && x.o[i])) return;
        if (x.pt[p.id] === i) delete x.pt[p.id]; else { x.pt[p.id] = i; pointed(r); }
      },
      valendo(r, p) { if (mine(r, p, 'vai') && r.r.who === p.id) go(r); },
      carta(r, p, m) { // quem explica marca acerto ou pula
        const x = r.r;
        if (!mine(r, p, 'fala') || x.who !== p.id || m.at !== x.n) return;
        const c = card(r), w = c.w || c;
        if (m.v === 'sim') { x.deck.shift(); r.tp[x.t]++; x.log.push({ w, ok: 'sim' }); }
        else if (r.kind === 'proibida') { if (x.skips >= 3) return 'Só dá para pular 3 por vez.'; x.skips++; x.deck.shift(); x.log.push({ w, ok: 'pulou' }); }
        else { if (x.deck.length < 2) return 'É a última carta!'; x.deck.push(x.deck.shift()); }
        x.n++;
        if (r.kind === 'tempos' && !x.deck.length) return stop(r);
        card(r);
      },
      falta(r, p, m) { // o outro time ouviu uma palavra proibida
        const x = r.r;
        if (r.kind !== 'proibida' || !mine(r, p, 'fala') || p.tm === x.t || m.at !== x.n) return;
        x.log.push({ w: x.deck.shift().w, ok: 'falta' }); r.tp[x.t]--; x.n++; x.foul = { n: x.n, by: p.id }; card(r);
      },
      missao(r, p, m) {
        const x = r.r;
        if (!mine(r, p, 'missao') || m.m !== x.m || x.ans[p.id] !== undefined) return;
        const q = x.mis[x.m][p.tm], v = clamp(m.v, 0, q.k === 'cofre' ? 10 : q.op.length - 1, null);
        if (v === null) return;
        x.ans[p.id] = v; clock(r, p); done(r);
      },
      acusa(r, p, m) {
        const x = r.r;
        if (!mine(r, p, 'acusa') || x.votes[p.id] || m.target === p.id || !x.ids.includes(m.target) || tmOf(r, m.target) !== p.tm) return;
        x.votes[p.id] = m.target; clock(r, p); done(r);
      },
      aposta(r, p, m) { const x = r.r, v = clamp(m.v, 0, 7, null); if (!mine(r, p, 'aposta') || v === null || x.bets[p.id] !== undefined) return; x.bets[p.id] = v; clock(r, p); done(r); },
      duelo(r, p, m) { const x = r.r; if (!mine(r, p, 'duelo') || m.m !== x.m || ![0, 1].includes(m.v) || x.votes[p.id] !== undefined) return; x.votes[p.id] = m.v; clock(r, p); done(r); },
    },
    hostActs: { sortear(r) { if (r.phase === 'lobby') shuffle(r.players).forEach((p, i) => { p.tm = SIDES[i % 2]; }); } },
    // times, cores e placar: vão em todas as fases dos jogos de times, inclusive na sala
    sides: (r) => ({ sides: Object.fromEntries(SIDES.map((t) => [t, { cor: colors(r)[t], n: r.tp?.[t] || 0 }])), whole: WHOLE.includes(r.kind), CORES: COLORS }),
    winners: (r) => { const { a, b } = r.tp; return a === b ? (a ? r.players : []) : r.players.filter((p) => p.tm === (a > b ? 'a' : 'b')); },
    after: (r) => { // o que a tela final conta sobre os jogos de fala
      const x = r.r, b = Object.entries(x?.best || {}).filter(([i]) => get(r, i)).sort((p, q) => q[1] - p[1]); return b.length ? { voz: b[0] } : {};
    },
    view(r, me) {
      const x = r.r, ph = r.phase, v = {};
      if (r.kind === 'agentes') {
        const boss2 = x.chief.a === me.id || x.chief.b === me.id, all = ph === 'espiado';
        Object.assign(v, { w: x.w, o: x.o.map((o, i) => o ? x.k[i] : ''), vez: x.t, chief: x.chief, clue: x.clue, clues: x.clues, last: x.last, left: { a: missingOf(x, 'a'), b: missingOf(x, 'b') }, pt: ph === 'aponta' ? x.pt : {} });
        if (boss2 || all) v.k = x.k;
        if (all) Object.assign(v, { win: x.win, why: x.why, delta: x.delta });
      } else if (r.kind === 'proibida' || r.kind === 'tempos') {
        Object.assign(v, { vez: x.t, who: x.who, turno: x.turn, turnos: x.turns || 0, stage: x.stage ?? null, prev: x.prev, n: x.n, resta: r.kind === 'tempos' ? x.deck.length : null, tempo: cfg(r, 'tempo') });
        if (ph === 'fala') {
          Object.assign(v, { ms: Math.max(0, x.end - Date.now()), ok: x.log.filter((l) => l.ok === 'sim').length, skips: 3 - x.skips, foul: x.foul || null });
          if (x.who === me.id || (r.kind === 'proibida' && me.tm !== x.t && x.ids.includes(me.id))) { const c = x.deck[0]; v.card = c.w ? { w: c.w, no: c.no } : { w: c }; } // o time que adivinha não recebe a carta
        }
      } else if (r.kind === 'infiltrado') {
        const t = me.tm, inn = x.ids.includes(me.id), spy = inn && x.spy[t] === me.id;
        Object.assign(v, { role: !inn ? 'fora' : spy ? 'infiltrado' : 'leal', m: x.m, ms2: x.mis.length, pts: x.pts });
        const q = x.mis[Math.min(x.m, x.mis.length - 1)];
        if (ph === 'missao' && inn) { v.q = { ...q[t], certa: spy ? q[t].certa : null }; v.my = x.ans[me.id] ?? null; }
        if (ph === 'mfim') { v.qs = q; v.res = x.res.at(-1); }
        if (ph === 'acusa') v.myVote = x.votes[me.id] || null;
        if (ph === 'exposto') Object.assign(v, { spy: x.spy, caught: x.caught, votes: x.votes, win: x.win, mpts: x.mpts, delta: x.delta });
      } else {
        Object.assign(v, { tema: CHAVES[x.tema].nome, it: x.it, m: x.m, ws: x.w, myBet: x.bets[me.id] ?? null });
        if (ph === 'duelo') { v.d = duel(x, x.m); v.my = x.votes[me.id] ?? null; }
        if (ph === 'dfim' || ph === 'campeao') v.last = x.log.at(-1);
        if (ph === 'campeao') Object.assign(v, { bets: x.bets, delta: x.delta });
      }
      return v;
    },
  };
};
