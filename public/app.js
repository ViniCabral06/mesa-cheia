'use strict';
/* Impostor na Ceia: o celular de cada pessoa. */

const $ = (q, el = document) => el.querySelector(q);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem('ceia:' + k)); } catch { return null; } },
  set(k, v) { try { v == null ? localStorage.removeItem('ceia:' + k) : localStorage.setItem('ceia:' + k, JSON.stringify(v)); } catch { /* modo privado */ } },
};
const buzz = (p) => { try { navigator.vibrate?.(p); } catch { /* sem vibração */ } };

const IDEAS = ['Panetone', 'Farofa', 'Uva-passa', 'Tio do pavê', 'Amigo secreto', 'Pisca-pisca', 'Rabanada', 'Karaokê', 'Chinelo',
  'Ventilador', 'Piscina', 'Dentista', 'Aeroporto', 'Cachorro', 'Fila do banco', 'Pipoca', 'Violão', 'Elevador', 'Praia', 'Bicicleta',
  'Churrasco', 'Guarda-chuva', 'Novela', 'Feira', 'Casamento', 'Formiga', 'Sorvete', 'Futebol', 'Travesseiro', 'Pastel', 'Lua',
  'Escada', 'Papagaio', 'Micro-ondas', 'Castelo', 'Barbeiro', 'Dinossauro', 'Carnaval', 'Mochila', 'Semáforo', 'Biblioteca', 'Avião'];

const MODES = {
  Rápida: { rounds: 3, words: 2, laps: 1 },
  Clássica: { rounds: 5, words: 3, laps: 2 },
  'Ceia longa': { rounds: 10, words: 5, laps: 2 },
};

/* ---------- estado local ---------- */
const url = new URL(location.href);
const S = {
  st: null, // última visão enviada pelo servidor
  sess: store.get('sess'),
  name: store.get('name') || '',
  code: (url.searchParams.get('s') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4),
  invited: false, busy: false, draft: [], hold: false, peeked: '', pick: null, menu: false, arm: null,
  roll: null, suspense: false, how: false,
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
    if (resuming && S.sess) tell({ t: 'resume', code: S.sess.code, token: S.sess.token });
  };
  ws.onmessage = (e) => { clearTimeout(pongT); pongT = null; hear(JSON.parse(e.data)); };
  ws.onclose = () => { clearTimeout(giveUp); drop(); };
}
function drop() {
  if (parked) return;
  setLost(true);
  S.busy = false;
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
  } else if (m.t === 'hello') {
    S.sess = { code: m.code, token: m.token }; resuming = true;
    store.set('sess', S.sess); store.set('name', S.name);
    history.replaceState(null, '', '/?s=' + m.code);
    S.code = m.code;
    awake();
  } else if (m.t === 'gone') {
    const had = S.st || resuming;
    S.sess = null; resuming = false; S.st = null; S.busy = false; S.menu = false; S.roll = null;
    store.set('sess', null);
    if (m.left) { S.code = ''; S.invited = false; history.replaceState(null, '', '/'); }
    if (m.kicked) toast('Você foi tirado da sala. Dá para entrar de novo.');
    else if (had && !m.left) toast('Essa sala não existe mais.');
    render();
  } else if (m.t === 'error') { S.busy = false; toast(m.text); render(); }
  else if (m.t === 'snow') splat(m.from);
  else if (m.t === 'replaced') { parked = true; over(); }
}

