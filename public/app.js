'use strict';
/* Mesa Cheia: o celular de cada pessoa. */

const $ = (q, el = document) => el.querySelector(q);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem('mesa:' + k)); } catch { return null; } },
  set(k, v) { try { v == null ? localStorage.removeItem('mesa:' + k) : localStorage.setItem('mesa:' + k, JSON.stringify(v)); } catch { /* modo privado */ } },
};
const buzz = (p) => { try { navigator.vibrate?.(p); } catch { /* sem vibração */ } };

const IDEAS = ['Panetone', 'Farofa', 'Uva-passa', 'Tio do pavê', 'Amigo secreto', 'Pisca-pisca', 'Rabanada', 'Karaokê', 'Chinelo',
  'Ventilador', 'Piscina', 'Dentista', 'Aeroporto', 'Cachorro', 'Fila do banco', 'Pipoca', 'Violão', 'Elevador', 'Praia', 'Bicicleta',
  'Churrasco', 'Guarda-chuva', 'Novela', 'Feira', 'Casamento', 'Formiga', 'Sorvete', 'Futebol', 'Travesseiro', 'Pastel', 'Lua',
  'Escada', 'Papagaio', 'Micro-ondas', 'Castelo', 'Barbeiro', 'Dinossauro', 'Carnaval', 'Mochila', 'Semáforo', 'Biblioteca', 'Avião'];

const MODES = {
  Rápida: { rounds: 3, words: 2, laps: 1 },
  Clássica: { rounds: 5, words: 3, laps: 2 },
  Longa: { rounds: 10, words: 5, laps: 2 },
};

/* ---------- estado local ---------- */
const url = new URL(location.href);
const S = {
  st: null, // última visão enviada pelo servidor
  sess: store.get('sess'),
  name: store.get('name') || '',
  code: (url.searchParams.get('s') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4),
  invited: false, busy: false, draft: [], hold: false, peeked: '', pick: null, menu: false, arm: null,
  roll: null, suspense: false, how: false, g: store.get('g'), val: 5, order: null, drag: null,
};
S.invited = S.code.length === 4;
// convite para outra sala vale mais que a sala guardada
let resuming = !!S.sess && (!S.invited || S.sess.code === S.code);

/* ---------- conexão ---------- */
let sock, tries = 0, retryT, pongT, lost = false, lostT, parked = false;

function connect() {
  clearTimeout(retryT); clearTimeout(pongT);
  if (sock) { sock.onclose = sock.onmessage = sock.onopen = null; try { sock.close(); } catch { /* já fechou */ } }
  const ws = sock = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host);
  const giveUp = setTimeout(() => { if (ws === sock && ws.readyState === 0) drop(); }, 7000);
  ws.onopen = () => {
    clearTimeout(giveUp);
    tries = 0; setLost(false);
    if (pending) { tell(pending); pending = null; } else if (resuming && S.sess) resume();
  };
  ws.onmessage = (e) => { clearTimeout(pongT); pongT = null; hear(JSON.parse(e.data)); };
  ws.onclose = () => { clearTimeout(giveUp); drop(); };
}
function resume(full) { // com a cópia cifrada, a sala volta mesmo se o servidor tiver reiniciado
  const b = store.get('copy');
  const mine = b && b.code === S.sess.code ? b : null;
  tell({ t: 'resume', code: S.sess.code, token: S.sess.token, rev: mine?.rev, blob: full ? mine?.blob || '-' : undefined });
}
function drop() {
  if (parked) return;
  setLost(true);
  S.busy = !!pending;
  clearTimeout(retryT);
  retryT = setTimeout(connect, Math.min(3000, 300 * 1.6 ** tries++));
}
function setLost(v) {
  lost = v; clearTimeout(lostT);
  if (v) lostT = setTimeout(over, 700); else over();
}
function check(ms = 5000) {
  if (parked) return;
  if (!sock || sock.readyState > 1) return connect();
  if (sock.readyState !== 1 || pongT) return;
  tell({ t: 'ping' });
  pongT = setTimeout(() => { pongT = null; connect(); }, ms);
}
const tell = (o) => { if (sock?.readyState === 1) { sock.send(JSON.stringify(o)); return true; } return false; };
setInterval(() => { if (!document.hidden) check(); }, 8000);
// o plano grátis do Render dorme sem visitas: com alguém na sala, faz uma visita a cada 5 min
setInterval(() => { if (S.st) fetch('/saude').catch(() => {}); }, 300000);
// a tela apagou e voltou: confere a conexão na hora, sem esperar o próximo ciclo
const wake = () => { if (document.hidden) { if (S.hold) { S.hold = false; render(); } return; } tries = 0; check(2500); awake(); };
document.addEventListener('visibilitychange', wake);
addEventListener('pageshow', wake);
addEventListener('pagehide', () => { clearTimeout(retryT); if (sock) { sock.onclose = null; sock.close(); } });
addEventListener('online', wake);

let lock;
async function awake() { // evita que a tela apague no meio da rodada, onde o navegador deixa
  if (!S.st || document.hidden || (lock && !lock.released) || !navigator.wakeLock) return;
  try { lock = await navigator.wakeLock.request('screen'); } catch { /* sem permissão ou bateria fraca */ }
}

function hear(m) {
  if (m.t === 'state') {
    const prev = S.st;
    S.st = m; S.busy = false;
    changed(prev, m);
    render();
  } else if (m.t === 'save') store.set('copy', { code: S.sess?.code, rev: m.rev, blob: m.blob });
  else if (m.t === 'need') { if (S.sess) resume(true); } else if (m.t === 'hello') {
    S.sess = { code: m.code, token: m.token }; resuming = true;
    store.set('sess', S.sess); store.set('name', S.name);
    history.replaceState(null, '', '/?s=' + m.code);
    S.code = m.code;
    awake();
  } else if (m.t === 'gone') {
    const had = S.st || resuming;
    S.sess = null; resuming = false; S.st = null; S.busy = false; S.menu = false; S.roll = null;
    store.set('sess', null); store.set('copy', null);
    if (m.left) { S.code = ''; S.invited = false; history.replaceState(null, '', '/'); }
    if (m.kicked) toast('Você foi tirado da sala. Dá para entrar de novo.');
    else if (had && !m.left) toast('Essa sala não existe mais.');
    render();
  } else if (m.t === 'error') { S.busy = false; toast(m.text); render(); }
  else if (m.t === 'toss') splat(m.from);
  else if (m.t === 'replaced') { parked = true; over(); }
}

// Coisas que acontecem só quando a fase muda ao vivo (quem está voltando vê direto o resultado)
function changed(prev, m) {
  const key = (x) => `${x.game}:${x.phase}:${x.round}:${x.notice?.id || ''}`;
  if (m.notice && prev && m.notice.id !== prev.notice?.id) toast(m.notice.text);
  if (prev && key(prev) === key(m)) return;
  S.hold = false; S.pick = null; S.val = 5; S.arm = null; S.suspense = false; S.drag = S.order = null; stopRoll();
  const kept = !prev && store.get('here'); // recarregou a página: volta também o que ainda não tinha enviado
  if (kept && kept.key === m.code + key(m)) { S.pick = m.players.some((p) => p.id === kept.pick) ? kept.pick : null; S.val = kept.val; S.peeked = kept.peeked; }
  if (m.phase === 'writing') S.draft = m.words || store.get('draft:' + m.code + m.game) || [];
  if (!prev || calm.matches) return;
  if (m.phase === 'reveal' || (m.phase === 'ask' && m.giver === m.me)) buzz(60);
  if (m.phase === 'talk') startRoll(m);
  if (['result', 'rated', 'tally', 'chosen'].includes(m.phase)) {
    if (prev.phase === 'guess') setTimeout(() => confetti(), 500);
    else {
      S.suspense = true;
      buzz([40, 160, 40, 160, 40, 160, 40]);
      setTimeout(() => { if (!S.suspense) return; S.suspense = false; render(); buzz(200); confetti(); }, m.phase === 'rated' ? 1700 : 2400);
    }
  }
  if (m.phase === 'final') setTimeout(() => confetti(180), 900);
}

/* roleta de quem começa: desacelera até parar no nome sorteado */
let rollT;
function startRoll(m) {
  const names = m.order;
  const steps = 17;
  let i = 0;
  S.roll = { id: names[0], n: 0 };
  const tick = () => {
    i++;
    if (i > steps) { S.roll = null; buzz(120); render(); return; }
    S.roll = { id: names[(((i - steps - 1) % names.length) + names.length) % names.length], n: i };
    buzz(8); render();
    rollT = setTimeout(tick, 55 + 340 * (i / steps) ** 3);
  };
  rollT = setTimeout(tick, 420);
}
function stopRoll() { clearTimeout(rollT); S.roll = null; }

