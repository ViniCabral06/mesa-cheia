// Quem Disse Isso?, Ordem Secreta e Desenho sem Fio: as regras. O servidor passa as ferramentas; as telas ficam em public/novos.js.
const { QUEM, FALAS, FICCAO, PESADOS, PERGUNTAS, ESCALAS, CENAS } = require('./frases');

module.exports = ({ pick, shuffle, rnd, id, clean, same, get, clamp, valid, tableOrder, rotate, unheard, heard, played, pay, clock, boss, later }) => {
  const KINDS = ['disse', 'ordem', 'desenho'];
  const RESULTS = ['quoted', 'owned', 'sorted', 'arted'];
  const fresh = (r, list, key) => { const got = pick(unheard(r, list, key)); played(r, key(got)); return got; };

  /* ---------- Quem Disse Isso? ---------- */
  // Brasil e Pop: só quem a mesa brasileira toda (16 a 65 anos) conhece.
  const BR_FUT = ['romario', 'ronaldo', 'maradona', 'cr7', 'dada'];
  const BR_TV = ['patrao', 'faustao', 'galvao', 'hebe', 'dercy', 'anamaria', 'xuxa', 'luana', 'clodovil', 'tim', 'zeca', 'rc'];
  const BR_FIC = ['madruga', 'homer'];
  const GRINGOS = ['trump', 'musk', 'tyson', 'arnold', 'putin', 'diddy', 'epstein', 'borat', 'cartman']; // os de fora mais conhecidos por aqui; o resto fica no modo Todos
  const POP_BR = new Set([...BR_FUT, ...BR_TV, ...BR_FIC, ...GRINGOS]);
  function disse(r, list, ids) {
    if (r.cfg.fonte === 'mesa') {
      r.r = { ids, mesa: true, q: fresh(r, PERGUNTAS, (q) => q), says: {}, list: [], at: 0, votes: {}, now: {}, delta: {}, hits: [] };
      r.phase = 'confess'; return;
    }
    const kids = valid(r.cfg.packs).includes('criancas'), brOnly = r.cfg.mundo !== 'todos';
    const base = brOnly ? FALAS.filter((f) => POP_BR.has(f[0])) : FALAS;
    const mixed = (a, b) => FICCAO.includes(a) !== FICCAO.includes(b);
    const keepRival = (k) => !(kids && PESADOS.includes(k)) && (!brOnly || POP_BR.has(k));
    const some = (maluco, ator) => base.filter((f) => !(kids && f[4])).map(([who, q, l, where]) => [who, q, l.filter((k) => keepRival(k) && mixed(who, k) === maluco), where]).filter((f) => f[2].length && (!maluco || FICCAO.includes(f[0]) === ator));
    const sorts = [some(rnd(2) === 0, rnd(2) === 0), ...shuffle([some(false), some(true, true), some(true, false)])].filter((l) => l.length);
    const pool = sorts.find((l) => l.some((f) => !heard(r, f[1]))) || sorts[0] || base.filter((f) => !(kids && f[4]));
    // reveza os rostos: sem isto o Trump aparecia em quase toda rodada
    const face = (r.rostos ||= {}), vez = (k) => face[k] || 0, ineditas = pool.filter((f) => !heard(r, f[1])), alvo = ineditas.length ? ineditas : pool;
    const menos = Math.min(...alvo.map((f) => vez(f[0])));
    const [who, q, rivals, where] = fresh(r, alvo.filter((f) => vez(f[0]) === menos), (f) => f[1]);
    // 3 suspeitos sempre (completa com rivais do mesmo universo se o filtro BR deixou só 1 rival)
    const sameWorld = BR_FUT.includes(who) ? BR_FUT : BR_TV.includes(who) ? BR_TV : GRINGOS.includes(who) ? GRINGOS : [...BR_FIC, ...BR_TV];
    const extras = shuffle((brOnly ? sameWorld : Object.keys(QUEM)).filter((k) => k !== who && !rivals.includes(k) && !(kids && PESADOS.includes(k))));
    const picks = [...shuffle(rivals), ...extras].map((k, i) => [k, vez(k) + (i < rivals.length ? 0 : 1.5)]).sort((a, b) => a[1] - b[1]).slice(0, 2).map(([k]) => k);
    for (const k of [who, ...picks]) face[k] = vez(k) + 1;
    r.r = { ids, q, who, where, duo: shuffle([who, ...picks]), votes: {}, conf: {}, delta: {}, hits: [] };
    r.phase = 'quote';
  }
  function closeQuote(r) {
    const x = r.r;
    for (const i of x.ids) {
      const ok = x.votes[i] === x.who, bold = !!x.conf?.[i];
      x.delta[i] = !x.votes[i] ? 0 : bold ? (ok ? 2 : -1) : (ok ? 1 : 0);
      if (x.votes[i]) x.hits.push([i, ok]);
    }
    pay(r); r.phase = 'quoted';
  }
  function closeConfess(r) {
    const x = r.r;
    x.list = shuffle(x.ids.filter((i) => x.says[i])).slice(0, 3); // três respostas por pergunta: mais do que isso cansa
    if (!x.list.length) return 'Ninguém respondeu ainda. Esperem pelo menos uma resposta.';
    x.at = 0; x.votes = {}; r.phase = 'whose';
  }
  function closeWhose(r) {
    const x = r.r, who = x.list[x.at], rest = x.ids.filter((i) => i !== who && x.votes[i]), right = rest.filter((i) => x.votes[i] === who);
    x.now = Object.fromEntries(x.ids.map((i) => [i, right.includes(i) ? 1 : 0]));
    x.fooled = rest.length > 0 && right.length * 2 < rest.length;
    if (x.fooled) { x.now[who] = 1; (x.liars ||= []).push(who); }
    for (const i of rest) x.hits.push([i, right.includes(i)]);
    for (const i in x.now) x.delta[i] = (x.delta[i] || 0) + x.now[i];
    r.phase = 'owned';
    if (x.at >= x.list.length - 1) settle(r);
  }
  function settle(r) { if (r.phase === 'owned' && !r.r.paid) { r.r.paid = true; pay(r); } }

  /* ---------- Ordem Secreta ---------- */
  function ordem(r, list, ids) {
    const got = shuffle(Array.from({ length: 100 }, (_, i) => i + 1)), nums = [], gap = ids.length > 12 ? 1 : 3; // números longe um do outro, para dar para discutir
    for (const n of got) if (nums.length < ids.length && nums.every((m) => Math.abs(m - n) >= gap)) nums.push(n);
    const [tema, lo, hi] = fresh(r, ESCALAS, (e) => e[0]);
    r.r = { ids, tema, lo, hi, num: Object.fromEntries(ids.map((i, k) => [i, nums[k]])), says: {}, list: [], ready: [], delta: {} };
    r.phase = 'hint';
  }
  function toSort(r) {
    const x = r.r;
    for (const i of x.ids) x.says[i] ||= '…';
    x.list = shuffle(x.ids); x.modo = r.cfg.ordemModo === 'juntos' ? 'juntos' : 'cada'; x.ord = {}; x.ready = []; r.phase = 'sort';
  }
  const juntos = (x) => x.modo === 'juntos'; // todos mexem na mesma fila; no outro modo, cada um monta a sua em segredo
  const filaDe = (x, i) => juntos(x) || !x.ids.includes(i) ? x.list : (x.ord ||= {})[i] ||= x.list.length === x.ids.length ? [...x.list] : [...x.ids];
  function closeSort(r) {
    const x = r.r, right = [...x.ids].sort((a, b) => x.num[a] - x.num[b]), certos = (l) => l.filter((i, k) => right[k] === i);
    if (juntos(x)) {
      x.ok = certos(x.list); x.all = x.ok.length === x.list.length;
      for (const i of x.ids) x.delta[i] = (x.ok.includes(i) ? 1 : 0) + (x.all ? 2 : 0);
    } else { // 1 ponto por cartão no lugar certo, e mais 2 pela fila perfeita
      x.filas = Object.fromEntries(x.ids.map((i) => [i, filaDe(x, i)])); x.list = right; x.ok = [];
      for (const i of x.ids) { const n = certos(x.filas[i]).length; x.delta[i] = n + (n === right.length ? 2 : 0); }
    }
    pay(r); r.phase = 'sorted';
  }

  /* ---------- Desenho sem Fio (estilo Gartic Phone: cores extras, formas geométricas e timer) ---------- */
  // cada caderno anda uma cadeira por etapa: frase, desenho, frase, desenho… e sempre termina numa frase
  // Formato do traço: (cor 0-f ou #rrggbb) + (opcional ferramenta p/l/c/C/r/R/t/T/b) + espessura (0-3) + pontos hex + '.'
  const INK = /^(?:(?:[0-9a-f]|#[0-9a-f]{6})(?:[plcrRtTcCb])?[0-3](?:[0-9a-f]{4})+\.)+$/, MAX_INK = 24000;
  const book = (x, slot) => (((slot - x.step) % x.ring.length) + x.ring.length) % x.ring.length;
  const last = (x, slot) => x.books[book(x, slot)].steps.at(-1);
  const stage = (x) => x.step === 0 ? 'phrase' : x.step % 2 ? 'draw' : 'tell';
  const stepSec = (r, ph) => { const d = r.cfg.drawTempo ?? 60; return !d ? 0 : ph === 'draw' ? d : ph === 'phrase' ? Math.max(30, Math.round(d * 0.6)) : Math.max(35, Math.round(d * 0.65)); };
  function arm(r) {
    const x = r.r;
    if (!x || r.kind !== 'desenho' || !['phrase', 'draw', 'tell'].includes(r.phase) || !x.end) return;
    const step = x.step;
    later(r, Math.max(1000, x.end - Date.now()), () => { if (r.kind === 'desenho' && r.r === x && x.step === step && ['phrase', 'draw', 'tell'].includes(r.phase)) advance(r); });
  }
  function timerStep(r) {
    const sec = stepSec(r, r.phase);
    r.r.tempo = sec; r.r.end = sec ? Date.now() + sec * 1000 : 0;
    if (sec) arm(r);
  }
  function desenho(r, list, ids) {
    const n = ids.length, ring = rotate(tableOrder(r, ids), rnd(n)), ideas = shuffle(unheard(r, CENAS, undefined, Math.min(CENAS.length, n * 4)));
    for (const c of ideas.slice(0, n * 4)) played(r, c);
    r.r = { ids, ring, T: Math.min(n % 2 ? n : n - 1, n > 10 ? 5 : 7), step: 0, books: ring.map((o) => ({ o, steps: [] })), work: {}, pics: {}, sketch: {}, ideas: Object.fromEntries(ids.map((i, k) => [i, [0, 1, 2, 3].map((j) => ideas[(k + j * n) % ideas.length])])), page: 0, votes: {}, delta: {} };
    r.phase = 'phrase'; timerStep(r);
  }
  function keep(x, d) { if (typeof d !== 'string' || d.length > MAX_INK || !INK.test(d)) return ''; const k = id(5); x.pics[k] = d; return k; }
  function advance(r) { // fecha a etapa: o que faltou vira rascunho ou repete a frase anterior, para o caderno não parar
    const x = r.r, ph = stage(x);
    x.ring.forEach((by, slot) => {
      const b = x.books[book(x, slot)];
      if (ph === 'draw') b.steps.push({ by, k: 'd', v: x.work[by] || keep(x, x.sketch[by]) });
      else b.steps.push({ by, k: 't', v: x.work[by] || (ph === 'phrase' ? pick(CENAS) : b.steps.filter((s) => s.k === 't').at(-1).v), auto: !x.work[by] });
    });
    x.work = {}; x.sketch = {}; x.step++;
    if (x.step >= x.T) { x.page = 0; x.end = 0; r.phase = 'album'; } else { r.phase = stage(x); timerStep(r); }
  }
  const drawings = (x) => x.books.flatMap((b) => b.steps.map((s, i) => s.k === 'd' && s.v ? { id: s.v, by: s.by, q: b.steps[i - 1].v } : null).filter(Boolean));
  function toArt(r) { r.r.votes = {}; r.phase = 'art'; if (drawings(r.r).length < 2) closeArt(r); }
  function closeArt(r) {
    const x = r.r, n = {};
    for (const v of Object.values(x.votes)) n[v] = (n[v] || 0) + 1;
    const list = drawings(x).map((d) => ({ ...d, n: n[d.id] || 0 })), max = Math.max(0, ...list.map((d) => d.n));
    x.best = max ? list.filter((d) => d.n === max) : [];
    for (const i of x.ids) x.delta[i] = 0;
    for (const d of list) if (x.ids.includes(d.by)) x.delta[d.by] += d.n;
    x.rank = list.filter((d) => d.n).sort((a, b) => b.n - a.n).slice(0, 6);
    pay(r); r.phase = 'arted';
  }

  /* ---------- o que o servidor chama ---------- */
  const close = { quote: closeQuote, confess: closeConfess, whose: closeWhose, hint: toSort, sort: closeSort, phrase: advance, draw: advance, tell: advance, album: toArt, art: closeArt };
  const isDone = (r, i) => {
    const x = r.r;
    switch (r.phase) {
      case 'quote': case 'whose': return !!x.votes[i];
      case 'art': return !!x.votes[i] || !drawings(x).some((d) => d.by !== i);
      case 'confess': case 'hint': return !!x.says[i];
      case 'sort': return !juntos(x) && !!x.ready?.includes(i); // na fila da mesa, quem comanda fecha
      case 'phrase': case 'draw': case 'tell': return !!x.work[i];
    }
    return false;
  };
  const mine = (r, p, ...ph) => ph.includes(r.phase) && r.r?.ids.includes(p.id);
  return {
    KINDS, RESULTS, has: (k) => KINDS.includes(k), start: { disse, ordem, desenho }, settle, done: isDone, arm,
    auto(r) { if (close[r.phase] && r.phase !== 'album' && r.r.ids.every((i) => isDone(r, i))) close[r.phase](r); },
    force(r) { return close[r.phase]?.(r); },
    next(r) { // ainda há resposta da mesma pergunta para adivinhar
      const x = r.r;
      if (r.phase !== 'owned' || x.at >= x.list.length - 1) return false;
      x.at++; x.votes = {}; r.phase = 'whose'; return true;
    },
    leave(r, pid) { // devolve false quando a rodada precisa recomeçar
      const x = r.r;
      if (r.kind === 'disse' && x.list?.includes(pid)) return false;
      x.ids = x.ids.filter((i) => i !== pid);
      for (const o of [x.votes, x.says, x.num, x.now, x.delta]) if (o) delete o[pid];
      if (r.phase === 'whose') for (const i in x.votes) if (x.votes[i] === pid) delete x.votes[i];
      if (x.hits) x.hits = x.hits.filter(([i]) => i !== pid);
      if (r.kind === 'ordem') { x.list = x.list.filter((i) => i !== pid); for (const o of [x.ord || {}, x.filas || {}]) { delete o[pid]; for (const i in o) o[i] = o[i].filter((j) => j !== pid); } }
      return true; // no Desenho sem Fio a cadeira fica vazia e os cadernos continuam andando
    },
    note(r, tried, count) {
      const x = r.r;
      for (const [i, ok] of x.hits || []) tried(i, ok);
      for (const i of x.liars || []) count(r, i, 'enganou');
      if (r.kind === 'desenho') for (const i in x.delta) count(r, i, 'arte', x.delta[i]);
    },
    PAYS: {
      disse: (x) => x.mesa ? (() => { const low = Math.min(...x.ids.map((i) => x.delta[i] || 0)); return x.ids.filter((i) => (x.delta[i] || 0) === low); })() : x.ids.filter((i) => x.votes[i] && x.votes[i] !== x.who),
      ordem: (x) => { if (juntos(x)) return x.ids.filter((i) => !x.ok.includes(i)); const low = Math.min(...x.ids.map((i) => x.delta[i])); return x.ids.filter((i) => x.delta[i] === low); },
      desenho: (x) => { const low = Math.min(...x.ids.map((i) => x.delta[i])); return x.ids.filter((i) => x.delta[i] === low); },
    },
    sketch(r, p, m) { if (mine(r, p, 'draw') && m.step === r.r.step && typeof m.d === 'string' && m.d.length <= MAX_INK && INK.test(m.d)) r.r.sketch[p.id] = m.d; },
    pics(r, ids) { const have = r.r?.pics || {}; return Object.fromEntries((Array.isArray(ids) ? ids.slice(0, 80) : []).filter((k) => typeof k === 'string' && Object.hasOwn(have, k)).map((k) => [k, have[k]])); },
    acts: {
      quote(r, p, m) { if (!mine(r, p, 'quote') || r.r.votes[p.id] || !r.r.duo.includes(m.v)) return; r.r.votes[p.id] = m.v; if (m.conf && p.score > 0) (r.r.conf ||= {})[p.id] = true; clock(r, p); done(r); },
      confess(r, p, m) {
        if (!mine(r, p, 'confess') || r.r.says[p.id]) return;
        const t = clean(m.text, 60); if (!t) return 'Escreva a sua resposta.';
        r.r.says[p.id] = t; clock(r, p); done(r);
      },
      whose(r, p, m) { if (!mine(r, p, 'whose') || r.r.votes[p.id] || !r.r.ids.includes(m.target)) return; r.r.votes[p.id] = m.target; clock(r, p); done(r); },
      hint(r, p, m) {
        if (!mine(r, p, 'hint') || r.r.says[p.id]) return;
        const t = clean(m.text, 36); if (!t) return 'Escreva um exemplo.';
        if (/\d/.test(t)) return 'Sem números! Dê um exemplo do tema.';
        r.r.says[p.id] = t; clock(r, p); done(r);
      },
      place(r, p, m) {
        const x = r.r; if (!mine(r, p, 'sort')) return;
        const l = filaDe(x, p.id), a = l.indexOf(m.id), b = clamp(m.to, 0, l.length - 1, a);
        if (a < 0 || a === b) return;
        l.splice(b, 0, l.splice(a, 1)[0]); x.ready = (x.ready || []).filter((i) => i !== p.id); x.novo = m.id;
      },
      agree(r, p) { const x = r.r; if (!mine(r, p, 'sort') || juntos(x)) return; x.ready ||= []; if (x.ready.includes(p.id)) x.ready = x.ready.filter((i) => i !== p.id); else { x.ready.push(p.id); clock(r, p); done(r); } },
      pass(r, p, m) { // entrega a frase ou o desenho desta etapa
        const x = r.r;
        if (!mine(r, p, 'phrase', 'draw', 'tell') || m.step !== x.step || x.work[p.id]) return;
        const v = r.phase === 'draw' ? keep(x, m.d) : clean(m.text, 60);
        if (!v) return r.phase === 'draw' ? 'Desenhe alguma coisa primeiro.' : 'Escreva alguma coisa.';
        x.work[p.id] = v; clock(r, p); done(r);
      },
      redo(r, p) { if (mine(r, p, 'phrase', 'draw', 'tell')) { const x = r.r; if (r.phase === 'draw') delete x.pics[x.work[p.id]]; delete x.work[p.id]; } },
      page(r, p, m) { const x = r.r; if (r.phase === 'album' && m.at === x.page && (boss(r) === p.id || x.books[Math.floor(x.page / x.T)].o === p.id)) flip(r); }, // o dono do caderno ou quem comanda vira a página
      art(r, p, m) { const x = r.r; if (!mine(r, p, 'art') || x.votes[p.id] || !drawings(x).some((d) => d.id === m.v && d.by !== p.id)) return; x.votes[p.id] = m.v; clock(r, p); done(r); },
    },
    view(r, me) {
      const x = r.r, ph = r.phase, v = { myVote: x.votes?.[me.id] || null };
      if (r.kind === 'disse') {
        v.q = x.q; v.mesa = !!x.mesa;
        if (!x.mesa) {
          v.duo = x.duo.map((k) => [k, ...QUEM[k]]);
          v.myConf = !!x.conf?.[me.id];
          if (ph === 'quoted') Object.assign(v, { who: x.who, where: x.where, votes: x.votes, conf: x.conf || {}, delta: x.delta });
        } else {
          v.said = x.says[me.id] || null; v.at = x.at; v.many = x.list.length;
          if (ph !== 'confess') v.text = x.says[x.list[x.at]];
          if (ph === 'whose') v.own = x.list[x.at] === me.id;
          if (ph === 'owned') Object.assign(v, { who: x.list[x.at], votes: x.votes, delta: x.now, fooled: x.fooled, more: x.at < x.list.length - 1 });
        }
      } else if (r.kind === 'ordem') {
        Object.assign(v, { tema: x.tema, lo: x.lo, hi: x.hi, num: x.num[me.id] || null, said: x.says[me.id] || null });
        if (ph !== 'hint') Object.assign(v, { list: ph === 'sort' ? filaDe(x, me.id) : x.list, says: x.says, juntos: juntos(x) });
        if (ph === 'sort') Object.assign(v, { novo: juntos(x) ? x.novo || null : null });
        if (ph === 'sorted') Object.assign(v, { nums: x.num, filas: x.filas || null, ok: x.ok, all: x.all, delta: x.delta });
      } else {
        Object.assign(v, { step: x.step, T: x.T });
        if (['phrase', 'draw', 'tell'].includes(ph) && x.end) { v.ms = Math.max(0, x.end - Date.now()); v.tempo = x.tempo || 60; }
        const slot = x.ring.indexOf(me.id);
        if (ph === 'phrase') v.ideas = x.ideas[me.id] || [];
        if (['phrase', 'draw', 'tell'].includes(ph) && slot >= 0) {
          v.work = x.work[me.id] || null;
          if (x.step) { const s = last(x, slot); v.from = s.by; if (ph === 'draw') v.task = s.v; else v.pic = s.v; }
        }
        if (ph === 'album') { const b = Math.floor(x.page / x.T), s = x.page % x.T; Object.assign(v, { page: x.page, pages: x.T * x.books.length, book: b, owner: x.books[b].o, steps: x.books[b].steps.slice(0, s + 1) }); }
        if (ph === 'art') v.gallery = drawings(x).map((d) => ({ id: d.id, q: d.q, own: d.by === me.id }));
        if (ph === 'arted') Object.assign(v, { best: x.best, rank: x.rank, delta: x.delta });
      }
      return v;
    },
  };
  function done(r) { if (r.r.ids.every((i) => isDone(r, i))) close[r.phase](r); }
  function flip(r) { const x = r.r; if (x.page + 1 >= x.T * x.books.length) toArt(r); else x.page++; }
};
