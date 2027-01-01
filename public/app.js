'use strict';
/* Mesa Cheia: o celular de cada pessoa. */

const $ = (q, el = document) => el.querySelector(q);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem('mesa:' + k)); } catch { return null; } },
  set(k, v) { if (EH_TV) return; /* a TV não grava nada neste navegador */ try { v == null ? localStorage.removeItem('mesa:' + k) : localStorage.setItem('mesa:' + k, JSON.stringify(v)); } catch { /* modo privado */ } },
};
const buzz = (p) => { try { navigator.vibrate?.(p); } catch { /* sem vibração */ } };

const MODES = {
  Rápida: { rounds: 3, words: 2, laps: 1 },
  Clássica: { rounds: 5, words: 3, laps: 2 },
  Longa: { rounds: 10, words: 5, laps: 2 },
};

/* ---------- estado local ---------- */
const url = new URL(location.href);
const _admKey = url.searchParams.get('admin') || '';
if (_admKey) { url.searchParams.delete('admin'); history.replaceState(null, '', url.pathname + url.search); }
const S = {
  ver: VER, // a versão desta página, para recarregar se o servidor já for outro
  st: null, // última visão enviada pelo servidor
  adminKey: _admKey, adminTaps: 0,
  tv: EH_TV ? '' : null, // na TV: o código da sala, ou '' esperando alguém digitar
  sess: EH_TV ? null : store.get('sess'), // a TV não usa nem mexe na sessão de quem joga neste navegador
  name: store.get('name') || '',
  code: (url.searchParams.get('s') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4),
  invited: false, busy: false, draft: [], hold: false, peeked: '', pick: null, menu: false, arm: null,
  roll: null, suspense: false, how: false, g: store.get('g'), skin: store.get('skin') || '', lk: store.get('lk') || '', nohat: !!store.get('semChapeu'), closet: false, set: 'Pessoas', shelf: false, val: 5, order: null, drag: null,
};
S.invited = S.code.length === 4;
if (EH_TV && S.invited) S.tv = S.code;
// convite para outra sala vale mais que a sala guardada
let resuming = !!S.sess && (!S.invited || S.sess.code === S.code);

/* ---------- conexão ---------- */
let moved = -1e4, sock, tries = 0, retryT, pongT, lost = false, lostT, parked = false;

function connect() {
  clearTimeout(retryT); clearTimeout(pongT); pongT = null;
  if (S.st) setLost(true);
  if (sock) { sock.onclose = sock.onmessage = sock.onopen = null; try { sock.close(); } catch { /* já fechou */ } }
  const ws = sock = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host);
  const giveUp = setTimeout(() => { if (ws === sock && ws.readyState === 0) drop(); }, 7000);
  ws.onopen = () => {
    clearTimeout(giveUp);
    tries = 0; setLost(false);
    if (S.tv !== null) tvLiga(); else if (pending) tell(pending); else if (resuming && S.sess) resume();
  };
  ws.onmessage = (e) => { clearTimeout(pongT); pongT = null; hear(JSON.parse(e.data)); };
  ws.onclose = () => { clearTimeout(giveUp); drop(); };
}
function resume(full) { // com a cópia cifrada, a sala volta mesmo se o servidor tiver reiniciado
  const b = store.get('copy');
  const mine = b && b.code === S.sess.code ? b : null;
  tell({ t: 'resume', code: S.sess.code, token: S.sess.token, rev: mine?.rev, blob: full ? mine?.blob || '-' : undefined, heard: full ? store.get('heard') || undefined : undefined });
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
const tell = (o) => { if (sock?.readyState === 1) { sock.send(JSON.stringify(S.st?.gente ? { ...o, como: S.st.me } : o)); // como: num celular dividido, quem tocou
 return true; } return false; };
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

// uma recarga só por versão: no meio de uma publicação, a página antiga ainda pode voltar, e ela não pode ficar recarregando sem parar
function jaRecarregou(ver) {
  try { if (sessionStorage.getItem('mesa:ver') === ver) return true; sessionStorage.setItem('mesa:ver', ver); return false; } catch { return true; }
}
function hear(m) {
  if (S.tv !== null) return tvOuve(m);
  if (/^(hello|gone|error)$/.test(m.t)) pending = null;
  if (m.t === 'state') {
    const prev = S.st;
    if (prev && (prev.phase !== m.phase || prev.turn !== m.turn || prev.round !== m.round || prev.game !== m.game)) moved = performance.now();
    S.st = m; S.busy = false;
    abreTelas();
    changed(prev, m);
    rewound(prev, m);
    render();
    mourn(prev, m); // cenas de morte do Cidade Dorme
  } else if (m.t === 'save') store.set('copy', { code: S.sess?.code, rev: m.rev, blob: m.blob });
  else if (m.t === 'heard') store.set('heard', m.blob); // o que esta mesa já ouviu, cifrado: vai junto para a próxima sala
  else if (m.t === 'need') { if (S.sess) resume(true); } else if (m.t === 'hello') {
    if (S.ver && m.ver && S.ver !== m.ver && !jaRecarregou(m.ver)) { // a página é de outra versão: volta para a mesma sala com a nova
      store.set('sess', { code: m.code, token: m.token }); store.set('name', S.name);
      history.replaceState(null, '', '/?s=' + m.code);
      sock.onmessage = null; // as telas daqui podem não conhecer o que vem a seguir
      return location.reload();
    }
    S.ver = m.ver;
    jgZera(); // conexão nova: nenhum joguinho aberto
    S.sess = { code: m.code, token: m.token }; resuming = true;
    store.set('sess', S.sess); store.set('name', S.name);
    history.replaceState(null, '', '/?s=' + m.code);
    S.code = m.code;
    awake();
    if (store.get('dry')) tell({ t: 'dry', v: true });
  } else if (m.t === 'gone') {
    jgZera();
    const had = S.st || resuming;
    S.sess = null; resuming = false; S.st = null; S.busy = false; S.menu = false; stopRoll();
    store.set('sess', null); store.set('copy', null);
    mourn(null, null);
    S.gdJ = S.gdK = null; // o que já aconteceu no Golpe não se repete em quem voltar
    if (m.left) { S.code = ''; S.invited = false; history.replaceState(null, '', '/'); }
    if (m.kicked) toast('Você foi tirado da sala. Dá para entrar de novo.');
    else if (had && !m.left) toast('Essa sala não existe mais.');
    render();
  } else if (m.t === 'error') { S.busy = false; toast(m.text); render(); }
  else if (m.t === 'toss') tossed(m); else if (m.t === 'emote') emoted(m); else if (m.t === 'pics') { Object.assign(PICS, m.pics); render(); } else if (m.t === 'audios') dubChega(m.audios); else if (m.t === 'lib') { LIB = m; render(); }
  else if (m.t === 'esp') jgOuve(m);
  else if (m.t === 'replaced') { parked = true; over(); }
}

// Coisas que acontecem só quando a fase muda ao vivo (quem está voltando vê direto o resultado)
function changed(prev, m) {
  const key = (x) => `${x.game}:${x.phase}:${x.round}:${x.notice?.id || ''}`;
  if (S.adminKey && !m.isAdmin) { const k = S.adminKey; S.adminKey = ''; tell({ t: 'adminAuth', key: k }); }
  if (m.notice && prev && m.notice.id !== prev.notice?.id) {
    if (m.notice.kind) S.aba = null; // a prateleira abre na aba do jogo que a mesa votou
    toast(m.notice.kind ? `A mesa escolheu: ${GAMES[m.notice.kind].name}` : m.notice.text);
  }
  if (m.phase === 'promotor' && !m.eq && m.prom === m.me && m.favor?.length > (prev?.favor?.length || 0)) buzz(60);
  if (m.phase === 'advogado' && m.adv === m.me && m.provas?.length > (prev?.provas?.length || 0)) buzz(60); // caiu mais uma prova
  if (S.show && prev && m.kind !== prev.kind) stopRoll(); // quem comanda trocou com o rolo girando: ele anunciaria o jogo antigo
  if (prev?.phase === 'lobby' && m.phase === 'lobby' && m.sorteio && m.sorteio.id !== prev.sorteio?.id && m.sorteio.kind === m.kind) sorteado(prev, m); // antes do return: o sorteio não muda a fase
  const passou = prev && prev.phase !== 'lobby' && m.gente && (prev.me !== m.me || prev.passa !== m.passa); // o celular trocou de mão
  if (prev && !passou && key(prev) === key(m)) return;
  clearPops(); // o boneco saiu dali
  S.hold = false; S.pick = null; S.picks = []; S.val = 5; S.arm = null; S.fill = null; clearTimeout(fillT); S.suspense = false; S.drag = S.order = S.sel = null; S.closet = S.shelf = false; stopRoll();
  S.prendas = false;
  const kept = !prev && store.get('here'); // recarregou a página: volta também o que ainda não tinha enviado
  if (kept && !m.gente && kept.key === m.code + key(m)) { S.pick = m.players.some((p) => p.id === kept.pick) ? kept.pick : null; S.val = kept.val; S.peeked = kept.peeked; }
  S.jun = S.mostra = null; S.lib = null; S.brief = S.tour = false; document.querySelectorAll('.splat').forEach((x) => x.remove());
  if (prev && prev.phase !== 'lobby' && m.phase === 'lobby') S.tab = 'jogo'; // voltou de um jogo: já abre a escolha do próximo
  if (m.phase === 'writing') S.draft = m.words || store.get('draft:' + m.code + m.game + (m.gente ? m.me : '')) || [];
  if (!prev || (passou && key(prev) === key(m))) return;
  somDaFase(prev, m);
  if (calm.matches) return;
  if (m.phase === 'reveal' || (m.phase === 'ask' && m.giver === m.me)) buzz(60);
  if (startShow(prev, m)) return;
  if (m.phase === 'sorted') setTimeout(() => { if (S.st?.phase === 'sorted' && S.st.all) { buzz(200); confetti(); } }, 500 + m.list.length * 160);
  revelar(prev, m);
  if (m.phase === 'bum') buzz([500, 80, 300]);
  if (m.phase === 'mim_passa' && (m.nextP === m.me || m.cur === m.me)) { buzz([300, 90, 300, 90, 300]); sinal(); } // quem está de costas sente que é a vez
  if (m.kind === 'mimica' && m.modo === 'radio' && m.phase === 'mim_chute') { buzz([300, 90, 300]); sinal(); } // pode abrir os olhos
  if (m.phase === 'provou' && m.ok) setTimeout(() => confetti(), 300);
  if (m.phase === 'ended') { buzz([80, 60, 200]); setTimeout(() => confetti(150), 700); }
  if (m.phase === 'day' && m.news.length) buzz([200, 80, 200]);
  if (m.phase === 'final') setTimeout(() => confetti(180), 900);
}

// o rufar antes de um resultado: a tela de suspense e, depois, a revelação
function revelar(prev, m) {
  if (comSuspense(m.phase)) {
    if (prev.phase === 'guess') setTimeout(() => confetti(), 500);
    else {
      const toca = virou(prev, m); // um aviso no meio refaz o suspense, mas não o rufar
      if (toca) som('suspense');
      S.suspense = true;
      buzz([40, 160, 40, 160, 40, 160, 40]);
      setTimeout(() => { if (!S.suspense) return; S.suspense = false; render(); buzz(200); confetti(); if (toca) som('revela'); }, m.rufa || m.phase === 'rated' ? 1700 : m.phase === 'det_fim' ? 7000 : m.phase === 'ct_match' ? 3600 : 2400);
    }
  }
}

/* ---------- os sons da fase ---------- */
const comSuspense = (phase) => ['result', 'rated', 'tally', 'chosen', 'quoted', 'owned', 'arted', 'exposto', 'campeao', 'tossiu', 'verdade', 'sentenca', 'perola', 'det_fim', 'pal_fim', 'esp_fim', 'mim_fim', 'ct_match', 'dz_fim', ...TU_SUSP, ...NEW_SUSP].includes(phase);
const virou = (prev, m) => prev.phase !== m.phase || prev.round !== m.round || prev.game !== m.game;
// antes do "movimento reduzido": quem não quer animação continua ouvindo, o som só se desliga no mudo
function somDaFase(prev, m) {
  if (virou(prev, m) && m.phase === 'final') som('podio');
  if (virou(prev, m) && m.phase === 'bum') som('estouro');
  // sem animação não há roleta nem suspense: só a revelação
  if (calm.matches && (plan(prev, m) || (virou(prev, m) && prev.phase !== 'guess' && comSuspense(m.phase)))) som('revela');
}

/* ---------- roletas ---------- */
// O servidor já decidiu: aqui a roda ou o rolo só para em cima do resultado, igual para todo mundo.
// Enquanto gira só passam desenhos e rabiscos: nenhum tema, nem pronto nem escrito pela mesa, aparece antes da hora.
const doodle = (d, c) => ({ svg: `<svg class="doodle" viewBox="0 0 200 70" aria-hidden="true"><g fill="${c}" stroke="#0c2e25" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${d}</g></svg>` });
const DOODLES = [
  doodle('<path d="M20 38c9-26 16-26 22-2s14 20 20-4 14-18 20 4 13 20 20-6 13-20 19 4 14 18 20-3 13-16 19 3 9 10 14 2"/>', 'none'),
  doodle('<path d="M100 5l9 20 22 2-17 14 6 22-20-12-20 12 6-22-17-14 22-2z"/>', '#ffc83d'),
  doodle('<path d="M24 24h70M108 24h52M44 48h44M102 48h74"/>', 'none'),
  doodle('<path d="M100 63C62 41 68 12 85 12q10 0 15 11 5-11 15-11c17 0 23 29-15 51z"/>', '#ff9dba'),
  doodle('<path d="M107 4L76 40h20l-8 27 36-38h-21z"/>', '#8fd0f0'),
  doodle('<path d="M22 44c14-30 24-30 22-8s16 14 24-6 16-8 14 6 18 14 24-6 18-10 16 6 18 10 24-6 12-8 16 4"/>', 'none'),
  doodle('<path d="M68 60L62 16l22 18L100 8l16 26 22-18-6 44z"/>', '#ff5a4d'),
];
let rollT, calaGiro;
function plan(prev, m) {
  const who = (id) => id === m.me ? 'Você!' : m.players.find((p) => p.id === id)?.name;
  const all = m.order || m.players.filter((p) => p.playing).map((p) => p.id);
  const wheel = (ask, id, sub, ids = all) => ({ kind: 'wheel', ids, id, ask, end: who(id), sub });
  const reel = (ask, items, end, last = end) => ({ kind: 'reel', ask, items, end, last });
  const fresh = !prev || prev.phase !== m.phase || prev.round !== m.round || prev.game !== m.game;
  const count = (o) => Object.values(m.votes || {}).filter((v) => v === o).length;
  switch (m.phase) {
    case 'verdict': return m.out && !m.judged && upNow() && wheel('A mesa decidiu…', m.out, 'sai do jogo', [...m.alive, m.out]);
    case 'defense': return upNow() && wheel('Quem vai se explicar?', m.accused, 'vai se defender', m.alive);
    case 'reveal': return fresh && reel(m.kind === 'cidade' || m.kind === 'infiltrado' ? 'Sorteando os papéis' : 'Sorteando a palavra e o impostor', DOODLES, 'É segredo!', '?');
    case 'talk': return fresh && m.turn === 0 && wheel('Quem começa?', m.order[0], 'começa a rodada');
    case 'ask': return wheel('Quem recebe a nota?', m.giver, m.giver === m.me ? 'a nota é sua' : 'recebe a nota', [...m.order, m.giver].sort());
    case 'play': return fresh && wheel('Quem começa?', m.order[0], 'começa perguntando');
    case 'likely': return reel('Quem é mais provável de…', DOODLES, 'Saiu!', m.q);
    case 'choose': if (m.target) return wheel('Quem a mesa vai adivinhar?', m.target, m.target === m.me ? 'a mesa vai ler a sua mente' : 'é o alvo da vez');
      return m.q ? reel('Eu nunca…', DOODLES, 'Saiu!', m.q) : reel(asks(m.worse), DOODLES, 'Saiu!', m.opts.join(' ou ').length > 40 ? 'Essa é difícil…' : m.opts.join(' ou '));
    case 'result': return prev.phase !== 'guess' && wheel(m.imps.length > 1 ? 'Um dos impostores é…' : 'O impostor é…', m.imps[0], 'estava fingindo');
    case 'rated': return reel('A nota era…', [3, 8, 1, 10, 6, 2, 9, 4, 7, 5], `Nota ${m.note}!`, m.note);
    case 'tally': return m.top.length === 1 && wheel('A mesa decidiu…', m.top[0], 'levou essa', m.players.filter((p) => p.playing).map((p) => p.id));
    case 'chosen': {
      if (m.target) { const his = m.votes[m.target], hit = Object.keys(m.votes).filter((i) => i !== m.target && m.votes[i] === his).length; return !!his && reel(m.target === m.me ? 'Você escolheu…' : `${who(m.target)} escolheu…`, [m.opts[0], m.opts[1]], hit ? `${hit} ${hit === 1 ? 'acertou' : 'acertaram'}!` : 'Ninguém acertou!', m.opts[his === 'a' ? 0 : 1]); }
      const x = count('a'), y = count('b');
      if (m.q) return reel('Quantos já fizeram?', [2, 0, 4, 1, 3, 5], x ? `${x} de ${x + y}` : 'Ninguém!', x);
      return reel(m.worse ? 'Para a mesa, o pior é…' : 'A mesa prefere…', [m.opts[0], m.opts[1]], x === y ? 'Empate!' : 'Deu maioria!', x === y ? 'Empate' : m.opts[x > y ? 0 : 1]);
    }
  }
}
const SPIN = 3300, HOLD = 1300;
function startShow(prev, m, p = plan(prev, m)) {
  if (!p) return false;
  if (p.kind === 'wheel') {
    let ids = p.ids.includes(p.id) ? p.ids : [...p.ids, p.id];
    while (ids.length < 6) ids = [...ids, ...ids.slice(0, p.ids.length)]; // mesa pequena: as pessoas se repetem na roda
    const deg = 360 / ids.length;
    p.ids = ids;
    p.to = 2160 - ids.indexOf(p.id) * deg + (Math.random() - 0.5) * deg * 0.6;
  } else {
    const strip = [];
    while (strip.length < 20) strip.push(...p.items);
    p.strip = [...strip.slice(0, 20), p.last, p.items.find((t) => t !== p.last) ?? ''];
  }
  p.key ||= `show${m.game}.${m.phase}.${m.round}.${m.notice?.id || ''}`;
  S.show = p;
  const ticks = []; // a vibração acompanha a roda perdendo velocidade
  for (let t = 0, gap = 55; t < SPIN - 300; t += gap + 10, gap *= 1.11) ticks.push(10, Math.round(gap));
  buzz(ticks);
  calaGiro = som('giro', ticks);
  rollT = setTimeout(() => {
    p.done = true; buzz(160); som('revela'); render(); sparks(innerWidth / 2, innerHeight * 0.45);
    rollT = setTimeout(() => {
      S.show = null; render();
      if (['result', 'rated', 'tally', 'chosen'].includes(m.phase)) confetti();
      else if (m.phase === 'reveal' || (m.phase === 'ask' && m.giver === m.me)) buzz(60);
    }, HOLD);
  }, SPIN + 450);
  return true;
}
function sorteado(prev, m) { // o servidor já escolheu o jogo: aqui só o rolo, e nada começa sozinho
  const nome = GAMES[m.kind].name, on = m.players.filter((p) => p.on).length;
  S.aba = null; // a prateleira abre na aba do sorteado
  stopRoll();
  if (calm.matches) { toast(`Sorteado: ${nome}`); som('revela'); return; }
  const outros = Object.keys(GAMES).filter((k) => k !== m.kind && minDe(k) <= on).map((k) => GAMES[k].name).sort(() => Math.random() - 0.5);
  startShow(prev, m, { kind: 'reel', key: `sorteio${m.sorteio.id}`, ask: 'O que a mesa vai jogar?', items: outros.length ? outros : DOODLES, end: nome, last: nome, sub: 'saiu no sorteio' });
}
function stopRoll() { clearTimeout(rollT); calaGiro?.(); calaGiro = null; S.show = null; } // quem pula não fica ouvindo os estalos
const RAYS = `<svg class="rays" viewBox="-100 -100 200 200" aria-hidden="true"><g fill="#fff">${Array.from({ length: 12 }, (_, i) => `<path d="M0 0L-13-100H13z" transform="rotate(${i * 30})"/>`).join('')}</g></svg>`;
const BULB = (x, y, i, r) => `<circle class="bulb ${i % 2 ? 'odd' : ''}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`;
function wheelArt(p) {
  const n = p.ids.length, half = Math.PI / n, R = 128, at = (a, r) => `${(150 + r * Math.sin(a)).toFixed(1)} ${(150 - r * Math.cos(a)).toFixed(1)}`;
  const y = n > 8 ? 54 : 62, w = Math.min(84, 2 * (150 - y) * Math.sin(half) * 1.12); // y: centro do rosto na fatia de cima
  const slices = p.ids.map((id, i) => {
    const c = n % 6 === 1 && i === n - 1 ? 2 : i % 6;
    return `<g transform="rotate(${(i * 360 / n).toFixed(2)} 150 150)"><path d="M150 150L${at(-half, R)}A${R} ${R} 0 0 1 ${at(half, R)}z" fill="${HUES[c]}"/>${orn(P(id), '', true).replace(/class="[^"]*"(?:\s+data-p="[^"]*")?\s+viewBox="[^"]*"/, `viewBox="0 -8 80 72" x="${(150 - w / 2).toFixed(1)}" y="${(y - w * 0.45).toFixed(1)}" width="${w.toFixed(1)}" height="${(w * 0.9).toFixed(1)}"`)}</g>`;
  }).join('');
  const bulbs = Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * 2 * Math.PI; return BULB(150 + 139 * Math.sin(a), 150 - 139 * Math.cos(a), i, 5); }).join('');
  return `<svg class="wheel" viewBox="0 -14 300 316" aria-hidden="true"><circle cx="150" cy="150" r="148" fill="#d3222a" stroke="${INK}" stroke-width="4"/><g class="turning" style="--to:${p.to.toFixed(1)}deg" stroke="${INK}" stroke-width="3">${slices}</g>${bulbs}<circle cx="150" cy="150" r="17" fill="#ffc83d" stroke="${INK}" stroke-width="4"/><path class="needle" d="M132-10h36l-18 42z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></svg>`;
}
function reelArt(p) {
  const cell = (t) => t && t.svg ? t.svg : esc(t);
  const size = (t) => t && t.svg ? 20 : typeof t === 'number' || String(t).length < 3 ? 76 : String(t).length > 64 ? 14 : String(t).length > 42 ? 17 : String(t).length > 28 ? 21 : String(t).length > 11 ? 26 : fit(t, 230, 38);
  const lamps = `<div class="lamps">${'<i></i>'.repeat(9)}</div>`;
  return `<div class="slot">${lamps}<div class="glass"><ul style="--n:${p.strip.length - 2}">${p.strip.map((t, i) => `<li class="${i === p.strip.length - 2 ? 'hit' : ''}" style="font-size:${size(t)}px">${cell(t)}</li>`).join('')}</ul></div>${lamps}</div>`;
}
function show() {
  const p = S.show, text = p.done ? p.end : p.ask;
  return main(p.kind === 'wheel' ? 'sky' : 'pink', p.key, `<div class="stage show ${p.done ? 'done' : ''}" data-key="stage">
    <h1 class="big ${p.done ? 'pop' : ''}" data-key="${p.done ? 'e' : 'a'}" style="font-size:${fit(text, 340, p.done ? 64 : 42)}px">${esc(text)}</h1>
    <div class="ring" data-key="ring">${RAYS}${p.kind === 'wheel' ? wheelArt(p) : reelArt(p)}</div>
    ${p.kind === 'wheel' ? `<div class="won" data-key="${p.done ? 'w1' : 'w0'}">${p.done ? orn(P(p.id)) : ''}</div>` : ''}
    <p class="lead" data-key="${p.done ? 's1' : 's0'}">${p.done ? p.sub || '' : ''}</p></div>`, '<button class="link" data-a="skip">Pular</button>', 'talk');
}