/* ---------- desenhos ---------- */
const INK = '#0c2e25';
const HUES = ['#ff5a4d', '#ffc83d', '#ffffff', '#8fd0f0', '#ff9dba', '#4fbf86'];
const SKIN = ['#f8d3b4', '#e0a878', '#b0733f', '#7a4a2b'];
const HAIR = ['#2b1a12', '#8a4b22', '#e9b23f', '#4a4f55'];
const month = new Date();
const festive = (month.getMonth() === 11 && month.getDate() >= 10) || (month.getMonth() === 0 && month.getDate() <= 6); // no fim do ano a mesa usa gorro e neva
// cabelo: [atrás da cabeça, na frente]
const CUTS = {
  f: [
    ['<path d="M17 40c0-20 9-30 23-30s23 10 23 30v24c-8 5-38 5-46 0z"/>', '<path d="M21 37c1-14 8-21 19-21s18 7 19 21c-9-1-16-5-20-12-4 7-10 11-18 12z"/>'],
    ['<circle cx="40" cy="9" r="9"/>', '<path d="M20 38c-1-17 8-25 20-25s21 8 20 25c-4-9-10-13-20-13s-16 4-20 13z"/>'],
    ['<circle cx="21" cy="28" r="12"/><circle cx="59" cy="28" r="12"/><circle cx="40" cy="17" r="14"/><circle cx="18" cy="44" r="10"/><circle cx="62" cy="44" r="10"/>', '<path d="M21 35c3-11 9-16 19-16s16 5 19 16c-6-5-12-7-19-7s-13 2-19 7z"/>'],
    ['<path d="M56 20c16 0 20 14 14 34-9-2-14-10-14-20z"/>', '<path d="M20 38c-1-17 8-25 20-25s21 8 20 25c-3-4-5-8-6-12-9 1-24 1-34 12z"/>'],
  ],
  m: [
    ['', '<path d="M20 37c-2-17 7-25 20-25s22 8 20 25c-2-5-4-8-6-10H26c-2 2-4 5-6 10z"/>'],
    ['', '<path d="M20 37c-2-12 1-20 9-23 12-6 32-2 31 23-3-4-5-7-6-11-10 2-19 1-25-3-2 6-5 10-9 14z"/>'],
    ['', '<path d="M20 36c-6-8 0-16 5-17 1-8 10-10 15-7 6-4 14 0 15 7 6 2 10 9 5 17-3-5-7-8-20-8s-17 3-20 8z"/>'],
    ['', '<path d="M21 42c0 14 7 23 19 23s19-9 19-23c-3 6-7 8-10 8-6-3-12-3-18 0-3 0-7-2-10-8z"/>'],
  ],
};
function orn(p, cls = '') {
  const v = p.av || 0, g = p.g === 'f' ? 'f' : 'm', cut = v % 4, q = Math.floor(v / 4);
  const hair = HAIR[(q + cut) % 4], [back, front] = CUTS[g][cut];
  const hat = festive ? `<path d="M19 27C20 8 34-2 52 2c9 2 14 10 15 20l-8-6c2 4 2 7 2 11z" fill="#d3222a"/><rect x="16" y="22" width="48" height="10" rx="5" fill="#fff"/><circle cx="67" cy="23" r="6" fill="#fff"/>` : '';
  return `<svg class="orn ${cls}" viewBox="0 0 80 88" aria-hidden="true"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><g fill="${hair}">${back}</g><path d="M6 87c0-17 13-25 34-25s34 8 34 25z" fill="${HUES[(v + q) % 6]}"/><path d="M32 54h16v10c-3 5-13 5-16 0z" fill="${SKIN[q % 4]}"/><ellipse cx="40" cy="39" rx="19" ry="21" fill="${SKIN[q % 4]}"/><g fill="${hair}">${front}</g>${hat}<path d="M35 ${cut === 3 && g === 'm' ? 52 : 49}q5 5 10 0" fill="none"/></g><circle cx="33" cy="41" r="2.6" fill="${INK}"/><circle cx="47" cy="41" r="2.6" fill="${INK}"/></svg>`;
}
const BOW = `<g fill="#ffc83d" stroke="${INK}" stroke-width="4" stroke-linejoin="round"><path d="M160 44C130 4 88 2 90 24s40 24 70 20z"/><path d="M160 44c30-40 72-42 70-20s-40 24-70 20z"/><rect x="146" y="28" width="28" height="24" rx="8"/></g>`;
const LID = `<svg viewBox="0 0 320 104" aria-hidden="true">${BOW}<rect x="4" y="50" width="312" height="50" rx="8" fill="#ff5a4d" stroke="${INK}" stroke-width="4"/><path d="M140 50h40v50h-40z" fill="#ffc83d" stroke="${INK}" stroke-width="4"/></svg>`;
const BOX = `<svg viewBox="0 0 320 160" preserveAspectRatio="none" aria-hidden="true"><path d="M16 2h288v144a10 10 0 0 1-10 10H26a10 10 0 0 1-10-10z" fill="#ff9dba" stroke="${INK}" stroke-width="4"/><path d="M140 2h40v154h-40z" fill="#ffc83d" stroke="${INK}" stroke-width="4"/></svg>`;
const CAST = [{ g: 'f', av: 4, n: 0 }, { g: 'm', av: 13, n: 1 }, { g: 'f', av: 26, n: 2 }, { g: 'm', av: 7, n: 3 }];
const HERO = `<div class="hero" aria-hidden="true">${CAST.map((p, i) => `<i style="--i:${i}">${orn(p)}</i>`).join('')}<b></b></div>`;

/* mostrador de 1 a 10 */
const at = (r, deg) => { const a = (deg * Math.PI) / 180; return `${(160 - r * Math.cos(a)).toFixed(1)} ${(164 - r * Math.sin(a)).toFixed(1)}`; };
const WEDGE = ['#ff5a4d', '#ff9dba', '#ffc83d', '#8fd0f0', '#4fbf86'];
const FACE = Array.from({ length: 10 }, (_, i) => `<path d="M160 164L${at(150, i * 18)}A150 150 0 0 1 ${at(150, i * 18 + 18)}z" fill="${WEDGE[Math.floor(i / 2)]}"/>`).join('');
const NUMS = Array.from({ length: 10 }, (_, i) => { const [x, y] = at(126, i * 18 + 9).split(' '); return `<text x="${x}" y="${Number(y) + 8}" text-anchor="middle" font-size="23" fill="${INK}">${i + 1}</text>`; }).join('');
const dial = (v, cls = '', attrs = '') => `<div class="dial ${cls}" data-key="dial" ${attrs}><svg viewBox="0 0 320 188" aria-hidden="true"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round">${FACE}</g>${NUMS}<g class="needle" style="transform:rotate(${(v - 5.5) * 18}deg)"><path d="M151 164L160 66l9 98z" fill="${INK}"/></g><circle cx="160" cy="164" r="19" fill="#fff" stroke="${INK}" stroke-width="4"/></svg></div>`;

/* ---------- jogos ---------- */
const GAMES = {
  impostor: { name: 'Impostor', line: 'Todos sabem a palavra. Menos um.', art: `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><rect x="9" y="28" width="46" height="30" rx="4" fill="#ff9dba"/><path d="M27 28h10v30H27z" fill="#ffc83d"/><path d="M4 12l54-6 1 12-54 6z" fill="#ff5a4d"/></g><circle cx="21" cy="40" r="4" fill="${INK}"/><circle cx="43" cy="40" r="4" fill="${INK}"/></svg>`,
    how: ['Cada um escreve palavras em segredo. Elas são sorteadas a cada rodada.', 'Todos recebem a mesma palavra no presente, menos o impostor.', 'Na sua vez, fale em voz alta uma palavra ligada à sua. O impostor disfarça.', 'No fim, todos votam em quem parece estar fingindo.'], pts: 'Acertar o voto vale 1 ponto, e pegar o impostor dá mais 1 para cada um. O impostor que escapa ganha 3. Se for pego mas acertar a palavra, ganha 2.' },
  nota: { name: 'Nota Secreta', line: 'Um carro nota 3? Descubra a nota pelas respostas.', art: `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M32 48L4 48A28 28 0 0 1 18 24z" fill="#ff5a4d"/><path d="M32 48L18 24a28 28 0 0 1 28 0z" fill="#ffc83d"/><path d="M32 48L46 24a28 28 0 0 1 14 24z" fill="#4fbf86"/><path d="M29 48l14-20-7 23z" fill="${INK}"/><circle cx="32" cy="48" r="6" fill="#fff"/></g></svg>`,
    how: ['Uma pessoa recebe uma nota de 1 a 10 e guarda segredo.', 'Os outros perguntam por categorias: um carro com essa nota, um filme, um famoso.', 'Ela responde com algo que, na opinião dela, vale aquela nota.', 'Depois cada um aponta no mostrador a nota que acha que é.'], pts: 'Na mosca vale 3 pontos, errar por um vale 2 e por dois vale 1. Quem deu as pistas ganha 1 por pessoa que chegou perto, até 3.' },
  quemsou: { name: 'Quem Sou Eu?', line: 'A mesa toda sabe quem você é. Você, não.', art: `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><circle cx="32" cy="38" r="21" fill="#e0a878"/><rect x="13" y="5" width="38" height="24" rx="5" fill="#fff"/><path d="M27 49q5 4 10 0" fill="none"/></g><text x="32" y="25" text-anchor="middle" font-size="22" fill="${INK}">?</text><circle cx="24" cy="40" r="3" fill="${INK}"/><circle cx="40" cy="40" r="3" fill="${INK}"/></svg>`,
    how: ['Cada um escreve um personagem para quem vem depois na mesa.', 'Você vê o personagem de todo mundo, menos o seu.', 'Na sua vez, faça uma pergunta de sim ou não. Pode arriscar quem é.', 'Quando alguém acertar, outra pessoa toca em “acertou”.'], pts: 'O primeiro a descobrir ganha 3 pontos, o segundo 2, e os outros 1.' },
  provavel: { name: 'Mais Provável', line: 'Quem daqui faria isso? A mesa decide.', art: `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><rect x="4" y="34" width="17" height="24" rx="3" fill="#8fd0f0"/><rect x="23" y="12" width="18" height="46" rx="3" fill="#ffc83d"/><rect x="43" y="24" width="17" height="34" rx="3" fill="#ff9dba"/></g><circle cx="28.500" cy="24" r="2.500" fill="${INK}"/><circle cx="36" cy="24" r="2.500" fill="${INK}"/></svg>`,
    how: ['Aparece uma situação, como dormir no meio do filme.', 'Todos votam em segredo em quem da mesa mais combina. Vale votar em si.', 'O resultado aparece de uma vez, e a pessoa pode se defender.'], pts: 'Quem votou com a maioria ganha 1 ponto.' },
  nunca: { name: 'Eu Nunca', line: 'Já fez ou nunca fez? A mesa descobre.', art: `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M12 12h34l-4 46H16z" fill="#8fd0f0"/><path d="M14 30h30l-2.500 28H16z" fill="#ff5a4d"/><path d="M36 26L50 4" fill="none" stroke-width="5" stroke-linecap="round"/></g></svg>`,
    how: ['Aparece uma confissão, como “eu nunca dormi no cinema”.', 'Cada um responde em segredo se já fez ou nunca fez.', 'O resultado aparece de uma vez. Quem já fez conta a história.'], pts: 'Cada “eu já” vale 1 ponto. No fim, vence quem mais viveu.' },
  isso: { name: 'Isso ou Aquilo', line: 'Duas opções, uma escolha, muita discussão.', art: `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M5 10h30L25 54H5z" fill="#ffc83d"/><path d="M41 10h18v44H31z" fill="#8fd0f0"/></g></svg>`,
    how: ['Aparecem duas opções. Escolha uma em segredo.', 'O resultado mostra a mesa dividida. Defenda o seu lado.'], pts: 'Quem ficou com a maioria ganha 1 ponto. Empate não pontua.' },
};

