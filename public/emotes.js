// Emotes: o que a pessoa está achando do jogo. Para incluir um: uma linha aqui, com nome, balanço do conjunto (move) e desenho (64 x 64); as classes a-... mexem cada parte, só quando o emote aparece na mesa.
// O servidor confere só o formato do código (letras minúsculas); aqui um código desconhecido é ignorado.
const BASE = (c = '#ffc83d') => `<circle cx="32" cy="32" r="25" fill="${c}"/>`;
const EYES = '<path d="M23 28h.1M41 28h.1" stroke-width="7"/>';
const EMOTES = {
  risada: { name: 'Rindo', move: 'treme', art: BASE() + '<path d="M17 28l8-4-1 8M47 28l-8-4 1 8" fill="none"/><path class="a-abre" d="M17 36h30c0 11-6 16-15 16s-15-5-15-16z" fill="#fff"/><path class="a-voa" d="M8 30c-6 8-5 13 0 13s6-5 0-13zM56 30c6 8 5 13 0 13s-6-5 0-13z" fill="#8fd0f0"/>' },
  amei: { name: 'Amei', move: '', art: BASE() + '<path class="a-pulsa" d="M22 34c-7-5-9-9-7-12 2-4 6-3 7 0 2-3 6-4 8 0 1 3-1 7-8 12zM42 34c-8-5-9-9-8-12 2-4 6-3 8 0 1-3 5-4 7 0 2 3 0 7-7 12z" fill="#d3222a"/><path d="M21 42c6 8 16 8 22 0" fill="none"/>' },
  choque: { name: 'Chocado', move: 'pula', art: BASE() + '<path class="a-cresce" d="M22 25h.1M42 25h.1" stroke-width="8"/><path class="a-pula" d="M15 15l7-3M49 15l-7-3" fill="none"/><ellipse class="a-abre" cx="32" cy="44" rx="7" ry="9" fill="#a8171f"/>' },
  desconfio: { name: 'Desconfiado', move: 'balanca', art: BASE() + '<circle cx="22" cy="29" r="6" fill="#fff"/><circle cx="43" cy="29" r="6" fill="#fff"/><path class="a-lado" d="M25 30h.1M46 30h.1" stroke-width="5"/><path class="a-pula" d="M14 23l15 1M37 17l13-3M24 46l17-3" fill="none"/>' },
  pensando: { name: 'Pensando', move: '', art: BASE() + '<path class="a-lado" d="M24 25h.1M42 23h.1" stroke-width="7"/><path class="a-pula" d="M17 17l9-2M37 13l10 1M29 41l11-3" fill="none"/><path class="a-coca" d="M12 58c-2-9 2-14 8-14l9-4c4-1 5 3 2 5l-6 4 6 1c4 1 3 6 0 7l-7 3z" fill="#ff9d5c"/>' },
  bravo: { name: 'Bravo', move: 'treme', art: BASE('#ff5a4d') + '<path d="M22 32h.1M42 32h.1" stroke-width="7"/><path class="a-franze" d="M14 21l13 6M50 21l-13 6" fill="none"/><path class="a-abre" d="M21 48c4-8 18-8 22 0z" fill="#fff"/>' },
  choro: { name: 'Chorando', move: 'treme', art: BASE() + '<path d="M16 25c3 4 8 4 11 0M37 25c3 4 8 4 11 0" fill="none"/><path class="a-chora" d="M17 31h9v22l-9-5zM38 31h9v17l-9 5z" fill="#8fd0f0"/><ellipse class="a-abre" cx="32" cy="43" rx="5" ry="6" fill="#a8171f"/>' },
  medo: { name: 'Com medo', move: 'treme', art: BASE('#8fd0f0') + '<circle cx="22" cy="26" r="6" fill="#fff"/><circle cx="42" cy="26" r="6" fill="#fff"/><path class="a-lado r" d="M22 26h.1M42 26h.1" stroke-width="4"/><path class="a-lado r" d="M17 44l5-5 5 5 5-5 5 5 5-5 5 5" fill="none"/>' },
  sono: { name: 'Com sono', move: 'balanca', art: BASE('#b9a5e6') + '<path d="M16 30c3 4 8 4 11 0M35 30c3 4 8 4 11 0" fill="none"/><circle class="a-ronca" cx="31" cy="43" r="4" fill="#a8171f"/><path class="a-sobe" d="M44 6h12L45 18h12" fill="none"/>' },
  mentira: { name: 'Mentira!', move: '', art: '<circle cx="24" cy="32" r="20" fill="#ffc83d"/><path class="a-nariz" d="M22 34l38-6c3 0 3 6 0 7l-37 5z" fill="#ff9d5c"/><path class="a-lado" d="M14 27h.1M29 25h.1" stroke-width="7"/><path d="M8 19l9-3M25 15l9 2M16 46c4 2 8 2 12 0" fill="none"/>' },
  palmas: { name: 'Palmas', move: '', art: '<path class="a-palma" d="M10 40c-3-9 0-16 7-20l14-9c4-2 7 3 3 6l-6 5 14-7c5-2 7 3 3 6l-8 6 9-3c5-1 6 4 2 6l-8 5 6-1c5 0 5 5 1 7L34 54c-10 6-21 0-24-14z" fill="#ffc83d"/><path class="a-raio" d="M9 14L5 9M18 9l-2-6M52 47l6 3M47 54l3 6" fill="none"/>' },
  joinha: { name: 'Joinha', move: 'bate', art: '<path class="a-dedao" d="M22 30L32 8c8-1 10 5 8 12l-1 7h12c6 0 7 5 4 8 3 3 2 7-1 8 2 4 0 7-3 8 0 4-2 6-6 6H31l-9-4z" fill="#ffc83d"/><path d="M8 28h14v28H8z" fill="#2d62c4"/>' },
  fogo: { name: 'Fogo', move: '', art: '<path class="a-chama" d="M32 4c4 10 18 16 18 34 0 13-8 21-18 21S14 51 14 39c0-8 5-12 7-19 4 2 6 5 6 9 5-6 6-14 5-25z" fill="#ff5a4d"/><path class="a-chama r" d="M33 31c2 6 8 8 8 16 0 7-4 11-9 11s-9-4-9-10c0-7 7-9 10-17z" fill="#ffc83d"/>' },
  coracao: { name: 'Coração', move: '', art: '<path class="a-pulsa" d="M32 56C14 44 5 34 7 22 10 8 27 7 32 19 37 7 54 8 57 22c2 12-7 22-25 34z" fill="#ff5a78"/><path class="a-raio" d="M16 23c1-5 4-7 7-7" fill="none" stroke="#fff"/>' },
  vaia: { name: 'Não gostei', move: 'bate', art: '<path d="M22 30L16 9c-1-5 6-7 8-2l6 18h5l1-1c6-1 13 1 14 8 1 12-6 22-17 22-12 0-17-8-17-17 0-4 2-6 6-7z" transform="rotate(180 32 32)" fill="#ff9d5c"/><path d="M27 36v-7M35 37v-8" fill="none"/>' },
  dedo: { name: 'Dedo do meio', move: 'bate', art: '<path d="M20 50h26v11H20z" fill="#d3222a"/><path d="M13 32c10-5 32-5 43 0v9c0 9-7 14-21 14S13 50 13 41z" fill="#ffc83d"/><path class="a-ergue" d="M26 46V8c0-8 12-8 12 0v38" fill="#ffc83d"/><rect x="14" y="24" width="12" height="20" rx="6" fill="#ffc83d"/><rect x="38" y="24" width="11" height="20" rx="5.5" fill="#ffc83d"/><rect x="48" y="27" width="10" height="17" rx="5" fill="#ffc83d"/><path d="M13 41c-5-6-9-1-6 5 3 5 8 8 15 8h12c7 0 7-10 0-10H21c-3 0-6-1-8-3z" fill="#ffc83d"/>' },
  morri: { name: 'Morri', move: 'balanca', art: '<path d="M32 6c15 0 24 10 24 23 0 8-3 13-9 16v9c0 2-1 4-4 4H21c-3 0-4-2-4-4v-9c-6-3-9-8-9-16C8 16 17 6 32 6z" fill="#fff"/><path class="a-cresce" d="M22 31h.1M42 31h.1" stroke-width="12"/><path class="a-treme" d="M32 39v3M27 51v7M37 51v7" fill="none"/>' },
  palhaco: { name: 'Palhaço', move: 'balanca', art: '<circle class="a-pula" cx="10" cy="26" r="8" fill="#ff5a4d"/><circle class="a-pula" cx="54" cy="26" r="8" fill="#ff5a4d"/><circle cx="32" cy="33" r="23" fill="#fff"/>' + EYES + '<path d="M19 41c5 13 21 13 26 0-8 4-18 4-26 0z" fill="#d3222a"/><circle class="a-buzina" cx="32" cy="36" r="5" fill="#d3222a"/>' },
  festa: { name: 'Festa', move: 'balanca', art: '<circle cx="31" cy="37" r="21" fill="#ffc83d"/><path class="a-pula" d="M24 17L42 2l7 21z" fill="#ff7aa8"/><path d="M22 34c2-3 5-3 7 0M37 34c2-3 5-3 7 0" fill="none"/><path class="a-sopra" d="M30 46l24-3 2 7-24 2z" fill="#4fbf86"/><path class="a-raio" d="M8 14h.1M14 6h.1M58 30h.1" stroke-width="6" stroke="#d3222a"/>' },
  grana: { name: 'Se achando', move: '', art: BASE() + EYES + '<path class="a-oculos" d="M11 24h42l-3 10c-7 4-13 2-16-5h-4c-3 7-9 9-16 5z" fill="#0c2e25"/><path d="M23 45c7 4 14 2 18-4" fill="none"/>' },
};
// frases curtas em balão de pensamento
const SAYS = { sei: 'Sei…', foi: 'Foi você!', eunao: 'Não fui eu!', confia: 'Confia', perdido: 'Tô perdido', bora: 'Bora logo!', boa: 'Boa!', denovo: 'De novo!' };
// falas sobre alguém: @ vira o nome da pessoa. Sem masculino ou feminino, para servir para todos
const ABOUT = {
  sempre: '@ é sempre impostor', nunca: '@ nunca acerta', segue: '@, segue em frente', mente: '@ tá mentindo', olho: 'Tô de olho em @',
  culpa: 'A culpa é de @', confio: 'Confio em @', mandou: '@ mandou bem', anda: '@, anda logo!', chora: 'Chora, @!',
};
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const emoteArt = (k) => `<svg class="emote" viewBox="0 0 64 64" aria-hidden="true">${EMOTES[k].art}</svg>`;
const about = (k, id) => ABOUT[k].replace('@', () => `<u>${esc(P(id).name)}</u>`);

