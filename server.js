// Impostor na Ceia: servidor de salas.
// Tudo que é segredo (palavra, impostor, votos) fica aqui; cada celular recebe só a própria visão.
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');
const QRCode = require('qrcode');

const PORT = Number(process.env.PORT) || 3000;
const DATA = process.env.DATA_FILE || path.join(__dirname, 'data', 'salas.json');
const HOST_GRACE = Number(process.env.HOST_GRACE) || 30000; // tempo até outro assumir o comando
const AWAY_LIMIT = Number(process.env.AWAY_LIMIT) || 120000; // sumido há mais que isso não entra na próxima rodada
const ROOM_TTL = 18 * 3600e3;
const MAX_PLAYERS = 20;
let publicUrl = process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || '';

const BANK = ['Panetone', 'Rabanada', 'Peru de Natal', 'Farofa', 'Uva-passa', 'Amigo secreto', 'Papai Noel', 'Rena',
  'Pisca-pisca', 'Presépio', 'Trenó', 'Chaminé', 'Boneco de neve', 'Missa do Galo', 'Pavê', 'Tender', 'Salpicão',
  'Meia na lareira', 'Árvore de Natal', 'Papel de presente', 'Sidra', 'Roupa nova', 'Fogos de artifício', 'Chinelo',
  'Ventilador', 'Karaokê', 'Dominó', 'Churrasqueira', 'Rede', 'Piscina', 'Controle remoto', 'Fila do banheiro',
  'Soneca no sofá', 'Vídeo no grupo da família', 'Foto em família', 'Sobremesa', 'Guardanapo', 'Cachorro-quente',
  'Praia', 'Bicicleta', 'Elevador', 'Dentista', 'Aeroporto', 'Guarda-chuva', 'Pipoca', 'Travesseiro'];

/* ---------- utilidades ---------- */
const id = (n = 8) => crypto.randomBytes(n).toString('hex');
const rnd = (n) => crypto.randomInt(n);
const pick = (a) => a[rnd(a.length)];
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clean = (s, max) => [...String(s ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g, ' ').replace(/\s+/g, ' ').trim()].slice(0, max).join('').trim();
const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const same = (a, b) => (norm(a) || a) === (norm(b) || b);
const clamp = (v, lo, hi, d) => { v = Math.round(Number(v)); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };

/* ---------- salas ---------- */
const rooms = new Map();
const socks = new Map(); // id do jogador -> ws

function load() {
  try {
    for (const r of JSON.parse(fs.readFileSync(DATA, 'utf8'))) {
      if (Date.now() - r.touched > ROOM_TTL) continue;
      for (const p of r.players) if (!p.away) p.away = Date.now();
      rooms.set(r.code, r);
    }
  } catch { /* primeira vez */ }
}
let saveT;
function save() {
  clearTimeout(saveT);
  saveT = setTimeout(saveNow, 400);
}
function saveNow() {
  try {
    fs.mkdirSync(path.dirname(DATA), { recursive: true });
    fs.writeFileSync(DATA + '.tmp', JSON.stringify([...rooms.values()]));
    fs.renameSync(DATA + '.tmp', DATA);
  } catch (e) { console.error('Não consegui salvar as salas:', e.message); }
}

function newCode() {
  const L = 'BCDFGHJKLMNPRSTVXZ';
  let c;
  do c = Array.from({ length: 4 }, () => L[rnd(L.length)]).join(''); while (rooms.has(c));
  return c;
}

const online = (p) => socks.has(p.id);
const get = (r, pid) => r.players.find((p) => p.id === pid);
const inRound = (r) => r.r ? r.r.ids.map((i) => get(r, i)).filter(Boolean) : [];
const maxImpostors = (n) => Math.max(1, Math.floor((n - 1) / 2));

// O dono da sala manda; se o celular dele sumir, alguém assume até ele voltar.
function hostId(r) {
  const o = get(r, r.owner);
  if (o && (online(o) || Date.now() - o.away < HOST_GRACE)) return o.id;
  const next = r.players.find(online);
  return next ? next.id : r.owner;
}