/* ---------- desenhos ---------- */
const INK = '#0c2e25';
const HUES = ['#ff5a4d', '#ffc83d', '#ffffff', '#8fd0f0', '#ff9dba', '#4fbf86'];
const SKIN = ['#f8d3b4', '#e0a878', '#b0733f', '#7a4a2b', '#fde6d3', '#4f2e1c']; // sorteio usa as 4 primeiras; as outras são só para escolher
const HAIR = ['#2b1a12', '#8a4b22', '#e9b23f', '#4a4f55', '#d9572b', '#e8e8e8', '#ff6fa5', '#3b7dd8'];
// visual em 4 algarismos: pele, cabelo, corte e roupa
const lookOf = (p) => {
  if (/^\d{4}$/.test(p.lk || '')) { const [s, h, c, r] = [...p.lk].map(Number); return [s % SKIN.length, h % HAIR.length, c % 4, r % HUES.length]; }
  const v = p.av || 0, cut = v % 4, q = Math.floor(v / 4);
  return [q % 4, (q + cut) % 4, cut, (v + q) % 6];
};
const LOOK = [['Cor da pele', () => SKIN], ['Cor do cabelo', () => HAIR], ['Corte', () => [0, 1, 2, 3]], ['Roupa', () => HUES]];
function dots(p, rows = [0, 1, 2, 3]) { // bolinhas para montar o boneco
  // fantasia pronta: só aparece o que ela deixa mudar (pele se não tem a própria, cabelo e corte se mostra o cabelo; a roupa é sempre a dela)
  const z = p.skin && (SKINS[p.skin] || FACES[p.skin]);
  if (z) rows = rows.filter((k) => (k === 0 ? !z.s : k === 1 || k === 2 ? z.h : false));
  if (!rows.length) return '';
  const on = lookOf(p);
  return `<div class="dots">${rows.map((k) => `<div role="radiogroup" aria-label="${LOOK[k][0]}"><span>${LOOK[k][0]}</span><p>${LOOK[k][1]().map((c, i) => `<button type="button" role="radio" data-a="dot" data-k="${k}" data-v="${i}" aria-checked="${on[k] === i}" aria-label="${LOOK[k][0]} ${i + 1}" ${k === 2 ? 'class="cut"' : `style="--c:${c}"`}>${k === 2 ? orn({ ...p, skin: '', lk: `${on[0]}${on[1]}${i}${on[3]}`, nohat: true }, '', true) : ''}</button>`).join('')}</p></div>`).join('')}</div>`;
}
function orn(p, cls = '', face = false) { // face: só a cabeça, para a roda
  const g = p.g === 'f' ? 'f' : 'm', [sk, hr, cut, rp] = lookOf(p);
  const hair = HAIR[hr], [back, front] = CUTS[g][cut], tone = SKIN[sk], z = SKINS[p.skin] || FACES[p.skin];
  const open = `<svg class="orn ${cls}"${p.id ? ` data-p="${p.id}"` : ''} viewBox="0 0 80 88" aria-hidden="true"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">`;
  const neck = (c) => `<path d="M32 54h16v10c-3 5-13 5-16 0z" fill="${c}"/>`, head = (c) => `<ellipse cx="40" cy="39" rx="19" ry="21" fill="${c}"/>`;
  if (z) {
    const c = z.s || tone;
    return `${open}${z.k}${z.h ? `<g fill="${hair}">${back}</g>` : ''}${face ? '' : `<path d="${BODY}" fill="${z.b}"/>${neck(c)}<g clip-path="url(#torso)">${z.t}</g><path d="${BODY}" fill="none"/>`}${head(c)}${z.h ? `<g fill="${hair}">${front}</g>` : ''}${z.f}${z.m}${z.e}${z.x}${face ? '' : z.a}</g></svg>`;
  }
  // nohat: na escolha do corte o chapéu esconderia o cabelo
  const hat = p.nohat ? '' : REVEILLON ? CONE : NATAL ? `<path d="M19 27C20 8 34-2 52 2c9 2 14 10 15 20l-8-6c2 4 2 7 2 11z" fill="#d3222a"/><rect x="16" y="22" width="48" height="10" rx="5" fill="#fff"/><circle cx="67" cy="23" r="6" fill="#fff"/>` : '';
  return `${open}<g fill="${hair}">${back}</g>${face ? '' : `<path d="${BODY}" fill="${HUES[rp]}"/>${neck(tone)}`}${head(tone)}<g fill="${hair}">${front}</g>${hat}<path d="M35 ${cut === 3 && g === 'm' ? 52 : 49}q5 5 10 0" fill="none"/></g><circle class="ol" cx="33" cy="41" r="2.6" fill="${INK}"/><circle class="ol" cx="47" cy="41" r="2.6" fill="${INK}"/></svg>`;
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
  cidade: { name: 'Cidade Dorme', line: 'O clássico Lobisomem: papéis secretos, noites e votações.', art: `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><rect x="4" y="4" width="56" height="56" rx="12" fill="#1b2550"/><path d="M42 10a13 13 0 1 0 10 21 12 12 0 0 1-10-21z" fill="#ffc83d"/><path d="M8 58V42l10-9 10 9v16zM28 58V46h26v12z" fill="#ff5a4d"/></g><path d="M15 45h6v6h-6zM34 50h5v4h-5zM44 50h5v4h-5z" fill="#ffc83d"/></svg>`,
    how: ['Cada um recebe um papel secreto. O bando se conhece e quer dominar a cidade.', 'De noite, todos tocam em alguém no celular, sem precisar fechar os olhos. O bando ataca: cada um vê na hora quem o outro quer. Quem tem poder investiga, protege ou envenena. Os cidadãos vigiam alguém.', 'De dia, cada um vê a sua pista: se a pessoa vigiada saiu de casa. O diário de quem morreu também aparece. Contem o que viram (o bando vai mentir) até a maioria querer votar.', 'O mais votado se defende em voz alta, e a mesa julga: culpado ou inocente. Depois anoitece de novo, até um lado vencer.', 'A cidade vence se tirar todo o bando. O bando vence quando for metade dos vivos.'], pts: 'Cada pessoa do lado que venceu ganha 2 pontos, e mais 1 se chegou viva ao fim. Quem é o bobo ganha 4 se for votado para sair.' },
  impostor: { name: 'Impostor', line: 'Todos sabem a palavra. Menos um.', art: `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><rect x="9" y="28" width="46" height="30" rx="4" fill="#ff9dba"/><path d="M27 28h10v30H27z" fill="#ffc83d"/><path d="M4 12l54-6 1 12-54 6z" fill="#ff5a4d"/></g><circle cx="21" cy="40" r="4" fill="${INK}"/><circle cx="43" cy="40" r="4" fill="${INK}"/></svg>`,
    how: ['A cada rodada o jogo sorteia uma palavra, escrita em segredo pela mesa ou tirada dos temas marcados.', 'Todos recebem a mesma palavra no presente, menos o impostor.', 'Na sua vez, fale em voz alta uma palavra ligada à sua. O impostor disfarça.', 'Com 4 pessoas ou mais, dá para escrever o que você falou e rever depois. Quem comanda também pode anotar pelos outros. A cada volta completa, a mesa escolhe: mais uma rodada de palavras ou seguir para a votação.', 'No fim, todos votam em quem parece estar fingindo.', 'No modo Palavra parecida, o impostor recebe outra palavra, próxima da mesa, e ninguém é avisado: nem ele.'], pts: 'Acertar o voto vale 1 ponto (com 2 impostores ou mais, cada um acusa essa quantidade de pessoas e ganha 1 por acerto), e pegar o impostor dá mais 1 para cada um. O impostor que escapa ganha 3. Se for pego mas acertar a palavra, ganha 2.' },
  nota: { name: 'Nota Secreta', line: 'Um carro nota 3? Descubra a nota pelas respostas.', art: `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M32 48L4 48A28 28 0 0 1 18 24z" fill="#ff5a4d"/><path d="M32 48L18 24a28 28 0 0 1 28 0z" fill="#ffc83d"/><path d="M32 48L46 24a28 28 0 0 1 14 24z" fill="#4fbf86"/><path d="M29 48l14-20-7 23z" fill="${INK}"/><circle cx="32" cy="48" r="6" fill="#fff"/></g></svg>`,
    how: ['Uma pessoa recebe uma nota de 1 a 10 e guarda segredo.', 'Cada um inventa a sua pergunta: um carro com essa nota, um filme, alguém da mesa. Sem ideia? Peça uma dica, que sai dos temas marcados.', 'Ela responde com algo que, na opinião dela, vale aquela nota.', 'Depois cada um aponta no mostrador a nota que acha que é.'], pts: 'Na mosca vale 3 pontos, errar por um vale 2 e por dois vale 1. Quem deu as pistas ganha 1 por pessoa que chegou perto, até 3.' },
  quemsou: { name: 'Quem Sou Eu?', line: 'A mesa toda sabe quem você é. Você, não.', art: `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><circle cx="32" cy="38" r="21" fill="#e0a878"/><rect x="13" y="5" width="38" height="24" rx="5" fill="#fff"/><path d="M27 49q5 4 10 0" fill="none"/></g><text x="32" y="25" text-anchor="middle" font-size="22" fill="${INK}">?</text><circle cx="24" cy="40" r="3" fill="${INK}"/><circle cx="40" cy="40" r="3" fill="${INK}"/></svg>`,
    how: ['O jogo sorteia um personagem para cada pessoa, escrito pela mesa ou tirado dos temas marcados. Nunca um que ela mesma escreveu.', 'Você vê o personagem de todo mundo, menos o seu.', 'Na sua vez (45 segundos), faça uma pergunta de sim ou não. Se a resposta for sim, você continua, até 5 perguntas seguidas.', 'Dicas aparecem cedo: 1ª letra na 2ª volta, tamanho na 3ª, última letra na 4ª. Dá para pedir antes.', 'Quem já acertou ajuda os outros: avisa se a pergunta esquentou ou esfriou.', 'Na aba Minhas dicas, cada um pode anotar o que já descobriu. Só a própria pessoa vê.'], pts: 'O primeiro a descobrir ganha 3 pontos, o segundo 2, e os outros 1.' },
  provavel: { name: 'Mais Provável', line: 'Quem daqui faria isso? A mesa decide.', art: `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><rect x="4" y="34" width="17" height="24" rx="3" fill="#8fd0f0"/><rect x="23" y="12" width="18" height="46" rx="3" fill="#ffc83d"/><rect x="43" y="24" width="17" height="34" rx="3" fill="#ff9dba"/></g><circle cx="28.500" cy="24" r="2.500" fill="${INK}"/><circle cx="36" cy="24" r="2.500" fill="${INK}"/></svg>`,
    how: ['O jogo sorteia uma situação, como dormir no meio do filme. Ela vem do que a mesa escreveu ou dos temas marcados.', 'Todos votam em segredo em quem da mesa mais combina. Vale votar em si.', 'O resultado aparece de uma vez, e o mais votado pode confessar (+1 ponto de coragem!) ou gritar que é calúnia.', 'Quem for eleito sem empate leva o título, que volta no fim da partida.'], pts: 'Quem votou com a maioria ganha 1 ponto. O mais votado ganha +1 se confessar!' },
  nunca: { name: 'Eu Nunca', line: 'Já fez ou nunca fez? A mesa descobre.', art: `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M12 12h34l-4 46H16z" fill="#8fd0f0"/><path d="M14 30h30l-2.500 28H16z" fill="#ff5a4d"/><path d="M36 26L50 4" fill="none" stroke-width="5" stroke-linecap="round"/></g></svg>`,
    how: ['O jogo sorteia uma confissão, como “eu nunca dormi no cinema”. Ela vem do que a mesa escreveu ou dos temas marcados.', 'Na mesma tela, marque se já fez ou nunca fez e chute quantas pessoas da mesa já fizeram.', 'O resultado acende o holofote em quem surpreendeu para contar a história, enquanto a mesa reage ao vivo.'], pts: 'Acertar quantos já fizeram vale 2 pontos. Errar por uma pessoa vale 1.' },
  ...NEW_GAMES,
  isso: { name: 'Isso ou Aquilo', line: 'O que essa pessoa escolheria? A mesa adivinha.', art: `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M5 10h30L25 54H5z" fill="#ffc83d"/><path d="M41 10h18v44H31z" fill="#8fd0f0"/></g></svg>`,
    how: ['O jogo sorteia duas opções, da biblioteca ou escritas pela mesa. A pergunta diz se é para marcar o que a pessoa prefere ou o que é pior.', 'A cada rodada, uma pessoa é o alvo e escolhe em segredo. Os outros podem fazer 1 pergunta antes de apostar (normal +1, ou “Certeza!” +2 / −1).', 'No resultado, o alvo se explica e a mesa reage ao vivo. Quem comanda pode trocar pelo modo Maioria.'], pts: 'Quem adivinha ganha 1 ponto (+2 se marcou Certeza, −1 se errar). O alvo ganha 2 se surpreender mais da metade da mesa.' },
};

/* ---------- peças de tela ---------- */
// tamanho da fonte para uma palavra (ou nome) caber na largura dada, em px
const fit = (s, w, max) => Math.round(Math.max(22, Math.min(max, w / (Math.max(...String(s).split(/\s+/).map((x) => [...x].length)) * 0.62))));
const roomy = (s, w, h, max) => Math.min(fit(s, w, max), Math.round(Math.sqrt((w * h) / (0.6 * [...String(s)].length)))); // frase longa: cabe também na altura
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
  return `${ammo()}<ul class="crowd">${list.map((p, i) => `<li data-key="c${p.id}" style="--i:${i}"><button data-a="toss" data-id="${p.id}" class="${mark && !p.done ? 'todo' : ''} ${p.on ? '' : 'off'}" aria-label="${p.id === S.st.me ? 'Você' : 'Jogar em ' + esc(p.name)}">${orn(p, mark && p.done ? 'hop' : '')}<span>${you(p.id)}</span><small>${!p.on ? 'tela apagada' : mark ? (p.done ? 'pronto' : 'falta') : ''}</small></button></li>`).join('')}</ul>${S.st.phase === 'chosen' ? '' : '<button class="link left" data-a="closet">Trocar minha fantasia</button>'}`;
}
const chosenOne = (id) => S.pick === id || !!S.picks?.includes(id);
/* ---------- prateleira: os jogos em abas, para ninguém se perder rolando ---------- */
// um jogo pode estar em mais de uma aba. Jogo novo que ninguém classificou aparece em Todos
const ABAS = {
  misterio: ['Mistério', 'Papéis secretos, pistas e desconfiança.', ['cidade', 'impostor', 'golpe', 'infiltrado', 'detetive', 'crime', 'traco', 'prefeito', 'quiz', 'fio']],
  palavra: ['Palavras', 'Dicas, adivinhação e rapidez.', ['quemsou', 'proibida', 'tempos', 'agentes', 'queimada', 'bomba', 'impostor', 'nota', 'stop', 'linha', 'prefeito', 'nalata']],
  zoeira: ['Zoeira', 'Para rir, mentir e passar vergonha.', ['stop', 'central', 'contatinho', 'querendo', 'tribunal', 'perolas', 'mentira', 'duvido', 'vaca', 'corrida', 'maisuma', 'boi']],
  turma: ['Turma', 'Quem conhece quem de verdade?', ['provavel', 'nunca', 'isso', 'maria', 'dupla', 'disse', 'ordem', 'chave', 'verdades']],
  palco: ['Palco', 'Desenho, mímica e apresentação.', ['desenho', 'mimica', 'palestra', 'especialista', 'traco', 'tempos', 'dublagem']],
  times: ['Times', 'A mesa se divide em equipes.', ['agentes', 'codigo', 'proibida', 'tempos', 'infiltrado', 'surpresa', 'tribunal', 'central']],
  um: ['Um celular', 'O celular passa de mão em mão. Com a TV ligada, ela mostra os resultados.', ['impostor', 'provavel', 'nunca', 'isso', 'disse', 'mentira', 'querendo', 'maria', 'dupla', 'queimada', 'nota', 'ordem', 'quemsou', 'chave', 'agentes', 'prefeito', 'linha', 'proibida', 'tempos', 'bomba', 'mimica', 'palestra', 'especialista', 'perolas', 'traco', 'vaca', 'duvido', 'tribunal', 'stop', 'verdades', 'desenho', 'crime', 'boi', 'maisuma', 'corrida', 'codigo', 'fio', 'contatinho', 'dublagem']],
  estrada: ['Estrada', 'Para jogar no carro, até sem internet.', []],
  todos: ['Todos', '', null],
};
const minDe = (k) => k === 'infiltrado' && S.st?.cfg?.times2 ? 6 : T_MIN[k] || 3;
const dividido = () => S.st.players.some((p) => p.dono), servePassar = (k) => !dividido() || ABAS.um[2].includes(k);
const abaDe = (k) => S.st && dividido() ? 'um' : Object.keys(ABAS).find((a) => ABAS[a][2]?.includes(k)) || 'todos';
const ESTRADA_ART = '<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#0c2e25" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path d="M4 60L24 8h16l20 52z" fill="#4a5a63"/><path d="M32 12v7M32 27v9M32 45v12" stroke="#fff" stroke-width="4"/><path d="M17 50v-9q0-4 4-4l4-9q1-2 4-2h8q3 0 4 2l4 9q4 0 4 4v9z" fill="#e23b3b"/><path d="M26 37l3-7h9l3 7z" fill="#d9f1fb"/><path d="M22 44h3M41 44h3" stroke="#ffc83d" stroke-width="4"/></g></svg>';
const estradaCard = () => `<a class="rack topo estrada" data-key="estrada" href="/estrada${S.st ? '?v=' + S.st.code : ''}">${ESTRADA_ART}<span><b>Modo Estrada</b><small>11 jogos de viagem que funcionam sem internet</small></span></a>`;
function prateleira(item, cls = '') { // item(k, jogo) desenha um jogo; as abas são as mesmas em todo lugar
  const cur = ABAS[S.aba] ? S.aba : S.st ? abaDe(S.st.kind) : 'misterio', n = S.st?.players.length || 0;
  const l = (ABAS[cur][2] || Object.keys(GAMES).sort((a, b) => GAMES[a].name.localeCompare(GAMES[b].name))).filter((k) => GAMES[k]);
  return `<div class="abas" role="tablist" data-key="abas">${Object.entries(ABAS).filter(([k]) => k !== (S.st && dividido() ? 'estrada' : 'um')).map(([k, a]) => `<button type="button" role="tab" data-a="aba" data-k="${k}" aria-selected="${cur === k}">${a[0]}</button>`).join('')}</div>
    <div data-key="pr${cur}" class="prat"><p class="note">${ABAS[cur][1] || `${l.length} jogos em ordem alfabética.`}</p>${cur === 'estrada' ? estradaCard() + '<p class="note">Carro Vermelho, Minha Cor, Vaca do Meu Lado, Bingo da Estrada, Caçada, Alfabeto, Pôquer de Placa, Palpite, Palavra da Placa, Cantoria e Três Rápidas. Cada pessoa abre no próprio celular, ou usem um só.</p>' : `<ul class="games ${cls}">${l.map((k) => item(k, GAMES[k], n && n < minDe(k) ? `<em class="precisa">a partir de ${minDe(k)}</em>` : '')).join('')}</ul>`}</div>`;
}
const ballot = (list) => `<ul class="crowd vote ${S.pick || S.picks?.length ? 'has' : ''}">${list.map((p, i) => `<li data-key="v${p.id}" style="--i:${i}"><button data-a="pick" data-id="${p.id}" aria-pressed="${chosenOne(p.id)}">${orn(p)}<span>${you(p.id)}</span></button></li>`).join('')}</ul>`;
const scores = (delay = 0) => S.st.whole ? versus() : `<ul class="score">${[...S.st.players].sort((a, b) => b.score - a.score).map((p, i) => `<li data-key="s${p.id}" style="--i:${i + delay}">${orn(p)}<span>${esc(p.name)}</span><em>${S.st.delta?.[p.id] ? (S.st.delta[p.id] > 0 ? '+' : '−') + Math.abs(S.st.delta[p.id]) : ''}</em><b>${p.score}</b></li>`).join('')}</ul>`;
function onward() { // rodapé dos resultados
  const s = S.st, last = s.round >= s.rounds;
  if (!isHost()) return `<p class="waiting">Esperando ${esc(P(s.host).name)} seguir</p>`;
  if (s.more && s.phase === 'owned') return btn('next', 'Próxima resposta');
  return btn('next', last ? 'Ver quem ganhou' : 'Próxima rodada') + (last ? '' : `<button class="link" data-key="fin" data-a="finish">${S.arm === 'finish' ? 'Toque de novo para confirmar' : 'Encerrar e ver o pódio'}</button>`);
}
const suspense = (ids, text) => `<div class="stage"><div class="parade">${ids.slice(0, 7).map((i, k) => `<i style="--i:${k}">${orn(P(i))}</i>`).join('')}</div><h1 class="big">${text}</h1></div>`;
function bar() {
  const s = S.st;
  const t = s.aberto && ['lance', 'denuncia', 'mais_escolhe', 'ct_desfile'].includes(s.phase) ? `Vez de ${esc(P(s.me).name)}` : s.vez && s.voltas && /^cas_/.test(s.phase) ? `Rodada ${s.vez} de ${s.voltas}` : s.kind === 'cidade' && cityPhase(s.phase) ? `${s.phase === 'night' ? 'Noite' : 'Dia'} ${s.day}` : s.kind === 'cidade' && s.phase !== 'lobby' ? GAMES.cidade.name : ['lobby', 'writing', 'final', 'play', 'tutorial'].includes(s.phase) ? (s.phase === 'lobby' ? `Sala ${s.code}` : GAMES[s.kind].name) : s.kind === 'desenho' ? (['phrase', 'draw', 'tell'].includes(s.phase) ? stepNo() : GAMES.desenho.name) : s.kind === 'golpe' && s.rounds === 1 ? 'Golpe' : s.kind === 'codigo' ? s.extra ? 'Rodada extra' : `Rodada ${s.n}/${s.de}` : ['proibida', 'tempos', 'linha', 'corrida', 'boi', 'verdades', 'nalata', 'quiz', 'fio'].includes(s.kind) ? GAMES[s.kind].name : s.sides ? `Rodada ${s.round}/${s.rounds}` : `Rodada ${s.round} de ${s.rounds}`;
  const mine = s.sides && s.phase !== 'lobby' && meuT(); // nos jogos de times, a bolinha lembra a sua cor
  const menu = '<button data-a="menu" aria-label="Abrir menu da sala">Menu</button>', daMao = s.gente && !s.junto && !s.aberto && !s.testa && !['lobby', 'final', 'tutorial'].includes(s.phase); // no celular dividido, com uma pessoa só
  return `<header class="bar"><span>${mine ? `<i class="meu" style="${corT(mine)}" role="img" aria-label="Seu time: ${nomeT(mine)}"></i>` : ''}${t}</span><nav>${daMao ? `<b>Com ${esc(P(s.me).name)}</b>` : s.passa ? menu : `${isHost() && s.phase !== 'lobby' ? '<button data-a="shelf">Jogos</button>' : isHost() ? '' : '<button data-a="tour">Jogos</button>'}${s.junto || s.aberto || s.testa ? '' : '<button data-a="closet">Fantasias</button>'}${menu}`}</nav></header>`;
}
const skipBtn = () => `<button class="link pula" data-key="pula" data-a="pular">${S.arm === 'pular' ? 'Toque de novo para sortear outra' : 'Essa já saiu? Pular'}</button>`; // só host e co-anfitrião recebem
const adminBar = () => S.st?.isAdmin ? `<div class="admin-bar" data-key="adm"><b>Admin (${S.st.botCount || 0} bots)</b><button data-a="admAdd" data-n="1">+1 Bot</button><button data-a="admAdd" data-n="3">+3 Bots</button><button data-a="admAuto" aria-pressed="${!!S.st.botAuto}">Auto: ${S.st.botAuto ? 'ON' : 'OFF'}</button><button data-a="admClear">Limpar</button></div>` : '';
const main = (tone, key, body, cta = '', cls = '') => { if (S.st?.espia) cta = btn('espiou', 'Decorei'); return `<main class="s ${cls}" data-tone="${FESTA && (!S.st || ['lobby', 'final'].includes(S.st.phase)) ? tomFesta(tone) : tone}" data-key="${key}">${!S.st?.rew && (!S.st || ['lobby', 'final'].includes(S.st.phase)) ? CEU : ''}${S.st ? bar() : ''}${adminBar()}<div class="body">${S.st && S.st.phase !== 'lobby' && !S.show && !S.st.folga && jgPode() ? jgFaixa() : ''}${body}${S.st?.pula && !S.show ? skipBtn() : ''}</div>${cta ? `<div class="cta">${cta}</div>` : ''}</main>`; };