/* ---------- peças de tela ---------- */
// tamanho da fonte para uma palavra (ou nome) caber na largura dada, em px
const fit = (s, w, max) => Math.round(Math.max(22, Math.min(max, w / (Math.max(...String(s).split(/\s+/).map((x) => [...x].length)) * 0.62))));
const P = (i) => S.st.players.find((p) => p.id === i) || { id: i, name: 'Quem saiu', av: 2, g: 'm', score: 0 };
const isHost = () => S.st.host === S.st.me;
const you = (i) => i === S.st.me ? 'Você' : esc(P(i).name);
const btn = (a, label, extra = '') => `<button class="btn" data-a="${a}" ${extra}>${label}</button>`;
const wait = (n, one, many) => n === 1 ? one : many.replace('#', n);

function force(label) { // dois toques, para ninguém pular a fase sem querer
  if (!isHost()) return '';
  return `<button class="link" data-key="force" data-a="force">${S.arm === 'force' ? 'Toque de novo para confirmar' : label}</button>`;
}
function crowd(list, mark = true) {
  return `<ul class="crowd">${list.map((p, i) => `<li data-key="c${p.id}" style="--i:${i}"><button data-a="toss" data-id="${p.id}" class="${mark && !p.done ? 'todo' : ''} ${p.on ? '' : 'off'}" aria-label="${p.id === S.st.me ? 'Você' : 'Jogar bolinha em ' + esc(p.name)}">${orn(p, mark && p.done ? 'hop' : '')}<span>${you(p.id)}</span><small>${!p.on ? 'tela apagada' : mark ? (p.done ? 'pronto' : 'falta') : ''}</small></button></li>`).join('')}</ul>`;
}
const ballot = (list) => `<ul class="crowd vote ${S.pick ? 'has' : ''}">${list.map((p, i) => `<li data-key="v${p.id}" style="--i:${i}"><button data-a="pick" data-id="${p.id}" aria-pressed="${S.pick === p.id}">${orn(p)}<span>${you(p.id)}</span></button></li>`).join('')}</ul>`;
const scores = (delay = 0) => `<ul class="score">${[...S.st.players].sort((a, b) => b.score - a.score).map((p, i) => `<li data-key="s${p.id}" style="--i:${i + delay}">${orn(p)}<span>${esc(p.name)}</span><em>${S.st.delta?.[p.id] ? `+${S.st.delta[p.id]}` : ''}</em><b>${p.score}</b></li>`).join('')}</ul>`;
function onward() { // rodapé dos resultados
  const s = S.st, last = s.round >= s.cfg.rounds;
  if (!isHost()) return `<p class="waiting">Esperando ${esc(P(s.host).name)} seguir</p>`;
  return btn('next', last ? 'Ver quem ganhou' : 'Próxima rodada') + (last ? '' : `<button class="link" data-key="fin" data-a="finish">${S.arm === 'finish' ? 'Toque de novo para confirmar' : 'Encerrar e ver o pódio'}</button>`);
}
const suspense = (ids, text) => `<div class="stage"><div class="parade">${ids.slice(0, 7).map((i, k) => `<i style="--i:${k}">${orn(P(i))}</i>`).join('')}</div><h1 class="big">${text}</h1></div>`;
function bar() {
  const s = S.st;
  const t = ['lobby', 'writing', 'final', 'cast', 'play'].includes(s.phase) ? (s.phase === 'lobby' ? `Sala ${s.code}` : GAMES[s.kind].name) : `Rodada ${s.round} de ${s.cfg.rounds}`;
  return `<header class="bar"><span>${t}</span><button data-a="menu" aria-label="Abrir menu da sala">Menu</button></header>`;
}
const main = (tone, key, body, cta = '', cls = '') => `<main class="s ${cls}" data-tone="${tone}" data-key="${key}">${S.st ? bar() : ''}<div class="body">${body}</div>${cta ? `<div class="cta">${cta}</div>` : ''}</main>`;

function secret() { // o que o papel do presente mostra para mim
  const s = S.st;
  if (s.kind === 'nota') return s.note ? ['Sua nota é', String(s.note), 'numa escala de 1 a 10'] : null;
  if (s.role === 'impostor') return ['Você é o', 'Impostor', 'Finja que sabe.'];
  return s.word ? ['Sua palavra é', s.word, 'Não entregue fácil.'] : null;
}
function paper(small = false) {
  // os papéis têm sempre a mesma cor e o mesmo desenho: de longe ninguém descobre
  const [a, w, b] = secret();
  return `<div class="paper"><p>${a}</p><strong style="font-size:${w.length < 3 ? 84 : fit(w, small ? 250 : 200, 52)}px">${esc(w)}</strong><p>${b}</p></div>`;
}
const gift = (title, text, calmly) => `<div class="gift ${S.hold ? 'open' : ''} ${calmly ? 'calm' : ''}" data-hold role="button" tabindex="0" aria-label="Segure para espiar"><div class="gtext"><h1 class="big">${title}</h1><p>${text}</p></div>${paper()}<div class="gbox">${BOX}</div><div class="glid">${LID}</div></div>`;
const peekBtn = (t = 'Segure para rever sua palavra') => secret() ? `<button class="link hold" data-key="peek" data-hold>${t}</button>` : '';
const rules = (k) => `<ol class="how">${GAMES[k].how.map((t) => `<li>${t}</li>`).join('')}</ol><p>${GAMES[k].pts}</p>`;

/* ---------- entrada ---------- */
function home() {
  return main('red', 'home', `
    <h1 class="big">Mesa Cheia</h1>
    <p class="lead">Jogos para a mesa toda, cada um no seu celular.</p>
    ${HERO}
    <form data-f="${S.invited ? 'join' : 'create'}" class="form" data-key="enter">
      <label for="name">Seu nome</label>
      <input id="name" name="name" maxlength="14" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="Como te chamam" value="${esc(S.name)}">
      <div class="looks" role="radiogroup" aria-label="Seu boneco">${[['f', 'Mulher', 26], ['m', 'Homem', 5]].map(([g, l, av]) => `<button type="button" role="radio" data-a="gender" data-g="${g}" aria-checked="${S.g === g}">${orn({ g, av })}<span>${l}</span></button>`).join('')}</div>
      <button class="btn" ${S.busy ? 'disabled' : ''}>${S.busy ? 'Entrando…' : S.invited ? `Entrar na sala ${S.code}` : 'Criar uma sala'}</button>
    </form>
    ${S.invited ? '<button class="link" data-a="nocode">Usar outra sala</button>' : `<form data-f="join" class="form row" data-key="joinrow">
      <label for="code">Já tem sala? Digite as 4 letras</label>
      <input id="code" name="code" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" placeholder="ABCD" value="${esc(S.code)}">
      <button class="btn alt" ${S.busy ? 'disabled' : ''}>Entrar</button>
    </form>`}
    <h2>Jogos da mesa</h2>
    <ul class="games" data-key="shelf">${Object.values(GAMES).map((g) => `<li><div>${g.art}<span><b>${g.name}</b>${g.line}</span></div></li>`).join('')}</ul>`, '', 'home');
}