function newPlayer(r, name) {
  const used = new Set(r.players.map((p) => p.av));
  const free = Array.from({ length: 24 }, (_, i) => i).filter((i) => !used.has(i));
  const p = { id: id(5), token: id(16), name, av: pick(free), score: 0, words: null, away: 0 };
  r.players.push(p);
  return p;
}

/* ---------- partida ---------- */
function startWriting(r) {
  r.phase = 'writing'; r.round = 0; r.pool = []; r.used = []; r.r = null;
  for (const p of r.players) { p.score = 0; p.words = null; }
}

function startGame(r) {
  const seen = new Set();
  const pool = [];
  const add = (w, by) => { const k = norm(w) || w; if (!seen.has(k)) { seen.add(k); pool.push({ w, by }); } };
  // intercala os autores para que as palavras de todo mundo tenham chance parecida
  const lists = shuffle(r.players.filter((p) => p.words)).map((p) => shuffle(p.words).map((w) => [w, p.id]));
  for (let i = 0; lists.some((l) => l[i]); i++) for (const l of shuffle(lists)) if (l[i]) add(...l[i]);
  for (const w of shuffle(BANK)) { if (pool.length >= r.cfg.rounds) break; add(w, null); }
  r.pool = pool;
  r.round = 0;
  startRound(r);
}

function startRound(r, redo) {
  const now = Date.now();
  const list = r.players.filter((p) => online(p) || now - p.away < AWAY_LIMIT);
  if (list.length < 3) return 'Precisa de pelo menos 3 pessoas conectadas.';
  if (!redo) r.round++;
  const n = Math.min(r.cfg.impostors, maxImpostors(list.length));
  const here = list.filter(online);
  const imps = shuffle(here.length >= n ? here : list).slice(0, n).map((p) => p.id);
  // uma rodada refeita gasta uma palavra a mais: completa com o banco se acabar
  if (!r.pool.length) {
    const left = BANK.filter((w) => !r.used.some((u) => same(u, w)));
    r.pool.push({ w: pick(left.length ? left : BANK), by: null });
  }
  // prefere uma palavra que não foi o próprio impostor que escreveu
  let i = r.pool.findIndex((x) => !imps.includes(x.by));
  if (i < 0) i = 0;
  const [word] = r.pool.splice(i, 1);
  r.used.push(word.w);
  const ids = list.map((p) => p.id);
  const s = rnd(ids.length);
  r.r = {
    ids, imps, word: word.w, by: word.by && get(r, word.by) ? get(r, word.by).name : null,
    seen: [], order: [...ids.slice(s), ...ids.slice(0, s)], turn: 0, votes: {}, guesses: {}, caught: [], delta: {},
  };
  r.phase = 'reveal';
}

function toTalk(r) { r.phase = 'talk'; r.r.turn = 0; }
function toVote(r) { r.phase = 'vote'; r.r.votes = {}; }

function closeVote(r) {
  const x = r.r;
  const count = {};
  for (const t of Object.values(x.votes)) count[t] = (count[t] || 0) + 1;
  // pego = está entre os N mais votados sem empate com quem ficou de fora
  x.caught = x.imps.filter((i) => count[i] && x.ids.filter((o) => (count[o] || 0) >= count[i]).length <= x.imps.length);
  if (x.caught.length && r.cfg.guess) { r.phase = 'guess'; x.guesses = {}; } else finish(r);
}

function guessDone(r) {
  if (r.r.caught.every((i) => r.r.guesses[i] && r.r.guesses[i].ok !== null)) finish(r);
}

function finish(r) {
  const x = r.r;
  const d = {};
  const all = x.caught.length === x.imps.length;
  for (const pid of x.ids) {
    if (x.imps.includes(pid)) d[pid] = !x.caught.includes(pid) ? 3 : x.guesses[pid]?.ok ? 2 : 0;
    else d[pid] = (x.imps.includes(x.votes[pid]) ? 1 : 0) + (all ? 1 : 0);
  }
  x.delta = d;
  for (const pid in d) { const p = get(r, pid); if (p) p.score += d[pid]; }
  r.phase = 'result';
}

