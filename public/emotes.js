// Emotes: o que a pessoa está achando do jogo. Para incluir um: uma linha aqui, com nome, jeito de mexer e desenho (64 x 64).
// O servidor confere só o formato do código (letras minúsculas); aqui um código desconhecido é ignorado.
const BASE = (c = '#ffc83d') => `<circle cx="32" cy="32" r="25" fill="${c}"/>`;
const EYES = '<path d="M23 28h.1M41 28h.1" stroke-width="7"/>';
const EMOTES = {
  risada: { name: 'Rindo', move: 'treme', art: BASE() + '<path d="M17 28l8-4-1 8M47 28l-8-4 1 8" fill="none"/><path d="M17 36h30c0 11-6 16-15 16s-15-5-15-16z" fill="#fff"/><path d="M8 30c-6 8-5 13 0 13s6-5 0-13zM56 30c6 8 5 13 0 13s-6-5 0-13z" fill="#8fd0f0"/>' },
  amei: { name: 'Amei', move: 'pulsa', art: BASE() + '<path d="M22 34c-7-5-9-9-7-12 2-4 6-3 7 0 2-3 6-4 8 0 1 3-1 7-8 12zM42 34c-8-5-9-9-8-12 2-4 6-3 8 0 1-3 5-4 7 0 2 3 0 7-7 12z" fill="#d3222a"/><path d="M21 42c6 8 16 8 22 0" fill="none"/>' },
  choque: { name: 'Chocado', move: 'pulsa', art: BASE() + '<path d="M22 25h.1M42 25h.1" stroke-width="8"/><path d="M15 15l7-3M49 15l-7-3" fill="none"/><ellipse cx="32" cy="44" rx="7" ry="9" fill="#a8171f"/>' },
  desconfio: { name: 'Desconfiado', move: 'balanca', art: BASE() + '<circle cx="22" cy="29" r="6" fill="#fff"/><circle cx="43" cy="29" r="6" fill="#fff"/><path d="M25 30h.1M46 30h.1" stroke-width="5"/><path d="M14 23l15 1M37 17l13-3M24 46l17-3" fill="none"/>' },
  pensando: { name: 'Pensando', move: 'balanca', art: BASE() + '<path d="M24 25h.1M42 23h.1" stroke-width="7"/><path d="M17 17l9-2M37 13l10 1M29 41l11-3" fill="none"/><path d="M12 58c-2-9 2-14 8-14l9-4c4-1 5 3 2 5l-6 4 6 1c4 1 3 6 0 7l-7 3z" fill="#ff9d5c"/>' },
  bravo: { name: 'Bravo', move: 'treme', art: BASE('#ff5a4d') + '<path d="M22 32h.1M42 32h.1" stroke-width="7"/><path d="M14 21l13 6M50 21l-13 6" fill="none"/><path d="M21 48c4-8 18-8 22 0z" fill="#fff"/>' },
  choro: { name: 'Chorando', move: 'treme', art: BASE() + '<path d="M16 25c3 4 8 4 11 0M37 25c3 4 8 4 11 0" fill="none"/><path d="M17 31h9v22l-9-5zM38 31h9v17l-9 5z" fill="#8fd0f0"/><ellipse cx="32" cy="43" rx="5" ry="6" fill="#a8171f"/>' },
  medo: { name: 'Com medo', move: 'treme', art: BASE('#8fd0f0') + '<circle cx="22" cy="26" r="6" fill="#fff"/><circle cx="42" cy="26" r="6" fill="#fff"/><path d="M22 26h.1M42 26h.1" stroke-width="4"/><path d="M17 44l5-5 5 5 5-5 5 5 5-5 5 5" fill="none"/>' },
  sono: { name: 'Com sono', move: 'balanca', art: BASE('#b9a5e6') + '<path d="M16 30c3 4 8 4 11 0M35 30c3 4 8 4 11 0" fill="none"/><circle cx="31" cy="43" r="4" fill="#a8171f"/><path d="M44 6h12L45 18h12" fill="none"/>' },
  mentira: { name: 'Mentira!', move: 'balanca', art: '<circle cx="24" cy="32" r="20" fill="#ffc83d"/><path d="M22 34l38-6c3 0 3 6 0 7l-37 5z" fill="#ff9d5c"/><path d="M14 27h.1M29 25h.1" stroke-width="7"/><path d="M8 19l9-3M25 15l9 2M16 46c4 2 8 2 12 0" fill="none"/>' },
  palmas: { name: 'Palmas', move: 'bate', art: '<path d="M10 40c-3-9 0-16 7-20l14-9c4-2 7 3 3 6l-6 5 14-7c5-2 7 3 3 6l-8 6 9-3c5-1 6 4 2 6l-8 5 6-1c5 0 5 5 1 7L34 54c-10 6-21 0-24-14z" fill="#ffc83d"/><path d="M9 14L5 9M18 9l-2-6M52 47l6 3M47 54l3 6" fill="none"/>' },
  joinha: { name: 'Joinha', move: 'bate', art: '<path d="M22 30L32 8c8-1 10 5 8 12l-1 7h12c6 0 7 5 4 8 3 3 2 7-1 8 2 4 0 7-3 8 0 4-2 6-6 6H31l-9-4z" fill="#ffc83d"/><path d="M8 28h14v28H8z" fill="#2d62c4"/>' },
  fogo: { name: 'Fogo', move: 'pulsa', art: '<path d="M32 4c4 10 18 16 18 34 0 13-8 21-18 21S14 51 14 39c0-8 5-12 7-19 4 2 6 5 6 9 5-6 6-14 5-25z" fill="#ff5a4d"/><path d="M33 31c2 6 8 8 8 16 0 7-4 11-9 11s-9-4-9-10c0-7 7-9 10-17z" fill="#ffc83d"/>' },
  coracao: { name: 'Coração', move: 'pulsa', art: '<path d="M32 56C14 44 5 34 7 22 10 8 27 7 32 19 37 7 54 8 57 22c2 12-7 22-25 34z" fill="#ff5a78"/><path d="M16 23c1-5 4-7 7-7" fill="none" stroke="#fff"/>' },
  vaia: { name: 'Não gostei', move: 'bate', art: '<path d="M22 30L16 9c-1-5 6-7 8-2l6 18h5l1-1c6-1 13 1 14 8 1 12-6 22-17 22-12 0-17-8-17-17 0-4 2-6 6-7z" transform="rotate(180 32 32)" fill="#ff9d5c"/><path d="M27 36v-7M35 37v-8" fill="none"/>' },
  dedo: { name: 'Dedo do meio', move: 'bate', art: '<path d="M26 34V9c0-7 11-7 11 0v25" fill="#ffc83d"/><path d="M12 42c0-9 2-13 7-13 2-3 6-3 8 0h9c2-3 7-3 9 0 5-1 8 2 8 8v7c0 9-7 14-19 14S12 52 12 42z" fill="#ffc83d"/><path d="M12 42c5-3 11-3 17 1M26 29v8M37 29v8M45 30v8" fill="none"/>' },
  morri: { name: 'Morri', move: 'balanca', art: '<path d="M32 6c15 0 24 10 24 23 0 8-3 13-9 16v9c0 2-1 4-4 4H21c-3 0-4-2-4-4v-9c-6-3-9-8-9-16C8 16 17 6 32 6z" fill="#fff"/><path d="M22 31h.1M42 31h.1" stroke-width="12"/><path d="M32 39v3M27 51v7M37 51v7" fill="none"/>' },
  palhaco: { name: 'Palhaço', move: 'balanca', art: '<circle cx="10" cy="26" r="8" fill="#ff5a4d"/><circle cx="54" cy="26" r="8" fill="#ff5a4d"/><circle cx="32" cy="33" r="23" fill="#fff"/>' + EYES + '<path d="M19 41c5 13 21 13 26 0-8 4-18 4-26 0z" fill="#d3222a"/><circle cx="32" cy="36" r="5" fill="#d3222a"/>' },
  festa: { name: 'Festa', move: 'treme', art: '<circle cx="31" cy="37" r="21" fill="#ffc83d"/><path d="M24 17L42 2l7 21z" fill="#ff7aa8"/><path d="M22 34c2-3 5-3 7 0M37 34c2-3 5-3 7 0" fill="none"/><path d="M30 46l24-3 2 7-24 2z" fill="#4fbf86"/><path d="M8 14h.1M14 6h.1M58 30h.1" stroke-width="6" stroke="#d3222a"/>' },
  grana: { name: 'Se achando', move: 'balanca', art: BASE() + '<path d="M11 24h42l-3 10c-7 4-13 2-16-5h-4c-3 7-9 9-16 5z" fill="#0c2e25"/><path d="M23 45c7 4 14 2 18-4" fill="none"/>' },
};
// frases curtas em balão de pensamento
const SAYS = { sei: 'Sei…', foi: 'Foi você!', eunao: 'Não fui eu!', confia: 'Confia', perdido: 'Tô perdido', bora: 'Bora logo!', boa: 'Boa!', denovo: 'De novo!' };
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const emoteArt = (k) => `<svg class="emote" viewBox="0 0 64 64" aria-hidden="true">${EMOTES[k].art}</svg>`;