/* ---------- sala ---------- */
function stepper(k, label, lo, hi) {
  const v = S.st.cfg[k];
  if (!isHost()) return `<li><span>${label}</span><b>${v}</b></li>`;
  return `<li><span>${label}</span><div class="step"><button data-a="step" data-k="${k}" data-v="${v - 1}" ${v <= lo ? 'disabled' : ''} aria-label="Diminuir ${label}">−</button><b data-key="${k}${v}">${v}</b><button data-a="step" data-k="${k}" data-v="${v + 1}" ${v >= hi ? 'disabled' : ''} aria-label="Aumentar ${label}">+</button></div></li>`;
}
function invite() {
  const s = S.st;
  const base = /^https/.test(s.url) || /^(localhost|127\.)/.test(location.hostname) ? s.url : location.origin;
  return `${base}/?s=${s.code}`;
}
// Cada um se vê embaixo. A lista vem em sentido horário: o próximo fica à esquerda, como na mesa de verdade.
function ring() {
  const ids = S.order || S.st.players.map((p) => p.id), k = Math.max(0, ids.indexOf(S.st.me));
  return [...ids.slice(k), ...ids.slice(0, k)];
}
const spot = (k, n) => { const a = ((90 + (k * 360) / n) * Math.PI) / 180; return [50 + 40 * Math.cos(a), 54 + 42 * Math.sin(a)]; };
function table() {
  const s = S.st, ids = ring(), n = ids.length, boss = isHost();
  const w = n <= 8 ? 19 : n <= 13 ? 15 : 12;
  return `<div class="table ${n > 13 ? 'many' : ''}" data-key="table" style="--w:${w}"><div class="wood"></div>
    <button class="dir ${s.cfg.dir === -1 ? 'back' : ''}" data-a="dir" ${boss ? '' : 'disabled'} aria-label="Sentido da vez: ${s.cfg.dir === 1 ? 'horário' : 'anti-horário'}"><svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M22 74A41 41 0 0 1 92 35"/><path d="M98 46a41 41 0 0 1-70 39"/><path d="M95 18l-2 18-18-1M25 102l2-18 18 1"/></g></svg><span>${s.cfg.dir === 1 ? 'Horário' : 'Anti-horário'}</span></button>
    ${ids.map((i, k) => {
    const p = P(i), d = S.drag?.id === i, [x, y] = d ? [S.drag.x, S.drag.y] : spot(k, n), mine = i === s.me;
    return `<button class="seat ${p.on ? '' : 'off'} ${d ? 'drag' : ''} ${boss && !mine ? 'mov' : ''}" data-key="t${i}" data-a="${mine ? 'look' : 'toss'}" data-id="${i}" style="--x:${x.toFixed(2)};--y:${y.toFixed(2)};--i:${k}" aria-label="${mine ? 'Trocar meu visual' : esc(p.name)}"><i data-key="a${p.g}${p.av}">${orn(p)}</i><span>${mine ? 'Você' : esc(p.name)}</span></button>`;
  }).join('')}</div>`;
}
function options() {
  const s = S.st, c = s.cfg, n = s.players.length, R = stepper('rounds', 'Rodadas', 1, 20);
  if (s.kind === 'nota') return `<ul class="cfg">${R}${stepper('asks', 'Perguntas antes do chute', 1, 8)}</ul><p class="note">${c.rounds >= n ? `Com ${c.rounds} rodadas, todo mundo recebe a nota pelo menos uma vez.` : `Para todo mundo receber a nota uma vez, use ${n} rodadas.`}</p>`;
  if (['provavel', 'nunca', 'isso'].includes(s.kind)) return `<ul class="cfg">${R}</ul>`;
  if (s.kind === 'quemsou') return '<p class="note">Cada um escreve um personagem para quem vem depois na mesa. Joga até sobrar um.</p>';
  const total = n * c.words, lack = c.rounds - total, cap = Math.max(1, Math.floor((n - 1) / 2));
  return `${isHost() ? `<div class="modes">${Object.entries(MODES).map(([k, m]) => `<button data-a="mode" data-k="${k}" aria-pressed="${Object.keys(m).every((q) => m[q] === c[q])}">${k}</button>`).join('')}</div>` : ''}
    <ul class="cfg">${R}${stepper('words', 'Palavras que cada um escreve', 1, 10)}${stepper('laps', 'Voltas falando por rodada', 1, 4)}${stepper('impostors', 'Impostores', 1, 3)}
      <li><span>Impostor pego pode chutar a palavra</span>${isHost() ? `<button class="sw" role="switch" data-a="guessopt" aria-checked="${c.guess}" aria-label="Impostor pego pode chutar a palavra"><i></i></button>` : `<b>${c.guess ? 'Sim' : 'Não'}</b>`}</li></ul>
    <p class="note">${lack > 0 ? `Com ${n === 1 ? '1 pessoa' : n + ' pessoas'} dá ${total === 1 ? '1 palavra' : total + ' palavras'} para ${c.rounds} rodadas. ${lack === 1 ? 'A que falta' : `As ${lack} que faltam`} o jogo completa.` : `${total} palavras no sorteio para ${c.rounds === 1 ? '1 rodada' : c.rounds + ' rodadas'}.`}${c.impostors > cap ? ` Com esse grupo, só ${cap === 1 ? 'cabe 1 impostor' : `cabem ${cap} impostores`}.` : ''}</p>`;
}
function lobby() {
  const s = S.st, n = s.players.length, boss = isHost(), G = GAMES[s.kind];
  return main('pink', `lobby${s.game}`, `
    <h1 class="code" aria-label="Sala ${s.code}">${[...s.code].map((l, i) => `<span style="--i:${i}">${l}</span>`).join('')}</h1>
    <div class="share"><img src="/qr.svg?u=${encodeURIComponent(invite())}" width="116" height="116" alt="Código QR para entrar na sala"><div>${btn('share', 'Enviar convite')}<p>Ou entre com as 4 letras. Saiu? O mesmo link traz você de volta.</p></div></div>
    <h2>${n === 1 ? 'Só você na mesa' : `${n} pessoas na mesa`}</h2>
    <p>${boss ? 'Arraste cada um para o lugar onde está sentado. Toque no meio para mudar o sentido.' : `${esc(P(s.host).name)} arruma os lugares. A vez segue as setas.`}</p>
    ${table()}
    <p class="note">Toque em você para trocar o visual, ou em alguém para jogar uma bolinha.</p>
    <h2>${boss ? 'Escolha o jogo' : G.name}</h2>
    ${boss ? `<ul class="games">${Object.entries(GAMES).map(([k, g]) => `<li data-key="g${k}"><button data-a="kind" data-k="${k}" aria-pressed="${s.kind === k}">${g.art}<span><b>${g.name}</b>${g.line}</span></button></li>`).join('')}</ul>` : `<p>${G.line}</p>`}
    <div class="opts" data-key="o${s.kind}">${options()}<button class="link left" data-a="how" aria-expanded="${S.how}">Como se joga</button>${S.how ? `<div class="howbox" data-key="how">${rules(s.kind)}</div>` : ''}</div>`,
  boss ? btn('start', n < 3 ? wait(3 - n, 'Falta 1 pessoa', 'Faltam # pessoas') : `Jogar ${G.name}`, n < 3 ? 'disabled' : '') : `<p class="waiting">Esperando ${esc(P(s.host).name)} começar</p>`, 'lobby');
}

/* ---------- Impostor ---------- */
function writing() {
  const s = S.st, left = s.players.filter((p) => !p.done).length;
  if (s.words) {
    return main('yellow', `w${s.game}ok`, `<h1 class="big">Tudo guardado!</h1><p class="lead">${wait(left, 'Falta 1 pessoa terminar.', 'Faltam # pessoas terminar.')} Enquanto isso, toque em alguém para jogar uma bolinha.</p>${crowd(s.players)}`,
      force('Começar sem esperar') + '<button class="link" data-a="editwords">Mudar minhas palavras</button>');
  }
  const n = s.cfg.words;
  return main('yellow', `w${s.game}`, `<h1 class="big">${n === 1 ? 'Escreva uma palavra' : `Escreva ${n} palavras`}</h1><p class="lead">Coisas que a família toda conhece. Ninguém vê o que você escreveu.</p>
    <form data-f="words" class="form words" id="wf">${Array.from({ length: n }, (_, i) => `<div class="w" data-key="w${i}" style="--i:${i}"><input name="w${i}" data-w="${i}" maxlength="28" autocomplete="off" autocapitalize="sentences" enterkeyhint="${i === n - 1 ? 'done' : 'next'}" aria-label="Palavra ${i + 1}" placeholder="${IDEAS[(i * 7 + 3) % IDEAS.length]}" value="${esc(S.draft[i] || '')}"><button type="button" data-a="idea" data-i="${i}" aria-label="Sugerir uma palavra">Sugerir</button></div>`).join('')}</form>
    <p class="note">${left - 1 <= 0 ? 'Só falta você.' : `${s.players.length - left} de ${s.players.length} já terminaram.`}</p>`,
  `<button class="btn" form="wf">Guardar palavras</button>${force('Começar sem esperar')}`);
}

function reveal() {
  const s = S.st, key = `r${s.game}.${s.round}.${s.notice?.id || ''}`;
  if (s.role === 'fora') return outside(key);
  const mine = P(s.me).done, left = s.players.filter((p) => p.playing && !p.done);
  return main('green', key, `${gift(mine ? 'Guarde segredo' : 'Segure o presente', mine ? wait(left.length, 'Falta 1 pessoa abrir.', 'Faltam # pessoas abrir.') : 'Esconda a tela dos outros antes.', mine)}
      ${mine ? `<p class="note mid">Falta: ${left.map((p) => esc(p.name) + (p.on ? '' : ' (tela apagada)')).join(', ')}</p>` : s.nImps > 1 ? `<p class="note mid">Há ${s.nImps} impostores nesta rodada.</p>` : ''}`,
  mine ? force('Seguir sem esperar') : btn('seen', 'Já vi', S.peeked === key ? '' : 'disabled'), 'reveal');
}

function outside(key) {
  return main('green', key + 'f', `<h1 class="big">Você entra na próxima</h1><p class="lead">Esta rodada já tinha começado. Assista, dê palpites e jogue bolinhas.</p>${crowd(S.st.players.filter((p) => p.id !== S.st.me), false)}`);
}

function talk() {
  const s = S.st, n = s.order.length, key = `t${s.game}.${s.round}`;
  if (S.roll) {
    const p = P(S.roll.id);
    return main('sky', key, `<div class="stage" data-key="stage"><div class="spin" data-key="spin${S.roll.n}">${orn(p)}</div><h1 class="big" data-key="h" style="font-size:${fit(p.name, 340, 68)}px">${esc(p.name)}</h1><p class="lead" data-key="l">Sorteando quem começa</p></div>`, '', 'talk');
  }
  const cur = P(s.order[s.turn % n]), mine = cur.id === s.me, lap = Math.floor(s.turn / n) + 1;
  const queue = s.order.slice(s.turn % n + 1).concat(lap < s.cfg.laps ? s.order.slice(0, s.turn % n) : []).slice(0, 4);
  const lead = mine ? 'Diga em voz alta uma palavra ligada à sua.' : cur.on ? 'Escute bem: será que está fingindo?' : 'A tela está apagada, mas pode falar.';
  return main(mine ? 'yellow' : 'sky', key + (mine ? 'me' : ''), `<div class="stage" data-key="stage"><div class="spin land" data-key="p${s.turn}">${orn(cur)}</div>
      <h1 class="big pop" data-key="h${s.turn}" style="font-size:${fit(mine ? 'Sua vez!' : cur.name, 340, 68)}px">${mine ? 'Sua vez!' : esc(cur.name)}</h1>
      <p class="lead" data-key="l">${s.turn === 0 && !mine ? 'Começa a rodada. ' : ''}${lead}</p></div>
      <div class="queue"><p>${queue.length ? 'Depois' : 'Depois vem a votação'}${s.cfg.laps > 1 ? `, volta ${lap} de ${s.cfg.laps}` : ''}</p><ul>${queue.map((i, k) => `<li data-key="q${s.turn + k + 1}">${orn(P(i))}<span>${i === s.me ? 'Você' : esc(P(i).name)}</span></li>`).join('')}</ul></div>`,
  (mine ? btn('turn', 'Já falei') : isHost() ? `<button class="btn alt" data-a="turn">${cur.on ? `${esc(cur.name)} já falou` : 'Passar a vez'}</button>` : '') + peekBtn() + force('Ir para a votação'), 'talk');
}