function removePlayer(r, pid) {
  const p = get(r, pid);
  if (!p) return;
  const ws = socks.get(pid);
  socks.delete(pid);
  if (ws) { ws.player = ws.room = null; }
  r.players = r.players.filter((q) => q !== p);
  if (!r.players.length) { rooms.delete(r.code); return; }
  if (r.owner === pid) r.owner = (r.players.find(online) || r.players[0]).id;
  const x = r.r;
  if (!x) return auto(r);
  if (!x.ids.includes(pid) || r.phase === 'result' || r.phase === 'final') return;
  const cur = x.order[x.turn % x.order.length];
  const lap = Math.floor(x.turn / x.order.length);
  const pos = x.turn % x.order.length;
  const at = x.order.indexOf(pid);
  x.ids = x.ids.filter((i) => i !== pid);
  x.order = x.order.filter((i) => i !== pid);
  x.seen = x.seen.filter((i) => i !== pid);
  delete x.votes[pid];
  for (const v in x.votes) if (x.votes[v] === pid) delete x.votes[v];
  if (x.imps.includes(pid) || x.ids.length < 3) {
    // sem impostor (ou sem gente) a rodada não faz sentido: refaz com outra palavra
    r.notice = { id: id(4), text: 'Alguém saiu e a rodada recomeçou com outra palavra.' };
    if (startRound(r, true)) { r.phase = 'lobby'; r.r = null; r.notice.text = 'Faltou gente para continuar. Chamem mais alguém.'; }
    return;
  }
  if (r.phase === 'talk') {
    x.turn = lap * x.order.length + pos - (cur !== pid && at < pos ? 1 : 0);
    if (x.turn >= x.order.length * r.cfg.laps) toVote(r);
  }
  auto(r);
}

// Avança sozinho quando todos terminaram. Quem está com a tela apagada segura a fase; o anfitrião pode pular.
function auto(r) {
  const x = r.r;
  if (r.phase === 'writing' && r.players.length >= 3 && r.players.every((p) => p.words)) startGame(r);
  else if (r.phase === 'reveal' && x.ids.every((i) => x.seen.includes(i))) toTalk(r);
  else if (r.phase === 'vote' && x.ids.every((i) => x.votes[i])) closeVote(r);
}

/* ---------- o que cada celular enxerga ---------- */
function view(r, me) {
  const x = r.r;
  const host = hostId(r);
  const inGame = x && ['reveal', 'talk', 'vote', 'guess', 'result'].includes(r.phase);
  const done = (p) => r.phase === 'writing' ? !!p.words
    : r.phase === 'reveal' ? x.seen.includes(p.id)
      : r.phase === 'vote' ? !!x.votes[p.id] : false;
  const v = {
    t: 'state', code: r.code, phase: r.phase, round: r.round, cfg: r.cfg, game: r.game, notice: r.notice || null, url: publicUrl,
    me: me.id, host,
    players: r.players.map((p) => ({ id: p.id, name: p.name, av: p.av, score: p.score, on: online(p), done: done(p), playing: !inGame || x.ids.includes(p.id) })),
  };
  if (r.phase === 'writing') v.words = me.words;
  if (inGame) {
    const playing = x.ids.includes(me.id);
    v.role = !playing ? 'fora' : x.imps.includes(me.id) ? 'impostor' : 'palavra';
    v.word = v.role === 'palavra' ? x.word : null;
    v.nImps = x.imps.length;
    v.order = x.order; v.turn = x.turn;
    if (r.phase === 'vote') v.myVote = x.votes[me.id] || null;
    if (r.phase === 'guess') { v.caught = x.caught; v.guesses = x.guesses; }
    if (r.phase === 'result') Object.assign(v, { word: x.word, by: x.by, imps: x.imps, caught: x.caught, guesses: x.guesses, votes: x.votes, delta: x.delta });
  }
  return v;
}