const emo = { open: false, last: 0 };
const emoBtn = document.createElement('button'), emoBox = document.createElement('div');
emoBtn.id = 'emo'; emoBtn.type = 'button'; emoBtn.innerHTML = emoteArt('risada'); emoBtn.setAttribute('aria-label', 'Mandar um emote'); emoBtn.setAttribute('aria-expanded', 'false');
emoBox.id = 'emobox'; emoBox.inert = true; emoBox.setAttribute('role', 'group'); emoBox.setAttribute('aria-label', 'Emotes');
emoBox.innerHTML = `<p></p><div class="emos">${Object.entries(EMOTES).map(([k, e]) => `<button type="button" data-k="${k}" aria-label="${e.name}">${emoteArt(k)}</button>`).join('')}</div><div class="says">${Object.entries(SAYS).map(([k, t]) => `<button type="button" data-k="${k}">${t}</button>`).join('')}</div>`;
document.body.append(emoBox, emoBtn);
const muted = () => !!store.get('semEmotes');
const fromBeyond = () => { const s = S.st; return s.kind === 'cidade' && cityPhase(s.phase) && s.phase !== 'ended' && !upNow(); };
function openEmo(on) {
  if (on === emo.open) return;
  emo.open = on; emoBox.classList.toggle('on', on); emoBox.inert = !on; emoBtn.setAttribute('aria-expanded', on);
  if (on) $('p', emoBox).textContent = fromBeyond() ? 'Só quem já saiu do jogo vê' : 'O que você está achando?';
}
// chamado junto com o aviso “Tem mais embaixo”: some quando atrapalharia e sobe para não cobrir o botão da tela
function placeEmo(quiet, foot) {
  const s = S.st, on = !!s && !quiet && !muted() && s.phase !== 'night' && !SHEETS.some((k) => S[k]);
  emoBtn.classList.toggle('on', on); emoBtn.inert = !on;
  document.body.classList.toggle('emo-on', on);
  if (!on) openEmo(false);
  document.documentElement.style.setProperty('--foot', (foot ? foot.offsetHeight : 14) + 'px');
}
emoBtn.addEventListener('click', () => { buzz(8); openEmo(!emo.open); });
emoBox.addEventListener('click', (e) => {
  const k = e.target.closest('[data-k]')?.dataset.k, now = Date.now();
  if (!k) return;
  if (now - emo.last < 900) return; // mesmo ritmo do servidor
  if (!tell({ t: 'emote', k })) return;
  emo.last = now; buzz(12); openEmo(false); emoted({ from: S.st.me, k });
});
document.addEventListener('pointerdown', (e) => { if (emo.open && !e.target.closest('#emobox, #emo')) openEmo(false); }, true);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && emo.open) { openEmo(false); emoBtn.focus(); } });