// a mesa pode escrever “impostor” como palavra: aí ela vai entre aspas e o papel diz que a pessoa não é
const isImp = (w) => /impost[oô]r/i.test(w || '');
const quoted = (w) => isImp(w) ? `“${w}”` : w;
function secret() { // o que o papel do presente mostra para mim
  const s = S.st;
  if (NEW_SECRET[s.kind]) return NEW_SECRET[s.kind]();
  if (s.kind === 'cidade') return citySecret();
  if (TU_KINDS.includes(s.kind)) return turmaSecret();
  if (s.kind === 'infiltrado') return s.role && s.role !== 'fora' ? spySecret() : null;
  if (s.kind === 'ordem') return s.num ? ['Seu número é', String(s.num), `1: ${s.lo}. 100: ${s.hi}.`] : null;
  if (s.kind === 'nota') return s.note ? ['Sua nota é', String(s.note), 'numa escala de 1 a 10'] : null;
  if (s.role === 'impostor') return ['Você é o', 'Impostor', 'Finja que sabe.'];
  if (s.word && s.twin) return ['Sua palavra é', s.word, 'Alguém recebeu outra. Pode ser você!'];
  return s.word ? ['Sua palavra é', quoted(s.word), isImp(s.word) ? 'É só a palavra. Você NÃO é o impostor!' : 'Não entregue fácil.'] : null;
}
function paper(small = false) {
  // os papéis têm sempre a mesma cor e o mesmo desenho: de longe ninguém descobre
  const [a, w, b] = secret();
  return `<div class="paper"><p>${a}</p><strong style="font-size:${w.length < 3 ? 84 : fit(w, small ? 250 : 200, 52)}px">${esc(w)}</strong><p>${b}</p></div>`;
}
const gift = (title, text, calmly) => `<div class="gift ${S.hold ? 'open' : ''} ${calmly ? 'calm' : ''}" data-hold role="button" tabindex="0" aria-label="Segure para espiar"><div class="gtext"><h1 class="big">${title}</h1><p>${text}</p></div>${paper()}<div class="gbox">${BOX}</div><div class="glid">${LID}</div></div>`;
const peekBtn = (t = 'Segure para rever sua palavra') => secret() && !S.st.junto ? `<button class="link hold" data-key="peek" data-hold>${t}</button>` : '';
const rules = (k) => falta(k) ? `<p class="note">Abrindo as regras. ${telaAviso(k)}</p>` : `<button class="btn alt tsee" data-a="solo" data-k="${k}">Ver o tutorial</button><ol class="how">${GAMES[k].how.map((t) => `<li>${t}</li>`).join('')}</ol><p>${GAMES[k].pts}</p>`;