function vote() {
  const s = S.st, key = `v${s.game}.${s.round}`, list = s.players.filter((p) => p.playing);
  if (s.role === 'fora') return outside(key);
  if (s.myVote) {
    const left = list.filter((p) => !p.done).length;
    return main('red', key + 'ok', `<h1 class="big">Voto guardado</h1><p class="lead">Você acusou ${esc(P(s.myVote).name)}. ${wait(left, 'Falta 1 voto.', 'Faltam # votos.')}</p>${crowd(list)}`, force('Encerrar a votação'));
  }
  const t = S.pick && P(S.pick);
  return main('red', key, `<h1 class="big">Quem está fingindo?</h1><p class="lead">${s.nImps > 1 ? `São ${s.nImps} impostores. Acuse um.` : 'O voto é secreto até o fim da rodada.'}</p>
    ${ballot(list.filter((p) => p.id !== s.me))}`,
  btn('vote', t ? `Acusar ${esc(t.name)}` : 'Escolha alguém', t ? '' : 'disabled') + peekBtn() + force('Encerrar a votação'));
}

function guess() {
  const s = S.st, key = `g${s.game}.${s.round}`, mine = s.caught.includes(s.me) && !s.guesses[s.me];
  if (mine) {
    return main('yellow', key + 'me', `<h1 class="big">Pegaram você!</h1><p class="lead">Última chance: acerte a palavra da rodada e leve 2 pontos.</p>
      <form data-f="guess" class="form" id="gf"><label for="g">A palavra era</label><input id="g" name="g" maxlength="28" autocomplete="off" enterkeyhint="done" placeholder="Seu chute"></form>`, '<button class="btn" form="gf">Chutar</button>');
  }
  const rows = s.caught.map((i) => {
    const g = s.guesses[i], p = P(i);
    const judge = g && g.ok === null && s.role === 'palavra';
    return `<li data-key="g${i}">${orn(p, g ? '' : 'nervous')}<div><h2>${i === s.me ? 'Você' : esc(p.name)}</h2><p>${!g ? 'está pensando no chute' : `chutou “${esc(g.text)}”`}</p>
      ${judge ? `<p>A palavra era ${esc(s.word)}. Vale?</p><div class="two"><button class="btn" data-a="judge" data-id="${i}" data-ok="1">Vale</button><button class="btn alt" data-a="judge" data-id="${i}">Não vale</button></div>` : g?.ok === null ? '<p>O grupo está decidindo se vale.</p>' : g ? `<p>${g.ok ? 'Acertou!' : 'Errou.'}</p>` : ''}</div></li>`;
  }).join('');
  return main('yellow', key, `<h1 class="big">Pegaram ${s.caught.length > 1 ? 'os impostores!' : 'o impostor!'}</h1><p class="lead">Se acertar a palavra, ainda leva 2 pontos.</p><ul class="caught">${rows}</ul>`, force('Seguir sem o chute'));
}

function result() {
  const s = S.st, key = `x${s.game}.${s.round}`, many = s.imps.length > 1;
  if (S.suspense) {
    return main('red', key + 's', suspense(s.order, many ? 'Os impostores eram…' : 'O impostor era…'));
  }
  const all = s.caught.length === s.imps.length, some = s.caught.length > 0;
  const names = s.imps.map((i) => i === s.me ? 'Você' : P(i).name);
  const title = names.length > 1 ? names.slice(0, -1).join(', ') + ' e ' + names.at(-1) : names[0];
  return main(all ? 'green' : 'red', key, `
    <div class="stage tight"><div class="unmask">${s.imps.map((i, k) => `<i style="--i:${k}">${orn(P(i))}</i>`).join('')}</div>
    <h1 class="big pop" style="font-size:${fit(title, 330, names.length > 1 ? 44 : 68)}px">${esc(title)}</h1>
    <p class="lead">${many ? 'Eram os impostores' : 'Era o impostor'}${all ? ', e a mesa descobriu.' : some ? '. A mesa pegou só uma parte.' : ', e ninguém pegou.'}${Object.values(s.guesses).some((g) => g.ok) ? ' Mas acertou a palavra!' : ''}</p></div>
    <div class="tag"><p>A palavra era</p><strong style="font-size:${fit(s.word, 280, 44)}px">${esc(s.word)}</strong><p>${s.by ? `escrita por ${esc(s.by)}` : 'sugestão do jogo'}</p></div>
    <h2>Quem acusou quem</h2>
    <ul class="votes">${s.order.map((i) => { const t = s.votes[i]; return `<li data-key="o${i}"><span>${esc(P(i).name)}</span><b class="${t && s.imps.includes(t) ? 'hit' : ''}">${t ? esc(P(t).name) : 'não votou'}</b></li>`; }).join('')}</ul>
    <h2>Placar</h2>
    ${scores()}`, onward(), 'result');
}

/* ---------- Nota Secreta ---------- */
function ask() {
  const s = S.st, key = `k${s.game}.${s.round}.${s.notice?.id || ''}`, who = s.order[s.turn % s.order.length];
  const card = `<div class="tag" data-key="cat${s.cat}"><p>${who === s.me ? 'Pergunte em voz alta' : `${esc(P(who).name)} pergunta`}</p><strong style="font-size:${fit(s.cat, 280, 40)}px">${esc(s.cat)}</strong><p>com essa nota</p></div>`;
  const step = `Pergunta ${s.turn + 1} de ${s.cfg.asks}.`;
  if (s.giver === s.me) {
    const seen = S.peeked === key;
    return main('green', key, `${gift(seen ? 'Responda!' : 'Sua nota', seen ? 'Diga algo que valha essa nota.' : 'Segure o presente, escondido.', seen)}${card}`, btn('turn', seen ? 'Respondi' : 'Veja sua nota primeiro', seen ? '' : 'disabled') + force('Ir para os chutes'), 'reveal ask');
  }
  const mine = who === s.me, giver = P(s.giver);
  return main(mine ? 'yellow' : 'sky', key + (mine ? 'me' : ''), `<div class="stage" data-key="stage"><div class="spin land" data-key="p">${orn(giver)}</div><h1 class="big pop" data-key="h" style="font-size:${fit(giver.name, 340, 64)}px">${esc(giver.name)}</h1><p class="lead" data-key="l">sabe a nota secreta, de 1 a 10. ${step}</p>${card}</div>`,
    (mine ? '<button class="btn alt" data-a="cat">Outra categoria</button>' : '') + (isHost() ? `<button class="link" data-a="turn">${esc(giver.name)} já respondeu</button>` : '') + force('Ir para os chutes'), 'talk');
}
function rate() {
  const s = S.st, key = `n${s.game}.${s.round}`, list = s.players.filter((p) => s.order.includes(p.id)), left = list.filter((p) => !p.done).length;
  if (s.fora) return outside(key);
  if (s.giver === s.me || s.myRate) {
    return main('sky', key + 'ok', `<h1 class="big">${s.myRate ? `Você cravou ${s.myRate}` : 'Cara de paisagem'}</h1><p class="lead">${wait(left, 'Falta 1 chute.', 'Faltam # chutes.')}</p>${crowd(list)}`, peekBtn('Segure para rever sua nota') + force('Revelar sem esperar'));
  }
  return main('sky', key, `<h1 class="big">Que nota é?</h1><p class="lead">Gire o ponteiro para a nota de ${esc(P(s.giver).name)}.</p>${dial(S.val, 'live', `data-dial role="slider" tabindex="0" aria-label="Seu chute" aria-valuemin="1" aria-valuemax="10" aria-valuenow="${S.val}"`)}<p class="huge" data-key="hv${S.val}">${S.val}</p>`, btn('rate', `Cravar ${S.val}`) + force('Revelar sem esperar'));
}
function rated() {
  const s = S.st, key = `m${s.game}.${s.round}`, sus = S.suspense;
  const best = s.order.filter((i) => s.rates[i] === s.note);
  return main(sus ? 'sky' : 'green', key, `<h1 class="big" data-key="${sus ? 'a' : 'b'}">${sus ? 'A nota era…' : `Era ${s.note}!`}</h1>${dial(sus ? 1 : s.note, sus ? 'wobble' : 'swing')}
    ${sus ? '' : `<p class="lead" data-key="r1">${best.length ? `${best.map(you).join(', ')} ${best.length > 1 ? 'acertaram' : 'acertou'} na mosca.` : 'Ninguém acertou na mosca.'} Nota de ${esc(P(s.giver).name)}.</p>
    <h2 data-key="r2">Os chutes</h2><ul class="votes" data-key="r3">${[...s.order].sort((a, b) => Math.abs((s.rates[a] || 99) - s.note) - Math.abs((s.rates[b] || 99) - s.note)).map((i) => `<li data-key="o${i}"><span>${esc(P(i).name)}</span><b class="${s.rates[i] === s.note ? 'hit' : ''}">${s.rates[i] || 'não chutou'}</b></li>`).join('')}</ul><h2 data-key="r4">Placar</h2><div data-key="r5">${scores()}</div>`}`, sus ? '' : onward(), 'result');
}

