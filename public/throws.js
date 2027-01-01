// Coisas de jogar nos outros. Para incluir uma: uma linha aqui, com nome, frase, som escrito, cor da mancha, tipo e desenho (64 x 64).
// mole = mancha que escorre; duro = estrela de pancada com o objeto quicando no meio.
const THROWS = {
  neve: { name: 'Bola de neve', did: 'uma bola de neve', word: 'PLOFT!', c: '#ffffff', c2: '#cfe9f7', soft: true, art: '<circle cx="32" cy="32" r="22" fill="#fff"/><path d="M18 38c5 9 18 12 27 4M24 22h.1M38 26h.1M29 34h.1" fill="none"/>' },
  tomate: { name: 'Tomate', did: 'um tomate', word: 'SPLAT!', c: '#ff5a4d', c2: '#ffc83d', soft: true, art: '<path d="M32 18c16-7 26 4 24 18-2 13-12 20-24 20S10 49 8 36c-2-14 8-25 24-18z" fill="#ff5a4d"/><path d="M32 18l-10-6 8 0 2-7 3 7 9 0-9 6 3 7-6-5-7 5z" fill="#4fbf86"/>' },
  torta: { name: 'Torta', did: 'uma torta na cara', word: 'SPLOSH!', c: '#fff3cf', c2: '#ff9dba', soft: true, art: '<path d="M8 38h48l-7 16H15z" fill="#e0a878"/><path d="M6 38c0-7 6-9 9-8 1-9 11-11 16-6 6-6 17-2 17 6 5-1 10 2 10 8z" fill="#fff"/><circle cx="32" cy="16" r="6" fill="#d3222a"/>' },
  ovo: { name: 'Ovo', did: 'um ovo', word: 'CREC!', c: '#ffffff', c2: '#ffc83d', soft: true, yolk: true, art: '<path d="M32 7c11 0 19 17 19 29S43 57 32 57 13 48 13 36 21 7 32 7z" fill="#fff3e0"/><path d="M23 24c1-4 3-7 5-9" fill="none"/>' },
  balao: { name: 'Balão d’água', did: 'um balão d’água', word: 'TCHIBUM!', c: '#8fd0f0', c2: '#ffffff', soft: true, art: '<path d="M32 50l-6 8h12z" fill="#3b9fd6"/><path d="M32 5c13 0 20 10 20 21S42 50 32 50 12 37 12 26 19 5 32 5z" fill="#3b9fd6"/><path d="M22 24c0-6 3-9 7-10" fill="none" stroke="#fff"/>' },
  chinelo: { name: 'Chinelo', did: 'um chinelo', word: 'PÁ!', c: '#ffc83d', c2: '#ff5a4d', art: '<path d="M23 6c9-3 19 1 20 13 1 9-4 13-4 21 0 11-3 18-11 18s-12-6-11-16c1-9-4-14-3-23 1-6 4-11 9-13z" fill="#4fbf86"/><path d="M17 30c4-9 9-13 13-14 5 2 9 6 11 13M30 16v-5" fill="none" stroke-width="5"/>' },
  pato: { name: 'Pato de borracha', did: 'um pato de borracha', word: 'QUÁ!', c: '#8fd0f0', c2: '#ffc83d', art: '<path d="M8 38c6 3 12 0 16-3-7-5-7-24 9-25 14 0 17 14 10 23 8 2 14 8 11 15-3 8-12 9-23 9C16 57 8 50 8 38z" fill="#ffc83d"/><path d="M45 19l13 2-11 8z" fill="#ff8a3d"/><path d="M36 19h.1" stroke-width="6"/><path d="M26 44c5 4 12 4 16-1" fill="none"/>' },
  peixe: { name: 'Peixe', did: 'um peixe', word: 'PLAFT!', c: '#4fbf86', c2: '#8fd0f0', art: '<path d="M44 32l15-12v24z" fill="#3b9fd6"/><path d="M5 33c8-14 27-19 42-1-15 18-34 14-42 1z" fill="#8fd0f0"/><path d="M16 29h.1" stroke-width="6"/><path d="M25 24c4 5 4 12 0 17" fill="none"/>' },
  panetone: { name: 'Panetone', did: 'um panetone', word: 'POF!', c: '#e0a878', c2: '#d3222a', art: '<path d="M14 30h36l-4 27H18z" fill="#ff5a4d"/><path d="M10 31c-4-13 9-23 22-23s26 10 22 23z" fill="#c98544"/><path d="M22 20h.1M33 16h.1M42 23h.1M30 25h.1" stroke-width="5" stroke="#5b2f16"/>' },
  beijo: { name: 'Beijo', did: 'um beijo', word: 'SMACK!', c: '#ff9dba', c2: '#ff5a4d', art: '<path d="M4 32c9-6 14-15 21-15 4 0 5 3 7 3s3-3 7-3c7 0 12 9 21 15-8 9-16 15-28 15S12 41 4 32z" fill="#d3222a"/><path d="M4 32c12 2 18-1 28-1s16 3 28 1" fill="none"/>' },
};
const thing = (k) => Object.hasOwn(THROWS, k) ? k : 'neve';
const thingArt = (k) => `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#0c2e25" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${THROWS[k].art}</g></svg>`;
const inHand = () => thing(store.get('ammo'));
// mancha que escorre e estrela de pancada, 200 x 200
const BLOB = 'M100 20c16-4 22 14 36 12s26 4 24 20 22 18 20 37c-1 13-12 14-14 24-2 12 2 40-7 41-9 0-6-22-14-22-9 0-3 46-14 46-10 0-6-34-15-35-10 0-6 26-16 26s-6-24-15-26c-9-1-8 12-16 9-12-4-5-24-15-34-9-9-28-9-27-26 1-14 18-16 18-30S62 42 76 40 88 23 100 20z';
const BANG = Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12, r = i % 2 ? 58 : 84 + (i % 3) * 7; return `${i ? 'L' : 'M'}${(100 + Math.sin(a) * r).toFixed(0)} ${(100 - Math.cos(a) * r).toFixed(0)}`; }).join('') + 'z';
function mess(k) {
  const t = THROWS[k], ink = 'stroke="#0c2e25" stroke-width="4" stroke-linejoin="round"';
  return `<svg class="mess" viewBox="0 0 200 200" aria-hidden="true">${t.soft
    ? `<path d="${BLOB}" fill="${t.c}" ${ink}/><g fill="${t.c}" ${ink}><circle cx="22" cy="42" r="9"/><circle cx="184" cy="152" r="10"/><circle cx="172" cy="22" r="7"/><circle cx="28" cy="150" r="6"/></g>${t.yolk ? `<circle cx="100" cy="82" r="38" fill="${t.c2}" ${ink}/>` : `<g fill="${t.c2}"><circle cx="70" cy="60" r="7"/><circle cx="140" cy="66" r="9"/><circle cx="124" cy="116" r="6"/><circle cx="62" cy="104" r="5"/></g>`}`
    : `<path d="${BANG}" fill="${t.c}" ${ink}/><path d="${BANG}" fill="${t.c2}" transform="translate(38 38) scale(.62)"/>`}</svg>`;
}