// Coisas que acontecem só quando a fase muda ao vivo (quem está voltando vê direto o resultado)
function changed(prev, m) {
  const key = (x) => `${x.game}:${x.phase}:${x.round}:${x.notice?.id || ''}`;
  if (m.notice && prev && m.notice.id !== prev.notice?.id) toast(m.notice.text);
  if (prev && key(prev) === key(m)) return;
  S.hold = false; S.pick = null; S.arm = null; S.suspense = false; stopRoll();
  if (m.phase === 'writing') S.draft = m.words || store.get('draft:' + m.code + m.game) || [];
  if (!prev || calm.matches) return;
  if (m.phase === 'reveal') buzz(60);
  if (m.phase === 'talk') startRoll(m);
  if (m.phase === 'result') {
    if (prev.phase === 'guess') setTimeout(() => confetti(), 500);
    else {
      S.suspense = true;
      buzz([40, 160, 40, 160, 40, 160, 40]);
      setTimeout(() => { if (!S.suspense) return; S.suspense = false; render(); buzz(200); confetti(); }, 2400);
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
  S.roll = { id: names[(steps) % names.length === 0 ? 1 % names.length : 0], n: 0 };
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
const SHAPES = [
  '<circle cx="30" cy="41" r="24"/>',
  '<path d="M30 14c13 0 17 10 17 22 0 9 3 13 7 18v5H6v-5c4-5 7-9 7-18 0-12 4-22 17-22z"/>',
  '<path d="M30 13l8 16 18 3-13 12 3 18-16-8-16 8 3-18L4 32l18-3z"/>',
  '<path d="M30 13c6 12 23 18 23 32a23 21 0 0 1-46 0c0-14 17-20 23-32z"/>',
];
function orn(p, cls = '') {
  const c = HUES[p.av % 6], s = SHAPES[Math.floor(p.av / 6) % 4];
  return `<svg class="orn ${cls}" viewBox="0 0 60 70" aria-hidden="true"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round" fill="${c}"><path d="M30 13V8a4 4 0 1 1 4-4" fill="none" stroke-linecap="round"/>${s}</g><text x="30" y="51" text-anchor="middle" font-size="25" fill="${INK}">${esc([...p.name][0].toUpperCase())}</text></svg>`;
}
const BOW = `<g fill="#ffc83d" stroke="${INK}" stroke-width="4" stroke-linejoin="round"><path d="M160 44C130 4 88 2 90 24s40 24 70 20z"/><path d="M160 44c30-40 72-42 70-20s-40 24-70 20z"/><rect x="146" y="28" width="28" height="24" rx="8"/></g>`;
const LID = `<svg viewBox="0 0 320 104" aria-hidden="true">${BOW}<rect x="4" y="50" width="312" height="50" rx="8" fill="#ff5a4d" stroke="${INK}" stroke-width="4"/><path d="M140 50h40v50h-40z" fill="#ffc83d" stroke="${INK}" stroke-width="4"/></svg>`;
const BOX = `<svg viewBox="0 0 320 160" preserveAspectRatio="none" aria-hidden="true"><path d="M16 2h288v144a10 10 0 0 1-10 10H26a10 10 0 0 1-10-10z" fill="#ff9dba" stroke="${INK}" stroke-width="4"/><path d="M140 2h40v154h-40z" fill="#ffc83d" stroke="${INK}" stroke-width="4"/></svg>`;
const TREE = `<svg viewBox="0 0 360 400" aria-hidden="true"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round"><path d="M160 345h40v40h-40z" fill="#8a4b2a"/><path d="M180 175L18 340q14 18 30 6 14 18 33 4 14 18 33 3 15 18 33 3 16 17 33 0 16 17 33 0 18 15 33-3 18 15 33-3 18 14 33-4 16 12 30-6z" fill="#127a55"/><path d="M180 95L58 238q14 16 28 4 14 16 31 3 15 16 31 2 16 16 32 0 16 16 32 0 16 14 31-2 17 13 31-3 14 12 28-4z" fill="#17936a"/><path d="M180 28L106 140q12 14 25 4 12 14 25 3 12 13 24 0 12 13 24 0 13 11 25-3 13 10 25-4z" fill="#21aa7c"/><path class="star" d="M180 2l9 19 21 3-15 14 4 21-19-10-19 10 4-21-15-14 21-3z" fill="#ffc83d"/></g></svg>`;
const SPOTS = [[180, 104], [124, 205], [236, 208], [92, 306], [268, 306], [180, 290], [180, 205], [136, 256], [226, 256], [154, 152], [208, 152], [136, 318], [224, 318], [48, 322], [312, 322], [94, 250], [268, 252], [180, 338], [22, 372], [338, 372]];
const PEEKER = `<svg class="peeker" viewBox="0 0 320 250" aria-hidden="true"><g stroke="${INK}" stroke-width="4" stroke-linejoin="round"><path d="M16 112h288v124a10 10 0 0 1-10 10H26a10 10 0 0 1-10-10z" fill="${INK}"/><g class="eyes"><ellipse cx="122" cy="110" rx="27" ry="32" fill="#fff"/><ellipse cx="198" cy="110" rx="27" ry="32" fill="#fff"/><g class="pup" fill="${INK}" stroke="none"><circle cx="122" cy="108" r="13"/><circle cx="198" cy="108" r="13"/></g></g><path d="M16 134h288v102a10 10 0 0 1-10 10H26a10 10 0 0 1-10-10z" fill="#ff9dba"/><path d="M140 134h40v112h-40z" fill="#ffc83d"/><g class="lid"><path d="M160 24c-30-34-70-32-68-12s38 20 68 12z" fill="#ffc83d"/><path d="M160 24c30-34 70-32 68-12s-38 20-68 12z" fill="#ffc83d"/><rect x="4" y="24" width="312" height="46" rx="8" fill="#0f5a41"/><path d="M140 24h40v46h-40z" fill="#ffc83d"/></g></g></svg>`;

/* ---------- peças de tela ---------- */
// tamanho da fonte para uma palavra (ou nome) caber na largura dada, em px
const fit = (s, w, max) => Math.round(Math.max(22, Math.min(max, w / (Math.max(...String(s).split(/\s+/).map((x) => [...x].length)) * 0.62))));
const P = (i) => S.st.players.find((p) => p.id === i) || { id: i, name: 'Quem saiu', av: 2, score: 0 };
const me = () => P(S.st.me);
const isHost = () => S.st.host === S.st.me;
const btn = (a, label, extra = '') => `<button class="btn" data-a="${a}" ${extra}>${label}</button>`;
const wait = (n, one, many) => n === 1 ? one : many.replace('#', n);

function force(label) { // dois toques, para ninguém pular a fase sem querer
  if (!isHost()) return '';
  return `<button class="link" data-key="force" data-a="force">${S.arm === 'force' ? 'Toque de novo para confirmar' : label}</button>`;
}
function crowd(list, mark = true) {
  return `<ul class="crowd">${list.map((p, i) => `<li data-key="c${p.id}" style="--i:${i}"><button data-a="snow" data-id="${p.id}" class="${mark && !p.done ? 'todo' : ''} ${p.on ? '' : 'off'}" aria-label="${p.id === S.st.me ? 'Você' : 'Jogar neve em ' + esc(p.name)}">${orn(p, mark && p.done ? 'hop' : '')}<span>${p.id === S.st.me ? 'Você' : esc(p.name)}</span><small>${!p.on ? 'tela apagada' : mark ? (p.done ? 'pronto' : 'falta') : ''}</small></button></li>`).join('')}</ul>`;
}
function bar() {
  const s = S.st;
  const t = s.phase === 'lobby' || s.phase === 'writing' || s.phase === 'final' ? `Sala ${s.code}` : `Rodada ${s.round} de ${s.cfg.rounds}`;
  return `<header class="bar"><span>${t}</span><button data-a="menu" aria-label="Abrir menu da sala">Menu</button></header>`;
}
const main = (tone, key, body, cta = '', cls = '') => `<main class="s ${cls}" data-tone="${tone}" data-key="${key}">${S.st ? bar() : ''}<div class="body">${body}</div>${cta ? `<div class="cta">${cta}</div>` : ''}</main>`;

function paper(small = false) {
  const s = S.st;
  const imp = s.role === 'impostor';
  const w = imp ? 'Impostor' : s.word;
  // os dois papéis têm a mesma cor e o mesmo desenho: de longe ninguém descobre
  return `<div class="paper"><p>${imp ? 'Você é o' : 'Sua palavra é'}</p><strong style="font-size:${fit(w, small ? 250 : 200, 52)}px">${esc(w)}</strong><p>${imp ? 'Finja que sabe.' : 'Não entregue fácil.'}</p></div>`;
}
const peekBtn = () => S.st.role === 'fora' ? '' : `<button class="link hold" data-key="peek" data-hold>Segure para rever sua palavra</button>`;

/* ---------- telas ---------- */
const HOW = `<ol class="how"><li>Cada um escreve palavras em segredo. Elas vão para o saco e são sorteadas a cada rodada.</li><li>Todos recebem a mesma palavra no presente, menos o impostor.</li><li>Na sua vez, fale em voz alta uma palavra ligada à sua. O impostor disfarça.</li><li>No fim, todos votam em quem parece estar fingindo.</li></ol><p>Acertar o voto vale 1 ponto, e pegar o impostor dá mais 1 para cada um. O impostor que escapa ganha 3. Se for pego mas acertar a palavra, ganha 2.</p>`;

function home() {
  return main('red', 'home', `
    <h1 class="big">Impostor na Ceia</h1>
    <p class="lead">Todo mundo recebe a mesma palavra. Menos um, que precisa fingir.</p>
    ${PEEKER}
    <form data-f="${S.invited ? 'join' : 'create'}" class="form">
      <label for="name">Seu nome</label>
      <input id="name" name="name" maxlength="14" autocomplete="off" autocapitalize="words" enterkeyhint="go" placeholder="Como te chamam" value="${esc(S.name)}">
      <button class="btn" ${S.busy ? 'disabled' : ''}>${S.busy ? 'Entrando…' : S.invited ? `Entrar na sala ${S.code}` : 'Criar uma sala'}</button>
    </form>
    ${S.invited ? '<button class="link" data-a="nocode">Usar outra sala</button>' : `<form data-f="join" class="form row" data-key="joinrow">
      <label for="code">Já tem sala? Digite as 4 letras</label>
      <input id="code" name="code" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" placeholder="ABCD" value="${esc(S.code)}">
      <button class="btn alt" ${S.busy ? 'disabled' : ''}>Entrar</button>
    </form>`}
    <button class="link" data-a="how" aria-expanded="${S.how}">Como se joga</button>
    ${S.how ? `<div class="howbox" data-key="how">${HOW}</div>` : ''}`, '', 'home');
}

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
function lobby() {
  const s = S.st, n = s.players.length, c = s.cfg;
  const total = n * c.words, lack = c.rounds - total;
  const cap = Math.max(1, Math.floor((n - 1) / 2));
  return main('pink', `lobby${s.game}`, `
    <h1 class="code" aria-label="Sala ${s.code}">${[...s.code].map((l, i) => `<span style="--i:${i}">${l}</span>`).join('')}</h1>
    <p class="lead">Entre com essas letras ou aponte a câmera.</p>
    <div class="share"><img src="/qr.svg?u=${encodeURIComponent(invite())}" width="116" height="116" alt="Código QR para entrar na sala"><div>${btn('share', 'Enviar convite')}<p>Dá para sair e voltar a qualquer momento pelo mesmo link.</p></div></div>
    <h2>${n === 1 ? 'Só você na árvore' : `${n} pessoas na árvore`}</h2>
    <div class="tree">${TREE}${s.players.map((p, i) => `<button class="spot ${p.on ? '' : 'off'}" data-key="t${p.id}" data-a="${p.id === s.me ? 'av' : 'snow'}" data-id="${p.id}" style="left:${SPOTS[i][0] / 3.6}%;top:${SPOTS[i][1] / 4}%;--i:${i}" aria-label="${p.id === s.me ? 'Trocar meu enfeite' : 'Jogar neve em ' + esc(p.name)}"><i data-key="a${p.av}">${orn(p)}</i></button>`).join('')}</div>
    <ul class="names">${s.players.map((p) => `<li data-key="n${p.id}" class="${p.on ? '' : 'off'}">${esc(p.name)}${p.id === s.me ? ' (você)' : p.id === s.host ? ' (comanda)' : ''}</li>`).join('')}</ul>
    <p class="note">Toque no seu enfeite para trocar. Toque no dos outros para jogar neve.</p>
    <h2>Como vai ser a partida</h2>
    ${isHost() ? `<div class="modes">${Object.entries(MODES).map(([k, m]) => `<button data-a="mode" data-k="${k}" aria-pressed="${Object.keys(m).every((q) => m[q] === c[q])}">${k}</button>`).join('')}</div>` : ''}
    <ul class="cfg">${stepper('rounds', 'Rodadas', 1, 20)}${stepper('words', 'Palavras que cada um escreve', 1, 10)}${stepper('laps', 'Voltas falando por rodada', 1, 4)}${stepper('impostors', 'Impostores', 1, 3)}
      <li><span>Impostor pego pode chutar a palavra</span>${isHost() ? `<button class="sw" role="switch" data-a="guessopt" aria-checked="${c.guess}" aria-label="Impostor pego pode chutar a palavra"><i></i></button>` : `<b>${c.guess ? 'Sim' : 'Não'}</b>`}</li></ul>
    <p class="note">${lack > 0 ? `Com ${n === 1 ? '1 pessoa' : n + ' pessoas'} dá ${total === 1 ? '1 palavra' : total + ' palavras'} para ${c.rounds} rodadas. As ${lack} que faltam o jogo completa.` : `${total} palavras no saco para ${c.rounds === 1 ? '1 rodada' : c.rounds + ' rodadas'}.`}${c.impostors > cap ? ` Com esse grupo, só ${cap === 1 ? 'cabe 1 impostor' : `cabem ${cap} impostores`}.` : ''}</p>`,
  isHost() ? btn('start', n < 3 ? wait(3 - n, 'Falta 1 pessoa', 'Faltam # pessoas') : 'Começar', n < 3 ? 'disabled' : '') : `<p class="waiting">Esperando ${esc(P(s.host).name)} começar</p>`, 'lobby');
}

function writing() {
  const s = S.st, left = s.players.filter((p) => !p.done).length;
  if (s.words) {
    return main('yellow', `w${s.game}ok`, `<h1 class="big">Palavras no saco!</h1><p class="lead">${wait(left, 'Falta 1 pessoa terminar.', 'Faltam # pessoas terminar.')} Enquanto isso, toque em alguém para jogar neve.</p>${crowd(s.players)}`,
      force('Começar sem esperar') + '<button class="link" data-a="editwords">Mudar minhas palavras</button>');
  }
  const n = s.cfg.words;
  return main('yellow', `w${s.game}`, `<h1 class="big">${n === 1 ? 'Escreva uma palavra' : `Escreva ${n} palavras`}</h1><p class="lead">Coisas que a família toda conhece. Ninguém vê o que você escreveu.</p>
    <form data-f="words" class="form words" id="wf">${Array.from({ length: n }, (_, i) => `<div class="w" data-key="w${i}" style="--i:${i}"><input name="w${i}" data-w="${i}" maxlength="28" autocomplete="off" autocapitalize="sentences" enterkeyhint="${i === n - 1 ? 'done' : 'next'}" aria-label="Palavra ${i + 1}" placeholder="${IDEAS[(i * 7 + 3) % IDEAS.length]}" value="${esc(S.draft[i] || '')}"><button type="button" data-a="idea" data-i="${i}" aria-label="Sugerir uma palavra">Sugerir</button></div>`).join('')}</form>
    <p class="note">${left - 1 <= 0 ? 'Só falta você.' : `${s.players.length - left} de ${s.players.length} já terminaram.`}</p>`,
  `<button class="btn" form="wf">Guardar no saco</button>${force('Começar sem esperar')}`);
}

function reveal() {
  const s = S.st, key = `r${s.game}.${s.round}.${s.notice?.id || ''}`;
  if (s.role === 'fora') return outside(key);
  const mine = P(s.me).done, left = s.players.filter((p) => p.playing && !p.done);
  return main('green', key, `<div class="gift ${S.hold ? 'open' : ''} ${mine ? 'calm' : ''}" data-hold role="button" tabindex="0" aria-label="Segure para ver sua palavra">
      <div class="gtext"><h1 class="big">${mine ? 'Guarde segredo' : 'Segure o presente'}</h1><p>${mine ? wait(left.length, 'Falta 1 pessoa abrir.', 'Faltam # pessoas abrir.') : 'Esconda a tela dos outros antes.'}</p></div>
      ${paper()}<div class="gbox">${BOX}</div><div class="glid">${LID}</div></div>
      ${mine ? `<p class="note mid">Falta: ${left.map((p) => esc(p.name) + (p.on ? '' : ' (tela apagada)')).join(', ')}</p>` : s.nImps > 1 ? `<p class="note mid">Há ${s.nImps} impostores nesta rodada.</p>` : ''}`,
  mine ? force('Seguir sem esperar') : btn('seen', 'Já vi', S.peeked === key ? '' : 'disabled'), 'reveal');
}

function outside(key) {
  return main('green', key + 'f', `<h1 class="big">Você entra na próxima</h1><p class="lead">Esta rodada já tinha começado. Assista, desconfie e jogue neve.</p>${crowd(S.st.players.filter((p) => p.id !== S.st.me), false)}`);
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
    <ul class="crowd vote ${S.pick ? 'has' : ''}">${list.filter((p) => p.id !== s.me).map((p, i) => `<li data-key="v${p.id}" style="--i:${i}"><button data-a="pick" data-id="${p.id}" aria-pressed="${S.pick === p.id}">${orn(p)}<span>${esc(p.name)}</span></button></li>`).join('')}</ul>`,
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
    return main('red', key + 's', `<div class="stage"><div class="parade">${s.order.slice(0, 7).map((i, k) => `<i style="--i:${k}">${orn(P(i))}</i>`).join('')}</div><h1 class="big">${many ? 'Os impostores eram…' : 'O impostor era…'}</h1></div>`);
  }
  const all = s.caught.length === s.imps.length, some = s.caught.length > 0;
  const names = s.imps.map((i) => i === s.me ? 'Você' : P(i).name);
  const title = names.length > 1 ? names.slice(0, -1).join(', ') + ' e ' + names.at(-1) : names[0];
  const last = s.round >= s.cfg.rounds;
  const rank = [...s.players].sort((a, b) => b.score - a.score);
  return main(all ? 'green' : 'red', key, `
    <div class="stage tight"><div class="unmask">${s.imps.map((i, k) => `<i style="--i:${k}">${orn(P(i))}</i>`).join('')}</div>
    <h1 class="big pop" style="font-size:${fit(title, 330, names.length > 1 ? 44 : 68)}px">${esc(title)}</h1>
    <p class="lead">${many ? 'Eram os impostores' : names[0] === 'Você' ? 'Era o impostor' : 'Era o impostor'}${all ? ', e a mesa descobriu.' : some ? '. A mesa pegou só uma parte.' : ', e ninguém pegou.'}${Object.values(s.guesses).some((g) => g.ok) ? ' Mas acertou a palavra!' : ''}</p></div>
    <div class="tag"><p>A palavra era</p><strong style="font-size:${fit(s.word, 280, 44)}px">${esc(s.word)}</strong><p>${s.by ? `escrita por ${esc(s.by)}` : 'sugestão do jogo'}</p></div>
    <h2>Quem acusou quem</h2>
    <ul class="votes">${s.order.map((i) => { const t = s.votes[i]; return `<li data-key="o${i}"><span>${esc(P(i).name)}</span><b class="${t && s.imps.includes(t) ? 'hit' : ''}">${t ? esc(P(t).name) : 'não votou'}</b></li>`; }).join('')}</ul>
    <h2>Placar</h2>
    <ul class="score">${rank.map((p, i) => `<li data-key="s${p.id}" style="--i:${i}">${orn(p)}<span>${esc(p.name)}</span><em>${s.delta[p.id] ? `+${s.delta[p.id]}` : ''}</em><b>${p.score}</b></li>`).join('')}</ul>`,
  isHost() ? btn('next', last ? 'Ver quem ganhou' : 'Próxima rodada') + (last ? '' : `<button class="link" data-key="fin" data-a="finish">${S.arm === 'finish' ? 'Toque de novo para confirmar' : 'Encerrar e ver o pódio'}</button>`) : `<p class="waiting">Esperando ${esc(P(s.host).name)} seguir</p>`, 'result');
}

function final() {
  const s = S.st, rank = [...s.players].sort((a, b) => b.score - a.score), top = rank[0].score;
  const win = rank.filter((p) => p.score === top);
  const title = win.length === 1 ? (win[0].id === s.me ? 'Você venceu!' : `${win[0].name} venceu!`) : 'Empate no topo!';
  const place = (p) => rank.filter((q) => q.score > p.score).length;
  const pod = [rank[1], rank[0], rank[2]].filter(Boolean);
  return main('pink', `f${s.game}`, `<h1 class="big" style="font-size:${fit(title, 350, 60)}px">${esc(title)}</h1><p class="lead">${win.length > 1 ? win.map((p) => esc(p.name)).join(' e ') + ' dividem a estrela.' : 'A estrela da árvore é toda sua, por hoje.'.replace('sua', win[0].id === s.me ? 'sua' : 'de ' + esc(win[0].name))}</p>
    <div class="podium">${pod.map((p) => `<div class="p${place(p)}" data-key="p${p.id}"><div class="who">${orn(p)}<span>${esc(p.name)}</span></div><div class="col"><b>${p.score}</b><small>${p.score === 1 ? 'ponto' : 'pontos'}</small></div></div>`).join('')}</div>
    ${rank.length > 3 ? `<ul class="score">${rank.slice(3).map((p, i) => `<li data-key="s${p.id}" style="--i:${i + 6}">${orn(p)}<span>${esc(p.name)}</span><em></em><b>${p.score}</b></li>`).join('')}</ul>` : ''}`,
  isHost() ? btn('again', 'Jogar de novo') : `<p class="waiting">${esc(P(s.host).name)} pode começar outra</p>`, 'final');
}

const SCREENS = { lobby, writing, reveal, talk, vote, guess, result, final };

/* ---------- camada por cima: menu, espiada, conexão ---------- */
function over() {
  const s = S.st;
  let h = '';
  if (s && s.role && s.role !== 'fora' && ['talk', 'vote'].includes(s.phase)) h += `<div class="peek ${S.hold ? 'open' : ''}" data-key="peek" aria-hidden="${!S.hold}">${paper(true)}</div>`;
  if (s) {
    h += `<div class="sheet ${S.menu ? 'open' : ''}" data-key="sheet" ${S.menu ? '' : 'inert'}><button class="shade" data-a="menu" aria-label="Fechar menu"></button><section role="dialog" aria-label="Menu da sala">
      <h2>Sala ${s.code}</h2><div class="share"><img src="/qr.svg?u=${encodeURIComponent(invite())}" width="96" height="96" alt="Código QR da sala"><div>${btn('share', 'Enviar convite')}</div></div>
      <ul class="people">${s.players.map((p) => `<li data-key="m${p.id}">${orn(p)}<span>${esc(p.name)}<small>${p.id === s.me ? 'você' : p.on ? (p.id === s.host ? 'comanda a sala' : 'na sala') : 'tela apagada ou saiu'}</small></span>${isHost() && p.id !== s.me ? `<button data-a="kick" data-id="${p.id}">${S.arm === 'kick' + p.id ? 'Confirmar' : 'Tirar'}</button>` : ''}</li>`).join('')}</ul>
      <h2>Como se joga</h2>${HOW}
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

function render() {
  const app = $('#app');
  const box = document.createElement('div');
  box.innerHTML = S.st ? SCREENS[S.st.phase]() : home();
  const neu = box.firstElementChild;
  const olds = [...app.children].filter((c) => !c.classList.contains('bye'));
  const old = olds.at(-1);
  if (old && old.dataset.key === neu.dataset.key) patch(old, neu);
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
    const c = getComputedStyle(neu).backgroundColor;
    $('meta[name=theme-color]').content = c;
    document.documentElement.style.backgroundColor = c;
  }
  snowing = !S.st || ['lobby', 'final'].includes(S.st.phase);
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
  how() { S.how = !S.how; },
  nocode() { S.invited = false; S.code = ''; history.replaceState(null, '', '/'); },
  menu() { S.menu = !S.menu; S.arm = null; },
  here() { parked = false; resuming = true; connect(); },
  async share() {
    const link = invite();
    const text = `Vem jogar Impostor na Ceia! Sala ${S.st.code}`;
    if (navigator.share) { try { await navigator.share({ title: 'Impostor na Ceia', text, url: link }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    window.open('https://wa.me/?text=' + encodeURIComponent(`${text}\n${link}`), '_blank', 'noopener');
  },
  step(d) { S.st.cfg = { ...S.st.cfg, [d.k]: Number(d.v) }; tell({ t: 'cfg', cfg: S.st.cfg }); },
  mode(d) { S.st.cfg = { ...S.st.cfg, ...MODES[d.k] }; tell({ t: 'cfg', cfg: S.st.cfg }); },
  guessopt() { S.st.cfg = { ...S.st.cfg, guess: !S.st.cfg.guess }; tell({ t: 'cfg', cfg: S.st.cfg }); },
  av() { tell({ t: 'av' }); },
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
  snow(d, el) { if (d.id !== S.st.me) throwSnow(el, d.id); },
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  if (S.st && lost) return toast('Reconectando, só um instante.');
  A[b.dataset.a](b.dataset, b);
  render();
});
const F = {
  create() {
    if (!S.name.trim()) return need('#name', 'Escreva seu nome primeiro.');
    S.busy = tell({ t: 'create', name: S.name }); if (!S.busy) toast('Sem conexão com o jogo ainda. Tente de novo.');
  },
  join() {
    if (!S.name.trim()) return need('#name', 'Escreva seu nome primeiro.');
    if (S.code.length !== 4) return need('#code', 'O código tem 4 letras.');
    S.busy = tell({ t: 'join', name: S.name, code: S.code }); if (!S.busy) toast('Sem conexão com o jogo ainda. Tente de novo.');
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
    if (S.st.phase === 'reveal') { const k = $('main:not(.bye)').dataset.key; holdT = setTimeout(() => { S.peeked = k; render(); }, 450); }
  }
  render();
}
document.addEventListener('pointerdown', (e) => { if (S.st && e.isPrimary && e.button === 0 && e.target.closest('[data-hold]')) hold(true); });
for (const ev of ['pointerup', 'pointercancel', 'blur']) addEventListener(ev, () => S.hold && hold(false));
document.addEventListener('contextmenu', (e) => { if (e.target.closest('[data-hold],[data-a]')) e.preventDefault(); });

/* ---------- avisos, neve e confete ---------- */
let toastT;
function toast(text) { const t = $('#toast'); t.textContent = text; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); }

function throwSnow(el, target) {
  if (!tell({ t: 'snow', target })) return;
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