/* ---------- Quem Sou Eu? ---------- */
function cast() {
  const s = S.st, key = `q${s.game}`;
  if (s.fora) return outside(key);
  const t = P(s.to), list = s.players.filter((p) => p.playing), left = list.filter((p) => !p.done).length;
  if (s.wrote) return main('yellow', key + 'ok', `<h1 class="big">Nem um pio!</h1><p class="lead">${esc(t.name)} vai ser ${esc(s.wrote)}. ${wait(left, 'Falta 1 pessoa escrever.', 'Faltam # pessoas escrever.')}</p>${crowd(list)}`, force('Começar sem esperar'));
  const title = `Quem ${t.name} vai ser?`;
  return main('yellow', key + s.to, `<div class="duo">${orn(t)}<h1 class="big" style="font-size:${fit(title, 220, 46)}px">${esc(title)}</h1></div><p class="lead">Um famoso, um personagem ou alguém que a mesa conhece. Esconda a tela.</p>
    <form data-f="cast" class="form" id="cf"><input name="cast" id="castin" maxlength="28" autocomplete="off" autocapitalize="words" enterkeyhint="done" aria-label="Personagem" placeholder="Ex.: Shrek"></form>`, `<button class="btn" form="cf">Colar na testa</button>${force('Começar sem esperar')}`);
}
function play() {
  const s = S.st, cur = P(s.order[s.turn % s.order.length]), mine = cur.id === s.me, key = `y${s.game}`;
  const card = (i) => i === s.me && !s.found.includes(i) ? '?' : s.names[i];
  const name = card(cur.id);
  return main(mine ? 'yellow' : 'sky', key + (mine ? 'me' : ''), `<div class="stage" data-key="stage"><div class="brow" data-key="b${s.turn}"><strong style="font-size:${name === '?' ? 60 : fit(name, 190, 34)}px">${esc(name)}</strong>${orn(cur)}</div>
      <h1 class="big pop" data-key="h${s.turn}" style="font-size:${fit(mine ? 'Sua vez!' : cur.name, 340, 60)}px">${mine ? 'Sua vez!' : esc(cur.name)}</h1>
      <p class="lead" data-key="l">${mine ? 'Faça uma pergunta de sim ou não, ou arrisque quem você é.' : 'Responda só sim ou não. Sem rir.'}</p></div>
      <ul class="roles">${s.order.map((i) => `<li data-key="w${i}" class="${s.found.includes(i) ? 'ok' : ''}">${orn(P(i))}<span>${you(i)}</span><b>${esc(card(i))}</b></li>`).join('')}</ul>`,
  mine ? btn('turn', 'Passar a vez') : (s.fora ? '' : `<button class="btn alt" data-key="found" data-a="found">${S.arm === 'found' + s.turn ? 'Toque de novo: acertou mesmo' : `${esc(cur.name)} acertou!`}</button>`) + (isHost() ? '<button class="link" data-a="turn">Passar a vez</button>' : '') + force('Encerrar o jogo'), 'talk');
}

/* ---------- Mais Provável ---------- */
function likely() {
  const s = S.st, key = `l${s.game}.${s.round}`, list = s.players.filter((p) => p.playing);
  if (s.fora) return outside(key);
  const q = `<h1 class="big q">Quem é mais provável de ${esc(s.q)}?</h1>`;
  if (s.myVote) { const left = list.filter((p) => !p.done).length; return main('red', key + 'ok', `${q}<p class="lead">Seu voto: ${you(s.myVote).toLowerCase() === 'você' ? 'você' : you(s.myVote)}. ${wait(left, 'Falta 1 voto.', 'Faltam # votos.')}</p>${crowd(list)}`, force('Revelar sem esperar')); }
  return main('red', key, `${q}${ballot(list)}`, btn('likely', S.pick ? `Votar em ${S.pick === s.me ? 'mim' : esc(P(S.pick).name)}` : 'Escolha alguém', S.pick ? '' : 'disabled') + force('Revelar sem esperar'));
}
function tally() {
  const s = S.st, key = `z${s.game}.${s.round}`;
  if (S.suspense) return main('red', key + 's', suspense(s.players.map((p) => p.id), 'A mesa decidiu…'));
  const count = {};
  for (const t of Object.values(s.votes)) count[t] = (count[t] || 0) + 1;
  const list = Object.keys(count).sort((a, b) => count[b] - count[a]), max = count[list[0]] || 1, many = s.top.length > 1;
  const title = !list.length ? 'Ninguém votou' : many ? 'Deu empate!' : s.top[0] === s.me ? 'É você!' : P(s.top[0]).name;
  return main('green', key, `<div class="stage tight"><div class="unmask">${s.top.slice(0, 3).map((i, k) => `<i style="--i:${k}">${orn(P(i))}</i>`).join('')}</div><h1 class="big pop" style="font-size:${fit(title, 330, 68)}px">${esc(title)}</h1><p class="lead">${many ? s.top.map(you).join(' e ') + ': mais provável' : 'Mais provável'} de ${esc(s.q)}.</p></div>
    <ul class="bars">${list.map((i, k) => `<li data-key="b${i}" style="--i:${k};--f:${count[i] / max}"><span>${you(i)}</span><i></i><b>${count[i]}</b></li>`).join('')}</ul>
    <h2>Quem votou em quem</h2><ul class="votes">${Object.keys(s.votes).map((i) => `<li data-key="o${i}"><span>${esc(P(i).name)}</span><b class="${s.top.includes(s.votes[i]) ? 'hit' : ''}">${s.votes[i] === i ? 'em si' : esc(P(s.votes[i]).name)}</b></li>`).join('')}</ul>
    <h2>Placar</h2>${scores()}`, onward(), 'result');
}

/* ---------- Eu Nunca e Isso ou Aquilo ---------- */
function choose() {
  const s = S.st, key = `h${s.game}.${s.round}`, list = s.players.filter((p) => p.playing), left = list.filter((p) => !p.done).length;
  if (s.fora) return outside(key);
  const q = `<h1 class="big ${s.q ? 'q' : ''}">${s.q ? `Eu nunca ${esc(s.q)}` : 'Isso ou aquilo?'}</h1>`;
  if (s.myVote) return main('sky', key + 'ok', `${q}<p class="lead">Você respondeu: ${esc(s.opts[s.myVote === 'a' ? 0 : 1])}. ${wait(left, 'Falta 1 pessoa.', 'Faltam # pessoas.')}</p>${crowd(list)}`, force('Revelar sem esperar'));
  return main('sky', key, `${q}<div class="sides">${s.opts.map((o, i) => `<button data-a="choose" data-v="${'ab'[i]}" style="font-size:${fit(o, 300, 46)}px">${esc(o)}</button>`).join('')}</div>`, force('Revelar sem esperar'));
}
function chosen() {
  const s = S.st, key = `j${s.game}.${s.round}`;
  if (S.suspense) return main('sky', key + 's', suspense(s.players.map((p) => p.id), s.q ? 'Quem já fez…' : 'A mesa escolheu…'));
  const side = (v) => Object.keys(s.votes).filter((i) => s.votes[i] === v), a = side('a'), b = side('b');
  const title = s.q ? (!a.length ? 'Que mesa santa!' : a.length === 1 ? `Só ${a[0] === s.me ? 'você' : P(a[0]).name}!` : `${a.length} já fizeram`) : a.length === b.length ? 'Mesa dividida!' : s.opts[a.length > b.length ? 0 : 1];
  return main('green', key, `<h1 class="big pop" style="font-size:${fit(title, 330, 60)}px">${esc(title)}</h1>${s.q ? `<p class="lead">Eu nunca ${esc(s.q)}.</p>` : ''}
    <div class="split">${[a, b].map((l, i) => `<section><h2>${esc(s.opts[i])}, ${l.length}</h2><ul class="crowd">${l.map((p, k) => `<li style="--i:${k}"><button data-a="toss" data-id="${p}">${orn(P(p))}<span>${you(p)}</span></button></li>`).join('')}</ul></section>`).join('')}</div><h2>Placar</h2>${scores()}`, onward(), 'result');
}

/* ---------- pódio ---------- */
function final() {
  const s = S.st, rank = [...s.players].sort((a, b) => b.score - a.score), top = rank[0].score;
  const win = rank.filter((p) => p.score === top);
  const title = !top ? 'Ninguém pontuou' : win.length === 1 ? (win[0].id === s.me ? 'Você venceu!' : `${win[0].name} venceu!`) : 'Empate no topo!';
  const place = (p) => rank.filter((q) => q.score > p.score).length;
  const pod = [rank[1], rank[0], rank[2]].filter(Boolean);
  const cups = s.players.filter((p) => p.wins).sort((a, b) => b.wins - a.wins);
  return main('pink', `f${s.game}`, `<h1 class="big" style="font-size:${fit(title, 350, 60)}px">${esc(title)}</h1><p class="lead">${win.length > 1 && top ? win.map((p) => esc(p.name)).join(', ') + ' dividem a coroa.' : `Fim de ${GAMES[s.kind].name}`}</p>
    <div class="podium">${pod.map((p) => `<div class="p${Math.min(2, place(p))}" data-key="p${p.id}"><div class="who">${orn(p)}<span>${esc(p.name)}</span></div><div class="col"><b>${p.score}</b><small>${p.score === 1 ? 'ponto' : 'pontos'}</small></div></div>`).join('')}</div>
    ${rank.length > 3 ? `<ul class="score">${rank.slice(3).map((p, i) => `<li data-key="s${p.id}" style="--i:${i + 6}">${orn(p)}<span>${esc(p.name)}</span><em></em><b>${p.score}</b></li>`).join('')}</ul>` : ''}
    ${s.names ? `<h2>Quem era quem</h2><ul class="votes">${Object.keys(s.names).map((i) => `<li><span>${esc(P(i).name)}</span><b>${esc(s.names[i])}</b></li>`).join('')}</ul>` : ''}
    ${cups.length ? `<h2>Vitórias nesta sala</h2><ul class="votes">${cups.map((p) => `<li><span>${esc(p.name)}</span><b>${p.wins}</b></li>`).join('')}</ul>` : ''}`,
  isHost() ? btn('again', `Jogar ${GAMES[s.kind].name} de novo`) + '<button class="link" data-a="lobby">Escolher outro jogo</button>' : `<p class="waiting">Esperando ${esc(P(s.host).name)} escolher o próximo</p>`, 'final');
}

const SCREENS = { lobby, writing, reveal, talk, vote, guess, result, ask, rate, rated, cast, play, likely, tally, choose, chosen, final };