const send = (ws, o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
function push(r) {
  r.touched = Date.now();
  for (const p of r.players) if (online(p)) send(socks.get(p.id), view(r, p));
  save();
}

/* ---------- mensagens ---------- */
function attach(ws, r, p) {
  const old = socks.get(p.id);
  if (old && old !== ws) { old.player = old.room = null; send(old, { t: 'replaced' }); old.close(); }
  ws.player = p; ws.room = r;
  socks.set(p.id, ws);
  p.away = 0;
  send(ws, { t: 'hello', code: r.code, token: p.token });
  push(r);
}

function detach(ws) {
  const { player: p, room: r } = ws;
  if (!p || socks.get(p.id) !== ws) return;
  socks.delete(p.id);
  p.away = Date.now();
  push(r);
  setTimeout(() => { if (rooms.get(r.code) === r && !online(p) && r.owner === p.id) push(r); }, HOST_GRACE + 200);
}

function setCfg(r, c = {}) {
  r.cfg = {
    rounds: clamp(c.rounds, 1, 20, r.cfg.rounds),
    words: clamp(c.words, 1, 10, r.cfg.words),
    laps: clamp(c.laps, 1, 4, r.cfg.laps),
    impostors: clamp(c.impostors, 1, 3, r.cfg.impostors),
    guess: typeof c.guess === 'boolean' ? c.guess : r.cfg.guess,
  };
}

const entry = {
  create(ws, m) {
    const name = clean(m.name, 14);
    if (!name) return 'Escreva seu nome.';
    if (rooms.size >= 300) return 'Muitas salas abertas agora. Tente daqui a pouco.';
    const r = {
      code: newCode(), phase: 'lobby', round: 0, game: 1, players: [], pool: [], used: [], r: null, touched: Date.now(),
      cfg: { rounds: 5, words: 3, laps: 2, impostors: 1, guess: true },
    };
    const p = newPlayer(r, name);
    r.owner = p.id;
    rooms.set(r.code, r);
    attach(ws, r, p);
  },
  join(ws, m) {
    const r = rooms.get(String(m.code || '').toUpperCase());
    if (!r) return 'Não achei essa sala. Confira as 4 letras.';
    const name = clean(m.name, 14);
    if (!name) return 'Escreva seu nome.';
    const twin = r.players.find((p) => same(p.name, name));
    if (twin && online(twin)) {
      // pode ser a própria pessoa com o navegador antigo congelado: confere se ele ainda responde
      const old = socks.get(twin.id);
      old.alive = false; old.ping();
      setTimeout(() => {
        if (ws.readyState !== 1 || ws.player || rooms.get(r.code) !== r || !r.players.includes(twin)) return;
        if (online(twin) && socks.get(twin.id).alive) send(ws, { t: 'error', text: `Já tem ${twin.name} na sala. Use um apelido.` });
        else attach(ws, r, twin);
      }, 1500);
      return;
    }
    if (twin) return void attach(ws, r, twin); // mesmo nome e desconectado: é a pessoa voltando por outro navegador
    if (r.players.length >= MAX_PLAYERS) return 'A sala está cheia (20 pessoas).';
    attach(ws, r, newPlayer(r, name));
  },
  resume(ws, m) {
    const r = rooms.get(String(m.code || '').toUpperCase());
    const p = r && r.players.find((q) => q.token === m.token);
    if (!p) return void send(ws, { t: 'gone' });
    attach(ws, r, p);
  },
};

const acts = {
  words(r, p, m) {
    if (r.phase !== 'writing') return;
    const out = [];
    for (const raw of Array.isArray(m.words) ? m.words.slice(0, r.cfg.words) : []) {
      const w = clean(raw, 28);
      if (w && !out.some((o) => same(o, w))) out.push(w);
    }
    if (out.length < r.cfg.words) return `Faltam palavras: são ${r.cfg.words} diferentes.`;
    p.words = out;
    auto(r);
  },
  editWords(r, p) { if (r.phase === 'writing') p.words = null; },
  seen(r, p) {
    if (r.phase !== 'reveal' || !r.r.ids.includes(p.id) || r.r.seen.includes(p.id)) return;
    r.r.seen.push(p.id); auto(r);
  },
  turn(r, p, m) {
    const x = r.r;
    // "at" evita que dois toques ao mesmo tempo pulem duas pessoas
    if (r.phase !== 'talk' || m.at !== x.turn) return;
    if (x.order[x.turn % x.order.length] !== p.id && hostId(r) !== p.id) return;
    x.turn++;
    if (x.turn >= x.order.length * r.cfg.laps) toVote(r);
  },
  vote(r, p, m) {
    const x = r.r;
    if (r.phase !== 'vote' || !x.ids.includes(p.id) || !x.ids.includes(m.target) || m.target === p.id || x.votes[p.id]) return;
    x.votes[p.id] = m.target; auto(r);
  },
  guess(r, p, m) {
    const x = r.r;
    if (r.phase !== 'guess' || !x.caught.includes(p.id) || x.guesses[p.id]) return;
    const text = clean(m.text, 28);
    if (!text) return 'Escreva um chute.';
    x.guesses[p.id] = { text, ok: same(text, x.word) ? true : null };
    guessDone(r);
  },
  judge(r, p, m) {
    if (r.phase !== 'guess' || !r.r.ids.includes(p.id) || r.r.imps.includes(p.id)) return; // quem sabe a palavra é que julga
    const g = r.phase === 'guess' && r.r.caught.includes(m.id) && r.r.guesses[m.id];
    if (!g || g.ok !== null) return;
    g.ok = !!m.ok; guessDone(r);
  },
  av(r, p) {
    const used = new Set(r.players.map((q) => q.av));
    for (let i = 1; i < 24; i++) { const a = (p.av + i * 5) % 24; if (!used.has(a)) { p.av = a; return; } }
  },
  leave(r, p) { const ws = socks.get(p.id); removePlayer(r, p.id); send(ws, { t: 'gone', left: true }); },
};

const hostActs = {
  cfg(r, p, m) { if (r.phase === 'lobby') setCfg(r, m.cfg); },
  start(r) {
    if (r.phase !== 'lobby') return;
    if (r.players.length < 3) return 'Precisa de pelo menos 3 pessoas.';
    startWriting(r);
  },
  force(r) { // seguir sem esperar quem falta
    if (r.phase === 'writing') { if (r.players.length < 3) return 'Precisa de pelo menos 3 pessoas.'; const n = r.players.filter((p) => online(p)).length; if (n < 3) return 'Precisa de pelo menos 3 pessoas conectadas.'; startGame(r); }
    else if (r.phase === 'reveal') toTalk(r);
    else if (r.phase === 'talk') toVote(r);
    else if (r.phase === 'vote') closeVote(r);
    else if (r.phase === 'guess') { for (const i of r.r.caught) { const g = r.r.guesses[i]; if (!g) r.r.guesses[i] = { text: '', ok: false }; else if (g.ok === null) g.ok = false; } finish(r); }
  },
  next(r) {
    if (r.phase !== 'result') return;
    if (r.round >= r.cfg.rounds) { r.phase = 'final'; return; }
    return startRound(r);
  },
  finish(r) { if (r.phase === 'result') r.phase = 'final'; },
  again(r) {
    if (r.phase !== 'final') return;
    r.phase = 'lobby'; r.r = null; r.round = 0; r.game++; r.pool = []; r.used = [];
    for (const p of r.players) { p.score = 0; p.words = null; }
  },
  kick(r, p, m) {
    if (m.id === p.id || !get(r, m.id)) return;
    const ws = socks.get(m.id);
    removePlayer(r, m.id);
    send(ws, { t: 'gone', kicked: true });
  },
};

const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
function handle(ws, m) {
  if (m.t === 'ping') return send(ws, { t: 'pong' });
  if (own(entry, m.t)) {
    const now = Date.now();
    ws.tries = (ws.tries || []).filter((t) => now - t < 10000);
    if (ws.tries.push(now) > 15) return send(ws, { t: 'error', text: 'Calma, espere uns segundos.' });
    if (ws.player) detach(ws);
    ws.player = ws.room = null;
    const err = entry[m.t](ws, m);
    if (err) send(ws, { t: 'error', text: err });
    return;
  }
  const { room: r, player: p } = ws;
  if (!r || !p) return send(ws, { t: 'gone' });
  if (m.t === 'snow') { // bolinha de neve: diversão para quem espera
    const now = Date.now();
    if (now - (ws.snow || 0) < 350 || m.target === p.id || !get(r, m.target)) return;
    ws.snow = now;
    return send(socks.get(m.target), { t: 'snow', from: p.name });
  }
  let err;
  if (own(acts, m.t)) err = acts[m.t](r, p, m);
  else if (own(hostActs, m.t)) err = hostId(r) === p.id ? hostActs[m.t](r, p, m) : 'Só quem comanda a sala pode fazer isso.';
  else return;
  if (err) send(ws, { t: 'error', text: err });
  if (rooms.get(r.code) === r) push(r); else save();
}

/* ---------- http ---------- */
const nm = (...p) => path.join(__dirname, 'node_modules', ...p);
const pub = (f) => path.join(__dirname, 'public', f);
const FILES = {
  '/': [pub('index.html'), 'text/html; charset=utf-8'],
  '/style.css': [pub('style.css'), 'text/css; charset=utf-8'],
  '/app.js': [pub('app.js'), 'text/javascript; charset=utf-8'],
  '/icon.svg': [pub('icon.svg'), 'image/svg+xml'],
  '/display.woff2': [nm('@fontsource', 'bagel-fat-one', 'files', 'bagel-fat-one-latin-400-normal.woff2'), 'font/woff2'],
  '/text.woff2': [nm('@fontsource-variable', 'figtree', 'files', 'figtree-latin-wght-normal.woff2'), 'font/woff2'],
};

const server = http.createServer(async (req, res) => {
  try {
    const u = new URL(req.url, 'http://x');
    if (u.pathname === '/qr.svg') {
      const link = String(u.searchParams.get('u') || '').slice(0, 300);
      const svg = await QRCode.toString(link || 'x', { type: 'svg', margin: 1, errorCorrectionLevel: 'M', color: { dark: '#0c2e25', light: '#ffffff' } });
      res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'max-age=3600' });
      return res.end(svg);
    }
    if (u.pathname === '/saude') { res.writeHead(200, { 'Cache-Control': 'no-store' }); return res.end('ok'); }
    const f = FILES[u.pathname];
    if (!f) { res.writeHead(404); return res.end('Não encontrado'); }
    res.writeHead(200, { 'Content-Type': f[1], 'Cache-Control': f[1].startsWith('font') ? 'max-age=604800' : 'no-cache', 'X-Content-Type-Options': 'nosniff' });
    fs.createReadStream(f[0]).pipe(res);
  } catch { res.writeHead(400); res.end(); }
});

