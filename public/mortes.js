// Cidade Dorme: cenas de morte em estilo de desenho animado, sem sangue. Aparecem antes da tela do dia, iguais em todos os celulares.
// Cada cena: palavra na pancada, cor do fundo, desenho (100 x 100), como o objeto entra e o que acontece com o boneco.
const DI = 'stroke="#0c2e25" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const FLAT = [{ transform: 'none', offset: 0 }, { transform: 'scale(.95,1.06)', offset: 0.96, easing: 'steps(1)' }, { transform: 'scale(1.7,.1)', offset: 1 }];
const DROP = (from = '-420%') => [{ transform: `translate(0,${from}) rotate(-8deg)` }, { transform: 'none' }];
const DEATHS = {
  piano: { word: 'PLÉIM!', bg: '#1b2550', w: 74, y: 24, prop: `<g ${DI}><path d="M8 26c20-14 60-16 84 0v34H8z" fill="#7a4a2b"/><path d="M4 58h92v14H4z" fill="#fff"/><path d="M14 72v20M86 72v20M50 72v16" fill="none" stroke-width="6"/></g><path d="M16 58h5v8h-5zM28 58h5v8h-5zM46 58h5v8h-5zM58 58h5v8h-5zM70 58h5v8h-5z" fill="#0c2e25"/>`, come: DROP(), doll: 'flat' },
  bigorna: { word: 'TÓIN!', bg: '#5b3f8c', w: 58, y: 22, prop: `<g ${DI} fill="#4a4f55"><path d="M4 34h78c8 0 12 5 14 10-10 8-22 10-30 10l4 20h12v14H20V74h12l4-20C20 54 8 46 4 34z"/><path d="M16 42h50" stroke="#aeb6bd" fill="none"/></g>`, come: DROP(), doll: 'flat' },
  garras: { word: 'RASG!', bg: '#7d1620', w: 84, y: 8, prop: `<g fill="#fff" ${DI}><path d="M30 2c-4 34-12 62-26 94 22-26 32-56 34-92z"/><path d="M58 0c-4 36-12 66-26 98 22-28 32-60 34-96z"/><path d="M86 2c-4 34-12 62-26 94 22-26 32-56 34-92z"/></g>`, come: [{ transform: 'translate(60%,-90%)', clipPath: 'inset(0 0 100% 0)', opacity: 0, offset: 0 }, { transform: 'none', clipPath: 'inset(0 0 100% 0)', opacity: 1, offset: 0.86 }, { transform: 'none', clipPath: 'inset(0)', opacity: 1, offset: 1 }], doll: 'split', fade: true },
  bomba: { word: 'BUUUM!', bg: '#d3222a', w: 34, y: 2, x: -26, prop: `<g ${DI}><path d="M62 26c4-14 16-18 24-10" fill="none" stroke-width="5"/><circle cx="44" cy="58" r="34" fill="#2b2f36"/><path d="M52 22l16 8-6 12-16-8z" fill="#4a4f55"/><path d="M88 4l3 9 9 1-7 6 3 9-8-5-8 5 3-9-7-6 9-1z" fill="#ffc83d"/></g><path d="M26 48c2-8 8-13 14-14" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`, come: [{ transform: 'translateX(-320%) rotate(-720deg)' }, { transform: 'none', offset: 0.75 }, { transform: 'scale(1.35)', offset: 1 }], doll: 'ash', boom: true, fade: true },
  tubarao: { word: 'NHAC!', bg: '#1f6f9c', w: 92, y: -14, prop: `<g ${DI}><path d="M50 0C80 10 92 50 90 100H10C8 50 20 10 50 0z" fill="#7fa6bd"/><path d="M50 20c18 6 26 26 25 46H25c-1-20 7-40 25-46z" fill="#7d1620"/><path d="M27 52l6 12 6-12 6 12 5-12 5 12 6-12 6 12 6-12v-6H27zM36 32l5 10 5-10 4 10 5-10 4 10 5-8-8-10H43z" fill="#fff" stroke-width="2"/><path d="M22 34h.1M78 34h.1" stroke-width="8"/></g>`, come: [{ transform: 'translateY(170%)' }, { transform: 'translateY(170%)', offset: 0.55, easing: 'cubic-bezier(.2,.8,.4,1)' }, { transform: 'none' }], out: [{ transform: 'none' }, { transform: 'scale(1.06,.94)', offset: 0.2 }, { transform: 'translateY(190%)' }], doll: 'gone' },
  raio: { word: 'ZAP!', bg: '#3b3f8f', w: 60, y: 20, tall: true, prop: `<path d="M56 0L18 56h26L30 100l54-62H54L74 0z" fill="#ffc83d" ${DI}/>`, come: [{ opacity: 0, transform: 'translateY(-90%) scaleY(.2)' }, { opacity: 0, transform: 'translateY(-90%) scaleY(.2)', offset: 0.9 }, { opacity: 1, transform: 'none' }], doll: 'ash', fade: true },
  veneno: { word: 'PÓF!', bg: '#2f6b3a', w: 30, y: 62, x: 30, prop: `<g ${DI}><path d="M38 6h24v26l22 44c4 10-2 18-12 18H28c-10 0-16-8-12-18l22-44z" fill="#fff"/><path d="M27 58h46l10 20c3 8-1 14-10 14H27c-9 0-13-6-10-14z" fill="#8bd450"/><path d="M34 6h32" stroke-width="8"/></g><circle cx="42" cy="74" r="5" fill="#fff"/><circle cx="60" cy="68" r="4" fill="#fff"/>`, come: [{ transform: 'translate(180%,-60%) rotate(0)', opacity: 0 }, { transform: 'translate(0,-30%) rotate(0)', opacity: 1, offset: 0.35 }, { transform: 'translate(-20%,-30%) rotate(-105deg)', offset: 0.6 }, { transform: 'translate(-20%,-30%) rotate(-105deg)' }], doll: 'swell', fade: true },
  tiro: { word: 'PÁ!', bg: '#8a4b22', w: 62, y: 16, prop: `<g fill="none" stroke="#fff" stroke-width="5"><circle cx="50" cy="50" r="34"/><path d="M50 2v30M50 68v30M2 50h30M68 50h30"/></g><circle cx="50" cy="50" r="5" fill="#ff5a4d"/>`, come: [{ transform: 'translate(-110%,-60%)' }, { transform: 'translate(70%,20%)', offset: 0.35 }, { transform: 'translate(-24%,14%)', offset: 0.65 }, { transform: 'none', offset: 0.85 }, { transform: 'scale(.8)' }], doll: 'fall', fade: true },
  bota: { word: 'FORA!', bg: '#e08a1e', w: 62, y: 0, x: -44, prop: `<g ${DI}><path d="M18 0h36v52c14 4 36 6 40 22v14H18z" fill="#7a4a2b"/><path d="M14 86h82v12H14z" fill="#2b1a12"/><path d="M18 12h36M40 30h14M40 42h14" stroke="#ffc83d" fill="none"/></g>`, come: [{ transform: 'translate(-190%,-30%) rotate(50deg)' }, { transform: 'translate(-120%,-20%) rotate(60deg)', offset: 0.7 }, { transform: 'rotate(-18deg)' }], doll: 'fly' },
  alcapao: { word: 'TCHAU!', bg: '#ff9dba', w: 64, y: -12, prop: `<g ${DI}><ellipse cx="50" cy="60" rx="48" ry="16" fill="#0c2e25"/></g>`, come: [{ transform: 'scale(0)' }, { transform: 'scale(0)', offset: 0.7 }, { transform: 'none' }], doll: 'sink', under: true },
  disco: { word: 'BZZZ!', bg: '#1b2550', w: 86, y: 52, prop: `<path d="M34 46h32l22 54H12z" fill="#fff6b0" opacity=".75"/><g ${DI}><path d="M30 26c0-28 40-28 40 0z" fill="#8fd0f0"/><ellipse cx="50" cy="34" rx="46" ry="15" fill="#aeb6bd"/></g><g fill="#ff5a4d"><circle cx="20" cy="35" r="4"/><circle cx="50" cy="42" r="4"/><circle cx="80" cy="35" r="4"/></g>`, come: [{ transform: 'translate(220%,-120%) rotate(20deg)' }, { transform: 'translate(-30%,-10%) rotate(-10deg)', offset: 0.6 }, { transform: 'none' }], out: [{ transform: 'none' }, { transform: 'none', offset: 0.55 }, { transform: 'translate(-260%,-200%) rotate(-24deg)' }], doll: 'beam' },
};
// o que acontece com o boneco depois da pancada
const DOLL = {
  flat: [{ transform: 'scale(1.7,.1)' }, { transform: 'scale(1.5,.16)', offset: 0.12 }, { transform: 'scale(1.7,.1)', offset: 0.24 }, { transform: 'scale(1.7,.1)' }],
  ash: [{ filter: 'brightness(0) invert(1)', transform: 'scale(1.15)' }, { filter: 'brightness(0)', transform: 'none', offset: 0.1 }, { filter: 'brightness(0)', transform: 'none', offset: 0.55 }, { filter: 'brightness(0)', transform: 'scale(1.25,.04)', offset: 0.8 }, { filter: 'brightness(0)', transform: 'scale(1.25,.04)' }],
  gone: [{ opacity: 0 }, { opacity: 0 }],
  swell: [{ filter: 'hue-rotate(80deg) saturate(2)', transform: 'none' }, { filter: 'hue-rotate(80deg) saturate(2)', transform: 'rotate(-7deg) scale(1.1)', offset: 0.12 }, { filter: 'hue-rotate(80deg) saturate(2)', transform: 'rotate(7deg) scale(1.25)', offset: 0.24 }, { filter: 'hue-rotate(80deg) saturate(2)', transform: 'scale(1.6)', opacity: 1, offset: 0.4 }, { transform: 'scale(2)', opacity: 0, offset: 0.43 }, { opacity: 0 }],
  fall: [{ transform: 'none' }, { transform: 'translate(12%,-16%) rotate(16deg)', offset: 0.12 }, { transform: 'translate(30%,4%) rotate(88deg)', offset: 0.32 }, { transform: 'translate(30%,-3%) rotate(82deg)', offset: 0.4 }, { transform: 'translate(30%,4%) rotate(88deg)', offset: 0.48 }, { transform: 'translate(30%,4%) rotate(88deg)' }],
  fly: [{ transform: 'none' }, { transform: 'translate(170%,-330%) rotate(1100deg) scale(.08)', opacity: 1, offset: 0.42 }, { transform: 'translate(170%,-330%) scale(0)', opacity: 0, offset: 0.44 }, { opacity: 0, transform: 'translate(170%,-330%) scale(0)' }],
  sink: [{ transform: 'none', clipPath: 'inset(-50% -50% 0 -50%)' }, { transform: 'translateY(-14%)', clipPath: 'inset(-50% -50% -14% -50%)', offset: 0.2 }, { transform: 'translateY(105%)', clipPath: 'inset(-50% -50% 105% -50%)', offset: 0.42 }, { transform: 'translateY(105%)', clipPath: 'inset(-50% -50% 105% -50%)' }],
  beam: [{ transform: 'none' }, { transform: 'translateY(-110%) rotate(40deg) scale(.35)', opacity: 1, offset: 0.4 }, { transform: 'translateY(-130%) rotate(60deg) scale(.05)', opacity: 0, offset: 0.48 }, { opacity: 0 }],
};
const WAYS = { noite: ['garras', 'piano', 'bigorna', 'bomba', 'tubarao', 'raio'], veneno: ['veneno'], tiro: ['tiro'], voto: ['bota', 'alcapao', 'disco'] };
const wayOf = (d, i) => { const l = WAYS[d.how]; let h = d.day * 7 + i; for (const c of d.id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return l[h % l.length]; }; // a mesma em todos os celulares
const HIT = 950, AFTER = 2300;
const grave = { list: [], on: null, t: 0 };

function mourn(prev, m) { // chamado a cada mudança: só anima mortes que aconteceram agora, ao vivo
  if (!m || m.kind !== 'cidade' || !m.deaths) { if (grave.on) endMourn(true); return; }
  if (!prev?.deaths || prev.game !== m.game || prev.round !== m.round || calm.matches || document.hidden) return;
  const fresh = m.deaths.slice(prev.deaths.length).filter((d) => WAYS[d.how]);
  grave.list.push(...fresh.map((d, i) => ({ d, k: wayOf(d, i) })));
  if (!grave.on) nextMourn();
}
function nextMourn() {
  clearTimeout(grave.t);
  if (S.show) { grave.t = setTimeout(nextMourn, 200); return; } // espera a roleta terminar
  const x = grave.list.shift();
  if (!x || !S.st) return endMourn();
  playDeath(x.d, x.k);
}
function endMourn(all) { clearTimeout(grave.t); grave.on?.remove(); grave.on = null; if (all) grave.list = []; }
function playDeath(d, k) {
  const c = DEATHS[k], p = P(d.id), me = d.id === S.st.me, el = document.createElement('div'), old = grave.on;
  el.id = 'morte'; el.style.background = c.bg; el.setAttribute('role', 'img'); el.setAttribute('aria-label', `${me ? 'Você' : p.name} ${how(d)}`);
  const before = { noite: 'Enquanto a cidade dormia…', veneno: 'Alguém bebeu algo estranho…', tiro: 'O último tiro…', voto: 'A mesa decidiu…' }[d.how], name = me ? 'Você' : p.name;
  el.innerHTML = `<h1 class="big mnow">${before}</h1><div class="mbox">
      <i class="mfloor"></i>${c.under ? `<i class="mprop" style="width:${c.w}%;bottom:${c.y}%;left:${50 - c.w / 2 + (c.x || 0)}%"><svg viewBox="0 0 100 100">${c.prop}</svg></i>` : ''}
      <div class="mdoll">${c.doll === 'split' ? `<div class="ma">${orn(p)}</div><div class="mb">${orn(p)}</div>` : orn(p)}</div>
      ${c.under ? '' : `<i class="mprop" style="width:${c.w}%;bottom:${c.y}%;left:${50 - c.w / 2 + (c.x || 0)}%"><svg viewBox="0 0 100 100">${c.prop}</svg></i>`}
      <div class="mtomb"><svg viewBox="0 0 100 100"><g ${DI}><path d="M18 96V42a32 32 0 0 1 64 0v54z" fill="#aeb6bd"/><path d="M6 96h88" stroke-width="6"/></g></svg><b style="font-size:${fit(name, 92, 24)}px">${esc(name)}</b></div>
      <div class="mghost">${orn(p)}<svg class="halo" viewBox="0 0 60 20"><ellipse cx="30" cy="10" rx="24" ry="6" fill="none" stroke="#ffc83d" stroke-width="5"/></svg></div>
      <b class="mword">${c.word}</b></div>
    <p class="mend"><b>${esc(name)} ${how(d)}</b>${d.role ? `<span>Era ${roleName(d.role, d.id).toLowerCase()}</span>` : ''}</p><button class="link">Pular</button>`;
  document.body.append(el); old?.remove(); grave.on = el;
  const q = (s) => el.querySelector(s), run = (s, kf, o) => q(s)?.animate(kf, { fill: 'both', ...o });
  run('.mprop', c.come, { duration: HIT, easing: 'cubic-bezier(.55,0,.9,.6)' });
  run('.mdoll', [{ transform: 'none' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(4deg)' }, { transform: 'none' }], { duration: HIT, fill: 'none' });
  clearTimeout(grave.t);
  grave.t = setTimeout(() => {
    if (grave.on !== el) return;
    if (c.doll === 'split') {
      run('.ma', [{ transform: 'none' }, { transform: 'none', offset: 0.14 }, { transform: 'translate(26%,-8%) rotate(18deg)', offset: 0.36 }, { transform: 'translate(46%,90%) rotate(70deg)', opacity: 0, offset: 0.6 }, { transform: 'translate(46%,90%) rotate(70deg)', opacity: 0 }], { duration: AFTER });
      run('.mb', [{ transform: 'none' }, { transform: 'none', offset: 0.3 }, { transform: 'translate(-20%,14%) rotate(-16deg)', opacity: 1, offset: 0.52 }, { transform: 'translate(-26%,40%) rotate(-50deg)', opacity: 0, offset: 0.62 }, { transform: 'translate(-26%,40%) rotate(-50deg)', opacity: 0 }], { duration: AFTER });
    } else run('.mdoll', DOLL[c.doll], { duration: AFTER });
    if (c.out) run('.mprop', c.out, { duration: 1000, easing: 'ease-in' });
    else run('.mprop', c.fade ? [{ opacity: 1 }, { opacity: 0 }] : [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-7%) rotate(3deg)', offset: 0.1 }, { transform: 'none', offset: 0.2 }, { transform: 'none', opacity: 1, offset: 0.62 }, { transform: 'none', opacity: 0, offset: 0.74 }, { transform: 'none', opacity: 0 }], { duration: c.fade ? 420 : AFTER, delay: c.fade ? 160 : 0 });
    run('.mword', [{ opacity: 0, transform: 'scale(.2) rotate(-24deg)' }, { opacity: 1, transform: 'scale(1.3) rotate(-10deg)', offset: 0.1 }, { opacity: 1, transform: 'rotate(-7deg)', offset: 0.18 }, { opacity: 1, transform: 'rotate(-7deg)', offset: 0.48 }, { opacity: 0, transform: 'translateY(-30px) rotate(-7deg)', offset: 0.58 }, { opacity: 0 }], { duration: AFTER });
    run('.mtomb', [{ opacity: 0, transform: 'translateY(120%)' }, { opacity: 1, transform: 'translateY(-8%)', offset: 0.7 }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 1450, easing: 'ease-out' });
    run('.mghost', [{ opacity: 0, transform: 'none' }, { opacity: 0.85, transform: 'translate(-8%,-50%) rotate(-8deg)', offset: 0.35 }, { opacity: 0.8, transform: 'translate(8%,-105%) rotate(8deg)', offset: 0.7 }, { opacity: 0, transform: 'translate(-6%,-170%) rotate(-6deg)' }], { duration: 1700, delay: 1300 });
    run('.mbox', [[0, 0], [-16, 12], [14, -9], [-9, 6], [5, -3], [0, 0]].map(([x, y]) => ({ transform: `translate(${x}px,${y}px)` })), { duration: 440, fill: 'none' });
    el.animate([{ backgroundColor: '#fff' }, { backgroundColor: c.bg }], { duration: c.boom ? 420 : 260 });
    for (let i = 0; i < 18; i++) { // estilhaços
      const b = document.createElement('i'), a = Math.random() * 2 * Math.PI, r = 90 + Math.random() * 130;
      b.className = 'mbit'; b.style.background = ['#ffc83d', '#fff', '#ff9dba', '#8fd0f0'][i % 4]; q('.mbox').append(b);
      b.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r - 40}px) rotate(${r * 4}deg)`, opacity: 1, offset: 0.6 }, { transform: `translate(${Math.cos(a) * r * 1.2}px,${Math.sin(a) * r + 90}px) rotate(${r * 6}deg)`, opacity: 0 }], { duration: 900, easing: 'ease-out', fill: 'both' });
    }
    q('.mnow').style.visibility = 'hidden'; q('.mend').classList.add('on');
    buzz(me ? [200, 60, 300] : [120, 40, 160]);
    grave.t = setTimeout(nextMourn, AFTER + 900);
  }, HIT);
}
document.addEventListener('click', (e) => { if (e.target.closest?.('#morte')) { e.stopImmediatePropagation(); e.preventDefault(); nextMourn(); } }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) endMourn(true); });