const PAUSE = 2000; // ninguém manda em rajada; o servidor segura no mesmo ritmo
const emo = { open: false, last: 0, about: false, to: null, wait: [] };
const emoBtn = document.createElement('button'), emoBox = document.createElement('div');
emoBtn.id = 'emo'; emoBtn.type = 'button'; emoBtn.innerHTML = emoteArt('risada'); emoBtn.setAttribute('aria-label', 'Mandar um emote'); emoBtn.setAttribute('aria-expanded', 'false');
emoBox.id = 'emobox'; emoBox.inert = true; emoBox.setAttribute('role', 'group'); emoBox.setAttribute('aria-label', 'Emotes');
document.body.append(emoBox, emoBtn);
const muted = () => !!store.get('semEmotes');
const fromBeyond = () => { const s = S.st; return s.kind === 'cidade' && cityPhase(s.phase) && s.phase !== 'ended' && !upNow(); };
// emote é coisa de quem espera: quem está lendo, escrevendo, votando ou na sua vez não vê nem o botão
function resting() {
  const s = S.st;
  if (!s || muted() || document.hidden || S.hold || S.show || s.rew || S.solo || S.ask || vez.el || grave.on || lost || parked || grab || dialing || SHEETS.some((k) => S[k]) || document.activeElement?.matches?.('input, textarea')) return false;
  if (s.phase === 'tutorial') return false;
  if (['lobby', 'final', 'result', 'rated', 'tally', 'chosen', 'ended', 'verdict', 'album', ...NEW_RESULTS].includes(s.phase)) return true;
  if (s.phase === 'writing') return !!s.words;
  if (s.fora || s.role === 'fora' || !P(s.me).playing || fromBeyond()) return true;
  if (['talk', 'ask', 'play'].includes(s.phase)) return s.order[s.turn % s.order.length] !== s.me && s.giver !== s.me;
  return s.phase !== 'night' && P(s.me).done;
}
function drawEmo() {
  const others = S.st.players.filter((p) => p.id !== S.st.me);
  if (!others.some((p) => p.id === emo.to)) emo.to = others[0]?.id;
  emoBox.innerHTML = `<div class="etabs"><button type="button" data-tab="" aria-pressed="${!emo.about}">Carinhas</button><button type="button" data-tab="1" aria-pressed="${emo.about}">Falar de alguém</button></div>${fromBeyond() ? '<p>Só quem já saiu do jogo vê</p>' : ''}${emo.about
    ? `<div class="ewho">${others.map((p) => `<button type="button" data-to="${p.id}" aria-pressed="${p.id === emo.to}">${orn(p)}<span>${esc(p.name)}</span></button>`).join('')}</div>${emo.to ? `<div class="says">${Object.keys(ABOUT).map((k) => `<button type="button" data-k="${k}">${about(k, emo.to)}</button>`).join('')}</div>` : '<p>Ainda não tem mais ninguém na sala.</p>'}`
    : `<div class="emos">${Object.entries(EMOTES).map(([k, e]) => `<button type="button" data-k="${k}" aria-label="${e.name}">${emoteArt(k)}</button>`).join('')}</div><div class="says">${Object.entries(SAYS).map(([k, t]) => `<button type="button" data-k="${k}">${t}</button>`).join('')}</div>`}`;
}
function openEmo(on) {
  if (on === emo.open) return;
  emo.open = on; if (on) drawEmo();
  emoBox.classList.toggle('on', on); emoBox.inert = !on; emoBtn.setAttribute('aria-expanded', on);
}
// chamado junto com o aviso “Tem mais embaixo”: só aparece na espera e sobe para não cobrir o botão da tela
function placeEmo(foot) {
  const on = resting();
  emoBtn.classList.toggle('on', on); emoBtn.inert = !on;
  document.body.classList.toggle('emo-on', on);
  if (!on) { openEmo(false); clearPops(); }
  document.documentElement.style.setProperty('--foot', (foot ? foot.offsetHeight : 14) + 'px');
}
emoBtn.addEventListener('click', () => { buzz(8); openEmo(!emo.open); });
emoBox.addEventListener('click', (e) => {
  const b = e.target.closest('button'), d = b?.dataset, now = Date.now();
  if (!b) return;
  if ('tab' in d || d.to) { const x = $('.ewho', emoBox)?.scrollLeft; if (d.to) emo.to = d.to; else emo.about = !!d.tab; drawEmo(); if (x) $('.ewho', emoBox).scrollLeft = x; return; }
  if (now - emo.last < PAUSE || !resting()) return;
  const m = { t: 'emote', k: d.k, to: has(ABOUT, d.k) ? emo.to : undefined };
  if (!tell(m)) return;
  emo.last = now; buzz(12); openEmo(false); emoted({ from: S.st.me, k: m.k, to: m.to });
  emoBtn.classList.add('wait'); setTimeout(() => emoBtn.classList.remove('wait'), PAUSE);
});
document.addEventListener('pointerdown', (e) => { if (emo.open && !e.target.closest('#emobox, #emo')) openEmo(false); }, true);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && emo.open) { openEmo(false); emoBtn.focus(); } });

