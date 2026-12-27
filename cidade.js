// Cidade Dorme (Lobisomem). Ciclo: papéis -> noite -> conversa -> votação -> defesa -> julgamento -> veredito -> noite... até um lado vencer.
// À noite a tela é igual para todos, e cada um pode mudar a escolha até amanhecer. O bando vê ao vivo quem o outro quer:
// é assim que combina, sem falar, sem chat e sem ninguém precisar fechar os olhos.
const SPECIAL = ['vidente', 'medico', 'bobo', 'cacador', 'bruxa', 'prefeito', 'traidor', 'irmao']; // na ordem em que entram quando falta lugar
const FROM = { bruxa: 5, bobo: 5, prefeito: 5, traidor: 7, irmao: 7 }; // menos gente que isso desequilibra
const DEF = { scene: 'cidade', roles: ['vidente', 'medico', 'bobo'], mins: 2, show: true, auto: true, bad: 0, court: false }; // bad: quantos do bando; 0 = pelo tamanho da mesa
const MIN = 4;
const PACE = Number(process.env.NIGHT_PACE) || 1; // só os testes aceleram
const NIGHT = { one: 25000 * PACE, pack: 35000 * PACE, least: 5000 * PACE, still: 2000 * PACE };
const PHASES = ['night', 'shot', 'day', 'trial', 'defense', 'judge', 'verdict', 'ended'];
const TALK = ['day', 'defense', 'verdict']; // fases que seguem quando mais da metade dos vivos quer
// Tamanho do bando e papéis ideais: mesas de 4 a 8 pessoas já começam com investigação, proteção e caos.
const wolves = (n) => n < 7 ? 1 : n < 11 ? 2 : n < 14 ? 3 : n < 17 ? 4 : 5;
const ideal = (n) => ['vidente', 'medico', ...(n >= 5 ? ['bobo'] : []), ...(n >= 8 ? ['cacador'] : []), ...(n >= 10 ? ['bruxa'] : []), ...(n >= 12 ? ['prefeito'] : [])];
const most = (n) => Math.max(2, Math.floor((n - wolves(n)) / 2)); // acima disso a mesa fica confusa: só um aviso
const maxBad = (n) => Math.max(1, Math.floor((n - 1) / 2));
// roles pode repetir (dois anjos, por exemplo). free: o host escolheu na mão, então só vale o limite de lugares
function cast(n, roles, bad = 0, free = false) {
  const out = Array(Math.min(bad || wolves(n), maxBad(n))).fill('lobo');
  let room = n - out.length - (free ? 0 : 1);
  for (const k of SPECIAL) {
    const want = roles.filter((q) => q === k).length, size = Math.min(k === 'irmao' && want ? Math.max(2, want) : want, room);
    if (!size || (!free && n < (FROM[k] || 0)) || (k === 'irmao' && size < 2)) continue;
    for (let i = 0; i < size; i++) out.push(k);
    room -= size;
  }
  while (out.length < n) out.push('aldeao');
  return out;
}
const side = (k) => k === 'lobo' || k === 'traidor' ? 'lobo' : k === 'bobo' ? 'bobo' : 'cidade';