/* escolher o que jogar */
function ammo() {
  const on = inHand();
  return `<div class="ammo" data-key="ammo"><p>Escolha e toque em alguém para jogar</p><div role="group" aria-label="O que jogar">${Object.entries(THROWS).map(([k, t]) => `<button data-key="am${k}" data-a="ammo" data-k="${k}" aria-pressed="${k === on}">${thingArt(k)}<span>${t.name}</span></button>`).join('')}</div></div>`;
}
const THROW_ACTS = {
  ammo(d) { store.set('ammo', d.k); buzz(10); },
  toss(d, el) { if (d.id === S.st.me) A.closet(); else throwAt(el, d.id); },
};

/* o voo e a pancada no boneco */
function chunks(x, y, k, n) { // pedaços que voam para todo lado e caem
  if (calm.matches) return;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 2 * Math.PI, v = 120 + Math.random() * 420;
    bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 160, a: Math.random() * 6, w: (Math.random() - 0.5) * 14, s: 6 + Math.random() * 9, c: i % 3 ? THROWS[k].c : THROWS[k].c2 });
  }
  paint();
}
function throwAt(el, target) {
  const now = performance.now(), k = inHand();
  if (now - (throwAt.last || 0) < 380) return; // mesmo ritmo do servidor
  if (!tell({ t: 'toss', target, k })) return;
  throwAt.last = now; buzz(12);
  fly(el, k, innerWidth / 2);
}
function fly(el, k, x0) {
  if (calm.matches || document.querySelectorAll('.flying').length > 10) return;
  const o = $('.orn', el) || el, r = o.getBoundingClientRect();
  if (!r.width || r.bottom < 0 || r.top > innerHeight) return;
  const b = document.createElement('i'), y0 = innerHeight + 40, x = r.left + r.width / 2, y = r.top + r.height * 0.45;
  b.className = 'flying'; b.innerHTML = thingArt(k); document.body.append(b);
  b.animate([
    { transform: `translate(${x0}px,${y0}px) scale(2) rotate(0)`, easing: 'cubic-bezier(.2,.7,.5,1)' },
    { transform: `translate(${(x0 + x) / 2}px,${Math.min(y, y0) - 70}px) scale(1.5) rotate(300deg)`, offset: 0.6, easing: 'cubic-bezier(.6,0,1,.7)' },
    { transform: `translate(${x}px,${y}px) scale(.9) rotate(560deg)` },
  ], { duration: 400 }).onfinish = () => { b.remove(); if (o.isConnected) smack(o, k, x < x0 ? -1 : 1); };
}
function smack(o, k, side) {
  const r = o.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * 0.45, d = document.createElement('div');
  d.className = 'smack'; d.style.cssText = `left:${x}px;top:${y}px`;
  d.innerHTML = `${mess(k)}<b>${THROWS[k].word}</b>`;
  document.body.append(d); setTimeout(() => d.remove(), 1000);
  buzz([25, 20, 45]); chunks(x, y, k, 16);
  // congela amassado por um instante, depois é arremessado e volta balançando
  o.animate([
    { transform: 'scale(1.3,.62)', offset: 0 }, { transform: 'scale(1.3,.62)', offset: 0.09 },
    { transform: `translate(${side * 20}px,-16px) rotate(${side * 34}deg) scale(.92,1.1)`, offset: 0.27 }, { transform: `translate(${side * -6}px,0) rotate(${side * -17}deg)`, offset: 0.48 },
    { transform: `rotate(${side * 9}deg)`, offset: 0.68 }, { transform: `rotate(${side * -4}deg)`, offset: 0.85 }, { transform: 'none', offset: 1 },
  ], { duration: 800, easing: 'ease-out' });
}

