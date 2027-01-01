// Mesa Cheia: servidor de salas.
// Tudo que é segredo (palavra, impostor, votos) fica aqui; cada celular recebe só a própria visão.
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const zlib = require('zlib');
const { WebSocketServer } = require('ws');
const QRCode = require('qrcode');
const { slice, join, split, PACKS, NAMES, valid, mix } = require('./temas');
const retrospectiva = require('./retrospectiva');
const { serve, aquece } = require('./arquivos');
const { PARES } = require('./frases');
const memo = require('./memoria');
const espera = require('./espera');
const visaoTv = require('./tv');
const passa = require('./passa');

let PORT = process.env.PORT === '0' ? 0 : Number(process.env.PORT) || 3000; // '0' (testes): o sistema escolhe, e o número certo só existe depois do ready
const estrada = require('./estrada');
const DATA = process.env.DATA_FILE || path.join(__dirname, 'data', 'salas.json');
const HOST_GRACE = Number(process.env.HOST_GRACE) || 30000; // tempo até outro assumir o comando
const AWAY_LIMIT = Number(process.env.AWAY_LIMIT) || 120000; // sumido há mais que isso não entra na próxima rodada
const ROOM_TTL = 18 * 3600e3;
const MAX_PLAYERS = 20;
const MAX_TVS = 4;
let publicUrl = process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || '';

/* ---------- utilidades ---------- */
const id = (n = 8) => crypto.randomBytes(n).toString('hex');
const rnd = (n) => crypto.randomInt(n);
const pick = (a) => a[rnd(a.length)];
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clean = (s, max) => [...String(s ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g, ' ').replace(/\s+/g, ' ').trim()].slice(0, max).join('').trim();
const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}\p{Extended_Pictographic}]/gu, '');
const same = (a, b) => (norm(a) || a) === (norm(b) || b);
const clamp = (v, lo, hi, d) => { v = Math.round(Number(v)); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };

/* ---------- salas ---------- */
const rooms = new Map();
const socks = new Map(); // id do jogador -> ws
const tvs = new Map(); // código -> telas de TV ligadas; fora da sala: não contam como gente nem vão para a cópia

