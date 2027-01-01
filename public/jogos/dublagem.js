'use strict';
/* Dublagem. Regras em jogos/dublagem.js; as peças das cenas e o formato do som, no LEIAME.md. */
const DUB_T = [1, 4.4, 7.8], DUB_CENA = 11.2, DUB_TAXA = 16000; // iguais aos do servidor

// [nome, fundo, chão, [o que acontece, o barulho, x, y] x 3, peças]
const DUB_C = [
  ['O bolo da festa', '#ffe9ad', '#e0a561', [['A porta range', 'Nhééééc', 100, 34], ['O pato leva um susto', 'QUÁ!', 140, 74], ['O bolo despenca', 'Ploft!', 226, 60]], ['porta 8 32 84 1M-27,0,0,.35,1', 'mesa 196 98 100', 'T.pato 108 88 64 2P', 'T.torta 214 44 64 3M-40,70,170']],
  ['Visita de outro planeta', '#232a5c', '#54c48b', [['O disco voador chega', 'Uóóóm', 62, 52], ['A capivara é puxada', 'Iééééé!', 250, 96], ['O disco vai embora', 'Fiuuuu!', 90, 110]], ['D.capivara 108 104 104 2M0,-66,20,.2,.2', 'D.ovnis 70 6 180 1E0,-140 3M260,-150,20,.4,.4']],
  ['Rádio explosivo', '#c9efd6', '#8fcf9f', [['O rádio desafina', 'Lá lá lóóó', 92, 42], ['O rádio explode', 'BUM!', 92, 100], ['O dinossauro chora', 'Buááááá!', 236, 42]], ['radio 34 66 112 1T 2M0,-190,200,.4,.4', 'bang 10 24 160 2A 2.9X', 'D.dinossauro 166 54 150 2P 3T']],
  ['Fantasma gripado', '#45327a', '#2c2054', [['O fantasma aparece', 'Uuuuuuh', 70, 46], ['Ele espirra', 'ATCHIM!', 84, 80], ['O troféu despenca', 'Pléééim!', 250, 120]], ['D.fantasma_cafe 50 40 170 1E-230,0 2T', 'mesa 226 92 90', 'D.trofeu 222 32 96 3M-20,82,100']],
  ['Serenata da cebola', '#232a5c', '#54c48b', [['A cebola solta a voz', 'Ó sóóó…', 80, 40], ['Um chinelo voa', 'Fiu… PLÁ!', 170, 50], ['O cachorro uiva', 'Auuuuu!', 250, 62]], ['S.cebola 34 56 90 1P 2.4M-8,8,-24', 'T.chinelo 330 10 50 2M-246,60,-400', 'D.cachorro_oculos 170 72 150 3P']],
  ['Foguete de garagem', '#b5dff5', '#aebbc5', [['O motor engasga', 'Cof, cof, ronc', 104, 36], ['O foguete sobe', 'Fuuuush!', 120, 110], ['A lhama desmaia', 'Aai… tum!', 226, 60]], ['D.fogete_torto 14 52 170 1T 2M240,-210', 'D.lhama_ceo 168 60 150 3M0,46,86']],
  ['Passeio do peixe', '#c9efd6', '#a9713f', [['A campainha toca', 'Trim, trim!', 100, 40], ['O pneu fura', 'Pfffffff', 90, 168], ['O peixe cai na lagoa', 'Tchibum!', 238, 90]], ['D.peixe_bicicleta 10 50 160 1E-190,0 2T 3M150,66,70', 'agua 180 140 150']],
  ['Jantar do jacaré', '#ffd9c4', '#a9713f', [['A barriga dele ronca', 'Grrrronc', 90, 46], ['Engole a pizza inteira', 'Nhac! Glup', 190, 50], ['Vem aquele arroto', 'BUUURP!', 206, 46]], ['S.queijo 246 62 72 3M50,0,24', 'D.jacare_terno 0 48 174 1T 2P 3T', 'D.pizza_abacaxi 150 64 110 2M-50,0,40,.05,.05']],
  ['Soneca do robô', '#c7cdd6', '#7b8ba3', [['O robô ronca', 'Rrronc… fiu', 200, 36], ['O despertador toca', 'TRRRIM!', 66, 46], ['O robô dá curto', 'Bzzzzt!', 196, 120]], ['relogio 20 74 78 2T', 'bang 104 6 180 3A 3.8X', 'D.robo_triste 106 44 180 1T 3T', 'sono 106 44 180 1T 2X']],
  ['O beijo do sapo', '#ff9dba', '#54c48b', [['O sapo coaxa', 'Croooac', 92, 44], ['Ele ganha um beijo', 'Smaaack!', 90, 70], ['Puf! Virou lhama', 'Puf… béééé', 90, 60]], ['D.sapo_rei 110 44 180 1P 3X', 'T.beijo -70 70 66 2M216,20 3X', 'D.lhama_ceo 110 44 180 3A']],
  ['Ventania no escritório', '#ffd9d4', '#c9823f', [['O ventilador dispara', 'Vrrruuum', 84, 42], ['O gato se assusta', 'MIAAAU!', 166, 50], ['O boleto bate nele', 'PLAFT!', 250, 50]], ['D.ventilador_voando -6 58 136 1T', 'D.gato_juiz 104 62 130 2P', 'D.boleto 214 26 110 1T 3M-88,24,-30']],
  ['Surpresa no ovo', '#b5dff5', '#54c48b', [['O ovo racha', 'Crec, crec', 110, 40], ['Nasce um patinho', 'Piu… quá!', 110, 54], ['O picles se assusta', 'AAAAH!', 234, 36]], ['T.ovo 60 56 100 1T 2X', 'T.pato 66 74 84 2A 3P', 'S.picles 200 46 90 3M14,30,82']],
];
const dubPeca = {
  porta: ['36 6 94 126', () => portaG], radio: ['0 0 200 190', () => radioG], relogio: ['26 8 108 132', () => relogioG], bang: ['0 0 200 200', () => dG(dP(BANG, '#ffc83d'))],
  mesa: ['0 0 100 60', () => dG(`${dL('M18 8l-6 48M82 8l6 48', '#7a4a24', 7)}${dP('M2 2h96v10H2z', '#a9713f')}`)], sono: ['0 0 160 110', () => dG(dP('M55 40a11 11 0 1 1 22 0 11 11 0 1 1-22 0zm28 0a11 11 0 1 1 22 0 11 11 0 1 1-22 0z', '#8fd0f0') + dL('M58 42q8 6 16 0M86 42q8 6 16 0'))], agua: ['0 0 150 44', () => dG(dP('M2 12q18-14 36 0t36 0 36 0 36 0v30H2z', '#3b9fd6'))],
};
function dubDesenho(ref, x, y, w) {
  const [t, n] = ref.split('.'), [vb, d] = t === 'T' ? ['0 0 64 64', dG(THROWS[n].art, 3)] : t === 'S' ? ['-4 -4 128 146', SUSPEITO[n].d('susto')]
    : t === 'D' ? ['0 0 160 110', SLIDE_SVGS[n].replace(/^.*?\/>(<path d="M0 88h[^>]*>)?/, '').replace(/<path d="M60 78q0-1.*|<.svg>/, '')] : [dubPeca[t][0], dubPeca[t][1]()], [, , a, b] = vb.split(' ');
  return `<svg x="${x}" y="${y}" width="${w}" height="${(w * b / a).toFixed(1)}" viewBox="${vb}" overflow="visible">${d}</svg>`;
}
// quando: segundos até cada momento
function dubPalco(c, quando) {
  const [nome, fundo, chao, m, pecas] = DUB_C[c], em = (k, mais = 0) => `--d:${(quando[k] + mais).toFixed(2)}s`;
  return `<svg class="dubcena" viewBox="0 0 320 190" role="img" aria-label="${nome}"><path d="M0 0h320v190H0z" fill="${fundo}"/><path d="M0 148h320v42H0z" fill="${chao}"/>${pecas.map((p) => {
    const [ref, x, y, w, ...mov] = p.split(' ');
    return mov.reduce((d, a) => { const [, k, mais, t, v] = /^(\d)(\.\d)?(\w)(.*)$/.exec(a), [dx = 0, dy = 0, r = 0, sx = 1, sy = 1] = v ? v.split(',') : []; return `<g class="dub${t}" style="${em(k - 1, Number(mais || 0))};--x:${dx}px;--y:${dy}px;--r:${r}deg;--sx:${sx};--sy:${sy}">${d}</g>`; }, dubDesenho(ref, x, y, w));
  }).join('')}${m.map(([, t, x, y], k) => `<g class="dubX" style="${em(k, 2)}"><g class="dubA" style="${em(k)}"><text x="${x}" y="${y}">${t}</text></g></g>`).join('')}</svg>`;
}

// [nome, [onda, começo, duração, altura, até, volume, tremor, quanto]]
const DUB_S = [
  ['Porta com preguiça', ['s', 0, .7, 95, 150, .5, 17, 30], ['s', .75, .9, 150, 75, .5, 21, 35]],
  ['Pato ofendido', ['s', 0, .28, 420, 240, .7, 45, 60], ['s', .36, .42, 450, 210, .7, 45, 60]],
  ['Tombo de bumbum', ['i', 0, .35, 160, 40, 1], ['r', .02, .5, 900, 200, .8], ['r', .45, .25, 1400, 500, .4]],
  ['Mola aposentada', ['t', 0, 1.5, 110, 280, .9, 11, 70]],
  ['Pum de almofada', ['s', 0, 1.1, 78, 48, .8, 23, 20], ['r', 0, 1.1, 300, 150, .3]],
  ['Buzina do tio', ['q', 0, .32, 370, 370, .4], ['q', 0, .32, 466, 466, .4], ['q', .45, .8, 370, 360, .4], ['q', .45, .8, 466, 455, .4]],
  ['Copo da vovó', ['r', 0, .14, 4000, 7000, 1], ['i', .02, .7, 2100, 2080, .4], ['i', .12, .6, 3150, 3100, .3], ['i', .24, .8, 2640, 2600, .3]],
  ['Grilo sem graça', ['q', 0, .45, 2200, 2200, .3, 28, 400], ['q', .65, .45, 2200, 2200, .3, 28, 400]],
  ['Motor sem café', ['s', 0, .45, 60, 85, .7, 8, 25], ['s', .55, .45, 60, 85, .7, 8, 25], ['s', 1.1, 1.3, 65, 170, .7, 14, 30]],
  ['Assombração de folga', ['i', 0, 2.2, 300, 540, .8, 5, 30], ['i', .15, 2.1, 450, 360, .4, 4, 25]],
  ['Beijo de tia', ['r', 0, .3, 800, 3500, .7], ['i', .26, .1, 800, 2600, 1], ['i', .5, .25, 500, 700, .2]],
  ['Foguete de garrafa', ['r', 0, 1.7, 400, 5000, .6], ['i', 0, 1.7, 300, 2400, .5]],
];
function dubFaz(p) {
  const c = new OfflineAudioContext(1, 62400, 24000);
  for (const [o, t, dur, a, b, vol, lfo, quanto] of DUB_S[p].slice(1)) {
    const g = c.createGain(), fi = c.createBiquadFilter(), r = o === 'r', n = r ? c.createBufferSource() : c.createOscillator(), h = (r ? fi : n).frequency;
    if (r) { const u = n.buffer = c.createBuffer(1, 48000, 24000), d = u.getChannelData(0); for (let i = 0; i < 48000; i++) d[i] = Math.random() * 2 - 1; fi.type = 'bandpass'; } else { n.type = { s: 'sawtooth', q: 'square', t: 'triangle', i: 'sine' }[o]; fi.frequency.value = 3200; }
    h.setValueAtTime(a, t); h.exponentialRampToValueAtTime(b, t + dur);
    if (lfo) { const l = c.createOscillator(), q = c.createGain(); l.frequency.value = lfo; q.gain.value = quanto; l.connect(q).connect(h); l.start(t); l.stop(t + dur); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.linearRampToValueAtTime(vol * 0.7, t + dur * 0.6); g.gain.linearRampToValueAtTime(0, t + dur);
    n.connect(fi).connect(g).connect(c.destination); n.start(t); n.stop(t + dur);
  }
  return c.startRendering().then((u) => { const d = u.getChannelData(0), m = d.reduce((x, v) => Math.max(x, Math.abs(v)), 0.01); for (let i = 0; i < d.length; i++) d[i] *= 0.75 / m; return u; });
}

const dub = { ctx: null, sai: null, som: {}, rec: null, fontes: [], vez: 0, sem: '', aqui: false, pal: null, t0: {} }; // som: id ou "p3" -> promessa
const dubFase = (...l) => S.st?.kind === 'dublagem' && l.includes(S.st.phase);
const dubSessao = (t) => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch { /* sem isso */ } }; // 'playback' toca até no silencioso
function dubAcorda() {
  try {
    if (!dub.ctx) { dub.ctx = new AudioContext(); dub.sai = dub.ctx.createGain(); dub.sai.connect(dub.ctx.destination); }
    if (dub.ctx.state !== 'running') dub.ctx.resume()?.then(() => { if (dubFase('dub_passa')) render(); }).catch(() => {});
  } catch { /* sem som */ }
}
for (const t of ['pointerup', 'touchend', 'keydown']) addEventListener(t, () => { if (S.st?.kind === 'dublagem') dubAcorda(); }, { capture: true, passive: true });

// amostras -> WAV em base64, sem o silêncio das pontas. O volume sai do som cheio, não de um estalo
function dubWav(a, taxa) {
  const o = Float32Array.from(a, Math.abs).sort(), topo = o[o.length - 1], m = Math.max(o[o.length * 0.985 | 0], topo * 0.15), perto = (v) => Math.abs(v) > Math.max(0.006, m * 0.1);
  if (!(topo > 0.015)) return '';
  let ate = a.length; while (!perto(a[ate - 1])) ate--;
  const de = Math.max(0, a.findIndex(perto) - taxa * 0.03), r = taxa / DUB_TAXA, n = Math.min(DUB_TAXA * 3, Math.floor((Math.min(a.length, ate + taxa * 0.1) - de) / r)), b = new DataView(new ArrayBuffer(44 + n));
  if (n < DUB_TAXA / 20) return '';
  [0x52494646, , 0x57415645, 0x666d7420, , , , , , 0x64617461].forEach((v, i) => b.setUint32(i * 4, v));
  for (const [i, v] of [[4, 36 + n], [16, 16], [20, 0x10007], [24, DUB_TAXA], [28, DUB_TAXA], [32, 0x80001], [40, n]]) b.setUint32(i, v, true);
  const g = Math.min(20, 0.8 / m);
  for (let i = 0; i < n; i++) {
    let s = 0, k = 0; for (let j = Math.floor(de + i * r); j < de + (i + 1) * r && j < a.length; j++, k++) s += a[j];
    let u = Math.abs(s / (k || 1)) * g; if (u > 0.8) u = 0.8 + 0.19 * Math.tanh((u - 0.8) / 0.19);
    const v = u * Math.min(1, (n - i) / 200) * 32768 + 132 | 0, e = Math.max(0, 24 - Math.clz32(v)); b.setUint8(44 + i, ~((s < 0 ? 128 : 0) | e << 4 | v >> e + 3 & 15) & 255);
  }
  let t = ''; for (const v of new Uint8Array(b.buffer)) t += String.fromCharCode(v);
  return btoa(t);
}
function dubLe(d) {
  const t = atob(d).slice(44), a = new Float32Array(t.length);
  for (let i = 0; i < a.length; i++) { const u = ~t.charCodeAt(i) & 255, v = (((u & 15) << 3) + 132 << (u >> 4 & 7)) - 132; a[i] = (u & 128 ? -v : v) / 32768; }
  return a;
}
const dubAbre = (d) => { const a = dubLe(d), u = dub.ctx.createBuffer(1, a.length, DUB_TAXA); u.getChannelData(0).set(a); return u; };
function dubBusca(s) {
  if (!s) return;
  const k = s.id || 'p' + s.p;
  if (!dub.som[k]) { if (s.id) { let ok; dub.som[k] = new Promise((f) => { ok = f; }); Object.assign(dub.som[k], { ok, em: 0, mora: 5000 }); } else dub.som[k] = (async () => dubFaz(s.p))().catch(() => null); }
  return dub.som[k];
}
function dubPede() { // de novo só bem depois, ou quando a internet volta
  const h = performance.now(), l = Object.keys(dub.som).filter((k) => dub.som[k].ok && h > dub.som[k].em);
  if (l.length && tell({ t: 'audios', ids: l })) for (const k of l) { const p = dub.som[k]; p.em = h + (p.mora *= 3); }
}
function dubChega(o) { for (const k in o) { const p = dub.som[k]; if (p?.ok) { dubAcorda(); try { p.ok(dubAbre(o[k])); } catch { p.ok(null); } delete p.ok; } } }
function dubCala() { dub.vez++; for (const f of dub.fontes) try { f.stop(); } catch { /* já parou */ } dub.fontes = []; }
// l: [som, segundo da cena]. Atrasado, entra pelo meio
function dubToca(l, t0 = performance.now()) {
  dubCala(); const vez = dub.vez; dubSessao('playback');
  for (const [s, t] of l) dubBusca(s)?.then((u) => {
    if (!u || !dub.ctx || vez !== dub.vez || document.hidden) return;
    const f = dub.ctx.createBufferSource(), em = t - (performance.now() - t0) / 1000; f.buffer = u; f.connect(dub.sai);
    if (em > 0) f.start(dub.ctx.currentTime + em); else if (-em < u.duration) f.start(0, -em);
    dub.fontes.push(f);
  });
  dubPede();
}
const dubMic = () => !!(globalThis.isSecureContext && navigator.mediaDevices?.getUserMedia) && !dub.sem;
function dubSolta() {
  const r = dub.rec; dub.rec = null; if (!r) return;
  clearTimeout(r.t); r.fluxo?.getTracks().forEach((t) => t.stop()); r.fonte?.disconnect(); r.no?.disconnect(); dubSessao('playback');
  return r;
}
function dubPara() {
  const r = dubSolta(); if (!r) return;
  const a = new Float32Array(r.p.length * 4096), taxa = dub.ctx.sampleRate; r.p.forEach((q, i) => a.set(q, i * 4096));
  const d = dubWav(a.subarray(taxa * 0.15), taxa); // sem o toque do dedo
  if (!r.p.length) toast('Não deu para gravar. Toque de novo.');
  else if (!d) toast('Não ouvi nada. Chegue mais perto!');
  else if (!tell({ t: 'dub_som', k: r.k, tipo: 'audio/wav', d, n: r.n })) toast('A internet falhou. Grave de novo.');
  else {
    const u = (dub.meus ||= {})[r.k] = dubAbre(d); dubMostra(r.k, 0.2); dub.vez++;
    setTimeout(() => {
      if (dub.rec || !dubFase('dub_grava')) return;
      dub.som.eu = Promise.resolve(u); dubToca([[{ id: 'eu' }, 0]]); const vez = dub.vez;
      setTimeout(() => { const k = S.st?.momentos?.find((i) => i !== r.k && !S.st.sons[i]); if (vez === dub.vez && k >= 0) A.dubK({ k }); }, u.duration * 1000 + 400);
    }, 200);
  }
  render();
}
// saiu da tela, abriu outra aba ou caiu a internet: microfone solto e nada guardado
function dubZela() {
  const h = performance.now();
  if (lost) for (const k in dub.som) dub.som[k].em = 0; else dub.rede = h;
  const joga = !parked && h - dub.rede < 9000;
  if (dub.rec && !(joga && dubFase('dub_grava') && dub.rec.n === S.st.n)) dubSolta();
  if (dub.sai) dub.sai.gain.value = mudo() ? 0 : 1;
  if (joga && dubFase('dub_grava', 'dub_passa', 'dub_vota')) return dubPede();
  if (dub.usou) { dubCala(); Object.assign(dub, { som: {}, meus: {}, pal: null, usou: false, t0: {}, lista: false, k: 0 }); dubSessao('auto'); }
}
setInterval(dubZela, 400);
for (const t of ['visibilitychange', 'pagehide']) addEventListener(t, () => { if (document.hidden || t === 'pagehide') { dubSolta(); dubCala(); dub.ouvi = 0; } else if (S.st?.kind === 'dublagem') render(); }, true);

const dubK = () => { const l = S.st.momentos; return l.includes(dub.k) ? dub.k : l.find((k) => !S.st.sons[k]) ?? l[0]; };
// guardada: redesenhar não recomeça a cena
function dubMostra(k, em) { dub.pal = { n: S.st.n, v: (dub.pal?.v || 0) + 1, h: dubPalco(S.st.cena, k === null ? DUB_T : [0, 1, 2].map((i) => i < k ? -9 : i > k ? 999 : em)) }; }
const dubMudo = () => S.st.cfg.silencio ? semSom() : mudo() ? '<button class="link" data-key="mudo" data-a="sons">O som deste celular está desligado. Ligar</button>' : '';
function dubGravaT() {
  const s = S.st, key = `dubG${s.n}`, pe = force('Seguir sem esperar'); dub.usou = true;
  if (s.fora) return outside(key, pe);
  for (const k of s.momentos) { const i = s.sons[k]?.id; if (i && !dub.som[i]) { if (dub.meus?.[k]) { dub.som[i] = Promise.resolve(dub.meus[k]); delete dub.meus[k]; } else dubBusca(s.sons[k]); } }
  if (!s.momentos.length) return main('green', key + 'v', `<h1 class="big q">A mesa está gravando</h1>${cron()}<p class="lead">Nesta rodada, assista e vote.</p>${crowd(inPlay())}`, pe);
  if (P(s.me).done) return main('green', key + 'ok', `<h1 class="big q">Som na lata!</h1>${cron()}<p class="lead">${missing()}</p><button class="link" data-key="muda" data-a="dubMuda">Mudar meus sons</button>${crowd(inPlay())}`, pe);
  const k = dubK(), m = DUB_C[s.cena][3], rec = dub.rec, mic = dubMic(), lista = dub.lista || !mic, falta = s.momentos.filter((i) => !s.sons[i]).length;
  if (dub.pal?.n !== s.n) dubMostra(null);
  const porque = dub.sem === 'nada' ? 'Não achei microfone neste aparelho.' : dub.sem ? 'O microfone não foi liberado.' : 'Este endereço não abre o microfone.';
  const mais = `<div class="dubmais" data-key="mais"><button data-a="dubOuve" ${s.sons[k] && !rec ? '' : 'disabled'}>Ouvir</button><button data-a="dubVer" ${rec ? 'disabled' : ''}>Ver a cena</button>${mic ? `<button data-a="dubLista" ${rec ? 'disabled' : ''}>${lista ? 'Gravar' : 'Sons prontos'}</button>` : dub.sem ? '<button data-a="dubTenta">Tentar microfone</button>' : ''}</div>`;
  return main('yellow', key, `<div class="dubtopo" data-key="topo"><h1>${DUB_C[s.cena][0]}</h1>${cron()}</div>
    <div class="dubtela" data-key="tela${dub.pal.v}">${dub.pal.h}</div>
    <div class="dubtres dubcol" data-key="tres" role="group" aria-label="Seus momentos">${[0, 1, 2].map((i) => s.quem[i] === s.me ? `<button data-key="m${i}" data-a="dubK" data-k="${i}" aria-pressed="${i === k}" ${rec ? 'disabled' : ''}><b>${s.sons[i] ? '✓' : i + 1}</b>${m[i][0]}</button>` : `<p data-key="m${i}"><b>${i + 1}</b>${m[i][0]}<small>${esc(P(s.quem[i]).name)}</small></p>`).join('')}</div>
    ${lista ? mais + `<p class="dubaviso" data-key="av">${mic ? 'Toque para ouvir e usar:' : `${porque} Sem problema: use os 12 sons prontos.`}</p><div class="dublista" data-key="li">${DUB_S.map((o, i) => `<button data-a="dubUsa" data-p="${i}" aria-pressed="${s.sons[k]?.p === i}">${o[0]}</button>`).join('')}</div>`
      : `<p class="dubfaz" data-key="faz">Faça com a boca: <b>${m[k][1]}</b></p><p class="dubaviso" data-key="av">${s.sons.some(Boolean) ? 'Para refazer um som, toque no número dele.' : 'Afaste-se dos outros. O microfone só liga quando você toca em Gravar, e o som some depois.'}</p>
    <button class="dubrec ${rec?.no ? 'on' : ''}" data-key="rec" data-a="dubGrava"><i></i>${rec ? rec.no ? 'Parar' : 'Abrindo…' : s.sons[k] ? 'Gravar de novo' : 'Gravar'}</button>${mais}`}
    ${dubMudo()}`,
  btn('dubOk', falta ? falta > 1 ? `Faltam ${falta} sons` : 'Falta 1 som' : 'Está pronto!', `data-key="ok" ${falta || rec ? 'disabled' : ''}`) + pe, lista ? 'dub dubmao' : 'dub');
}
const lista2 = (l) => lista(l.map((i) => esc(P(i).name)));

const dubDe = (v) => [...new Set(v.q)];
function dubPassa() {
  const s = S.st, v = s.versoes[0], key = `dubP${s.n}`, toca = s.caixa || dub.aqui, liga = dub.ctx?.state === 'running'; dub.usou = true;
  if (!v) return main('night', key, '<h1 class="big q">Apagando as luzes…</h1>', force('Seguir'));
  if (toca) { for (const o of s.versoes) o.s.forEach(dubBusca); dubPede(); }
  const aqui = s.caixa ? '' : `<button class="link" data-key="aqui" data-a="dubAqui" aria-pressed="${dub.aqui}">${dub.aqui ? 'Parar de tocar neste celular' : 'Ouvir também neste celular'}</button>`;
  if (s.ja === null) return main('night', key, `<div class="stage"><h1 class="big">Silêncio na sala!</h1><p class="lead">${s.caixa ? 'O som sai deste celular: aumente o volume' : P(s.host).on ? `O som sai do celular de ${esc(P(s.host).name)}: cheguem perto` : `Esperando ${esc(P(s.host).name)} voltar`}. Versões: ${s.quantas}.</p>${dubMudo()}${aqui}${aqui && '<p class="note">Só para quem está longe: lado a lado, faz eco.</p>'}</div>`, s.caixa ? btn('dubPlay', s.qual ? 'Continuar' : 'Tocar a primeira', 'data-key="ok"') : '', 'dub');
  const t0 = dub.t0[s.n] ??= performance.now() - s.ja, ja = (performance.now() - t0) / 1000;
  if (dub.pal?.n !== s.n) { dub.pal = { n: s.n, v: 0, h: dubPalco(s.cena, DUB_T.map((t) => t - ja)), ja }; setTimeout(() => { if (S.st?.n === s.n) render(); }, Math.max(0, DUB_CENA - ja) * 1000 + 50); }
  if (toca && liga && dub.ouvi !== s.n) { dub.ouvi = s.n; dubToca(v.s.map((o, k) => [o, DUB_T[k]]), t0); }
  const fim = ja >= DUB_CENA, de = dubDe(v), ultima = s.qual + 1 >= s.quantas, em = (t) => `--d:${(t - dub.pal.ja).toFixed(2)}s`;
  return main('night', key, `<p class="dubqual" data-key="q">Versão ${s.qual + 1} de ${s.quantas}</p><div class="dubtela" data-key="tela">${dub.pal.h}<div class="dubcartao ${de.length > 1 ? 'muitos' : ''}" style="${em(-0.3)}">${de.map((i) => orn(P(i), '', true)).join('')}<b>${de.map((i) => esc(P(i).name)).join('<br>')}</b></div></div>
    <ol class="dubtres" data-key="tres">${DUB_C[s.cena][3].map((m, k) => `<li style="${em(DUB_T[k])}"><b>${k + 1}</b>${m[0]}${de.length > 1 ? `<small>${esc(P(v.q[k]).name)}</small>` : ''}</li>`).join('')}</ol>
    ${toca && !liga ? '<button class="link" data-key="liga" data-a="dubLiga">Toque aqui para ligar o som</button>' : toca ? dubMudo() : ''}${aqui}`,
  !isHost() ? '' : fim ? btn('dubPlay', ultima ? s.quantas > 1 ? 'Votar na melhor' : 'Ver os pontos' : 'Próxima versão', 'data-key="ok"') : force('Pular esta versão'), 'dub');
}

function dubVotaT() {
  const s = S.st; dub.usou = true;
  return main('pink', `dubV${s.n}`, `<div class="dubtopo" data-key="topo"><h1>${s.fora ? 'A mesa vota' : 'Qual foi a melhor?'}</h1>${cron()}</div><ul class="dubvoto" data-key="l">${s.versoes.map((v, i) => {
    const de = dubDe(v), meu = de.includes(s.me), p = v.s.find((o) => o.p >= 0);
    return `<li data-key="${v.id}"><button data-a="dubVota" data-id="${v.id}" aria-pressed="${s.meu === v.id}" ${meu || s.fora ? 'disabled' : ''}>${de.map((i) => orn(P(i), '', true)).join('')}<span><small>Versão ${i + 1}${meu ? ', a sua' : p ? `, com ${DUB_S[p.p][0]}` : ''}</small>${de.map((i) => esc(P(i).name)).join(', ')}</span></button><button class="dubplay" data-a="dubEscuta" data-id="${v.id}" aria-label="Ouvir neste celular"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg></button></li>`;
  }).join('')}</ul><p class="dubaviso" data-key="n">${s.meu ? missing('Falta 1 voto.', 'Faltam # votos.') : 'O triângulo toca de novo.'}</p>${dubMudo()}`, force('Fechar a votação'), 'dub');
}
function dubFim() {
  const s = S.st, m = s.versoes.filter((v) => s.venceu.includes(v.id)), gente = m.flatMap(dubDe), eu = gente.includes(s.me);
  const t = s.nada ? 'Cinema mudo!' : !m.length ? 'Ninguém votou!' : m.length > 1 ? 'Deu empate!' : eu ? 'A sua foi a melhor!' : 'A melhor foi…';
  return main(eu ? 'green' : 'sky', rkey('dubF'), `<div class="stage tight">${gente.length ? `<div class="dubvence">${gente.slice(0, 4).map((i) => orn(P(i))).join('')}</div>` : ''}<h1 class="big pop" style="font-size:${fit(t, 330, 46)}px">${t}</h1><p class="lead">${s.nada ? 'Nenhuma versão chegou ao fim.' : gente.length > 4 ? `${gente.length} pessoas dividem o prêmio.` : lista2(gente) + (m.length ? '.' : '')} Os sons já foram apagados.</p></div>
    ${prendaCard()}<h2>Placar</h2>${scores()}`, onward(), 'result');
}

NEW_RESULTS.push('dub_fim');
Object.assign(NEW_SCREENS, { dub_grava: dubGravaT, dub_passa: dubPassa, dub_vota: dubVotaT, dub_fim: dubFim });
Object.assign(NEW_ACTS, {
  dubK(d) { dub.k = Number(d.k); dubCala(); dubMostra(dub.k, 0.3); buzz(10); render(); },
  async dubGrava() {
    const g = dub.rec; if (g) { if (g.no) { clearTimeout(g.t); g.t = setTimeout(dubPara, 150); } return; } // espera o fim da fala
    dubAcorda(); dubCala(); buzz(30); const k = dub.k = dubK(), r = dub.rec = { k, n: S.st.n, p: [] }; render();
    dubSessao('play-and-record');
    try { r.fluxo = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } }); } // o filtro comeria os barulhos
    catch (e) { if (dub.rec === r) { dubSolta(); dub.sem = e?.name === 'NotFoundError' ? 'nada' : 'nao'; render(); } return; }
    if (dub.rec !== r || !dubFase('dub_grava') || S.st.n !== r.n) { r.fluxo.getTracks().forEach((t) => t.stop()); if (dub.rec === r) dub.rec = null; return; } // a permissão chegou tarde
    try {
      const c = dub.ctx; dubAcorda(); r.fonte = c.createMediaStreamSource(r.fluxo); r.no = c.createScriptProcessor(4096, 1, 1);
      r.no.onaudioprocess = (e) => r.p.push(new Float32Array(e.inputBuffer.getChannelData(0)));
      r.fonte.connect(r.no); r.no.connect(c.destination);
    } catch { dubSolta(); dub.sem = 'nao'; return render(); }
    r.t = setTimeout(dubPara, Math.max(300, Math.min(3350, restaMs() - 900))); // tempo acabando: manda o que já tem
    dubMostra(k, 0.3); render();
  },
  dubOuve() { const k = dubK(); dub.k = k; dubMostra(k, 0.1); dubToca([[S.st.sons[k], 0.1]]); render(); },
  dubVer() { dubMostra(null); dubToca(S.st.sons.map((o, k) => [o, DUB_T[k]])); render(); },
  dubLista() { dub.lista = !dub.lista; render(); },
  dubTenta() { dub.sem = ''; dub.lista = false; render(); },
  dubUsa(d) { const k = dub.k = dubK(), p = Number(d.p); buzz(12); tell({ t: 'dub_som', k, pronto: p, n: S.st.n }); dubMostra(k, 0.1); dubToca([[{ p }, 0.1]]); render(); },
  dubOk() { dubCala(); buzz([20, 40, 40]); dub.k = undefined; tell({ t: 'dub_pronto', n: S.st.n }); },
  dubMuda() { tell({ t: 'dub_muda', n: S.st.n }); },
  dubPlay() { buzz(20); tell({ t: 'force', em: { phase: S.st.phase, n: S.st.n } }); },
  dubLiga() { dubAcorda(); render(); },
  dubAqui() { dub.aqui = !dub.aqui; if (dub.aqui) dub.ouvi = 0; else dubCala(); render(); },
  dubVota(d) { buzz([20, 30]); tell({ t: 'dub_vota', id: d.id, n: S.st.n }); },
  async dubEscuta(d) { // só os sons, um atrás do outro
    const v = S.st.versoes.find((o) => o.id === d.id); dubCala(); const vez = dub.vez, l = v.s.map(dubBusca); dubPede();
    const u = await Promise.all(l); if (vez !== dub.vez || !dubFase('dub_vota')) return;
    let t = 0.05; dubToca(v.s.map((s, k) => { const a = [s, t]; t += (u[k]?.duration || 0) + 0.15; return a; }));
  },
  dubRodadas(d) { S.st.cfg = { ...S.st.cfg, dubRodadas: Number(d.v) }; tell({ t: 'cfg', cfg: S.st.cfg }); },
});
NEW_OPTIONS.dublagem = () => {
  const v = S.st.cfg.dubRodadas || 2, n = S.st.players.length, min = Math.round(v * (130 + Math.min(8, n) * 19) / 60);
  return `<h2>Quantas cenas?</h2><div class="modes chips" role="group" aria-label="Quantas cenas">${[1, 2, 3].map((k) => `<button data-key="dr${k}" data-a="dubRodadas" data-v="${k}" aria-pressed="${v === k}" ${isHost() ? '' : 'disabled'}>${k}</button>`).join('')}</div><p class="note">Leva uns ${min} minutos. ${n > 8 ? 'Equipes de duas ou três pessoas. ' : ''}Sem microfone também dá.</p>`;
};

