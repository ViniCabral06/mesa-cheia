'use strict';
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
const BODY = 'M6 87c0-17 13-25 34-25s34 8 34 25z';
/* Fantasias dos bonecos. Cada uma é [nome, seção, peças]. Peças, de trás para a frente:
   k atrás da cabeça · b cor da roupa · t detalhe da roupa · s cor da pele (sem ela, a da pessoa) · f na cabeça
   e olhos · m boca · x por cima de tudo · h: true mantém o cabelo da pessoa
   Quadro de 80 x 88: cabeça em (40,39), olhos em (33,41) e (47,41), boca em y 50, roupa de y 62 para baixo. */
const SKINS = (() => {
  const K = '#0c2e25';
  const p = (d, c = 'none') => `<path d="${d}" fill="${c}"/>`;
  const o = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const l = (x, y, a, b, c) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"/>`;
  const q = (x, y, w, h, r, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const n = (s) => `<g stroke="none">${s}</g>`; // sem contorno
  const w = (d, c, z = 3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${z}"/>`; // traço colorido
  const two = (f) => f(33) + f(47);

  // olhos
  const DOT = n(two((x) => o(x, 41, 2.6, K)));
  const ANGRY = DOT + p('M26 34l10 4M54 34l-10 4');
  const LENS = p('M25 36q9 0 12 8-11 3-12-8z', '#fff') + p('M55 36q-9 0-12 8 11 3 12-8z', '#fff');
  const LASH = DOT + w('M28 38l-3-2M52 38l3-2', K, 2);
  const big = (c = '#fff', r = 7) => two((x) => o(x, 40, r, c)) + DOT;
  const glow = (c) => n(two((x) => o(x, 41, 3.4, c)));
  // bocas
  const SMILE = p('M35 50q5 5 10 0'), FLAT = p('M35 52h10'), GRIN = p('M29 48q11 7 22 0-2 11-11 11t-11-11z', '#fff'), SAD = p('M35 53q5-4 10 0');
  const FANG = SMILE + n(p('M35 51l2 5 2-4zM45 51l-2 5-2-4z', '#fff'));
  // roupas
  const cape = (c) => p('M16 61Q2 70 1 88h78q-1-18-15-27z', c);
  const collar = (c) => p('M22 66L12 44q12 4 18 18zM58 66l10-22q-12 4-18 18z', c);
  const vee = (c) => p('M30 63l10 13 10-13q-10 5-20 0z', c);
  const suit = (tie, shirt = '#fff') => p('M29 63l11 24 11-24q-11 5-22 0z', shirt) + p('M37 70h6l2 13-5 5-5-5z', tie);
  const badge = (c, r = 7) => o(40, 77, r, c);
  const star = (x, y, r, c) => p(Array.from({ length: 10 }, (_, i) => { const a = (i * 36 - 90) * Math.PI / 180, z = i % 2 ? r * 0.45 : r; return `${i ? 'L' : 'M'}${(x + z * Math.cos(a)).toFixed(1)} ${(y + z * Math.sin(a)).toFixed(1)}`; }).join('') + 'z', c);
  const scarf = (a, b) => q(24, 60, 32, 11, 5, a) + p('M46 68h11v19H46z', a) + n(q(31, 61.5, 6, 8, 0, b) + q(44, 61.5, 6, 8, 0, b) + q(47.5, 75, 8, 5, 0, b));
  const belt = (c) => p('M18 68l8 19M62 68l-8 19', c) + w('M20 67l8 20M60 67l-8 20', c, 6);
  const overalls = (c) => p('M20 66l6-3 4 12h20l4-12 6 3 2 21H18z', c) + o(28, 78, 2.5, '#ffc83d') + o(52, 78, 2.5, '#ffc83d');
  // cabeças
  const cowl = (c) => p('M20 45C16 20 27 14 40 14s24 6 20 31c-6-3-13-3-20 3-7-6-14-6-20-3z', c);
  const full = (c) => l(40, 39, 20, 22, c);
  const ears = (c) => p('M21 27L20 3l13 12zM59 27L60 3 47 15z', c);
  const round = (c, r = 8) => o(22, 20, r, c) + o(58, 20, r, c);
  const domino = (c) => p('M20 36q10-5 20 0 10-5 20 0 0 11-10 11-7 0-10-5-3 5-10 5-10 0-10-11z', c);
  const hood = (c) => p('M14 64C8 26 20 8 40 8s32 18 26 56c-6 4-9 2-10-2 6-26 0-40-16-40S18 36 24 62c-1 4-4 6-10 2z', c);
  const helm = (c) => p('M18 42C16 20 26 12 40 12s24 8 22 30l-5 3c0-12-5-17-17-17s-17 5-17 17z', c);
  const cap = (c) => p('M20 30C20 15 29 9 40 9s20 6 20 21z', c) + p('M16 30q24-8 48 0-2 6-8 4-16-5-32 0-6 2-8-4z', c);
  const point = (c, band) => p('M23 27Q30 8 46-4q4 16 12 31z', c) + l(40, 27, 30, 6, c) + (band ? p('M25 22q15 6 31 0l2 5q-17 5-35 0z', band) : '');
  const brim = (c, band) => p('M24 24Q24 7 33 8q7 3 14 0 9-1 9 16z', c) + p('M25 18q15 5 30 0l1 7H24z', band) + l(40, 26, 29, 6, c);
  const crown = (c) => p('M23 24L20 5l11 9 9-12 9 12 11-9-3 19q-17-5-34 0z', c);
  // cabelos e barbas
  const cut = (g, i, c) => [`<g fill="${c}">${CUTS[g][i][0]}</g>`, `<g fill="${c}">${CUTS[g][i][1]}</g>`];
  const spiky = (c) => p('M19 39L9 28l10-2-5-14 13 4 3-15 10 10L51 0l2 15 13-4-5 14 11 3-11 11c-1-8-4-11-7-13l-7 5-7-6-7 6-6-5c-4 2-6 6-8 13z', c);
  const beard = (c) => p('M20 42c0 17 8 26 20 26s20-9 20-26c-4 6-7 7-11 7-5-3-13-3-18 0-4 0-7-1-11-7z', c) + SMILE_HI;
  const SMILE_HI = p('M35 53q5 4 10 0');
  const long = (c) => p('M20 42c-2 26 6 44 20 46 14-2 22-20 20-46-4 6-7 7-11 7-5-3-13-3-18 0-4 0-7-1-11-7z', c) + SMILE_HI;
  const goatee = (c) => p('M30 49q10-6 20 0-3 0-4 3 0 13-6 13t-6-13q-1-3-4-3z', c);
  const stache = (c) => p('M40 47c-4-4-10-3-14 3 5 4 11 3 14-1 3 4 9 5 14 1-4-6-10-7-14-3z', c);
  const tails = (a, b = a) => p('M18 24Q2 22 2 44q1 14 8 18 0-16 12-26z', a) + p('M62 24q16-2 16 20-1 14-8 18 0-16-12-26z', b);
  const specs = (c = 'none') => two((x) => o(x, 41, 6.500, c)) + p('M39.500 41h1M26 40l-5-2M54 40l5-2');
  const shades = p('M24 36h32l-2 9h-10l-3-5h-2l-3 5H26z', K);
  const cheeks = (c) => n(o(27, 48, 4, c) + o(53, 48, 4, c));

  /* gente comum: peças de cabelo, roupa e acessório */
  const T = ['#fde3d0', '#f8d3b4', '#ecbd93', '#d99f70', '#bd8151', '#9c6238', '#80502f', '#6b4230']; // tons de pele
  const BLACK = '#2c2529', FIO = '#54444a', BROWN = '#6b3d22', HONEY = '#a8672f', BLOND = '#f2c14e', RED = '#d9642a', GREY = '#b4bcc0', WHITE = '#f4f4f0', GOLD = '#ffc83d';
  const CILIOS = DOT + w('M31 39.200l-2-2.200M30.300 41.200l-2.800-.8M49 39.200l2-2.200M49.700 41.200l2.800-.8', K, 1.700);
  const rope = (d, c, z = 5) => w(d, K, z + 5) + w(d, c, z); // mecha grossa com contorno
  const puff = (x, y, a, b, m, c) => { // nuvem de cachos: m gomos em volta de uma elipse
    const at = (i) => { const r = (i * 360 / m - 90) * Math.PI / 180; return [x + a * Math.cos(r), y + b * Math.sin(r)]; };
    let d = `M${at(0).map((v) => v.toFixed(1)).join(' ')}`;
    for (let i = 1; i <= m; i++) { const [u, v] = at(i), [g, j] = at(i - 1), r = (Math.hypot(u - g, v - j) * 0.56).toFixed(1); d += `A${r} ${r} 0 0 1 ${u.toFixed(1)} ${v.toFixed(1)}`; }
    return p(d + 'z', c);
  };
  // risca do cabelo sobre a testa, sem linha por cima do volume de trás
  const edge = (d, c) => n(p(`${d}C64 15 52 14 40 14S16 15 20 41z`, c)) + p(d);
  const ROUND = 'M20 41Q23 27 40 27T60 41', CURLY = 'M19 42q0-7 6-8 0-6 7-6 3-5 8-2 5-3 8 2 7 0 7 6 6 1 6 8';
  const fringe = (c) => p('M19 42C15 20 26 11 40 11s25 9 21 31q-3-4-4-8-17-5-34 0-1 4-4 8z', c) + p('M33 23l-1 7M41 22v8M49 23l1 7');
  const part = (c) => p('M19 47C14 20 26 11 40 11s26 9 21 36c-5-5-7-12-8-18-6-1-10-5-13-10-3 5-7 9-13 10-1 6-3 13-8 18z', c);
  const swept = (c) => p('M19 44C15 20 26 11 40 11s25 9 21 33c-4-4-6-9-7-14-10 0-18-3-23-9-2 9-6 17-12 23z', c);
  const buzz = (c) => p('M21 37C19 22 28 16.500 40 16.500S61 22 59 37c-2-6-4-9-7-10H28c-3 1-5 4-7 10z', c);
  const straight = (c, y = 72) => p(`M16 40C16 20 26 10 40 10s24 10 24 30l3 ${y - 40}q-27 8-54 0z`, c);
  const wavy = (c) => p('M40 11C25 11 17 20 17 33q-8 6-3 13-7 7-2 14-5 7 1 13h54q6-6 1-13 5-7-2-14 5-7-2-13C63 20 55 11 40 11z', c);
  const stubble = (c) => p('M21 43c0 13 7 21 19 21s19-8 19-21c-3 4-6 5-10 4-6-2-12-2-18 0-4 1-7 0-10-4z', c) + SMILE_HI;
  const plait = (x, y, m, c, dx = 0) => Array.from({ length: m }, (_, i) => l(x + dx * i, y + 7 * i, 5.500, 5, c)).join('');
  const bow = (x, y, c) => p(`M${x} ${y}l-10-7v14zM${x} ${y}l10-7v14z`, c) + o(x, y, 3, c);
  const rings = (c = GOLD) => o(20, 51, 3, c) + o(60, 51, 3, c);
  const freckles = n([[26, 47], [30, 48.500], [27.500, 50.500], [54, 47], [50, 48.500], [52.500, 50.500]].map(([x, y]) => o(x, y, 1.100, '#b8622f')).join(''));
  const square = two((x) => q(x - 6.500, 35.500, 13, 11, 3, 'none')) + p('M39.500 40h1M26 39l-5-1M54 39l5-1');
  const frames = (c) => two((x) => `<rect x="${x - 6.5}" y="35" width="13" height="11.500" rx="4" fill="none" stroke="${c}" stroke-width="2.200"/>`) + w('M39.500 39h1M26 38l-5-1M54 38l5-1', c, 2.200); // aro claro, para rosto escuro
  // roupas
  const neckline = (c) => rope('M31 65q9 8 18 0', c, 3);
  const stripes = (c) => w('M2 73q38 7 76 0M0 83q40 7 80 0', c, 5);
  const shirt = (c) => p('M40 69v20') + p('M40 69L31 60l-7 6 9 11zM40 69l9-9 7 6-9 11z', c);
  const plaid = (c) => w('M16 68v22M28 66v24M52 66v24M64 68v22M0 76h80M0 85h80', c, 3);
  const hoodie = (c) => p('M26 64q14 16 28 0l8 5q-22 20-44 0z', c) + w('M34 76v8M46 76v8', '#fff', 2.500);
  const open = (c, trim) => p('M28 61l7 28h10l7-28q-12 8-24 0z', c) + w('M28 65l6 24M52 65l-6 24', K, 7) + w('M28 65l6 24M52 65l-6 24', trim, 3); // casaco aberto
  const coat = (c) => p('M29 62l11 25 11-25q-11 9-22 0z', c) + p('M29 60l-8 8 6 4-2 4 15 13zM51 60l8 8-6 4 2 4-15 13z', '#fff') + p('M58 78h9');
  const apron = (c) => p('M28 73L23 62M52 73l5-11') + p('M27 72h26l3 18H24z', c) + p('M34 80h12');
  const jersey = (a, c) => n(q(15, 65, 8, 25, 0, a) + q(30, 64, 7, 26, 0, a) + q(43, 64, 7, 26, 0, a) + q(57, 65, 8, 25, 0, a)) + neckline(c);
  const dots = (c, r = 2.200) => n([[17, 74], [26, 82], [33, 75], [46, 77], [54, 84], [62, 74], [40, 84], [13, 84], [68, 84]].map(([x, y]) => o(x, y, r, c)).join(''));
  const flowers = (a, c) => n([[17, 77], [30, 82], [51, 80], [64, 78]].map(([x, y]) => [0, 72, 144, 216, 288].map((g) => o(+(x + 3 * Math.cos(g / 57.3)).toFixed(1), +(y + 3 * Math.sin(g / 57.3)).toFixed(1), 2.100, a)).join('') + o(x, y, 1.700, c)).join(''));
  const round2 = (c) => p('M40 68q-3 9-12 6-5-4-3-12 7 6 15 6zM40 68q3 9 12 6 5-4 3-12-7 6-15 6z', c); // gola redonda
  const knit = (c) => w('M4 80l8-6 8 6 8-6 8 6 8-6 8 6 8-6 8 6 8-6', c, 3);
  const roll = (c) => q(28, 59, 24, 9, 4, c); // gola alta

  const G = 'Pessoas', H = 'Heróis', V = 'Vilões', C = 'Cinema', D = 'Desenhos e jogos', F = 'Lendas e festa';
  const hair = (g, i, c, more = {}) => { const [k, f] = cut(g, i, c); return { ...more, k: (more.k || '') + k, f: f + (more.f || '') }; };

  const all = {
    /* gente comum */
    franjinha: ['Loira de franja', G, { s: T[1], b: '#fff', k: straight(BLOND), t: stripes('#e8483f') + neckline('#e8483f'), f: fringe(BLOND), e: CILIOS }],
    blackpower: ['Black power', G, { s: T[6], b: '#f08a2c', k: puff(40, 28, 28, 25, 15, BLACK), t: neckline('#fff') + n(o(40, 80, 5, '#fff')), f: edge(ROUND, BLACK), x: rings(), e: CILIOS }],
    ruivobarba: ['Ruivo de barba', G, hair('m', 1, RED, { s: T[0], b: '#3f8f5f', t: plaid('#1f5c3c') + shirt('#3f8f5f'), x: beard(RED), m: '' })],
    vovodecoque: ['Vovó de coque', G, { s: T[3], b: '#b98ad0', k: o(40, 8, 10, GREY), t: open('#fff', '#8a5aa8'), f: swept(GREY), x: specs('none') + rings('#fff'), e: DOT }],
    cacheada: ['Cacheada de óculos', G, { s: T[4], b: '#ffd75e', k: puff(40, 38, 27, 30, 13, BROWN), t: overalls('#3f6fb5'), f: edge(CURLY, BROWN), x: specs('none') }],
    carecabarba: ['Careca de barba', G, { s: T[5], b: '#7fb8e6', t: shirt('#a9d2f2'), f: p('M29 28q2-4 7-5'), x: beard(FIO), m: '' }],
    trancascompridas: ['Tranças compridas', G, { s: T[7], b: '#ffc83d', k: rope('M22 26Q10 44 11 74M58 26Q70 44 69 74', FIO), t: neckline('#fff') + dots('#fff'), f: part(BLACK) + w('M31 17q-5 5-7 13M49 17q5 5 7 13', '#7d6c74', 1.800), x: [15, 25, 55, 65].map((x, i) => plait(x, i % 3 ? 58 : 48, i % 3 ? 3 : 4, FIO) + o(x, i % 3 ? 79 : 76, 3.500, '#ff7aa8')).join(''), e: CILIOS }],
    lisocomprido: ['Liso até a cintura', G, { s: T[3], b: '#2fa39a', k: straight(BLACK, 82), t: neckline('#f4e3b8') + knit('#f4e3b8'), f: part(BLACK), e: CILIOS }],
    meninodebone: ['Menino de boné', G, { s: T[2], b: '#fff', t: jersey('#2d62c4', '#ffc83d'), f: p('M20 40l-1-12h42l-1 12-5-7H25z', HONEY) + cap('#e8483f') + o(40, 9, 2.500, '#e8483f'), m: GRIN }],
    dreads: ['Dreads no ombro', G, { s: T[6], b: '#4fae7a', k: rope('M24 22Q13 38 14 62M56 22Q67 38 66 62M29 20Q20 44 22 66M51 20Q60 44 58 66', '#4a2d1f', 6), t: neckline('#ffc83d') + w('M0 80h80', '#ffc83d', 5), f: rope('M40 16Q26 16 21 34M40 16Q54 16 59 34M40 16Q32 18 29 29M40 16Q48 18 51 29', '#4a2d1f', 6), m: GRIN }],
    ruivasardas: ['Ruiva de sardas', G, { s: T[0], b: '#3fa06a', k: wavy(RED), t: round2('#fff'), f: swept(RED), x: freckles, e: CILIOS }],
    vovobigode: ['Vovô de bigode', G, { s: T[1], b: '#fff', t: w('M23 67v23M57 67v23', K, 9) + w('M23 67v23M57 67v23', '#c4483f', 4) + shirt('#fff'), k: puff(40, 38, 21, 12, 12, WHITE), f: p('M29 28q2-4 7-5'), x: specs('none') + stache(WHITE), m: '' }],
    cabelorosa: ['Chanel rosa', G, { s: T[2], b: '#4a4f63', k: straight('#ff7aa8', 56), t: hoodie('#363a4c'), f: fringe('#ff7aa8'), e: CILIOS }],
    lencolilas: ['Lenço lilás', G, { s: T[3], b: '#5b6fb8', f: hood('#c3a0e0') + p('M23 32Q26 20 40 20t17 12q-17-9-34 0z', '#8f6bb5'), x: p('M18 55q22 18 44 0 9 8 8 17-30 14-60 0-1-9 8-17z', '#c3a0e0') + p('M24 67q14 8 30 3'), e: CILIOS }],
    fonedeouvido: ['Fone de ouvido', G, hair('m', 0, BLACK, { s: T[4], b: '#e8604f', t: hoodie('#c2453a'), f: rope('M18 40Q15 9 40 9t22 31', '#fff', 4) + q(12, 34, 10, 17, 5, '#2d9cdb') + q(58, 34, 10, 17, 5, '#2d9cdb') })],
    raspadinho: ['Raspadinho', G, { s: T[7], b: '#fff', t: n(p('M0 65h22l-4 25H0zM80 65H58l4 25h18z', '#e8483f')) + p('M21 66l-3 22M59 66l3 22') + neckline('#e8483f'), f: buzz(BLACK), m: GRIN }],
    rabodecavalo: ['Rabo de cavalo', G, { s: T[2], b: '#ffd23f', k: p('M54 14Q78 8 76 34q0 16-8 26-2-14-8-22z', BROWN) + o(58, 17, 5, '#2f9e57'), t: neckline('#2f9e57') + w('M0 79h80', '#2f9e57', 6), f: swept(BROWN), e: CILIOS }],
    chapeudepalha: ['Chapéu de palha', G, { s: T[5], b: '#d8483f', t: plaid('#8f2822') + shirt('#d8483f'), f: p('M21 38l-1-12h40l-1 12-5-8H26z', BLACK) + brim('#efcf7a', '#8a4b22'), x: stache(FIO), m: '' }],
    doispompons: ['Dois pompons', G, { s: T[7], b: '#fff', k: puff(17, 17, 12, 12, 9, BLACK) + puff(63, 17, 12, 12, 9, BLACK), t: stripes('#ffb3cb') + overalls('#e8609a'), f: edge(ROUND, BLACK) + p('M20 34Q22 15 40 15t20 19') + p('M40 16v11'), x: o(25, 23, 3.500, GOLD) + o(55, 23, 3.500, GOLD), m: GRIN }],
    topeteloiro: ['Topete loiro', G, { s: T[0], b: '#4f7fb8', t: open('#fff', '#7fa9d6'), f: p('M20 38C17 24 18 17 25 15 28 3 50 0 60 9c-2 1-3 2-3 3 6 5 5 16 3 26-2-5-4-9-6-11-9 2-20 1-28-1-3 3-5 7-6 12z', BLOND) + p('M31 15q10-5 20-3') }],
    coquecrespo: ['Coque e jaleco', G, { s: T[6], b: '#fff', k: puff(40, 6, 13, 11, 10, BLACK), t: coat('#5cc4b8'), f: edge(ROUND, BLACK) + p('M20 41C16 15 28 14 40 14S64 15 60 41') + rope('M30 16q10 4 20 0', '#5cc4b8', 3), e: CILIOS, x: rings('#fff') }],
    deavental: ['Cachos e avental', G, { s: T[1], b: '#fff', k: puff(40, 28, 22, 17, 12, BROWN), t: apron('#e8604f') + neckline('#8fd0f0'), f: edge(CURLY, BROWN), m: GRIN }],
    oculosescuros: ['Óculos escuros', G, { s: T[4], b: '#23a6b8', t: flowers('#fff', GOLD) + shirt('#23a6b8'), f: p('M20 38C15 18 26 10 40 10s25 8 20 28c-2-6-4-10-7-13H27c-3 3-5 7-7 13z', BLACK) + w('M31 20l2-6M40 20v-6M49 20l-2-6', '#6a5b62', 2), e: shades }],
    chanelpreto: ['Chanel preto', G, { s: T[1], b: '#e8483f', k: straight(BLACK, 58), t: '', f: fringe(BLACK) + w('M29 17q10-4 20-1', '#6a5b62', 2), x: roll('#e8483f'), e: CILIOS }],
    vovobarbabranca: ['Vovô de barba branca', G, { s: T[7], b: '#e2cfa5', k: puff(40, 30, 21, 18, 14, WHITE), t: p('M27 61l13 21 13-21q-13 9-26 0z', '#fff') + w('M27 61l13 21 13-21', '#8a4b22', 4), f: edge(ROUND, WHITE), x: beard(WHITE), m: '' }],
    aparelhoauditivo: ['Aparelho auditivo', G, hair('m', 2, HONEY, { s: T[2], b: '#8f6bd0', t: neckline('#fff') + n(star(40, 79, 8, GOLD)), x: l(20, 43, 4, 6, T[2]) + l(60, 43, 4, 6, T[2]) + rope('M58 34q8 0 8 8 0 5-3 8', '#2d9cdb', 2.500), m: GRIN })],
    turbante: ['Turbante amarelo', G, { s: T[6], b: '#c4483f', k: '', t: neckline('#ffc83d') + dots('#ffc83d'), f: p('M19 35Q12 14 26 8 40-6 54 8q14 6 7 27-21-14-42 0z', '#ffc83d') + p('M22 25Q34 10 54 9M26 28q14-12 33-10') + bow(40, 5, '#f08a2c'), x: rings('#fff'), e: CILIOS }],
    cachosazuis: ['Cachos azuis', G, { s: T[5], b: '#fff', k: puff(40, 32, 25, 23, 12, '#3f8fe0'), t: stripes('#26323a') + neckline('#26323a'), f: edge(CURLY, '#3f8fe0'), e: CILIOS, m: GRIN }],
    castanhaondulada: ['Castanha ondulada', G, { s: T[3], b: '#ff9dba', k: wavy(HONEY), t: round2('#fff') + dots('#fff'), f: part(HONEY), e: CILIOS }],
    coqueebarba: ['Coque com barba', G, { s: T[4], b: '#6f8f4f', k: o(40, 7, 8, BROWN), t: neckline('#e2cfa5'), f: p('M20 38C18 20 27 13 40 13s22 7 20 25c-3-7-8-13-20-13s-17 6-20 13z', BROWN) + p('M33 15l-3 8M47 15l3 8'), x: stubble(BROWN), m: '' }],
    vovocurtinha: ['Vovó de cachinhos', G, { s: T[0], b: '#5cb8c8', k: puff(40, 30, 23, 20, 13, WHITE), t: flowers('#fff', '#ff7aa8'), f: edge(CURLY, WHITE), x: [24, 29, 34.5, 40, 45.5, 51, 56].map((x, i) => o(x, 63 + [0, 3, 5, 5.5, 5, 3, 0][i], 2.300, '#fff')).join('') + square }],
    tigelinha: ['Menino de franja', G, { s: T[3], b: '#ffb52e', t: stripes('#d8483f') + neckline('#d8483f'), f: p('M18 43C13 18 25 10 40 10s27 8 22 33l-4-1-1-9H23l-1 9z', BLACK) + w('M29 18q8-4 15-2', '#6a5b62', 2), x: '', m: GRIN }],
    duastrancas: ['Duas tranças', G, { s: T[2], b: '#5b8fd6', t: round2('#fff') + dots('#cfe2fa'), f: part(HONEY), x: plait(17, 49, 4, HONEY, -0.5) + plait(63, 49, 4, HONEY, 0.5) + bow(15, 76, '#e8483f') + bow(65, 76, '#e8483f'), e: CILIOS }],
    crespoquadrado: ['Crespo quadradinho', G, { s: T[5], b: '#26323a', t: neckline('#ffc83d') + n(p('M43 70l-10 9h6l-3 8 11-10h-6z', '#ffc83d')), f: p('M20 37L18 8q22-6 44 0l-2 29c-2-6-4-9-7-11H27c-3 2-5 5-7 11z', BLACK) }],
    cavanhaque: ['De cavanhaque', G, hair('m', 1, BLACK, { s: T[1], b: '#3a4a6b', t: suit('#c4483f', '#fff'), x: p('M33 55q7 3 14 0 0 10-7 10t-7-10z', FIO) })],
    degorro: ['De gorro e cachecol', G, { s: T[1], b: '#6b7f94', k: straight(HONEY, 58), t: '', f: p('M20 42l-1-14h42l-1 14-5-10H25z', HONEY) + p('M19 28C17 8 28 3 40 3s23 5 21 25z', '#2fa39a') + q(16, 22, 48, 9, 4, '#7fd0c8') + o(40, 2, 6, '#fff'), x: scarf('#ffc83d', '#e8604f') }],
    faixanocabelo: ['Faixa no cabelo', G, { s: T[6], b: '#8fd0a8', k: puff(40, 14, 26, 17, 13, '#4a2d1f'), t: round2('#fff'), f: edge(ROUND, '#4a2d1f') + rope('M20 34Q23 21 40 21t20 13', '#e8609a', 6), e: CILIOS, x: rings() }],
    moicano: ['Moicano verde', G, { s: T[1], b: '#3a3f4a', t: open('#fff', '#8f9fa8'), f: buzz('#8a6a4f') + p('M28 29L21 13l8 2-3-14 9 7 5-13 5 13 9-7-3 14 8-2-7 16q-12-5-24 0z', '#4fc46a'), x: o(60, 50, 2.500, GOLD) }],
    grisalho: ['Grisalho de óculos', G, hair('m', 1, GREY, { s: T[4], b: '#e9eef2', t: shirt('#fff') + p('M37 72h6l2 13-5 5-5-5z', '#2d62c4'), x: stubble(GREY) + square, m: '' })],
    cachinhos: ['Cachinhos no alto', G, { s: T[6], b: '#5cb8e8', t: neckline('#fff') + n(star(40, 79, 8, '#fff')), f: buzz('#4a3a38') + puff(40, 16, 18, 9, 10, BLACK), m: GRIN }],
    lacovermelho: ['Laço vermelho', G, { s: T[4], b: '#fff', k: straight(BROWN, 66), t: dots('#e8483f') + round2('#e8483f'), f: fringe(BROWN) + bow(53, 13, '#e8483f'), e: CILIOS }],
    nago: ['Trança nagô', G, { s: T[5], b: '#8f5fc0', k: plait(18, 46, 5, FIO, -0.8) + plait(62, 46, 5, FIO, 0.8), t: hoodie('#6f449c'), f: edge(ROUND, BLACK) + p('M20 41C16 15 28 14 40 14S64 15 60 41') + w('M40 17v9M32 18q-3 4-3 10M48 18q3 4 3 10M26 22q-3 5-3 11M54 22q3 5 3 11', '#a08c94', 1.800), x: rings(), e: CILIOS }],
    pontasroxas: ['Pontas roxas', G, { s: T[2], b: '#26323a', k: straight(BLACK, 78) + p('M14.500 58q25 8 51 0l1.500 20q-27 8-54 0z', '#a45fd8'), t: neckline('#fff') + n(p('M40 87q-10-6-8-11 4-4 8 1 4-5 8-1 2 5-8 11z', '#ff7aa8')), f: swept(BLACK), e: CILIOS }],
    cabeludo: ['Cabeludo', G, { s: T[0], b: '#8a5a3c', k: wavy(BROWN), t: open('#ffd75e', '#c98f5f'), f: part(BROWN), x: stubble(BROWN), m: '' }],
    cachosgrisalhos: ['Vovó cacheada', G, { s: T[7], b: '#2d8f8a', k: puff(40, 32, 26, 25, 13, GREY), t: '', f: edge(CURLY, GREY), x: roll('#2d8f8a') + frames('#ffd75e') + rings() }],
    chapeuzinho: ['Chapéu de pano', G, { s: T[3], b: '#fff', k: p('M20 30l-6 30q26 8 52 0l-6-30z', BROWN), t: apron('#4f9a5a') + neckline('#ff9d5c'), f: p('M20 42l-1-14h42l-1 14-5-9H25z', BROWN) + p('M23 24l4-17q13-4 26 0l4 17z', '#ff9d5c') + p('M23 21q17-5 34 0l8 12q-25-8-50 0z', '#ff9d5c'), x: freckles }],
    bigodao: ['Bigodão', G, hair('m', 0, BLACK, { s: T[3], b: '#fff', t: n(p('M40 64h16l26 4v22H40z', '#2f9e57')) + p('M40 68v20') + neckline('#26323a'), x: stache(FIO), m: '' })],
    loirodeoculos: ['Loiro de óculos', G, hair('m', 2, BLOND, { s: T[1], b: '#d8604a', t: knit('#fff') + neckline('#fff'), x: square })],

    /* heróis */
    morcego: ['Homem-Morcego', H, { b: '#6b7580', k: cape('#26323a'), t: l(40, 77, 13, 7, '#ffc83d') + n(p('M30 76q5-3 7 0l3-3 3 3q2-3 7 0-3 6-10 5-7 1-10-5z', K)), f: ears('#26323a') + cowl('#26323a'), e: LENS, m: FLAT }],
    aranha: ['Garoto-Aranha', H, { b: '#d3222a', t: p('M6 87c0-10 5-17 13-21l5 21zM74 87c0-10-5-17-13-21l-5 21z', '#2d62c4') + p('M40 72v10M35 73l10 8M45 73l-10 8'), f: full('#d3222a') + w('M40 17v44M40 42L22 30M40 42l18-12M40 42L23 53M40 42l17 11M30 24q10 7 20 0M25 35q3 10 0 16M55 35q-3 10 0 16', K, 1.500), e: p('M23 34q12 1 14 12-14 2-14-12zM57 34q-12 1-14 12 14 2 14-12z', '#fff'), m: '' }],
    aco: ['Homem de Aço Inox', H, hair('m', 1, '#1d2430', { b: '#2d62c4', k: cape('#d3222a'), t: p('M29 70h22l3 5-14 13-14-13z', '#ffc83d') + p('M34 75h12l-6 7z', '#d3222a'), f: p('M38 25q8 2 3 9') })],
    maravilha: ['Mulher Maravilhosa', H, hair('f', 0, '#1d2430', { b: '#d3222a', t: p('M18 72q11-6 22 3 11-9 22-3l-3 7q-10-2-19 4-9-6-19-4z', '#ffc83d'), f: p('M21 31q19-7 38 0l-1 5q-10-3-18 3-8-6-18-3z', '#ffc83d') + star(40, 31, 4, '#d3222a'), e: LASH })],
    lata: ['Bilionário de Lata', H, { b: '#c4242b', t: o(40, 77, 8, '#c9f3ff') + p('M22 68l8 6M58 68l-8 6'), f: full('#c4242b') + p('M27 29h26l3 14-6 15H30l-6-15z', '#ffc83d'), e: p('M27 40h9v4h-9zM44 40h9v4h-9z', '#c9f3ff'), m: p('M34 52h12') }],
    trovao: ['Rei do Trovão', H, hair('f', 0, '#e9b23f', { b: '#46525c', k: cape('#d3222a'), t: o(28, 76, 5, '#c7d0d6') + o(52, 76, 5, '#c7d0d6'), f: helm('#c7d0d6') + p('M20 26Q6 20 8 4q12 4 16 14zM60 26Q74 20 72 4 60 8 56 18z', '#fff'), x: goatee('#e9b23f') + SMILE_HI, m: '' })],
    verdao: ['Grandão Verde', H, hair('m', 0, '#1d2f1c', { b: '#5fa845', s: '#6fbf4f', t: p('M40 66v21M24 78q8 5 16 0 8 5 16 0'), e: ANGRY, m: GRIN + p('M36 50v7M44 50v7') })],
    escudo: ['Capitão Escudo', H, { b: '#2d62c4', t: star(40, 76, 9, '#fff') + w('M22 87v-7M31 87v-4M49 87v-4M58 87v-7', '#d3222a', 5), f: cowl('#2d62c4') + star(40, 25, 6, '#fff') + p('M20 38l-6-6 5-3zM60 38l6-6-5-3z', '#fff'), e: DOT }],
    raio: ['Raio Vermelho', H, { b: '#d3222a', t: badge('#fff', 9) + p('M43 68l-9 11h6l-3 9 9-12h-6z', '#ffc83d'), f: cowl('#d3222a') + p('M21 38L8 28l8 0-6-9 13 11zM59 38l13-10-8 0 6-9-13 11z', '#ffc83d'), e: LENS }],
    pantera: ['Rei Pantera', H, { b: '#2b2d3a', t: p('M22 68q18 12 36 0l-3 8-5-3-3 6-4-5-3 7-3-7-4 5-3-6-5 3z', '#c7d0d6'), f: p('M22 24l-2-13 11 6zM58 24l2-13-11 6z', '#2b2d3a') + full('#2b2d3a') + w('M40 24v12M31 27l4 8M49 27l-4 8M34 54q6 4 12 0', '#c7d0d6', 2), e: LENS, m: '' }],
    garras: ['Baixinho das Garras', H, { b: '#ffc83d', t: p('M8 82l12-12 5 17zM72 82L60 70l-5 17z', '#2d62c4') + w('M34 74l-5 9M40 74v10M46 74l5 9', K, 2.500), f: p('M20 45C18 26 24 18 40 20c16-2 22 6 20 25-6-4-13-3-20 3-7-6-14-7-20-3z', '#ffc83d') + p('M23 32L10 4q14 6 21 20zM57 32L70 4q-14 6-21 20z', '#26323a'), e: LENS, m: FLAT, x: p('M20 45l3 13 6-3-3-11zM60 45l-3 13-6-3 3-11z', '#3a2418') }],
    tagarela: ['Mercenário Tagarela', H, { b: '#c4242b', t: belt('#26323a'), f: full('#c4242b') + l(31, 40, 8, 12, '#26323a') + l(49, 40, 8, 12, '#26323a') + p('M40 17v44'), e: p('M27 40q5-4 8 2-6 2-8-2zM53 40q-5-4-8 2 6 2 8-2z', '#fff'), m: '' }],
    limao: ['Lanterna Limão', H, { h: 1, b: '#2f9e57', t: badge('#fff', 9) + o(40, 77, 4, '#2f9e57') + p('M34 70h12M34 84h12'), f: domino('#2f9e57'), e: LENS }],
    gata: ['Gata de Rua', H, { b: '#2b2d3a', t: o(40, 72, 4, '#ffc83d'), f: ears('#2b2d3a') + cowl('#2b2d3a') + o(33, 25, 6, '#8fd0f0') + o(47, 25, 6, '#8fd0f0'), e: LENS, m: p('M34 51q3 3 6 0 3 3 6 0') }],
    formiga: ['Homem-Formigueiro', H, { b: '#d3222a', t: p('M22 66l12 21M58 66L46 87', '#26323a') + badge('#c7d0d6', 5), f: p('M28 18Q22 4 12 4M52 18Q58 4 68 4') + full('#c7d0d6') + p('M24 34q16-10 32 0v10q-8 4-16 0-8 4-16 0z', '#d3222a') + p('M32 53h16M34 57h12'), e: LENS, m: '' }],
    esquisito: ['Doutor Esquisito', H, hair('m', 1, '#2b1a12', { b: '#2d4f8f', k: cape('#d3222a') + collar('#d3222a'), t: o(40, 74, 6, '#ffc83d') + o(40, 74, 2, '#4fbf86'), f: n(p('M21 33l5-6 0 9-4 4zM59 33l-5-6 0 9 4 4z', '#e8e8e8')), x: goatee('#2b1a12') + SMILE_HI, m: '' })],
    mares: ['Rei dos Mares', H, hair('f', 0, '#c98a2e', { b: '#f08a2c', t: p('M14 74q6 6 12 0 6 6 14 0 8 6 14 0 6 6 12 0M20 82q5 5 10 0 5 5 10 0 5 5 10 0 5 5 10 0'), x: beard('#c98a2e'), m: '' })],
    tartaruga: ['Tartaruga de Bueiro', H, { b: '#c79a4a', s: '#5fa845', t: p('M40 64v23M20 76h40') + belt('#7a4a2b'), k: p('M58 38l18-6-3 9 5 6-20-3z', '#f08a2c'), f: p('M20 34h40v12H20z', '#f08a2c'), e: big('#fff', 5), m: GRIN }],
    elastica: ['Família Elástica', H, { h: 1, b: '#d3222a', t: o(40, 77, 9, '#ffc83d') + n(p('M36 71h3v12h-3z', '#d3222a')), f: domino('#26323a'), e: LENS }],

    /* vilões */
    palhaco: ['Palhaço do Crime', V, hair('m', 1, '#4fae3f', { b: '#6d3f8f', s: '#fbfbf5', t: suit('#4fae3f', '#f08a2c'), f: n(l(33, 41, 6, 6, '#4b5a63') + l(47, 41, 6, 6, '#4b5a63')), e: n(two((x) => o(x, 41, 2.6, '#fff'))), m: p('M25 45q15 14 30 0-3 14-15 14T25 45z', '#d3222a') + w('M30 51q10 5 20 0', '#fff', 2) })],
    respirador: ['Lorde Respirador', V, { b: '#26323a', k: cape('#171f24') + p('M18 34Q14 8 40 8t22 26l8 30H10z', '#26323a'), t: q(30, 72, 20, 11, 2, '#6b7580') + n(o(35, 77, 2, '#d3222a') + o(41, 77, 2, '#4fbf86') + o(46, 77, 2, '#8fd0f0')), f: p('M21 32q19-8 38 0l3 16-12 16H30L18 48z', '#3b4a54') + p('M40 44l10 14H30zM36 54h8'), e: p('M25 37l12 3-2 7-9-2zM55 37l-12 3 2 7 9-2z', '#171f24'), m: '' }],
    estalo: ['Titã do Estalo', V, { b: '#d9a02c', s: '#a274c9', t: p('M14 74q26-10 52 0M40 70v17'), f: p('M19 36Q18 10 40 10t21 26l-6-6q-15-6-30 0z', '#d9a02c'), e: ANGRY, m: FLAT, x: w('M33 56v5M37.500 57v5M42.500 57v5M47 56v5', K, 2) }],
    caotica: ['Palhacinha Caótica', V, { b: '#d3222a', s: '#fbeee6', k: tails('#ff7aa8', '#5cb8e8') + p('M20 40Q18 14 40 14v14z', '#ff7aa8') + p('M60 40Q62 14 40 14v14z', '#5cb8e8'), t: p('M40 62c21 0 34 8 34 25H40z', '#2d62c4'), f: p('M20 38Q18 15 40 15v8q-15 2-20 15z', '#f7e3a1') + p('M60 38Q62 15 40 15v8q15 2 20 15z', '#f7e3a1') + n(l(33, 41, 6, 5, '#8fd0f0') + l(47, 41, 6, 5, '#ff9dba')), e: LASH, m: p('M31 48q9 9 18-1') }],
    chifruda: ['Fada Chifruda', V, { b: '#4a2f63', s: '#d9e8c4', k: collar('#6d3f8f') + p('M26 20Q4 18 8-6q8 14 24 14zM54 20Q76 18 72-6 64 8 48 8z', '#26323a'), f: p('M20 44C16 18 28 12 40 12s24 6 20 32l-5-10q-6-8-15-2-9-6-15 2z', '#26323a'), t: o(40, 72, 4, '#4fbf86'), e: ANGRY, m: p('M34 50q6 5 12 0-6-2-12 0z', '#d3222a') }],
    fundo: ['Dona do Fundo do Mar', V, { b: '#26323a', s: '#b99ad6', f: p('M20 38Q8 22 20 16 20 2 34 7 44-4 54 7q14 0 8 14 6 8-2 17-3-9-9-12-11-4-22 0-6 3-9 12z', '#f4f4f4'), t: o(40, 72, 5, '#ffc83d'), e: n(l(33, 38, 6, 4, '#8fd0f0') + l(47, 38, 6, 4, '#8fd0f0')) + LASH, m: p('M33 49q7 8 14 0-7-3-14 0z', '#d3222a') }],
    semnariz: ['Bruxo Sem Nariz', V, { b: '#26323a', k: collar('#26323a'), s: '#dfe6df', e: glow('#d3222a') + p('M27 35l9 3M53 35l-9 3'), m: FLAT + w('M38 46v2M42 46v2', K, 2) }],
    grito: ['Mascarado do Grito', V, { b: '#26323a', k: p('M12 66C6 24 20 6 40 6s34 18 28 60z', '#26323a'), f: p('M24 34q0-18 16-18t16 18q0 26-16 32-16-6-16-32z', '#fff'), e: p('M27 34q8-2 9 10-9 2-9-10zM53 34q-8-2-9 10 9 2 9-10z', K), m: l(40, 55, 4, 7, K) }],
    encapetado: ['Boneco Encapetado', V, { b: '#e8734a', s: '#f8d3b4', t: overalls('#3f6fb5'), k: '', f: spiky('#d9531e'), e: ANGRY + w('M29 45l6 6M31 50l4-3M50 32l-3 7M46 34l4 2', K, 1.600), m: GRIN }],
    hoquei: ['Goleiro da Sexta-Feira', V, { b: '#5a6b52', t: p('M40 64v23'), f: full('#f3efe2') + n(p('M40 21l5 8H35zM22 46l7 3-5 5zM58 46l-7 3 5 5z', '#d3222a') + [[34, 53], [40, 55], [46, 53], [37, 49], [43, 49], [31, 30], [49, 30]].map(([x, y]) => o(x, y, 1.500, K)).join('')), e: two((x) => l(x, 41, 5, 4, K)), m: '' }],
    bueiro: ['Palhaço do Bueiro', V, { b: '#e6e2da', s: '#fbfbf5', k: o(18, 24, 11, '#e2551e') + o(62, 24, 11, '#e2551e') + o(40, 12, 8, '#e2551e'), t: o(40, 70, 4, '#d3222a') + o(40, 81, 4, '#d3222a') + p('M20 63q5 8 10 2 5 7 10 2 5 5 10-2 5 6 10-2'), e: w('M31 28q-3 13 0 26M49 28q3 13 0 26', '#d3222a', 2.500) + glow('#e0a500'), m: p('M29 50q11 9 22 0'), x: o(40, 45, 3.500, '#d3222a') }],
    robotnico: ['Doutor do Bigodão', V, { b: '#d3222a', t: p('M40 64v23') + n(o(33, 76, 2, '#ffc83d') + o(47, 76, 2, '#ffc83d')), f: p('M25 26h30l-2 8H27z', '#8fd0f0'), e: DOT, m: '', x: p('M40 48Q26 40 12 54q14 10 28 0 14 10 28 0-14-14-28-6z', '#b8651f') + o(40, 47, 4, '#ff9dba') }],

    /* cinema */
    cicatriz: ['Bruxinho da Cicatriz', C, hair('m', 1, '#1d2430', { b: '#26323a', t: scarf('#a8202a', '#ffc83d'), x: specs('none') + w('M44 28l-3 4h4l-3 5', '#d3222a', 2) })],
    sabetudo: ['Bruxinha Sabe-Tudo', C, hair('f', 2, '#8a4b22', { b: '#26323a', t: scarf('#a8202a', '#ffc83d'), m: SMILE + n(q(37.500, 50, 5, 3, 0, '#fff')) })],
    cinzento: ['Mago Cinzento', C, { b: '#8b969e', k: p('M17 34q-6 26 2 40h42q8-14 2-40z', '#d5dadd'), f: point('#8b969e', '#5f6b73'), x: long('#e9ecee'), m: '' }],
    rum: ['Pirata do Rum', C, { b: '#f3efe2', k: p('M18 32q-8 24-3 42l7-2 2-30zM62 32q8 24 3 42l-7-2-2-30z', '#3a2418'), t: p('M8 80q4-13 18-17l6 24H7zM72 80q-4-13-18-17l-6 24h25z', '#5a3a26'), f: p('M20 34Q18 13 40 13t20 21q-20-8-40 0z', '#d3222a') + o(20, 50, 3, '#ffc83d') + o(61, 54, 3, '#8fd0f0'), e: n(two((x) => o(x, 41, 5, '#4b3a33'))) + n(two((x) => o(x, 41, 2, '#fff'))), x: goatee('#3a2418') + SMILE_HI, m: '' }],
    chicote: ['Arqueólogo do Chicote', C, { b: '#c9a978', t: vee('#f3efe2') + w('M18 67l30 20', '#5a3a26', 5), f: p('M21 38q0-10 4-12h30q4 2 4 12l-4-7H25z', '#3a2418') + brim('#8a5a33', '#3a2418'), x: n([[30, 52], [34, 56], [40, 57], [46, 56], [50, 52]].map(([x, y]) => o(x, y, 1, K)).join('')) }],
    escolhido: ['Escolhido de Óculos', C, hair('m', 1, '#1d2430', { b: '#1f262b', k: collar('#1f262b'), t: vee('#3b4a54'), e: '', m: FLAT, x: shades })],
    mestre: ['Mestrinho Verde', C, { b: '#b99a6b', s: '#8dbb5e', k: p('M22 36L-6 26q6 20 28 20zM58 36l28-10q-6 20-28 20z', '#8dbb5e'), t: p('M28 63l12 24 12-24M22 65l10 22M58 65L48 87', '#e2cfa5'), f: p('M32 26h16M34 30h12M36 17l-2-5M44 17l2-5'), m: p('M33 52q7 3 14 0') }],
    coques: ['Princesa dos Coques', C, { b: '#fff', k: o(17, 40, 11, '#6b3b1f') + o(63, 40, 11, '#6b3b1f') + p('M13 40a4 4 0 1 1 4 4M67 40a4 4 0 1 0-4 4'), t: vee('#e8edf0'), f: CUTS.f[3][1].replace('/>', ' fill="#6b3b1f"/>'), e: LASH }],
    fantasmas: ['Caça-Assombração', C, { h: 1, b: '#c9b184', t: belt('#3b4a54') + badge('#fff', 6) + w('M36 73l8 8', '#d3222a', 3), f: p('M20 28h40v6H20z', '#3b4a54') + o(33, 28, 7, '#4fbf86') + o(47, 28, 7, '#4fbf86') }],
    escadaria: ['Boxeador da Escada', C, hair('m', 0, '#1d2430', { b: '#c7d0d6', t: p('M22 66q18 14 36 0'), f: p('M20 28q20-6 40 0v7q-20-6-40 0z', '#d3222a') + p('M60 30l12-2-4 6 5 5-13-3z', '#d3222a'), e: DOT + p('M26 36l10 1M54 36l-10 1') + n(l(48, 46, 5, 2, '#b06ac0')) })],
    pizza: ['Exterminador de Pizza', C, hair('m', 0, '#2b1a12', { b: '#26323a', k: collar('#26323a'), t: vee('#6b7580'), e: '', m: FLAT, x: p('M42 20q18 2 18 22 0 12-9 17l-5-14-6-2z', '#c7d0d6') + p('M24 36h15l-2 9H26z', K) + o(50, 40, 4, '#d3222a') })],
    maluco: ['Cientista do Tempo', C, { b: '#fff', t: suit('#d3222a', '#ffc83d'), f: p('M20 38Q4 36 8 24-2 12 14 10 16-4 30 5 40-6 50 5 64-4 66 10q16 2 6 14 4 12-12 14-1-10-6-14-14-4-28 0-5 4-6 14z', '#f4f4f4'), e: big('#fff', 6), m: p('M34 50q6 7 12 0z', '#fff') }],
    vinganca: ['Noiva da Katana', C, hair('f', 0, '#ecc95e', { b: '#ffc83d', k: w('M66 88L78 22', '#c7d0d6', 5) + w('M66 88l4-22', K, 6), t: w('M16 68l4 19M64 68l-4 19', K, 5) + p('M40 64v23'), e: LASH, m: FLAT })],
    azul: ['Gigante Azul', C, { b: '#3f86c4', s: '#5aa5dd', k: p('M22 34L4 24q2 16 18 18zM58 34l18-10q-2 16-18 18z', '#5aa5dd') + p('M20 30q-6 24-2 40h8V34zM60 30q6 24 2 40h-8V34z', '#1d2430'), f: CUTS.f[1][1].replace('/>', ' fill="#1d2430"/>') + w('M36 28q4 3 8 0M27 47l5 1M53 47l-5 1', '#2d62a0', 2), e: two((x) => l(x, 41, 5, 4, '#ffc83d')) + DOT }],
    recompensa: ['Caçador de Recompensas', C, { b: '#7a5a3f', k: cape('#4f4238'), t: q(27, 68, 26, 14, 4, '#c7d0d6'), f: p('M19 40Q18 13 40 13t21 27v16q-4 9-12 9H31q-8 0-12-9z', '#c7d0d6'), e: p('M24 36h32v7H45l-2 18h-6l-2-18H24z', '#1f262b'), m: '' }],
    dourado: ['Mordomo Dourado', C, { b: '#e2ab2e', t: o(40, 78, 7, '#f6d272') + p('M18 74h12M50 74h12'), f: l(40, 39, 18, 22, '#f0bd3f') + p('M24 28q16-8 32 0'), e: big('#fff7c7', 6), m: q(35, 51, 10, 4, 1, K) }],
    soldado: ['Soldado Sem Mira', C, { b: '#fff', t: p('M18 70q22 10 44 0M40 74v13'), f: p('M18 42Q16 12 40 12t22 30l-3 14q-8 9-19 9t-19-9z', '#fff') + p('M20 32q20-8 40 0'), e: p('M23 37l14 2-1 7-11-2zM57 37l-14 2 1 7 11-2z', '#1f262b'), m: p('M30 53q10-6 20 0l-3 6H33z', '#3b4a54') + p('M40 50v9') }],
    peludo: ['Copiloto Peludo', C, { b: '#8a5a33', s: '#9c6a3f', k: p('M16 34Q14 8 40 8t24 26q6 24 0 42H16q-6-18 0-42z', '#7a4a2b'), t: w('M20 66l32 21', '#26323a', 7) + n(q(29, 71, 5, 5, 1, '#c7d0d6') + q(38, 77, 5, 5, 1, '#c7d0d6')), f: p('M22 30l5 5 4-8 5 7 4-8 4 8 5-7 4 8 5-5Q60 14 40 14T22 30z', '#7a4a2b'), m: '', x: l(40, 47, 4, 3, K) + p('M32 54q8 5 16 0') }],
    macaco: ['Macacão do Prédio', C, { b: '#4a3a32', s: '#a98a72', k: o(20, 42, 7, '#a98a72') + o(60, 42, 7, '#a98a72'), f: p('M20 44Q14 12 40 12t20 32q-3-12-10-12-6 0-10 4-4-4-10-4-7 0-10 12z', '#4a3a32'), e: ANGRY, m: '', x: l(40, 51, 13, 9, '#c4a68e') + p('M33 54q7 4 14 0') + n(o(37, 47, 1.500, K) + o(43, 47, 1.500, K)) }],

    /* desenhos e jogos */
    encanador: ['Encanador do Bigode', D, { b: '#d3222a', t: overalls('#2d62c4'), k: p('M20 34q-4 14 2 20l4-10z', '#4a2a18') + p('M60 34q4 14-2 20l-4-10z', '#4a2a18'), f: cap('#d3222a') + o(40, 19, 6, '#fff'), m: '', x: l(40, 46, 5, 4, '#f3bd95') + p('M40 50c-4-2-10-1-13 3 4 4 10 4 13 1 3 3 9 3 13-1-3-4-9-5-13-3z', '#4a2a18') }],
    irmao: ['Irmão do Encanador', D, { b: '#3aa655', t: overalls('#2b3f8f'), k: p('M20 34q-4 14 2 20l4-10z', '#4a2a18') + p('M60 34q4 14-2 20l-4-10z', '#4a2a18'), f: cap('#3aa655') + o(40, 19, 6, '#fff'), m: '', x: l(40, 46, 5, 4, '#f3bd95') + stache("#4a2a18") }],
    princesa: ['Princesa do Cogumelo', D, hair('f', 0, '#f2cd55', { b: '#ff9dba', t: o(40, 70, 5, '#5cb8e8'), f: crown('#ffc83d') + o(40, 17, 3, '#d3222a'), e: LASH })],
    ogro: ['Ogro do Pântano', D, { b: '#e8dfc4', s: '#93bf3f', k: p('M23 28L8 20l-2 6 14 10zM57 28l15-8 2 6-14 10z', '#93bf3f') + l(8, 22, 3, 5, '#b7d970') + l(72, 22, 3, 5, '#b7d970'), t: p('M24 64l6 23h20l6-23-8 3H32z', '#7a4a2b'), e: DOT + p('M27 35q5-3 9 0M53 35q-5-3-9 0'), m: p('M31 51q9 7 18 0') }],
    gelo: ['Princesa do Gelo', D, hair('f', 3, '#f7eab5', { b: '#8fd6ee', k: cape('#cdeef8'), t: star(40, 76, 8, '#fff'), e: LASH + n(l(33, 36, 5, 2, '#d49bd8') + l(47, 36, 5, 2, '#d49bd8')) })],
    caubo: ['Caubói de Brinquedo', D, { b: '#ffc83d', t: w('M16 74h48M26 65v22M54 65v22', '#d3222a', 1.800) + p('M8 80q4-13 16-16l8 23H7zM72 80q-4-13-16-16l-8 23h25z', '#fff') + star(22, 76, 5, '#ffc83d'), f: p('M21 36q0-8 4-10h30q4 2 4 10l-5-5H26z', '#6b3b1f') + brim('#8a5a33', '#6b3b1f'), m: p('M32 48q8 9 16 0z', '#fff') }],
    patrulheiro: ['Patrulheiro do Espaço', D, { b: '#fff', t: q(26, 69, 28, 12, 4, '#4fbf86') + n(o(32, 75, 2.500, '#d3222a') + o(40, 75, 2.500, '#ffc83d') + o(48, 75, 2.500, '#2d62c4')), k: o(40, 37, 32, '#dff3fb'), f: hood('#7b4fa3'), m: p('M33 48q7 8 14 0z', '#fff'), x: p('M36 59l4 3 4-3') }],
    esponja: ['Esponja Quadradona', D, { b: '#8a5a33', t: p('M22 64h36v8H22z', '#fff') + p('M37 68h6l2 10-5 5-5-5z', '#d3222a'), f: q(16, 12, 48, 51, 5, '#ffdf3d') + n([[22, 20, 3], [57, 22, 4], [23, 56, 3], [58, 53, 3], [40, 18, 2]].map(([x, y, r]) => o(x, y, r, '#c9a71c')).join('')), e: o(32, 35, 8, '#fff') + o(48, 35, 8, '#fff') + n(o(33, 36, 4, '#5cb8e8') + o(47, 36, 4, '#5cb8e8') + o(33, 36, 2, K) + o(47, 36, 2, K)), m: p('M26 47q14 13 28 0') + p('M35 53h4v5h-4zM41 53h4v5h-4z', '#fff') }],
    rosquinha: ['Pai da Rosquinha', D, { b: '#fff', s: '#ffd63d', f: p('M33 18Q28 6 38 8M41 17Q40 4 49 9'), t: p('M31 63l9 8 9-8'), e: big('#fff', 7), m: '', x: p('M28 52q12-7 24 0 1 11-12 11t-12-11z', '#c9a86a') + p('M33 56q7 3 14 0') }],
    topete: ['Moleque do Skate', D, { b: '#f08a2c', s: '#ffd63d', f: p('M21 34l-1-22 7 7 4-9 5 8 5-9 4 9 6-8 3 9 7-6-2 21q-19-7-38 0z', '#ffd63d'), e: big('#fff', 7) }],
    folha: ['Ninja Barulhento', D, { b: '#f08a2c', k: '', t: p('M28 63q12 10 24 0l4 24H24z', '#26323a'), f: spiky('#ffd63d') + p('M20 28h40v9H20z', '#2d4f8f') + q(28, 28, 24, 9, 2, '#c7d0d6'), e: DOT, x: w('M22 46l6 1M22 51l6-1M58 46l-6 1M58 51l-6-1', K, 1.800), m: GRIN }],
    empe: ['Guerreiro Descabelado', D, { b: '#f08a2c', k: p('M18 36L-2 28l14-4L0 8l20 6L24-8l14 14L54-8l4 20L78 6 70 24l12 6-20 8z', '#1d2430'), t: vee('#2d62c4') + o(28, 78, 5, '#fff'), f: p('M20 38q2-10 8-14l4 9 4-10 6 9 5-9 4 8q6 0 9 7 0-22-20-22T20 38z', '#1d2430'), e: ANGRY }],
    loiro: ['Guerreiro Descabelado Loiro', D, { b: '#f08a2c', k: p('M18 36L4 24l12-4L8 2l18 8L32-12l10 16L54-12l4 20L76 0l-8 20 10 6-16 12z', '#ffe04d'), t: vee('#2d62c4'), f: p('M20 38q2-10 8-14l4 9 4-10 6 9 5-9 4 8q6 0 9 7 0-22-20-22T20 38z', '#ffe04d'), e: n(two((x) => o(x, 41, 2.800, '#26a69a'))) + p('M26 34l10 4M54 34l-10 4'), m: FLAT }],
    palha: ['Pirata do Chapéu de Palha', D, hair('m', 1, '#1d2430', { b: '#d3222a', t: p('M33 63l7 24 7-24q-7 4-14 0z', '#f8d3b4'), f: p('M23 24Q22 5 40 5t17 19z', '#f0cf73') + p('M23 18q17 5 34 0v7H23z', '#d3222a') + l(40, 26, 32, 6, '#f0cf73'), x: w('M29 47h6M31 45v4', K, 1.500), m: GRIN })],
    eletrico: ['Bichinho Elétrico', D, { b: '#ffd63d', s: '#ffd63d', k: p('M24 26L4-2q18 0 28 18zM56 26L76-2Q58-2 48 16z', '#ffd63d') + p('M4-2l7 10q5-3 6-7-6-3-13-3zM76-2l-7 10q-5-3-6-7 6-3 13-3z', K), e: n(two((x) => o(x, 40, 4, K) + o(x + 1, 38.500, 1.500, '#fff'))), m: p('M34 48q3 4 6 0 3 4 6 0'), x: cheeks('#ef4b3f'), t: p('M22 80l5-7 4 6 4-6') }],
    ourico: ['Ouriço Veloz', D, { b: '#2d62c4', s: '#2d62c4', k: p('M22 22L-2 18l12 12-16 6 16 8-10 12 22 0zM58 22l24-4-12 12 16 6-16 8 10 12-22 0z', '#2d62c4') + p('M24 24l0-18 12 10zM56 24l0-18-12 10z', '#2d62c4'), t: l(40, 80, 11, 10, '#f3cfa4'), f: p('M22 40Q22 28 33 31q7 1 7 6 0-5 7-6 11-3 11 9 0 8-9 8-6 0-9-4-3 4-9 4-9 0-9-8z', '#fff'), e: n(two((x) => l(x, 40, 2.500, 4, K))), m: '', x: p('M28 50q12-5 24 0-2 10-12 10T28 50z', '#f3cfa4') + l(40, 48, 3, 2.500, K) + p('M37 55q6 2 9-1') }],
    lua: ['Guerreira da Lua', D, { b: '#fff', k: p('M18 18Q-2 40 6 84l8-2Q12 46 26 28zM62 18q20 22 12 66l-8-2Q68 46 54 28z', '#ffe04d') + o(20, 13, 8, '#ffe04d') + o(60, 13, 8, '#ffe04d'), t: p('M18 70l22-6 22 6-22 6z', '#2d62c4') + p('M40 74l-11-6v13zM40 74l11-6v13z', '#d3222a'), f: CUTS.f[1][1].replace('/>', ' fill="#ffe04d"/>') + p('M27 31q13 6 26 0') + o(40, 34, 3, '#d3222a'), e: LASH }],
    leao: ['Leãozinho Rei', D, { b: '#e8a33d', s: '#f0b954', k: p('M40 2l9 7 11-3 3 11 11 4-3 11 7 9-8 8 2 11-11 3-5 10-11-4-10 6-9-7-11 2-3-11-10-5 4-10-6-9 8-8-1-11 11-3 4-10 10 4z', '#a84f1c') + round('#f0b954', 7), t: l(40, 82, 11, 9, '#f7dca4'), m: '', x: p('M31 50q9-6 18 0-1 9-9 9t-9-9z', '#f7dca4') + p('M36 46h8l-4 4z', K) + p('M40 50v3q-3 3-5 1M40 53q3 3 5 1') }],
    dentuca: ['Dentuça do Coelho', D, { b: '#d3222a', f: p('M20 40Q14 28 20 20l-4-8 10 2q2-8 8-8l2 6q4-8 10-6v7q8-3 10 3l6 0-3 8q4 8-1 16-3-12-9-12l-6 5-6-5-6 5-6-4q-4 3-5 11z', '#26323a'), m: p('M32 48q8 8 16 0') + p('M35 50.500h5v7h-5zM40 50.500h5v7h-5z', '#fff'), x: cheeks('#ff9dba') }],
    fios: ['Menino dos Cinco Fios', D, { b: '#4fbf86', f: w('M30 20L24 6M35 18L32 2M40 18V0M45 18l3-16M50 20l6-14', K, 4), x: cheeks('#ff9dba') }],
    cascao: ['Menino Sem Banho', D, { b: '#ffc83d', t: overalls('#d3222a'), f: p('M20 36Q14 24 22 20 20 8 32 11q8-8 16 0 12-3 10 9 8 4 2 16-3-10-9-11-11-3-22 0-6 1-9 11z', '#26323a'), x: n([[25, 49], [28, 53], [25, 54], [55, 49], [52, 53], [55, 54]].map(([x, y]) => o(x, y, 1.500, '#7a4a2b')).join('')) }],
    risonho: ['Gato Risonho', D, { b: '#b565b8', s: '#c77dca', k: ears('#c77dca'), t: w('M10 80q30-12 60 0M16 87q24-9 48 0', '#ff9dba', 5), f: w('M30 20l4 9M40 18v10M50 20l-4 9', '#7a3d86', 4), e: big('#ffe04d', 6), m: p('M23 46q17 9 34 0-3 15-17 15T23 46z', '#fff') + p('M31 50v8M37 51v9M43 51v9M49 50v8') }],
    cubo: ['Homem Cubo', D, { b: '#26a6a6', t: p('M32 62h16v7H32z', '#b0733f'), f: q(18, 15, 44, 46, 1, '#c58c63') + p('M18 15h44v16h-7v-5H25v5h-7z', '#4a2a18'), e: n(q(25, 38, 9, 5, 0, '#fff') + q(46, 38, 9, 5, 0, '#fff') + q(30, 38, 4, 5, 0, '#4b3f9e') + q(46, 38, 4, 5, 0, '#4b3f9e')), m: n(q(34, 45, 12, 4, 0, '#9c6440') + q(30, 50, 20, 5, 0, '#4a2a18')) }],
    suspeito: ['Tripulante Suspeito', D, { b: '#d3222a', k: q(8, 42, 16, 34, 7, '#a8171f'), f: p('M18 64V34Q18 12 40 12t22 22v30z', '#d3222a') + p('M30 28h24q9 0 9 9t-9 9H36q-10 0-10-10 0-8 4-8z', '#a9e2f3') + w('M36 33h14', '#fff', 4), e: '', m: '' }],
    elfo: ['Herói da Túnica Verde', D, hair('m', 1, '#ecc95e', { b: '#4f9a4a', k: p('M22 38L4 28q4 14 18 18zM58 38l18-10q-4 14-18 18z', '#f8d3b4') + p('M50 14q24 2 24 30-10-4-20-18z', '#4f9a4a'), t: vee('#f3efe2') + w('M18 68l34 19', '#7a4a2b', 5), f: p('M19 27Q22 8 42 8t20 20q-22-8-43-1z', '#4f9a4a') })],
    esfera: ['Bolota Rosa', D, { b: '#ff9dba', k: o(12, 58, 9, '#ff9dba') + o(68, 58, 9, '#ff9dba'), f: o(40, 40, 28, '#ffb3ca'), e: n(two((x) => l(x, 36, 3.500, 7, K) + l(x, 33, 1.800, 3, '#fff'))), m: p('M35 48q5 7 10 0z', '#d3222a'), x: cheeks('#ff6f93') }],
    detetive: ['Cachorrão Medroso', D, { b: '#a8692f', s: '#b87a3a', k: '', t: p('M22 64q18 12 36 0v7q-18 10-36 0z', '#5cb8e8') + p('M40 72l6 8-6 6-6-6z', '#ffc83d'), f: p('M22 28L18 6l14 12zM58 28L62 6 48 18z', '#a8692f'), e: big('#fff', 6), m: '', x: l(40, 53, 12, 9, '#c98f52') + l(40, 47, 5, 3.500, K) + p('M33 55q7 5 14 0') }],

    /* lendas e festa */
    barril: ['Menino do Barril', F, hair('m', 0, '#4a2a18', { b: '#e8dfc4', t: w('M12 76h56M9 83h62', '#c98a2e', 3) + w('M26 64l4 23M54 64l-4 23', '#b5542c', 6), f: p('M20 30Q20 10 40 10t20 20z', '#6f9a7a') + p('M18 28h44v7H18z', '#8fb89a') + p('M20 32l-7 20 9 3 3-20zM60 32l7 20-9 3-3-20z', '#8fb89a'), x: n([[28, 47], [31, 49], [52, 47], [49, 49]].map(([x, y]) => o(x, y, 1.200, '#a85a2b')).join('')) })],
    marreta: ['Herói da Marretinha', F, { b: '#d3222a', k: w('M30 16Q26 4 18 2M50 16Q54 4 62 2', K, 3) + o(17, 2, 5, '#ffc83d') + o(63, 2, 5, '#ffc83d'), t: p('M40 87Q24 78 27 70q6-6 13 2 7-8 13-2 3 8-13 17z', '#ffc83d'), f: hood('#d3222a') }],
    cangaceiro: ['Rei do Cangaço', F, { b: '#b5824a', t: belt('#6b3b1f') + p('M28 63q12 8 24 0l-12 14z', '#d3222a'), f: p('M21 36q0-6 4-8h30q4 2 4 8l-6-4H27z', '#2b1a12') + p('M6 24Q18-2 40 2t34 22q-34 12-68 0z', '#a8692f') + star(40, 14, 6, '#ffc83d') + star(24, 18, 4, '#ffc83d') + star(56, 18, 4, '#ffc83d'), x: specs('none') }],
    saci: ['Moleque do Redemoinho', F, { b: '#7a4a2b', s: '#6b4128', k: '', t: p('M40 66v21'), f: p('M20 32Q18 14 34 10 46-6 64 6q-8 2-6 12 3 6 2 14-20-8-40 0z', '#d3222a'), m: SMILE, x: w('M46 52l12 5', '#3a2418', 3) + q(56, 50, 8, 9, 2, '#3a2418') }],
    boto: ['Boto Galanteador', F, { h: 0, b: '#fff', t: suit('#ff9dba', '#cfeaf5'), f: p('M22 38q0-8 4-12h28q4 4 4 12l-5-6H27z', '#2b1a12') + brim('#fff', '#ff9dba'), m: p('M35 50q6 5 11-1'), e: DOT + p('M28 35l8 1M52 34l-8 2') }],
    curupira: ['Guardião da Mata', F, { b: '#4f9a4a', t: p('M16 74l8 6 8-7 8 7 8-7 8 7 8-6', '#7cc46f'), f: p('M19 40Q6 28 16 20 12 6 24 8 26-6 36 2q6-12 12 0 10-8 12 6 14 0 6 14 8 10-5 18-2-12-9-15-12-4-24 0-7 3-9 15z', '#f0601e'), e: ANGRY, m: GRIN }],
    sereia: ['Sereia Ruiva', F, hair('f', 0, '#d9361e', { b: '#f8d3b4', t: p('M22 74q9-9 18 2 9-11 18-2 0 10-9 10-6 0-9-5-3 5-9 5-9 0-9-10z', '#8f5fc0'), f: star(56, 24, 7, '#ffc83d'), e: LASH })],
    vampiro: ['Conde Dentuço', F, { b: '#26323a', s: '#e9efe6', k: cape('#26323a') + collar('#d3222a'), t: suit('#d3222a'), f: p('M20 40Q16 13 40 13t20 27q-2-10-9-13l-11 8-11-8q-7 3-9 13z', '#1d2430'), e: DOT + p('M27 35l9 2M53 35l-9 2'), m: FANG }],
    parafuso: ['Monstro do Parafuso', F, { b: '#5a4a5f', s: '#9cc48a', k: q(12, 48, 14, 7, 2, '#c7d0d6') + q(54, 48, 14, 7, 2, '#c7d0d6'), t: vee('#26323a'), f: p('M20 32V14h40v18l-5-6-5 6-5-6-5 6-5-6-5 6-5-6z', '#26323a') + w('M44 32l10 3M47 30l-1 6M51 31l-1 6', K, 1.800), e: DOT + p('M27 36h10M43 36h10'), m: FLAT }],
    mumia: ['Múmia Enrolada', F, { b: '#ece4cd', t: p('M10 76q30-10 60 2M14 84q28-8 52 0'), f: full('#ece4cd') + p('M21 32q18 4 37-6M21 47q20 8 38 0M27 56q14 5 27-3M27 22q12 4 24-4') + p('M22 36h36v10H22z', '#3b4a54'), e: glow('#ffe04d'), m: '' }],
    cachimbo: ['Detetive do Cachimbo', F, { b: '#a08a5e', k: cape('#8a744b'), t: suit('#26323a'), f: p('M20 30Q20 10 40 10t20 20z', '#a08a5e') + p('M12 32q8-6 18-4l-4 7zM68 32q-8-6-18-4l4 7z', '#8a744b') + p('M40 10v18M28 14q3 8 2 14M52 14q-3 8-2 14') + o(40, 9, 3, '#8a744b'), m: FLAT, x: w('M45 53l10 5', '#4a2a18', 3) + q(53, 50, 9, 10, 2, '#7a4a2b') }],
    farao: ['Faraó de Férias', F, { b: '#e0a878', k: p('M14 70L18 26Q22 8 40 8t22 18l4 44-12 4V40H26v34z', '#2d62c4') + w('M17 40h8M16 50h9M15 60h10M63 40h-8M64 50h-9M65 60H55', '#ffc83d', 4), t: p('M16 72q24 14 48 0l-4 8q-20 10-40 0z', '#ffc83d'), f: p('M20 32Q22 10 40 10t20 22q-20-8-40 0z', '#2d62c4') + p('M20 30q20-8 40 0v5q-20-8-40 0z', '#ffc83d') + p('M37 22q0-12 5-12t2 12z', '#ffc83d'), e: DOT + p('M27 42l-5 2M53 42l5 2'), x: p('M37 59h6v12h-6z', '#ffc83d') }],
    cavaleiro: ['Cavaleiro de Panela', F, { b: '#aab5bc', t: p('M40 64v23M16 76q24 8 48 0'), k: p('M40 12Q50-10 70 2 60 4 62 14 50 8 44 18z', '#d3222a'), f: p('M19 40Q18 12 40 12t21 28v14l-12 11H31L19 54z', '#c7d0d6') + p('M40 12v20'), e: p('M23 36h34v8H23z', '#1f262b'), m: p('M32 50v7M37 50v9M43 50v9M48 50v7') }],
    vassoura: ['Bruxa da Vassoura', F, { b: '#4a2f63', s: '#a5c96b', k: p('M18 30q-8 24-2 40h48q6-16-2-40z', '#e87a2a'), f: point('#3a2650', '#ffc83d'), e: LASH, m: p('M33 50q7 5 14 0') + n(o(50, 48, 1.800, '#4d6b2a')), t: o(40, 74, 4, '#ffc83d') }],
    flecha: ['Arqueiro da Floresta', F, hair('m', 1, '#b8651f', { b: '#4f8a3f', k: w('M60 70L74 30M64 72l14-36', '#8a5a33', 3) + p('M72 32l-2-9 7 4zM76 38l0-9 6 6z', '#fff'), t: vee('#e2cfa5'), f: p('M18 28Q30 6 62 16l4 8q-24-4-48 4z', '#4f8a3f') + p('M44 14Q54-6 66-4 64 8 52 16z', '#d3222a'), x: goatee('#b8651f') + SMILE_HI, m: '' })],
    viking: ['Viking Barulhento', F, { b: '#8a5a33', t: p('M10 74q8-10 16-10 14 8 28 0 8 0 16 10-10 6-15 0-7 7-15 0-8 7-15 0-5 6-15 0z', '#d9cdb8'), k: p('M22 26Q2 24 4 0q8 12 22 12zM58 26Q78 24 76 0q-8 12-22 12z', '#f3efe2'), f: p('M20 32Q18 10 40 10t20 22z', '#c7d0d6') + p('M18 28h44v7H18z', '#d9a02c'), x: long('#d9691e'), m: '' }],
    dino: ['Dinossauro de Pijama', F, { b: '#4fbf86', k: p('M40-4l7 9 9 0 1 9 9 4-3 9 5 8H12l5-8-3-9 9-4 1-9 9 0z', '#ffc83d'), t: l(40, 82, 13, 12, '#c9efd8'), f: hood('#4fbf86') + o(28, 14, 4, '#fff') + o(52, 14, 4, '#fff') + n(o(28, 14, 1.500, K) + o(52, 14, 1.500, K)) + p('M26 24l3 5 4-6 4 6 3-6 3 6 4-6 4 6 3-5', '#fff') }],
    unicornio: ['Unicórnio de Capuz', F, { b: '#fff', k: p('M60 16q18 6 14 26 6 14-8 24l-8-6z', '#8fd0f0') + p('M56 14q16 4 12 22l-8 14z', '#ff9dba') + p('M24 20L20 4l12 8z', '#fff') + p('M56 20l4-16-12 8z', '#fff'), t: star(40, 76, 7, '#ff9dba'), f: hood('#fff') + p('M35 13L40-10l5 23z', '#ffc83d') + p('M37 5l5 3M38 0l3 2'), x: cheeks('#ff9dba') }],
    et: ['ET de Passagem', F, { b: '#8f9fa8', s: '#9bdc7a', k: '', f: p('M14 32Q14 6 40 6t26 26q-2 18-14 27-12 8-24 0Q16 50 14 32z', '#9bdc7a'), e: p('M22 34q12-2 14 12-14 2-14-12zM58 34q-12-2-14 12 14 2 14-12z', K) + n(o(28, 38, 2, '#fff') + o(51, 38, 2, '#fff')), m: p('M36 54q4 3 8 0'), t: badge('#ffc83d', 5) }],
    astronauta: ['Astronauta Perdido', F, { h: 1, b: '#fff', k: o(40, 38, 32, '#fff'), t: q(30, 70, 20, 11, 3, '#8fd0f0') + n(o(36, 75, 2, '#d3222a') + o(44, 75, 2, '#ffc83d')), x: `<circle cx="40" cy="38" r="27" fill="#8fd0f0" fill-opacity=".25"/>` + w('M22 28q4-8 11-11', '#fff', 4) }],
    noel: ['Bom Velhinho', F, { b: '#d3222a', t: p('M36 64h8v23h-8z', '#fff'), f: p('M19 27C20 8 34-2 52 2c9 2 14 10 15 20l-8-6c2 4 2 7 2 11z', '#d3222a') + q(16, 22, 48, 10, 5, '#fff') + o(67, 23, 6, '#fff'), x: long('#fff') + stache('#fff').replace('M40 47', 'M40 46') + cheeks('#ff9dba'), m: '' }],
    rena: ['Rena do Nariz Vermelho', F, { b: '#a8692f', s: '#b87a3a', k: w('M28 18L20-4M24 8L12 4M52 18L60-4M56 8l12-4', '#5a3a26', 5) + l(16, 32, 9, 5, '#a8692f') + l(64, 32, 9, 5, '#a8692f'), t: p('M22 64q18 12 36 0v7q-18 10-36 0z', '#d3222a') + o(40, 77, 5, '#ffc83d'), m: p('M34 55q6 4 12 0'), x: o(40, 48, 6, '#ef2f2f') }],
    neve: ['Boneco de Neve', F, { b: '#fff', s: '#fff', t: scarf('#d3222a', '#ffc83d'), f: q(25, 0, 30, 22, 2, '#26323a') + q(17, 19, 46, 7, 3, '#26323a') + n(q(26.500, 13, 27, 5, 0, '#d3222a')), x: p('M39 44l18 5-18 3z', '#f08a2c'), m: n([[31, 53], [35, 56], [40, 57], [45, 56]].map(([x, y]) => o(x, y, 1.500, K)).join('')) }],
  };
  for (const k in all) { const [name, set, d] = all[k]; all[k] = { name, set, k: '', t: '', f: '', x: '', e: DOT, m: SMILE, ...d }; }
  return all;
})();