function load() {
  try {
    for (const r of JSON.parse(fs.readFileSync(DATA, 'utf8'))) {
      if (Date.now() - r.touched > ROOM_TTL) continue;
      for (const p of r.players) if (!p.away) p.away = Date.now();
      semSons(r);
      rooms.set(r.code, memo.modern(r));
    }
  } catch { /* primeira vez */ }
}
// chave das cópias que ficam nos celulares: no Render vem do ambiente, aqui fica num arquivo
const KEY = crypto.createHash('sha256').update(process.env.ROOM_KEY || localKey()).digest();
function localKey() {
  const f = path.join(path.dirname(DATA), 'chave');
  try { return fs.readFileSync(f); } catch { /* primeira vez */ }
  const k = crypto.randomBytes(32).toString('hex');
  try { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, k); } catch { /* disco só de leitura */ }
  return k;
}
let saveT;
function save() {
  jogos.faxina((r) => rooms.get(r.code) === r);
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

const online = (p) => socks.has(p.dono || p.id); // quem está sem celular vai e volta com o aparelho em que joga
const acha = (r) => r.players.find((p) => !p.dono && online(p)); // alguém com celular próprio
const get = (r, pid) => r.players.find((p) => p.id === pid);
const inRound = (r) => r.r ? r.r.ids.map((i) => get(r, i)).filter(Boolean) : [];
const maxImpostors = (n) => Math.max(1, Math.floor((n - 1) / 2));

// O dono da sala manda; se o celular dele sumir, alguém assume até ele voltar.
function hostId(r) {
  const o = get(r, r.owner);
  if (o && (online(o) || Date.now() - o.away < HOST_GRACE)) return o.id;
  const co = get(r, r.co), next = co && online(co) ? co : acha(r);
  return next ? next.id : r.owner;
}
const runs = (r, p) => hostId(r) === p.id || r.co === p.id; // quem comanda e o co-anfitrião
const canSkip = (r, p) => runs(r, p) || (r.kind === 'impostor' && r.r?.fiscal === p.id); // se host e co-anfitrião forem os dois impostores, um inocente vira fiscal
// "essa já saiu": fases em que dá para trocar a rodada sem mexer em pontos já contados
const SKIP = {
  impostor: ['reveal', 'talk', 'more'], provavel: ['likely'], nunca: ['choose'], isso: ['choose'], quemsou: ['play'], disse: ['quote', 'confess'], ordem: ['hint'],
  agentes: ['dica'], chave: ['veto', 'aposta'], vaca: ['lance'], duvido: ['lance'], mentira: ['inventa'], bomba: ['pavio'], tribunal: ['denuncia'], contatinho: ['ct_monta', 'dz_monta'], maria: ['mar_escreve'], dupla: ['dup_escreve'], queimada: ['quei_dica'], traco: ['tra_ver'], crime: ['cri_ficha'], querendo: ['completa'],
  detetive: ['cas_anda'], palestra: ['pal_prep'], especialista: ['esp_arm'], perolas: ['per_resp'], mimica: ['mim_cena'],
};
function skippable(r) {
  const x = r.r;
  return !!x && !!SKIP[r.kind]?.includes(r.phase) && !(r.kind === 'quemsou' && x.found.length) && !(r.kind === 'agentes' && x.o.some(Boolean)) && !(r.kind === 'bomba' && x.n > 1) && !(r.kind === 'detetive' && x.vez > 1);
}
function skip(r, p) {
  const x = r.r;
  if (!skippable(r) || !x.ids.includes(p.id)) return;
  if (r.kind === 'impostor' && !x.other && x.imps.includes(p.id)) { // não viu a palavra: não tem como saber se ela já saiu. O aviso só aparece no celular dele
    const by = [get(r, hostId(r)), get(r, r.co), get(r, x.fiscal)].find((q) => q && q !== p && !x.imps.includes(q.id));
    return by ? `Você não viu a palavra. Quem pode pular agora é ${by.name}.` : 'Você não viu a palavra. Peça para alguém que viu pular.';
  }
  const e = falta(r, escala(r, true)); if (e) return e; // antes de devolver a vez de alguém
  // corta da fila todas as cópias estruturais (ignorando espaços, acentos e maiúsculas) e registra na memória
  const drop = (w) => { if (!w) return; memo.played(r, w); r.pool = r.pool.filter((o) => !same(o.w, w)); };
  if (r.kind === 'impostor') drop(x.word);
  if (r.kind === 'quemsou') for (const w of Object.values(x.names || {})) drop(w);
  if (['provavel', 'nunca', 'isso'].includes(r.kind)) drop(x.q);
  const back = (i, k) => { const q = get(r, i); if (q?.[k]) q[k]--; }; // a vez de quem ia fazer o papel não se perde
  if (x.target) back(x.target, 'hot');
  if (r.kind === 'tribunal') { back(x.reu, 'reu'); back(x.prom, 'prom'); if (x.adv !== x.reu) back(x.adv, 'adv'); if (x.prom2) back(x.prom2, 'prom'); }
  if (r.kind === 'agentes') for (const t in x.chief) back(x.chief[t], 'chief');
  if (r.kind === 'palestra') back(x.speaker, 'pal');
  if (r.kind === 'especialista') { back(x.spec, 'esp'); back(x.hostE, 'ent'); }
  if (r.kind === 'mimica' && x.actor) back(x.actor, 'mim');
  if (r.kind === 'contatinho') back(x.sol, 'solta');
  if (novos.has(r.kind)) modOf(r.kind).volta?.(r);
  startRound(r, true);
  r.notice = { id: id(4), text: `${p.name} cortou/pulou: essa já saiu. Vem outra!` };
}

const LOOKS = 48;
const skinId = (v) => /^[a-z]{1,16}$/.test(v) ? v : ''; // os desenhos ficam em public/skins.js
const lookId = (v) => /^[0-9]{4}$/.test(v) ? v : ''; // visual escolhido: pele, cabelo, corte e roupa; vazio usa o sorteado (av)
function freeLook(r, from) {
  const used = new Set(r.players.map((p) => p.av));
  for (let i = 0; i < LOOKS; i++) { const a = (from + i) % LOOKS; if (!used.has(a)) return a; }
  return from % LOOKS;
}
function newPlayer(r, name, g, skin, lk, nohat) {
  const p = { id: id(5), token: id(16), name, g: g === 'f' ? 'f' : 'm', av: freeLook(r, rnd(LOOKS)), skin: skinId(skin), lk: lookId(lk), nohat: nohat === true, score: 0, wins: 0, words: null, away: 0, ...Object.fromEntries(jogos.zera.map((k) => [k, 0])) };
  r.players.push(p);
  return p;
}

/* ---------- partida ---------- */
const rotate = (a, k) => [...a.slice(k), ...a.slice(0, k)];
// r.players está na ordem da mesa, em sentido horário
const tableOrder = (r, ids) => r.cfg.dir === -1 ? [...ids].reverse() : ids;
// Sorteia um tema dos pacotes da sala, com a mesma chance para cada pacote. "used" só repete quando tudo acabou; "never" não sai.
const LIB_KINDS = ['isso', 'provavel'];
function shelf(r, p) { // a fatia da biblioteca desta pessoa, fixa durante a partida
  const key = r.game + r.kind, all0 = memo.list(r), d = r.deal?.key === key ? r.deal : r.deal = { key, ids: r.players.map((q) => q.id), slots: r.players.length + 2, n: all0.length };
  if (!d.ids.includes(p.id)) d.ids.push(p.id); // chegou depois: usa um lugar de sobra
  const out = d.n ? all0.slice(-d.n) : []; // quem chega no meio da escrita traz a própria memória, mas a biblioteca não muda na mão de ninguém
  return NAMES.map(([k, name]) => {
    return { k, name, list: slice(memo.unheard(r, PACKS[k][r.kind], (w) => w, d.slots * 2, out), r.code + key + k, d.ids.indexOf(p.id), d.slots) };
  });
}
function fromPacks(r, used, never = []) {
  const free = (no) => valid(r.cfg.packs).map((k) => PACKS[k][r.kind].filter((w) => !no.some((u) => same(u, w)))).filter((l) => l.length);
  const lists = [[...used, ...never], never, []].map(free).find((l) => l.length), novo = lists.map((l) => l.filter((w) => !memo.heard(r, w))).filter((l) => l.length);
  return pick(novo.length ? pick(novo) : memo.unheard(r, [...new Set(lists.flat())])); // acabou tudo o que é novo: volta o que saiu há mais tempo
}
const OPEN_MIN = 4; // Impostor: a partir daqui a mesa vota se quer mais uma volta e pode postar o que falou; com 3 vale r.cfg.laps
const city = require('./cidade')({ pick, shuffle, clamp, get, tableOrder: (r, ids) => tableOrder(r, ids), pay: (r) => pay(r), later });
const antes = require('./novos')({ pick, shuffle, rnd, id, clean, same, get, clamp, valid, tableOrder: (r, ids) => tableOrder(r, ids), rotate, boss: (r) => hostId(r), heard: memo.heard, unheard: memo.unheard, played: memo.played, pay: (r) => pay(r), clock: (r, p) => clock(r, p), later }); // Quem Disse Isso?, Ordem Secreta e Desenho sem Fio
const times = require('./times')({ pick, shuffle, rnd, id, clean, norm, same, get, clamp, valid, online, later, boss: (r) => hostId(r), unheard: memo.unheard, played: memo.played, pay: (r) => pay(r), clock: (r, p) => clock(r, p), toFinal: (r) => toFinal(r) }); // jogos de times e o Mata-mata
const zoeira = require('./zoeira')({ pick, shuffle, rnd, clean, same, get, clamp, valid, online, later, tableOrder: (r, ids) => tableOrder(r, ids), boss: (r) => hostId(r), unheard: memo.unheard, played: memo.played, pay: (r) => pay(r), clock: (r, p) => clock(r, p) }); // Vaca, Mentira, Duvido!, Bomba e Tribunal
const festa = require('./festa')({ pick, shuffle, rnd, id, clean, same, get, clamp, valid, online, later, tableOrder: (r, ids) => tableOrder(r, ids), rotate, boss: (r) => hostId(r), unheard: memo.unheard, played: memo.played, pay: (r) => pay(r), clock: (r, p) => clock(r, p) }); // Detetive, Palestra, Especialista, Pérolas e Mímica
const contatinho = require('./contatinho')({ pick, shuffle, rnd, clean, get, valid, online, later, unheard: memo.unheard, played: memo.played, pay: (r) => pay(r), clock: (r, p) => clock(r, p) });
const turma = require('./turma')({ pick, shuffle, rnd, clean, norm, same, get, valid, online, later, tableOrder: (r, ids) => tableOrder(r, ids), rotate, boss: (r) => hostId(r), unheard: memo.unheard, played: memo.played, pay: (r) => pay(r), clock: (r, p) => clock(r, p) }); // Maria, Só Nós Dois, Dica Queimada, Traço Falso, Foi Alguém da Mesa e Festa Surpresa
const golpe = require('./golpe')({ pick, shuffle, rnd, get, online, later, tableOrder: (r, ids) => tableOrder(r, ids), pay: (r) => pay(r), clock: (r, p) => clock(r, p) }); // Golpe de Estado
const jogos = require('./jogos/base').monta(require('./jogos'), { pick, shuffle, rnd, clean, norm, same, get, clamp, valid, online, later, tableOrder: (r, ids) => tableOrder(r, ids), rotate, boss: (r) => hostId(r), unheard: memo.unheard, played: memo.played, count, pay: (r) => pay(r), clock: (r, p) => clock(r, p) }); // um arquivo por jogo, em jogos/
Object.assign(SKIP, jogos.SKIP);
// os módulos têm a mesma forma: daqui para baixo são um só
const MODS = [antes, times, zoeira, festa, contatinho, turma, golpe, jogos];
const modOf = (k) => MODS.find((m) => m.has(k)) || antes;
const soma = (k) => Object.assign({}, ...MODS.map((m) => m[k]));
const novos = {
  RESULTS: MODS.flatMap((m) => m.RESULTS), start: soma('start'), PAYS: soma('PAYS'), acts: soma('acts'),
  has: (k) => MODS.some((m) => m.has(k)), sketch: antes.sketch, pics: antes.pics,
  ...Object.fromEntries(['settle', 'done', 'auto', 'force', 'next', 'leave', 'note', 'view'].map((f) => [f, (r, ...a) => modOf(r.kind)[f](r, ...a)])),
};
const teamed = (r) => times.isTeamed(r);
const nightT = new WeakMap(); // sala -> hora de amanhecer; depois de um reinício, volta a contar quando alguém entra
function later(r, ms, fn) {
  clearTimeout(nightT.get(r));
  nightT.set(r, setTimeout(() => { nightT.delete(r); if (rooms.get(r.code) === r) { fn(); push(r); } }, ms).unref());
}
const minGente = (k) => k === 'golpe' ? 2 : 3;
const FEW = 'Precisa de pelo menos 3 pessoas conectadas.';
// quanta gente cada jogo pede: a mesma conta vale para começar e para sortear
const minimoDe = (r, k) => times.minimo(r, k) || { ...zoeira.MIN, ...festa.MIN, ...turma.MIN, ...jogos.MIN, cidade: city.MIN }[k] || minGente(k);
// a mesma recusa para "Jogar" e "Jogar de novo"
const poucos = (r) => { const min = minimoDe(r, r.kind); return r.players.length < min ? `Precisa de pelo menos ${min} pessoas.` : undefined; };
// jogos que cabem em quem está na sala agora. begin() aceita até quem acabou de cair, então o que cabe aqui ele nunca recusa
function cabem(r) {
  const on = r.players.filter(online), divide = r.players.some((p) => p.dono), kids = valid(r.cfg.packs).includes('criancas');
  return Object.keys(START).filter((k) => minimoDe(r, k) <= (k === 'cidade' ? on.filter((p) => !p.cafe).length : on.length)
    && !(jogos.has(k) && jogos.few({ kind: k }, on.length)) // alguns têm limite de gente
    && !(divide && !passa.serve(k))
    && !(kids && k === 'contatinho')); // paquera que pergunta a idade: com criança na mesa, só se alguém escolher
}

// jogos em que a mesa escreve os temas antes; tam = tamanho máximo, tira = começo que a pessoa repete sem querer
const WRITE = {
  impostor: { max: 28 },
  quemsou: { max: 28 },
  provavel: { max: 70, trim: /^(quem )?(é |e )?(o |a )?(mais provável|mais provavel)( de| que)? /i, low: true },
  nunca: { max: 70, trim: /^(eu )?(nunca|já|ja) /i, low: true },
  isso: { max: 50, pair: true },
  chave: { max: 36 },
  tempos: { max: 40 },
};
// no Isso ou Aquilo e no Mata-mata o normal é sair pronto; a escolha fica à parte para não mudar os outros jogos
const twin = (r) => r.kind === 'impostor' && !!r.cfg.twin; // palavra parecida: o impostor não sabe que é ele, e ninguém escreve nada
const writes = (r) => WRITE[r.kind] && !twin(r) && (r.kind === 'isso' ? r.cfg.own : r.kind === 'chave' ? r.cfg.chaveOwn : r.kind === 'tempos' ? r.cfg.temposOwn ?? times.DEF.temposOwn : r.cfg.write);
function tidy(kind, raw) {
  const W = WRITE[kind];
  if (W.pair) { // duas opções separadas; vazio se faltar alguma
    const { opts, worse } = split(raw), [a, b] = [0, 1].map((i) => clean(clean(opts[i], W.max + 24).replace(/[\s.?!]+$/, ''), W.max));
    return a && b ? join(a, b, worse) : '';
  }
  let t = clean(raw, W.max + 24);
  if (W.trim) t = t.replace(W.trim, '');
  if (W.max > 28) t = t.replace(/[\s.?!]+$/, '');
  t = clean(t, W.max);
  return W.low && t ? t[0].toLowerCase() + t.slice(1) : t;
}

// quantas rodadas tem a partida: na Nota Secreta, uma por pessoa; o Desenho sem Fio e Detetive são uma volta só; Pérolas tem 3 rodadas (2 de duelos + final Pérola de Ouro)
const totalRounds = (r) => jogos.has(r.kind) ? jogos.rodadas(r) : r.kind === 'golpe' ? r.cfg.gPartidas || 1 : r.kind === 'dupla' && r.cfg.dupModo === 'cartela' ? 3 : ['desenho', 'proibida', 'tempos', 'detetive', 'surpresa'].includes(r.kind) ? 1 : r.kind === 'perolas' ? 3 : ['agentes', 'infiltrado', 'chave'].includes(r.kind) ? r.cfg.voltas ?? times.DEF.voltas : r.kind === 'nota' && r.cfg.todos !== false || r.kind === 'contatinho' && r.cfg.ctModo === 'dez' ? r.players.length : r.cfg.rounds;

function begin(r) {
  // a recusa vem antes de apagar o pódio: pontos e votos de quem está olhando ficam como estavam
  if (r.players.some((p) => p.dono) && !passa.serve(r.kind)) return 'Este jogo precisa de um celular por pessoa. Escolham um da aba Um celular.';
  const list = escala(r), e = !writes(r) && falta(r, list); if (e) return e;
  delete r.prox;
  r.round = 0; r.pool = []; r.used = []; r.r = null; r.last = null; r.tp = { a: 0, b: 0 }; r.first = undefined;
  for (const p of r.players) { p.score = 0; p.chief = p.reu = p.prom = p.adv = p.leitor = p.pal = p.esp = p.ent = p.mim = 0; p.words = null; p.gave = 0; p.hot = 0; p.mao = []; for (const k of jogos.zera) p[k] = 0; }
  r.titles = {};
  if (writes(r)) { r.phase = 'writing'; return; }
  return startRound(r, false, null, list);
}

/* ---------- estatísticas da noite (ficam na sala, somando todas as partidas) ---------- */
const nameKey = (p) => '$' + (norm(p.name) || p.name); // pelo nome: quem sai e volta continua de onde parou
function count(r, pid, field, n = 1) {
  const p = get(r, pid);
  if (!p || !n) return;
  const s = (r.stats ||= {})[nameKey(p)] ||= {};
  s[field] = (s[field] || 0) + n;
}
function total(r, field, n = 1) { const t = r.night ||= {}; t[field] = (t[field] || 0) + n; }
// tempo de resposta desde o começo da fase; não vale para quem caiu ou voltou no meio dela
function clock(r, p) {
  const ms = r.since && online(p) && !(p.back > r.since) ? Math.min(120000, Math.max(1, Date.now() - r.since)) : 0;
  if (r.phase === 'writing') { p.wrote = ms; return; }
  if (ms) ((r.r.ms ||= {})[p.id] ||= []).push(ms);
}
function clocked(r, pid, list) { for (const ms of list || []) { count(r, pid, 'respostas'); count(r, pid, 'ms', ms); } }
// só é chamada com a rodada fechada: rodada refeita ou abandonada não conta
function noteRound(r) {
  const x = r.r, k = r.kind, votes = Object.entries(x.votes || {});
  total(r, 'rodadas'); total(r, 'votos', votes.length + Object.keys(x.rates || {}).length);
  total(r, 'jogo:' + k); if (r.round === 1 || k === 'cidade') (r.night.ordem ||= []).at(-1) !== k && r.night.ordem.push(k);
  for (const i of x.ids) { count(r, i, 'jogo:' + k); count(r, i, 'rodadas'); clocked(r, i, x.ms?.[i]); }
  for (const i in x.delta) { count(r, i, 'pontos', x.delta[i]); count(r, i, 'pts:' + k, x.delta[i]); }
  for (const i in x.feats || {}) for (const f in x.feats[i]) count(r, i, f, x.feats[i][f]);
  if (k === 'cidade') { r.src = null; return; }
  const tried = (i, ok) => { count(r, i, 'chutes'); if (ok) count(r, i, 'acertos'); };
  const sides = (i, most) => count(r, i, most ? 'maioria' : 'minoria');
  if (k === 'impostor') {
    for (const [i, v] of votes) for (const t of picks(v)) { count(r, t, 'suspeito'); if (!x.imps.includes(i)) tried(i, x.imps.includes(t)); }
    for (const i of x.imps) { count(r, i, 'impostor'); count(r, i, x.caught.includes(i) ? 'pego' : 'escapou'); if (x.guesses[i]?.text) tried(i, x.guesses[i].ok); }
  } else if (k === 'nota') {
    for (const i in x.rates) { tried(i, x.rates[i] === x.note); if (x.rates[i] === x.note) count(r, i, 'mosca'); }
  } else if (k === 'quemsou') {
    x.found.forEach((i, n) => { tried(i, true); count(r, i, 'pontos', Math.max(1, 3 - n)); count(r, i, 'pts:quemsou', Math.max(1, 3 - n)); });
    if (x.found.length) count(r, x.found[0], 'primeiro');
    const left = unfound(x);
    if (left.length === 1) count(r, left[0], 'ultimo');
  } else if (k === 'provavel') {
    const tie = new Set(votes.map(([, t]) => t)).size === votes.length; // cada um votou numa pessoa: não há maioria
    for (const [i, t] of votes) { count(r, t, 'provavel'); if (!tie) sides(i, x.top.includes(t)); }
  } else if (novos.has(k)) novos.note(r, tried, count);
  else if (k === 'isso' && x.target) {
    for (const [i, v] of votes) if (i !== x.target && x.votes[x.target]) tried(i, v === x.votes[x.target]);
  } else {
    const a = votes.filter(([, v]) => v === 'a').length, b = votes.length - a;
    if (k === 'nunca') for (const i in x.bets || {}) tried(i, x.bets[i] === a);
    for (const [i, v] of votes) { if (k === 'nunca' && v === 'a') count(r, i, 'ja'); if (a !== b) sides(i, (v === 'a') === (a > b)); }
  }
  const by = k === 'quemsou' ? Object.values(x.names).flatMap((w) => r.pool.find((q) => q.w === w)?.by || []) : WRITE[k] ? r.src || [] : [];
  for (const i of by) count(r, i, 'temas');
  r.src = null;
}
// marca o começo de cada fase, para medir as respostas
function mark(r) {
  const k = [r.game, r.phase, r.round, r.notice?.id, !!r.rew].join();
  if (r.sinceKey !== k) { r.sinceKey = k; r.since = Date.now(); }
  r.born ||= Date.now();
}
/* a retrospectiva fica por cima da fase atual; o servidor passa as telas para todo mundo */
const REW_MS = 6500, rewT = new Map();
function rewGo(r, i) { r.rew.i = clamp(i, 0, r.rew.cards.length - 1, r.rew.i); r.rew.at = Date.now(); }
function rewTick(r) {
  clearTimeout(rewT.get(r.code)); rewT.delete(r.code);
  const w = r.rew;
  if (!w || !w.auto || w.i >= w.cards.length - 1 || !r.players.some(online)) return;
  rewT.set(r.code, setTimeout(() => { if (rooms.get(r.code) === r && r.rew === w) { rewGo(r, w.i + 1); push(r); } }, Math.max(1000, w.at + REW_MS - Date.now())));
}
function rewView(r, me) {
  const s = r.stats?.[nameKey(me)] || {};
  return { ...r.rew, ms: REW_MS, mine: { pontos: s.pontos || 0, vitorias: s.vitorias || 0, rodadas: s.rodadas || 0 } };
}

function startGame(r) { // junta o que todos escreveram; quem escreveu igual vira coautor
  for (const p of r.players) { if (p.words && p.wrote) clocked(r, p.id, [p.wrote]); p.wrote = 0; }
  const seen = new Map();
  const add = (w, by) => { const k = norm(w) || w; if (seen.has(k)) seen.get(k).by.push(by); else seen.set(k, { w, by: [by] }); };
  // intercala os autores para que os temas de todo mundo tenham chance parecida
  const lists = shuffle(r.players.filter((p) => p.words)).map((p) => shuffle(p.words).map((w) => [w, p.id]));
  for (let i = 0; lists.some((l) => l[i]); i++) for (const l of shuffle(lists)) if (l[i]) add(...l[i]);
  r.pool = [...seen.values()]; r.round = 0;
  return startRound(r);
}

// Tira um tema do sorteio. Quem está em "avoid" nunca recebe algo que escreveu: se só sobrar tema dessas pessoas, entra um dos pacotes.
function draw(r, avoid = []) {
  const i = r.pool.findIndex((x) => !x.by.some((b) => avoid.includes(b)) && !memo.heard(r, x.w));
  const theirs = avoid.flatMap((b) => get(r, b)?.words || []);
  const got = i >= 0 ? r.pool.splice(i, 1)[0] : { w: fromPacks(r, r.used, theirs), by: [] };
  r.used.push(got.w); r.src = got.by; memo.played(r, got.w);
  return got;
}

const presentes = (r) => r.players.filter((p) => (online(p) || Date.now() - p.away < AWAY_LIMIT) && !(r.kind === 'cidade' && p.cafe));
// jogo com limite de gente: com a noite andando, joga quem cabe, e quem ficou de fora entra na frente na próxima. Na sala não corta ninguém: lá sai o aviso do limite
const cheia = (r) => jogos.has(r.kind) && !!r.r && r.r.ids.length >= jogos.MAX[r.kind];
function escala(r, redo, quer) { // redo: a rodada recomeça, e quem já jogava continua; quer: quem vai entrar nela
  const list = presentes(r), max = jogos.MAX[r.kind], jogava = (p) => r.r?.ids.includes(p.id);
  if (!(list.length > max) || ['lobby', 'tutorial', 'writing'].includes(r.phase)) return list;
  const peso = (p) => redo ? (jogava(p) ? 2 : 0) + (p.id === quer) : -(p.seguidas || 0); // seguidas: rodadas sem ficar de fora
  const vai = new Set([...list].sort((a, b) => peso(b) - peso(a)).slice(0, max));
  return list.filter((p) => vai.has(p));
}
// por que a rodada não pode começar com quem está aqui, ou vazio; só olha, não mexe na sala
function falta(r, list = presentes(r)) {
  if (r.kind === 'cidade' && list.length < city.MIN) return 'Cidade Dorme precisa de pelo menos 4 pessoas jogando, sem contar café com leite.';
  if (list.length < minGente(r.kind)) return FEW;
  return modOf(r.kind).few?.(r, list.length) || '';
}

function startRound(r, redo, quer, lista) {
  r.cfg = { ...jogos.DEF, ...r.cfg }; // quem começa sem abrir os Ajustes joga com o padrão
  const list = lista || escala(r, redo, quer), e = falta(r, list);
  if (e) return e;
  if (!redo) { r.round++; for (const p of r.players) p.seguidas = list.includes(p) ? (p.seguidas || 0) + 1 : 0; }
  else if (['proibida', 'tempos'].includes(r.kind)) r.tp = { a: 0, b: 0 }; // a rodada é a partida inteira
  START[r.kind](r, list, list.map((p) => p.id));
}

const START = {
  cidade: city.start,
  impostor(r, list, ids) {
    const n = Math.min(r.cfg.impostors, maxImpostors(list.length));
    const here = list.filter(online);
    const imps = shuffle(here.length >= n ? here : list).slice(0, n).map((p) => p.id);
    let order = rotate(tableOrder(r, ids), rnd(ids.length));
    if (imps.includes(order[0])) order = rotate(tableOrder(r, ids), rnd(ids.length)); // começar sem ter ouvido nada é a pior posição: sai menos vezes
    let word, other = null;
    if (twin(r)) {
      const key = (p) => 'par ' + p.join(' '), par = pick(memo.unheard(r, PARES, key)), two = shuffle(par);
      word = { w: two[0], by: [] }; other = two[1]; r.src = []; memo.played(r, key(par));
    } else word = draw(r, imps);
    // em toda rodada normal de Impostor, sorteia também um fiscal entre quem viu a palavra: evita travar se host e co-anfitrião forem impostores, sem entregar quem é impostor!
    const safe = here.filter((p) => !imps.includes(p.id));
    const nonBoss = safe.filter((p) => p.id !== hostId(r) && p.id !== r.co);
    const fiscal = !other ? (nonBoss.length ? pick(nonBoss).id : safe.length ? pick(safe).id : ids.find((i) => !imps.includes(i)) || null) : null;
    r.r = {
      other, fiscal,
      ids, imps, word: word.w, by: word.by.map((b) => get(r, b)?.name).filter(Boolean).join(' e ') || null,
      seen: [], order, turn: 0, open: ids.length >= OPEN_MIN, clues: {}, more: {}, poll: null, votes: {}, guesses: {}, caught: [], delta: {},
    };
    r.phase = 'reveal';
  },
  nota(r, list, ids) {
    // a nota vai passando pela mesa: quem recebeu menos vezes, a partir do último
    const ring = tableOrder(r, ids);
    const from = ring.includes(r.last) ? rotate(ring, ring.indexOf(r.last) + 1) : rotate(ring, rnd(ring.length));
    const least = Math.min(...list.map((p) => p.gave || 0));
    const giver = from.find((i) => (get(r, i).gave || 0) === least);
    get(r, giver).gave = least + 1; r.last = giver;
    r.r = { ids, giver, note: 1 + rnd(10), order: rotate(ring, ring.indexOf(giver) + 1).filter((i) => i !== giver), turn: 0, cat: '', rates: {}, delta: {} };
    r.phase = 'ask';
  },
  quemsou(r, list, ids) {
    // cada um recebe um personagem que não escreveu; os que sobram ficam em segredo
    let names = {};
    for (let t = 0; t < 300; t++) {
      const left = shuffle(r.pool);
      const got = {};
      for (const i of shuffle(ids)) { const k = left.findIndex((x) => !x.by.includes(i)); if (k >= 0) got[i] = left.splice(k, 1)[0].w; }
      if (Object.keys(got).length > Object.keys(names).length) names = got;
      if (Object.keys(names).length === ids.length) break;
    }
    for (const p of list) if (!names[p.id]) names[p.id] = fromPacks(r, Object.values(names), p.words || []);
    for (const w of Object.values(names)) memo.played(r, w);
    r.r = { ids, names, found: [], order: rotate(tableOrder(r, ids), rnd(ids.length)), turn: 0, streak: 0, boost: {}, hot: null, turnEnd: Date.now() + VEZ };
    r.phase = 'play'; armTurn(r);
  },
  provavel(r, list, ids) {
    r.r = { ids, q: draw(r).w, votes: {}, delta: {} };
    r.phase = 'likely';
  },
  nunca(r, list, ids) {
    r.r = { ids, q: draw(r).w, opts: ['Eu já', 'Eu nunca'], votes: {}, bets: {}, reac: {}, delta: {} };
    r.phase = 'choose';
  },
  isso(r, list, ids) {
    r.r = { ids, q: '', ...split(draw(r).w), votes: {}, conf: {}, reac: {}, delta: {} };
    if (r.cfg.alvo !== false) { // a mesa adivinha a escolha de uma pessoa: vai quem foi menos vezes
      const here = list.filter(online), all = here.length ? here : list, least = Math.min(...all.map((p) => p.hot || 0));
      const p = pick(all.filter((q) => (q.hot || 0) === least)); p.hot = least + 1; r.r.target = p.id;
    }
    r.phase = 'choose';
  },
  ...novos.start,
};

function newCat(r) { const c = fromPacks(r, r.used, [r.r.cat]); if (r.used.includes(c)) r.used = []; r.used.push(c); memo.played(r, c); r.r.cat = c; }
function toTalk(r) { r.phase = 'talk'; r.r.turn = 0; }
// fechou uma volta: a mesa decide se fala mais uma vez ou se já vota
function lapEnd(r) { if (r.r.open) toMore(r); else if (r.r.turn >= r.r.order.length * r.cfg.laps) toVote(r); }
function toMore(r) { r.phase = 'more'; r.r.more = {}; }
function closeMore(r) { // empate ou ninguém votou: segue para a votação, para a rodada não se arrastar
  const x = r.r, all = Object.values(x.more), a = all.filter((v) => v === 'a').length, b = all.length - a;
  x.poll = { a, b };
  if (a > b) r.phase = 'talk'; else toVote(r);
}
// última volta em que a pessoa já falou (-1: ainda não falou)
function spoke(x, pid) { const n = x.order.length, i = x.order.indexOf(pid); return i < 0 ? -1 : Math.floor(x.turn / n) - (x.turn % n > i ? 0 : 1); }
// registro opcional do que a pessoa falou; todos veem assim que ela posta
// quem comanda também pode anotar pelos outros (by = quem está digitando)
function postClue(r, by, pid, lap, raw) {
  const x = r.r, text = clean(raw, 40);
  if (!x.open || !text || lap < 0) return;
  // a recusa depende só de quem digita já saber a palavra: assim não entrega a palavra nem quem é o impostor
  if (x.ids.includes(by) && (!x.imps.includes(by) || x.other) && same(text, x.imps.includes(by) ? x.other : x.word)) return 'Essa é a palavra secreta! Escreva só o que foi falado.';
  const mine = (x.clues ||= {})[pid] ||= [];
  if (!mine[lap]) mine[lap] = text;
}
const picks = (v) => [].concat(v || []); // com 2 ou mais impostores, cada voto é uma lista de pessoas
function toVote(r) { r.phase = 'vote'; r.r.votes = {}; }
function pay(r) { for (const pid in r.r.delta) { const p = get(r, pid); if (p) p.score = Math.max(0, p.score + r.r.delta[pid]); } noteRound(r); charge(r); }
function toFinal(r) {
  if (r.phase === 'play') { noteRound(r); charge(r); }
  total(r, 'partidas');
  r.phase = 'final';
  r.prox = { ops: opcoes(r), votos: {} };
  if (times.WHOLE.includes(r.kind)) { for (const p of times.winners(r)) { p.wins = (p.wins || 0) + 1; count(r, p.id, 'vitorias'); } return; } // vence o time inteiro
  const top = Math.max(...r.players.map((p) => p.score));
  if (top > 0) for (const p of r.players) if (p.score === top) { p.wins = (p.wins || 0) + 1; count(r, p.id, 'vitorias'); }
}
// votação do próximo: o jogo que acabou e até três que cabem, primeiro os que a noite ainda não viu
function opcoes(r) {
  const saiu = r.night?.ordem || [], outros = shuffle(cabem(r).filter((k) => k !== r.kind));
  return [r.kind, ...outros.sort((a, b) => saiu.includes(a) - saiu.includes(b)).slice(0, 3)];
}
// só vale o voto de quem ainda está na sala
const votos = (r) => Object.fromEntries(Object.entries(r.prox.votos).filter(([i]) => get(r, i)));
function toLobby(r) {
  delete r.prox;
  r.phase = 'lobby'; r.r = null; r.round = 0; r.game++; r.pool = []; r.used = []; r.sorteio = null;
  for (const p of r.players) { p.score = 0; p.words = null; }
}

function closeVote(r) {
  const x = r.r;
  const count = {};
  for (const t of Object.values(x.votes).flatMap(picks)) count[t] = (count[t] || 0) + 1;
  // pego = está entre os N mais votados sem empate com quem ficou de fora
  x.caught = x.imps.filter((i) => count[i] && x.ids.filter((o) => (count[o] || 0) >= count[i]).length <= x.imps.length);
  if (x.caught.length && r.cfg.guess) { r.phase = 'guess'; x.guesses = {}; } else finish(r);
}
function guessDone(r) {
  if (r.r.caught.every((i) => r.r.guesses[i] && r.r.guesses[i].ok !== null)) finish(r);
}
function finish(r) {
  const x = r.r, d = {};
  const all = x.caught.length === x.imps.length;
  for (const pid of x.ids) {
    if (x.imps.includes(pid)) d[pid] = !x.caught.includes(pid) ? 3 : x.guesses[pid]?.ok ? 2 : 0;
    else d[pid] = picks(x.votes[pid]).filter((t) => x.imps.includes(t)).length + (all ? 1 : 0);
  }
  x.delta = d; pay(r); r.phase = 'result';
}

function closeRate(r) { // Nota Secreta: na mosca 3, a um ponto 2, a dois pontos 1
  const x = r.r, d = {};
  let near = 0;
  for (const i of x.order) {
    const off = x.rates[i] ? Math.abs(x.rates[i] - x.note) : 9;
    d[i] = Math.max(0, 3 - off);
    if (off <= 1) near++;
  }
  d[x.giver] = Math.min(3, near); // quem deu boas pistas também ganha
  x.delta = d; pay(r); r.phase = 'rated';
}

const unfound = (x) => x.order.filter((i) => !x.found.includes(i));
const VEZ = 45000; // Quem Sou Eu: cada vez; acabou o tempo, passa sozinho
function armTurn(r) {
  const x = r.r;
  if (x.turnEnd - Date.now() < 3000) x.turnEnd = Date.now() + 3000;
  later(r, x.turnEnd - Date.now() + 300, () => { if (r.r === x && r.phase === 'play' && r.kind === 'quemsou' && x.turnEnd <= Date.now() && r.players.some(online)) passTurn(r); }); // mesa vazia não gira sozinha: quem voltar rearma o relógio
}
function passTurn(r) {
  const x = r.r; x.streak = 0; x.hot = null; x.turnEnd = Date.now() + VEZ; armTurn(r);
  for (let k = 0; k < x.order.length; k++) { x.turn++; if (!x.found.includes(x.order[x.turn % x.order.length])) return; }
}

function closeLikely(r) {
  const x = r.r, count = {}, d = {};
  for (const t of Object.values(x.votes)) count[t] = (count[t] || 0) + 1;
  const max = Math.max(0, ...Object.values(count));
  x.top = Object.keys(count).filter((i) => count[i] === max);
  for (const i of x.ids) d[i] = max > 1 && x.top.includes(x.votes[i]) ? 1 : 0; // votou com a maioria
  if (max && x.top.length === 1) { // leva o título, que volta no pódio e na retrospectiva
    const who = x.top[0], p = get(r, who); ((r.titles ||= {})[who] ||= []).push(x.q);
    if (p) { const s = (r.stats ||= {})[nameKey(p)] ||= {}; s.titulos = [x.q, ...(s.titulos || [])].slice(0, 8); }
  }
  x.delta = d; pay(r); r.phase = 'tally';
}

function closeChoose(r) {
  const x = r.r, all = Object.values(x.votes), a = all.filter((v) => v === 'a').length, b = all.length - a;
  if (r.kind === 'nunca') for (const i of x.ids) { const off = Number.isInteger(x.bets?.[i]) ? Math.abs(x.bets[i] - a) : 9; x.delta[i] = Math.max(0, 2 - off); } // chute de quantos já fizeram: na mosca 2, por um 1
  else if (x.target) {
    const his = x.votes[x.target], rest = x.ids.filter((i) => i !== x.target), hits = rest.filter((i) => his && x.votes[i] === his);
    for (const i of rest) {
      const ok = hits.includes(i), bold = !!x.conf?.[i];
      x.delta[i] = !x.votes[i] ? 0 : bold ? (ok ? 2 : -1) : (ok ? 1 : 0);
    }
    x.delta[x.target] = his && hits.length * 2 < rest.filter((i) => x.votes[i]).length ? 2 : 0; // surpreendeu a mesa: +2!
  } else for (const i of x.ids) x.delta[i] = a !== b && x.votes[i] === (a > b ? 'a' : 'b') ? 1 : 0;
  pay(r); r.phase = 'chosen';
}

function removePlayer(r, pid) {
  const p = get(r, pid);
  if (!p) return;
  const ws = socks.get(pid);
  socks.delete(pid);
  if (ws) { ws.player = ws.room = null; }
  for (const q of r.players.filter((q) => q.dono === pid)) removePlayer(r, q.id); // quem jogava neste aparelho sai junto
  r.players = r.players.filter((q) => q !== p);
  // se a pessoa voltar, terá outro id: os temas dela não podem mais ser sorteados
  if (r.kind === 'impostor' || r.kind === 'quemsou') r.pool = r.pool.filter((w) => !w.by.includes(pid) || !r.used.push(w.w));
  if (!r.players.length) { espera.apaga(r.code); fechaTvs(r.code); rooms.delete(r.code); return; }
  if (r.owner === pid) r.owner = (r.players.find((q) => q.id === r.co && online(q)) || acha(r) || r.players[0]).id;
  if (r.co === pid || r.co === r.owner) r.co = null;
  const x = r.r;
  if (!x) return auto(r);
  if (!x.ids.includes(pid) || RESULTS.includes(r.phase) || r.phase === 'final') return;
  if (r.kind === 'cidade') {
    if (city.leave(r, pid)) return;
    r.notice = { id: id(4), text: 'Alguém saiu e os papéis foram sorteados de novo.' };
    const e = startRound(r, true); if (e) { toLobby(r); r.notice.text = e; }
    return;
  }
  if (novos.has(r.kind)) {
    // no limite de gente, quem estava esperando fica com o lugar, se o jogo deixa entrar no meio
    const vem = jogos.has(r.kind) && x.ids.length <= Math.max(3, jogos.MIN[r.kind]) && presentes(r).find((q) => jogos.entra(r, q.id));
    if (x.ids.length > (r.kind === 'golpe' ? 1 : 3) && novos.leave(r, pid)) { if (vem) r.notice = { id: id(4), text: `${vem.name} entrou no lugar de ${p.name}.` }; return auto(r); }
    r.notice = { id: id(4), text: 'Alguém saiu e a rodada recomeçou.' };
    const e = startRound(r, true); if (e) { toLobby(r); r.notice.text = e; }
    return;
  }
  const order = x.order || x.ids;
  const pos = (x.turn || 0) % order.length, lap = Math.floor((x.turn || 0) / order.length), at = order.indexOf(pid);
  const drop = (o) => { if (!o) return; delete o[pid]; for (const k in o) if (o[k] === pid || (Array.isArray(o[k]) && o[k].includes(pid))) delete o[k]; };
  x.ids = x.ids.filter((i) => i !== pid);
  if (x.order) x.order = x.order.filter((i) => i !== pid);
  if (x.seen) x.seen = x.seen.filter((i) => i !== pid);
  if (x.found) x.found = x.found.filter((i) => i !== pid);
  drop(x.votes); drop(x.more); if (x.bets) delete x.bets[pid];
  if (x.clues) delete x.clues[pid];
  if (x.rates) delete x.rates[pid];
  if (x.ids.length < 3 || (x.imps && x.imps.includes(pid)) || x.giver === pid || x.target === pid) {
    // sem impostor, sem dono da nota ou sem gente a rodada não faz sentido: refaz
    r.notice = { id: id(4), text: 'Alguém saiu e a rodada recomeçou.' };
    const e = startRound(r, true); if (e) { toLobby(r); r.notice.text = e; }
    return;
  }
  if (x.order && at >= 0) {
    if (r.phase === 'ask') { // as perguntas são contadas, não as voltas: gira a ordem para manter quem estava perguntando
      const n = x.order.length, cur = order[at === pos ? (pos + 1) % order.length : pos];
      if (at === pos) x.cat = '';
      x.order = rotate(x.order, (((x.order.indexOf(cur) - x.turn) % n) + n) % n);
    }
    else x.turn = lap * x.order.length + pos - (at < pos ? 1 : 0);
  }
  if (r.phase === 'talk' && Math.floor(x.turn / x.order.length) > lap) lapEnd(r); // quem saiu era o último da volta
  if (r.phase === 'play') {
    delete x.names[pid];
    if (unfound(x).length <= 1) toFinal(r);
    else if (x.found.includes(x.order[x.turn % x.order.length])) passTurn(x);
  }
  auto(r);
}

/* ---------- lugares e gente que chega com o jogo andando ---------- */
// nova ordem no meio da rodada: quem já falou fica onde está, o resto da fila segue os lugares novos
function reseat(r) {
  const x = r.r; if (!x || RESULTS.includes(r.phase) || r.phase === 'final') return;
  if (r.kind === 'golpe') return golpe.senta(r);
  if (!Array.isArray(x.order) || !Number.isInteger(x.turn) || !['reveal', 'talk', 'play'].includes(r.phase)) return; // nos outros jogos vale na próxima rodada
  const n = x.order.length, nova = [...tableOrder(r, r.players.map((p) => p.id))].filter((i) => x.order.includes(i)), at = x.turn % n;
  if (r.phase === 'talk' && x.turn >= n) return;
  if (r.phase === 'play') { x.order = rotate(nova, (((nova.indexOf(x.order[at]) - at) % n) + n) % n); return; } // Quem Sou Eu?: só importa quem está na vez
  const feito = x.order.slice(0, r.phase === 'reveal' ? 1 : at + 1), k = nova.indexOf(feito.at(-1));
  x.order = [...feito, ...rotate(nova, k + 1).filter((i) => !feito.includes(i))];
}
// como dá para entrar na rodada que está correndo: 'vivo' (sem parar nada), 'refaz' (a rodada recomeça) ou '' (só na próxima). Só na primeira rodada
function entraModo(r) {
  const x = r.r; if (!x || ['lobby', 'writing', 'final', 'tutorial'].includes(r.phase) || RESULTS.includes(r.phase)) return '';
  if (r.kind === 'golpe') return golpe.cabe(r) ? 'vivo' : '';
  if (cheia(r)) return '';
  if (r.kind === 'quemsou') return r.phase === 'play' && !x.found.length ? 'vivo' : '';
  if (jogos.vivo(r)) return 'vivo';
  if (r.kind === 'cidade') return (x.day || 0) <= 1 && r.phase !== 'ended' ? 'refaz' : '';
  return r.round === 1 ? 'refaz' : '';
}
function entraQuem(r, q) { // Quem Sou Eu?: ganha um personagem e senta no lugar dela
  const x = r.r, w = draw(r, [q.id]).w; x.names[q.id] = w; x.ids.push(q.id);
  const cur = x.order[x.turn % x.order.length], nova = [...tableOrder(r, r.players.map((p) => p.id))].filter((i) => x.ids.includes(i)), n = nova.length;
  x.order = rotate(nova, (((nova.indexOf(cur) - (x.turn % n)) % n) + n) % n);
}

const RESULTS = ['result', 'rated', 'tally', 'chosen', 'ended', ...novos.RESULTS];
const answered = (r, i) => !!r.r.votes[i] && (r.kind !== 'nunca' || Number.isInteger(r.r.bets?.[i])); // no Eu Nunca falta ainda o chute
// Avança sozinho quando todos terminaram. Quem está com a tela apagada segura a fase; quem comanda pode pular.
function auto(r) {
  const x = r.r;
  if (r.phase === 'writing' && r.players.length >= 3 && r.players.every((p) => p.words)) startGame(r);
  else if (r.kind === 'cidade') { if (x) city.auto(r); }
  else if (novos.has(r.kind)) { if (x) novos.auto(r); }
  else if (r.phase === 'reveal' && x.ids.every((i) => x.seen.includes(i))) toTalk(r);
  else if (r.phase === 'more' && x.ids.every((i) => x.more[i])) closeMore(r);
  else if (r.phase === 'vote' && x.ids.every((i) => x.votes[i])) closeVote(r);
  else if (r.phase === 'rate' && x.order.every((i) => x.rates[i])) closeRate(r);
  else if (r.phase === 'likely' && x.ids.every((i) => x.votes[i])) closeLikely(r);
  else if (r.phase === 'choose' && x.ids.every((i) => answered(r, i))) closeChoose(r);
}

/* ---------- prendas ---------- */
// Modo à parte, igual para todos os jogos: no máximo uma pessoa paga por rodada, e a bebida é sempre pouca.
const MUCH = ['1 gole', '2 goles', 'meio copo pequeno'];
const MAX_PRENDAS = 20;
const DARES = ['Beba {quanto} de {bebida}', 'Escolha alguém para brindar com você', 'Faça um brinde em voz alta e beba {quanto} de {bebida}',
  'Imite alguém da mesa até descobrirem quem é', 'Conte uma história engraçada de Natal', 'Cante o refrão de uma música que todos conhecem',
  'Elogie quem está à sua direita', 'Busque algo na cozinha para alguém da mesa', 'Dance 10 segundos sem música',
  'Fale com voz de Papai Noel até a próxima rodada', 'Faça uma mímica para a mesa adivinhar', 'Conte sua melhor lembrança deste ano'];
// na dúvida conta como bebida: é o que protege quem marcou "Não vou beber"
const DRINKY = /\{(bebida|quanto)\}|\b(beb(a|am|e|em|er|ida|idas|endo|erique|ericar|erricar)|brind\w*|gol(e|es|inho|inhos)|dose|doses|shots?|drinks?|drinques?|cerveja\w*|chopp?|vinhos?|espumantes?|champanhe|sidra|caipir\w*|cachaca|pinga|vodka|gin|rum|tequila|licor|whisky|uisque|alcool\w*)\b|\bvir\w+ (o|um|seu) copo|\btom(a|e|ar) (um|uma|o|a|mais|meio|todo)\b/;
const plain = (s) => s.toLowerCase().replace(/bebês?/g, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const isDrink = (r, d) => !!d.drink || DRINKY.test(plain(d.text)) || (norm(r.prendas.drink).length > 2 && norm(d.text).includes(norm(r.prendas.drink)));
function prendas(r) { // sala antiga ainda não tem: nasce desligado
  return r.prendas ||= { on: false, drink: 'Cerveja', much: MUCH[0], list: DARES.map((text, i) => ({ id: 'p' + i, text, on: true, drink: i < 3 })) };
}
function dare(r, pid, not) { // sorteia uma prenda para a pessoa; quem não bebe só recebe as outras
  const c = prendas(r), dry = get(r, pid)?.dry, ok = (d) => d.on && d.text !== not && !(dry && isDrink(r, d));
  let pool = c.list.filter(ok);
  if (!pool.length) pool = DARES.slice(3).map((text) => ({ id: text, text, on: true })).filter(ok);
  let left = pool.filter((d) => !(r.dared || []).includes(d.id));
  if (!left.length) { r.dared = []; left = pool; }
  const d = pick(left);
  r.dared = [...(r.dared || []), d.id];
  const low = c.drink[0].toLowerCase() + c.drink.slice(1);
  return { raw: d.text, drink: isDrink(r, d), text: d.text.replace(/\{(quanto|bebida)\}/g, (_, k) => k === 'quanto' ? c.much : low) };
}
const PAYS = { // quem pode pagar em cada jogo; havendo mais de um, sorteia
  impostor: (x) => x.caught.length ? x.caught : x.ids.filter((i) => !x.imps.includes(i) && x.votes[i] && !picks(x.votes[i]).some((t) => x.imps.includes(t))),
  nota(x) {
    const off = (i) => x.rates[i] ? Math.abs(x.rates[i] - x.note) : 0, far = Math.max(0, ...x.order.map(off));
    return far ? x.order.filter((i) => off(i) === far) : []; // todos na mosca: ninguém paga
  },
  provavel: (x) => x.top,
  nunca: (x) => x.ids.filter((i) => x.votes[i] === 'a'),
  ...novos.PAYS,
  isso(x) {
    if (x.target) { const his = x.votes[x.target], miss = x.ids.filter((i) => i !== x.target && x.votes[i] && x.votes[i] !== his); return !his ? [] : miss.length ? miss : [x.target]; } // quem errou; se todos acertaram, quem é previsível
    const a = x.ids.filter((i) => x.votes[i] === 'a'), b = x.ids.filter((i) => x.votes[i] === 'b');
    const few = a.length < b.length ? a : b;
    return a.length === b.length || !few.length ? x.ids : few;
  },
  cidade: (x) => city.losers(x),
  quemsou: (x) => { const l = unfound(x); return l.length ? l : x.found.slice(-1); },
};
function charge(r) {
  if (!prendas(r).on) return;
  let who = PAYS[r.kind](r.r).filter((i) => get(r, i));
  if (who.length > 1) who = who.filter((i) => i !== r.paid); // não repete a pessoa se houver outra
  if (!who.length) return;
  r.paid = pick(who);
  r.r.prenda = { k: id(4), id: r.paid, swapped: false, done: false, ...dare(r, r.paid) };
}
function viewPrendas(r, me) {
  const c = prendas(r), x = r.r?.prenda;
  const v = { prendas: { ...c, list: c.list.map((d) => ({ ...d, drink: isDrink(r, d) })) }, dry: !!me.dry }; // só a própria pessoa sabe do seu "não vou beber"
  if (c.on && x && get(r, x.id) && (RESULTS.includes(r.phase) || (r.phase === 'final' && ['quemsou', 'proibida', 'tempos'].includes(r.kind)))) v.prenda = { k: x.k, id: x.id, text: x.text, swapped: x.swapped, done: x.done };
  return v;
}
function editPrendas(r, m) {
  const c = prendas(r);
  if (typeof m.on === 'boolean') c.on = m.on;
  if (MUCH.includes(m.much)) c.much = m.much;
  if (typeof m.drink === 'string') { const d = clean(m.drink, 24); if (!d) return 'Escreva qual é a bebida.'; c.drink = d; }
  if (typeof m.del === 'string') c.list = c.list.filter((d) => d.id !== m.del);
  const it = m.item;
  if (!it || typeof it !== 'object') return;
  const old = c.list.find((d) => d.id === it.id);
  if (it.id && !old) return;
  if (!old && c.list.length >= MAX_PRENDAS) return `Cabem até ${MAX_PRENDAS} prendas. Apague uma antes.`;
  const d = old || { id: id(4), text: '', on: true, drink: false };
  if (!old || typeof it.text === 'string') {
    const text = clean(typeof it.text === 'string' ? it.text : '', 60);
    if (!text) return 'Escreva a prenda.';
    if (c.list.some((o) => o !== d && same(o.text, text))) return 'Essa prenda já está na lista.';
    d.text = text;
  }
  if (typeof it.on === 'boolean') d.on = it.on;
  if (typeof it.drink === 'boolean') d.drink = it.drink;
  if (!old) c.list.push(d);
}
const myPrenda = (r, p, m) => { // só quem paga ou quem comanda, e só na prenda que está na tela
  const x = viewPrendas(r, p).prenda;
  return x && x.k === m.k && !x.done && (x.id === p.id || hostId(r) === p.id) ? r.r.prenda : null;
};

/* ---------- tutorial ---------- */
const TUT = { cidade: 5, impostor: 4, nota: 4, quemsou: 3, provavel: 3, nunca: 3, isso: 3, disse: 3, ordem: 4, desenho: 4, agentes: 4, proibida: 3, tempos: 4, infiltrado: 4, chave: 3, vaca: 4, mentira: 3, duvido: 4, bomba: 3, tribunal: 4, querendo: 3, detetive: 5, palestra: 4, especialista: 4, perolas: 3, mimica: 4, contatinho: 4, maria: 3, dupla: 3, queimada: 4, traco: 4, crime: 4, surpresa: 4, golpe: 5, ...jogos.TUT }; // cenas de cada jogo em public/tutorial.js; com escrita há mais uma
const learn = (r) => { r.known ||= []; if (!r.known.includes(r.kind)) r.known.push(r.kind); };
function tutStep(r, i) {
  r.phase = 'tutorial';
  r.tut = { n: TUT[r.kind] + (writes(r) ? 1 : 0), k: (r.tut?.k || 0) + 1 };
  r.tut.i = clamp(i, 0, r.tut.n - 1, 0);
  if (r.tut.i === r.tut.n - 1) learn(r); // as cenas não passam sozinhas: quem comanda avança quando a mesa entendeu
}

/* ---------- o que cada celular enxerga ---------- */
const NEW_CFG = { todos: true, twin: false, alvo: true, dica: true, fonte: 'famosos', mundo: 'br', drawTempo: 60, mimModo: 'som', juriModo: 'equipes', dupModo: 'lista', mentModo: 'fatos', ordemModo: 'cada', ctModo: 'cupido', gFam: false, gChefe: 'dom', gTroca: 'falsario', gPartidas: 1, ...times.DEF, ...jogos.DEF }; // ajustes que uma sala antiga ainda não tem
const andando = (r) => !!r.r && !['lobby', 'writing', 'final'].includes(r.phase);
// na sessão da Dublagem as gravações tocam no celular de quem comanda, com TV ou sem: nenhum áudio vai para a TV
const somNoCelular = (r) => r.phase === 'dub_passa';
// o que é da sala, igual para quem quer que olhe; "marca" diz se mostra quem já terminou
const etapa = (r) => `${r.phase}.${r.r.step ?? ''}`; // no Desenho sem Fio, a mesma fase volta várias vezes
function feito(r, p) { // já fez a parte dela nesta fase?
  if (r.r?.passou?.[p.id] && r.r.passou[p.id] === etapa(r)) return true; // o tempo dela acabou
  const x = r.r, ph = r.phase, inGame = andando(r);
  return inGame && r.kind === 'cidade' ? city.done(r, p.id) : inGame && novos.has(r.kind) ? novos.done(r, p.id) : ph === 'writing' ? !!p.words
    : ph === 'reveal' ? x.seen.includes(p.id)
      : ph === 'more' ? !!x.more[p.id] : ph === 'vote' || ph === 'likely' ? !!x.votes[p.id] : ph === 'choose' ? answered(r, p.id)
        : ph === 'rate' ? !!x.rates[p.id] : false;
}
function daSala(r, me, marca = true) {
  const x = r.r, ph = r.phase, inGame = andando(r);
  const done = (p) => !marca ? false : feito(r, p);
  const v = {
    t: 'state', code: r.code, kind: r.kind, phase: ph, round: r.round, rounds: totalRounds(r), cfg: { ...city.DEF, ...NEW_CFG, ...r.cfg, packs: valid(r.cfg.packs) }, game: r.game, notice: r.notice || null, url: publicUrl,
    me: me.id, host: hostId(r), caixa: hostId(r) === me.id && (!tvs.has(r.code) || somNoCelular(r)), co: get(r, r.co) ? r.co : null, pula: canSkip(r, me) && skippable(r) && x.ids.includes(me.id),
    players: r.players.map((p) => ({ id: p.id, name: p.name, g: p.g, av: p.av, skin: p.skin || '', lk: p.lk || '', nohat: !!p.nohat, cafe: !!p.cafe, dono: p.dono, score: p.score, wins: p.wins || 0, on: online(p), done: done(p), playing: !inGame || x.ids.includes(p.id) })),
  };
  if (teamed(r)) { times.place(r); Object.assign(v, times.sides(r)); v.players.forEach((q, i) => { q.tm = r.players[i].tm; }); }
  if (r.rew) v.rew = rewView(r, me);
  return v;
}
function view(r, me) {
  const x = r.r, ph = r.phase, inGame = andando(r), v = daSala(r, me);
  if (ph === 'final' && times.has(r.kind)) Object.assign(v, times.after(r));
  if (me.admin) Object.assign(v, { isAdmin: true, botAuto: !!r.botAuto, botCount: r.players.filter((p) => p.bot).length });
  Object.assign(v, viewPrendas(r, me));
  if (ph === 'lobby') { if (r.kind === 'cidade') { const n = Math.max(city.MIN, r.players.filter((p) => !p.cafe).length), c = city.cfg(r); Object.assign(v, { cast: city.deck(c, n), most: city.most(n), maxBad: city.maxBad(n) }); } v.packs = NAMES; v.chaves = times.CHAVE_NOMES; v.known = r.known || []; v.sorteio = r.sorteio || null; Object.assign(v, jogos.sala(r, me)); }
  if (ph === 'tutorial') v.tut = r.tut;
  if (r.night?.partidas) v.canRew = true;
  if (ph === 'writing' && me !== FORA) { // FORA: a cortina do celular dividido não tem dono
    v.words = me.words;
    if (r.kind === 'chave') {
      v.ideas = times.ideas(r, me.av * 7 + r.game * 3);
    } else {
      const mine = LIB_KINDS.includes(r.kind) ? shelf(r, me).filter((x) => valid(r.cfg.packs).includes(x.k)).flatMap((x) => x.list) : [];
      v.ideas = [...new Set([...mine, ...mix(r.kind === 'tempos' ? 'quemsou' : r.kind, valid(r.cfg.packs), me.av * 7 + r.game * 3, 80).filter((w) => !memo.heard(r, w))])].slice(0, 16); // ideias diferentes para cada pessoa
    }
  }
  if (ph === 'final' && r.kind === 'quemsou' && x) v.names = x.names;
  if (ph === 'final' && r.kind === 'provavel') v.titles = r.titles || {};
  if (ph === 'final' && r.prox) v.prox = { ops: r.prox.ops, votos: votos(r) };
  if (!inGame) return v;
  if (hostId(r) === me.id) { const modo = entraModo(r); if (modo) v.entra = { modo, ids: r.players.filter((p) => !x.ids.includes(p.id) && online(p) && !(r.kind === 'cidade' && p.cafe)).map((p) => p.id) }; }
  v.fora = !x.ids.includes(me.id);
  if (cheia(r)) v.cheia = true;
  if (r.kind === 'cidade') Object.assign(v, city.view(r, me));
  else if (novos.has(r.kind)) Object.assign(v, novos.view(r, me));
  else if (r.kind === 'impostor') {
    v.role = v.fora ? 'fora' : x.imps.includes(me.id) ? 'impostor' : 'palavra';
    const blind = x.other && v.role === 'impostor' && !['guess', 'result'].includes(ph); // palavra parecida: até a votação acabar, nem o impostor sabe
    v.twin = !!x.other;
    v.word = v.role === 'palavra' ? x.word : blind || (x.other && v.role === 'impostor') ? x.other : null;
    if (blind) v.role = 'palavra';
    v.nImps = x.imps.length; v.order = x.order; v.turn = x.turn;
    v.open = !!x.open; v.clues = x.clues || {}; v.poll = x.poll || null;
    if (ph === 'more') v.myMore = x.more[me.id] || null;
    if (ph === 'vote') v.myVote = x.votes[me.id] ? picks(x.votes[me.id]) : null;
    if (ph === 'guess') { v.caught = x.caught;
      const wait = x.caught.includes(me.id) && !x.guesses[me.id]; // quem ainda vai chutar não vê o chute dos outros
      v.guesses = wait ? {} : x.guesses; }
    if (ph === 'result') Object.assign(v, { word: x.word, other: x.other || null, by: x.by, imps: x.imps, caught: x.caught, guesses: x.guesses, votes: x.votes, delta: x.delta });
  } else if (r.kind === 'nota') {
    Object.assign(v, { giver: x.giver, order: x.order, turn: x.turn, cat: x.order[x.turn % x.order.length] === me.id ? x.cat : '' }); // a dica só aparece para quem pediu
    v.note = me.id === x.giver || ph === 'rated' ? x.note : null;
    v.myRate = x.rates[me.id] || null;
    if (ph === 'rated') Object.assign(v, { rates: x.rates, delta: x.delta });
  } else if (r.kind === 'quemsou') {
    v.order = x.order; v.turn = x.turn; v.found = x.found; v.streak = x.streak || 0; v.hot = x.hot || null;
    if (ph === 'play') { v.ms = Math.max(0, (x.turnEnd || Date.now()) - Date.now()); v.tempo = VEZ / 1000; }
    const lap = Math.floor(x.turn / x.order.length), reta = unfound(x).length <= 2 && x.found.length >= 2;
    const lvl = lap + (x.boost?.[me.id] || 0) + (reta ? 1 : 0); // volta 2: 1ª letra; volta 3: tamanho; volta 4: última letra
    if (ph === 'play' && r.cfg.dica !== false && x.names[me.id] && !x.found.includes(me.id)) {
      const nm = x.names[me.id], chars = [...nm];
      v.canBoost = lap >= 1 && lvl < 3;
      if (lvl >= 1) v.dica = { l: chars[0].toUpperCase(), n: lvl >= 2 ? nm.split(/\s+/).map((w) => [...w].length) : null, end: lvl >= 3 ? chars.at(-1).toUpperCase() : null };
    }
    // cada um vê o papel de todos, menos o próprio
    if (ph === 'play') v.names = Object.fromEntries(Object.entries(x.names).filter(([i]) => i !== me.id || x.found.includes(i)));
  } else {
    v.q = x.q; v.opts = x.opts; v.worse = !!x.worse; v.target = x.target || null;
    if (r.kind === 'nunca') v.myBet = x.bets?.[me.id] ?? null;
    if (r.kind === 'isso') v.myConf = !!x.conf?.[me.id];
    if (ph === 'chosen') Object.assign(v, { bets: x.bets || {}, conf: x.conf || {}, reac: x.reac || {}, votes: x.votes, delta: x.delta });
    v.myVote = x.votes[me.id] || null;
    if (ph === 'tally') Object.assign(v, { votes: x.votes, top: x.top, fala: x.fala || {}, delta: x.delta });
  }
  return v;
}

/* Um celular só: o que vai para um aparelho com mais de uma pessoa. O segredo de alguém só sai daqui depois do toque dela (peguei). */
const divide = (r, p) => r.players.some((q) => q.dono === p.id);
const daVez = (r, p) => passa.vez(r, passa.gente(r, p), (q) => feito(r, q));
const solto = (q) => q.modo === 'aberto' || q.modo === 'roda';
const naMao = (q, ws) => solto(q) || ws.mao === q.p.id;
const semTempo = (v) => { delete v.ms; delete v.tempo; return v; };
// neste aparelho o relógio espera? Na cortina, enquanto alguém decora e nas fases em que cada um faz a sua parte
const parada = (r, p, ws) => { if (!andando(r) || r.phase === 'tutorial') return false; if (passa.semRelogio(r)) return true; const q = daVez(r, p); return !!q && (!!q.espia || !naMao(q, ws)); };
function freia(r) { // segura ou solta o relógio da fase; chamada antes de mandar as telas
  const x = r.r, k = r.kind === 'quemsou' ? 'turnEnd' : 'end';
  if (!x) return false;
  const para = r.players.some((p) => socks.has(p.id) && divide(r, p) && parada(r, p, socks.get(p.id)));
  if (para) {
    if (x[k] && x.pausa?.fim !== x[k]) x.pausa = { fim: x[k], resta: Math.max(1000, x[k] - Date.now()) };
    clearTimeout(nightT.get(r)); nightT.delete(r);
  } else if (x.pausa) {
    if (x.pausa.fim === x[k]) { x[k] = Date.now() + x.pausa.resta; religa(r); }
    delete x.pausa;
  }
  return para;
}
// fase em fila: cada pessoa ganha o tempo inteiro, contado do toque dela
function contaFila(r, p, ws, q) {
  const x = r.r, seg = x.sec || x.tempo, k = `${etapa(r)}.${q.p.id}`;
  if (!seg) return {};
  if (ws.fila?.x !== x || ws.fila.k !== k) {
    clearTimeout(ws.fila?.t);
    const eu = ws.fila = { x, k, fim: Date.now() + seg * 1000 };
    eu.t = setTimeout(() => {
      if (ws.fila !== eu || rooms.get(r.code) !== r || r.r !== x || socks.get(p.id) !== ws || ws.mao !== q.p.id || `${etapa(r)}.${q.p.id}` !== k) return;
      (x.passou ||= {})[q.p.id] = etapa(r); ws.mao = null; fechaFila(r); push(r);
    }, seg * 1000).unref();
  }
  return { ms: Math.max(0, ws.fila.fim - Date.now()), tempo: seg };
}
// quem ficou sem tempo não agiu, então o jogo sozinho não saberia que a fase acabou
function fechaFila(r) { if (r.r?.passou && passa.fila(r) && r.r.ids.every((i) => feito(r, get(r, i) || { id: i }))) novos.force(r); }
function visao(r, p, ws) { const v = aVisao(r, p, ws); ws.eu = v.me; return v; } // ws.eu: em nome de quem esta tela toca
function aVisao(r, p, ws) {
  if (!divide(r, p)) { ws.mao = null; const v = view(r, p); return r.r?.pausa || (passa.semRelogio(r) && r.players.some((q) => q.dono)) ? semTempo(v) : v; }
  const lista = passa.gente(r, p), todos = { gente: lista.map((q) => q.id) };
  if (['lobby', 'final', 'tutorial'].includes(r.phase) || r.rew) { ws.mao = null; return Object.assign(view(r, p), todos); }
  const q = daVez(r, p), calma = parada(r, p, ws);
  if (q && naMao(q, ws)) {
    const eu = q.testa || q.p, v = Object.assign(view(r, eu), todos);
    ws.mao = q.p.id;
    if (q.espia) v.espia = true;
    if (q.testa) Object.assign(v, { testa: q.p.id, names: { [q.p.id]: r.r.names[q.p.id] } }); // os outros deste aparelho também estão olhando
    if (solto(q)) { v.aberto = true; if (hostId(r) === p.id) v.host = v.me; }
    if (calma) semTempo(v);
    return q.modo === 'fila' ? Object.assign(v, contaFila(r, p, ws, q)) : v;
  }
  ws.mao = null;
  // a mesa olha junto: a visão de quem está de fora, com os botões de quem comanda
  const v = Object.assign(view(r, FORA), todos, { me: '', junto: true, fora: passa.fora(r) });
  if (hostId(r) === p.id) v.host = '';
  if (p.admin) v.isAdmin = true;
  if (r.phase !== 'writing') v.pula = canSkip(r, p) && skippable(r);
  v.caixa = hostId(r) === p.id && (!tvs.has(r.code) || somNoCelular(r));
  if (q) v.passa = q.p.id;
  else if (r.phase === 'guess') Object.assign(v, { role: 'palavra', word: r.r.word }); // pegaram o impostor: a mesa julga o chute
  if (calma) semTempo(v);
  // quem está de fora pode saber disto, mas aqui a tela é também de quem não pode
  if (r.kind === 'stop') { if (r.phase === 'sto_escreve') v.letra = ''; else if (lista.some((o) => o.id === v.conf)) v.conf = ''; } // a letra só aparece na vez de cada um
  if (r.kind === 'especialista' && r.phase !== 'esp_fim') delete v.trap;
  if (r.phase === 'play') { const vez = r.r.order[r.r.turn % r.r.order.length]; v.names = q ? {} : { [vez]: r.r.names[vez] }; v.testa = vez; }
  return v;
}

const send = (ws, o) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };
const FORA = { id: '', name: '' }; // a TV vê a sala como alguém que está de fora
const paraTvs = (code, msg) => { for (const ws of tvs.get(code) || []) send(ws, msg); };
const semRelogio = (v) => JSON.stringify(v, (k, o) => k === 'ms' ? undefined : o);
function telaTv(r) {
  const telas = tvs.get(r.code);
  if (!telas) return;
  const v = visaoTv(r, { base: (marca) => daSala(r, FORA, marca), visao: () => view(r, FORA), fases: jogos.TV[r.kind] });
  const donos = r.players.filter((p) => !p.dono && divide(r, p)); // um celular só: a TV diz com quem ele está
  const com = donos.length === 1 && !v.vezDe && !r.rew && andando(r) && r.phase !== 'tutorial' && daVez(r, donos[0]);
  if (com) Object.assign(v, { vezDe: com.p.id, passando: true });
  if (freia(r)) semTempo(v);
  const calado = jogos.calado(r);
  let primeira = true; // com várias TVs, o som sai só da que está ligada há mais tempo
  for (const ws of telas) {
    desenhosTv(r, ws, v);
    const tela = { ...v, caixa: primeira && !somNoCelular(r) }, visto = calado ? semRelogio(tela) : null;
    if (!calado || ws.visto !== visto) send(ws, tela); // jogo de tempo real: a TV também só recebe o que mudou
    ws.visto = visto; primeira = false;
  }
}
// a TV não pede nada: os desenhos do resultado, que a mesa toda já vê, vão junto, uma vez para cada tela
function desenhosTv(r, ws, v) {
  if (v.kind !== 'desenho' || v.phase !== 'arted') return;
  const faltam = [...new Set([...v.best || [], ...v.rank || []].map((d) => d.id))].filter((id) => !ws.desenhos.has(id));
  if (!faltam.length) return;
  for (const id of faltam) ws.desenhos.add(id);
  send(ws, { t: 'pics', pics: novos.pics(r, faltam) });
}
// ligar ou desligar uma TV só muda quem é a caixa de som: não mexe no relógio de validade da sala
function reenvia(r) {
  for (const p of r.players) if (socks.has(p.id)) send(socks.get(p.id), visao(r, p, socks.get(p.id)));
  telaTv(r);
}
function tiraTv(ws) {
  const code = ws.tv, set = tvs.get(code), r = rooms.get(code);
  ws.tv = null;
  const eraOSom = set?.values().next().value === ws;
  if (!set?.delete(ws)) return;
  if (set.size) { if (eraOSom && r) telaTv(r); return; }
  tvs.delete(code);
  if (r) reenvia(r);
}
function fechaTvs(code) {
  paraTvs(code, { t: 'gone' });
  for (const ws of tvs.get(code) || []) ws.tv = null;
  tvs.delete(code);
}
const mandaEsp = (pid, msg) => send(socks.get(pid), msg);
const backups = new Map();
function push(r) {
  r.touched = Date.now(); r.rev = (r.rev || 0) + 1;
  mark(r); rewTick(r); freia(r);
  const calado = jogos.calado(r);
  for (const p of r.players) if (socks.has(p.id)) {
    const ws = socks.get(p.id), v = visao(r, p, ws), visto = calado ? semRelogio(v) : null;
    if (!calado || ws.visto !== visto) send(ws, v); // jogo de tempo real: quem não teve mudança não redesenha nada
    ws.visto = visto;
  }
  telaTv(r);
  espera.confere(r); // todo caminho que põe gente na partida passa por aqui: o joguinho dela fecha
  adminBots.schedule(r);
  save();
  if (!backups.has(r.code)) backups.set(r.code, setTimeout(() => { backups.delete(r.code); if (rooms.get(r.code) === r) backup(r); }, 900));
}

/* Cópia cifrada da sala em cada celular. Se o servidor reiniciar e perder o disco (Render grátis),
   o primeiro celular que voltar devolve a sala inteira. Só o servidor consegue ler ou alterar a cópia. */
function seal(text) {
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', KEY, iv);
  const body = Buffer.concat([c.update(zlib.deflateRawSync(text)), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]).toString('base64');
}
function unseal(blob) {
  try {
    const b = Buffer.from(String(blob), 'base64');
    const d = crypto.createDecipheriv('aes-256-gcm', KEY, b.subarray(0, 12), { authTagLength: 16 });
    d.setAuthTag(b.subarray(12, 28));
    return JSON.parse(zlib.inflateRawSync(Buffer.concat([d.update(b.subarray(28)), d.final()])));
  } catch { return null; }
}
function backup(r) {
  const blob = seal(JSON.stringify(r, (k, v) => ['pics', 'sketch', 'past'].includes(k) ? undefined : v));
  let mem;
  for (const p of r.players) if (socks.has(p.id)) {
    const ws = socks.get(p.id);
    send(ws, { t: 'save', rev: r.rev, blob });
    if (r.pv && ws.pv !== r.pv) { ws.pv = r.pv; send(ws, { t: 'heard', blob: mem ||= seal(JSON.stringify({ ouviu: memo.pack(r.past) })) }); } // a memória da mesa vai com cada um para a próxima noite
  }
}
// Dublagem: os sons ficam só na memória, então a rodada não sobrevive a um reinício
function semSons(r) { if (r.kind === 'dublagem' && ['dub_grava', 'dub_passa', 'dub_vota'].includes(r.phase)) { toLobby(r); r.notice = { id: id(4), text: 'O servidor reiniciou e os sons se perderam. Comecem de novo.' }; } }
function openBackup(blob) {
  const r = unseal(blob);
  return r && r.players && Date.now() - r.touched < ROOM_TTL ? memo.modern(r) : null;
}
function remember(r, blob) { // o que esta pessoa já ouviu em outras mesas
  const m = typeof blob === 'string' && blob ? unseal(blob) : null;
  if (m?.ouviu) memo.merge(r, memo.unpack(m.ouviu));
}
function restore(r) {
  semSons(r);
  if (r.kind === 'desenho' && r.r && !['lobby', 'final'].includes(r.phase)) { toLobby(r); r.notice = { id: id(4), text: 'O servidor reiniciou e os desenhos se perderam. Comecem de novo.' }; } // os desenhos são grandes demais para a cópia
  const old = rooms.get(r.code);
  for (const p of r.players) {
    p.away = p.away || Date.now();
    const ws = socks.get(p.id);
    if (ws) { ws.room = r; ws.player = p; }
    if (online(p)) p.away = 0;
  }
  if (old) for (const p of old.players) if (!get(r, p.id)) { const ws = socks.get(p.id); socks.delete(p.id); if (ws) { ws.player = ws.room = null; send(ws, { t: 'gone' }); } }
  r.fresh = true; // até alguém jogar, uma cópia mais nova ainda pode substituir esta
  rooms.set(r.code, r);
}

/* ---------- mensagens ---------- */
function religa(r) { // põe o relógio da fase para correr, se ele estiver parado
  if (r.kind === 'cidade' && r.phase === 'night' && !nightT.has(r)) city.arm(r);
  if (r.phase === 'fala' && times.has(r.kind) && !nightT.has(r)) times.arm(r);
  if (r.kind === 'agentes' && r.phase === 'dica' && !nightT.has(r)) times.armHint(r);
  if (r.kind === 'quemsou' && r.phase === 'play' && !nightT.has(r)) armTurn(r);
  if (r.kind === 'desenho' && ['phrase', 'draw', 'tell'].includes(r.phase) && !nightT.has(r)) antes.arm(r);
  const mod = modOf(r.kind);
  if (mod.TIMED?.includes(r.phase) && !(r.kind === 'contatinho' && r.r?.sem) && !nightT.has(r)) mod.arm(r, true);
}
function attach(ws, r, p) {
  const old = socks.get(p.id);
  if (old && old !== ws) { old.player = old.room = null; send(old, { t: 'replaced' }); old.close(); }
  ws.player = p; ws.room = r; ws.visto = null;
  delete p.dono; ws.mao = null; // arrumou um celular: segue no próprio
  socks.set(p.id, ws);
  for (const q of passa.gente(r, p)) { q.away = 0; q.back = Date.now(); }
  espera.volta(r, p.id);
  religa(r);
  if (!online(get(r, r.owner) || p)) setTimeout(() => { if (rooms.get(r.code) === r) push(r); }, HOST_GRACE + 200);
  send(ws, { t: 'hello', code: r.code, token: p.token, ver: VER });
  push(r);
}

function detach(ws) {
  const { player: p, room: r } = ws;
  if (!p || socks.get(p.id) !== ws) return;
  socks.delete(p.id);
  for (const q of passa.gente(r, p)) q.away = Date.now();
  espera.sai(r, p.id);
  if (r.kind === 'codigo') auto(r); // se só faltava o voto de quem caiu, a rodada não espera
  push(r);
  setTimeout(() => { if (rooms.get(r.code) === r && !online(p) && r.owner === p.id) push(r); }, HOST_GRACE + 200);
}

function setCfg(r, c = {}) {
  c = c || {};
  r.cfg = {
    silencio: !!r.cfg.silencio,
    rounds: clamp(c.rounds, 1, 20, r.cfg.rounds),
    words: clamp(c.words, 1, 10, r.cfg.words),
    laps: clamp(c.laps, 1, 4, r.cfg.laps),
    impostors: clamp(c.impostors, 1, 3, r.cfg.impostors),
    asks: clamp(c.asks, 1, 8, r.cfg.asks),
    write: typeof c.write === 'boolean' ? c.write : r.cfg.write,
    own: typeof c.own === 'boolean' ? c.own : !!r.cfg.own,
    ...city.setCfg(r.cfg, c),
    guess: typeof c.guess === 'boolean' ? c.guess : r.cfg.guess,
    ...Object.fromEntries(['todos', 'twin', 'alvo', 'dica', 'times2', 'chaveOwn', 'temposOwn'].map((k) => [k, typeof c[k] === 'boolean' ? c[k] : r.cfg[k] ?? NEW_CFG[k]])),
    voltas: clamp(c.voltas, 1, 5, r.cfg.voltas ?? NEW_CFG.voltas), vez: clamp(c.vez, 1, 3, r.cfg.vez ?? NEW_CFG.vez), tempo: [30, 45, 60, 90].includes(c.tempo) ? c.tempo : r.cfg.tempo ?? NEW_CFG.tempo,
    dicaTempo: [0, 45, 60, 90].includes(c.dicaTempo) ? c.dicaTempo : r.cfg.dicaTempo ?? NEW_CFG.dicaTempo,
    drawTempo: [0, 45, 60, 90, 120].includes(c.drawTempo) ? c.drawTempo : r.cfg.drawTempo ?? NEW_CFG.drawTempo,
    tamanho: [4, 8].includes(c.tamanho) ? c.tamanho : r.cfg.tamanho ?? NEW_CFG.tamanho,
    chave: c.chave === 'surpresa' || times.CHAVE_NOMES.some(([k]) => k === c.chave) ? c.chave : r.cfg.chave ?? NEW_CFG.chave,
    ordemModo: ['cada', 'juntos'].includes(c.ordemModo) ? c.ordemModo : r.cfg.ordemModo || 'cada',
    fonte: ['famosos', 'mesa'].includes(c.fonte) ? c.fonte : r.cfg.fonte || 'famosos',
    mundo: ['br', 'todos'].includes(c.mundo) ? c.mundo : r.cfg.mundo || 'br',
    ctModo: ['cupido', 'dez'].includes(c.ctModo) ? c.ctModo : r.cfg.ctModo || 'cupido',
    gFam: typeof c.gFam === 'boolean' ? c.gFam : !!r.cfg.gFam, gChefe: ['dom', 'agiota', 'banqueira'].includes(c.gChefe) ? c.gChefe : r.cfg.gChefe || 'dom', gTroca: ['falsario', 'informante', 'trapaceiro'].includes(c.gTroca) ? c.gTroca : r.cfg.gTroca || 'falsario', gPartidas: clamp(c.gPartidas, 1, 9, r.cfg.gPartidas || 1),
    juriModo: ['equipes', 'solo'].includes(c.juriModo) ? c.juriModo : r.cfg.juriModo || 'equipes',
    dupModo: ['lista', 'cartela'].includes(c.dupModo) ? c.dupModo : r.cfg.dupModo || 'lista', mentModo: ['fatos', 'dicionario'].includes(c.mentModo) ? c.mentModo : r.cfg.mentModo || 'fatos',
    mimModo: ['mimica', 'som'].includes(c.mimModo) ? c.mimModo : r.cfg.mimModo || 'som',
    ...jogos.setCfg(r.cfg, c),
    palModo: ['pronto', 'edit', 'rapido'].includes(c.palModo) ? c.palModo : r.cfg.palModo || 'pronto',
    packs: valid(c.packs === undefined ? r.cfg.packs : c.packs),
    dir: c.dir === 1 || c.dir === -1 ? c.dir : r.cfg.dir,
  };
}

const entry = {
  tv(ws, m) {
    const r = rooms.get(String(m.code || '').toUpperCase());
    if (!r) return 'Não achei essa sala. Confira as 4 letras.';
    const set = tvs.get(r.code) || new Set();
    if (set.size >= MAX_TVS) return 'Essa sala já tem TV demais ligada.';
    tvs.set(r.code, set.add(ws));
    ws.tv = r.code;
    ws.desenhos = new Set(); ws.visto = null;
    send(ws, { t: 'tv', code: r.code, ver: VER });
    reenvia(r);
  },
  create(ws, m) {
    const name = clean(m.name, 14);
    if (!name) return 'Escreva seu nome.';
    if (rooms.size >= 300) return 'Muitas salas abertas agora. Tente daqui a pouco.';
    const r = {
      code: newCode(), kind: 'impostor', phase: 'lobby', round: 0, game: 1, rev: 0, players: [], pool: [], used: [], r: null, touched: Date.now(),
      cfg: { rounds: 5, words: 3, laps: 2, impostors: 1, asks: 3, guess: true, write: true, own: false, packs: ['geral'], dir: 1 },
    };
    const p = newPlayer(r, name, m.g, m.skin, m.lk, m.nohat);
    r.owner = p.id; remember(r, m.heard);
    rooms.set(r.code, r);
    attach(ws, r, p);
  },
  join(ws, m) {
    const r = rooms.get(String(m.code || '').toUpperCase());
    if (!r) return 'Não achei essa sala. Confira as 4 letras.';
    const name = clean(m.name, 14);
    if (!name) return 'Escreva seu nome.';
    const twin = r.players.find((p) => same(p.name, name));
    if (twin && !twin.dono && online(twin)) {
      // pode ser a própria pessoa com o navegador antigo congelado: confere se ele ainda responde
      const old = socks.get(twin.id);
      old.alive = false; old.ping();
      setTimeout(() => {
        if (ws.readyState !== 1 || ws.player || ws.tv || rooms.get(r.code) !== r || !r.players.includes(twin)) return;
        if (online(twin) && socks.get(twin.id).alive) send(ws, { t: 'error', text: `Já tem ${twin.name} na sala. Use um apelido.` });
        else attach(ws, r, twin);
      }, 1500);
      return;
    }
    if (twin) return void attach(ws, r, twin); // mesmo nome e desconectado: é a pessoa voltando por outro navegador
    if (r.players.length >= MAX_PLAYERS) return 'A sala está cheia (20 pessoas).';
    remember(r, m.heard);
    attach(ws, r, newPlayer(r, name, m.g, m.skin, m.lk, m.nohat));
  },
  resume(ws, m) {
    const code = String(m.code || '').toUpperCase();
    const mine = (r) => r && r.players.find((q) => q.token === m.token);
    let r = rooms.get(code);
    if (!r || (r.fresh && m.rev > r.rev)) {
      if (!m.blob) { ws.wait = true; return void send(ws, { t: 'need' }); }
      const b = openBackup(m.blob);
      if (b && b.code === code && mine(b) && (!r || b.rev > r.rev)) { restore(b); r = b; }
      if (mine(r)) remember(r, m.heard);
    }
    const p = mine(r);
    if (!p) return void send(ws, { t: 'gone' });
    attach(ws, r, p);
  },
};

const DO_DONO = ['papel', 'look', 'dry', 'leave', 'solta', 'pular', 'prendaSwap', 'prendaDone']; // num celular dividido, o que é sempre do dono dele
const acts = {
  peguei() {}, // “Sou Bruno”: quem trata é handle()
  words(r, p, m) {
    if (r.phase !== 'writing') return;
    const out = [];
    for (const raw of Array.isArray(m.words) ? m.words.slice(0, r.cfg.words) : []) {
      const w = tidy(r.kind, raw);
      if (w && WRITE[r.kind].pair && same(...split(w).opts)) return 'As duas opções estão iguais.';
      if (w && WRITE[r.kind] && memo.heard(r, w)) return `“${w}” já saiu nesta mesa. Escreva outra coisa.`;
      if (w && !out.some((o) => same(o, w))) out.push(w);
    }
    if (out.length < r.cfg.words) return r.cfg.words === 1 ? 'Falta escrever.' : `Faltam itens: são ${r.cfg.words} diferentes.`;
    p.words = out; clock(r, p);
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
    if (!['talk', 'ask', 'play'].includes(r.phase) || m.at !== x.turn) return;
    const boss = hostId(r) === p.id;
    if (r.phase === 'ask') { // quem tem a nota avisa que respondeu (ou libera o chute após 2 perguntas)
      if (p.id !== x.giver && !boss) return;
      if (m.go === 'rate' && x.turn >= 2) { r.phase = 'rate'; return; }
      x.turn++;
      if (x.turn >= r.cfg.asks) r.phase = 'rate'; else x.cat = '';
      return;
    }
    if (r.phase === 'play') {
      if (x.order[x.turn % x.order.length] !== p.id && !boss && !x.ids.includes(p.id)) return;
      return passTurn(r);
    }
    if (x.order[x.turn % x.order.length] !== p.id && !boss) return;
    if (m.text) { const e = postClue(r, p.id, x.order[x.turn % x.order.length], Math.floor(x.turn / x.order.length), m.text); if (e) return e; }
    x.turn++;
    if (x.turn % x.order.length === 0) lapEnd(r);
  },
  sim(r, p, m) { // Quem Sou Eu: "Sim, continua!" (pelo menos mais 20 s, até 5 perguntas seguidas)
    const x = r.r;
    if (r.phase !== 'play' || r.kind !== 'quemsou' || m.at !== x.turn || !x.ids.includes(p.id)) return;
    const cur = x.order[x.turn % x.order.length];
    if (cur === p.id) return;
    x.streak = (x.streak || 0) + 1;
    if (x.streak >= 5) passTurn(r);
    else { x.turnEnd = Math.max(x.turnEnd, Date.now() + 20000); armTurn(r); x.hot = { k: 'sim', by: p.id, n: (x.hot?.n || 0) + 1 }; }
  },
  pededica(r, p) { // Quem Sou Eu: adianta a próxima dica
    const x = r.r;
    if (r.phase !== 'play' || r.kind !== 'quemsou' || !x.ids.includes(p.id) || x.found.includes(p.id)) return;
    if (Math.floor(x.turn / x.order.length) < 1) return;
    (x.boost ||= {})[p.id] = Math.min(3, (x.boost[p.id] || 0) + 1);
  },
  temp(r, p, m) { // Quem já acertou envia "Esquenta!" / "Congela!" ao vivo
    const x = r.r;
    if (r.phase !== 'play' || r.kind !== 'quemsou' || !x.found.includes(p.id) || !['quente', 'frio'].includes(m.k)) return;
    x.hot = { k: m.k, by: p.id, n: (x.hot?.n || 0) + 1 };
  },
  clue(r, p, m) { // quem não escreveu na hora ainda pode postar o que falou na última volta
    const who = m.id && hostId(r) === p.id ? m.id : p.id;
    if (r.kind === 'impostor' && ['talk', 'more'].includes(r.phase) && r.r.ids.includes(who)) return postClue(r, p.id, who, spoke(r.r, who), m.text);
  },
  more(r, p, m) {
    const x = r.r;
    if (r.phase !== 'more' || !x.ids.includes(p.id) || x.more[p.id] || !['a', 'b'].includes(m.v)) return;
    x.more[p.id] = m.v; auto(r);
  },
  cat(r, p) {
    const x = r.r;
    if (r.phase === 'ask' && (x.order[x.turn % x.order.length] === p.id)) newCat(r);
  },
  rate(r, p, m) {
    const x = r.r, v = clamp(m.v, 1, 10, 0);
    if (r.phase !== 'rate' || !x.order.includes(p.id) || x.rates[p.id] || !v) return;
    x.rates[p.id] = v; clock(r, p); auto(r);
  },
  found(r, p, m) { // quem confirma o acerto é o resto da mesa
    const x = r.r;
    if (r.phase !== 'play' || m.at !== x.turn) return;
    const cur = x.order[x.turn % x.order.length];
    if (cur === p.id || !x.ids.includes(p.id)) return;
    x.found.push(cur);
    const q = get(r, cur);
    if (q) q.score += Math.max(1, 4 - x.found.length);
    if (unfound(x).length <= 1) toFinal(r); else passTurn(r);
  },
  fala(r, p, m) { // o mais votado se explica: confessa (+1 ponto de coragem!) ou nega
    const x = r.r;
    if (r.kind !== 'provavel' || r.phase !== 'tally' || !x.top?.includes(p.id) || x.fala?.[p.id] || !['c', 'n'].includes(m.v)) return;
    (x.fala ||= {})[p.id] = m.v;
    if (m.v === 'c') { p.score += 1; x.delta[p.id] = (x.delta[p.id] || 0) + 1; }
  },
  likely(r, p, m) {
    const x = r.r;
    if (r.phase !== 'likely' || !x.ids.includes(p.id) || !x.ids.includes(m.target) || x.votes[p.id]) return;
    x.votes[p.id] = m.target; clock(r, p); auto(r);
  },
  bet(r, p, m) { // Eu Nunca: quantos da mesa já fizeram
    const x = r.r, v = clamp(m.v, 0, x?.ids.length || 0, -1);
    if (r.phase !== 'choose' || r.kind !== 'nunca' || !x.votes[p.id] || !x.ids.includes(p.id) || Number.isInteger(x.bets?.[p.id]) || v < 0) return;
    (x.bets ||= {})[p.id] = v; auto(r);
  },
  ...novos.acts,
  voto(r, p, m) { // no próximo jogo: qualquer um vota, e votar de novo troca
    if (r.phase === 'final' && r.prox?.ops.includes(m.kind)) r.prox.votos[p.id] = m.kind;
  },
  choose(r, p, m) {
    const x = r.r;
    if (r.phase !== 'choose' || !x.ids.includes(p.id) || x.votes[p.id] || !['a', 'b'].includes(m.v)) return;
    x.votes[p.id] = m.v;
    if (r.kind === 'nunca' && m.bet !== undefined) { const v = clamp(m.bet, 0, x.ids.length, -1); if (v >= 0) (x.bets ||= {})[p.id] = v; }
    if (r.kind === 'isso' && m.conf && p.score > 0 && x.target && x.target !== p.id) (x.conf ||= {})[p.id] = true;
    clock(r, p); auto(r);
  },
  reage(r, p, m) { // reação rápida na tela de resultado do Eu Nunca e Isso ou Aquilo
    const x = r.r;
    if (r.phase !== 'chosen' || !x.ids.includes(p.id) || !['a', 'b'].includes(m.v)) return;
    (x.reac ||= {})[p.id] = m.v;
  },
  vote(r, p, m) {
    const x = r.r;
    const l = [...new Set(picks(m.targets || m.target))], need = x.imps?.length;
    if (r.phase !== 'vote' || !x.ids.includes(p.id) || x.votes[p.id] || l.some((t) => !x.ids.includes(t) || t === p.id)) return;
    if (l.length !== need) return need > 1 ? `Escolha ${need} pessoas.` : undefined;
    x.votes[p.id] = need > 1 ? l : l[0]; clock(r, p); auto(r);
  },
  night(r, p, m) { if (r.kind === 'cidade') return city.act(r, p, m); },
  ghost(r, p, m) { if (r.kind === 'cidade') return city.ghostAct(r, p, m); },
  shoot(r, p, m) { if (r.kind === 'cidade') return city.shoot(r, p, m); },
  ready(r, p) { if (r.kind === 'cidade' && r.r) return city.ready(r, p); },
  verdict(r, p, m) { if (r.kind === 'cidade') return city.judge(r, p, m); },
  accuse(r, p, m) { if (r.kind === 'cidade') return city.accuse(r, p, m); },
  guess(r, p, m) {
    const x = r.r;
    if (r.phase !== 'guess' || !x.caught.includes(p.id) || x.guesses[p.id]) return;
    const text = clean(m.text, 28);
    if (!text) return 'Escreva um chute.';
    x.guesses[p.id] = { text, ok: same(text, x.word) ? true : null }; clock(r, p);
    guessDone(r);
  },
  judge(r, p, m) {
    if (r.phase !== 'guess' || !r.r.ids.includes(p.id) || r.r.imps.includes(p.id)) return; // quem sabe a palavra é que julga
    const g = r.r.caught.includes(m.id) && r.r.guesses[m.id];
    if (!g || g.ok !== null) return;
    g.ok = !!m.ok; guessDone(r);
  },
  adota(r, p, m) { // alguém sem celular passa a jogar neste aparelho
    if (r.phase !== 'lobby') return 'Dá para pôr gente na volta para a sala.';
    const name = clean(m.name, 14);
    if (!name) return 'Escreva o nome da pessoa.';
    if (r.players.some((q) => same(q.name, name))) return `Já tem ${name} na sala. Use um apelido.`;
    if (r.players.length >= MAX_PLAYERS) return 'A sala está cheia (20 pessoas).';
    if (!r.players.some((q) => q.dono)) Object.assign(r.cfg, { write: false, temposOwn: false, chaveOwn: false, ordemModo: 'juntos' }); // escrever os temas um por um no mesmo celular demora: fica para quem quiser ligar
    const q = newPlayer(r, name, m.g); q.dono = p.id; q.back = Date.now();
  },
  espiou(r, p) { // num celular dividido: decorou a nota ou as palavras e devolveu o aparelho
    const x = r.r;
    if (!(r.phase === 'ask' ? x.giver === p.id : r.phase === 'esp_live' && x.spec === p.id) || x.viu) return;
    x.viu = true;
    if (x.pausa && r.phase === 'esp_live') x.pausa.resta = Math.max(1000, x.pausa.resta - 10000); // os 10 s de decorar já foram
  },
  solta(r, p, m) { if (get(r, m.id)?.dono === p.id) removePlayer(r, m.id); },
  look(r, p, m) {
    if (typeof m.nohat === 'boolean') p.nohat = m.nohat; // sem o chapéu de festa
    else if (typeof m.lk === 'string') p.lk = lookId(m.lk); else if (typeof m.skin === 'string') p.skin = skinId(m.skin); else if (m.g === 'm' || m.g === 'f') p.g = m.g; else p.av = freeLook(r, p.av + 1 + rnd(LOOKS - 1));
  },
  dry(r, p, m) { // "não vou beber": vale na hora, até para a prenda que já saiu
    p.dry = m.v === true;
    const x = r.r?.prenda;
    if (p.dry && x && x.id === p.id && x.drink && !x.done) Object.assign(x, dare(r, p.id, x.raw), { k: id(4) });
  },
  prendaSwap(r, p, m) {
    const x = myPrenda(r, p, m);
    if (x && !x.swapped) Object.assign(x, dare(r, x.id, x.raw), { swapped: true });
  },
  prendaDone(r, p, m) { const x = myPrenda(r, p, m); if (x && !x.done) { x.done = true; count(r, x.id, 'prendas'); } },
  pular(r, p) { return canSkip(r, p) ? skip(r, p) : 'Só quem comanda a sala ou o co-anfitrião pode pular.'; },
  leave(r, p) { const ws = socks.get(p.id); removePlayer(r, p.id); send(ws, { t: 'gone', left: true }); },
};

const adminBots = require('./admin_bots')({ pick, rnd, id, get, online, acts, hostActs: null, push, socks, newPlayer, removePlayer, golpe, jogos });
Object.assign(acts, adminBots.acts);

// o toque em seguir traz o que a tela mostrava (fase, rodada, vez). Página antiga não manda nada, e vale como antes
const ONDE = ['phase', 'game', 'round', 'turn', 'turno', 'vez', 'volta', 'passo', 'n', 'k'];
function mudou(r, p, em) {
  if (!em || typeof em !== 'object') return false;
  const v = view(r, p);
  return ONDE.some((k) => em[k] != null && em[k] !== v[k]);
}

const hostActs = {
  ...times.hostActs,
  co(r, p, m) { const q = m.id !== p.id && get(r, m.id); r.co = q && r.co !== q.id ? q.id : null; }, // de novo na mesma pessoa: tira
  prendas(r, p, m) { return editPrendas(r, m); },
  rewind(r, p, m) {
    if (m.go === 'open') {
      if (!r.night?.partidas) return 'Terminem uma partida primeiro.';
      if (!r.rew) {
        const people = r.players.map((q) => ({ id: q.id, key: nameKey(q), s: r.stats?.[nameKey(q)] || {} }));
        const out = retrospectiva(people, { ...r.night, min: Math.round((Date.now() - r.born) / 60000) }, r.duels || {}, r.rewMem);
        r.rew = { cards: out.cards, i: 0, auto: true, at: Date.now() }; r.rewMem = out.mem;
      }
    } else if (!r.rew) return;
    else if (m.go === 'close') r.rew = null;
    else if (m.go === 'pause') { r.rew.auto = !r.rew.auto; r.rew.at = Date.now(); }
    else rewGo(r, m.go);
  },
  cafe(r, p, m) { const q = get(r, m.id); if (q && r.phase === 'lobby') q.cafe = !q.cafe; }, // só assiste ao Cidade Dorme
  cfg(r, p, m) { if (r.phase === 'lobby') setCfg(r, m.cfg); },
  silencio(r, p, m) { r.cfg.silencio = m.v === true; }, // vale a qualquer hora, para todos os celulares e a TV
  kind(r, p, m) { if (r.phase === 'lobby' && Object.prototype.hasOwnProperty.call(START, m.kind)) r.kind = m.kind; },
  sorteia(r) { // só escolhe: quem comanda ainda toca em jogar
    if (r.phase !== 'lobby') return;
    const l = cabem(r), outros = l.filter((k) => k !== r.kind);
    if (!l.length) return 'Precisa de mais gente para sortear.';
    if (outros.length) r.kind = pick(outros);
    r.sorteio = { id: id(4), kind: r.kind };
  },
  seats(r, p, m) { // nova ordem da mesa, em sentido horário
    if (!Array.isArray(m.ids)) return;
    const list = [...new Set(m.ids)].map((i) => get(r, i)).filter(Boolean);
    r.players = [...list, ...r.players.filter((q) => !list.includes(q))];
    if (r.phase !== 'lobby') reseat(r);
  },
  poe(r, p, m) { // põe na rodada em curso quem chegou depois que ela começou
    const q = get(r, m.id), modo = entraModo(r);
    if (!q || !modo || modo !== m.modo || r.r.ids.includes(q.id)) return 'Agora não dá mais. Essa pessoa entra na próxima.';
    if (modo === 'vivo') { r.kind === 'golpe' ? golpe.entra(r, q.id) : jogos.has(r.kind) ? jogos.entra(r, q.id) : entraQuem(r, q); r.notice = null; return; }
    const e = startRound(r, true, q.id); if (e) return e;
    r.notice = { id: id(4), text: `${q.name} entrou, e a rodada recomeçou.` };
  },
  start(r, p, m) {
    if (r.phase !== 'lobby' && r.phase !== 'tutorial') return;
    const e0 = poucos(r);
    if (e0) return e0;
    if (m.tut === true) return r.phase === 'lobby' ? tutStep(r, 0) : undefined;
    const e = begin(r);
    if (!e) learn(r);
    return e;
  },
  tut(r, p, m) { if (r.phase === 'tutorial' && m.at === r.tut.i) tutStep(r, m.to); }, // "at" evita pular duas cenas
  force(r, p, m) { // seguir sem esperar quem falta
    if (mudou(r, p, m.em)) return;
    const x = r.r;
    if (r.kind === 'cidade' && (r.phase === 'reveal' || city.PHASES.includes(r.phase))) return r.phase === 'ended' ? undefined : city.force(r);
    if (novos.has(r.kind) && x && r.phase !== 'final') return novos.force(r);
    switch (r.phase) {
      case 'writing': return startGame(r);
      case 'reveal': return toTalk(r);
      case 'talk': return toVote(r);
      case 'more': return closeMore(r);
      case 'vote': return closeVote(r);
      case 'guess':
        for (const i of x.caught) { const g = x.guesses[i]; if (!g) x.guesses[i] = { text: '', ok: false }; else if (g.ok === null) g.ok = false; }
        return finish(r);
      case 'ask': r.phase = 'rate'; return;
      case 'rate': return closeRate(r);
      case 'play': return toFinal(r);
      case 'likely': return closeLikely(r);
      case 'choose': return closeChoose(r);
    }
  },
  next(r) {
    if (r.r && novos.has(r.kind) && novos.next(r)) return;
    if (!RESULTS.includes(r.phase)) return;
    if (r.kind !== 'cidade' && r.round >= totalRounds(r)) return toFinal(r);
    return startRound(r);
  },
  finish(r) { if (RESULTS.includes(r.phase)) { if (novos.has(r.kind)) novos.settle(r); toFinal(r); } },
  again(r) { if (r.phase === 'final') { const e = poucos(r) || begin(r); if (e) return e; r.game++; } },
  lobby(r, p, m) { // troca de jogo sem ninguém sair da sala
    if (r.phase !== 'lobby') toLobby(r);
    if (Object.prototype.hasOwnProperty.call(START, m.kind)) r.kind = m.kind;
  },
  prox(r) { // fecha a votação: leva ao lobby com o vencedor escolhido, para dar tempo de ajustar
    if (r.phase !== 'final' || !r.prox) return;
    const n = {};
    for (const k of Object.values(votos(r))) n[k] = (n[k] || 0) + 1;
    const topo = Math.max(0, ...Object.values(n));
    if (!topo) return 'Ninguém votou ainda.';
    const kind = pick(Object.keys(n).filter((k) => n[k] === topo));
    toLobby(r); r.kind = kind;
    r.notice = { id: id(4), kind }; // o nome do jogo quem sabe é o celular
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
    if (ws.tv) tiraTv(ws);
    ws.player = ws.room = null;
    const err = entry[m.t](ws, m);
    if (err) send(ws, { t: 'error', text: err });
    return;
  }
  if (ws.tv) return; // a TV só olha
  const { room: r, player: p } = ws;
  if (!r || !p) return ws.wait ? undefined : send(ws, { t: 'gone' });
  if (m.t === 'toss') { // jogar coisas nos outros: diversão para quem espera; o desenho de cada uma fica em public/throws.js
    const now = Date.now();
    if (now - (ws.toss || 0) < 350 || m.target === p.id || !get(r, m.target)) return;
    ws.toss = now;
    const what = skinId(m.k) || 'neve', a = nameKey(p), b = nameKey(get(r, m.target)), duel = (r.duels ||= {});
    count(r, p.id, 'jogou'); count(r, m.target, 'recebeu'); count(r, p.id, 'obj:' + what); total(r, 'obj:' + what); total(r, 'arremessos');
    if (duel[a + '>' + b] || Object.keys(duel).length < 400) duel[a + '>' + b] = (duel[a + '>' + b] || 0) + 1;
    save();
    const hit = { t: 'toss', from: p.name, to: m.target, k: what };
    for (const q of r.players) if (q !== p) send(socks.get(q.id), hit); // a mesa toda vê a pancada
    paraTvs(r.code, hit);
    return;
  }
  if (m.t === 'emote') { // o que a pessoa está achando; nada fica guardado. O desenho de cada um fica em public/emotes.js
    const now = Date.now(), k = skinId(m.k), to = m.to !== p.id && get(r, m.to)?.id; // to: de quem a fala é
    if (!k || now - (ws.emote || 0) < 1700) return;
    ws.emote = now;
    const dorme = r.kind === 'cidade' && city.PHASES.includes(r.phase) && r.phase !== 'ended', out = (q) => !r.r.alive.includes(q.id);
    if (dorme && r.phase === 'night' && !out(p)) return; // de noite nenhum vivo pode dar pista
    const fala = { t: 'emote', from: p.id, k, to };
    for (const q of r.players) if (q !== p && !(dorme && out(p) && !out(q))) send(socks.get(q.id), fala); // quem morreu só fala com quem morreu
    // na TV todo mundo vê: com o Cidade Dorme em andamento, nem o que um morto diz pode aparecer
    if (!(r.kind === 'cidade' && andando(r) && !['tutorial', 'ended'].includes(r.phase))) paraTvs(r.code, fala);
    return;
  }
  // joguinhos de espera: não passam por push() nem save()
  if (m.t === 'esp') return espera.freio(ws, m) ? espera.trata(r, p, m, mandaEsp) : undefined;
  const dela = (divide(r, p) && get(r, ws.eu)) || p; // num celular dividido, quem está com ele
  if (m.t === 'sketch') return m.como === undefined || m.como === ws.eu ? novos.sketch(r, dela, m) : undefined; // rascunho do desenho: só guarda, caso a mesa siga sem esperar
  if (m.t === 'pics') return send(ws, { t: 'pics', pics: novos.pics(r, m.ids) }); // cada desenho viaja uma vez por celular
  if (m.t === 'audios') return send(ws, { t: 'audios', audios: jogos.audios(r, dela, m.ids) }); // os sons da Dublagem: quem está na sala pede, e cada um viaja uma vez
  if (m.t === 'lib') return r.phase === 'writing' && LIB_KINDS.includes(r.kind) ? send(ws, { t: 'lib', key: r.game + r.kind, packs: shelf(r, p) }) : undefined;
  let err;
  if (own(acts, m.t)) {
    let eu = p;
    if (divide(r, p) && !DO_DONO.includes(m.t) && !['lobby', 'final', 'tutorial'].includes(r.phase)) {
      const q = daVez(r, p), l = passa.gente(r, p);
      if (m.t === 'peguei') { if (q?.p.id === m.id) ws.mao = m.id; } else if (q && !naMao(q, ws)) return; // ainda na cortina
      // um toque atrasado de quem acabou de passar não vale como jogada de quem pegou
      else if (m.como !== undefined && m.como !== ws.eu) return;
      eu = q ? q.testa || q.p : passa.mesa(r, l, p);
      if (r.phase === 'ask' && m.t === 'turn') eu = l.find((o) => o.id === r.r.giver) || p; // quem respondeu foi quem tem a nota
      if (m.t === 'falta') eu = l.find((o) => o.tm !== r.r.t) || eu; // o outro time ouviu, no mesmo celular
      if (m.t === 'ver_segue') eu = l.find((o) => o.id === r.r?.autor) || eu;
      if (passa.junta(m.t, q)) { const x = r.r, ph = r.phase, n = x.turn; for (const o of l) if ((m.t !== 'cod_chute' || o.tm === q.p.tm) && r.r === x && r.phase === ph && x.turn === n && o.id !== (m.t === 'queimou' && x.who)) err = acts[m.t](r, o, m) || err; eu = null; }
    }
    if (eu) err = acts[m.t](r, eu, m);
    fechaFila(r);
  }
  else if (own(hostActs, m.t)) err = hostId(r) === p.id ? hostActs[m.t](r, p, m) : 'Só quem comanda a sala pode fazer isso.';
  else return;
  r.fresh = false;
  if (err === jogos.QUIETO) return save();
  if (err) send(ws, { t: 'error', text: err });
  if (rooms.get(r.code) === r) push(r); else save();
}

/* ---------- http ---------- */
const nm = (...p) => path.join(__dirname, 'node_modules', ...p);
const pub = (f) => path.join(__dirname, 'public', f);
// o convite do WhatsApp precisa do endereço completo, que pode mudar com o servidor de pé (setUrl)
const HTML = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const comSite = (texto) => texto.replaceAll('{{SITE}}', () => publicUrl.replace(/\/+$/, '').replace(/[&<>"]/g, (c) => HTML[c]));
const telas = fs.existsSync(pub('jogos')) ? fs.readdirSync(pub('jogos')).filter((n) => n.endsWith('.js')) : []; // uma tela por jogo de jogos/
// o nome e o mínimo de cada jogo novo vão na página; o arquivo de cada um chega depois (public/telas.js)
const TELAS = JSON.stringify(Object.fromEntries(jogos.KINDS.map((k) => [k, [jogos.NOMES[k], jogos.MIN[k]]]))).replace(/</g, '\\u003c');
const FILES = {
  ...Object.fromEntries(['/', '/tv'].map((k) => [k, [pub('index.html'), 'text/html; charset=utf-8', (texto) => comSite(texto).replace('{{TELAS}}', () => TELAS).replace('{{VER}}', () => VER)]])),
  '/style.css': [pub('style.css'), 'text/css; charset=utf-8'],
  '/skins.js': [pub('skins.js'), 'text/javascript; charset=utf-8'],
  '/rewind.js': [pub('rewind.js'), 'text/javascript; charset=utf-8'],
  '/tutorial.js': [pub('tutorial.js'), 'text/javascript; charset=utf-8'],
  '/cidade.js': [pub('cidade.js'), 'text/javascript; charset=utf-8'],
  '/mortes.js': [pub('mortes.js'), 'text/javascript; charset=utf-8'],
  '/throws.js': [pub('throws.js'), 'text/javascript; charset=utf-8'],
  '/emotes.js': [pub('emotes.js'), 'text/javascript; charset=utf-8'],
  '/ceu.js': [pub('ceu.js'), 'text/javascript; charset=utf-8'],
  '/novos.js': [pub('novos.js'), 'text/javascript; charset=utf-8'],
  '/times.js': [pub('times.js'), 'text/javascript; charset=utf-8'],
  '/zoeira.js': [pub('zoeira.js'), 'text/javascript; charset=utf-8'],
  '/desenhos.js': [pub('desenhos.js'), 'text/javascript; charset=utf-8'],
  '/festa.js': [pub('festa.js'), 'text/javascript; charset=utf-8'],
  '/tabuleiro.js': [pub('tabuleiro.js'), 'text/javascript; charset=utf-8'],
  '/elenco.js': [pub('elenco.js'), 'text/javascript; charset=utf-8'],
  '/casarao.js': [pub('casarao.js'), 'text/javascript; charset=utf-8'],
  '/golpe-arte.js': [pub('golpe-arte.js'), 'text/javascript; charset=utf-8'],
  '/golpe.js': [pub('golpe.js'), 'text/javascript; charset=utf-8'],
  '/golpe.css': [pub('golpe.css'), 'text/css; charset=utf-8'],
  '/deco.woff2': [nm('@fontsource/limelight/files/limelight-latin-400-normal.woff2'), 'font/woff2'],
  '/contatinho.js': [pub('contatinho.js'), 'text/javascript; charset=utf-8'],
  '/turma.js': [pub('turma.js'), 'text/javascript; charset=utf-8'],
  '/telas.js': [pub('telas.js'), 'text/javascript; charset=utf-8'],
  '/jogos.css': [pub('jogos.css'), 'text/css; charset=utf-8', null, 11],
  ...Object.fromEntries(telas.map((n) => ['/jogos/' + n, [pub('jogos/' + n), 'text/javascript; charset=utf-8', null, 11]])),
  '/sons.js': [pub('sons.js'), 'text/javascript; charset=utf-8'],
  '/espera.js': [pub('espera.js'), 'text/javascript; charset=utf-8'],
  '/espera.css': [pub('espera.css'), 'text/css; charset=utf-8'],
  '/tv.js': [pub('tv.js'), 'text/javascript; charset=utf-8'],
  '/tv.css': [pub('tv.css'), 'text/css; charset=utf-8'],
  '/app.js': [pub('app.js'), 'text/javascript; charset=utf-8'],
  '/estrada': [pub('estrada.html'), 'text/html; charset=utf-8'],
  '/estrada.js': [pub('estrada.js'), 'text/javascript; charset=utf-8'],
  '/estrada-listas.js': [pub('estrada-listas.js'), 'text/javascript; charset=utf-8'],
  '/estrada.css': [pub('estrada.css'), 'text/css; charset=utf-8'],
  '/icon.svg': [pub('icon.svg'), 'image/svg+xml'],
  '/manifest.webmanifest': [pub('manifest.webmanifest'), 'application/manifest+json; charset=utf-8'],
  '/icone-180.png': [pub('icone-180.png'), 'image/png'],
  '/icone-192.png': [pub('icone-192.png'), 'image/png'],
  '/icone-512.png': [pub('icone-512.png'), 'image/png'],
  '/convite.png': [pub('convite.png'), 'image/png'],
  '/display.woff2': [nm('@fontsource', 'bagel-fat-one', 'files', 'bagel-fat-one-latin-400-normal.woff2'), 'font/woff2'],
  '/text.woff2': [nm('@fontsource-variable', 'figtree', 'files', 'figtree-latin-wght-normal.woff2'), 'font/woff2'],
};
// muda quando sai uma versão nova: o celular com a página antiga recarrega sozinho
const VER = crypto.createHash('sha1').update(Object.keys(FILES).filter((k) => /js$|css$/.test(k) && !k.startsWith('/estrada')).map((k) => fs.readFileSync(FILES[k][0])).join()).digest('hex').slice(0, 8);

// Modo Estrada: abre sem internet. O celular guarda estes arquivos juntos; mudou um, muda a versão e ele troca todos de uma vez
const ROAD = ['/estrada', '/estrada.js', '/estrada-listas.js', '/estrada.css', '/display.woff2', '/text.woff2', '/icon.svg'];
const SW = `const V = '${crypto.createHash('sha1').update(ROAD.map((k) => fs.readFileSync(FILES[k][0])).join()).digest('hex').slice(0, 8)}', L = ${JSON.stringify(ROAD)};\n` + fs.readFileSync(pub('sw.js'), 'utf8');
// a primeira visita depois do sono já acha a página e o que ela cita compactados; por último, as telas que ela traz depois
const PRIMEIROS = ['/', ...[...fs.readFileSync(pub('index.html'), 'utf8').matchAll(/(?:src|href)="(\/[^"]+\.(?:js|css))"/g)].map((m) => m[1]), '/jogos.css', ...telas.map((n) => '/jogos/' + n)];
function body(req, max) {
  return new Promise((ok, no) => { let n = 0; const l = []; req.on('data', (d) => { n += d.length; if (n > max) { no(new Error('grande')); req.destroy(); } else l.push(d); }); req.on('end', () => ok(Buffer.concat(l).toString())); req.on('error', no); });
}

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
    if (u.pathname === '/sw.js') { res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-cache' }); return res.end(SW); }
    if (u.pathname === '/api/estrada' && req.method === 'POST') {
      const o = estrada.troca(JSON.parse(await body(req, 262144)));
      res.writeHead(o ? 200 : 400, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); return res.end(JSON.stringify(o));
    }
    if (u.pathname !== '/tv' && /^\/tv\/?$/i.test(u.pathname)) { res.writeHead(302, { Location: `/tv${u.search}` }); return res.end(); }
    const f = FILES[u.pathname];
    if (!f) { res.writeHead(404); return res.end('Não encontrado'); }
    await serve(req, res, f);
  } catch { res.writeHead(400); res.end(); }
});

const wss = new WebSocketServer({ server, maxPayload: 262144 });
// o ws repassa o 'error' do http; sem ouvinte, porta ocupada derruba o processo antes de 'ready' rejeitar
wss.on('error', (e) => { if (server.listening) console.error(e.message); });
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
  ws.on('close', () => { detach(ws); tiraTv(ws); });
  ws.on('error', () => {});
});
setInterval(() => {
  for (const ws of wss.clients) { if (!ws.alive) { ws.terminate(); continue; } ws.alive = false; ws.ping(); }
  for (const [c, r] of rooms) if (Date.now() - r.touched > ROOM_TTL && !r.players.some(online)) { espera.apaga(c); fechaTvs(c); rooms.delete(c); save(); }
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
const ready = new Promise((ok, no) => { server.once('error', no); server.listen(PORT, () => { PORT = server.address().port; if (!publicUrl) publicUrl = lanUrl(); ok(); aquece(PRIMEIROS.map((k) => FILES[k]).filter(Boolean)); }); });

module.exports = { ready, get PORT() { return PORT; }, lanUrl, jogos: Object.keys(START), cabem: (code) => cabem(rooms.get(code)), setUrl(u) { publicUrl = u; for (const r of rooms.values()) push(r); } };
if (require.main === module) ready.then(() => console.log(`Mesa Cheia em ${publicUrl}`), (e) => { console.error(e.message); process.exit(1); });