/* ---------- entrada ---------- */
function home() {
  return main('red', 'home', `
    <h1 class="big">Mesa Cheia</h1>
    <p class="lead">${REVEILLON ? `Feliz ${ANO}! ` : ''}Jogos para a mesa toda, cada um no seu celular ou todos em um só.</p>
    ${HERO}
    <form data-f="${S.invited ? 'join' : 'create'}" class="form" data-key="enter">
      <label for="name">Seu nome</label>
      <input id="name" name="name" maxlength="14" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="Como te chamam" value="${esc(S.name)}">
      <div class="looks" role="radiogroup" aria-label="Seu boneco">${[['f', 'Mulher', 26], ['m', 'Homem', 5]].map(([g, l, av]) => `<button type="button" role="radio" data-a="gender" data-g="${g}" aria-checked="${S.g === g}">${orn({ g, av, lk: S.lk, nohat: S.nohat })}<span>${l}</span></button>`).join('')}</div>
      ${S.g ? dots({ g: S.g, av: S.g === 'f' ? 26 : 5, lk: S.lk }, [0, 1]) : ''}
      <button class="btn" ${S.busy ? 'disabled' : ''}>${S.busy ? 'Entrando…' : S.invited ? `Entrar na sala ${S.code}` : 'Criar uma sala'}</button>
    </form>
    ${S.invited ? '<button class="link" data-a="nocode">Usar outra sala</button>' : `<form data-f="join" class="form row" data-key="joinrow">
      <label for="code">Já tem sala? Digite as 4 letras</label>
      <input id="code" name="code" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" placeholder="ABCD" value="${esc(S.code)}">
      <button class="btn alt" ${S.busy ? 'disabled' : ''}>Entrar</button>
    </form>`}
    <a class="link" data-key="virartv" href="/tv">Usar esta tela como TV</a>
    ${estradaCard()}
    <h2>Jogos da mesa</h2>
    ${prateleira((k, g) => `<li data-key="h${k}"><div>${g.art}<span><b>${g.name}</b>${g.line}</span></div></li>`)}`, '', 'home');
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
// o endereço curto da TV, para quem comanda: vem do endereço público do servidor
const comoTv = () => `<p class="note" data-key="comotv">Na TV ou no computador, abra <b>${esc(invite().replace(/^https?:\/\//, '').replace(/\/?\?s=.*$/, ''))}/tv</b> e digite <b>${S.st.code}</b>.</p>`;
// Cada um se vê embaixo. A lista vem em sentido horário: o próximo fica à esquerda, como na mesa de verdade.
function ring() {
  const ids = S.order || S.st.players.map((p) => p.id), k = Math.max(0, ids.indexOf(S.st.me));
  return [...ids.slice(k), ...ids.slice(0, k)];
}
const spot = (k, n) => { const a = ((90 + (k * 360) / n) * Math.PI) / 180; const r = n > 13 ? 62 : 42; return [50 + 40 * Math.cos(a), r + 12 + r * Math.sin(a)]; }; // mesa cheia fica mais comprida
function table() {
  const s = S.st, ids = ring(), n = ids.length, boss = isHost();
  const w = n <= 8 ? 19 : n <= 13 ? 15 : 12;
  return `<div class="table ${n > 13 ? 'many' : ''}" data-key="table" style="--w:${w}"><div class="wood"></div>
    <button class="dir ${s.cfg.dir === -1 ? 'back' : ''}" data-a="dir" ${boss ? '' : 'disabled'} aria-label="Sentido da vez: ${s.cfg.dir === 1 ? 'horário' : 'anti-horário'}"><svg viewBox="0 0 120 120" aria-hidden="true"><g fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M22 74A41 41 0 0 1 92 35"/><path d="M98 46a41 41 0 0 1-70 39"/><path d="M95 18l-2 18-18-1M25 102l2-18 18 1"/></g></svg><span>${s.cfg.dir === 1 ? 'Horário' : 'Anti-horário'}</span></button>
    ${ids.map((i, k) => {
    const p = P(i), d = S.drag?.id === i, [x, y] = d ? [S.drag.x, S.drag.y] : spot(k, n), mine = i === s.me;
    return `<button class="seat ${p.on ? '' : 'off'} ${d ? 'drag' : ''} ${boss && !mine ? 'mov' : ''}" data-key="t${i}" data-a="${mine ? 'closet' : 'toss'}" data-id="${i}" style="--x:${x.toFixed(2)};--y:${y.toFixed(2)};--i:${k}" aria-label="${mine ? 'Escolher minha fantasia' : esc(p.name)}"><i data-key="a${p.g}${p.av}${p.skin}">${orn(p)}</i><span ${s.sides ? `class="tm" style="${corT(p.tm)}"` : ''}>${mine ? 'Você' : esc(p.name)}</span></button>`;
  }).join('')}</div>`;
}
// tipos de grupo: decidem os temas prontos, as sugestões e as dicas de todos os jogos
function packs() {
  const s = S.st, on = s.cfg.packs, all = s.packs || [];
  return `<h2>Quem está na mesa?</h2>${isHost() ? `<div class="modes chips" role="group" aria-label="Quem está na mesa?">${all.map(([k, n]) => `<button data-key="pk${k}" data-a="pack" data-k="${k}" aria-pressed="${on.includes(k)}">${n}</button>`).join('')}</div><p class="note">Marque quantos quiser. Os temas prontos, as sugestões e as dicas combinam com o grupo, em todos os jogos.</p>` : `<p>Temas para: <b>${all.filter(([k]) => on.includes(k)).map(([, n]) => n).join(', ')}</b></p>`}`;
}
function options() {
  const s = S.st, c = s.cfg, n = s.players.length, R = stepper('rounds', 'Rodadas', 1, 20);
  if (NEW_OPTIONS[s.kind]) return NEW_OPTIONS[s.kind](R);
  if (s.kind === 'cidade') return cityOptions();
  if (T_KINDS.includes(s.kind)) return teamOptions();
  if (Z_KINDS.includes(s.kind)) return zoaOptions(R);
  if (F_KINDS.includes(s.kind)) return festaOptions(R);
  if (s.kind === 'contatinho') return ctOptions(R);
  if (TU_KINDS.includes(s.kind)) return tuOptions(R);
  if (s.kind === 'golpe') return golpeOptions();
  if (NEW_GAMES[s.kind]) return newOptions(R);
  const sw = (k, label) => `<li><span>${label}</span>${isHost() ? `<button class="sw" role="switch" data-a="flip" data-k="${k}" aria-checked="${c[k]}" aria-label="${label}"><i></i></button>` : `<b>${c[k] ? 'Sim' : 'Não'}</b>`}</li>`;
  if (s.kind === 'nota') return `<ul class="cfg">${sw('todos', 'Todo mundo recebe a nota uma vez')}${c.todos ? '' : R}${stepper('asks', 'Perguntas antes do chute', 1, 8)}</ul><p class="note">${c.todos ? `São ${n} rodadas, uma para cada pessoa.` : c.rounds >= n ? `Com ${c.rounds} rodadas, todo mundo recebe a nota pelo menos uma vez.` : `Para todo mundo receber a nota uma vez, use ${n} rodadas.`} Cada um inventa as próprias perguntas. Para quem ficar sem ideia, a dica sai dos temas marcados acima.</p>`;
  if (s.kind === 'quemsou') return `<ul class="cfg">${sw('write', 'A mesa escreve os personagens')}${c.write ? stepper('words', 'Personagens que cada um escreve', 1, 10) : ''}${sw('dica', 'Dicas para quem demorar')}</ul><p class="note">${!c.write ? 'Ninguém escreve nada: os personagens saem dos temas marcados acima.' : `${n * c.words > n ? `São ${n * c.words} personagens para ${n} pessoas. Os que sobram ninguém fica sabendo.` : 'Aumente para sobrar personagem e ninguém saber quais entraram.'} Você nunca recebe um que escreveu.`}</p>`;
  if (s.kind === 'isso') {
    const pick = (v, t, sub) => `<button data-a="own" data-v="${v ? 1 : ''}" aria-pressed="${!!c.own === v}" ${isHost() ? '' : 'disabled'}><b>${t}</b>${sub}</button>`;
    return `<h2>De onde vêm os dilemas?</h2><div class="source" role="group" aria-label="De onde vêm os dilemas?">${pick(false, 'Aleatórios', 'O jogo sorteia, ninguém escreve')}${pick(true, 'A mesa escreve', 'Cada um inventa ou escolhe na biblioteca')}</div>
      <ul class="cfg">${sw('alvo', 'A mesa adivinha a escolha de alguém')}${R}${c.own ? stepper('words', 'Dilemas que cada um escreve', 1, 10) : ''}</ul><p class="note">${c.own ? 'O que faltar vem dos temas marcados acima.' : 'Os dilemas saem dos temas marcados acima. Marque mais de um para misturar.'}</p>`;
  }
  if (s.kind !== 'impostor') {
    const sum = n * c.words;
    return `<ul class="cfg">${R}${sw('write', 'A mesa escreve os temas')}${c.write ? stepper('words', 'Temas que cada um escreve', 1, 10) : ''}</ul><p class="note">${!c.write ? 'Ninguém escreve nada: o jogo sorteia dos temas marcados acima.' : sum > c.rounds ? `${sum} temas para ${c.rounds === 1 ? '1 rodada' : c.rounds + ' rodadas'}: ninguém sabe quais vão sair.` : sum === c.rounds ? 'Vai usar todos os temas. Aumente para ter surpresa.' : 'O que faltar vem dos temas marcados acima.'}</p>`;
  }
  if (c.twin) return `<ul class="cfg">${sw('twin', 'Palavra parecida')}${R}${n < 4 ? stepper('laps', 'Voltas falando por rodada', 1, 4) : ''}${stepper('impostors', 'Impostores', 1, 3)}${sw('guess', 'Impostor pego pode chutar a palavra')}</ul><p class="note">A mesa recebe uma palavra, como Praia, e o impostor recebe outra, como Piscina. Ninguém sabe quem é, nem ele. As palavras são do jogo: ninguém escreve.</p>`;
  const total = n * c.words, lack = c.rounds - total, cap = Math.max(1, Math.floor((n - 1) / 2));
  return `${isHost() ? `<div class="modes">${Object.entries(MODES).map(([k, m]) => `<button data-a="mode" data-k="${k}" aria-pressed="${Object.keys(m).every((q) => m[q] === c[q])}">${k}</button>`).join('')}</div>` : ''}
    <ul class="cfg">${sw('twin', 'Palavra parecida')}${R}${sw('write', 'A mesa escreve as palavras')}${c.write ? stepper('words', 'Palavras que cada um escreve', 1, 10) : ''}${n < 4 ? stepper('laps', 'Voltas falando por rodada', 1, 4) : ''}${stepper('impostors', 'Impostores', 1, 3)}
      ${sw('guess', 'Impostor pego pode chutar a palavra')}</ul>
    <p class="note">${!c.write ? 'Ninguém escreve nada: as palavras saem dos temas marcados acima.' : `${lack > 0 ? `Com ${n === 1 ? '1 pessoa' : n + ' pessoas'} dá ${total === 1 ? '1 palavra' : total + ' palavras'} para ${c.rounds} rodadas. ${lack === 1 ? 'A que falta' : `As ${lack} que faltam`} o jogo tira dos temas marcados acima.` : `${total} palavras no sorteio para ${c.rounds === 1 ? '1 rodada' : c.rounds + ' rodadas'}.`} O impostor nunca pega uma palavra que ele escreveu.`}${c.impostors > cap ? ` Com esse grupo, só ${cap === 1 ? 'cabe 1 impostor' : `cabem ${cap} impostores`}.` : ''}</p>`;
}
/* ---------- um celular só: quem não tem aparelho joga neste ---------- */
// quem comanda cala a mesa inteira: todos os celulares e a TV
const semSom = () => isHost() ? `<div class="line emoset" data-key="semsom"><span>Mesa sem som<small>Cala todos os celulares e a TV</small></span><button class="sw" role="switch" aria-checked="${!!S.st.cfg.silencio}" aria-label="Mesa sem som" data-a="silencio"><i></i></button></div>` : S.st.cfg.silencio ? '<p class="note" data-key="semsom">Quem comanda deixou a mesa sem som.</p>' : '';
function semCelular() {
  const s = S.st, l = s.players.filter((p) => p.dono === s.me);
  return `<div class="semcel" data-key="semcel"><h2>Alguém sem celular?</h2><p>Joga neste aqui: o celular passa de mão em mão e cada um vê só o seu.</p>
    ${l.length ? `<ul>${l.map((p) => `<li data-key="sc${p.id}">${orn(p)}<b>${esc(p.name)}</b><button class="link" data-a="solta" data-id="${p.id}">${S.arm === 'solta' + p.id ? 'Toque de novo' : 'Tirar'}</button></li>`).join('')}</ul>` : ''}
    <form data-f="adota" class="form"><label for="sc">Nome</label><input id="sc" name="sc" maxlength="14" autocomplete="off" autocapitalize="words" enterkeyhint="done" placeholder="Quem vai jogar aqui">
      <div class="looks">${[['f', 'Mulher', 26], ['m', 'Homem', 5]].map(([g, t, av]) => `<button type="button" data-a="adota" data-g="${g}" aria-label="Pôr na mesa: ${t.toLowerCase()}">${orn({ g, av, lk: '' })}<span>${t}</span></button>`).join('')}</div></form></div>`;
}
function cortina() {
  const s = S.st, p = P(s.passa), n = s.gente.filter((i) => P(i).playing).length, de = s.gente.filter((i) => P(i).done && P(i).playing).length, nome = esc(p.name);
  const sub = s.testa ? `${nome} encosta o celular na testa, sem olhar. Os outros respondem.` : `${de && de < n && UM_TODOS.includes(s.phase) ? `${de} de ${n} já ${de === 1 ? 'foi' : 'foram'}. ` : ''}${s.phase === 'cod_chute' ? 'O time inteiro olha junto. O outro time, não.' : 'Os outros não olham.'}`;
  return main('night', `passa${s.game}.${s.round}.${s.phase}.${p.id}`, `<div class="stage">${bust(p, 'passa' + p.id, true)}<p class="lead">Passe o celular para</p><h1 class="big pop" style="font-size:${fit(p.name, 340, 76)}px">${nome}</h1><p>${sub}</p></div>`, btn('peguei', s.testa ? 'Está na testa' : `Sou ${nome}`));
}
// as fases em que todos do aparelho passam um por um: só nelas a contagem quer dizer alguma coisa
const UM_TODOS = ['reveal', 'more', 'vote', 'likely', 'choose', 'quote', 'confess', 'whose', 'inventa', 'escolhe', 'completa', 'prefere', 'mar_escreve', 'dup_escreve', 'quei_dica', 'hint', 'veto', 'aposta', 'duelo', 'pre_papel', 'pre_voto', 'lin_poe', 'per_resp', 'tra_ver', 'tra_voto', 'sera', 'juri', 'sto_escolhe', 'sto_escreve', 'ver_escreve', 'phrase', 'draw', 'tell', 'art', 'cri_ficha', 'cri_pista', 'cri_voto', 'boi_escolhe', 'cor_aposta', 'fio_ve', 'ct_idade', 'ct_escolhe', 'dz_vota', 'dub_grava', 'dub_vota'];
function testa() { // Quem Sou Eu? num celular só: a tela é de quem está de frente para quem pergunta
  const s = S.st, p = P(s.testa), nome = s.names[s.testa];
  return main('yellow', `testa${s.game}.${s.turn}`, `${s.ms !== undefined ? cron() : ''}<div class="stage testa"><p class="lead">${esc(p.name)} é</p><h1 class="big" data-key="n" style="font-size:${roomy(nome, 320, innerHeight < 700 ? 130 : 220, 96)}px">${esc(nome)}</h1><p>${s.streak ? `Sim! Pergunte de novo (${s.streak} de 5).` : `${esc(p.name)} pergunta, e os outros respondem só sim ou não.`}</p></div>`,
    `<div class="duo3"><button class="btn" data-a="sim">Sim, continua</button><button class="btn alt" data-key="passa" data-a="passa">${S.arm === 'passa' + s.turn ? 'Toque de novo para passar' : 'Não, passa a vez'}</button></div><button class="btn alt" data-key="found" data-a="found">${S.arm === 'found' + s.turn ? 'Toque de novo: acertou mesmo' : `${esc(p.name)} acertou!`}</button>`);
}

function lobby() {
  NEW_SALA[S.st.kind]?.();
  const s = S.st, n = s.players.length, boss = isHost(), G = GAMES[s.kind], min = s.kind === 'infiltrado' ? (s.cfg.times2 ? 6 : 4) : (T_MIN[s.kind] || 3), on = s.kind === 'cidade' ? s.players.filter((p) => !p.cafe).length : n;
  const tab = boss ? S.tab || 'mesa' : S.tab === 'mesa' || !S.tab ? 'mesa' : 'jogo', tabs = boss ? [['mesa', 'Mesa'], ['jogo', 'Jogo'], ['ajustes', 'Ajustes']] : [['mesa', 'Mesa'], ['jogo', 'Jogo']];
  const how = `<button class="link left" data-a="how" aria-expanded="${S.how}">${S.how ? 'Fechar' : `Como se joga ${G.name}`}</button>${S.how ? `<div class="howbox" data-key="how">${rules(s.kind)}</div>` : ''}`;
  const setup = falta(s.kind) ? `<p class="note" data-key="abre">Abrindo os ajustes. ${telaAviso(s.kind)}</p>` : `<div class="opts" data-key="o${s.kind}">${s.sides && boss ? teamBox() : ''}${T_NOPACK.includes(s.kind) || s.kind === 'cidade' || s.kind === 'ordem' || s.kind === 'desenho' || (s.kind === 'disse' && s.cfg.fonte === 'mesa') || (s.kind === 'impostor' && s.cfg.twin) ? '' : packs()}${options()}</div>`;
  const box = {
    mesa: () => `<div class="room"><img src="/qr.svg?u=${encodeURIComponent(invite())}" width="96" height="96" alt="Código QR para entrar na sala"><div><h1 class="code" data-a="adminTap" aria-label="Sala ${s.code}">${[...s.code].map((l, i) => `<span style="--i:${i}">${l}</span>`).join('')}</h1>${btn('share', 'Enviar convite')}</div></div>
      <button class="rack topo" data-key="fanttopo" data-a="closet"><span class="trio">${orn(P(s.me))}${orn({ skin: 'aranha', name: '' })}</span><span><b>Fantasias e visual</b><small>Escolha seu boneco antes de começar</small></span></button>
      ${boss ? comoTv() : ''}${jgPode() ? jgFaixa() : ''}
      <h2>${n === 1 ? 'Só você na mesa' : `${n} pessoas na mesa`}</h2>
      <p>${boss ? 'Arraste cada um para o seu lugar.' : `${esc(P(s.host).name)} arruma os lugares.`}</p>
      ${table()}
      ${boss && n > 1 ? `<button class="link left" data-key="cobtn" data-a="menu">${s.co ? `Co-anfitrião: ${esc(P(s.co).name)}. Trocar` : 'Escolher um co-anfitrião'}</button>` : s.co ? `<p class="note">Co-anfitrião: ${esc(you(s.co))}</p>` : ''}
      ${n > 1 ? ammo() : ''}${s.sides ? teamBox() : ''}${semSom()}${semCelular()}
      <div class="racks"><button class="rack prack" data-key="prack" data-a="prendas">${TOAST}<span><b>Prendas</b>${s.prendas.on ? 'Ligadas' : 'Desligadas'}</span></button></div>`,
    jogo: () => boss ? `<h2>Escolha o jogo</h2><button class="btn alt" data-key="sorteia" data-a="sorteia">Sortear um jogo</button>${prateleira((k, g, x) => `<li data-key="g${k}"><button data-a="kind" data-k="${k}" aria-pressed="${s.kind === k}">${g.art}<b>${g.name}</b>${x}</button></li>`, 'grid')}<p class="picked" data-key="pk${s.kind}"><b>${G.name.replace(/([^?])$/, '$1.')}</b> ${G.line}</p>${how}`
      : `<ul class="games"><li><div>${G.art}<span><b>${G.name}</b>${G.line}</span></div></li></ul><button class="btn alt tourb" data-a="tour">Conhecer os outros jogos</button>${how}${setup}`,
    ajustes: () => `<p class="picked"><b>${G.name}</b></p>${setup}`,
  }[tab]();
  const lack = on < min, play = !servePassar(s.kind) ? btn('start', 'Este jogo pede um celular para cada', 'disabled') : falta(s.kind) ? btn('start', `Abrindo ${G.name}`, 'disabled') : btn('start', lack ? wait(min - on, 'Falta 1 pessoa', 'Faltam # pessoas') : `Jogar ${G.name}`, lack ? 'disabled' : '');
  return main('pink', `lobby${s.game}`, `<div class="tabs" role="tablist" data-key="tabs" style="--n:${tabs.length}">${tabs.map(([k, t]) => `<button role="tab" data-a="tab" data-k="${k}" aria-selected="${tab === k}">${t}</button>`).join('')}</div><div class="tabbox" data-key="tb${tab}">${box}</div>`,
  !boss ? `<p class="waiting">Esperando ${esc(P(s.host).name)} começar</p>` : tab === 'mesa' ? `<button class="btn" data-key="pickgame" data-a="tab" data-k="jogo">Escolher o jogo</button>` : (tab === 'jogo' ? `<button class="btn alt gear" data-key="adj" data-a="tab" data-k="ajustes"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="15" cy="7" r="3" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="9" cy="17" r="3" fill="none" stroke="currentColor" stroke-width="3"/></svg>Configurar</button>` : '') + play, 'lobby');
}

/* ---------- Impostor ---------- */
const WRITING = {
  impostor: { one: 'Escreva uma palavra', many: 'Escreva # palavras', lead: 'Coisas que a mesa toda conhece. Ninguém vê o que você escreveu.', max: 28 },
  quemsou: { one: 'Escreva um personagem', many: 'Escreva # personagens', lead: 'Famosos, personagens ou gente que a mesa conhece. Vão para outras pessoas, nunca para você.', max: 28 },
  provavel: { one: 'Quem é mais provável de…', many: 'Quem é mais provável de…', lead: 'Complete a frase. Ninguém sabe quem escreveu.', max: 70 },
  nunca: { one: 'Eu nunca…', many: 'Eu nunca…', lead: 'Complete a frase. Ninguém sabe quem escreveu.', max: 70 },
  isso: { one: 'Isso ou aquilo?', many: 'Isso ou aquilo?', max: 50 },
  chave: { one: 'Escreva um competidor', many: 'Escreva # competidores', lead: 'Filmes, séries, comidas, músicas ou o que a mesa quiser no Mata-mata!', max: 36 },
  tempos: { one: 'Escreva uma carta', many: 'Escreva # cartas', lead: 'Pessoas, coisas, frases ou piadas da turma. Tudo vai para o monte e volta nos três tempos.', max: 40 },
};
/* Isso ou Aquilo: duas opções separadas e a pergunta. Circula como "A ¦ B" ou "pior ¦ A ¦ B" */
const asks = (worse) => worse ? 'O que é pior?' : 'O que você prefere?', askOf = (name, worse) => worse ? `O que é pior para ${esc(name)}?` : `O que ${esc(name)} prefere?`;
function dil(t) {
  if (t && typeof t === 'object') return t;
  const l = String(t || '').split('¦').map((x) => x.trim()), p = l.length > 2 && l[0] === 'pior', [a = '', b = ''] = p ? l.slice(1) : l;
  return { a, b, p };
}
const undil = (d) => `${d.p ? 'pior ¦ ' : ''}${d.a.replace(/¦/g, ' ')} ¦ ${d.b.replace(/¦/g, ' ')}`;
const duos = () => Array.from({ length: S.st.cfg.words }, (_, i) => ({ a: '', b: '', p: false, ...dil(S.draft[i]) }));
function setDuo(i, d) {
  S.draft = duos(); Object.assign(S.draft[i], d); S.fill = null;
  store.set('draft:' + S.st.code + S.st.game + (S.st.gente ? S.st.me : ''), S.draft);
}
function duoCards() {
  return duos().map((d, i, all) => `<fieldset class="duo2" data-key="d${i}" style="--i:${i}"><legend>${all.length > 1 ? `Dilema ${i + 1}` : 'Seu dilema'}</legend>
    <div class="ask2" role="group" aria-label="Pergunta">${[false, true].map((p) => `<button type="button" data-a="duoAsk" data-i="${i}" data-v="${p ? 1 : ''}" aria-pressed="${d.p === p}">${asks(p)}</button>`).join('')}</div>
    <label class="isso"><span>Isso</span><input data-duo="${i}" data-s="a" maxlength="50" autocomplete="off" autocapitalize="sentences" enterkeyhint="next" placeholder="Escreva a 1ª opção" value="${esc(d.a)}"></label>
    <i>ou</i>
    <label class="aquilo"><span>Aquilo</span><input data-duo="${i}" data-s="b" maxlength="50" autocomplete="off" autocapitalize="sentences" enterkeyhint="${i === all.length - 1 ? 'done' : 'next'}" placeholder="Escreva a 2ª opção" value="${esc(d.b)}"></label>
    <button type="button" class="link" data-a="lib" data-i="${i}">Escolher um pronto na biblioteca</button></fieldset>`).join('');
}
let LIB = null;
const libList = () => LIB?.key === S.st.game + S.st.kind ? LIB.packs : null;
function library() { // folha com perguntas prontas, por tema; cada pessoa recebe uma parte diferente
  const L = libList(), t = L?.find((x) => x.k === S.lib.tab) || L?.[0], duo = S.st.kind === 'isso', mine = duo ? duos().map(undil) : S.draft;
  return `<h2>${duo ? 'Biblioteca de dilemas' : 'Quem é mais provável de…'}</h2><p>Toque para usar${S.st.cfg.words > 1 ? ` no ${duo ? 'dilema' : 'campo'} ${S.lib.i + 1}` : ''}. Só você recebeu estas opções: não leia em voz alta.</p>${!t ? '<p class="waiting">Abrindo…</p>' : `
    <div class="sets" role="tablist">${L.map((x) => `<button role="tab" data-a="libTab" data-k="${x.k}" aria-selected="${x === t}">${x.name}</button>`).join('')}</div>
    <ul class="shelf2" data-key="l${t.k}">${t.list.map((x, i) => { const got = mine.includes(x); if (!duo) return `<li><button data-a="libPick" data-n="${i}" ${got ? 'disabled' : ''}>${got ? '<small>Você já escolheu</small>' : ''}<span>${esc(x)}</span></button></li>`; const d = dil(x); return `<li><button data-a="libPick" data-n="${i}" ${got ? 'disabled' : ''}><small>${got ? 'Você já escolheu' : asks(d.p)}</small><span>${esc(d.a)}</span><em>ou</em><span>${esc(d.b)}</span></button></li>`; }).join('')}</ul>`}
    <div class="dock"><button class="btn" data-a="libClose">Voltar</button></div>`;
}
function writing() {
  const s = S.st, left = s.players.filter((p) => !p.done).length, W = WRITING[s.kind];
  if (s.words) {
    return main('yellow', `w${s.game}ok`, `<h1 class="big">Tudo guardado!</h1><p class="lead">${wait(left, 'Falta 1 pessoa terminar.', 'Faltam # pessoas terminar.')} Enquanto isso, jogue alguma coisa em alguém.</p>${crowd(s.players)}`,
      force('Começar sem esperar') + '<button class="link" data-a="editwords">Mudar o que escrevi</button>');
  }
  const n = s.cfg.words;
  if (s.kind === 'isso') return main('yellow', `w${s.game}`, `<h1 class="big">${n === 1 ? 'Monte um dilema' : `Monte ${n} dilemas`}</h1><p class="lead">Cada dilema tem duas opções, e a mesa vai ter que escolher uma. Ninguém sabe quem escreveu.</p>
    <form data-f="words" class="form" id="wf">${duoCards()}</form>
    <p class="note">${left - 1 <= 0 ? 'Só falta você.' : `${s.players.length - left} de ${s.players.length} já terminaram.`}</p>`,
  `<button class="btn fill ${S.fill || ''}" form="wf" data-fill>${S.fill ? 'Segure para completar com dilemas prontos' : 'Seguir'}</button>${force('Começar sem esperar')}`);
  return main('yellow', `w${s.game}`, `<h1 class="big">${n === 1 ? W.one : W.many.replace('#', n)}</h1><p class="lead">${W.lead}</p>
    <form data-f="words" class="form words" id="wf">${Array.from({ length: n }, (_, i) => `<div class="w" data-key="w${i}" style="--i:${i}"><input name="w${i}" data-w="${i}" maxlength="${W.max}" autocomplete="off" autocapitalize="${W.max > 28 ? 'none' : 'sentences'}" enterkeyhint="${i === n - 1 ? 'done' : 'next'}" aria-label="Item ${i + 1}" placeholder="Toque e escreva" value="${esc(S.draft[i] || '')}"></div>`).join('')}</form>
    ${s.kind === 'provavel' ? '<button class="link" data-a="lib">Escolher uma pronta na biblioteca</button>' : ''}<p class="note">${left - 1 <= 0 ? 'Só falta você.' : `${s.players.length - left} de ${s.players.length} já terminaram.`}</p>`,
  `<button class="btn fill ${S.fill || ''}" form="wf" data-fill>${S.fill ? 'Segure para completar com ideias aleatórias' : 'Seguir'}</button>${force('Começar sem esperar')}`);
}

function reveal() {
  const s = S.st, key = `r${s.game}.${s.round}.${s.notice?.id || ''}`;
  if (s.cafe) return ghost(key, 'green');
  if (s.role === 'fora') return outside(key);
  const mine = P(s.me).done, left = s.players.filter((p) => p.playing && !p.done);
  if (s.kind === 'cidade' && !mine && S.told === key) return main('green', key + 'm', `<p class="note mid">Esconda a tela. Só você pode ver isto.</p>${mission()}`, btn('learnt', 'Entendi'), 'brief');
  return main('green', key, `${gift(mine ? 'Guarde segredo' : 'Segure o presente', mine ? wait(left.length, 'Falta 1 pessoa abrir.', 'Faltam # pessoas abrir.') : 'Esconda a tela dos outros antes.', mine)}
      ${mine ? `<p class="note mid">Falta: ${left.map((p) => esc(p.name) + (p.on ? '' : ' (tela apagada)')).join(', ')}</p>` : s.nImps > 1 ? `<p class="note mid">Há ${s.nImps} impostores nesta rodada.</p>` : ''}`,
  mine ? force('Seguir sem esperar') : btn(s.kind === 'cidade' ? 'opened' : 'seen', 'Já vi', S.peeked === key ? '' : 'disabled'), 'reveal');
}

function outside(key, cta = '') { // cta: o botão de quem comanda, quando a mesa espera por ele
  return main('green', key + 'f', `<h1 class="big">Você entra na próxima</h1><p class="lead">Esta rodada já tinha começado. Assista, dê palpites e jogue coisas nos outros.</p>${crowd(S.st.players.filter((p) => p.id !== S.st.me), false)}`, cta);
}

const CLUE = (extra) => `<input name="clue" data-clue="${extra}" maxlength="40" autocomplete="off" autocapitalize="sentences" enterkeyhint="done" aria-label="O que você falou" placeholder="O que você falou" value="${esc(S.clue?.k === extra ? S.clue.v : '')}">`;
const clueKey = (lap, id = S.st.me) => `${S.st.game}.${S.st.round}.${S.st.notice?.id || ''}.${lap}.${id}`;
const lastLap = (id) => { const s = S.st, n = s.order.length, at = s.order.indexOf(id); return at < 0 ? -1 : Math.floor(s.turn / n) - (s.turn % n > at ? 0 : 1); };
const lacks = (id) => { const lap = lastLap(id); return S.st.open && lap >= 0 && !S.st.clues[id]?.[lap]; };
function lateClue() { // já falei e não escrevi: ainda dá para postar
  const me = S.st.me, lap = lastLap(me);
  return (lacks(me) ? `<form data-f="clue" class="form post" data-key="post${lap}">${CLUE(clueKey(lap))}<button class="btn alt">Postar</button></form>` : '') + hostClue();
}
function hostClue() { // quem comanda anota pelos que falaram e não escreveram
  const s = S.st, left = isHost() ? s.order.filter((i) => i !== s.me && lacks(i)) : [];
  if (!left.length) return '';
  // estava digitando e a pessoa passou a vez: o texto continua aqui
  const to = left.find((i) => i === S.clueFor) || left.find((i) => S.clue?.v && S.clue.k === clueKey(lastLap(i), i));
  return `<section class="notes" data-key="notes"><p>Anotar o que falou:</p><div class="modes chips">${left.map((i) => `<button data-key="n${i}" data-a="clueFor" data-id="${i}" aria-pressed="${i === to}">${esc(P(i).name)}</button>`).join('')}</div>
    ${to ? `<form data-f="clue" data-id="${to}" class="form post" data-key="for${to}${lastLap(to)}">${CLUE(clueKey(lastLap(to), to)).replaceAll('O que você falou', `O que ${esc(P(to).name)} falou`)}<button class="btn alt">Postar</button></form>` : ''}</section>`;
}
function board(title = 'O que cada um falou') {
  const s = S.st, said = s.order.filter((i) => s.clues[i]?.some(Boolean));
  return said.length ? `<section class="board" data-key="board"><h2>${title}</h2><ul>${said.map((i) => `<li data-key="b${i}">${orn(P(i))}<span>${you(i)}</span><p>${s.clues[i].map((t, k) => t ? `<b data-key="c${k}">${isImp(t) ? 'falou ' : ''}${esc(quoted(t))}</b>` : '').join('')}</p></li>`).join('')}</ul></section>` : '';
}
function more() {
  const s = S.st, n = s.order.length, lap = Math.round(s.turn / n), key = `m${s.game}.${s.round}.${lap}.${s.notice?.id || ''}`;
  if (s.role === 'fora') return outside(key);
  if (!s.myMore) return main('pink', key, `<h1 class="big">Mais uma rodada?</h1><p class="lead">Todos já falaram ${lap === 1 ? 'uma vez' : `${lap} vezes`}. O que a mesa faz agora?</p>
    <div class="sides duel"><button data-a="more" data-v="a">Mais uma rodada</button><button data-a="more" data-v="b">Ir para a votação</button></div>${lateClue()}${board()}`, peekBtn() + force('Encerrar a escolha'));
  const list = s.players.filter((p) => p.playing), left = list.filter((p) => !p.done).length;
  return main('pink', key + 'ok', `<h1 class="big">${s.myMore === 'a' ? 'Mais uma rodada' : 'Ir para a votação'}</h1><p class="lead">Escolha guardada. ${wait(left, 'Falta 1 pessoa.', 'Faltam # pessoas.')} Se empatar, a mesa vai para a votação.</p>${crowd(list)}${lateClue()}${board()}`, peekBtn() + force('Encerrar a escolha'));
}

function talk() {
  const s = S.st, n = s.order.length, key = `t${s.game}.${s.round}`;
  const cur = P(s.order[s.turn % n]), mine = cur.id === s.me, lap = Math.floor(s.turn / n) + 1;
  const queue = s.order.slice(s.turn % n + 1).concat(!s.open && lap < s.cfg.laps ? s.order.slice(0, s.turn % n) : []).slice(0, 4);
  const lead = mine ? 'Diga em voz alta uma palavra ligada à sua.' : cur.on ? 'Escute bem: será que está fingindo?' : 'A tela está apagada, mas pode falar.';
  return main(mine ? 'yellow' : 'sky', key + (mine ? 'me' : ''), `<div class="stage" data-key="stage">${bust(cur, `p${s.turn}`, mine)}
      <h1 class="big pop" data-key="h${s.turn}" style="font-size:${fit(mine ? 'Sua vez!' : cur.name, 340, 68)}px">${mine ? 'Sua vez!' : esc(cur.name)}</h1>
      <p class="lead" data-key="l">${s.turn === 0 && !mine ? 'Começa a rodada. ' : s.turn === n * (lap - 1) && s.poll ? `Mais uma: ${s.poll.a} a ${s.poll.b}. ` : ''}${lead}</p></div>
      <div class="queue"><p>${queue.length ? 'Depois' : s.open ? 'Depois a mesa decide se continua' : 'Depois vem a votação'}${s.open ? (lap > 1 ? `, volta ${lap}` : '') : s.cfg.laps > 1 ? `, volta ${lap} de ${s.cfg.laps}` : ''}</p><ul>${queue.map((i, k) => `<li data-key="q${s.turn + k + 1}">${orn(P(i))}<span>${i === s.me ? 'Você' : esc(P(i).name)}</span></li>`).join('')}</ul></div>${mine ? '' : lateClue()}${board()}`,
  (mine ? (s.open ? `<form data-f="spoke" class="form said" data-key="said${lap}"><label for="clue">Escreva o que falou (opcional)</label>${CLUE(clueKey(lap - 1)).replace('<input', '<input id="clue"')}</form>` : '') + btn('turn', 'Já falei') : isHost() ? (s.open ? `<form data-f="spoke" class="form said" data-key="note${s.turn}"><label for="clue">Escreva o que ${esc(cur.name)} falou (opcional)</label>${CLUE(clueKey(lap - 1, cur.id)).replace('<input', '<input id="clue"').replaceAll('O que você falou', `O que ${esc(cur.name)} falou`)}</form>` : '') + `<button class="btn alt" data-a="turn">${cur.on ? `${esc(cur.name)} já falou` : 'Passar a vez'}</button>` : '') + peekBtn() + force('Ir para a votação'), 'talk');
}

function vote() {
  const s = S.st, key = `v${s.game}.${s.round}`, list = s.players.filter((p) => p.playing);
  if (s.role === 'fora') return outside(key);
  if (s.myVote) {
    const left = list.filter((p) => !p.done).length;
    return main('red', key + 'ok', `<h1 class="big">Voto guardado</h1><p class="lead">Você acusou ${esc(names(s.myVote))}. ${wait(left, 'Falta 1 voto.', 'Faltam # votos.')}</p>${crowd(list)}${board()}`, force('Encerrar a votação'));
  }
  const many = s.nImps > 1, on = S.picks || [], left = s.nImps - on.length, t = many ? !left : S.pick && P(S.pick);
  return main('red', key, `<h1 class="big">Quem está fingindo?</h1><p class="lead">${s.nImps > 1 ? `São ${s.nImps} impostores: acuse ${s.nImps} pessoas. O voto é secreto até o fim da rodada.` : 'O voto é secreto até o fim da rodada.'}</p>
    ${ballot(list.filter((p) => p.id !== s.me))}${board()}`,
  btn('vote', many ? (t ? `Acusar ${esc(names(on))}` : on.length ? wait(left, 'Escolha mais 1 pessoa', 'Escolha mais # pessoas') : `Escolha ${s.nImps} pessoas`) : t ? `Acusar ${esc(t.name)}` : 'Escolha alguém', t ? '' : 'disabled') + peekBtn() + force('Encerrar a votação'));
}

function guess() {
  const s = S.st, key = `g${s.game}.${s.round}`, mine = s.caught.includes(s.me) && !s.guesses[s.me];
  if (mine) {
    return main('yellow', key + 'me', `<h1 class="big">Pegaram você!</h1><p class="lead">${s.twin ? `A sua palavra, “${esc(s.word)}”, era a diferente. ` : ''}Última chance: acerte a palavra da rodada e leve 2 pontos.</p>
      <form data-f="guess" class="form" id="gf"><label for="g">A palavra era</label><input id="g" name="g" maxlength="28" autocomplete="off" enterkeyhint="done" placeholder="Seu chute"></form>`, '<button class="btn" form="gf">Chutar</button>');
  }
  const rows = s.caught.map((i) => {
    const g = s.guesses[i], p = P(i);
    const judge = g && g.ok === null && s.role === 'palavra';
    return `<li data-key="g${i}">${orn(p, g ? '' : 'nervous')}<div><h2>${i === s.me ? 'Você' : esc(p.name)}</h2><p>${!g ? 'está pensando no chute' : `chutou “${esc(g.text)}”`}</p>
      ${judge ? `<p>A palavra era ${esc(quoted(s.word))}. Vale?</p><div class="two"><button class="btn" data-a="judge" data-id="${i}" data-ok="1">Vale</button><button class="btn alt" data-a="judge" data-id="${i}">Não vale</button></div>` : g?.ok === null ? '<p>O grupo está decidindo se vale.</p>' : g ? `<p>${g.ok ? 'Acertou!' : 'Errou.'}</p>` : ''}</div></li>`;
  }).join('');
  return main('yellow', key, `<h1 class="big">Pegaram ${s.caught.length > 1 ? 'os impostores!' : 'o impostor!'}</h1><p class="lead">Se acertar a palavra, ainda leva 2 pontos.</p><ul class="caught">${rows}</ul>${board()}`, force('Seguir sem o chute'));
}

function result() {
  const s = S.st, key = `x${s.game}.${s.round}`, many = s.imps.length > 1;
  if (S.suspense) {
    return main('red', key + 's', suspense(s.order, many ? 'Os impostores eram…' : 'O impostor era…'));
  }
  const all = s.caught.length === s.imps.length, some = s.caught.length > 0;
  const names = s.imps.map((i) => i === s.me ? 'Você' : P(i).name);
  const title = names.length > 1 ? names.slice(0, -1).join(', ') + ' e ' + names[names.length - 1] : names[0];
  return main(all ? 'green' : 'red', key, `
    <div class="stage tight">${RAYS}<div class="unmask">${s.imps.map((i, k) => `<i style="--i:${k}">${orn(P(i))}</i>`).join('')}</div>
    <h1 class="big pop" style="font-size:${fit(title, 330, names.length > 1 ? 44 : 68)}px">${esc(title)}</h1>
    <p class="lead">${many ? 'Eram os impostores' : 'Era o impostor'}${all ? ', e a mesa descobriu.' : some ? '. A mesa pegou só uma parte.' : ', e ninguém pegou.'}${Object.values(s.guesses).some((g) => g.ok) ? ' Mas acertou a palavra!' : ''}</p></div>
    <div class="tag"><p>A palavra era</p><strong style="font-size:${fit(s.word, 280, 44)}px">${esc(quoted(s.word))}</strong><p>${s.other ? `e a do impostor era ${esc(s.other)}` : s.by ? `escrita por ${esc(s.by)}` : 'sugestão do jogo'}</p></div>
    ${prendaCard()}
    <h2>Quem acusou quem</h2>
    <ul class="votes">${s.order.map((i) => { const l = [].concat(s.votes[i] || []); return `<li data-key="o${i}"><span>${esc(P(i).name)}</span><b>${l.length ? l.map((t) => `<span class="${s.imps.includes(t) ? 'hit' : ''}">${esc(P(t).name)}</span>`).join(', ') : 'não votou'}</b></li>`; }).join('')}</ul>
    ${board()}
    <h2>Placar</h2>
    ${scores()}`, onward(), 'result');
}

/* ---------- Nota Secreta ---------- */
function ask() {
  const s = S.st, key = `k${s.game}.${s.round}.${s.notice?.id || ''}`, who = s.order[s.turn % s.order.length];
  const step = `Pergunta ${s.turn + 1} de ${s.cfg.asks}.`;
  if (s.giver === s.me) {
    const seen = S.peeked === key;
    return main('green', key, `${gift(seen ? 'Responda!' : 'Sua nota', seen ? 'Diga algo que valha essa nota.' : 'Segure o presente, escondido.', seen)}<div class="quem" data-key="w${s.turn}"><div class="vivo" data-vez>${orn(P(who))}</div><p class="lead">${esc(P(who).name)} vai inventar uma pergunta. ${step}</p></div>`, btn('turn', seen ? 'Respondi' : 'Veja sua nota primeiro', seen ? '' : 'disabled') + (seen && s.turn >= 2 ? '<button class="link" data-a="goRate">Já dá pra chutar!</button>' : '') + force('Ir para os chutes'), 'reveal ask');
  }
  const mine = who === s.me, giver = P(s.giver);
  const title = mine ? 'Invente a pergunta' : `${P(who).name} pergunta`;
  return main(mine ? 'yellow' : 'sky', key + (mine ? 'me' : ''), `<div class="stage" data-key="stage">${bust(P(who), `p${who}`, mine)}<h1 class="big pop" data-key="h${s.turn}" style="font-size:${fit(title, 330, innerHeight < 700 ? 40 : 56)}px">${esc(title)}</h1>
      <div class="quem" data-key="l">${orn(giver)}<p class="lead">${mine && s.cat ? `Pergunte para ${esc(giver.name)}.` : mine ? `Peça a ${esc(giver.name)} algo com a nota secreta: um carro, um filme, alguém da mesa.` : `${esc(giver.name)} sabe a nota, de 1 a 10. Escute a resposta.`} ${step}</p></div>
      ${mine && s.cat ? `<div class="tag" data-key="cat${s.cat}"><p>Que tal perguntar por</p><strong style="font-size:${fit(s.cat, 280, 40)}px">${esc(s.cat)}</strong><p>com essa nota?</p></div>` : ''}</div>`,
    (mine ? `<button class="btn alt" data-a="cat">${s.cat ? 'Outra sugestão' : 'Sugerir pergunta'}</button>` : '') + (isHost() || s.aberto ? `<button class="${s.aberto ? 'btn' : 'link'}" data-a="turn">${esc(giver.name)} já respondeu</button>` : '') + (isHost() && s.turn >= 2 ? '<button class="link" data-a="goRate">Já dá pra chutar!</button>' : '') + force('Ir para os chutes'), 'talk');
}
function rate() {
  const s = S.st, key = `n${s.game}.${s.round}`, list = s.players.filter((p) => s.order.includes(p.id)), left = list.filter((p) => !p.done).length;
  if (s.fora) return outside(key);
  if (s.giver === s.me || s.myRate) {
    return main('sky', key + 'ok', `<h1 class="big">${s.myRate ? `Você cravou ${s.myRate}` : 'Cara de paisagem'}</h1><p class="lead">${wait(left, 'Falta 1 chute.', 'Faltam # chutes.')}</p>${crowd(list)}`, peekBtn('Segure para rever sua nota') + force('Revelar sem esperar'));
  }
  return main('sky', key, `<h1 class="big">Que nota é?</h1><div class="quem"><div class="vivo">${orn(P(s.giver))}</div><p class="lead">Gire o ponteiro para a nota de ${esc(P(s.giver).name)}.</p></div>${dial(S.val, 'live', `data-dial role="slider" tabindex="0" aria-label="Seu chute" aria-valuemin="1" aria-valuemax="10" aria-valuenow="${S.val}"`)}<p class="huge" data-key="hv${S.val}">${S.val}</p>`, btn('rate', `Cravar ${S.val}`) + force('Revelar sem esperar'));
}
function rated() {
  const s = S.st, key = `m${s.game}.${s.round}`, sus = S.suspense;
  const best = s.order.filter((i) => s.rates[i] === s.note);
  return main(sus ? 'sky' : 'green', key, `<h1 class="big" data-key="${sus ? 'a' : 'b'}">${sus ? 'A nota era…' : `Era ${s.note}!`}</h1>${dial(sus ? 1 : s.note, sus ? 'wobble' : 'swing')}
    ${sus ? '' : `<div class="quem" data-key="r1"><div class="vivo">${orn(P(s.giver))}</div><p class="lead">${best.length ? `${best.map(you).join(', ')} ${best.length > 1 ? 'acertaram' : 'acertou'} na mosca.` : 'Ninguém acertou na mosca.'} Nota de ${esc(P(s.giver).name)}.</p></div>
    ${prendaCard()}<h2 data-key="r2">Os chutes</h2><ul class="votes" data-key="r3">${[...s.order].sort((a, b) => Math.abs((s.rates[a] || 99) - s.note) - Math.abs((s.rates[b] || 99) - s.note)).map((i) => `<li data-key="o${i}"><span>${esc(P(i).name)}</span><b class="${s.rates[i] === s.note ? 'hit' : ''}">${s.rates[i] || 'não chutou'}</b></li>`).join('')}</ul><h2 data-key="r4">Placar</h2><div data-key="r5">${scores()}</div>`}`, sus ? '' : onward(), 'result');
}

/* ---------- Quem Sou Eu? ---------- */
// caderninho: só neste celular, nada vai para o servidor. Um por partida, e continua depois de recarregar
function notas() {
  const id = `${S.st.code}.${S.st.game}`;
  if (S.notas?.id !== id) { const g = store.get('dicas'); S.notas = g?.id === id ? g : { id, l: [] }; S.notaTxt = ''; }
  return S.notas;
}
function salvaNota(v) {
  const el = $('main:not(.bye) #nota'), t = (el?.value || '').trim().slice(0, 40), N = notas();
  if (!t) { el?.focus(); return toast('Escreva a dica primeiro.'); }
  N.l = N.l.filter((o) => o.t.toLowerCase() !== t.toLowerCase()); N.l.push({ t, v }); if (N.l.length > 60) N.l.shift();
  store.set('dicas', N); S.notaTxt = ''; el.value = ''; el.focus(); buzz(12);
}
const abasNota = (on) => `<div class="tabs qtabs" role="tablist" data-key="tabs" style="--n:2">${[['', 'Mesa'], ['1', `Minhas dicas${notas().l.length ? ` (${notas().l.length})` : ''}`]].map(([k, t]) => `<button role="tab" data-a="notaAba" data-k="${k}" aria-selected="${on === !!k}">${t}</button>`).join('')}</div>`;
function caderninho(cur, mine, dica, foot) {
  const l = notas().l, lista = (v, t) => { const q = l.map((o, i) => [o, i]).filter(([o]) => o.v === v); return `<h2>${t}</h2>${q.length ? `<ul class="cadn ${v}">${q.map(([o]) => `<li data-key="${esc(o.t)}"><button data-a="notaVira" data-t="${esc(o.t)}">${esc(o.t)}</button><button data-a="notaTira" data-t="${esc(o.t)}" aria-label="Apagar ${esc(o.t)}">×</button></li>`).join('')}</ul>` : '<p class="note">Nada ainda.</p>'}`; };
  return main(mine ? 'yellow' : 'sky', `y${S.st.game}nota`, `${S.st.ms !== undefined ? cron() : ''}${abasNota(true)}<p class="lead" data-key="qv"><b>${mine ? 'Sua vez! Faça uma pergunta.' : `Vez de ${esc(cur.name)}.`}</b> Só você vê estas anotações.</p>${dica}
    <form data-f="nota" class="form fnota" data-key="nf"><input id="nota" maxlength="40" autocomplete="off" autocapitalize="sentences" enterkeyhint="done" aria-label="Nova dica" placeholder="Ex.: brasileiro, cantor, vivo" value="${esc(S.notaTxt || '')}"><div class="two2"><button type="submit" class="btn">Sou</button><button type="button" class="btn alt" data-a="notaNao">Não sou</button></div></form>
    ${lista('s', 'Eu sou')}${lista('n', 'Eu não sou')}${l.length ? '<p class="note">Toque numa dica para trocar de lado.</p>' : ''}`, mine ? foot : '');
}
function play() {
  const s = S.st, cur = P(s.order[s.turn % s.order.length]), mine = cur.id === s.me, key = `y${s.game}`, mestre = s.found.includes(s.me);
  const card = (i) => i === s.me && !s.found.includes(i) ? '?' : s.names[i];
  const name = card(cur.id);
  const hot = s.hot ? `<div class="hot-tag" data-key="ht${s.hot.n}">${s.hot.k === 'sim' ? `Sim! Pergunte de novo (${s.streak} de 5)` : s.hot.k === 'quente' ? `${esc(P(s.hot.by).name)} diz: esquentou!` : `${esc(P(s.hot.by).name)} diz: esfriou!`}</div>` : '';
  const dica = mine && s.dica ? `<div class="dica" data-key="dica${s.dica.end ? 3 : s.dica.n ? 2 : 1}"><p>Uma ajuda</p>${s.dica.n ? `<div>${s.dica.n.map((q, w, all) => `<span>${Array.from({ length: q }, (_, z) => `<i>${!w && !z ? esc(s.dica.l) : w === all.length - 1 && z === q - 1 && s.dica.end ? esc(s.dica.end) : ''}</i>`).join('')}</span>`).join('')}</div>` : `<strong>Começa com ${esc(s.dica.l)}</strong>`}</div>` : '';
  const foot = mine
    ? btn('turn', 'Passar a vez') + (s.canBoost ? '<button class="link" data-a="pededica">Pedir a próxima dica</button>' : '')
    : (s.fora ? '' : `<div class="duo3"><button class="btn" data-a="sim">Sim, continua</button><button class="btn alt" data-key="passa" data-a="passa">${S.arm === 'passa' + s.turn ? 'Toque de novo para passar' : 'Não, passa a vez'}</button></div><button class="btn alt" data-key="found" data-a="found">${S.arm === 'found' + s.turn ? 'Toque de novo: acertou mesmo' : `${esc(cur.name)} acertou!`}</button>`) + force('Encerrar o jogo');
  const anota = !s.fora && !mestre && s.order.includes(s.me); // quem já descobriu não precisa mais do caderninho
  if (anota && S.notaOn) return caderninho(cur, mine, dica, foot);
  return main(mine ? 'yellow' : 'sky', key + (mine ? 'me' : ''), `${s.ms !== undefined ? cron() : ''}${anota ? abasNota(false) : ''}<div class="stage" data-key="stage"><div class="brow vivo ${mine ? 'dono' : ''}" data-key="b${s.turn}" data-vez>${mine ? RAYS : ''}<strong style="font-size:${name === '?' ? 60 : fit(name, 190, 34)}px">${esc(name)}</strong>${orn(cur)}</div>
      <h1 class="big pop" data-key="h${s.turn}" style="font-size:${fit(mine ? 'Sua vez!' : cur.name, 340, 60)}px">${mine ? 'Sua vez!' : esc(cur.name)}</h1>
      <p class="lead" data-key="l">${mine ? (s.streak ? `A resposta foi sim! Faça outra pergunta ou arrisque.` : 'Faça uma pergunta de sim ou não, ou arrisque quem você é.') : 'Respondam em voz alta, só sim ou não.'}</p>${hot}${dica}</div>
      ${mestre && !mine ? '<div class="pena" data-key="mst"><small>Você já acertou. Ajude quem falta</small><div class="reac"><button data-a="temp" data-k="quente">Esquentou</button><button data-a="temp" data-k="frio">Esfriou</button></div></div>' : ''}
      <ul class="roles">${s.order.map((i) => `<li data-key="w${i}" class="${s.found.includes(i) ? 'ok' : ''}">${orn(P(i))}<span>${you(i)}</span><b>${esc(card(i))}</b></li>`).join('')}</ul>`,
  foot, 'talk');
}

/* ---------- Mais Provável ---------- */
function likely() {
  const s = S.st, key = `l${s.game}.${s.round}`, list = s.players.filter((p) => p.playing);
  if (s.fora) return outside(key);
  const q = `<h1 class="big q">Quem é mais provável de ${esc(s.q)}?</h1>`;
  if (s.myVote) { const left = list.filter((p) => !p.done).length; return main('red', key + 'ok', `${q}<p class="lead">Seu voto: ${you(s.myVote).toLowerCase() === 'você' ? 'você' : you(s.myVote)}. ${wait(left, 'Falta 1 voto.', 'Faltam # votos.')}</p>${crowd(list)}`, force('Revelar sem esperar')); }
  return main('red', key, `${q}${ballot(list)}`, btn('likely', S.pick ? `Votar em ${S.pick === s.me ? 'mim' : esc(P(S.pick).name)}` : 'Escolha alguém', S.pick ? '' : 'disabled') + force('Revelar sem esperar'));
}
function confess() { // o mais votado responde na frente de todo mundo
  const s = S.st, f = s.fala || {}, said = Object.keys(f);
  return `${s.top.includes(s.me) && !f[s.me] ? '<div class="sides duel par"><button data-a="fala" data-v="c">Confesso (+1 pt)</button><button data-a="fala" data-v="n">É calúnia!</button></div>' : ''}${said.map((i) => `<div class="pena"><small>${esc(P(i).name)} diz</small><b>${f[i] === 'c' ? 'Confesso. Fui eu! (+1 coragem)' : 'É calúnia! (A mesa não engoliu essa)'}</b></div>`).join('')}`;
}
function tally() {
  const s = S.st, key = `z${s.game}.${s.round}`;
  if (S.suspense) return main('red', key + 's', suspense(s.players.map((p) => p.id), 'A mesa decidiu…'));
  const count = {};
  for (const t of Object.values(s.votes)) count[t] = (count[t] || 0) + 1;
  const list = Object.keys(count).sort((a, b) => count[b] - count[a]), max = count[list[0]] || 1, many = s.top.length > 1;
  const title = !list.length ? 'Ninguém votou' : many ? 'Deu empate!' : s.top[0] === s.me ? 'É você!' : P(s.top[0]).name;
  return main('green', key, `<div class="stage tight">${RAYS}<div class="unmask">${s.top.slice(0, 3).map((i, k) => `<i style="--i:${k}">${orn(P(i))}</i>`).join('')}</div><h1 class="big pop" style="font-size:${fit(title, 330, 68)}px">${esc(title)}</h1><p class="lead">${many ? s.top.map(you).join(' e ') + ': mais provável' : 'Mais provável'} de ${esc(s.q)}.</p></div>
    ${confess()}${prendaCard()}
    <ul class="bars">${list.map((i, k) => `<li data-key="b${i}" style="--i:${k};--f:${count[i] / max}"><span>${you(i)}</span><i></i><b>${count[i]}</b></li>`).join('')}</ul>
    <h2>Quem votou em quem</h2><ul class="votes">${Object.keys(s.votes).map((i) => `<li data-key="o${i}"><span>${esc(P(i).name)}</span><b class="${s.top.includes(s.votes[i]) ? 'hit' : ''}">${s.votes[i] === i ? 'em si' : esc(P(s.votes[i]).name)}</b></li>`).join('')}</ul>
    <h2>Placar</h2>${scores()}`, onward(), 'result');
}

/* ---------- Eu Nunca e Isso ou Aquilo ---------- */
function reacBar(aLbl, bLbl) {
  const r = S.st.reac || {}, mine = r[S.st.me], ca = Object.values(r).filter((v) => v === 'a').length, cb = Object.values(r).filter((v) => v === 'b').length;
  return `<div class="reac" data-key="reac"><button data-a="reage" data-v="a" aria-pressed="${mine === 'a'}">${aLbl}${ca ? ` <b>${ca}</b>` : ''}</button><button data-a="reage" data-v="b" aria-pressed="${mine === 'b'}">${bLbl}${cb ? ` <b>${cb}</b>` : ''}</button></div>`;
}
function choose() {
  const s = S.st, key = `h${s.game}.${s.round}`, list = s.players.filter((p) => p.playing), left = list.filter((p) => !p.done).length;
  if (s.fora) return outside(key);
  const T = s.target && P(s.target), hot = s.target === s.me;
  const q = `<h1 class="big ${s.q || T ? 'q' : ''}">${s.q ? `Eu nunca ${esc(s.q)}` : T && !hot ? askOf(T.name, s.worse) : asks(s.worse)}</h1>${T ? `<div class="quem" data-key="tg">${orn(T)}<p class="lead">${hot ? 'O alvo é você. Escolha a verdade: a mesa vai tentar adivinhar.' : `Pergunte uma coisa para ${esc(T.name)} antes de apostar!`}</p></div>` : ''}`;
  if (s.q && s.myVote && s.myBet === null) return main('sky', key + 'n', `${q}<p class="lead">Você respondeu: ${esc(s.opts[s.myVote === 'a' ? 0 : 1])}. Agora chute: quantos da mesa já fizeram, contando você?</p><div class="quantos" role="group" aria-label="Quantos já fizeram">${Array.from({ length: list.length + 1 }, (_, i) => `<button data-a="bet" data-v="${i}">${i}</button>`).join('')}</div>`, force('Revelar sem esperar'));
  if (s.myVote) return main('sky', key + 'ok', `${q}<p class="lead">${s.q ? `Você: ${esc(s.opts[s.myVote === 'a' ? 0 : 1])} · Chute: ${s.myBet} de ${list.length}` : `${T && !hot ? (s.myConf ? 'Com certeza' : 'Seu palpite') : 'Você respondeu'}: ${esc(s.opts[s.myVote === 'a' ? 0 : 1])}`}. ${wait(left, 'Falta 1 pessoa.', 'Faltam # pessoas.')}</p>${crowd(list)}`, force('Revelar sem esperar'));
  if (s.q) { // Eu Nunca unificado em 1 tela: Eu já/Eu nunca + Quantos da mesa já fizeram
    const pk = S.nPick?.k === key ? S.nPick.v : null, bt = S.nBet?.k === key ? S.nBet.v : null, ok = pk && bt !== null;
    return main('sky', key, `${q}<div class="sides duel par">${s.opts.map((o, i) => `<button data-a="npick" data-v="${'ab'[i]}" aria-pressed="${pk === 'ab'[i]}">${esc(o)}</button>`).join('')}</div>
      <p class="note mid">Quantos da mesa já fizeram (contando você)?</p>
      <div class="quantos" role="group" aria-label="Quantos já fizeram">${Array.from({ length: list.length + 1 }, (_, i) => `<button data-a="nbet" data-v="${i}" aria-pressed="${bt === i}">${i}</button>`).join('')}</div>`,
      btn('nconfirm', ok ? `Confirmar (${pk === 'a' ? 'Eu já' : 'Eu nunca'} · ${bt})` : 'Marque sua resposta e o chute', ok ? '' : 'disabled') + force('Revelar sem esperar'));
  }
  const crava = T && !hot && S.crava === key;
  return main('sky', key, `${q}${T && !hot && P(s.me).score > 0 ? `<button type="button" class="crava" data-a="cravaI" aria-pressed="${crava}">${crava ? 'Com certeza! Agora escolha' : 'Tem certeza? Toque aqui: acertou, 2 pontos; errou, perde 1'}</button>` : ''}<div class="sides">${s.opts.map((o, i) => `<button data-a="choose" data-v="${'ab'[i]}" style="font-size:${roomy(o, 270, 100, 46)}px">${esc(o)}</button>`).join('')}</div>`, force('Revelar sem esperar'));
}
function chosen() {
  const s = S.st, key = `j${s.game}.${s.round}`;
  if (S.suspense) return main('sky', key + 's', suspense(s.players.map((p) => p.id), s.q ? 'Quem já fez…' : s.worse ? 'Para a mesa, o pior é…' : 'A mesa prefere…'));
  if (s.target) {
    const T = s.target, his = s.votes[T], pickd = his && s.opts[his === 'a' ? 0 : 1], rest = Object.keys(s.votes).filter((i) => i !== T), hits = rest.filter((i) => s.votes[i] === his), head = pickd || 'Ficou em segredo';
    return main('green', key, `<div class="stage tight">${RAYS}<div class="unmask"><i style="--i:0">${orn(P(T))}</i></div><h1 class="big pop" style="font-size:${roomy(head, 330, 130, 54)}px">${esc(head)}</h1><p class="lead">${his ? `${T === s.me ? 'Foi a sua escolha' : `Para ${esc(P(T).name)}, ${s.worse ? 'é o pior' : 'é o melhor'}`}. ${s.delta[T] ? 'Enganou a mesa: 2 pontos!' : hits.length === rest.length && rest.length ? 'A mesa toda acertou!' : `${hits.length} de ${rest.length} ${hits.length === 1 ? 'acertou' : 'acertaram'}.`}` : 'O alvo não respondeu, e ninguém pontuou.'}</p></div>
      ${his ? `<div class="pena" data-key="exp"><small>Hora da explicação</small><b>${T === s.me ? 'Se explique pra mesa!' : `${esc(P(T).name)}, se explique!`}</b>${reacBar('Faz sentido', 'Sem noção')}</div>` : ''}
      ${prendaCard()}<h2>Os palpites</h2><ul class="votes">${rest.map((i) => `<li data-key="o${i}"><span>${esc(P(i).name)}${s.conf?.[i] ? '<small>com certeza</small>' : ''}</span><b class="${s.votes[i] === his ? 'hit' : ''}">${esc(s.opts[s.votes[i] === 'a' ? 0 : 1])}</b></li>`).join('')}</ul><h2>Placar</h2>${scores()}`, onward(), 'result');
  }
  const side = (v) => Object.keys(s.votes).filter((i) => s.votes[i] === v), a = side('a'), b = side('b');
  const title = s.q ? (!a.length ? 'Que mesa santa!' : a.length === 1 ? `Só ${a[0] === s.me ? 'você' : P(a[0]).name}!` : `${a.length} já fizeram`) : a.length === b.length ? 'Mesa dividida!' : s.opts[a.length > b.length ? 0 : 1];
  const holofote = s.q ? (a.length > 0 && a.length <= 2 ? `Conta essa história, ${a.map(you).join(' e ')}!` : b.length > 0 && b.length <= 2 && a.length >= 3 ? `Só ${b.map(you).join(' e ')} nunca fez? Explica isso!` : a.length > 2 ? 'Quem da mesa tem a pior história sobre isso?' : '') : '';
  return main('green', key, `<h1 class="big pop" style="font-size:${roomy(title, 330, 140, 60)}px">${esc(title)}</h1>${s.q ? `<p class="lead">Eu nunca ${esc(s.q)}.</p>` : a.length === b.length ? `<p class="lead">${asks(s.worse)}</p>` : `<p class="lead">${s.worse ? 'É o pior, segundo a mesa.' : 'É o que a mesa prefere.'}</p>`}
    ${holofote ? `<div class="pena" data-key="hol"><small>Holofote da mesa</small><b>${holofote}</b>${reacBar('Chocante', 'Conta direito!')}</div>` : ''}
    ${prendaCard()}
    <div class="split">${[a, b].map((l, i) => `<section><h2>${esc(s.opts[i])}${s.q ? ', ' : ': '}${l.length}</h2><ul class="crowd">${l.map((p, k) => `<li style="--i:${k}"><button data-a="toss" data-id="${p}">${orn(P(p))}<span>${you(p)}</span></button></li>`).join('')}</ul></section>`).join('')}</div>${s.q && Object.keys(s.bets).length ? `<h2>Os chutes</h2><ul class="votes">${Object.keys(s.bets).sort((x, y) => Math.abs(s.bets[x] - a.length) - Math.abs(s.bets[y] - a.length)).map((i) => `<li data-key="o${i}"><span>${esc(P(i).name)}</span><b class="${s.bets[i] === a.length ? 'hit' : ''}">${s.bets[i]}</b></li>`).join('')}</ul>` : ''}<h2>Placar</h2>${scores()}`, onward(), 'result');
}

/* ---------- pódio ---------- */
// o rodapé guarda um botão só, para não cobrir o pódio: os outros caminhos vêm no corpo
const atalhos = (outro) => isHost() ? `<div class="depois" data-key="depois">${rewBtn()}<button class="link" data-a="lobby">${outro}</button></div>` : '';
const denovo = () => isHost() ? btn('again', `Jogar ${GAMES[S.st.kind].name} de novo`) : `<p class="waiting">Esperando ${esc(P(S.st.host).name)} escolher o próximo</p>`;
// o próximo jogo sai do voto de todos; os rostos vão sem data-p para os emotes não pousarem em cima dos cartões
function votacao() {
  const s = S.st, x = s.prox;
  if (!x) return '';
  const quem = (k) => Object.keys(x.votos).filter((i) => x.votos[i] === k);
  const card = (k) => {
    const l = quem(k), cabem = l.length > 5 ? 4 : 5; // passou disso, o resto vira número
    return `<li data-key="o${k}"><button data-a="voto" data-k="${k}" aria-pressed="${x.votos[s.me] === k}" aria-label="${esc(GAMES[k].name)}, ${wait(l.length, '1 voto', '# votos')}">${GAMES[k].art}<b>${GAMES[k].name}</b><i>${l.slice(0, cabem).map((i) => `<span data-key="q${i}">${orn({ ...P(i), id: '' }, '', true)}</span>`).join('')}${l.length > cabem ? `<em data-key="mais">+${l.length - cabem}</em>` : ''}</i></button></li>`;
  };
  return `<div class="votacao" data-key="votacao"><h2>O que a gente joga agora?</h2><ul class="prox">${x.ops.filter((k) => GAMES[k]).map(card).join('')}</ul>${isHost() ? `<button class="btn alt" data-key="ir" data-a="prox" ${Object.keys(x.votos).length ? '' : 'disabled'}>Ir com o mais votado</button>` : ''}</div>`;
}
function final() {
  if (S.st.whole) return finalT();
  const s = S.st, rank = [...s.players].sort((a, b) => b.score - a.score), top = rank[0].score;
  const win = rank.filter((p) => p.score === top);
  const title = !top ? 'Ninguém pontuou' : win.length === 1 ? (win[0].id === s.me ? 'Você venceu!' : `${win[0].name} venceu!`) : 'Empate no topo!';
  const place = (p) => rank.filter((q) => q.score > p.score).length;
  const pod = [rank[1], rank[0], rank[2]].filter(Boolean);
  const cups = s.players.filter((p) => p.wins).sort((a, b) => b.wins - a.wins);
  return main('pink', `f${s.game}`, `<h1 class="big" style="font-size:${fit(title, 330, innerHeight > 740 ? 56 : 40)}px">${esc(title)}</h1><p class="lead">${win.length > 1 && top ? win.map((p) => esc(p.name)).join(', ') + ' dividem a coroa.' : `Fim de ${GAMES[s.kind].name}`}</p>
    <div class="podium">${RAYS}${pod.map((p) => `<div class="p${Math.min(2, place(p))}" data-key="p${p.id}"><div class="who">${orn(p)}<span>${esc(p.name)}</span></div><div class="col"><b>${p.score}</b><small>${p.score === 1 ? 'ponto' : 'pontos'}</small></div></div>`).join('')}</div>
    ${votacao()}
    ${atalhos('Escolher outro jogo')}
    ${prendaCard()}
    ${rank.length > 3 ? `<ul class="score">${rank.slice(3).map((p, i) => `<li data-key="s${p.id}" style="--i:${i + 6}">${orn(p)}<span>${esc(p.name)}</span><em></em><b>${p.score}</b></li>`).join('')}</ul>` : ''}
    ${s.titles && Object.keys(s.titles).some((i) => s.players.some((p) => p.id === i)) ? `<h2>Os títulos da mesa</h2><ul class="votes titulos">${Object.keys(s.titles).filter((i) => s.players.some((p) => p.id === i)).map((i) => `<li><span>${orn(P(i))}${esc(P(i).name)}</span><b>${s.titles[i].map((t) => `<span>Mais provável de ${esc(t)}</span>`).join('')}</b></li>`).join('')}</ul>` : ''}
    ${s.names ? `<h2>Quem era quem</h2><ul class="votes">${Object.keys(s.names).map((i) => `<li><span>${esc(P(i).name)}</span><b>${esc(s.names[i])}</b></li>`).join('')}</ul>` : ''}
    ${cups.length ? `<h2>Vitórias nesta sala</h2><ul class="votes">${cups.map((p) => `<li><span>${esc(p.name)}</span><b>${p.wins}</b></li>`).join('')}</ul>` : ''}`,
  denovo(), 'final');
}

const SCREENS = { lobby, writing, reveal, talk, more, vote, guess, result, ask, rate, rated, play, likely, tally, choose, chosen, final, tutorial, ...CITY_SCREENS, ...NEW_SCREENS };

/* ---------- camada por cima: menu, espiada, conexão ---------- */
function over() {
  const s = S.tv !== null ? null : S.st; // na TV não há menu, fantasias nem espiada
  let h = '';
  if (s && (['talk', 'more', 'vote', 'rate', 'missao', 'hint', 'sort', ...TU_ESPIA, ...NEW_ESPIA].includes(s.phase) || cityPhase(s.phase)) && secret()) h += `<div class="peek ${S.hold ? 'open' : ''}" data-key="peek" aria-hidden="${!S.hold}">${paper(true)}</div>`;
  if (s) {
    h += `<div class="sheet ${S.menu ? 'open' : ''}" data-key="sheet" ${S.menu ? '' : 'inert'}><button class="shade" data-a="menu" aria-label="Fechar menu"></button><section role="dialog" aria-label="Menu da sala"><div class="back" data-key="back"><button data-a="menu">Voltar</button></div>${!S.menu ? '' : `
      <h2>Sala ${s.code}</h2><div class="share"><img src="/qr.svg?u=${encodeURIComponent(invite())}" width="96" height="96" alt="Código QR da sala"><div>${btn('share', 'Enviar convite')}</div></div>
      ${isHost() ? comoTv() : ''}${rewBtn()}${prendaRack()}
      <ul class="people">${s.players.map((p) => `<li data-key="m${p.id}">${orn(p)}<span>${esc(p.name)}<small>${p.id === s.me ? 'você' : p.on ? (p.id === s.host ? 'comanda a sala' : p.id === s.co ? 'co-anfitrião' : 'na sala') : 'tela apagada ou saiu'}</small></span>${isHost() && p.id !== s.me ? `<button data-a="kick" data-id="${p.id}">${S.arm === 'kick' + p.id ? 'Confirmar' : 'Tirar'}</button>` : ''}</li>`).join('')}</ul>
      ${isHost() && s.players.length > 1 ? '<button class="btn alt" data-a="mesa">Mexer nos lugares</button>' : ''}
      ${isHost() && s.players.length > 1 ? `<h2>Co-anfitrião</h2><p>Também pode pular a rodada quando a palavra ou a pergunta já saiu, e assume a sala se você cair.</p><div class="modes chips cos" role="group" aria-label="Co-anfitrião">${s.players.filter((p) => p.id !== s.me).map((p) => `<button data-key="co${p.id}" data-a="co" data-id="${p.id}" aria-pressed="${s.co === p.id}">${esc(p.name)}</button>`).join('')}</div>` : ''}
      <div class="line emoset"><span>Emotes da mesa<small>Aparecem só enquanto você espera</small></span><button class="sw" role="switch" aria-checked="${!muted()}" aria-label="Emotes da mesa" data-a="emotes"><i></i></button></div>
      <div class="line emoset"><span>Sons deste celular<small>A mesa toca no celular de quem comanda; a sua vez, no seu</small></span><button class="sw" role="switch" aria-checked="${!store.get('semSom')}" aria-label="Sons" data-a="sons"><i></i></button></div>${semSom()}
      <h2>Como se joga ${GAMES[s.kind].name}</h2>${rules(s.kind)}
      <button class="btn alt" data-a="leave">${S.arm === 'leave' ? 'Toque de novo para sair' : 'Sair da sala'}</button>`}</section></div>`;
  }
  if (s) {
    const mine = P(s.me), sets = [...new Set(Object.values(SKINS).map((k) => k.set))];
    h += `<div class="sheet ${S.closet ? 'open' : ''}" data-key="closet" ${S.closet ? '' : 'inert'}><button class="shade" data-a="closet" aria-label="Fechar fantasias"></button><section role="dialog" aria-label="Fantasias"><div class="back" data-key="back"><button data-a="closet">Voltar</button></div>${!S.closet ? '' : `
      <div class="mirror ${S.lucky ? 'fast' : ''}"><div data-key="m${mine.skin}${mine.g}${mine.av}">${orn(mine)}</div><div><h2>${SKINS[mine.skin]?.name || 'Seu boneco'}</h2><button class="link left" data-a="lucky">Sortear</button>${mine.skin ? '<button class="link left" data-a="skin" data-k="">Usar meu boneco</button>' : ''}</div></div>
      ${FESTA && !mine.skin ? `<div class="line emoset" data-key="chapeu"><span>${NATAL ? 'Gorro de Natal' : 'Chapéu de Ano Novo'}<small>Só no seu boneco; a mesa toda vê</small></span><button class="sw" role="switch" aria-checked="${!mine.nohat}" aria-label="${NATAL ? 'Gorro de Natal' : 'Chapéu de Ano Novo'}" data-a="chapeu"><i></i></button></div>` : ''}
      ${dots(mine)}
      <div class="sets" role="tablist">${sets.map((k) => `<button role="tab" data-a="set" data-k="${k}" aria-selected="${S.set === k}">${k}</button>`).join('')}</div>
      <ul class="wardrobe" data-key="w${S.set}">${Object.entries(SKINS).filter(([, k]) => k.set === S.set).map(([id, k]) => `<li><button data-a="skin" data-k="${id}" aria-pressed="${mine.skin === id}">${orn({ ...mine, skin: id })}<span>${k.name}</span></button></li>`).join('')}</ul>
      <div class="dock"><button class="btn" data-a="closet">Pronto</button></div>`}</section></div>`;
    if (isHost()) h += `<div class="sheet ${S.shelf ? 'open' : ''}" data-key="shelf" ${S.shelf ? '' : 'inert'}><button class="shade" data-a="shelf" aria-label="Fechar jogos"></button><section role="dialog" aria-label="Trocar de jogo"><div class="back" data-key="back"><button data-a="shelf">Voltar</button></div><h2>Trocar de jogo</h2><p>Todo mundo continua na sala e volta para a mesa com o jogo escolhido. A partida atual acaba.</p>
      ${prateleira((k, g, x) => `<li data-key="x${k}"><button data-a="swap" data-k="${k}" aria-pressed="${S.arm === 'swap' + k}">${g.art}<span><b>${S.arm === 'swap' + k ? 'Toque de novo' : g.name}</b>${S.arm === 'swap' + k ? `para trocar para ${g.name}` : g.line}${x}</span></button></li>`)}<button class="link" data-a="shelf">Voltar ao jogo</button></section></div>`;
  }
  if (s && isHost()) h += mesaSheet();
  if (s) h += `<div class="sheet ${S.lib ? 'open' : ''}" data-key="lib" ${S.lib ? '' : 'inert'}><button class="shade" data-a="libClose" aria-label="Fechar biblioteca"></button><section role="dialog" aria-label="Biblioteca"><div class="back" data-key="back"><button data-a="libClose">Voltar</button></div>${S.lib ? library() : ''}</section></div>`;
  if (s) h += tourSheet();
  if (s?.kind === 'cidade') h += briefSheet();
  if (s) h += prendaSheet() + tutLayers();
  if (parked) h += '<div class="lost" data-key="park" role="alert"><p>O jogo está aberto em outra aba.</p><button class="btn" data-a="here">Usar esta</button></div>';
  else if (lost && (!sock || sock.readyState !== 1)) h += '<div class="lost" data-key="lost" role="status"><i></i><p>Reconectando. Seu lugar está guardado.</p></div>';
  const box = document.createElement('div');
  box.innerHTML = h;
  kids($('#over'), box);
}

// quem comanda mexe nos lugares e põe na rodada quem chegou depois, sem parar a partida
const novatos = () => S.st.entra?.ids.filter((i) => S.st.players.some((p) => p.id === i)) || [];
function mesaSheet() {
  const s = S.st, l = novatos(), vivo = s.entra?.modo === 'vivo', jogando = s.phase !== 'lobby';
  const chegou = l.filter((i) => !(S.deixa || []).includes(s.game + i));
  return `<div class="sheet ${S.mesa ? 'open' : ''}" data-key="mesash" ${S.mesa ? '' : 'inert'}><button class="shade" data-a="mesa" aria-label="Fechar lugares"></button><section role="dialog" aria-label="Lugares da mesa"><div class="back" data-key="back"><button data-a="mesa">Voltar</button></div>${!S.mesa ? '' : `<h2>Lugares da mesa</h2><p>Arraste cada um para o lugar em que está sentado. O jogo continua de onde parou.</p>${table()}
    ${l.map((i) => `<div class="novato" data-key="nv${i}">${orn(P(i))}<p><b>${esc(P(i).name)}</b>${vivo ? 'Entra agora, sem parar o jogo.' : 'Para entrar já, a rodada recomeça do zero.'}</p><button class="btn" data-a="poe" data-id="${i}">${S.arm === 'poe' + i ? 'Toque de novo' : vivo ? 'Pôr no jogo' : 'Recomeçar com todos'}</button></div>`).join('')}
    ${jogando && !l.length && s.players.some((p) => !p.playing) ? '<p class="note">' + (s.cheia ? 'A mesa está cheia. Quem está de fora entra na próxima partida.' : 'Quem chegou depois entra na próxima rodada.') + '</p>' : ''}<button class="btn alt" data-a="mesa">Pronto</button>`}</section></div>${chegou.length && !SHEETS.some((k) => S[k]) ? `<div class="chegou" data-key="chegou" role="status">${orn(P(chegou[0]))}<p><b>${esc(P(chegou[0]).name)}</b> ${chegou.length > 1 ? `e mais ${chegou.length - 1} chegaram` : 'chegou'}</p><button data-a="mesa">Pôr na mesa</button><button data-a="deixa" aria-label="Deixar para a próxima">×</button></div>` : ''}`;
}

// explorar os jogos enquanto espera: só neste celular. Fecha sozinho quando a partida anda (changed)
function tourSheet() {
  const s = S.st, k = GAMES[S.tour] ? S.tour : null, G = GAMES[k];
  return `<div class="sheet ${S.tour ? 'open' : ''}" data-key="tour" ${S.tour ? '' : 'inert'}><button class="shade" data-a="tour" aria-label="Fechar jogos"></button><section role="dialog" aria-label="Conhecer os jogos"><div class="back" data-key="back"><button ${k ? 'data-a="tourGo" data-k="lista"' : 'data-a="tour"'}>Voltar</button></div>${!S.tour ? '' : k ? `<div class="tourg" data-key="tg${k}">${G.art}<h2>${G.name}</h2><p>${G.line}</p>${rules(k).replace('Ver o tutorial', 'Ver como funciona').replace('btn alt tsee', 'btn tsee')}</div>`
    : `<h2>Conheça os jogos</h2><p>Toque em um para ver como é. Só aparece no seu celular.</p>${prateleira((g, o) => `<li data-key="e${g}"><button data-a="tourGo" data-k="${g}">${o.art}<span><b>${o.name}</b>${o.line}</span></button></li>`)}`}</section></div>`;
}

/* ---------- atualização da tela sem recriar o que não mudou ---------- */
function kids(old, neu) {
  const keyed = new Map();
  for (const c of old.children) if (c.dataset.key) keyed.set(c.dataset.key, c);
  // tira antes o que saiu: mover um vizinho que ficou reiniciaria a animação dele
  const stay = new Set([...neu.children].map((c) => c.dataset.key));
  for (const [k, c] of keyed) if (!stay.has(k)) { c.remove(); keyed.delete(k); }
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
  if (o.dataset.key === 'ceu') return; // o desenho continua de onde estava
  if (o.nodeName.toLowerCase() === 'svg' && o.outerHTML === n.outerHTML) return;
  kids(o, n);
}

const TONES = { red: '#d3222a', pink: '#ffbfd0', yellow: '#ffc83d', night: '#1b2550', green: '#0f5a41', sky: '#b5dff5', golpe: '#160b0e', ...Object.fromEntries(Object.entries(TINTAS).map(([k, [c]]) => ['t-' + k, c])) };
function tint(el) {
  const c = TONES[el.dataset.tone];
  $('meta[name=theme-color]').content = c;
  document.documentElement.style.backgroundColor = c;
}
// a sala e o pódio abrem sem o arquivo do jogo; a partida e o tutorial esperam por ele
const faltaTela = () => falta(S.st.kind) && !['lobby', 'final'].includes(S.st.phase);
function render() {
  const app = $('#app');
  const box = document.createElement('div');
  box.innerHTML = S.tv !== null ? telaTv() : S.st ? (S.st.rew ? rewind() : S.show ? show() : S.st.passa ? cortina() : S.st.testa ? testa() : faltaTela() ? abrindo() : SCREENS[S.st.phase]()) : home();
  const neu = box.firstElementChild;
  const olds = [...app.children].filter((c) => !c.classList.contains('bye'));
  const old = olds[olds.length - 1], was = flipFrom();
  if (old && old.dataset.key === neu.dataset.key) {
    const tone = old.dataset.tone !== neu.dataset.tone;
    patch(old, neu);
    if (tone) tint(old);
    flipTo(was);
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
        neu.addEventListener('animationend', (e) => { if (e.target === neu) { neu.classList.remove('rise'); old.remove(); hintMore(); } }); // a tela antiga ainda contava na altura
        setTimeout(() => { old.remove(); hintMore(); }, 900);
      } else old.remove();
    }
    tint(neu);
  }
  if (S.tv !== null) { ceu(); over(); return tvDepois(); }
  if (S.st) store.set('here', { key: S.st.code + `${S.st.game}:${S.st.phase}:${S.st.round}:${S.st.notice?.id || ''}`, pick: S.pick, val: S.val, peeked: S.peeked });
  ceu();
  jgSync();
  over();
  cues();
  sheetBack();
  avisaVoto();
  setTimeout(hintMore, 60);
}

