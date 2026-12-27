// Os 5 novos jogos de festa: Detetive ("Quem Matou o Mostarda?"), Apresentação no Escuro, Falso Especialista, Duelo de Pérolas e Mímica do Caos.
// Versão pós-Juiz: timers automáticos, anti-repetição (unheard/played), inclusão de tímidos/mais velhos, Pérola de Ouro, Rádio Caos e eventos!
const {
  DETETIVE, SLIDE_ARTES, PALESTRA_TEMAS, SLIDE_IDEIAS, PALESTRA_ESTILOS,
  ESPECIALIDADES, ARMADILHAS, ARMADILHAS_CATS, ESP_PERGUNTAS,
  PEROLAS_Q, PEROLAS_OURO, PEROLAS_IDEIAS, MIMICAS, RADIO_CAOS,
} = require('./acervo/festa');
const { PRONTAS } = require('./acervo/palestras');

module.exports = ({ pick, shuffle, rnd, id, clean, same, get, clamp, valid, online, tableOrder, rotate, unheard, played, pay, clock, boss, later }) => {
  const KINDS = ['detetive', 'palestra', 'especialista', 'perolas', 'mimica'];
  const RESULTS = ['det_fim', 'pal_fim', 'esp_fim', 'per_fim', 'mim_fim'];
  const MIN = { mimica: 4 }, NO = { mimica: 'Mímica do Caos' };
  const TIMED = [
    'det_vez', 'det_refuta', 'det_mostra', 'det_final',
    'pal_prep', 'pal_show', 'pal_vota',
    'esp_arm', 'esp_live', 'esp_check', 'esp_pesca',
    'per_resp', 'per_duelo', 'per_res', 'per_ouro_vota',
    'mim_cena', 'mim_passa', 'mim_atua', 'mim_chute', 'mim_vota',
  ];
  const kids = (r) => valid(r.cfg.packs).includes('criancas');
  const poolOf = (r, list) => list.filter((x) => !(x.adult && kids(r)));
  function fresh(r, list, key = (x) => x.t || x) {
    const ok = poolOf(r, list), base = ok.length ? ok : list;
    const got = pick(unheard(r, base, key));
    played(r, key(got));
    return got;
  }
  function freshMany(r, list, n, key = (x) => x.t || x) {
    const ok = poolOf(r, list), base = ok.length ? ok : list;
    const u = shuffle(unheard(r, base, key));
    const res = u.slice(0, n);
    if (res.length < n) {
      const used = new Set(res.map(key));
      for (const item of shuffle(base)) {
        if (res.length >= n) break;
        if (!used.has(key(item))) { res.push(item); used.add(key(item)); }
      }
    }
    for (const item of res) played(r, key(item));
    return res;
  }
  const someone = (r, ids) => { const here = ids.filter((i) => online(get(r, i))); return pick(here.length ? here : ids); };
  function least(r, ids, k) {
    const m = Math.min(...ids.map((i) => get(r, i)?.[k] || 0));
    const who = someone(r, ids.filter((i) => (get(r, i)?.[k] || 0) === m));
    if (get(r, who)) get(r, who)[k] = m + 1;
    return who;
  }
  function due(r, sec) {
    const x = r.r; x.end = Date.now() + sec * 1000; x.tempo = sec; x.tk = (x.tk || 0) + 1; arm(r);
  }
  function arm(r) {
    const x = r.r, tk = x?.tk;
    if (!x || !TIMED.includes(r.phase) || !x.end) return;
    later(r, Math.max(1200, x.end - Date.now()), () => { if (r.r === x && x.tk === tk && TIMED.includes(r.phase)) ring[r.phase]?.(r); });
  }
  const ring = {
    det_vez: nextDet,
    det_refuta: autoRefute,
    det_mostra: nextDet, det_final: closeFinal,
    pal_prep: startShow,
    pal_show: nextSlide,
    pal_vota: closePal,
    esp_arm: startInterview,
    esp_live: toCheck,
    esp_check: resolveCheck,
    esp_pesca: (r) => closeEsp(r, []),
    per_resp: startDuels,
    per_duelo: closePerDuel,
    per_res: advancePerDuel,
    per_ouro_vota: closeOuro,
    mim_cena: (r) => startMimPass(r),
    mim_passa: (r) => startMimAct(r),
    mim_atua: nextMimic,
    mim_chute: (r) => toMimVote(r),
    mim_vota: closeMim,
  };

  /* ---------- 1. Quem Matou o Mostarda? (Detetive) ---------- */
  const ALIBI_PROMPTS = [
    'Explique por que estava segurando isso às 2h da manhã!',
    'Dê uma desculpa super convincente olhando nos olhos da mesa!',
    'Fale seu álibi como se estivesse num depoimento de novela!',
    'Prove que você estava em outro lugar sem gaguejar!',
    'Jogue a culpa em outra pessoa da sala enquanto se defende!',
  ];
  function detetive(r, list, ids) {
    const n = ids.length > 5 ? 5 : 4;
    const S = freshMany(r, DETETIVE.suspeitos, n).map((x) => x.t);
    const C = freshMany(r, DETETIVE.comodos, n).map((x) => x.t);
    const A = freshMany(r, DETETIVE.armas, n).map((x) => x.t);
    const crime = [S[0], C[0], A[0]];
    const deck = shuffle([...S.slice(1), ...C.slice(1), ...A.slice(1)]);
    const abertas = deck.splice(0, 2); // duas inocentes viradas para todos
    const hands = Object.fromEntries(ids.map((i) => [i, []]));
    deck.forEach((card, k) => hands[ids[k % ids.length]].push(card));
    const seen = Object.fromEntries(ids.map((i) => [i, Object.fromEntries([...abertas.map((c) => [c, 'saiu']), ...hands[i].map((c) => [c, 'eu'])])]));
    const order = rotate(tableOrder(r, ids), rnd(ids.length));
    r.r = {
      ids, order, turn: 0, turnsPlayed: 0, used: {}, final: {}, pub: abertas,
      cards: { s: shuffle(S), c: shuffle(C), a: shuffle(A) },
      crime, hands, seen, skip: {}, wrong: [], ask: null, refuter: null, shown: null,
      alibiPrompt: null, alibiVotes: [], alibiPts: {},
      log: [], win: null, delta: {},
    };
    r.phase = 'det_vez';
    due(r, detSec(r.r) + 15); // a primeira vez tem tempo de ler as próprias cartas
  }
  const detSec = () => 55;
  function closeFinal(r) {
    const x = r.r, certos = x.ids.filter((i) => x.final[i]?.every((v, k) => v === x.crime[k]));
    x.winners = certos; endDet(r, certos[0] || null);
  }
  function autoRefute(r) {
    const x = r.r;
    if (!x.refuter || !x.ask) return nextDet(r);
    const match = (x.hands[x.refuter] || []).find((c) => x.ask.trio.includes(c));
    if (!match) return nextDet(r);
    x.shown = { by: x.refuter, card: match };
    (x.seen[x.ask.by] ||= {})[match] = x.refuter;
    x.alibiPrompt = pick(ALIBI_PROMPTS); x.alibiVotes = [];
    x.log.unshift({ by: x.ask.by, trio: x.ask.trio, ref: x.refuter, skipped: x.ask.skipped || [] });
    r.phase = 'det_mostra';
    due(r, 25);
  }
  function nextDet(r) {
    const x = r.r;
    if (!x.order.length) return endDet(r, null);
    x.turnsPlayed++;
    if (x.turnsPlayed >= 10) { r.phase = 'det_final'; due(r, 60); return; }
    for (let k = 0; k < x.order.length * 2; k++) {
      x.turn++;
      const cur = x.order[x.turn % x.order.length];
      if (x.skip[cur] > 0) { x.skip[cur]--; continue; }
      break;
    }
    x.ask = null; x.refuter = null; x.shown = null; x.alibiPrompt = null; x.alibiVotes = []; r.phase = 'det_vez';
    due(r, detSec(x));
  }
  function endDet(r, winner) {
    const x = r.r; x.win = winner; x.end = 0;
    const certos = x.winners || [winner];
    for (const i of x.ids) x.delta[i] = (certos.includes(i) ? 4 : 0) + Math.min(2, x.alibiPts[i] || 0); // álibi soma no máximo 2: quem resolve o caso sempre vence
    pay(r); r.phase = 'det_fim';
  }

  /* ---------- 2. Apresentação no Escuro (Palestra — Modo Editável por Partes + Rápido!) ---------- */
  const SLIDE_PARTS = ['capa', 'grafico', 'antes_depois', 'prova', 'depoimento', 'passos'];
  function palestra(r, list, ids) {
    const speaker = least(r, ids, 'pal');
    if (!['edit', 'rapido'].includes(r.cfg.palModo)) return prontos(r, ids, speaker);
    const tema = fresh(r, PALESTRA_TEMAS).t;
    const writers = shuffle(ids.filter((i) => i !== speaker));
    const modo = r.cfg.palModo === 'rapido' ? 'rapido' : 'edit';
    const artePool = freshMany(r, SLIDE_ARTES, Math.min(SLIDE_ARTES.length, writers.length * 4), (a) => a);
    const partPool = ['capa', ...shuffle(SLIDE_PARTS.slice(1))];
    const opts = {}, roles = {};
    writers.forEach((w, idx) => {
      opts[w] = artePool.slice(idx * 4, idx * 4 + 4);
      if (opts[w].length < 4) opts[w] = shuffle(SLIDE_ARTES).slice(0, 4);
      roles[w] = modo === 'edit' ? partPool[idx % partPool.length] : 'prova';
    });
    const styleOpts = freshMany(r, PALESTRA_ESTILOS, 3, (s) => s);
    const ideasBy = Object.fromEntries(writers.map((w) => [w, shuffle(poolOf(r, SLIDE_IDEIAS)).slice(0, 8).map((x) => x.t)]));
    r.r = {
      ids, speaker, tema, modo, opts, roles, styleOpts, style: null, ideasBy,
      subs: {}, slides: [], si: 0, rates: {}, best: {}, delta: {},
    };
    r.phase = 'pal_prep'; due(r, modo === 'edit' ? 85 : 50);
  }
  function prontos(r, ids, speaker) { // apresentação pronta: cada um escolhe entre duas versões da sua parte, e tudo combina com o tema
    const p = fresh(r, PRONTAS), writers = shuffle(ids.filter((i) => i !== speaker)).slice(0, 12), vagas = shuffle([0, 1, 2, 3, 4, 5]);
    const slot = Object.fromEntries(writers.map((w, k) => [w, vagas[k % 6]]));
    r.r = {
      ids, speaker, tema: p.t, modo: 'pronto', partes: p.partes, slot, opts: Object.fromEntries(writers.map((w) => [w, p.partes[slot[w]]])), roles: {},
      styleOpts: freshMany(r, PALESTRA_ESTILOS, 3, (s) => s), style: null, ideasBy: {}, subs: {}, slides: [], si: 0, rates: {}, best: {}, delta: {},
    };
    r.phase = 'pal_prep'; due(r, 30);
  }
  function startShow(r) {
    const x = r.r;
    if (!x.style) x.style = x.styleOpts[0];
    if (x.modo === 'pronto') { // na ordem da história; parte que ninguém escolheu é sorteada
      x.slides = x.partes.flatMap((l, k) => { const e = Object.entries(x.subs).filter(([i]) => x.slot[i] === k).map(([by, s]) => ({ by, ...s })); return e.length ? e : [{ by: null, ...pick(l) }]; });
      x.si = 0; x.perSlide = x.slides.length > 8 ? 15 : 20; r.phase = 'pal_show'; due(r, x.perSlide); return;
    }
    // Ordena os slides pela ordem lógica de uma palestra real (Capa -> Gráfico -> Antes/Depois -> Prova -> Depoimento -> 3 Passos)
    const list = Object.entries(x.subs)
      .map(([by, s]) => ({ by, ...s }))
      .sort((a, b) => SLIDE_PARTS.indexOf(a.kind || 'prova') - SLIDE_PARTS.indexOf(b.kind || 'prova'))
      .slice(0, 12);
    while (list.length < 3) list.push({ by: null, kind: 'prova', art: pick(SLIDE_ARTES), cap: fresh(r, SLIDE_IDEIAS).t });
    x.slides = list; x.si = 0;
    const perSlide = list.length > 9 ? 12 : list.length > 6 ? 15 : 20;
    x.perSlide = perSlide;
    r.phase = 'pal_show'; due(r, perSlide);
  }
  function nextSlide(r) {
    const x = r.r;
    if (x.si + 1 < x.slides.length) { x.si++; due(r, x.perSlide || 12); return; }
    x.rates = {}; x.best = {}; r.phase = 'pal_vota'; due(r, 22);
  }
  function closePal(r) {
    const x = r.r, rs = Object.values(x.rates);
    const avg = rs.length ? Math.round(rs.reduce((a, b) => a + b, 0) / rs.length) : 3;
    const bc = {}; for (const idx of Object.values(x.best)) bc[idx] = (bc[idx] || 0) + 1;
    const topB = Math.max(0, ...Object.values(bc));
    x.avg = avg; x.topSlide = topB ? Object.keys(bc).filter((k) => bc[k] === topB).map(Number) : [];
    const shownBy = new Set(x.slides.map((s) => s.by).filter(Boolean));
    for (const i of x.ids) x.delta[i] = i === x.speaker ? avg : (shownBy.has(i) ? 1 : 0);
    for (const idx of x.topSlide) { const by = x.slides[idx]?.by; if (by && x.ids.includes(by)) x.delta[by] += 2; }
    x.end = 0; pay(r); r.phase = 'pal_fim';
  }

  /* ---------- 3. Falso Especialista ---------- */
  function especialista(r, list, ids) {
    const spec = least(r, ids, 'esp');
    const hostE = least(r, ids.filter((i) => i !== spec), 'ent');
    const tema = fresh(r, ESPECIALIDADES).t;
    const trapObjs = freshMany(r, ARMADILHAS, 3);
    const prompts = freshMany(r, ESP_PERGUNTAS, 4, (q) => q);
    const bombPool = freshMany(r, ESP_PERGUNTAS.filter((q) => !prompts.includes(q)), 3, (q) => q);
    r.r = {
      ids, spec, hostE, tema,
      trapObjs, trapOpts: trapObjs.map((o) => o.t),
      prompts, bombPool, bombQ: null, votes: {}, trap: null, trapCat: null,
      bets: {}, suspect: {}, spokeVotes: {}, spoke: true,
      fishOpts: [], fish: null, delta: {},
    };
    r.phase = 'esp_arm'; due(r, 20);
  }
  function startInterview(r) {
    const x = r.r, n = x.trapOpts.length, cnt = Array(n).fill(0);
    for (const v of Object.values(x.votes)) if (v >= 0 && v < n) cnt[v]++;
    const top = shuffle(x.trapObjs.map((o, i) => i)).sort((a, b) => cnt[b] - cnt[a]).slice(0, 3);
    x.traps = top.map((i) => x.trapObjs[i].t); x.trap = x.traps.join(' · ');
    const outras = shuffle(poolOf(r, ARMADILHAS).map((o) => o.t).filter((t) => !x.traps.includes(t))).slice(0, 8 - x.traps.length);
    x.fishOpts = shuffle([...x.traps, ...outras]);
    r.phase = 'esp_live'; due(r, 85); // 10 s para decorar + 75 s de entrevista
  }
  function toCheck(r) {
    const x = r.r;
    const aud = x.ids.filter((i) => i !== x.spec && i !== x.hostE);
    if (!aud.length) { x.said = 3; r.phase = 'esp_pesca'; due(r, 18); return; }
    x.spokeVotes = {}; r.phase = 'esp_check'; due(r, 15);
  }
  function resolveCheck(r) { // a plateia decide quantas palavras saíram (mediana dos votos)
    const x = r.r, v = Object.values(x.spokeVotes).map(Number).sort((a, b) => a - b);
    x.said = v.length ? v[(v.length - 1) >> 1] : 2;
    if (x.said < 2) return closeEsp(r, []);
    r.phase = 'esp_pesca'; due(r, 30);
  }
  function closeEsp(r, picks) {
    const x = r.r, hits = picks.filter((w) => x.traps.includes(w)).length;
    x.fish = picks; x.hits = hits; x.spoke = x.said >= 2; x.caught = !x.spoke || hits >= 2;
    for (const i of x.ids) {
      if (i === x.hostE) x.delta[i] = x.spoke ? hits : 2;
      else if (i === x.spec) x.delta[i] = !x.spoke ? 0 : hits < 2 ? 3 : 1;
      else x.delta[i] = Number(x.spokeVotes[i]) === x.said ? 1 : 0;
    }
    x.end = 0; pay(r); r.phase = 'esp_fim';
  }

  /* ---------- 4. Duelo de Pérolas (Quiplash + Rodada Final Pérola de Ouro!) ---------- */
  function perolas(r, list, ids) {
    const isFinal = r.round >= 3; // sempre 3 rodadas, a última é a Pérola de Ouro
    const ideasBy = Object.fromEntries(ids.map((i) => [i, shuffle(PEROLAS_IDEIAS).slice(0, 10)]));
    if (isFinal) {
      const q = fresh(r, PEROLAS_OURO).t;
      r.r = { ids, ouro: true, q, ans: {}, votes: {}, ideasBy, delta: Object.fromEntries(ids.map((i) => [i, 0])) };
      r.phase = 'per_resp'; due(r, 45);
      return;
    }
    const ord = shuffle(ids), n = ord.length;
    const perP = n >= 9 ? 1 : 2, pairs = [];
    if (perP === 2) {
      for (let i = 0; i < n; i++) pairs.push([ord[i], ord[(i + 1) % n]]);
    } else {
      for (let i = 0; i < n; i += 2) pairs.push([ord[i], ord[(i + 1) % n]]);
    }
    const qs = pairs.map((p) => ({ q: fresh(r, PEROLAS_Q).t, p, ans: {}, votes: {} }));
    r.r = { ids, ouro: false, qs, at: 0, ideasBy, delta: Object.fromEntries(ids.map((i) => [i, 0])) };
    r.phase = 'per_resp'; due(r, perP === 2 || n % 2 ? 80 : 50);
  }
  const myQs = (x, i) => x.ouro ? [0] : x.qs.map((q, k) => q.p.includes(i) ? k : -1).filter((k) => k >= 0);
  function startDuels(r) {
    const x = r.r, fallbacks = shuffle(PEROLAS_IDEIAS);
    const nextFallback = () => fallbacks.pop() || pick(PEROLAS_IDEIAS);
    if (x.ouro) {
      x.auto = {}; for (const i of x.ids) if (!x.ans[i]) { x.ans[i] = nextFallback(); x.auto[i] = true; } // frase pronta não pontua
      x.ouroList = shuffle(x.ids.map((i) => ({ id: i, text: x.ans[i] })));
      x.votes = {};
      r.phase = 'per_ouro_vota'; due(r, 25);
      return;
    }
    for (const q of x.qs) {
      for (const i of q.p) if (!q.ans[i]) { q.ans[i] = nextFallback(); q.auto ||= {}; q.auto[i] = true; }
    }
    x.at = 0;
    return openPerDuel(r);
  }
  function openPerDuel(r) {
    const x = r.r, q = x.qs[x.at], [a, b] = q.p;
    // Deduplicação estrutural: só dispara Mentes Gêmeas se ambos escreveram (não em timeout!)
    if (!q.auto?.[a] && !q.auto?.[b] && same(q.ans[a], q.ans[b])) {
      q.twins = true; q.score = [0, 0]; q.lavada = false;
      x.delta[a] = (x.delta[a] || 0) + 2; x.delta[b] = (x.delta[b] || 0) + 2;
      if (x.at >= x.qs.length - 1) { x.end = 0; pay(r); r.phase = 'per_fim'; }
      else { r.phase = 'per_res'; due(r, 14); }
      return;
    }
    r.phase = 'per_duelo'; due(r, 18);
  }
  function closePerDuel(r) {
    const x = r.r, q = x.qs[x.at], [a, b] = q.p;
    const va = Object.values(q.votes).filter((v) => v === 0).length;
    const vb = Object.values(q.votes).filter((v) => v === 1).length;
    const total = va + vb;
    q.score = [va, vb];
    q.lavada = total >= 2 && (va === 0 || vb === 0);
    x.delta[a] = (x.delta[a] || 0) + (q.auto?.[a] ? 0 : va + (q.lavada && va > 0 ? 2 : 0)); // frase pronta não pontua
    x.delta[b] = (x.delta[b] || 0) + (q.auto?.[b] ? 0 : vb + (q.lavada && vb > 0 ? 2 : 0));
    if (x.at >= x.qs.length - 1) { x.end = 0; pay(r); r.phase = 'per_fim'; }
    else { r.phase = 'per_res'; due(r, 14); }
  }
  function advancePerDuel(r) {
    r.r.at++; openPerDuel(r);
  }
  function closeOuro(r) {
    const x = r.r, cnt = {};
    for (const v of Object.values(x.votes)) cnt[v] = (cnt[v] || 0) + 1;
    const top = Math.max(0, ...Object.values(cnt));
    x.ouroCounts = cnt;
    x.ouroWin = top ? Object.keys(cnt).filter((k) => cnt[k] === top) : [];
    for (const i of x.ids) x.delta[i] = x.auto?.[i] ? 0 : (cnt[i] || 0) * 2 + (x.ouroWin.length === 1 && x.ouroWin.includes(i) ? 2 : 0);
    x.end = 0; pay(r); r.phase = 'per_fim';
  }

  /* ---------- 5. Mímica do Caos (+ Rádio Caos reformulado para presencial!) ---------- */
  function mimica(r, list, ids) {
    const modo = r.cfg.mimModo === 'mimica' ? 'mimica' : 'radio';
    if (modo === 'radio') {
      const actor = least(r, ids, 'mim');
      r.r = {
        ids, modo: 'radio', actor, chain: [actor], cena: fresh(r, RADIO_CAOS).t,
        swapped: false, at: 0, guesses: {}, votes: {}, star: {}, delta: {},
      };
      r.phase = 'mim_cena'; due(r, 20);
      return;
    }
    // Rotaciona via least(..., 'mim') para ninguém ficar sempre como Juiz Neutro!
    const chain = [];
    const avail = [...ids];
    const sz = ids.length < 5 ? 3 : 4; // sempre sobra alguém de fora para julgar
    while (chain.length < sz && avail.length) {
      const w = least(r, avail, 'mim');
      chain.push(w);
      avail.splice(avail.indexOf(w), 1);
    }
    r.r = { ids, modo: 'mimica', chain: shuffle(chain), cena: fresh(r, MIMICAS).t, swapped: false, at: 0, guess: '', votes: {}, star: {}, delta: {} };
    r.phase = 'mim_cena'; due(r, 20);
  }
  function startMimPass(r) {
    const x = r.r;
    if (x.modo === 'radio') { r.phase = 'mim_atua'; due(r, 25); return; }
    x.primeiro ||= x.chain[0]; // só quem começou recebe a cena
    r.phase = 'mim_passa'; due(r, 12);
  }
  function startMimAct(r) {
    r.phase = 'mim_atua'; due(r, 20);
  }
  function nextMimic(r) {
    const x = r.r;
    if (x.modo === 'radio') { r.phase = 'mim_chute'; due(r, 25); return; }
    if (x.at + 1 < x.chain.length - 1) { x.at++; r.phase = 'mim_passa'; due(r, 12); return; }
    r.phase = 'mim_chute'; due(r, 25);
  }
  function toMimVote(r) {
    const x = r.r;
    if (x.modo === 'radio') {
      const grupos = {}; // chutes iguais viram um só, para não dividir os votos
      for (const [id, text] of Object.entries(x.guesses)) (grupos[chave(text)] ||= { id, text, ids: [] }).ids.push(id);
      x.guessList = shuffle(Object.values(grupos));
      if (!x.guessList.length) return closeMim(r);
      r.phase = 'mim_vota'; due(r, 20);
      return;
    }
    x.guess ||= 'Não faço ideia!';
    r.phase = 'mim_vota'; due(r, 18);
  }
  function closeMim(r) {
    const x = r.r;
    if (x.modo === 'radio') {
      const sc = {}; for (const who of Object.values(x.star)) sc[who] = (sc[who] || 0) + 1;
      const top = Math.max(0, ...Object.values(sc));
      x.best = top && (sc.ninguem || 0) < top ? x.guessList.filter((g) => sc[g.id] === top).flatMap((g) => g.ids) : [];
      x.hit = x.best.length > 0;
      for (const i of x.ids) x.delta[i] = (x.best.includes(i) ? 3 : 0) + (i === x.actor && x.hit ? 2 : 0);
      x.end = 0; pay(r); r.phase = 'mim_fim';
      return;
    }
    const judges = x.ids.filter((i) => !x.chain.includes(i));
    const sc = {}; for (const who of Object.values(x.star)) sc[who] = (sc[who] || 0) + 1;
    const topS = Math.max(0, ...Object.values(sc));
    x.best = topS ? Object.keys(sc).filter((k) => sc[k] === topS) : [];
    x.hit = x.best.length > 0;
    for (const i of x.ids) x.delta[i] = (x.best.includes(i) ? 3 : 0) + (judges.includes(i) && x.star[i] ? 1 : 0);
    x.end = 0; pay(r); r.phase = 'mim_fim';
  }

  // na votação às cegas, o celular recebe k0, k1… no lugar de quem escreveu
  const chave = (t) => t.normalize('NFD').replace(/[^a-z0-9 ]/gi, '').toLowerCase().replace(/^(um|uma|o|a|os|as) /, '').trim();
  const cego = (l, eu) => (l || []).map((o, i) => ({ id: o.id === eu || o.ids?.includes(eu) ? eu : `k${i}`, text: o.text }));
  const dono = (l, k) => /^k\d+$/.test(k) ? l?.[Number(k.slice(1))]?.id : k;
  const senha = (l, id) => { const i = (l || []).findIndex((o) => o.id === id); return i < 0 ? null : `k${i}`; };

  /* ---------- interface comum ---------- */
  const close = {
    det_vez: nextDet, det_refuta: autoRefute, det_mostra: nextDet, det_final: closeFinal,
    pal_prep: startShow, pal_show: nextSlide, pal_vota: closePal,
    esp_arm: startInterview, esp_live: toCheck, esp_check: resolveCheck, esp_pesca: (r) => closeEsp(r, []),
    per_resp: startDuels, per_duelo: closePerDuel, per_res: advancePerDuel, per_ouro_vota: closeOuro,
    mim_cena: startMimPass, mim_passa: startMimAct, mim_atua: nextMimic, mim_chute: toMimVote, mim_vota: closeMim,
  };
  function isDone(r, i) {
    const x = r.r;
    switch (r.phase) {
      case 'det_vez': return x.order[x.turn % x.order.length] !== i;
      case 'det_refuta': return x.refuter !== i;
      case 'det_mostra': return x.order[x.turn % x.order.length] !== i;
      case 'det_final': return x.final[i] !== undefined;
      case 'pal_prep': return i === x.speaker ? !!x.style : !!x.subs[i] || (x.modo === 'pronto' && !x.opts[i]);
      case 'pal_vota': return i === x.speaker || (x.rates[i] !== undefined && x.best[i] !== undefined);
      case 'esp_arm': return i === x.spec || i === x.hostE || x.votes[i] !== undefined;
      case 'esp_check': return i === x.hostE || x.spokeVotes[i] !== undefined;
      case 'esp_pesca': return i !== x.hostE;
      case 'per_resp': return x.ouro ? !!x.ans[i] : myQs(x, i).every((k) => !!x.qs[k].ans[i]);
      case 'per_duelo': { const q = x.qs[x.at]; return q.p.includes(i) || q.votes[i] !== undefined; }
      case 'per_ouro_vota': return x.votes[i] !== undefined;
      case 'mim_cena': return i !== x.chain[0];
      case 'mim_passa': case 'mim_atua': return i !== x.chain[x.at];
      case 'mim_chute': return x.modo === 'radio' ? (i === x.actor || !!x.guesses[i]) : i !== x.chain.at(-1);
      case 'mim_vota': {
        if (x.modo === 'radio') return i === x.actor || !!x.star[i];
        return !!x.star[i];
      }
    }
    return false;
  }
  const WAITS = ['pal_prep', 'pal_vota', 'esp_arm', 'esp_check', 'per_resp', 'per_duelo', 'per_ouro_vota', 'mim_chute', 'mim_vota', 'det_final'];
  const done = (r) => {
    if (r.phase === 'mim_chute' && r.r.modo !== 'radio') return; // só espera todos no modo Rádio Caos
    if (WAITS.includes(r.phase) && r.r.ids.every((i) => isDone(r, i))) close[r.phase](r);
  };
  const mine = (r, p, ...ph) => KINDS.includes(r.kind) && ph.includes(r.phase) && r.r?.ids.includes(p.id);

  return {
    KINDS, RESULTS, MIN, TIMED, has: (k) => KINDS.includes(k),
    start: { detetive, palestra, especialista, perolas, mimica },
    settle() {}, done: isDone, arm, auto: done,
    next(r) { if (r.phase === 'per_res') { advancePerDuel(r); return true; } return false; },
    few: (r, n) => MIN[r.kind] && n < MIN[r.kind] ? `${NO[r.kind]} precisa de pelo menos ${MIN[r.kind]} pessoas.` : '',
    force: (r) => close[r.phase]?.(r),
    leave(r, pid) {
      const x = r.r;
      if (r.kind === 'detetive') {
        // Revela as cartas de quem caiu no bloquinho de todos em vez de derrubar a partida!
        const dropped = x.hands[pid] || [];
        for (const i of x.ids) if (i !== pid) for (const c of dropped) (x.seen[i] ||= {})[c] = 'saiu';
        const vez = x.turn % x.order.length, saiu = x.order.indexOf(pid), eraVez = saiu === vez;
        x.ids = x.ids.filter((i) => i !== pid);
        x.order = x.order.filter((i) => i !== pid);
        x.turn = x.order.length * 9 + vez - (saiu < vez || eraVez ? 1 : 0);
        delete x.hands[pid];
        if (x.order.length < 3) return false;
        if (eraVez || x.refuter === pid) nextDet(r);
        return true;
      }
      if (r.kind === 'mimica') {
        if (x.modo === 'radio' && x.actor === pid) return false;
        const lugar = x.chain.indexOf(pid);
        x.ids = x.ids.filter((i) => i !== pid);
        const atuando = lugar >= 0 && lugar === x.at && (r.phase === 'mim_passa' || r.phase === 'mim_atua');
        if (atuando && !lugar) return false; // saiu quem sabia a cena: rodada nova
        if (lugar >= 0 && lugar <= x.at && x.at) x.at--;
        x.chain = x.chain.filter((i) => i !== pid);
        if (x.ids.length < 3 || (x.modo !== 'radio' && (x.chain.length < 3 || x.ids.every((i) => x.chain.includes(i))))) return false; // sem ninguém de fora, a fila se julgaria
        if (atuando) { r.phase = 'mim_passa'; due(r, 12); return true; } // a pessoa anterior repete para a próxima
        if (x.at >= x.chain.length - 1 && (r.phase === 'mim_passa' || r.phase === 'mim_atua')) nextMimic(r);
        return true;
      }
      if ((r.kind === 'palestra' && x.speaker === pid) || (r.kind === 'especialista' && [x.spec, x.hostE].includes(pid))) return false;
      x.ids = x.ids.filter((i) => i !== pid);
      for (const o of [x.subs, x.rates, x.best, x.votes, x.star, x.bets, x.spokeVotes, x.guesses, x.ans, x.delta]) if (o) delete o[pid];
      return x.ids.length >= 3;
    },
    note() {},
    PAYS: {
      detetive: (x) => {
        const wrong = (x.wrong || []).filter((i) => i !== x.win && x.ids.includes(i));
        if (wrong.length) return wrong;
        const losers = x.ids.filter((i) => i !== x.win);
        return losers.length ? [losers[0]] : [];
      },
      palestra: (x) => (x.avg <= 2 ? [x.speaker] : []),
      especialista: (x) => [x.caught ? x.spec : x.hostE],
      perolas: (x) => { const low = Math.min(...x.ids.map((i) => x.delta[i] || 0)); return x.ids.filter((i) => (x.delta[i] || 0) === low).slice(0, 2); },
      mimica: (x) => {
        if (x.hit) return [];
        if (x.modo === 'radio') return [x.actor];
        return x.chain.filter((i) => !x.best?.includes(i)).slice(-1);
      },
    },
    acts: {
      /* Detetive */
      detAsk(r, p, m) {
        const x = r.r;
        if (!mine(r, p, 'det_vez') || x.order[x.turn % x.order.length] !== p.id) return;
        const [s, c, a] = [m.s, m.c, m.a];
        if (!x.cards.s.includes(s) || !x.cards.c.includes(c) || !x.cards.a.includes(a)) return 'Escolha suspeito, cômodo e arma.';
        const pos = x.order.indexOf(p.id), ring = [...x.order.slice(pos + 1), ...x.order.slice(0, pos)];
        const skipped = [];
        let who = null;
        for (const i of ring) {
          if (x.hands[i]?.some((card) => [s, c, a].includes(card))) { who = i; break; }
          skipped.push(i);
        }
        x.ask = { by: p.id, trio: [s, c, a], skipped };
        if (who) { x.refuter = who; r.phase = 'det_refuta'; due(r, 25); }
        else { x.refuter = null; x.shown = null; x.log.unshift({ by: p.id, trio: [s, c, a], ref: null, skipped }); r.phase = 'det_mostra'; due(r, 15); }
      },
      detShow(r, p, m) {
        const x = r.r;
        if (!mine(r, p, 'det_refuta') || x.refuter !== p.id) return;
        const card = m.card;
        if (!x.hands[p.id]?.includes(card) || !x.ask.trio.includes(card)) return;
        x.shown = { by: p.id, card };
        (x.seen[x.ask.by] ||= {})[card] = p.id;
        x.alibiPrompt = pick(ALIBI_PROMPTS); x.alibiVotes = [];
        x.log.unshift({ by: x.ask.by, trio: x.ask.trio, ref: p.id, skipped: x.ask.skipped || [] });
        r.phase = 'det_mostra'; due(r, 25);
      },
      detAlibi(r, p) {
        const x = r.r;
        if (!mine(r, p, 'det_mostra') || !x.refuter || p.id === x.refuter || x.alibiVotes.includes(p.id)) return;
        x.alibiVotes.push(p.id);
        const need = Math.max(1, Math.ceil((x.ids.length - 1) / 2));
        if (x.alibiVotes.length === need) x.alibiPts[x.refuter] = (x.alibiPts[x.refuter] || 0) + 1;
      },
      detSecreta(r, p, m) {
        const x = r.r, trio = [m.s, m.c, m.a];
        if (!mine(r, p, 'det_mostra', 'det_final') || !x.ids.includes(p.id) || !trio.every((v, k) => [x.cards.s, x.cards.c, x.cards.a][k].includes(v))) return;
        if (r.phase === 'det_final') { if (!x.final[p.id]) { x.final[p.id] = trio; done(r); } return; }
        if (x.used[p.id]) return 'Você já usou a acusação secreta.';
        x.used[p.id] = true;
        if (trio.every((v, k) => v === x.crime[k])) endDet(r, p.id);
      },
      detNext(r, p) { const x = r.r; if (mine(r, p, 'det_mostra') && (x.ask.by === p.id || boss(r) === p.id)) nextDet(r); },
      detAccuse(r, p, m) {
        const x = r.r;
        if (!mine(r, p, 'det_vez', 'det_mostra') || x.order[x.turn % x.order.length] !== p.id) return;
        const trio = [m.s, m.c, m.a];
        if (trio.every((v, k) => v === x.crime[k])) return endDet(r, p.id);
        x.skip[p.id] = 1; // perde só 1 turno (ninguém fica fora da partida!)
        if (!x.wrong.includes(p.id)) x.wrong.push(p.id);
        x.log.unshift({ by: p.id, trio, fail: true });
        nextDet(r);
      },
      /* Apresentação no Escuro */
      palStyle(r, p, m) {
        const x = r.r;
        if (!mine(r, p, 'pal_prep') || p.id !== x.speaker || !x.styleOpts.includes(m.style)) return;
        x.style = m.style; done(r);
      },
      palSlide(r, p, m) {
        const x = r.r;
        if (!mine(r, p, 'pal_prep') || p.id === x.speaker || x.subs[p.id]) return;
        if (x.modo === 'pronto') {
          const s = x.opts[p.id]?.[clamp(m.v, 0, 1, -1)]; if (!s) return;
          if (Object.values(x.subs).some((o) => o.cap === s.cap)) return 'Já escolheram esse. Pegue o outro.';
          x.subs[p.id] = s; clock(r, p); done(r); return;
        }
        const kind = x.roles?.[p.id] || 'prova';
        const art = SLIDE_ARTES.includes(m.art) ? m.art : pick(x.opts[p.id] || SLIDE_ARTES);
        const art2 = SLIDE_ARTES.includes(m.art2) ? m.art2 : pick(SLIDE_ARTES.filter((a) => a !== art));
        let sub = null;
        if (kind === 'capa') {
          const t1 = clean(m.t1, 46), t2 = clean(m.t2, 56);
          if (!t1) return 'Escreva o título da capa.';
          sub = { kind, cap: t1, t1, t2: t2 || 'Apresentação 100% verídica' };
        } else if (kind === 'grafico') {
          const t1 = clean(m.t1, 46), b1 = clean(m.b1, 24), b2 = clean(m.b2, 24), b3 = clean(m.b3, 24);
          if (!t1 || !b1 || !b2) return 'Preencha o título e pelo menos 2 barras do gráfico.';
          sub = { kind, cap: t1, t1, bars: [b1, b2, b3 || 'Sorte pura'] };
        } else if (kind === 'antes_depois') {
          const t1 = clean(m.t1, 34), t2 = clean(m.t2, 34);
          if (!t1 || !t2) return 'Escreva as legendas de ANTES e DEPOIS.';
          sub = { kind, art, art2, cap: `${t1} → ${t2}`, t1, t2 };
        } else if (kind === 'depoimento') {
          const t1 = clean(m.t1, 64), t2 = clean(m.t2, 30);
          if (!t1) return 'Escreva a frase do depoimento.';
          sub = { kind, cap: `“${t1}”`, t1, t2: t2 || 'Especialista anônimo' };
        } else if (kind === 'passos') {
          const b1 = clean(m.b1, 36), b2 = clean(m.b2, 36), b3 = clean(m.b3, 36);
          if (!b1 || !b2) return 'Escreva pelo menos 2 passos do plano.';
          sub = { kind, cap: `Plano: ${b1}`, steps: [b1, b2, b3 || 'Lucro imediato!'] };
        } else {
          const cap = clean(m.cap || m.t1, 52);
          if (!cap) return 'Escreva uma legenda maluca para o slide.';
          sub = { kind: 'prova', art, cap };
        }
        // Deduplicação estrutural de slides na mesma palestra
        if (Object.values(x.subs).some((o) => same(o.cap, sub.cap))) return 'Alguém já escreveu um slide igualzinho! Invente outro.';
        x.subs[p.id] = sub; clock(r, p); done(r);
      },
      palNext(r, p) { if (mine(r, p, 'pal_show') && (p.id === r.r.speaker || boss(r) === p.id)) nextSlide(r); },
      palVote(r, p, m) {
        const x = r.r;
        if (!mine(r, p, 'pal_vota') || p.id === x.speaker) return;
        const rate = clamp(m.rate, 1, 5, null), best = clamp(m.best, 0, x.slides.length - 1, null);
        if (rate !== null) x.rates[p.id] = rate;
        if (best !== null && x.slides[best]?.by !== p.id) x.best[p.id] = best;
        done(r);
      },
      /* Falso Especialista */
      espArm(r, p, m) {
        const x = r.r, v = clamp(m.v, 0, x.trapOpts.length - 1, null);
        if (!mine(r, p, 'esp_arm') || [x.spec, x.hostE].includes(p.id) || v === null || x.votes[p.id] !== undefined) return;
        x.votes[p.id] = v; clock(r, p); done(r);
      },
      espBet(r, p, m) {
        const x = r.r;
        if (!mine(r, p, 'esp_live') || [x.spec, x.hostE].includes(p.id)) return;
        if (m.bomb && !x.bombQ && x.bombPool?.length) x.bombQ = { q: pick(x.bombPool), by: p.id };
      },
      espDone(r, p) { if (mine(r, p, 'esp_live') && (p.id === r.r.hostE || boss(r) === p.id)) { if (r.r.end - Date.now() > 45000) return 'A entrevista precisa durar pelo menos 30 segundos.'; toCheck(r); } },
      espCheck(r, p, m) {
        const x = r.r;
        if (!mine(r, p, 'esp_check') || p.id === x.hostE || !['0', '1', '2', '3'].includes(m.v) || x.spokeVotes[p.id]) return;
        x.spokeVotes[p.id] = m.v; clock(r, p); done(r);
      },
      espFish(r, p, m) {
        const x = r.r;
        const w = [...new Set(Array.isArray(m.w) ? m.w : [])].filter((o) => x.fishOpts.includes(o));
        if (!mine(r, p, 'esp_pesca') || p.id !== x.hostE || w.length !== 3) return;
        closeEsp(r, w);
      },
      /* Duelo de Pérolas */
      perAns(r, p, m) {
        const x = r.r;
        if (!mine(r, p, 'per_resp')) return;
        const t = clean(m.text, 64); if (!t) return 'Escreva sua resposta.';
        if (x.ouro) {
          if (x.ans[p.id]) return;
          if (Object.values(x.ans).some((o) => same(o, t))) return 'Alguém já mandou essa mesma resposta! Escreva outra.';
          x.ans[p.id] = t; clock(r, p); done(r); return;
        }
        const k = clamp(m.k, 0, x.qs.length - 1, null);
        if (k === null || !x.qs[k].p.includes(p.id) || x.qs[k].ans[p.id]) return;
        x.qs[k].ans[p.id] = t; clock(r, p); done(r);
      },
      perVote(r, p, m) {
        const x = r.r;
        if (mine(r, p, 'per_ouro_vota')) {
          const quem = dono(x.ouroList, m.id);
          if (x.votes[p.id] !== undefined || !x.ids.includes(quem) || quem === p.id) return;
          x.votes[p.id] = quem; clock(r, p); done(r); return;
        }
        const q = x.qs?.[x.at];
        if (!mine(r, p, 'per_duelo') || !q || q.p.includes(p.id) || q.votes[p.id] !== undefined || ![0, 1].includes(m.v)) return;
        q.votes[p.id] = m.v; clock(r, p); done(r);
      },
      /* Mímica do Caos / Rádio Caos */
      mimSwap(r, p) {
        const x = r.r;
        if (mine(r, p, 'mim_cena') && p.id === x.chain[0] && !x.swapped) {
          x.swapped = true;
          x.cena = fresh(r, x.modo === 'radio' ? RADIO_CAOS : MIMICAS).t;
        }
      },
      mimGo(r, p) {
        const x = r.r;
        if (mine(r, p, 'mim_cena') && p.id === x.chain[0]) { startMimPass(r); return; }
        if (mine(r, p, 'mim_passa') && p.id === x.chain[x.at]) { startMimAct(r); return; }
        if (mine(r, p, 'mim_atua') && (p.id === x.chain[x.at] || (x.modo === 'radio' && p.id === x.actor))) nextMimic(r);
      },
      mimGuess(r, p, m) {
        const x = r.r;
        if (!mine(r, p, 'mim_chute')) return;
        const t = clean(m.text, 64); if (!t) return 'Escreva o que você acha que era!';
        if (x.modo === 'radio') {
          if (p.id === x.actor || x.guesses[p.id]) return;
          x.guesses[p.id] = t; clock(r, p); done(r); return;
        }
        if (p.id !== x.chain.at(-1)) return;
        x.guess = t; toMimVote(r);
      },
      mimVote(r, p, m) {
        const x = r.r;
        if (!mine(r, p, 'mim_vota')) return;
        if (x.modo === 'radio') {
          if (p.id === x.actor) return;
          const quem = m.star === 'ninguem' ? 'ninguem' : dono(x.guessList, m.star);
          if (quem === 'ninguem' || x.guessList.some((g) => g.id === quem && !g.ids.includes(p.id))) { x.star[p.id] = quem; done(r); }
          return;
        }
        if (['s', 'n'].includes(m.hit)) x.votes[p.id] = m.hit;
        if (x.chain.includes(m.star) && m.star !== p.id) x.star[p.id] = m.star;
        done(r);
      },
    },
    view(r, me) {
      const x = r.r, ph = r.phase, v = { delta: RESULTS.includes(ph) ? x.delta : undefined };
      if (TIMED.includes(ph) && x.end) Object.assign(v, { ms: Math.max(0, x.end - Date.now()), tempo: x.tempo || 30 });
      if (r.kind === 'detetive') {
        Object.assign(v, {
          cur: x.order[x.turn % x.order.length], order: x.order, evento: x.evento,
          cards: x.cards, hand: x.hands[me.id] || [], seen: x.seen[me.id] || {},
          skip: x.skip, used: !!x.used[me.id], enviou: !!x.final[me.id], winners: x.winners || [], ask: x.ask, refuter: x.refuter, log: x.log.slice(0, 24),
          alibiPrompt: x.alibiPrompt, alibiVotes: (x.alibiVotes || []).length, myAlibi: (x.alibiVotes || []).includes(me.id), alibiPts: x.alibiPts || {},
        });
        if (ph === 'det_mostra' && x.shown && (x.ask.by === me.id || x.shown.by === me.id)) v.shown = x.shown;
        if (ph === 'det_fim') Object.assign(v, { crime: x.crime, win: x.win });
      } else if (r.kind === 'palestra') {
        Object.assign(v, { speaker: x.speaker, tema: x.tema, modo: x.modo, role: x.roles?.[me.id] || 'prova', style: me.id === x.speaker || ph === 'pal_fim' ? x.style : null, ideas: x.ideasBy[me.id] || [] });
        if (ph === 'pal_prep') Object.assign(v, { opts: x.opts[me.id] || [], mySub: x.subs[me.id] || null, styleOpts: me.id === x.speaker ? x.styleOpts : [] });
        if (ph === 'pal_show') Object.assign(v, { slide: { ...x.slides[x.si], by: null }, si: x.si, total: x.slides.length });
        if (ph === 'pal_vota' || ph === 'pal_fim') Object.assign(v, { slides: ph === 'pal_fim' ? x.slides : x.slides.map((s) => ({ ...s, by: s.by === me.id ? me.id : null })), myRate: x.rates[me.id] ?? null, myBest: x.best[me.id] ?? null, avg: x.avg, topSlide: x.topSlide || [] });
      } else if (r.kind === 'especialista') {
        Object.assign(v, { spec: x.spec, hostE: x.hostE, tema: x.tema });
        if (ph === 'esp_arm') Object.assign(v, { trapOpts: me.id === x.hostE || me.id === x.spec ? [] : x.trapOpts, myVote: x.votes[me.id] ?? null });
        if (ph === 'esp_live') {
          Object.assign(v, {
            trap: me.id !== x.hostE ? x.trap : null,
            prompts: me.id === x.hostE ? x.prompts : [],
            bombQ: x.bombQ || null,
          });
        }
        if (ph === 'esp_check') Object.assign(v, { trap: me.id !== x.hostE ? x.trap : null, myCheck: x.spokeVotes[me.id] || null });
        if (ph === 'esp_pesca') Object.assign(v, { fishOpts: x.fishOpts, trap: me.id !== x.hostE ? x.trap : null });
        if (ph === 'esp_fim') Object.assign(v, { trap: x.trap, fish: x.fish, caught: x.caught, spoke: x.spoke, traps: x.traps, said: x.said, hits: x.hits });
      } else if (r.kind === 'perolas') {
        v.ouro = !!x.ouro;
        if (ph === 'per_resp') {
          v.ideas = x.ideasBy[me.id] || PEROLAS_IDEIAS.slice(0, 10);
          v.tasks = x.ouro
            ? [{ k: 0, q: x.q, ans: x.ans[me.id] || null }]
            : myQs(x, me.id).map((k) => ({ k, q: x.qs[k].q, ans: x.qs[k].ans[me.id] || null }));
        } else if (x.ouro) {
          Object.assign(v, { q: x.q, ouroList: ph === 'per_ouro_vota' ? cego(x.ouroList, me.id) : x.ouroList || [], myVote: ph === 'per_ouro_vota' ? senha(x.ouroList, x.votes[me.id]) : null, ouroCounts: x.ouroCounts || {}, ouroWin: x.ouroWin || [] });
        } else {
          const q = x.qs[x.at];
          Object.assign(v, { at: x.at, total: x.qs.length, q: q.q, pair: [q.ans[q.p[0]], q.ans[q.p[1]]], mine: q.p.includes(me.id), myVote: q.votes[me.id] ?? null });
          if (ph === 'per_res' || ph === 'per_fim') Object.assign(v, { owners: q.p, score: q.score, auto: q.p.map((i) => !!q.auto?.[i]), votos: [0, 1].map((v) => Object.keys(q.votes).filter((i) => q.votes[i] === v)), lavada: !!q.lavada, twins: !!q.twins });
        }
      } else {
        Object.assign(v, {
          chain: x.chain, modo: x.modo, actor: x.actor || (ph === 'mim_cena' ? x.chain[0] : x.primeiro || x.chain[0]), at: x.at,
          cur: x.chain[x.at], nextP: x.chain[x.at + 1] || null, lastP: x.chain.at(-1), swapped: x.swapped,
          judges: x.modo === 'radio' ? [] : x.ids.filter((i) => !x.chain.includes(i)),
        });
        if ((ph === 'mim_cena' || ph === 'mim_passa' || ph === 'mim_atua') && (me.id === (x.actor || (ph === 'mim_cena' ? x.chain[0] : x.primeiro)) || (x.modo !== 'radio' && ph !== 'mim_cena' && x.ids.includes(me.id) && (!x.chain.includes(me.id) || x.chain.indexOf(me.id) < x.at)))) v.cena = x.cena; // a plateia e quem já atuou sabem a cena: assistem rindo
        if (ph === 'mim_chute' && x.modo === 'radio') v.myGuess = x.guesses[me.id] || null;
        if (ph === 'mim_vota' || ph === 'mim_fim') {
          Object.assign(v, {
            cena: x.cena, guess: x.guess, guessList: ph === 'mim_vota' ? cego(x.guessList, me.id) : (x.guessList || []).flatMap((g) => g.ids.map((id) => ({ id, text: g.text }))),
            myHit: x.votes[me.id] || null, myStar: x.modo === 'radio' ? !!x.star[me.id] : x.star[me.id] || null, hit: x.hit, best: x.best || [],
          });
        }
      }
      return v;
    },
  };
};
