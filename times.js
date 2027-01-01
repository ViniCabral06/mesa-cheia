// Jogos de times (Agentes na Mesa, Palavra Proibida, Três Tempos, Infiltrado) e o Mata-mata do Cinema: as regras.
// Mesma forma de novos.js; as telas ficam em public/times.js e o conteúdo em cultura.js.
const { CHAVES, CHAVE_NOMES, AGENTES, PROIBIDAS, SINTONIAS, DEBATES, TERMO } = require('./cultura');
const { PACKS } = require('./temas');

module.exports = ({ pick, shuffle, rnd, id, clean, norm, same, get, clamp, valid, online, unheard, played, pay, clock, boss, later, toFinal }) => {
  const KINDS = ['agentes', 'proibida', 'tempos', 'infiltrado', 'chave'];
  const TEAMS = ['agentes', 'proibida', 'tempos', 'infiltrado', 'codigo'], WHOLE = ['agentes', 'proibida', 'tempos', 'codigo']; // WHOLE: quem vence a partida é o time inteiro
  const RESULTS = ['espiado', 'exposto', 'campeao'];
  const MIN = { agentes: 4, proibida: 4, tempos: 4, infiltrado: 6 };
  const NO = { agentes: 'Agentes na Mesa', proibida: 'Palavra Proibida', tempos: 'Três Tempos', infiltrado: 'Infiltrado' };
  const COLORS = ['vermelho', 'azul', 'verde', 'amarelo', 'rosa', 'laranja'], SIDES = ['a', 'b'];
  const DEF = { voltas: 2, vez: 1, tempo: 60, dicaTempo: 60, chave: 'filmes', chaveOwn: false, temposOwn: true, times2: false, tamanho: 4 };
  const minimo = (r, k) => k === 'infiltrado' ? (r.cfg.times2 ? 6 : 4) : MIN[k]; // dois times de espiões pedem mais gente
  const isTeamed = (r) => WHOLE.includes(r.kind) || (r.kind === 'infiltrado' && !!r.cfg.times2);
  const cfg = (r, k) => r.cfg[k] ?? DEF[k];
  const other = (t) => t === 'a' ? 'b' : 'a';
  const kids = (r) => valid(r.cfg.packs).includes('criancas');
  // sorteia n itens que esta mesa ainda não viu
  function many(r, list, n, key) {
    const got = shuffle(unheard(r, list, key, Math.min(n, list.length))).slice(0, n);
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
    const dt = cfg(r, 'dicaTempo');
    r.r = { ids, w: many(r, AGENTES, 16, (w) => w), k: shuffle([...t.repeat(6), ...other(t).repeat(5), ...'nnnn', 'x']), o: Array(16).fill(false), t, chief, clue: null, clues: [], pt: {}, last: null, end: dt ? Date.now() + dt * 1000 : 0, buzina: null, delta: {} };
    r.phase = 'dica'; armHint(r);
  }
  function armHint(r) { // acabou o tempo e o chefe não deu a dica: a vez passa
    const x = r.r; if (!x.end) return;
    if (x.end - Date.now() < 3000) x.end = Date.now() + 3000;
    later(r, x.end - Date.now() + 300, () => { if (r.r === x && r.kind === 'agentes' && r.phase === 'dica' && x.end <= Date.now() && r.players.some(online)) { x.demorou = x.t; turnOver(r); } });
  }
  const missingOf = (x, t) => x.k.filter((k, i) => k === t && !x.o[i]).length;
  const agents = (r, x) => team(r, x.t, x.ids).filter((i) => i !== x.chief[x.t]);
  function turnOver(r) { const x = r.r, dt = cfg(r, 'dicaTempo'); x.t = other(x.t); x.clue = null; x.pt = {}; x.end = dt ? Date.now() + dt * 1000 : 0; x.buzina = null; r.phase = 'dica'; armHint(r); }
  function endBoard(r, win, why) { const x = r.r; x.why = why; crown(r, x, win); r.tp[win]++; pay(r); r.phase = 'espiado'; }
  function openWord(r, i) {
    const x = r.r, k = x.k[i], t = x.t;
    x.o[i] = true; x.pt = {}; x.last = { i, k, t, n: (x.last?.n || 0) + 1 };
    if (k === 'x') return endBoard(r, other(t), 'bomba');
    if (SIDES.includes(k) && !missingOf(x, k)) return endBoard(r, k, 'todas');
    if (k !== t || --x.clue.left <= 0) turnOver(r);
  }
  function pointed(r) { // maioria absoluta dos agentes conectados abre a palavra (destrava mesas de 3+ agentes)
    const x = r.r, all = agents(r, x), here = all.filter((i) => online(get(r, i))), need = here.length ? here : all;
    const cnt = {}; for (const i of need) if (x.pt[i] !== undefined) cnt[x.pt[i]] = (cnt[x.pt[i]] || 0) + 1;
    const hit = Object.entries(cnt).find(([, n]) => n > need.length / 2);
    if (!hit) return;
    const v = Number(hit[0]);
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
    const words = [...new Set(valid(r.cfg.packs).flatMap((k) => PACKS[k].quemsou))], own = cfg(r, 'temposOwn') ? (r.pool || []).map((c) => c.w).slice(0, 40) : [];
    for (const w of own) played(r, w);
    const falta = own.length ? 15 - own.length : clamp(ids.length * 3, 15, 30); // cartas da mesa; os temas só completam até 15
    const deck = [...own, ...(falta > 0 ? many(r, words.filter((w) => !own.some((o) => same(o, w))), falta, (w) => w) : [])];
    r.r = { ids, all: deck, deck: shuffle(deck), stage: 0, turn: 0, first: rnd(2), at: { a: 0, b: 0 }, n: 0, prev: null, best: {}, delta: {} };
    toGo(r);
  }
  const card = (r) => { // a carta da vez; a Palavra Proibida sorteia na hora
    const x = r.r;
    if (r.kind === 'proibida' && !x.deck.length) x.deck = many(r, PROIBIDAS.filter((c) => !(c.adult && !valid(r.cfg.packs).includes('adultos'))), 12, (c) => c.w);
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
  const querem = (r) => Math.max(1, Math.min(2, r.r.ids.filter((i) => tmOf(r, i) !== r.r.t && online(get(r, i))).length));
  function stop(r) { // acabou o tempo ou acabaram as cartas
    const x = r.r, pts = x.log.reduce((s, l) => s + (l.ok === 'sim' ? 1 : l.ok === 'falta' ? -1 : 0), 0);
    const left = r.kind === 'proibida' ? x.deck.shift()?.w : x.deck[0];
    x.prev = { t: x.t, who: x.who, log: x.log, pts, left: left || null, stage: x.stage, queima: !!x.queima }; x.queima = false; x.qv = [];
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
  // 4 missões sociais (sem prova de escola!): Sintonia, Debate, Cofre e Termômetro.
  // Padrão: mesa toda junta contra 1 (ou 2, com 8+) infiltrados. Opcional: dois times (6+).
  function infiltrado(r, list, ids) {
    const solo = !cfg(r, 'times2');
    if (!solo) even(r, ids, 3);
    const s = solo ? { a: ids } : split(r, ids), sides = solo ? ['a'] : SIDES, spy = {};
    const plan = shuffle(['sintonia', 'debate', 'termo']);
    let spies = [];
    if (solo) {
      const here = ids.filter((i) => online(get(r, i))), nSpies = ids.length >= 8 ? 2 : 1;
      spies = shuffle(here.length >= nSpies ? here : ids).slice(0, nSpies);
      spy.a = spies[0];
    } else {
      for (const t of SIDES) { const here = s[t].filter((i) => online(get(r, i))); spy[t] = pick(here.length ? here : s[t]); }
    }
    const mis = plan.map((k) => {
      if (k === 'cofre') return Object.fromEntries(sides.map((t) => [t, { k, n: s[t].length, alvo: s[t].length * 3 + rnd(s[t].length * 4 + 1) }]));
      if (k === 'termo') {
        const got = many(r, TERMO, sides.length, (q) => 'termo:' + q);
        return Object.fromEntries(sides.map((t, i) => [t, { k, q: got[i] }]));
      }
      const bank = k === 'debate' ? DEBATES : SINTONIAS, got = many(r, bank, sides.length, (q) => q.q);
      return Object.fromEntries(sides.map((t, i) => [t, { k, q: got[i].q, op: got[i].op }]));
    });
    r.r = { ids, solo, spy, spies, meta: 3, mis, m: 0, ans: {}, pts: { a: 0, b: 0 }, res: [], votes: {}, seen: [], delta: {} };
    r.phase = 'reveal';
  }
  const groupOf = (r, x, t) => x.solo ? x.ids : team(r, t, x.ids);
  function rate(r, t) { // resultado da missão de um grupo, sem dizer quem marcou o quê
    const x = r.r, q = x.mis[x.m][t], l = groupOf(r, x, t), quem = l.filter((i) => x.ans[i] !== undefined).map((i) => [i, x.ans[i]]), v = l.map((i) => x.ans[i]).filter((n) => n !== undefined);
    if (q.k === 'cofre') { const sum = v.reduce((a, b) => a + b, 0), off = Math.abs(sum - q.alvo); return { pts: off === 0 ? 2 : off <= 2 ? 1 : 0, sum }; }
    if (q.k === 'termo') {
      const n = [1, 2, 3, 4, 5].map((k) => v.filter((a) => a === k).length);
      const span = v.length ? Math.max(...v) - Math.min(...v) : 4;
      return { n, span, quem, pts: !v.length ? 0 : span <= 1 ? 2 : span <= 2 ? 1 : 0 };
    }
    const n = q.op.map((_, i) => v.filter((k) => k === i).length), top = Math.max(...n);
    const off = l.length - top; return { n, quem, pts: off === 0 ? 2 : off <= (l.length > 5 ? 2 : 1) ? 1 : 0 };
  }
  function closeMission(r) {
    const x = r.r, res = x.solo ? { a: rate(r, 'a') } : { a: rate(r, 'a'), b: rate(r, 'b') };
    for (const t in res) x.pts[t] += res[t].pts;
    x.res.push(res); r.phase = 'mfim';
  }
  function closeAccuse(r) {
    const x = r.r; x.mpts = { ...x.pts };
    if (x.solo) {
      const n = {}; for (const i of x.ids) if (x.votes[i]) n[x.votes[i]] = (n[x.votes[i]] || 0) + 1;
      const topN = Math.max(0, ...Object.values(n));
      const accused = topN ? Object.keys(n).filter((i) => n[i] === topN) : [];
      const caught = accused.length === 1 && x.spies.includes(accused[0]);
      x.caught = { a: caught }; x.accused = accused;
      const missionOk = x.pts.a >= x.meta;
      x.win = caught ? 'leais' : 'infiltrado';
      for (const i of x.ids) {
        const isSpy = x.spies.includes(i);
        x.delta[i] = isSpy ? (caught ? 0 : 3 + (missionOk ? 0 : 2)) : (caught ? 2 + (missionOk ? 1 : 0) : 0) + (x.spies.includes(x.votes[i]) ? (caught ? 1 : 2) : 0); // apontou certo e a mesa não acreditou: 2
      }
      pay(r); r.phase = 'exposto'; return;
    }
    x.caught = {};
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
  function drawChaveItems(r, k, sz, exclude = []) {
    const out = [], has = (n) => exclude.some((e) => same(e, n)) || out.some((o) => same(o.n, n));
    if (r.cfg.chaveOwn && r.pool?.length) {
      for (const w of shuffle(r.pool)) {
        if (out.length >= sz) break;
        if (!has(w.w)) out.push({ n: w.w, sub: w.by?.length ? 'da mesa' : '', skin: '' });
      }
      r.pool = r.pool.filter((w) => !out.some((o) => same(o.n, w.w)));
    }
    if (out.length < sz) {
      const bank = CHAVES[k].itens.filter((x) => !has(x.n));
      const extras = many(r, bank.length ? bank : CHAVES[k].itens, sz - out.length, (x) => k + x.n);
      for (const ex of extras) if (!has(ex.n)) out.push(ex);
    }
    for (const item of out) played(r, item.n);
    return out.slice(0, sz);
  }
  function chave(r, list, ids) {
    const k = CHAVES[cfg(r, 'chave')] ? cfg(r, 'chave') : cfg(r, 'chave') === 'surpresa' ? pick(Object.keys(CHAVES)) : 'filmes';
    const sz = cfg(r, 'tamanho') === 4 ? 4 : 8, own = !!r.cfg.chaveOwn;
    const it = drawChaveItems(r, k, sz);
    r.r = { ids, tema: own ? 'Da mesa' : CHAVES[k].nome, temaK: k, sz, it, seenNames: it.map((x) => x.n), vetos: {}, vetoDone: [], swapped: 0, hostCuts: 0, w: [], m: 0, bets: {}, repesca: {}, votes: {}, log: [], delta: {} };
    r.phase = 'veto';
  }
  function closeVeto(r) {
    const x = r.r, bad = new Set();
    for (const l of Object.values(x.vetos || {})) for (const i of l) bad.add(i);
    let swapped = 0;
    if (bad.size) {
      const fresh = drawChaveItems(r, x.temaK || 'filmes', bad.size, x.seenNames || x.it.map((o) => o.n));
      for (const i of bad) {
        const rep = fresh.shift();
        if (rep && x.it[i]) { x.it[i] = rep; (x.seenNames ||= []).push(rep.n); swapped++; }
      }
    }
    x.swapped = swapped; x.vetos = {}; x.vetoDone = [];
    r.phase = 'aposta';
  }
  const duel = (x, m) => x.sz === 4 ? (m < 2 ? [m * 2, m * 2 + 1] : [x.w[0], x.w[1]]) : (m < 4 ? [m * 2, m * 2 + 1] : m < 6 ? [x.w[(m - 4) * 2], x.w[(m - 4) * 2 + 1]] : [x.w[4], x.w[5]]);
  const lastMatch = (x) => x.sz === 4 ? 2 : 6;
  function finishDuel(r, w, extra = {}) {
    const x = r.r, d = duel(x, x.m), n = d.map((_, i) => Object.values(x.votes).filter((v) => v === i).length);
    x.w[x.m] = d[w]; x.log.push({ d, n, w, votes: x.votes, ...extra });
    x.runoff = false; x.def = null; x.minerva = null; x.end = 0;
    if (x.m < lastMatch(x)) { r.phase = 'dfim'; return; }
    const champ = x.w[lastMatch(x)];
    for (const i of x.ids) {
      const b = x.bets[i], rp = x.repesca?.[i];
      let pts = 0;
      if (x.sz === 4) pts = b === champ ? 3 : (x.w[0] === b || x.w[1] === b ? 1 : 0);
      else {
        pts = b === undefined ? 0 : b === champ ? 4 : (x.w[4] === b || x.w[5] === b ? 2 : x.w.slice(0, 4).includes(b) ? 1 : 0);
        if (rp !== undefined) pts += rp === champ ? 2 : (x.w[4] === rp || x.w[5] === rp ? 1 : 0);
      }
      if (b === champ && Object.values(x.bets).filter((v) => v === champ).length <= Math.max(1, Math.floor(x.ids.length / 4))) { pts++; (x.zebra ||= []).push(i); } // apostou no que quase ninguém quis
      x.delta[i] = pts;
    }
    pay(r); r.phase = 'campeao';
  }
  function closeDuel(r) {
    const x = r.r, d = duel(x, x.m), n = d.map((_, i) => Object.values(x.votes).filter((v) => v === i).length);
    if (n[0] === n[1]) {
      if (n[0] === 0) return finishDuel(r, rnd(2), { tie: true });
      if (!x.runoff) {
        const s0 = Object.keys(x.votes).filter((i) => x.votes[i] === 0), s1 = Object.keys(x.votes).filter((i) => x.votes[i] === 1);
        x.def = [pick(s0), pick(s1)]; x.runoff = true; x.votes = {}; x.end = Date.now() + 15000; r.phase = 'desempate';
        const m = x.m; later(r, 15300, () => { if (r.r === x && r.phase === 'desempate' && x.m === m) closeDuel(r); }); return;
      }
      const here = x.ids.filter((i) => online(get(r, i)));
      x.minerva = pick(here.length ? here : x.ids); r.phase = 'minerva'; return;
    }
    finishDuel(r, n[0] > n[1] ? 0 : 1, { runoff: !!x.runoff });
  }

  /* ---------- o que o servidor chama ---------- */
  const close = {
    dica: turnOver, vai: go, fala: stop, reveal: (r) => { r.phase = 'missao'; }, missao: closeMission, acusa: closeAccuse, veto: closeVeto, aposta: (r) => { r.r.votes = {}; r.phase = 'duelo'; }, duelo: closeDuel, desempate: closeDuel,
    minerva: (r) => finishDuel(r, rnd(2), { minerva: r.r.minerva, tie: true }),
    repesca: (r) => { r.r.votes = {}; r.phase = 'duelo'; },
    aponta(r) { // sem consenso, vale o mais apontado; sem ninguém, passa a vez
      const n = {}; for (const v of Object.values(r.r.pt)) n[v] = (n[v] || 0) + 1;
      const top = Object.keys(n).sort((a, b) => n[b] - n[a])[0];
      if (top === undefined || +top < 0) turnOver(r); else openWord(r, +top);
    },
    conversa: (r) => { r.phase = 'acusa'; }, mfim: (r) => { next(r); }, dfim: (r) => { next(r); },
  };
  const WAITS = ['reveal', 'missao', 'acusa', 'veto', 'aposta', 'duelo', 'desempate', 'repesca'];
  const needsRepesca = (x, i) => x.sz === 8 && x.bets[i] !== undefined && !x.w.slice(0, 4).includes(x.bets[i]);
  function isDone(r, i) {
    const x = r.r;
    switch (r.phase) {
      case 'reveal': return x.seen.includes(i);
      case 'missao': return x.ans[i] !== undefined;
      case 'acusa': return !!x.votes[i];
      case 'veto': return x.vetoDone?.includes(i);
      case 'aposta': return x.bets[i] !== undefined;
      case 'repesca': return !needsRepesca(x, i) || x.repesca?.[i] !== undefined;
      case 'duelo': case 'desempate': return x.votes[i] !== undefined;
      case 'minerva': return i !== x.minerva;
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
    if (r.phase === 'mfim') { x.ids = x.ids.filter((i) => get(r, i)); x.ans = {}; if (++x.m < x.mis.length) r.phase = 'missao'; else { // um minuto de conversa antes da acusação
      r.phase = 'conversa'; x.end = Date.now() + 60000; later(r, 60000, () => { if (r.phase === 'conversa' && r.r === x) r.phase = 'acusa'; }); } return true; }
    if (r.phase === 'conversa') { r.phase = 'acusa'; return true; }
    if (r.phase === 'dfim') {
      x.m++; x.votes = {};
      if (x.sz === 8 && x.m === 4 && x.ids.some((i) => needsRepesca(x, i))) { r.phase = 'repesca'; return true; }
      r.phase = 'duelo'; return true;
    }
    return false;
  }
  function ideas(r, seed) {
    const k = CHAVES[cfg(r, 'chave')] ? cfg(r, 'chave') : 'filmes', l = CHAVES[k].itens;
    return Array.from({ length: Math.min(16, l.length) }, (_, i) => l[(i * 3 + seed) % l.length].n);
  }
  return {
    armHint, KINDS, RESULTS, MIN, TEAMS, WHOLE, DEF, CHAVE_NOMES, place, isTeamed, ideas, has: (k) => KINDS.includes(k), start: { agentes, proibida, tempos, infiltrado, chave }, settle() {}, done: isDone, next, arm,
    minimo, few: (r, n) => { const m = minimo(r, r.kind); return m && n < m ? `${NO[r.kind]} precisa de pelo menos ${m} pessoas.` : ''; },
    auto: done,
    force: (r) => close[r.phase]?.(r),
    leave(r, pid) { // devolve false quando a rodada precisa recomeçar; a pessoa já saiu de r.players
      const x = r.r;
      if (r.kind === 'infiltrado') {
        if (x.solo && (x.spies.includes(pid) || x.ids.length <= 4)) return false;
        if (!x.solo && (SIDES.some((t) => x.spy[t] === pid) || SIDES.some((t) => team(r, t, x.ids).length < 3))) return false;
      }
      if (WHOLE.includes(r.kind) && SIDES.some((t) => team(r, t, x.ids).length < 2)) return false;
      x.ids = x.ids.filter((i) => i !== pid);
      for (const o of [x.votes, x.ans, x.bets, x.repesca, x.vetos, x.pt, x.delta]) if (o) delete o[pid];
      if (x.vetoDone) x.vetoDone = x.vetoDone.filter((i) => i !== pid);
      if (r.phase === 'acusa') for (const i in x.votes) if (x.votes[i] === pid) delete x.votes[i];
      if (x.seen) x.seen = x.seen.filter((i) => i !== pid);
      if (r.kind === 'agentes') { for (const t of SIDES) if (x.chief[t] === pid) x.chief[t] = pick(team(r, t, x.ids)); if (r.phase === 'aponta') pointed(r); }
      if (r.phase === 'minerva' && x.minerva === pid) x.minerva = pick(x.ids);
      if (x.who === pid) { if (r.phase === 'fala') stop(r); else toGo(r); }
      return true;
    },
    note(r, tried) {
      const x = r.r;
      if (r.kind === 'infiltrado') for (const i in x.votes) {
        if (x.solo) { if (!x.spies.includes(i)) tried(i, x.spies.includes(x.votes[i])); }
        else if (x.spy[tmOf(r, i)] !== i) tried(i, x.votes[i] === x.spy[tmOf(r, i)]);
      }
      if (r.kind === 'chave') for (const i in x.bets) tried(i, x.bets[i] === x.w[lastMatch(x)]);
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
        x.clue = { w, n, left: n + 1 }; x.clues.push({ t: x.t, w, n }); x.pt = {}; x.end = 0; x.buzina = null; clock(r, p); r.phase = 'aponta';
      },
      buzina(r, p) { // apressa o chefe com humor, no máximo uma vez a cada 6s
        const x = r.r, now = Date.now();
        if (!mine(r, p, 'dica') || x.chief[x.t] === p.id || now - (x.buzAt || 0) < 6000) return;
        x.buzAt = now; x.buzina = { n: (x.buzina?.n || 0) + 1, by: p.id };
      },
      aponta(r, p, m) {
        const x = r.r, i = clamp(m.i, -1, 15, null);
        if (!mine(r, p, 'aponta') || i === null || m.at !== (x.last?.n || 0) || !agents(r, x).includes(p.id) || (i >= 0 && x.o[i])) return;
        if (x.pt[p.id] === i) delete x.pt[p.id]; else { x.pt[p.id] = i; pointed(r); }
      },
      valendo(r, p) { if (mine(r, p, 'vai') && r.r.who === p.id) go(r); },
      queimou(r, p, m) { // falou o nome, duas palavras ou fez som: acaba a vez, e a carta volta para o monte
        const x = r.r;
        if (r.kind !== 'tempos' || r.phase !== 'fala' || m.turno !== x.turn || x.who === p.id) return;
        if (boss(r) !== p.id) { // dois do outro time precisam concordar; o voto de quem comanda basta
          if (!x.ids.includes(p.id) || tmOf(r, p.id) === x.t) return;
          const q = x.qv ||= []; if (q.includes(p.id)) q.splice(q.indexOf(p.id), 1); else q.push(p.id);
          if (q.length < querem(r)) return;
        }
        x.queima = true; stop(r);
      },
      carta(r, p, m) { // quem explica marca acerto ou pula
        const x = r.r;
        if (!mine(r, p, 'fala') || x.who !== p.id || m.at !== x.n) return;
        const c = card(r), w = c.w || c;
        if (m.v === 'sim') { x.deck.shift(); r.tp[x.t]++; x.log.push({ w, ok: 'sim' }); }
        else if (r.kind === 'proibida') { if (x.skips >= 3) return 'Só dá para pular 3 por vez.'; x.skips++; x.deck.shift(); x.log.push({ w, ok: 'pulou' }); }
        else return 'No Três Tempos não dá para pular carta.';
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
        const side = x.solo ? 'a' : p.tm, q = x.mis[x.m][side];
        const v = q.k === 'termo' ? clamp(m.v, 1, 5, null) : clamp(m.v, 0, q.k === 'cofre' ? 10 : q.op.length - 1, null);
        if (v === null) return;
        x.ans[p.id] = v; clock(r, p); done(r);
      },
      acusa(r, p, m) {
        const x = r.r;
        if (!mine(r, p, 'acusa') || x.votes[p.id] || m.target === p.id || !x.ids.includes(m.target) || (!x.solo && tmOf(r, m.target) !== p.tm)) return;
        x.votes[p.id] = m.target; clock(r, p); done(r);
      },
      veto(r, p, m) { // marca os itens que não conhece (ou lista vazia = conheço todos) e confirma
        const x = r.r;
        if (!mine(r, p, 'veto') || x.vetoDone.includes(p.id)) return;
        const list = Array.isArray(m.v) ? [...new Set(m.v.map((n) => clamp(n, 0, x.sz - 1, null)).filter((n) => n !== null))] : [];
        x.vetos[p.id] = list; x.vetoDone.push(p.id); clock(r, p); done(r);
      },
      vetoCut(r, p, m) { // host/co-anfitrião corta na hora um item repetido ou já usado e troca por outro inédito
        const x = r.r, i = clamp(m.i, 0, x?.sz - 1, null);
        if (r.kind !== 'chave' || r.phase !== 'veto' || (boss(r) !== p.id && r.co !== p.id) || i === null || !x.it[i]) return;
        const old = x.it[i].n;
        (x.seenNames ||= []).push(old);
        played(r, old);
        if (r.pool?.length) r.pool = r.pool.filter((w) => !same(w.w, old));
        const [rep] = drawChaveItems(r, x.temaK || 'filmes', 1, [...x.seenNames, ...x.it.map((o) => o.n)]);
        if (!rep) return 'Não há mais itens diferentes para trocar.';
        x.it[i] = rep; x.seenNames.push(rep.n); x.hostCuts = (x.hostCuts || 0) + 1;
        for (const uid of Object.keys(x.vetos || {})) x.vetos[uid] = x.vetos[uid].filter((idx) => idx !== i);
      },
      aposta(r, p, m) { const x = r.r, v = clamp(m.v, 0, x.sz - 1, null); if (!mine(r, p, 'aposta') || v === null || x.bets[p.id] !== undefined) return; x.bets[p.id] = v; clock(r, p); done(r); },
      repesca(r, p, m) { const x = r.r, v = clamp(m.v, 0, x.sz - 1, null); if (!mine(r, p, 'repesca') || !needsRepesca(x, p.id) || v === null || !x.w.slice(0, 4).includes(v) || x.repesca[p.id] !== undefined) return; x.repesca[p.id] = v; clock(r, p); done(r); },
      duelo(r, p, m) { const x = r.r; if (!mine(r, p, 'duelo', 'desempate') || m.m !== x.m || ![0, 1].includes(m.v) || x.votes[p.id] !== undefined) return; x.votes[p.id] = m.v; clock(r, p); done(r); },
      minerva(r, p, m) { const x = r.r; if (!mine(r, p, 'minerva') || x.minerva !== p.id || ![0, 1].includes(m.v)) return; finishDuel(r, m.v, { minerva: p.id }); },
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
        if (ph === 'dica') { v.buzina = x.buzina || null; v.demorou = x.demorou === other(x.t); if (x.end) { v.ms = Math.max(0, x.end - Date.now()); v.tempo = cfg(r, 'dicaTempo'); } }
        if (boss2 || all) v.k = x.k;
        if (all) Object.assign(v, { win: x.win, why: x.why, delta: x.delta });
      } else if (r.kind === 'proibida' || r.kind === 'tempos') {
        Object.assign(v, { vez: x.t, who: x.who, turno: x.turn, turnos: x.turns || 0, stage: x.stage ?? null, prev: x.prev, n: x.n, resta: r.kind === 'tempos' ? x.deck.length : null, tempo: cfg(r, 'tempo') });
        if (ph === 'fala') {
          Object.assign(v, { ms: Math.max(0, x.end - Date.now()), ok: x.log.filter((l) => l.ok === 'sim').length, skips: 3 - x.skips, foul: x.foul || null });
          if (r.kind === 'tempos') Object.assign(v, { qv: (x.qv || []).length, qn: querem(r), meuQ: (x.qv || []).includes(me.id) });
          if (x.who === me.id || (r.kind === 'proibida' && me.tm !== x.t && x.ids.includes(me.id))) { const c = x.deck[0]; v.card = c.w ? { w: c.w, no: c.no } : { w: c }; } // o time que adivinha não recebe a carta
        }
      } else if (r.kind === 'infiltrado') {
        const t = x.solo ? 'a' : me.tm, inn = x.ids.includes(me.id), spy = inn && (x.solo ? x.spies.includes(me.id) : x.spy[t] === me.id);
        Object.assign(v, { solo: !!x.solo, meta: x.meta || 5, nSpies: x.solo ? x.spies.length : 1, role: !inn ? 'fora' : spy ? 'infiltrado' : 'leal', m: x.m, ms2: x.mis.length, pts: x.pts });
        if (x.solo && spy && x.spies.length > 1) v.parceiro = x.spies.filter((i) => i !== me.id);
        const q = x.mis[Math.min(x.m, x.mis.length - 1)];
        if (ph === 'missao' && inn) { v.q = q[t]; v.my = x.ans[me.id] ?? null; }
        if (ph === 'mfim') { v.qs = q; v.res = x.res.at(-1); }
        if (ph === 'conversa') v.ms = Math.max(0, x.end - Date.now());
        if (ph === 'acusa') v.myVote = x.votes[me.id] || null;
        if (ph === 'exposto') Object.assign(v, { spy: x.spy, spies: x.spies || [], caught: x.caught, votes: x.votes, win: x.win, mpts: x.mpts, delta: x.delta });
      } else {
        Object.assign(v, { tema: x.tema, sz: x.sz, it: x.it, m: x.m, ws: x.w, swapped: x.swapped || 0, hostCuts: x.hostCuts || 0, myBet: x.bets[me.id] ?? null, myRepesca: x.repesca?.[me.id] ?? null });
        if (ph === 'veto') v.myVeto = x.vetoDone?.includes(me.id) ? (x.vetos[me.id] || []) : null;
        if (ph === 'repesca') v.canRepesca = needsRepesca(x, me.id);
        if (ph === 'duelo' || ph === 'desempate' || ph === 'minerva') {
          v.d = duel(x, x.m); v.my = x.votes[me.id] ?? null;
          if (ph === 'desempate') { v.def = x.def; v.ms = Math.max(0, x.end - Date.now()); v.tempo = 15; }
          if (ph === 'minerva') v.minerva = x.minerva;
        }
        if (ph === 'campeao') v.zebra = x.zebra || [];
        if (ph === 'dfim' || ph === 'campeao') v.last = x.log.at(-1);
        if (ph === 'campeao') Object.assign(v, { bets: x.bets, repesca: x.repesca || {}, delta: x.delta });
      }
      return v;
    },
  };
};