// só aparece se a votação começar abaixo da primeira tela; offsetTop não muda com a rolagem nem com a animação de entrada
function avisaVoto() {
  const tela = $('main:not(.bye)'), b = tela && $('.irvoto', tela), v = b && $('.votacao', tela);
  if (!v) return;
  b.hidden = true; // medido sem o atalho, senão ele mesmo empurraria a votação
  let y = 0;
  for (let e = v; e && e !== tela; e = e.offsetParent) y += e.offsetTop;
  // precisa caber o título e a primeira fileira de cartões acima do rodapé
  b.hidden = y + 110 <= innerHeight - ($('.cta', tela)?.offsetHeight || 0);
}
addEventListener('resize', avisaVoto);
document.fonts?.ready.then(avisaVoto);

/* ---------- não se perder: voltar e "tem mais embaixo" ---------- */
// o Voltar do celular fecha a folha branca em vez de sair do jogo
const SHEETS = ['mesa', 'tour', 'menu', 'closet', 'shelf', 'lib', 'prendas', 'brief', 'jg'];
const homeUrl = () => S.sess ? '/?s=' + S.sess.code : S.invited && S.code ? '/?s=' + S.code : '/';
let pushed = false, skipPop = false;
function sheetBack() {
  const open = !!S.st && SHEETS.some((k) => S[k]);
  if (open && !pushed) { pushed = true; history.pushState({ sheet: true }, '', location.href); } else if (!open && pushed) { pushed = false; skipPop = true; history.back(); }
}
addEventListener('popstate', () => {
  if (skipPop) { skipPop = false; history.replaceState(null, '', homeUrl()); return; }
  if (!pushed) return;
  pushed = false; S.prEdit = null;
  for (const k of SHEETS) S[k] = k === 'lib' ? null : false;
  render();
});
// aviso quando sobra conteúdo para baixo, na página ou na folha aberta
const moreEl = document.createElement('button');
moreEl.id = 'more'; moreEl.type = 'button'; moreEl.setAttribute('aria-label', 'Tem mais embaixo'); moreEl.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v13M4 10l6 6 6-6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
document.body.append(moreEl);
let seenMore = '';
const scroller = () => $('.sheet.open section') || document.documentElement;
function hintMore() {
  const el = scroller(), sheet = el !== document.documentElement, foot = $(sheet ? '.sheet.open .dock' : 'main:not(.bye) .cta'), solo = S.solo || S.ask || $('.tsolo');
  const left = el.scrollHeight - (sheet ? el.clientHeight : innerHeight) - (sheet ? el.scrollTop : scrollY);
  // no pódio a seta fica de fora: o que aparece cortado embaixo já mostra que há mais
  const quiet = (!sheet && S.st?.phase === 'final') || S.show || $('main:not(.bye) .casa, main:not(.bye) .cperg') || S.hold || S.st?.rew || solo || vez.el || grave.on || lost || parked || document.activeElement?.matches?.('input, textarea');
  const at = sheet ? el.closest('.sheet').dataset.key : $('main:not(.bye)')?.dataset.key + (S.tab || ''), y = sheet ? el.scrollTop : scrollY;
  if (y > 90) seenMore = at; // já rolou nesta tela: não precisa mais avisar
  if (moreEl.at !== at) { moreEl.at = at; moreEl.desde = Date.now(); }
  if (moreEl.classList.contains('on') && Date.now() - moreEl.desde > 6000) seenMore = at; // já avisou: sai da frente do texto
  moreEl.classList.toggle('on', left > (S.st?.phase === 'talk' ? 220 : 60) && !quiet && seenMore !== at);
  placeEmo(foot);
  moreEl.style.bottom = (foot ? foot.offsetHeight : 14) + 10 + 'px';
}
moreEl.addEventListener('click', () => { const el = scroller(); (el === document.documentElement ? window : el).scrollBy({ top: innerHeight * 0.55, behavior: calm.matches ? 'auto' : 'smooth' }); });
document.addEventListener('scroll', () => requestAnimationFrame(hintMore), { capture: true, passive: true });
addEventListener('resize', hintMore);
setInterval(hintMore, 900);

