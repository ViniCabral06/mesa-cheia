/* Céu das festas: neve fina ou fogos, desenhados atrás dos textos e botões. A data do celular escolhe. */
const HOJE = new Date(), DIA = (HOJE.getMonth() + 1) * 100 + HOJE.getDate();
const REVEILLON = DIA >= 1229 || DIA <= 106; // de 29 de dezembro a 6 de janeiro
const NATAL = DIA >= 1210 && DIA < 1229;
const FESTA = REVEILLON || NATAL;
const ANO = HOJE.getFullYear() + (DIA > 1200 ? 1 : 0);
const CEU = FESTA ? '<div class="ceu" data-key="ceu" aria-hidden="true"><canvas></canvas></div>' : '';
const tomFesta = (t) => REVEILLON ? 'night' : t; // no Ano Novo, abertura, sala e pódio viram noite
const CONE = '<path d="M20 28L44-10 60 26z" fill="#ffc83d"/><path d="M28 15l20-15M31 27l24-14" fill="none" stroke="#d3222a" stroke-width="5"/><path d="M20 28L44-10 60 26z" fill="none"/><path d="M18 28q22 9 44-2" fill="none" stroke-width="6"/><circle cx="44" cy="-9" r="6" fill="#fff"/>';

let ceuRaf = 0, ceuT = 0, ceuCv = null, floco = [], foguete = [], brasa = [], proximo = 0;
function ceu() { // liga quando a tela tem céu; para sozinho quando ela sai
  const c = document.querySelector('main:not(.bye) > .ceu canvas');
  if (c !== ceuCv) { ceuCv = c; foguete = []; brasa = []; proximo = 0; }
  if (c && !ceuRaf && !calm.matches && !document.hidden) { ceuT = performance.now(); ceuRaf = requestAnimationFrame(ceuPasso); }
}
document.addEventListener('visibilitychange', ceu);
function estoura(f) {
  const n = 22 + Math.floor(Math.random() * 14), duplo = Math.random() < 0.4, v = 90 + Math.random() * 80;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI, k = v * (duplo && i % 2 ? 0.5 : 1);
    brasa.push({ x: f.x, y: f.y, vx: Math.cos(a) * k, vy: Math.sin(a) * k, t: 0, d: 1 + Math.random() * 0.5, c: duplo && i % 2 ? '#fff' : f.c });
  }
}
function ceuPasso(now) {
  ceuRaf = 0;
  const c = ceuCv; if (!c?.isConnected || c.closest('.bye')) return;
  const dt = Math.min(0.05, (now - ceuT) / 1000), d = Math.min(2, devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight, x = c.getContext('2d'); ceuT = now;
  if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); }
  x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); x.lineCap = 'round';
  if (NATAL) {
    while (floco.length < 18) floco.push({ x: Math.random(), y: Math.random(), r: 0.7 + Math.random() * 0.9, v: 14 + Math.random() * 16, p: Math.random() * 6 });
    x.fillStyle = '#fff'; x.globalAlpha = 0.6;
    for (const f of floco) { f.y += f.v * dt / H; f.p += dt * 0.7; if (f.y > 1.01) { f.y = -0.01; f.x = Math.random(); } x.beginPath(); x.arc(f.x * W + Math.sin(f.p) * 10, f.y * H, f.r, 0, 7); x.fill(); }
  } else {
    proximo -= dt;
    if (proximo <= 0 && foguete.length < 3) { proximo = 0.45 + Math.random() * 0.9; foguete.push({ x: W * (0.1 + Math.random() * 0.8), y: H + 6, vx: (Math.random() - 0.5) * 30, alvo: H * (0.08 + Math.random() * 0.42), c: ['#ffc83d', '#ff5a4d', '#8fd0f0', '#ff9dba', '#4fbf86'][Math.floor(Math.random() * 5)] }); }
    foguete = foguete.filter((f) => {
      const v = Math.max(120, (f.y - f.alvo) * 2.1); f.y -= v * dt; f.x += f.vx * dt;
      x.strokeStyle = f.c; x.lineWidth = 2.5; x.beginPath(); x.moveTo(f.x, f.y); x.lineTo(f.x - f.vx * 0.05, f.y + Math.min(26, v * 0.06)); x.stroke();
      if (f.y > f.alvo + 4) return true; estoura(f); return false;
    });
    brasa = brasa.filter((b) => {
      b.t += dt; if (b.t >= b.d) return false;
      b.vx *= 1 - 1.5 * dt; b.vy = b.vy * (1 - 1.5 * dt) + 46 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      const k = 1 - b.t / b.d; x.globalAlpha = Math.min(1, k * 2); x.strokeStyle = b.c; x.lineWidth = 1 + 2 * k;
      x.beginPath(); x.moveTo(b.x, b.y); x.lineTo(b.x - b.vx * 0.07, b.y - b.vy * 0.07); x.stroke(); return true;
    });
  }
  x.globalAlpha = 1;
  if (!document.hidden) ceuRaf = requestAnimationFrame(ceuPasso);
}