const wss = new WebSocketServer({ server, maxPayload: 8192 });
wss.on('connection', (ws) => {
  ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  ws.on('message', (d) => {
    ws.alive = true;
    let m;
    try { m = JSON.parse(d); } catch { return; }
    if (!m || typeof m.t !== 'string') return;
    try { handle(ws, m); } catch (e) { console.error(e); send(ws, { t: 'error', text: 'Deu um nó aqui. Tente de novo.' }); }
  });
  ws.on('close', () => detach(ws));
  ws.on('error', () => {});
});
setInterval(() => {
  for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; ws.ping(); }
  for (const [c, r] of rooms) if (Date.now() - r.touched > ROOM_TTL && !r.players.some(online)) { rooms.delete(c); save(); }
}, 15000).unref();

function lanUrl() {
  const all = Object.entries(os.networkInterfaces()).flatMap(([n, l]) => l.map((a) => ({ n, ...a })))
    .filter((a) => a.family === 'IPv4' && !a.internal && !/virtual|vethernet|wsl|docker|vmware|vpn|tailscale/i.test(a.n));
  const a = all.find((q) => q.address.startsWith('192.168.')) || all[0];
  return a ? `http://${a.address}:${PORT}` : `http://localhost:${PORT}`;
}

load();
process.on('SIGINT', () => { saveNow(); process.exit(0); });
process.on('SIGTERM', () => { saveNow(); process.exit(0); });
const ready = new Promise((ok, no) => { server.once('error', no); server.listen(PORT, () => { if (!publicUrl) publicUrl = lanUrl(); ok(); }); });

module.exports = { ready, PORT, lanUrl, setUrl(u) { publicUrl = u; for (const r of rooms.values()) push(r); } };
if (require.main === module) ready.then(() => console.log(`Impostor na Ceia em ${publicUrl}`), (e) => { console.error(e.message); process.exit(1); });