/* ---------- toques ---------- */
// seguir vai com o que esta tela mostra: se a mesa já mudou, o servidor ignora em vez de pular a fase seguinte
function adianta() {
  const s = S.st, em = {};
  for (const k of ['phase', 'game', 'round', 'turn', 'turno', 'vez', 'volta', 'passo', ...(s.turno == null ? ['n'] : []), ...(s.et ? ['k'] : [])]) if (['string', 'number'].includes(typeof s[k])) em[k] = s[k]; // com turno, n conta palavras; k é a etapa só no Golpe
  tell({ t: 'force', em });
}
let armT;
function armed(k) { // devolve true no segundo toque
  if (S.arm === k) { S.arm = null; clearTimeout(armT); return true; }
  S.arm = k; clearTimeout(armT);
  armT = setTimeout(() => { S.arm = null; render(); }, 3000);
  render(); return false;
}
const A = {
  ...REW_ACTS,
  gender(d) { S.g = d.g; store.set('g', S.g); },
  kind(d) {
    if (S.st.kind === d.k) return A.tab({ k: 'ajustes' }); // tocou de novo no jogo escolhido: abre a configuração
    S.st.kind = d.k; tell({ t: 'kind', kind: d.k });
  },
  sorteia() { tell({ t: 'sorteia' }); },
  espiou() { buzz(15); tell({ t: 'espiou' }); },
  peguei() { buzz(15); tell({ t: 'peguei', id: S.st.passa }); },
  adota(d) { const el = $('#sc'); if (!el.value.trim()) return need('#sc', 'Escreva o nome da pessoa.'); tell({ t: 'adota', name: el.value, g: d.g }); el.value = ''; },
  solta(d) { if (armed('solta' + d.id)) tell({ t: 'solta', id: d.id }); },
  dir() { S.st.cfg = { ...S.st.cfg, dir: -S.st.cfg.dir }; tell({ t: 'cfg', cfg: S.st.cfg }); },
  dot(d) {
    const p = S.st ? P(S.st.me) : { g: S.g, av: S.g === 'f' ? 26 : 5, lk: S.lk }, l = lookOf(p);
    l[d.k] = Number(d.v); S.lk = p.lk = l.join(''); store.set('lk', S.lk); buzz(10);
    if (S.st) tell({ t: 'look', lk: S.lk });
  },
  chapeu() {
    const p = P(S.st.me);
    S.nohat = p.nohat = !p.nohat; store.set('semChapeu', S.nohat ? '1' : ''); buzz(12); tell({ t: 'look', nohat: S.nohat });
  },
  cat() { tell({ t: 'cat' }); },
  goRate() { buzz(20); tell({ t: 'turn', at: S.st.turn, go: 'rate' }); },
  sim() { buzz(20); tell({ t: 'sim', at: S.st.turn }); },
  pededica() { buzz(15); tell({ t: 'pededica' }); },
  temp(d) { buzz(15); tell({ t: 'temp', k: d.k }); },
  rate() { tell({ t: 'rate', v: S.val }); },
  fala(d) { buzz(30); tell({ t: 'fala', v: d.v }); },
  likely() { if (S.pick) tell({ t: 'likely', target: S.pick }); },
  bet(d) { buzz(12); tell({ t: 'bet', v: Number(d.v) }); },
  npick(d) { buzz(10); S.nPick = { k: `h${S.st.game}.${S.st.round}`, v: d.v }; },
  nbet(d) { buzz(10); S.nBet = { k: `h${S.st.game}.${S.st.round}`, v: Number(d.v) }; },
  nconfirm() { const k = `h${S.st.game}.${S.st.round}`; if (S.nPick?.k === k && S.nBet?.k === k) { buzz(16); tell({ t: 'choose', v: S.nPick.v, bet: S.nBet.v }); S.nPick = S.nBet = null; } },
  cravaI() { const k = `h${S.st.game}.${S.st.round}`; buzz(14); S.crava = S.crava === k ? null : k; },
  choose(d) { const k = `h${S.st.game}.${S.st.round}`; buzz(12); moved = performance.now(); tell({ t: 'choose', v: d.v, conf: S.crava === k }); S.crava = null; },
  reage(d) { buzz(10); tell({ t: 'reage', v: d.v }); },
  ideiasC() { S.ideiasC = `d${S.st.game}.${S.st.round}.${S.st.day}`; render(); },
  passa() { const at = S.st.turn; if (armed('passa' + at)) tell({ t: 'turn', at, text: '' }); },
  found() { const at = S.st.turn; if (armed('found' + at)) tell({ t: 'found', at }); },
  lobby() { tell({ t: 'lobby' }); },
  skip() { stopRoll(); render(); },
  notaAba(d) { S.notaOn = !!d.k; buzz(8); scrollTo(0, 0); },
  notaNao() { salvaNota('n'); },
  notaVira(d) { const N = notas(), o = N.l.find((q) => q.t === d.t); if (o) { o.v = o.v === 's' ? 'n' : 's'; store.set('dicas', N); buzz(10); } },
  notaTira(d) { const N = notas(); N.l = N.l.filter((q) => q.t !== d.t); store.set('dicas', N); buzz(10); },
  tab(d) { S.tab = d.k; S.how = false; scrollTo(0, 0); },
  aba(d) { S.aba = d.k; S.arm = null; },
  shelf() { S.shelf = !S.shelf; S.arm = null; },
  tour() { S.tour = S.tour ? false : 'lista'; S.menu = false; },
  tourGo(d) { S.tour = d.k; const el = $('.sheet.open section'); if (el) el.scrollTop = 0; },
  pular() { if (armed('pular')) { buzz(30); tell({ t: 'pular' }); } },
  co(d) { S.st.co = S.st.co === d.id ? null : d.id; tell({ t: 'co', id: d.id }); },
  swap(d) { if (armed('swap' + d.k)) { S.shelf = false; tell({ t: 'lobby', kind: d.k }); } },
  closet() { S.closet = !S.closet; S.menu = false; if (S.closet && SKINS[P(S.st.me).skin]) S.set = SKINS[P(S.st.me).skin].set; },
  set(d) { S.set = d.k; const el = $('.sheet.open section'); if (el) el.scrollTop = 0; },
  skin(d) { S.skin = d.k; store.set('skin', d.k); P(S.st.me).skin = d.k; buzz(12); tell({ t: 'look', skin: d.k }); },
  lucky() { // passa pelas fantasias como numa roleta e para em uma
    const all = Object.keys(SKINS).filter((k) => k !== S.skin), any = () => all[Math.floor(Math.random() * all.length)];
    if (S.lucky) return;
    S.lucky = true;
    let i = 0;
    const step = () => {
      if (!S.st || !S.closet) { S.lucky = false; if (S.st) tell({ t: 'look', skin: S.skin }); return; }
      const k = any(); S.set = SKINS[k].set;
      if (i++ < (calm.matches ? 0 : 14)) { P(S.st.me).skin = k; buzz(8); render(); setTimeout(step, 60 + i * i * 1.6); return; }
      S.lucky = false; A.skin({ k }); render();
      const b = $('.mirror .orn')?.getBoundingClientRect(); if (b) sparks(b.x + b.width / 2, b.y + b.height / 2, 26);
    };
    step();
  },
  how() { S.how = !S.how; },
  nocode() { S.invited = false; S.code = ''; history.replaceState(null, '', '/'); },
  emotes() { store.set('semEmotes', muted() ? null : true); },
  silencio() { buzz(12); tell({ t: 'silencio', v: !S.st.cfg.silencio }); },
  sons() { const liga = !!store.get('semSom'); store.set('semSom', liga ? null : true); if (liga) som('vez'); },
  menu() { S.menu = !S.menu; S.arm = null; },
  mesa() { S.mesa = !S.mesa; S.menu = false; S.arm = null; S.drag = S.order = null; },
  deixa() { S.deixa = [...(S.deixa || []), ...novatos().map((i) => S.st.game + i)]; },
  poe(d) { const modo = S.st.entra?.modo; if (modo === 'vivo' || armed('poe' + d.id)) { tell({ t: 'poe', id: d.id, modo }); S.mesa = false; } },
  here() { parked = false; resuming = true; connect(); },
  async share() {
    const link = invite();
    const text = `Vem jogar Mesa Cheia! Sala ${S.st.code}`;
    if (navigator.share) { try { await navigator.share({ title: 'Mesa Cheia', text, url: link }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    window.open('https://wa.me/?text=' + encodeURIComponent(`${text}\n${link}`), '_blank', 'noopener');
  },
  step(d) { S.st.cfg = { ...S.st.cfg, [d.k]: Number(d.v) }; tell({ t: 'cfg', cfg: S.st.cfg }); },
  mode(d) { S.st.cfg = { ...S.st.cfg, ...MODES[d.k] }; tell({ t: 'cfg', cfg: S.st.cfg }); },
  own(d) { S.st.cfg = { ...S.st.cfg, own: !!d.v }; tell({ t: 'cfg', cfg: S.st.cfg }); },
  flip(d) { S.st.cfg = { ...S.st.cfg, [d.k]: !S.st.cfg[d.k] }; tell({ t: 'cfg', cfg: S.st.cfg }); },
  pack(d) {
    const on = S.st.cfg.packs, l = on.includes(d.k) ? on.filter((k) => k !== d.k) : [...on, d.k];
    if (!l.length && d.k === 'geral') return toast('Marque outro grupo antes de tirar este.');
    const contra = { criancas: 'adultos', adultos: 'criancas' }[d.k]; // um não combina com o outro: vale o último que marcou
    if (l.includes(d.k) && l.includes(contra)) l.splice(l.indexOf(contra), 1);
    S.st.cfg = { ...S.st.cfg, packs: l.length ? l : ['geral'] }; tell({ t: 'cfg', cfg: S.st.cfg });
  },
  ...TUT_ACTS, // start e o tutorial
  duoAsk(d) { setDuo(Number(d.i), { p: !!d.v }); buzz(10); },
  lib(d) {
    document.activeElement?.blur();
    const n = S.st.cfg.words, free = Array.from({ length: n }, (_, i) => i).find((i) => !String(S.draft[i] || '').trim());
    S.lib = { i: d.i === undefined ? free ?? n - 1 : Number(d.i), tab: S.libTab || S.st.cfg.packs[0] };
    if (!libList()) tell({ t: 'lib' });
  },
  libTab(d) { S.lib.tab = S.libTab = d.k; const el = $('.sheet.open section'); if (el) el.scrollTop = 0; },
  libClose() { S.lib = null; },
  libPick(d) {
    const L = libList(), i = S.lib.i, raw = (L.find((x) => x.k === S.lib.tab) || L[0]).list[d.n], v = dil(raw);
    if (S.st.kind !== 'isso') {
      const el = $(`main:not(.bye) [data-w="${i}"]`);
      S.lib = null; buzz(15); if (el) { el.value = raw; draft(el); }
      return;
    }
    setDuo(i, v); S.lib = null; buzz(15);
    for (const k of ['a', 'b']) { const el = $(`main:not(.bye) [data-duo="${i}"][data-s="${k}"]`); if (el) el.value = v[k]; }
  },
  editwords() { S.draft = S.st.words || []; tell({ t: 'editWords' }); },
  force() { if (armed('force')) adianta(); },
  seen() { tell({ t: 'seen' }); },
  turn() { tell({ t: 'turn', at: S.st.turn, text: $('main:not(.bye) #clue')?.value || '' }); },
  clueFor(d) { S.clueFor = S.clueFor === d.id ? null : d.id; if (!S.clueFor) S.clue = null; },
  more(d) { buzz(12); tell({ t: 'more', v: d.v }); },
  pick(d) {
    buzz(10);
    const n = S.st.phase === 'vote' ? S.st.nImps : 1;
    if (n < 2) { S.pick = S.pick === d.id ? null : d.id; return; }
    const l = S.picks || [];
    S.picks = l.includes(d.id) ? l.filter((i) => i !== d.id) : [...l, d.id].slice(-n); // passou da conta: sai o primeiro
  },
  vote() { if (S.st.nImps > 1) { if (S.picks?.length === S.st.nImps) tell({ t: 'vote', targets: S.picks }); } else if (S.pick) tell({ t: 'vote', target: S.pick }); },
  judge(d) { tell({ t: 'judge', id: d.id, ok: !!d.ok }); },
  next() { tell({ t: 'next' }); },
  finish() { if (armed('finish')) tell({ t: 'finish' }); },
  again() { tell({ t: 'again' }); },
  voto(d) { buzz(10); tell({ t: 'voto', kind: d.k }); },
  prox() { tell({ t: 'prox' }); },
  irVoto() { $('main:not(.bye) .votacao')?.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' }); },
  kick(d) { if (armed('kick' + d.id)) tell({ t: 'kick', id: d.id }); },
  leave() { if (armed('leave')) tell({ t: 'leave' }); },
  adminTap() {
    if (S.st?.isAdmin) return;
    S.adminTaps = (S.adminTaps || 0) + 1;
    clearTimeout(S.adminTapT);
    S.adminTapT = setTimeout(() => { S.adminTaps = 0; }, 2500);
    if (S.adminTaps >= 7) { S.adminTaps = 0; const k = prompt('Chave:'); if (k) tell({ t: 'adminAuth', key: k.trim() }); }
  },
  admAdd(d) { tell({ t: 'adminBots', do: 'add', n: Number(d.n) || 1 }); },
  admAuto() { tell({ t: 'adminBots', do: 'auto' }); },
  admClear() { tell({ t: 'adminBots', do: 'clear' }); },
  ...CITY_ACTS,
  ...NEW_ACTS,
  ...THROW_ACTS, // jogar coisas nos outros
  ...JG_ACTS, // joguinhos da sala de espera
  ...TV_ACTS,
};
document.addEventListener('click', (e) => {
  if (dragged) { dragged = false; return; }
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  if (performance.now() - moved < 600 && /^(turn|next|again|start|lobby|found|more|ready|accuse|shoot|sentence|bet|page)$/.test(b.dataset.a)) return; // segundo toque de um toque duplo
  if (S.tv !== null) { if (!b.dataset.a.startsWith('tv')) return; } // na TV, só os botões dela
  else if (S.st && lost) return toast('Reconectando, só um instante.');
  A[b.dataset.a](b.dataset, b);
  render();
});
// tocou antes de a conexão abrir: guarda o pedido e envia assim que der
let pending = null;
function enter(o) { S.busy = true; pending = o; if (!tell(o)) { if (!sock || sock.readyState > 1) connect(); } }
const F = {
  ...NEW_FORMS,
  ...TV_FORMS,
  create() {
    if (!S.name.trim()) return need('#name', 'Escreva seu nome primeiro.');
    if (!S.g) return need('.looks', 'Escolha seu boneco.');
    enter({ t: 'create', heard: store.get('heard') || undefined, g: S.g, skin: S.skin, lk: S.lk, nohat: S.nohat, name: S.name }); 
  },
  join() {
    if (!S.name.trim()) return need('#name', 'Escreva seu nome primeiro.');
    if (S.code.length !== 4) return need('#code', 'O código tem 4 letras.');
    if (!S.g) return need('.looks', 'Escolha seu boneco.');
    enter({ t: 'join', heard: store.get('heard') || undefined, g: S.g, skin: S.skin, lk: S.lk, nohat: S.nohat, name: S.name, code: S.code }); 
  },
  words() {
    if (S.st.kind === 'isso') {
      if (S.st.words || Date.now() - filled < 900) return;
      const all = duos(), half = all.findIndex((d) => !d.a.trim() !== !d.b.trim()), none = all.filter((d) => !d.a.trim() && !d.b.trim()).length;
      const box = (i, k) => $(`main:not(.bye) [data-duo="${i}"][data-s="${k}"]`);
      if (half >= 0) return need(box(half, all[half].a.trim() ? 'b' : 'a'), 'Falta a outra opção deste dilema.');
      if (none) {
        S.fill = 'ask'; toast(none === 1 ? 'Falta 1 dilema. Escreva ou segure o botão.' : `Faltam ${none} dilemas. Escreva ou segure o botão.`);
        return all.forEach((d, i) => { if (!d.a.trim()) shake(box(i, 'a').closest('fieldset')); });
      }
      document.activeElement?.blur();
      return tell({ t: 'words', words: all.map(undil) });
    }
    const all = [...document.querySelectorAll('main:not(.bye) [data-w]')];
    if (!all.length || Date.now() - filled < 900) return; // soltou o botão depois de completar
    const empty = all.filter((x) => !x.value.trim());
    if (empty.length) { // toque simples não completa nada: mostra o que falta e ensina a segurar
      S.fill = 'ask'; toast(empty.length === 1 ? 'Falta 1. Escreva ou segure o botão.' : `Faltam ${empty.length}. Escreva ou segure o botão.`);
      return empty.forEach(shake);
    }
    const low = all.map((x) => x.value.trim().toLowerCase());
    const dup = low.findIndex((x, i) => low.indexOf(x) !== i);
    if (dup >= 0) return need(all[dup], 'Essa você já escreveu.');
    document.activeElement?.blur();
    tell({ t: 'words', words: all.map((x) => x.value) });
  },
  spoke() { document.activeElement?.blur(); A.turn(); },
  clue(f) { const c = $('input', f); if (!c.value.trim()) return need(c, 'Escreva a palavra falada.'); c.blur(); tell({ t: 'clue', id: f.dataset.id, text: c.value }); },
  guess() { const g = $('#g'); if (!g.value.trim()) return need(g, 'Escreva um chute.'); g.blur(); tell({ t: 'guess', text: g.value }); },
};
document.addEventListener('input', (e) => { if (e.target.id === 'nota') S.notaTxt = e.target.value; });
document.addEventListener('submit', (e) => { e.preventDefault(); if (e.target.dataset.f === 'nota') salvaNota('s'); F[e.target.dataset.f]?.(e.target); render(); });
function need(q, text) {
  const el = typeof q === 'string' ? $(q) : q;
  toast(text); el.focus(); shake(el);
}
function shake(el) {
  if (!calm.matches) el.animate([0, -7, 6, -4, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 280, easing: 'ease-out' });
}
function draft(el) {
  if (S.fill) { S.fill = null; render(); }
  S.draft[el.dataset.w] = el.value;
  store.set('draft:' + S.st.code + S.st.game + (S.st.gente ? S.st.me : ''), S.draft); // se a tela apagar no meio, nada se perde
}
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.name === 'name') { S.name = t.value; } else if (t.name === 'code') { t.value = S.code = t.value.toUpperCase().replace(/[^A-Z]/g, ''); } else if (t.dataset.w) draft(t); else if (t.dataset.duo) { const ask = S.fill; setDuo(Number(t.dataset.duo), { [t.dataset.s]: t.value }); if (ask) render(); } else if (t.dataset.clue) S.clue = { k: t.dataset.clue, v: t.value };
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.dataset?.duo) {
    const all = [...document.querySelectorAll('main:not(.bye) [data-duo]')], nx = all[all.indexOf(e.target) + 1];
    if (nx) { e.preventDefault(); nx.focus(); }
  }
  if (e.key === 'Enter' && e.target.dataset?.w) {
    const nx = $(`main:not(.bye) [data-w="${Number(e.target.dataset.w) + 1}"]`);
    if (nx) { e.preventDefault(); nx.focus(); }
  }
  if (e.key === ' ' && !e.repeat && e.target.closest?.('[data-fill]')) fillHold(true);
  if (e.key === ' ' && !e.repeat && e.target.closest?.('[data-hold]')) { e.preventDefault(); hold(true); }
  if (e.target.closest?.('[data-dial]') && /^Arrow/.test(e.key)) { e.preventDefault(); aim(S.val + (/Right|Up/.test(e.key) ? 1 : -1)); }
  if (e.key === 'Escape' && (S.menu || S.closet || S.shelf || S.lib || S.brief)) { S.brief = false; S.menu = S.closet = S.shelf = false; S.lib = null; render(); }
});
document.addEventListener('keyup', (e) => { if (e.key === ' ' && S.fill === 'holding') fillHold(false); if (e.key === ' ' && S.hold) { e.preventDefault(); hold(false); } });