const dubArte = `<svg viewBox="0 0 120 120" aria-hidden="true">${dubDesenho('T.pato', 0, 28, 82)}${dG(ondas(82, 52))}</svg>`;
Object.assign(NEW_GAMES, {
  dublagem: { name: 'Dublagem', line: 'A cena é muda. O som é com a sua boca.', art: dubArte,
    how: ['Todos recebem a mesma cena muda. Grave um som de até 3 segundos para cada um dos três momentos. Com mais de 8 pessoas, equipes dividem.', 'As versões passam uma a uma no celular de quem comanda, e cada um vota na melhor, menos na sua.', 'O microfone só liga quando você toca em Gravar, e os sons somem no fim da rodada. Sem microfone, use os 12 sons prontos.'],
    pts: 'Cada voto vale 1 para quem fez a versão, e a mais votada ganha mais 2. Em equipe, todos ganham igual.' },
});
NEW_PAYS.dublagem = 'quem fez menos pontos na rodada.';

const tDubTela = (x, y, w, quando) => `${tBox(x - 4, y - 4, w + 8, w * 0.594 + 8, '#0c2e25', 8)}<svg x="${x}" y="${y}" width="${w}" height="${(w * 0.594).toFixed(1)}" viewBox="0 0 320 190">${dubPalco(0, quando)}</svg>`;
Object.assign(NEW_TUT, {
  dublagem: (c) => [
    ['yellow', 'Uma cena muda, três momentos.', `${tDubTela(20, 8, 280, [0.5, 1.6, 2.7])}${c.slice(0, 3).map((p, i) => tDoll(p, 20 + i * 106, 206, 76)).join('')}`],
    ['pink', 'Você faz os sons com a boca.', `${tDoll(c[0], 90, 130, 140)}${tPop(400, tSay(80, 6, 136, 'Nhééc', 120))}${tPop(1200, tSay(240, 30, 116, 'Quá!', 200))}${tPop(2000, tSay(70, 74, 120, 'Ploft!', 112))}`],
    ['night', 'As versões passam uma a uma.', `${tDubTela(20, 8, 280, [-9, 0.6, 1.8])}${tPop(300, tCard(160, 188, 220, 'Versão 2 de 4', '#ffc83d'))}${c.map((p, i) => tDoll(p, 10 + i * 78, 236, 58)).join('')}`],
    ['green', 'Vote na melhor, menos na sua.', `${tDoll(c[1], 95, 60, 130)}${tPop(900, tPts(214, 74, '+1'))}${tPop(1300, tPts(262, 110, '+1'))}${tPop(1900, tCard(160, 4, 210, 'Campeã: +2', '#ffc83d'))}${[0, 2, 3].map((i, k) => tDoll(c[i], 20 + k * 106, 214, 72)).join('')}`],
  ],
});