/* chegou um emote: pequeno, em cima do boneco se ele está na tela; senão, no canto com o rosto e o nome.
   No máximo dois por vez; os outros esperam na fila, e quem está ocupado não recebe nada. */
const lane = document.createElement('div'); lane.id = 'lane'; lane.setAttribute('aria-hidden', 'true'); document.body.append(lane);
function clearPops() { emo.wait.length = 0; document.querySelectorAll('.epop').forEach((d) => d.remove()); }
function emoted(m) {
  if (!resting() || !S.st.players.some((p) => p.id === m.from)) return;
  if (!(has(EMOTES, m.k) || has(SAYS, m.k) || (has(ABOUT, m.k) && S.st.players.some((p) => p.id === m.to)))) return;
  emo.wait = emo.wait.filter((w) => w.from !== m.from); // vale o último de cada um
  if (document.querySelectorAll('.epop').length < 2 && !document.querySelector(`.epop[data-from="${m.from}"]`)) popEmote(m);
  else { emo.wait.push(m); if (emo.wait.length > 4) emo.wait.shift(); }
}
const seatOf = (id) => {
  const floor = innerHeight - ($('main:not(.bye) .cta')?.offsetHeight || 0);
  return [...document.querySelectorAll('main:not(.bye) .orn[data-p]')].filter((x) => x.dataset.p === id).find((x) => { const q = x.getBoundingClientRect(); return q.width && q.top > 50 && q.bottom < floor; });
};
function popEmote(m) {
  const p = P(m.from), who = has(ABOUT, m.k), d = document.createElement('div'), seat = seatOf(p.id);
  const what = who ? `<b>${about(m.k, m.to)}</b>` : has(EMOTES, m.k) ? `<i class="${EMOTES[m.k].move}">${emoteArt(m.k)}</i>` : `<b>${SAYS[m.k]}</b>`;
  d.dataset.from = p.id;
  if (seat) {
    const r = seat.getBoundingClientRect();
    d.className = 'epop over'; document.body.append(d); d.innerHTML = what;
    const w = d.offsetWidth, x = r.left + r.width / 2, left = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2));
    let y = Math.max(r.top + 8, d.offsetHeight + 12);
    for (const o of document.querySelectorAll('.epop.over')) { // vizinho falando ao mesmo tempo: este sobe um andar
      if (o === d) continue;
      const ox = o.offsetLeft, oy = parseFloat(o.style.top), gap = o.offsetHeight + 4;
      if (left < ox + o.offsetWidth && ox < left + w && Math.abs(oy - y) < gap && oy - gap - d.offsetHeight > 0) y = oy - gap;
    }
    d.style.cssText = `left:${left}px;top:${y}px;--tip:${Math.round(Math.max(18, Math.min(w - 18, x - left)))}px`;
  } else { d.className = 'epop'; d.innerHTML = `${orn(p)}<span>${p.id === S.st.me ? 'Você' : esc(p.name)}</span>${what}`; lane.append(d); }
  if (who) {
    d.classList.toggle('mine', m.to === S.st.me);
    if (m.to === S.st.me) buzz(20);
    const t = seatOf(m.to); // o citado dá uma balançadinha
    if (t && !calm.matches) t.animate([{ transform: 'none' }, { transform: 'rotate(-9deg)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(-4deg)' }, { transform: 'none' }], { duration: 520, delay: 160, easing: 'ease-out' });
  }
  setTimeout(() => { d.remove(); const n = emo.wait.shift(); if (n && resting() && S.st.players.some((x) => x.id === n.from) && (!n.to || S.st.players.some((x) => x.id === n.to))) popEmote(n); }, who ? 3000 : 2300);
}