// segurar o Seguir com campo vazio: completa o que falta com ideias dos temas marcados
let fillT, filled = 0;
function fillHold(v) {
  clearTimeout(fillT);
  if (!v) { if (S.fill === 'holding') { S.fill = 'ask'; render(); } return; }
  const duo = S.st.kind === 'isso', blank = (d) => !d.a.trim() && !d.b.trim();
  if (duo ? S.st.words || !duos().some(blank) || duos().some((d) => !blank(d) && !(d.a.trim() && d.b.trim())) : ![...document.querySelectorAll('main:not(.bye) [data-w]')].some((x) => !x.value.trim())) return;
  S.fill = 'holding'; buzz(15); render();
  fillT = setTimeout(() => {
    if (duo) {
      S.fill = null;
      if (lost || S.st.words) return render();
      const all = duos(), used = all.map(undil), free = S.st.ideas.filter((t) => !used.includes(t));
      filled = Date.now(); $('#toast').classList.remove('on'); buzz(60);
      tell({ t: 'words', words: all.map((d) => blank(d) ? free.splice(Math.floor(Math.random() * free.length), 1)[0] || '' : undil(d)) });
      return render();
    }
    const all = [...document.querySelectorAll('main:not(.bye) [data-w]')], low = (t) => t.trim().toLowerCase();
    S.fill = null;
    if (!all.length || lost) return render();
    const used = all.map((x) => low(x.value)), free = S.st.ideas.filter((t) => !used.includes(low(t)));
    const words = all.map((x) => x.value.trim() || free.splice(Math.floor(Math.random() * free.length), 1)[0] || '');
    filled = Date.now(); $('#toast').classList.remove('on'); buzz(60); document.activeElement?.blur();
    tell({ t: 'words', words }); render();
  }, 1100);
}
document.addEventListener('pointerdown', (e) => { if (e.isPrimary && e.button === 0 && e.target.closest('[data-fill]')) fillHold(true); });