/* chegou um arremesso: em mim suja a tela toda; nos outros, vejo o boneco levar */
function tossed(m) {
  if (S.jg) return; // com o joguinho aberto nada voa por cima
  const k = thing(m.k);
  if (m.to === S.st?.me) { som('pancada'); return idle() ? splat(m.from, k) : nudge(m.from, k); }
  if (document.hidden || S.show || S.menu || S.closet || S.lib) return;
  const el = m.to && $(`main:not(.bye) [data-a="toss"][data-id="${m.to}"]`);
  if (el) fly(el, k, innerWidth * (Math.random() < 0.5 ? 0.05 : 0.95));
}
// só suja a tela toda de quem está esperando; quem está lendo, escrevendo ou escolhendo recebe no cantinho
function idle() {
  const s = S.st, el = document.activeElement;
  if (S.show || S.hold || S.menu || S.closet || S.shelf || S.lib || S.brief || S.prendas || S.solo || S.ask || s.rew || grab || dialing || grave.on || el?.matches?.('input, textarea')) return false;
  if (s.phase === 'lobby') return !isHost();
  if (s.phase === 'final') return true;
  if (s.phase === 'tutorial') return false;
  if (s.phase === 'writing') return !!s.words;
  if (s.fora || s.role === 'fora' || (s.alive && s.phase !== 'ended' && !upNow())) return true;
  return P(s.me).done;
}
function nudge(from, k) { // pequeno, no alto à esquerda, em cima do nome da rodada: não cobre o que a pessoa lê
  buzz([30, 20, 40]);
  document.querySelector('.nudge')?.remove();
  const d = document.createElement('div');
  d.className = 'nudge';
  d.innerHTML = `<div>${mess(k)}<i>${thingArt(k)}</i></div><span>${esc(from)}: ${THROWS[k].word}</span>`;
  document.body.append(d); setTimeout(() => d.remove(), 1600);
}
function splat(from, k) {
  const t = THROWS[k], many = document.querySelectorAll('.splat').length;
  buzz([90, 30, 50, 30, 130]);
  if (many > 4) return;
  const d = document.createElement('div'), x = 28 + Math.random() * 44, y = 26 + Math.random() * 36;
  d.className = `splat ${t.soft ? 'soft' : 'hard'}`; d.style.left = x + '%'; d.style.top = y + '%';
  d.innerHTML = `<i class="come">${thingArt(k)}</i>${mess(k)}${t.soft ? '' : `<i class="bounce">${thingArt(k)}</i>`}<b>${t.word}</b><span>${esc(from)} jogou ${t.did} em você</span>`;
  document.body.append(d); setTimeout(() => d.remove(), 2300);
  if (calm.matches) return;
  setTimeout(() => {
    chunks(innerWidth * x / 100, innerHeight * y / 100, k, 34);
    const f = document.createElement('div');
    f.className = 'flash'; f.style.background = t.c; document.body.append(f); setTimeout(() => f.remove(), 300);
    if (S.hold || grab || dialing) return; // não treme enquanto a pessoa espia o papel, arrasta ou gira
    $('#app').animate([[0, 0, 0], [-16, 10, -1.6], [14, -9, 1.4], [-10, 6, -0.9], [7, -4, 0.6], [-3, 2, -0.2], [0, 0, 0]].map(([a, b, c]) => ({ transform: a || b ? `translate(${a}px,${b}px) rotate(${c}deg)` : 'none' })), { duration: 460, easing: 'ease-out' });
  }, 190);
}