/* chegou um emote: em cima do boneco, se ele está na tela; senão, na fila do canto com o rosto e o nome */
const lane = document.createElement('div'); lane.id = 'lane'; lane.setAttribute('aria-hidden', 'true'); document.body.append(lane);
function emoted(m) {
  const p = S.st?.players.find((x) => x.id === m.from), face = has(EMOTES, m.k);
  if (!p || muted() || document.hidden || S.hold || S.show || S.st.rew || S.solo || S.ask || vez.el || grave.on || SHEETS.some((k) => S[k]) || !(face || has(SAYS, m.k))) return;
  const what = face ? `<i class="${EMOTES[m.k].move}">${emoteArt(m.k)}</i>` : `<b>${SAYS[m.k]}</b>`;
  document.querySelectorAll('.pop').forEach((x) => { if (x.dataset.from === p.id) x.remove(); }); // o novo troca o anterior da mesma pessoa
  const d = document.createElement('div'); d.dataset.from = p.id;
  const floor = innerHeight - ($('main:not(.bye) .cta')?.offsetHeight || 0);
  const r = [...document.querySelectorAll('main:not(.bye) .orn[data-p]')].filter((x) => x.dataset.p === p.id).map((x) => x.getBoundingClientRect()).find((q) => q.width && q.top > 50 && q.bottom < floor);
  if (r) {
    d.className = 'pop over'; document.body.append(d); d.innerHTML = what;
    const w = d.offsetWidth, x = r.left + r.width / 2, left = Math.max(8, Math.min(innerWidth - w - 8, x - w / 2));
    d.style.cssText = `left:${left}px;top:${Math.max(r.top + 6, 74)}px;--tip:${Math.round(x - left)}px`;
  } else {
    d.className = 'pop'; d.innerHTML = `${orn(p)}<span>${p.id === S.st.me ? 'Você' : esc(p.name)}</span>${what}`;
    lane.append(d);
    while (lane.children.length > 3) lane.firstChild.remove();
  }
  setTimeout(() => d.remove(), 2700);
}