// segurar para espiar: soltou, escondeu
let holdT;
function hold(v) {
  if (S.hold === v) return;
  S.hold = v; clearTimeout(holdT);
  if (v) {
    buzz(15);
    if (['reveal', 'ask', 'tra_ver', 'sur_vai', 'pre_papel'].includes(S.st.phase)) { const k = $('main:not(.bye)').dataset.key; holdT = setTimeout(() => { S.peeked = k; render(); }, 450); }
  }
  render();
}
document.addEventListener('pointerdown', (e) => { if (S.st && e.isPrimary && e.button === 0 && e.target.closest('[data-hold]')) hold(true); });
for (const ev of ['pointerup', 'pointercancel', 'blur']) addEventListener(ev, () => { if (S.hold) hold(false); if (S.fill === 'holding') fillHold(false); });
document.addEventListener('contextmenu', (e) => { if (e.target.closest('[data-hold],[data-a],[data-fill]')) e.preventDefault(); });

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
  const r = grab.el.closest('.table')?.getBoundingClientRect();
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

/* ---------- avisos e confete ---------- */
let toastT;
function toast(text) { const t = $('#toast'); t.textContent = text; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200); }

const cv = $('#fx'), g = cv.getContext('2d');
let bits = [], raf = 0, last = 0;
function size() { const d = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; g.setTransform(d, 0, 0, d, 0, 0); }
addEventListener('resize', size); size();
function paint() { if (!raf && !calm.matches && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); } }
document.addEventListener('visibilitychange', paint);
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; raf = 0;
  const W = innerWidth, H = innerHeight;
  const d = cv.width / W; g.setTransform(d, 0, 0, d, 0, 0); // o navegador pode ter descartado o desenho e voltado sem a escala
  g.clearRect(0, 0, W, H);
  bits = bits.filter((b) => {
    b.vy += (b.star ? 90 : 620) * dt; b.vx *= 1 - 1.1 * dt; b.vy *= 1 - 0.9 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt;
    if (b.star) { // brilho de quatro pontas que pisca e some
      b.life -= dt; if (b.life <= 0) return false;
      const z = b.s * Math.min(1, b.life * 2.5) * (0.7 + 0.3 * Math.sin(b.life * 26)), k = z * 0.28;
      g.save(); g.translate(b.x, b.y); g.rotate(b.a * 0.2); g.fillStyle = b.c; g.strokeStyle = INK; g.lineWidth = 2; g.beginPath();
      for (let i = 0; i < 8; i++) { const r = i % 2 ? k : z, q = i * Math.PI / 4; g.lineTo(Math.cos(q) * r, Math.sin(q) * r); }
      g.closePath(); g.fill(); if (z > 7) g.stroke(); g.restore(); return true;
    }
    g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.scale(1, Math.cos(b.a * 2.3)); g.fillStyle = b.c; g.fillRect(-b.s / 2, -b.s / 3, b.s, b.s / 1.5); g.restore();
    return b.y < H + 30;
  });
  if (bits.length) { if (!document.hidden) raf = requestAnimationFrame(frame); }
}
function sparks(x, y, n = 44) {
  if (calm.matches) return;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI + Math.random() * 0.4, v = 140 + Math.random() * 420;
    bits.push({ star: true, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: Math.random() * 6, w: 4, s: 8 + Math.random() * 13, life: 0.7 + Math.random() * 0.9, c: ['#ffc83d', '#ffffff', '#ff9dba'][i % 3] });
  }
  paint();
}
function confetti(n = 110) {
  if (calm.matches) return;
  for (let i = 0; i < n; i++) {
    const L = i % 2, a = (L ? -0.62 : -0.38) * Math.PI + (Math.random() - 0.5) * 0.7, v = 480 + Math.random() * 720;
    bits.push({ x: L ? innerWidth + 8 : -8, y: innerHeight * 0.72, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: Math.random() * 6, w: (Math.random() - 0.5) * 12, s: 9 + Math.random() * 8, c: HUES[Math.floor(Math.random() * 6)] });
  }
  paint();
}

/* ---------- prendas ---------- */
const DRINKS = ['Cerveja', 'Vinho', 'Espumante', 'Caipirinha', 'Refrigerante', 'Suco', 'Água'];
const MUCH = ['1 gole', '2 goles', 'meio copo pequeno'];
const PAYS = {
  impostor: 'o impostor pego. Se ele escapar, alguém que errou o voto.',
  nota: 'quem deu o chute mais longe da nota.',
  cidade: 'alguém do lado que perdeu.',
  quemsou: 'o último a descobrir quem é, no fim do jogo.',
  provavel: 'o mais votado.',
  nunca: 'alguém que já fez.',
  isso: 'alguém que errou o palpite. Se todos acertarem, o alvo. No jeito antigo, alguém do lado com menos gente.',
  ...NEW_PAYS,
};
const TOAST = `<svg class="toastart" viewBox="0 0 84 64" aria-hidden="true"><g stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><g transform="rotate(12 24 36)"><path d="M10 16h26l-3 42H13z" fill="#fff"/><path d="M11 30h24l-2 28H13z" fill="#ffc83d"/></g><g transform="rotate(-12 60 36)"><path d="M48 16h26l-3 42H51z" fill="#fff"/><path d="M49 26h24l-2 32H51z" fill="#ff5a4d"/></g><path d="M42 2v7M31 5l3 5M53 5l-3 5" fill="none"/></g></svg>`;
const prSay = (t) => { const c = S.st.prendas; return t.replace(/\{(quanto|bebida)\}/g, (_, k) => k === 'quanto' ? c.much : c.drink[0].toLowerCase() + c.drink.slice(1)); };
const prSw = (a, label, on, extra = '') => `<button type="button" class="sw" role="switch" data-a="${a}" ${extra} aria-checked="${on}" aria-label="${esc(label)}"><i></i></button>`;
function prendaRack() {
  const c = S.st.prendas;
  return `<button class="rack prack" data-key="prack" data-a="prendas">${TOAST}<span><b>Prendas</b>${c.on ? `Ligadas: ${esc(c.much)} de ${esc(prSay('{bebida}'))}` : 'Desligadas. Toque para ver como é'}</span></button>`;
}
function prendaCard() {
  const s = S.st, x = s.prenda;
  if (!x) return '';
  const me = x.id === s.me, can = (me || isHost()) && !x.done;
  return `<div class="tag prenda ${x.done ? 'ok' : ''}" data-key="pr${s.game}.${s.round}.${x.id}"><i class="shine"></i><svg class="stars" viewBox="0 0 300 90" aria-hidden="true"><g fill="#fff" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round">${[[34, 34, 15], [262, 26, 18], [70, 70, 10], [232, 72, 11]].map(([a, b, r]) => `<path d="M${a} ${b - r}l${r * 0.28} ${r * 0.72} ${r * 0.72} ${r * 0.28}-${r * 0.72} ${r * 0.28}-${r * 0.28} ${r * 0.72}-${r * 0.28}-${r * 0.72}-${r * 0.72}-${r * 0.28} ${r * 0.72}-${r * 0.28}z"/>`).join('')}</g></svg>
    ${orn(P(x.id))}<h2>${me ? 'Você' : esc(P(x.id).name)} paga:</h2><strong class="pop" data-key="t${esc(x.k + x.text)}" style="font-size:${fit(x.text, 260, 28)}px">${esc(x.text)}</strong>
    ${x.done ? '<p class="pop" data-key="ok">Prenda cumprida!</p>' : can ? `<div class="pay" data-key="pay">${btn('prendaDone', 'Cumpriu')}${x.swapped ? '' : '<button class="btn alt" data-a="prendaSwap">Trocar prenda</button>'}</div>` : ''}</div>`;
}
function prendaForm(d) { // escrever uma nova (sem d) ou mudar uma que já existe
  return `<form data-f="prenda" class="form prform" data-key="f${d ? d.id : 'new'}"><label for="prtxt">${d ? 'Mudar a prenda' : 'Sua prenda'}</label><input id="prtxt" maxlength="60" autocomplete="off" enterkeyhint="done" placeholder="Conte uma piada" value="${esc(S.prText)}">
    <div class="line"><span>É de beber<small>{quanto} e {bebida} viram o que você escolheu acima.</small></span>${prSw('prendaWet', 'É de beber', S.prWet)}</div>
    <button class="btn">Guardar</button><div class="line">${d ? `<button type="button" class="link left" data-a="prendaDel" data-id="${d.id}">Apagar</button>` : ''}<button type="button" class="link left" data-a="prendaEdit">Cancelar</button></div></form>`;
}
function prendaSheet() {
  const s = S.st, c = s.prendas, boss = isHost(), low = (d) => d.drink ? '<small>de beber</small>' : '';
  const chips = (a, list, now) => `<div class="modes chips">${list.map((k) => `<button data-key="c${esc(k)}" data-a="${a}" data-k="${esc(k)}" aria-pressed="${k === now}">${esc(k)}</button>`).join('')}</div>`;
  const setup = () => boss ? `
      <h2 data-key="h1">O que vai ser servido</h2><div data-key="d1">${chips('prendaDrink', DRINKS.includes(c.drink) ? DRINKS : [...DRINKS, c.drink], c.drink)}</div>
      <form data-f="drink" class="form drinkform" data-key="df"><label for="prdrink">Outra bebida</label><input id="prdrink" maxlength="24" autocomplete="off" enterkeyhint="done" placeholder="Guaraná" value="${esc(S.prDrink)}"><button class="btn">Usar</button></form>
      <h2 data-key="h2">Quanto</h2><div data-key="d2">${chips('prendaMuch', MUCH, c.much)}</div>
      <h2 data-key="h3">Prendas, ${c.list.filter((d) => d.on).length} ligadas</h2>
      <ul class="cfg prlist" data-key="d3">${c.list.map((d) => `<li data-key="i${d.id}">${S.prEdit === d.id ? prendaForm(d) : `<button data-a="prendaEdit" data-id="${d.id}" aria-label="Mudar: ${esc(prSay(d.text))}"><span>${esc(prSay(d.text))}${low(d)}</span><u>Mudar</u></button>${prSw('prendaOn', prSay(d.text), d.on, `data-id="${d.id}"`)}`}</li>`).join('')}</ul>
      <div data-key="d4">${S.prEdit === 'new' ? prendaForm() : c.list.length < 20 ? '<button class="btn alt" data-key="add" data-a="prendaEdit" data-id="new">Escrever uma prenda</button>' : '<p class="note" data-key="full">A lista está cheia: são até 20.</p>'}</div>` : `
      <h2 data-key="h1">O que vai ser servido</h2><p data-key="d1">${esc(c.drink)}, ${esc(c.much)} por prenda.</p>
      <h2 data-key="h3">Prendas</h2><ul class="cfg prlist" data-key="d3">${c.list.filter((d) => d.on).map((d) => `<li data-key="i${d.id}"><span>${esc(prSay(d.text))}${low(d)}</span></li>`).join('')}</ul>`;
  return `<div class="sheet ${S.prendas ? 'open' : ''}" data-key="prendas" ${S.prendas ? '' : 'inert'}><button class="shade" data-a="prendas" aria-label="Fechar prendas"></button><section role="dialog" aria-label="Prendas"><div class="back" data-key="back"><button data-a="prendas">Voltar</button></div>${!S.prendas ? '' : `
      <h2 data-key="h0">Prendas</h2><p data-key="p0">A cada rodada, no máximo uma pessoa paga. ${boss ? 'Você escolhe tudo.' : `${esc(P(s.host).name)} escolhe.`}</p>
      <ul class="cfg" data-key="u0"><li><span>Jogar com prendas</span>${boss ? prSw('prendaFlip', 'Jogar com prendas', c.on) : `<b>${c.on ? 'Sim' : 'Não'}</b>`}</li></ul>
      <div class="line dry" data-key="dry"><span><b>Não vou beber</b>Você só recebe prendas sem bebida. Ninguém fica sabendo.</span>${prSw('prendaDry', 'Não vou beber', s.dry)}</div>
      <p class="note" data-key="age">Bebida é só para maiores. Quem dirige não bebe.</p>
      ${c.on ? setup() : ''}
      <h2 data-key="h5">Quem paga</h2><ul class="how" data-key="d5">${[s.kind, ...Object.keys(GAMES).filter((k) => k !== s.kind)].map((k) => `<li data-key="q${k}"><b>${GAMES[k].name}:</b> ${PAYS[k]}</li>`).join('')}</ul>
      <div class="dock" data-key="dock"><button class="btn" data-a="prendas">Pronto</button></div>`}</section></div>`;
}
const prTell = (o) => tell({ t: 'prendas', ...o });
Object.assign(S, { prendas: false, prEdit: null, prText: '', prWet: false, prDrink: '' });
Object.assign(A, {
  prendas() { S.prendas = !S.prendas; S.menu = false; },
  prendaFlip() { S.st.prendas.on = !S.st.prendas.on; prTell({ on: S.st.prendas.on }); },
  prendaDrink(d) { S.st.prendas.drink = d.k; prTell({ drink: d.k }); },
  prendaMuch(d) { S.st.prendas.much = d.k; prTell({ much: d.k }); },
  prendaOn(d) { const x = S.st.prendas.list.find((i) => i.id === d.id); x.on = !x.on; prTell({ item: { id: d.id, on: x.on } }); },
  prendaEdit(d) {
    const x = S.st.prendas.list.find((i) => i.id === d.id);
    S.prEdit = d.id || null; S.prText = x ? x.text : ''; S.prWet = !!x?.drink;
    render(); $('#prtxt')?.focus();
  },
  prendaWet() { S.prWet = !S.prWet; },
  prendaDel(d) { S.prEdit = null; S.st.prendas.list = S.st.prendas.list.filter((i) => i.id !== d.id); prTell({ del: d.id }); },
  prendaDry() { S.st.dry = !S.st.dry; store.set('dry', S.st.dry || null); tell({ t: 'dry', v: S.st.dry }); },
  prendaSwap() { buzz(20); tell({ t: 'prendaSwap', k: S.st.prenda.k }); },
  prendaDone() { buzz([20, 60, 40]); tell({ t: 'prendaDone', k: S.st.prenda.k }); const b = $('main:not(.bye) .prenda')?.getBoundingClientRect(); if (b) sparks(b.x + b.width / 2, b.y + b.height / 3, 26); },
});
Object.assign(F, {
  prenda() {
    const text = S.prText.trim(), flat = (t) => t.trim().toLowerCase();
    if (!text) return need('#prtxt', 'Escreva a prenda.');
    if (S.st.prendas.list.some((d) => d.id !== S.prEdit && flat(d.text) === flat(text))) return need('#prtxt', 'Essa prenda já está na lista.');
    if (prTell({ item: { id: S.prEdit === 'new' ? undefined : S.prEdit, text, drink: S.prWet } })) { S.prEdit = null; S.prText = ''; }
  },
  drink() {
    if (!S.prDrink.trim()) return need('#prdrink', 'Escreva qual é a bebida.');
    if (prTell({ drink: S.prDrink })) { S.prDrink = $('#prdrink').value = ''; $('#prdrink').blur(); }
  },
});
document.addEventListener('input', (e) => { if (e.target.id === 'prtxt') S.prText = e.target.value; else if (e.target.id === 'prdrink') S.prDrink = e.target.value; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && S.prendas) { S.prendas = false; render(); } });

/* ---------- a vez de cada um ---------- */
// Chamado no fim de todo render: compara com o que já foi mostrado e só anima o que mudou ao vivo.
const bust = (p, key, mine) => `<div class="spin land vivo ${mine ? 'dono' : ''}" data-key="${key}" data-vez>${mine ? RAYS : ''}${orn(p)}</div>`;
const STAR = '<svg viewBox="-20 -20 40 40" aria-hidden="true"><path d="M0-18L5-5 18 0 5 5 0 18-5 5-18 0-5-5z"/></svg>';
const vez = { seen: null, el: null, now: null, next: null, t: 0, eat: 0 };
const live = () => !calm.matches && !document.hidden && !S.hold && !S.menu && !S.closet && !S.shelf && !S.lib && !S.brief && !S.prendas && !S.st?.rew;
function cues() {
  const m = S.st;
  if (!m) { vez.seen = null; endVez(); return; }
  if (S.show) { // a roleta manda: guarda só quem ela apresentou
    endVez();
    vez.wheel = S.show.kind === 'wheel' && m.phase !== 'ask' ? S.show.id : null;
    return;
  }
  const old = vez.seen, turning = ['talk', 'ask', 'play'].includes(m.phase);
  const who = turning ? m.order[m.turn % m.order.length] : null, at = `${m.code}.${m.game}`;
  const cue = who && `${at}.${m.phase}.${m.round}.${who}`, step = `${at}.${m.phase}.${m.round}`;
  const seen = vez.seen = { at, step, cue, who, phase: m.phase, found: m.found || [], done: P(m.me).done, score: who ? P(who).score : 0 };
  const wheel = vez.wheel; vez.wheel = null;
  if (!old) return; // entrou agora ou recarregou: vê a tela parada
  // quem a roleta apresentou não vê a tela da vez, mas precisa ouvir que é a sua
  if (wheel === m.me && who === m.me && ['talk', 'play'].includes(m.phase)) som('vez');
  if (old.step === step && !old.done && seen.done && live()) react(m.phase);
  let hit = null; // acertou no Quem Sou Eu?; o último acerto já chega com a fase final
  if (old.at === at && old.phase === 'play') hit = m.phase === 'play' ? m.found.find((i) => !old.found.includes(i)) : m.phase === 'final' && old.who && P(old.who).score > old.score ? old.who : null;
  const list = [];
  if (hit) list.push({ hit: true, id: hit, title: hit === m.me ? 'Você acertou!' : `${P(hit).name} acertou!`, sub: `Era ${m.names?.[hit] || 'isso mesmo'}`, ms: 1900 });
  if (cue && cue !== old.cue && who !== wheel) {
    const mine = who === m.me;
    list.push({ mine, id: who, title: mine ? 'Sua vez!' : P(who).name, sub: { talk: mine ? 'fale uma palavra' : 'fala agora', ask: mine ? 'invente a pergunta' : 'faz a pergunta', play: mine ? 'quem é você?' : 'pergunta agora' }[m.phase], ms: mine ? 1700 : 1400 });
  }
  if (list.length) {
    if (!live()) { endVez(); if (list[list.length - 1].mine && !document.hidden) { buzz([70, 50, 70]); som('vez'); } return; }
    if (vez.now?.hit && !hit) { vez.next = list[0]; return; } // não corta a comemoração, mostra a vez nova em seguida
    vez.next = list[1] || null;
    startVez(list[0]);
  } else if (vez.now && !vez.now.hit && cue !== old.cue) endVez();
}
function startVez(c) {
  const again = !!vez.el; // a vez mudou no meio: troca a pessoa sem fechar a cortina
  clearTimeout(vez.t); vez.el?.remove();
  const spot = S.st.players.findIndex((p) => p.id === c.id), el = document.createElement('div');
  el.id = 'vez'; el.setAttribute('aria-hidden', 'true');
  el.className = `${c.mine ? 'mine' : ''} ${c.hit ? 'hit' : ''} ${again ? 'again' : ''}`;
  el.dataset.tone = c.mine ? 'yellow' : c.hit ? 'green' : ['sky', 'pink', 'red'][Math.max(0, spot) % 3];
  const size = Math.min(fit(c.title, innerWidth - 44, 104), innerHeight * 0.125);
  el.innerHTML = `<div class="vfundo"></div><div class="vluz">${RAYS}</div><div class="vcara"><div class="vivo">${orn(P(c.id))}</div></div><div class="vnome"><b style="font-size:${size.toFixed(0)}px">${esc(c.title)}</b><span>${esc(c.sub)}</span></div>${Array.from({ length: 6 }, (_, i) => `<i class="vstar" style="--i:${i}">${STAR}</i>`).join('')}`;
  document.body.append(el); document.body.classList.add('vez-on');
  vez.el = el; vez.now = c;
  if (c.mine) { buzz([80, 50, 80, 50, 260]); som('vez'); } else if (c.hit) buzz([50, 40, 120]);
  if (c.mine || c.hit) setTimeout(() => { if (vez.el === el) sparks(innerWidth / 2, innerHeight * 0.6, c.hit ? 30 : 16); }, 260);
  if (c.hit) confetti(50);
  vez.t = setTimeout(() => { const n = vez.next; vez.next = null; if (n) startVez(n); else settle(); }, c.ms);
}
function settle() { // o boneco voa até o lugar dele na tela normal
  const el = vez.el; if (!el) return;
  clearTimeout(vez.t); vez.now = vez.next = null;
  el.style.pointerEvents = 'none';
  const from = $('.vcara', el), goal = $('main:not(.bye) [data-vez] > .orn'), ease = 'cubic-bezier(.23,1,.32,1)';
  for (const x of el.children) if (x !== from) x.animate([{ opacity: getComputedStyle(x).opacity }, { opacity: 0 }], { duration: 200, easing: 'ease-out', fill: 'forwards' });
  const a = from.getBoundingClientRect(), b = goal?.getBoundingClientRect();
  if (b?.width && b.bottom > 0 && b.top < innerHeight) {
    const k = Math.min(b.width / 80, b.height / 88) / (a.width / 80);
    from.animate([{ transform: 'none' }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(${k})` }], { duration: 380, easing: ease, fill: 'forwards' });
    vez.t = setTimeout(() => { endVez(); goal.parentNode.animate([{ transform: 'none' }, { transform: 'scale(1.05,.95)' }, { transform: 'none' }], { duration: 240, easing: ease }); }, 380);
  } else {
    from.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-out', fill: 'forwards' });
    vez.t = setTimeout(endVez, 200);
  }
}
function endVez() {
  if (!vez.el) return;
  clearTimeout(vez.t); vez.el.remove(); vez.el = vez.now = vez.next = null;
  document.body.classList.remove('vez-on');
}
// o toque que pula não pode cair no botão que está embaixo
document.addEventListener('pointerdown', (e) => { vez.eat = 0; if (e.target.closest?.('#vez')) { vez.eat = Date.now(); endVez(); } }, true);
document.addEventListener('click', (e) => { if (Date.now() - vez.eat < 700) { e.stopImmediatePropagation(); e.preventDefault(); } vez.eat = 0; }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) endVez(); });

let pipT;
function react(phase) { // seu boneco pula na borda da tela quando você termina
  const text = { writing: 'Guardado!', reveal: 'Pronto!', more: 'Escolhi!', trial: 'Votei!', judge: 'Julguei!', vote: 'Votei!', likely: 'Votei!', rate: 'Cravei!', choose: 'Escolhi!' }[phase];
  if (!text) return;
  clearTimeout(pipT); $('#pip')?.remove();
  const d = document.createElement('div');
  d.id = 'pip'; d.setAttribute('aria-hidden', 'true');
  d.innerHTML = `<b>${text}</b>${orn(P(S.st.me))}`;
  document.body.append(d); buzz([20, 40, 30]);
  sparks(innerWidth / 2, innerHeight - 170, 16);
  pipT = setTimeout(() => d.remove(), 1300);
}

render();
connect();
// as telas dos jogos novos: depois da tela inicial, ou já, para quem está voltando a uma sala
if (resuming) abreTelas(); else addEventListener('load', () => setTimeout(abreTelas, 0));
// deixa o Modo Estrada guardado no celular, para abrir sem internet
if (navigator.serviceWorker && !EH_TV) addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