/* ---------- camada por cima: menu, espiada, conexão ---------- */
function over() {
  const s = S.st;
  let h = '';
  if (s && ['talk', 'vote', 'rate'].includes(s.phase) && secret()) h += `<div class="peek ${S.hold ? 'open' : ''}" data-key="peek" aria-hidden="${!S.hold}">${paper(true)}</div>`;
  if (s) {
    h += `<div class="sheet ${S.menu ? 'open' : ''}" data-key="sheet" ${S.menu ? '' : 'inert'}><button class="shade" data-a="menu" aria-label="Fechar menu"></button><section role="dialog" aria-label="Menu da sala">
      <h2>Sala ${s.code}</h2><div class="share"><img src="/qr.svg?u=${encodeURIComponent(invite())}" width="96" height="96" alt="Código QR da sala"><div>${btn('share', 'Enviar convite')}</div></div>
      <ul class="people">${s.players.map((p) => `<li data-key="m${p.id}">${orn(p)}<span>${esc(p.name)}<small>${p.id === s.me ? 'você' : p.on ? (p.id === s.host ? 'comanda a sala' : 'na sala') : 'tela apagada ou saiu'}</small></span>${isHost() && p.id !== s.me ? `<button data-a="kick" data-id="${p.id}">${S.arm === 'kick' + p.id ? 'Confirmar' : 'Tirar'}</button>` : ''}</li>`).join('')}</ul>
      ${isHost() && s.phase !== 'lobby' ? `<button class="btn alt" data-a="lobby">${S.arm === 'lobby' ? 'Toque de novo para confirmar' : 'Trocar de jogo'}</button>` : ''}
      <h2>Como se joga ${GAMES[s.kind].name}</h2>${rules(s.kind)}
      <button class="btn alt" data-a="leave">${S.arm === 'leave' ? 'Toque de novo para sair' : 'Sair da sala'}</button><button class="link" data-a="menu">Voltar ao jogo</button></section></div>`;
  }
  if (parked) h += '<div class="lost" data-key="park" role="alert"><p>O jogo está aberto em outra aba.</p><button class="btn" data-a="here">Usar esta</button></div>';
  else if (lost && (!sock || sock.readyState !== 1)) h += '<div class="lost" data-key="lost" role="status"><i></i><p>Reconectando. Seu lugar está guardado.</p></div>';
  const box = document.createElement('div');
  box.innerHTML = h;
  kids($('#over'), box);
}

/* ---------- atualização da tela sem recriar o que não mudou ---------- */
function kids(old, neu) {
  const keyed = new Map();
  for (const c of old.children) if (c.dataset.key) keyed.set(c.dataset.key, c);
  let cur = old.firstChild;
  for (const n of [...neu.childNodes]) {
    const k = n.dataset?.key;
    let m = null;
    if (k) { if (keyed.has(k)) { m = keyed.get(k); if (m !== cur) old.insertBefore(m, cur); else cur = cur.nextSibling; } } else if (cur && cur.nodeName === n.nodeName && !cur.dataset?.key) { m = cur; cur = cur.nextSibling; }
    if (m && m.nodeName === n.nodeName) patch(m, n); else old.insertBefore(n, cur);
    if (k) keyed.delete(k);
  }
  while (cur) { const x = cur.nextSibling; cur.remove(); cur = x; }
}
function patch(o, n) {
  if (o.nodeType !== 1) { if (o.nodeValue !== n.nodeValue) o.nodeValue = n.nodeValue; return; }
  for (const a of [...o.attributes]) if (!n.hasAttribute(a.name)) o.removeAttribute(a.name);
  for (const a of n.attributes) if (o.getAttribute(a.name) !== a.value && !(o.nodeName === 'INPUT' && a.name === 'value')) o.setAttribute(a.name, a.value);
  if (o.nodeName.toLowerCase() === 'svg' && o.outerHTML === n.outerHTML) return;
  kids(o, n);
}

const TONES = { red: '#d3222a', pink: '#ffbfd0', yellow: '#ffc83d', green: '#0f5a41', sky: '#b5dff5' };
function tint(el) {
  const c = TONES[el.dataset.tone];
  $('meta[name=theme-color]').content = c;
  document.documentElement.style.backgroundColor = c;
}
function render() {
  const app = $('#app');
  const box = document.createElement('div');
  box.innerHTML = S.st ? SCREENS[S.st.phase]() : home();
  const neu = box.firstElementChild;
  const olds = [...app.children].filter((c) => !c.classList.contains('bye'));
  const old = olds.at(-1);
  if (old && old.dataset.key === neu.dataset.key) {
    const tone = old.dataset.tone !== neu.dataset.tone;
    patch(old, neu);
    if (tone) tint(old);
  }
  else {
    // troca de capítulo: a cor nova sobe como uma cortina por cima da antiga
    app.append(neu);
    if (old && !old.dataset.key) old.remove(); // tela de abertura
    else if (old) {
      app.querySelectorAll('.bye').forEach((b) => b.remove());
      const y = scrollY;
      old.classList.add('bye'); old.inert = true;
      old.style.top = -y + 'px';
      scrollTo(0, 0);
      if (!calm.matches && !document.hidden) {
        neu.classList.add('rise');
        neu.addEventListener('animationend', (e) => { if (e.target === neu) { neu.classList.remove('rise'); old.remove(); } });
        setTimeout(() => old.remove(), 900);
      } else old.remove();
    }
    tint(neu);
  }
  if (S.st) store.set('here', { key: S.st.code + `${S.st.game}:${S.st.phase}:${S.st.round}:${S.st.notice?.id || ''}`, pick: S.pick, val: S.val, peeked: S.peeked });
  snowing = festive && (!S.st || ['lobby', 'final'].includes(S.st.phase));
  if (snowing) paint();
  over();
}

/* ---------- toques ---------- */
let armT;
function armed(k) { // devolve true no segundo toque
  if (S.arm === k) { S.arm = null; clearTimeout(armT); return true; }
  S.arm = k; clearTimeout(armT);
  armT = setTimeout(() => { S.arm = null; render(); }, 3000);
  render(); return false;
}
const A = {
  gender(d) { S.g = d.g; store.set('g', S.g); },
  kind(d) { S.st.kind = d.k; tell({ t: 'kind', kind: d.k }); },
  dir() { S.st.cfg = { ...S.st.cfg, dir: -S.st.cfg.dir }; tell({ t: 'cfg', cfg: S.st.cfg }); },
  look() { tell({ t: 'look' }); },
  cat() { tell({ t: 'cat' }); },
  rate() { tell({ t: 'rate', v: S.val }); },
  likely() { if (S.pick) tell({ t: 'likely', target: S.pick }); },
  choose(d) { buzz(12); tell({ t: 'choose', v: d.v }); },
  found() { const at = S.st.turn; if (armed('found' + at)) tell({ t: 'found', at }); },
  lobby() { if (S.st.phase === 'final' || armed('lobby')) { S.menu = false; tell({ t: 'lobby' }); } },
  how() { S.how = !S.how; },
  nocode() { S.invited = false; S.code = ''; history.replaceState(null, '', '/'); },
  menu() { S.menu = !S.menu; S.arm = null; },
  here() { parked = false; resuming = true; connect(); },
  async share() {
    const link = invite();
    const text = `Vem jogar Mesa Cheia! Sala ${S.st.code}`;
    if (navigator.share) { try { await navigator.share({ title: 'Mesa Cheia', text, url: link }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    window.open('https://wa.me/?text=' + encodeURIComponent(`${text}\n${link}`), '_blank', 'noopener');
  },
  step(d) { S.st.cfg = { ...S.st.cfg, [d.k]: Number(d.v) }; tell({ t: 'cfg', cfg: S.st.cfg }); },
  mode(d) { S.st.cfg = { ...S.st.cfg, ...MODES[d.k] }; tell({ t: 'cfg', cfg: S.st.cfg }); },
  guessopt() { S.st.cfg = { ...S.st.cfg, guess: !S.st.cfg.guess }; tell({ t: 'cfg', cfg: S.st.cfg }); },
  start() { tell({ t: 'start' }); },
  idea(d) {
    const el = $(`[data-w="${d.i}"]`);
    const used = [...document.querySelectorAll('[data-w]')].map((x) => x.value);
    const free = IDEAS.filter((x) => !used.includes(x));
    el.value = free[Math.floor(Math.random() * free.length)];
    draft(el);
    if (!calm.matches) el.animate([{ transform: 'translateY(6px)', opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 200, easing: 'cubic-bezier(.23,1,.32,1)' });
  },
  editwords() { S.draft = S.st.words || []; tell({ t: 'editWords' }); },
  force() { if (armed('force')) tell({ t: 'force' }); },
  seen() { tell({ t: 'seen' }); },
  turn() { tell({ t: 'turn', at: S.st.turn }); },
  pick(d) { S.pick = S.pick === d.id ? null : d.id; buzz(10); },
  vote() { if (S.pick) tell({ t: 'vote', target: S.pick }); },
  judge(d) { tell({ t: 'judge', id: d.id, ok: !!d.ok }); },
  next() { tell({ t: 'next' }); },
  finish() { if (armed('finish')) tell({ t: 'finish' }); },
  again() { tell({ t: 'again' }); },
  kick(d) { if (armed('kick' + d.id)) tell({ t: 'kick', id: d.id }); },
  leave() { if (armed('leave')) tell({ t: 'leave' }); },
  toss(d, el) { if (d.id !== S.st.me) throwBall(el, d.id); },
};
document.addEventListener('click', (e) => {
  if (dragged) { dragged = false; return; }
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  if (S.st && lost) return toast('Reconectando, só um instante.');
  A[b.dataset.a](b.dataset, b);
  render();
});
// tocou antes de a conexão abrir: guarda o pedido e envia assim que der
let pending = null;
function enter(o) { S.busy = true; if (!tell(o)) { pending = o; if (!sock || sock.readyState > 1) connect(); } }
const F = {
  create() {
    if (!S.name.trim()) return need('#name', 'Escreva seu nome primeiro.');
    if (!S.g) return need('.looks', 'Escolha seu boneco.');
    enter({ t: 'create', g: S.g, name: S.name }); 
  },
  join() {
    if (!S.name.trim()) return need('#name', 'Escreva seu nome primeiro.');
    if (S.code.length !== 4) return need('#code', 'O código tem 4 letras.');
    if (!S.g) return need('.looks', 'Escolha seu boneco.');
    enter({ t: 'join', g: S.g, name: S.name, code: S.code }); 
  },
  words() {
    const all = [...document.querySelectorAll('main:not(.bye) [data-w]')];
    const empty = all.find((x) => !x.value.trim());
    if (empty) return need(empty, 'Falta preencher esta.');
    const low = all.map((x) => x.value.trim().toLowerCase());
    const dup = low.findIndex((x, i) => low.indexOf(x) !== i);
    if (dup >= 0) return need(all[dup], 'Essa você já escreveu.');
    document.activeElement?.blur();
    tell({ t: 'words', words: all.map((x) => x.value) });
  },
  cast() { const c = $('main:not(.bye) #castin'); if (!c.value.trim()) return need(c, 'Escreva alguém.'); c.blur(); tell({ t: 'cast', text: c.value }); },
  guess() { const g = $('#g'); if (!g.value.trim()) return need(g, 'Escreva um chute.'); g.blur(); tell({ t: 'guess', text: g.value }); },
};
document.addEventListener('submit', (e) => { e.preventDefault(); F[e.target.dataset.f]?.(); render(); });
function need(q, text) {
  const el = typeof q === 'string' ? $(q) : q;
  toast(text); el.focus();
  if (!calm.matches) el.animate([0, -7, 6, -4, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 280, easing: 'ease-out' });
}
function draft(el) {
  S.draft[el.dataset.w] = el.value;
  store.set('draft:' + S.st.code + S.st.game, S.draft); // se a tela apagar no meio, nada se perde
}
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.name === 'name') { S.name = t.value; } else if (t.name === 'code') { t.value = S.code = t.value.toUpperCase().replace(/[^A-Z]/g, ''); } else if (t.dataset.w) draft(t);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.dataset?.w) {
    const nx = $(`main:not(.bye) [data-w="${Number(e.target.dataset.w) + 1}"]`);
    if (nx) { e.preventDefault(); nx.focus(); }
  }
  if (e.key === ' ' && !e.repeat && e.target.closest?.('[data-hold]')) { e.preventDefault(); hold(true); }
  if (e.target.closest?.('[data-dial]') && /^Arrow/.test(e.key)) { e.preventDefault(); aim(S.val + (/Right|Up/.test(e.key) ? 1 : -1)); }
  if (e.key === 'Escape' && S.menu) { S.menu = false; render(); }
});
document.addEventListener('keyup', (e) => { if (e.key === ' ' && S.hold) { e.preventDefault(); hold(false); } });