const deck = (c, n) => c.auto ? cast(n, ideal(n)) : cast(n, c.roles, c.bad, true);
module.exports = ({ pick, shuffle, clamp, get, tableOrder, pay, later }) => {
  const cfg = (r) => ({ ...DEF, ...r.cfg });
  const alive = (x, i) => x.alive.includes(i);
  function top(count) { // os mais votados
    const max = Math.max(0, ...Object.values(count));
    return max ? Object.keys(count).filter((k) => count[k] === max) : [];
  }
  function setCfg(old, c) {
    const o = { ...DEF, ...old };
    return {
      scene: ['cidade', 'lobo'].includes(c.scene) ? c.scene : o.scene, mins: clamp(c.mins, 1, 10, o.mins), show: typeof c.show === 'boolean' ? c.show : o.show,
      auto: typeof c.auto === 'boolean' ? c.auto : o.auto, court: typeof c.court === 'boolean' ? c.court : o.court,
      roles: Array.isArray(c.roles) ? SPECIAL.flatMap((k) => c.roles.filter((q) => q === k).slice(0, 4)) : o.roles, bad: clamp(c.bad, 0, 9, o.bad),
    };
  }
  function start(r, list, ids) {
    const all = deck(cfg(r), ids.length), hand = shuffle(all);
    r.r = {
      ids, order: tableOrder(r, ids), cast: all, role: Object.fromEntries(ids.map((i, k) => [i, hand[k]])), alive: [...ids], seen: [], day: 0,
      act: {}, votes: {}, ready: [], deaths: [], news: [], notes: {}, guard: {}, used: [], shots: [], ghostBet: {}, haunt: {}, arrepio: null, delta: {},
    };
    r.phase = 'reveal';
  }
  const calm = (x) => x.day === 1 && Object.keys(x.role).length <= 5; // mesa pequena: na primeira noite ninguém morre
  function power(x, i) {
    const k = x.role[i];
    if (k === 'lobo') return calm(x) ? 'calma' : 'lobo';
    if (k === 'vidente' || k === 'medico') return k;
    return k === 'bruxa' && !x.used.includes(i) ? 'bruxa' : 'vigia';
  }
  function targets(x, i) { // quem a pessoa pode escolher à noite
    const p = power(x, i);
    if (p === 'medico') { const l = x.alive.filter((t) => t !== x.guard[i]); return l; }
    if (p === 'lobo') return x.alive.filter((t) => x.role[t] !== 'lobo');
    return x.alive.filter((t) => t !== i);
  }
  const tick = (x, i, k) => { const o = (x.feats ||= {})[i] ||= {}; o[k] = (o[k] || 0) + 1; }; // feitos da partida, para a retrospectiva
  const wolvesOf = (x) => x.alive.filter((i) => x.role[i] === 'lobo');
  function night(r) { const x = r.r; x.day++; x.act = {}; x.haunt = {}; x.ready = []; x.nightAt = x.moved = Date.now(); x.nightEnd = 0; r.phase = 'night'; arm(r); }
  // Amanhece no fim do tempo, ou antes se todos escolheram, o bando concorda e ninguém mexe há um instante.
  function arm(r) {
    const x = r.r, now = Date.now();
    if (r.phase !== 'night') return;
    x.nightAt ||= now; x.moved ||= now;
    x.nightEnd ||= x.nightAt + (wolvesOf(x).length > 1 ? NIGHT.pack : NIGHT.one);
    const agree = calm(x) || new Set(wolvesOf(x).map((i) => x.act[i]?.t)).size === 1;
    const soon = x.alive.every((i) => x.act[i]) && agree ? Math.max(x.nightAt + NIGHT.least, x.moved + NIGHT.still) : Infinity;
    later(r, Math.max(0, Math.min(soon, x.nightEnd) - now), () => { if (r.phase === 'night' && r.r === x) dawn(r); });
  }
  function act(r, p, m) {
    const x = r.r;
    if (r.phase !== 'night' || !alive(x, p.id)) return;
    const k = power(x, p.id), t = m.target === 'none' && k === 'bruxa' ? null : m.target;
    if (t !== null && !targets(x, p.id).includes(t)) return;
    x.act[p.id] = { k, t }; x.moved = Date.now(); // vale a última escolha
    arm(r);
  }
  function kill(x, i, how) {
    if (!alive(x, i)) return;
    x.alive = x.alive.filter((q) => q !== i);
    const d = { id: i, how, day: x.day, role: x.role[i], diary: how === 'saiu' ? null : x.clue?.[i] || null }; // o diário conta a última noite de quem morreu
    x.deaths.push(d); x.news.push(d);
    if (x.role[i] === 'cacador' && how !== 'saiu') x.shots.push(i);
  }
  function dawn(r) {
    const x = r.r, prey = {}, safe = [];
    x.news = []; x.saved = false; x.clue = {};
    // quem saiu de casa: o bando sempre; quem tem poder, só se foi até outra pessoa
    const out = new Set(wolvesOf(x));
    for (const i in x.act) if (['medico', 'vidente', 'bruxa'].includes(x.act[i].k) && x.act[i].t && x.act[i].t !== i) out.add(i);
    for (const i in x.act) {
      const { k, t } = x.act[i];
      if (k === 'lobo') prey[t] = (prey[t] || 0) + 1;
      if (k === 'vigia') x.clue[i] = { k: 'vigia', id: t, out: out.has(t), day: x.day };
      if (k === 'medico') x.clue[i] = { k: 'medico', id: t, day: x.day };
      if (k === 'vidente') x.clue[i] = { k: 'vidente', id: t, lobo: x.role[t] === 'lobo', day: x.day };
      if (k === 'vidente') { (x.notes[i] ||= []).push({ id: t, lobo: x.role[t] === 'lobo' }); if (x.role[t] === 'lobo') tick(x, i, 'achou'); }
      if (k === 'medico') { safe.push(t); x.guard[i] = t; }
      if (k === 'bruxa' && t) x.used.push(i);
    }
    for (const i in x.role) if (x.role[i] === 'medico' && !x.act[i]) delete x.guard[i];
    const l = top(prey), v = l.length ? pick(l) : null;
    // o bando não tem pista: recebe uma história pronta para contar
    for (const i of wolvesOf(x)) { const o = x.alive.filter((q) => q !== i && x.role[q] !== 'lobo'); if (o.length) x.clue[i] = { k: 'falsa', id: pick(o), out: false, day: x.day }; }
    if (v) for (const i in x.clue) if (x.clue[i].k === 'medico' && x.clue[i].id === v) x.clue[i].hit = true;
    if (v && safe.includes(v)) { x.saved = true; for (const i in x.act) if (x.act[i].k === 'medico' && x.act[i].t === v) tick(x, i, 'salvou'); } else if (v) kill(x, v, 'noite');
    for (const a of Object.values(x.act)) if (a.k === 'bruxa' && a.t) kill(x, a.t, 'veneno'); // contra veneno não há proteção
    // arrepio da madrugada: se fantasmas assombraram alguém vivo à noite, aparece um calafrio anônimo de manhã
    const hc = {}; for (const t of Object.values(x.haunt || {})) if (alive(x, t)) hc[t] = (hc[t] || 0) + 1;
    const ht = top(hc); x.arrepio = ht.length ? pick(ht) : null; x.haunt = {};
    settle(r, 'day');
  }
  function winner(x) {
    const w = x.alive.filter((i) => x.role[i] === 'lobo').length;
    return !w ? 'cidade' : w >= x.alive.length - w ? 'lobo' : null;
  }
  function settle(r, next) { // tiro do caçador, fim de jogo ou próxima fase, nessa ordem
    const x = r.r;
    x.next = next; x.ready = [];
    if (x.shots.length) { r.phase = 'shot'; return; }
    const w = winner(x);
    if (w) return end(r, w);
    if (next === 'day') x.until = Date.now() + cfg(r).mins * 60000;
    r.phase = next;
  }
  function shoot(r, p, m) {
    const x = r.r;
    if (r.phase !== 'shot' || x.shots[0] !== p.id || !alive(x, m.target)) return;
    x.shots.shift(); kill(x, m.target, 'tiro'); settle(r, x.next);
  }
  function advance(r) {
    const x = r.r;
    x.ready = [];
    if (r.phase === 'day') { x.votes = {}; r.phase = 'trial'; } else if (r.phase === 'defense') { x.votes = {}; r.phase = 'judge'; } else if (r.phase === 'verdict') night(r);
  }
  const enough = (x) => x.ready.length > x.alive.length / 2;
  function ready(r, p) { // mais da metade dos vivos quer seguir
    const x = r.r;
    if (!TALK.includes(r.phase) || !alive(x, p.id) || x.ready.includes(p.id)) return;
    x.ready.push(p.id);
    if (enough(x) || (r.phase === 'defense' && p.id === x.accused)) advance(r); // quem se defende encerra quando quiser
  }
  function accuse(r, p, m) {
    const x = r.r;
    if (r.phase !== 'trial' || !alive(x, p.id) || x.votes[p.id] || (m.target !== 'none' && (!alive(x, m.target) || m.target === p.id))) return;
    x.votes[p.id] = m.target; auto(r);
  }
  // julgamento: culpado, inocente ou sem opinião; quem está sendo julgado não vota
  function judge(r, p, m) {
    const x = r.r;
    if (r.phase !== 'judge' || !alive(x, p.id) || p.id === x.accused || x.votes[p.id] || !['sim', 'nao', 'abs'].includes(m.v)) return;
    x.votes[p.id] = m.v; auto(r);
  }
  function closeJudge(r) {
    const x = r.r, sum = { sim: 0, nao: 0, abs: 0 };
    for (const i in x.votes) sum[x.votes[i]] += x.role[i] === 'prefeito' ? 2 : 1;
    x.tally = x.votes; x.votes = {}; x.news = []; x.judged = x.accused;
    sentence(r, sum.sim > sum.nao ? x.accused : null);
  }
  function sentence(r, out) {
    const x = r.r;
    x.out = out; x.accused = null;
    if (out) kill(x, out, 'voto');
    if (out && x.role[out] === 'bobo') return end(r, 'bobo');
    settle(r, 'verdict');
  }
  function closeTrial(r) {
    const x = r.r, count = {};
    for (const i in x.votes) count[x.votes[i]] = (count[x.votes[i]] || 0) + (x.role[i] === 'prefeito' ? 2 : 1);
    const l = top(count);
    const out = l.length === 1 && l[0] !== 'none' ? l[0] : null; // empate: ninguém sai
    x.tally = x.votes; x.votes = {}; x.news = []; x.judged = null;
    if (!out || !cfg(r).court) return sentence(r, out);
    x.accused = out; x.ready = []; x.until = Date.now() + 30000; r.phase = 'defense';
  }
  function ghostAct(r, p, m) { // quem morreu continua jogando: aposta no lobo (+1 pt) e manda arrepio à noite
    const x = r.r;
    if (!x || alive(x, p.id) || !x.ids.includes(p.id) || r.phase === 'ended' || !alive(x, m.target)) return;
    if (m.kind === 'bet' && side(x.role[p.id]) !== side('lobo')) (x.ghostBet ||= {})[p.id] = m.target;
    else if (m.kind === 'haunt' && r.phase === 'night') (x.haunt ||= {})[p.id] = m.target;
  }
  function end(r, win) {
    const x = r.r;
    x.win = win; x.votes = {}; x.shots = []; x.ghostHits = [];
    for (const i of x.ids) {
      let pts = win === 'bobo' ? (i === x.out ? 4 : 0) : side(x.role[i]) === win ? 2 + (alive(x, i) ? 1 : 0) : 0;
      if (!alive(x, i) && x.ghostBet?.[i] && x.role[x.ghostBet[i]] === 'lobo') { pts += 1; x.ghostHits.push(i); }
      x.delta[i] = pts;
    }
    for (const i of x.ids) { if (alive(x, i)) tick(x, i, 'vivo'); if (x.delta[i] && x.role[i] === 'lobo') tick(x, i, 'bando'); }
    if (win === 'bobo') tick(x, x.out, 'bobo');
    if (x.deaths[0]) tick(x, x.deaths[0].id, 'cedo');
    pay(r); r.phase = 'ended';
  }
  function auto(r) {
    const x = r.r;
    if (r.phase === 'reveal' && x.ids.every((i) => x.seen.includes(i))) night(r);
    else if (r.phase === 'night') arm(r);
    else if (r.phase === 'trial' && x.alive.every((i) => x.votes[i])) closeTrial(r);
    else if (r.phase === 'judge' && x.alive.every((i) => i === x.accused || x.votes[i])) closeJudge(r);
    else if (TALK.includes(r.phase) && enough(x)) advance(r);
  }
  function force(r) {
    const x = r.r;
    if (r.phase === 'reveal') night(r);
    else if (r.phase === 'night') dawn(r);
    else if (r.phase === 'shot') { x.shots = []; settle(r, x.next); }
    else if (r.phase === 'trial') closeTrial(r);
    else if (r.phase === 'judge') closeJudge(r);
    else advance(r);
  }
  function leave(r, pid) { // quem sai conta como morto; devolve false se faltar gente para continuar
    const x = r.r;
    if (r.phase === 'ended') return true;
    if (r.phase === 'reveal') return false; // ninguém jogou ainda: melhor sortear de novo
    kill(x, pid, 'saiu');
    x.ids = x.ids.filter((i) => i !== pid); x.order = x.order.filter((i) => i !== pid);
    x.ready = x.ready.filter((i) => i !== pid);
    for (const o of [x.votes, x.act]) { delete o[pid]; for (const k in o) if (o[k] === pid || o[k]?.t === pid) delete o[k]; }
    const had = x.shots[0] === pid;
    x.shots = x.shots.filter((i) => i !== pid);
    if (r.phase === 'shot') { if (had) settle(r, x.next); return true; }
    const w = winner(x);
    if (w) { end(r, w); return true; }
    if (x.accused === pid) { x.judged = null; x.tally = {}; x.votes = {}; sentence(r, null); return true; }
    auto(r);
    return true;
  }
  const done = (r, i) => {
    const x = r.r;
    return r.phase === 'reveal' ? x.seen.includes(i) : r.phase === 'night' ? false : r.phase === 'trial' || r.phase === 'judge' ? !!x.votes[i] || i === x.accused : x.ready.includes(i);
  };
  function view(r, me) {
    const x = r.r, ph = r.phase, i = me.id, k = x.role[i], up = alive(x, i), over = ph === 'ended', show = cfg(r).show;
    const hide = (d) => {
      const c = d.diary && { ...d.diary };
      if (c?.k === 'falsa') { if (over || show) return { ...d, diary: null }; c.k = 'vigia'; } // papel oculto: a mentira continua valendo
      return over || show ? d : { ...d, role: null, diary: c };
    };
    const v = { role: x.ids.includes(i) && k ? k : 'fora', order: x.order, alive: x.alive, day: x.day, cast: x.cast, deaths: x.deaths.map(hide), news: x.news.map(hide) };
    if (v.role === 'fora') { // café com leite vê tudo; quem só chegou atrasado espera o fim
      v.cafe = !!me.cafe;
      if (over || me.cafe) v.roles = x.role;
      if (ph === 'shot') v.shooter = x.shots[0];
      if (ph === 'defense' || ph === 'judge') v.accused = x.accused;
      if (ph === 'verdict' || over) Object.assign(v, { judged: x.judged || null, out: x.out || null, tally: x.tally || {} });
      if (over) Object.assign(v, { win: x.win, delta: x.delta });
      return v;
    }
    if (k === 'lobo' || k === 'irmao') v.mates = x.ids.filter((q) => q !== i && x.role[q] === k);
    if (x.notes[i]) v.notes = x.notes[i];
    if (up && ph !== 'night' && x.clue?.[i]) v.clue = x.clue[i];
    if (ph === 'night' && up) {
      v.power = power(x, i); v.can = targets(x, i); v.mine = x.act[i] ? x.act[i].t || 'none' : null; v.left = Math.max(0, x.nightEnd - Date.now());
      if (k === 'medico') v.last = x.guard[i] || null;
      if (v.power === 'lobo') v.pack = Object.fromEntries(v.mates.filter((q) => x.act[q]).map((q) => [q, x.act[q].t])); // o bando combina por aqui
    }
    if (ph === 'shot') v.shooter = x.shots[0];
    if (ph === 'day') Object.assign(v, { left: Math.max(0, x.until - Date.now()), saved: x.saved, arrepio: x.arrepio || null });
    if (ph === 'defense' || ph === 'judge') v.accused = x.accused;
    if (ph === 'defense') v.left = Math.max(0, x.until - Date.now());
    if (TALK.includes(ph)) v.nReady = x.ready.length;
    if (ph === 'trial' || ph === 'judge') v.myVote = x.votes[i] || null;
    if (ph === 'verdict' || over) Object.assign(v, { judged: x.judged || null, out: x.out || null, tally: x.tally || {} });
    if (over) Object.assign(v, { roles: x.role, win: x.win, delta: x.delta, ghostHits: x.ghostHits || [] });
    else if (!up && !x.shots.includes(i)) Object.assign(v, { ghostBet: x.ghostBet?.[i] || null, haunt: x.haunt?.[i] || null }); // fantasma ativo: aposta sem spoiler!
    return v;
  }
  const losers = (x) => x.ids.filter((i) => !x.delta[i]);
  return { judge, ideal, most, deck, maxBad, arm, DEF, MIN, PHASES, cast, cfg, setCfg, start, act, ghostAct, shoot, ready, accuse, auto, force, leave, done, view, losers, side };
};