// segurar para espiar: soltou, escondeu
let holdT;
function hold(v) {
  if (S.hold === v) return;
  S.hold = v; clearTimeout(holdT);
  if (v) {
    buzz(15);
    if (['reveal', 'ask'].includes(S.st.phase)) { const k = $('main:not(.bye)').dataset.key; holdT = setTimeout(() => { S.peeked = k; render(); }, 450); }
  }
  render();
}
document.addEventListener('pointerdown', (e) => { if (S.st && e.isPrimary && e.button === 0 && e.target.closest('[data-hold]')) hold(true); });
for (const ev of ['pointerup', 'pointercancel', 'blur']) addEventListener(ev, () => S.hold && hold(false));
document.addEventListener('contextmenu', (e) => { if (e.target.closest('[data-hold],[data-a]')) e.preventDefault(); });

/* girar o ponteiro */
function aim(v) { v = Math.min(10, Math.max(1, v)); if (v === S.val) return; S.val = v; buzz(8); render(); }
let dialing = null;
function aimAt(e) {
  const r = dialing.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = r.top + r.height * (164 / 188) - e.clientY;
  let a = 180 - (Math.atan2(y, x) * 180) / Math.PI;
  if (y < 0) a = x < 0 ? 0 : 180;
  aim(1 + Math.floor(Math.min(179, Math.max(0, a)) / 18));
}

/* arrastar as pessoas em volta da mesa */
let grab = null, dragged = false;
document.addEventListener('pointerdown', (e) => {
  dragged = false;
  if (!e.isPrimary || e.button) return;
  const d = e.target.closest('main:not(.bye) [data-dial]');
  if (d) { dialing = d; d.setPointerCapture(e.pointerId); return aimAt(e); }
  const seat = e.target.closest('.seat.mov');
  if (seat && !lost) { grab = { el: seat, id: seat.dataset.id, x: e.clientX, y: e.clientY, on: false }; seat.setPointerCapture(e.pointerId); }
});
document.addEventListener('pointermove', (e) => {
  if (dialing) return aimAt(e);
  if (!grab) return;
  if (!grab.on && Math.hypot(e.clientX - grab.x, e.clientY - grab.y) < 7) return;
  const r = $('main:not(.bye) .table')?.getBoundingClientRect();
  if (!r) return;
  const x = ((e.clientX - r.left) / r.width) * 100, y = ((e.clientY - r.top) / r.width) * 100;
  if (!grab.on) { grab.on = true; buzz(12); }
  S.drag = { id: grab.id, x, y };
  grab.el.style.setProperty('--x', x); grab.el.style.setProperty('--y', y);
  const ids = ring(), n = ids.length;
  // o lugar mais perto do dedo; o meu (embaixo) não troca
  let best = 1, near = 1e9;
  for (let k = 1; k < n; k++) { const [a, b] = spot(k, n), q = Math.hypot(a - x, b - y); if (q < near) { near = q; best = k; } }
  const rest = ids.filter((i) => i !== grab.id);
  rest.splice(best, 0, grab.id);
  if (rest.join() !== ids.join()) { S.order = rest; buzz(8); render(); } else if (!grab.el.classList.contains('drag')) render();
});
function letGo() {
  dialing = null;
  if (!grab) return;
  const g0 = grab; grab = null;
  if (!g0.on) return;
  dragged = true; setTimeout(() => { dragged = false; }, 60);
  if (S.order) { const ids = S.order; S.st.players = ids.map(P); tell({ t: 'seats', ids }); }
  S.order = S.drag = null; render();
}
addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo);

/* ---------- avisos, neve e confete ---------- */
let toastT;
function toast(text) { const t = $('#toast'); t.textContent = text; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); }

function throwBall(el, target) {
  if (!tell({ t: 'toss', target })) return;
  const o = $('.orn', el) || el, r = o.getBoundingClientRect();
  if (calm.matches) return;
  const b = document.createElement('i');
  b.className = 'ball'; document.body.append(b);
  const x = r.left + r.width / 2, y = r.top + r.height / 2, x0 = innerWidth / 2, y0 = innerHeight + 20;
  b.animate([{ transform: `translate(${x0}px,${y0}px) scale(1.7)` }, { transform: `translate(${(x0 + x) / 2}px,${Math.min(y, y0) - 50}px) scale(1.3)`, offset: 0.6 }, { transform: `translate(${x}px,${y}px) scale(.8)` }], { duration: 380, easing: 'linear' })
    .onfinish = () => { b.remove(); o.animate([{ transform: 'none' }, { transform: 'rotate(-20deg) scale(.92)' }, { transform: 'rotate(13deg)' }, { transform: 'rotate(-6deg)' }, { transform: 'none' }], { duration: 520, easing: 'ease-out' }); };
}
function splat(from) {
  if (document.querySelectorAll('.splat').length > 4) return;
  const d = document.createElement('div');
  d.className = 'splat';
  d.style.left = 22 + Math.random() * 56 + '%'; d.style.top = 24 + Math.random() * 45 + '%';
  d.innerHTML = `<svg viewBox="0 0 200 200" aria-hidden="true"><path d="M100 22c16-4 22 14 36 12s26 4 24 20 20 20 18 38-18 18-16 34-14 26-30 24-20 22-36 22-20-18-36-18-28-10-26-26-20-20-18-36 20-18 18-34 14-24 30-22 20-10 36-14z" fill="#fff" stroke="${INK}" stroke-width="4"/><g fill="#fff" stroke="${INK}" stroke-width="4"><circle cx="22" cy="40" r="9"/><circle cx="182" cy="170" r="11"/><circle cx="176" cy="24" r="6"/></g></svg><span>${esc(from)}<br>acertou você!</span>`;
  document.body.append(d); buzz([30, 30, 60]);
  setTimeout(() => d.remove(), 1700);
}

const cv = $('#fx'), g = cv.getContext('2d');
let bits = [], flakes = [], snowing = false, raf = 0, last = 0;
function size() { const d = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; g.setTransform(d, 0, 0, d, 0, 0); }
addEventListener('resize', size); size();
function paint() { if (!raf && !calm.matches && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
document.addEventListener('visibilitychange', paint);
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; raf = 0;
  const W = innerWidth, H = innerHeight;
  g.clearRect(0, 0, W, H);
  if (snowing && flakes.length < 26) flakes.push({ x: Math.random() * W, y: flakes.length < 13 && now < 3000 ? Math.random() * H : -8, r: 1.5 + Math.random() * 3, v: 22 + Math.random() * 34, p: Math.random() * 6 });
  g.fillStyle = '#fff'; g.globalAlpha = 0.85;
  flakes = flakes.filter((f) => { f.y += f.v * dt; f.p += dt; g.beginPath(); g.arc(f.x + Math.sin(f.p) * 14, f.y, f.r, 0, 7); g.fill(); if (f.y < H + 8) return true; if (!snowing) return false; f.y = -8; f.x = Math.random() * W; return true; });
  g.globalAlpha = 1;
  bits = bits.filter((b) => {
    b.vy += 620 * dt; b.vx *= 1 - 1.1 * dt; b.vy *= 1 - 0.9 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt;
    g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.scale(1, Math.cos(b.a * 2.3)); g.fillStyle = b.c; g.fillRect(-b.s / 2, -b.s / 3, b.s, b.s / 1.5); g.restore();
    return b.y < H + 30;
  });
  if (bits.length || flakes.length || snowing) { if (!document.hidden) raf = requestAnimationFrame(frame); }
}
function confetti(n = 110) {
  if (calm.matches) return;
  for (let i = 0; i < n; i++) {
    const L = i % 2, a = (L ? -0.62 : -0.38) * Math.PI + (Math.random() - 0.5) * 0.7, v = 480 + Math.random() * 720;
    bits.push({ x: L ? innerWidth + 8 : -8, y: innerHeight * 0.72, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: Math.random() * 6, w: (Math.random() - 0.5) * 12, s: 9 + Math.random() * 8, c: HUES[Math.floor(Math.random() * 6)] });
  }
  paint();
}

render();
connect();
