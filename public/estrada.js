'use strict';
/* Modo Estrada: roda inteiro no celular, sem depender de sinal. A viagem é uma lista de lances { i, t, p, g, a, v }
   (id, hora, pessoa, jogo, ação, valor). Cada celular guarda a lista e refaz a conta a partir dela; com sinal, as listas se juntam em /api/estrada.
   Lance nunca é apagado: desfazer é outro lance (a: 'x', v: id). */
const $ = (q, el = document) => el.querySelector(q);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const guarda = (pre) => ({
  get(k) { try { return JSON.parse(localStorage.getItem(pre + k)); } catch { return null; } },
  set(k, v) { try { v == null ? localStorage.removeItem(pre + k) : localStorage.setItem(pre + k, JSON.stringify(v)); return true; } catch { return false; } },
});
const mesa = guarda('mesa:'), loja = guarda('estrada:');
const buzz = (p) => { try { navigator.vibrate?.(p); } catch { /* sem vibração */ } };
const LETRAS = 'BCDFGHJKLMNPRSTVXZ', TINTA = ['#e23b3b', '#3b8fd6', '#ffc83d', '#4fbf86', '#ff7aa8', '#ff8b3d', '#9a7be0', '#5fd0c8', '#b98a5e', '#c3ccd1'];
const sorte = (n) => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; };
const novoId = (n) => Array.from({ length: n }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[sorte(32)]).join('');
const url = new URL(location.href), convite = (url.searchParams.get('v') || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 6);

const eu = loja.get('eu') || novoId(8); loja.set('eu', eu);
const U = { v: loja.get('atual'), convite: convite.length >= 4 ? convite : '', jogo: null, quem: null, folha: null, nome: loja.get('nome') || mesa.get('name') || '', arm: null, min: 3, th: 'caminhao', chute: {}, pronto: false };
let L = [], ids = new Set(), net = { b: '', s: 0, mandou: new Set() }, rede = 'nada', desvio = loja.get('desvio') || 0;

/* ---------- lances ---------- */
const hora = () => Date.now() + desvio;
function abre(c) {
  U.v = c; loja.set('atual', c); L = loja.get('log:' + c) || []; ids = new Set(L.map((e) => e.i)); net = { b: '', s: 0, mandou: new Set() }; U.quem = eu; soma();
}
let gravaT;
function grava() { clearTimeout(gravaT); gravaT = setTimeout(gravaJa, 250); }
function gravaJa() { clearTimeout(gravaT); if (U.v && L.length && !loja.set('log:' + U.v, L)) dizer('O celular está sem espaço para guardar os lances.'); }
function lance(g, a, v = '', p = '') {
  const t = Math.max(hora(), (L.at(-1)?.t || 0) + 1), e = { i: eu + novoId(6), t: Math.round(t), p, g, a, v: String(v).slice(0, 60) };
  L.push(e); ids.add(e.i); soma(); gravaJa(); marcaSync(300); return e;
}
function recebe(l) {
  const n = l.filter((e) => !ids.has(e.i)); if (!n.length) return [];
  for (const e of n) { ids.add(e.i); L.push(e); }
  L.sort((a, b) => a.t - b.t || (a.i < b.i ? -1 : 1)); soma(); grava(); return n;
}

/* ---------- rede: tenta, falha em silêncio, tenta de novo ---------- */
let syncT, falhas = 0, voando = false;
const falta = () => L.reduce((n, e) => n + (net.mandou.has(e.i) ? 0 : 1), 0);
function marcaSync(ms) { clearTimeout(syncT); syncT = setTimeout(sync, ms); }
async function sync() {
  if (!U.v || voando) return; if (document.hidden) return marcaSync(5000);
  voando = true; const c = U.v, lote = L.filter((e) => !net.mandou.has(e.i)).slice(0, 400), corta = new AbortController(), T = setTimeout(() => corta.abort(), 9000);
  let logo = false;
  try {
    const t0 = Date.now(), r = await fetch('/api/estrada', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ c, b: net.b, s: net.s, e: lote }), signal: corta.signal });
    if (!r.ok) throw new Error(r.status);
    const o = await r.json(); if (c !== U.v) return;
    if (net.b && net.b !== o.b) net.mandou = new Set(); // o servidor reiniciou: manda tudo outra vez
    net.b = o.b; net.s = o.s; for (const e of lote) net.mandou.add(e.i); for (const e of o.e) net.mandou.add(e.i);
    const d = Math.round(o.now - (t0 + Date.now()) / 2); if (Math.abs(d - desvio) > 1500) { desvio = Math.abs(d) < 1500 ? 0 : d; loja.set('desvio', desvio); }
    const n = recebe(o.e); if (n.length) novidade(n);
    logo = o.s < o.tem || falta() > 0; falhas = 0; rede = 'ok';
  } catch { falhas++; rede = 'fora'; } finally { clearTimeout(T); voando = false; desenha(); marcaSync(logo ? 150 : falhas ? Math.min(20000, 3000 * falhas) : 4000); }
}
addEventListener('online', () => { falhas = 0; marcaSync(100); });
addEventListener('offline', () => { rede = 'fora'; desenha(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) gravaJa(); else marcaSync(100); });
addEventListener('pagehide', gravaJa);
function novidade(n) { // conta o que os outros acabaram de marcar
  const l = n.filter((e) => e.t > hora() - 60000 && !V.fora.has(e.i)).map((e) => [e, conta1(e)]).filter(([, t]) => t);
  if (l.length > 2) dizer(`${l.length} lances novos chegaram.`); else if (l.length) { const [e, t] = l.at(-1); dizer(`${nome(e.p)}: ${t}`); if (e.g === 'conta') gemeo(e); }
}

/* ---------- a conta: sempre refeita do começo, então todo celular chega ao mesmo resultado ---------- */
let V = { gente: {}, fora: new Set() };
const dado = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; };
const baralho = (l, s) => { const r = dado(s), a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const DECK = { cacada: CACADA, cantoria: CANTORIA, rapidas: RAPIDAS };
const LINHAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const ABC = 'ABCDEFGHIJLMNOPQRSTUVXZ';
const cartela = (p, n) => baralho(BINGO, `${U.v}${p}${V.volta.bingo || 0}.${n}`).slice(0, 9);
const linhas = (m) => LINHAS.filter((l) => l.every((k) => m.has(k))).length;
const MAOS = ['Nada', 'Par', 'Dois pares', 'Sequência', 'Trinca', 'Full house', 'Quadra'];
function mao(pl) {
  const n = {}; for (const c of pl) n[c] = (n[c] || 0) + 1;
  const [a, b = 0] = Object.values(n).sort((x, y) => y - x), c = [...new Set(pl)].map((q) => q.charCodeAt(0)).sort((x, y) => x - y);
  const seq = c.some((x, i) => c[i + 1] === x + 1 && c[i + 2] === x + 2);
  return a >= 4 ? 6 : a === 3 && b >= 2 ? 5 : a === 3 ? 4 : seq ? 3 : a === 2 && b === 2 ? 2 : a === 2 ? 1 : 0;
}
function soma() {
  const fora = new Set(L.filter((e) => e.a === 'x').map((e) => e.v)), zera = {}, volta = {};
  for (const e of L) if (e.a === 'zera' && !fora.has(e.i)) { zera[e.g] = e.t; volta[e.g] = (volta[e.g] || 0) + 1; }
  const o = V = { fora, volta, gente: {}, alvo: {}, pts: {}, cor: {}, lado: {}, gado: { e: 0, d: 0 }, ultCem: null, bingo: {}, deck: { cacada: {}, cantoria: {}, rapidas: {} }, letra: {}, mao: {}, trio: [], venceu: {}, ap: [], hist: [] };
  const mais = (g, p, n) => { const q = o.pts[g] ||= {}; q[p] = (q[p] || 0) + n; };
  const fecha = (x, t) => { // o tempo acabou: o palpite mais perto leva
    if (!x || x.pago || !x.ini || t < x.ini + x.min * 60000) return; x.pago = true;
    const l = Object.entries(x.ch), d = Math.min(...l.map(([, n]) => Math.abs(n - x.n))); x.win = l.filter(([, n]) => Math.abs(n - x.n) === d).map(([p]) => p); x.mosca = d === 0;
    for (const p of x.win) mais('aposta', p, x.mosca ? 3 : 2);
  };
  for (const [k, a] of Object.entries(ALVOS)) o.alvo[k] = { pts: a[2], on: !!a[3] };
  for (const e of L) {
    if (fora.has(e.i) || e.a === 'x' || e.a === 'zera') continue;
    const { g, a, v, p } = e;
    if (g === 'viagem') { if (a === 'gente') { const [c, ...n] = v.split('|'); o.gente[p] = { id: p, cor: TINTA[c] || TINTA[0], c: Number(c), nome: n.join('|') || '?' }; } else if (a === 'sai') delete o.gente[p]; continue; }
    if (g === 'conta' && a === 'alvo') { const [k, n, on] = v.split('|'); if (o.alvo[k]) o.alvo[k] = { pts: Math.max(1, Math.min(20, Number(n) || 1)), on: on === '1' }; continue; }
    if (g === 'cor' && a === 'cor') { if (CORES[v]) o.cor[p] = v; continue; }
    if (g === 'gado' && a === 'lado') { o.lado[p] = v === 'd' ? 'd' : 'e'; continue; }
    if (e.t < (zera[g] || 0)) continue;
    let vale = true;
    if (g === 'conta' && a === 'vi') { const n = Number(v.split('|')[1]) || 1; mais(g, p, n); } // os pontos vão no lance: mudar a tabela não mexe no passado
    else if (g === 'cor' && a === 'vi' && CORES[v]) mais(g, p, CORES[v][2]);
    else if (g === 'gado' && a === 'vi') { const [l, b] = v.split(':'); if (BICHOS[b]) o.gado[l === 'd' ? 'd' : 'e'] += BICHOS[b][1]; }
    else if (g === 'gado' && a === 'cem') { o.gado[v === 'd' ? 'e' : 'd'] = 0; }
    else if (g === 'bingo' && a === 'nova') { const b = o.bingo[p] ||= { n: 0, m: new Map(), t: 0 }; if (Number(v) === b.n) { b.t += linhas(b.m) * 3 + 5; b.n++; b.m = new Map(); } vale = false; }
    else if (g === 'bingo' && a === 'm') { const b = o.bingo[p] ||= { n: 0, m: new Map(), t: 0 }, [n, k] = v.split(':').map(Number); if (n === b.n && k >= 0 && k < 9) b.m.set(k, e.i); }
    else if (o.deck[g]) { const d = o.deck[g], n = Number(v); if (d[n]) vale = false; else { d[n] = a === 'achei' ? p : '-'; if (a === 'achei') mais(g, p, g === 'cacada' ? alvoDe(g, n)[1] : 1); else vale = false; } }
    else if (g === 'alfabeto' && a === 'letra') { if (v === ABC[o.letra[p] || 0]) { o.letra[p] = (o.letra[p] || 0) + 1; mais(g, p, 1); } else vale = false; }
    else if (g === 'poquer' && a === 'mao') { const l = o.mao[p] ||= []; if (l.length < 3) l.push({ v, r: mao(v), i: e.i }); else vale = false; }
    else if (g === 'palavra' && a === 'trio') { o.trio.push({ i: e.i, v }); vale = false; }
    else if (g === 'palavra' && a === 'vence') { if (o.venceu[v]) vale = false; else { o.venceu[v] = p; mais(g, p, 1); } }
    else if (g === 'aposta') {
      let x = o.ap.at(-1); fecha(x, e.t); vale = false;
      if (a === 'abre') { const [th, min] = v.split('|'); o.ap.push({ i: e.i, th, min: Math.max(1, Math.min(15, Number(min) || 3)), ch: {}, n: 0 }); }
      else if (!x) { /* veio sem a pergunta */ } else if (a === 'chute' && !x.ini) x.ch[p] = Math.max(0, Math.min(999, Number(v) || 0));
      else if (a === 'larga' && !x.ini) x.ini = e.t; else if (a === 'um' && x.ini && !x.pago) x.n = Math.max(0, x.n + (v === '-1' ? -1 : 1));
    }
    if (vale) o.hist.push(e);
  }
  fecha(o.ap.at(-1), hora());
  const usa = new Set(); // duas pessoas entraram sem sinal com a mesma cor: a segunda ganha a próxima livre
  for (const p of Object.values(o.gente).sort((x, y) => (x.id < y.id ? -1 : 1))) { for (let k = 0; k < TINTA.length && usa.has(p.c); k++) p.c = (p.c + 1) % TINTA.length; usa.add(p.c); p.cor = TINTA[p.c]; }
  for (const p in o.bingo) { const b = o.bingo[p]; mais('bingo', p, b.t + linhas(b.m) * 3 + (b.m.size === 9 ? 5 : 0)); }
  for (const p in o.mao) mais('poquer', p, Math.max(...o.mao[p].map((m) => m.r)));
}
function alvoDe(g, n) { const l = DECK[g], b = baralho(l, U.v + g + (V.volta[g] || 0) + Math.floor(n / l.length)), t = b[n % l.length]; if (g !== 'cacada') return [t, 1]; const [q, k] = t.split('|'); return [q, Number(k)]; }
const vezDe = (g) => { let n = 0; while (V.deck[g][n]) n++; return n; };
const gente = () => Object.values(V.gente).sort((a, b) => (b.id === eu) - (a.id === eu) || a.nome.localeCompare(b.nome));
const nome = (p) => p === eu ? 'Você' : esc(V.gente[p]?.nome || 'Alguém');
const verbo = (p, a, b) => p === eu ? b : a;
const pt = (n) => `${n} ponto${n === 1 ? '' : 's'}`;
function lideres(g) {
  if (g === 'gado') { const { e, d } = V.gado; return e === d ? [] : gente().filter((p) => V.lado[p.id] === (e > d ? 'e' : 'd')).map((p) => p.id); }
  const l = Object.entries(V.pts[g] || {}).filter(([p, n]) => n > 0 && V.gente[p]), m = Math.max(0, ...l.map(([, n]) => n)); return l.filter(([, n]) => n === m).map(([p]) => p);
}
const conta1 = (e) => { // um lance em palavras
  const { g, a, v } = e, k = v.split('|');
  if (g === 'conta' && a === 'vi') return ALVOS[k[0]] && `${ALVOS[k[0]][1]}, +${k[1]}`;
  if (g === 'cor' && a === 'vi') return CORES[v] && `carro ${CORES[v][0].toLowerCase()}, +${CORES[v][2]}`;
  if (g === 'gado' && a === 'vi') { const b = BICHOS[v.split(':')[1]]; return b && `${b[0].toLowerCase()} na ${v[0] === 'd' ? 'direita' : 'esquerda'}, +${b[1]}`; }
  if (g === 'gado' && a === 'cem') return `cemitério! O lado ${v === 'd' ? 'esquerdo' : 'direito'} zerou`;
  if (g === 'bingo' && a === 'm') { const [n, c] = v.split(':').map(Number); return `marcou ${esc(cartela(e.p, n)[c]?.toLowerCase())}`; }
  if (DECK[g] && a === 'achei') return `${esc(alvoDe(g, Number(v))[0])}, +${alvoDe(g, Number(v))[1]}`;
  if (g === 'alfabeto') return `achou o ${esc(v)}`;
  if (g === 'poquer' && a === 'mao') return `${esc(v)}, ${MAOS[mao(v)].toLowerCase()}`;
  if (g === 'palavra' && a === 'vence') return 'formou a palavra, +1';
  return '';
};

/* ---------- telas ---------- */
const bolinha = (p, x = '') => `<i class="bola ${x}" style="background:${p.cor}">${esc([...p.nome][0]?.toUpperCase() || '?')}</i>`;
const cena = () => `<div class="cena" data-key="cena" aria-hidden="true"><svg viewBox="0 0 360 150" preserveAspectRatio="xMidYMax slice"><circle cx="292" cy="40" r="22" fill="#ffc83d" ${st()}/><path d="M-10 112L60 46l52 50 44-36 74 56z" fill="#4fbf86" ${st()}/><path d="M150 116l88-58 60 44 70-30v50z" fill="#3da674" ${st()}/><path d="M0 108h360v42H0z" fill="#4a5a63"/><path d="M0 108h360" ${st()}/><path class="faixa" d="M-60 131h480" stroke="#fff" stroke-width="5" stroke-dasharray="30 30"/></svg><div class="carrinho">${VEIC.carro('#e23b3b')}</div></div>`;
function sinal() {
  const n = falta();
  return rede === 'fora' ? `<button class="sinal fora" data-a="folha" data-k="rede">Sem sinal${n ? `: ${n} guardado${n > 1 ? 's' : ''}` : ''}</button>` : `<button class="sinal ${rede}" data-a="folha" data-k="rede">${rede === 'ok' ? 'Conectado' : 'Conectando…'}</button>`;
}
const tela = (tom, key, corpo, x = '') => `<main class="s ${x}" data-tone="${tom}" data-key="${key}">${corpo}</main>`;
function entrada() {
  const c = U.convite, antiga = loja.get('atual') || loja.get('ultima');
  return tela('sky', 'entrada', `<header class="bar"><a href="/">Voltar</a></header>${cena()}<div class="body"><h1 class="big">Modo Estrada</h1><p class="lead">Jogos de viagem que funcionam mesmo sem internet.</p>
    <form data-f="entra" class="form" id="fe"><label for="nm">Seu nome</label><input id="nm" name="nm" maxlength="14" autocomplete="off" autocapitalize="words" placeholder="Como te chamam" value="${esc(U.nome)}">
    <button class="btn">${c ? `Entrar na viagem ${c}` : 'Começar uma viagem'}</button></form>
    ${c ? '<button class="link" data-a="semconvite">Usar outra viagem</button>' : `${antiga ? `<button class="btn alt" data-a="volta" data-c="${antiga}">Continuar a viagem ${antiga}</button>` : ''}<form data-f="codigo" class="form row"><label for="cd">Já tem viagem? Digite as letras</label><input id="cd" name="cd" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCDE"><button class="btn alt">Entrar</button></form>`}
    <p class="aviso"><b>Quem dirige não mexe no celular.</b> Outra pessoa marca os pontos por quem está no volante.</p>
    <p class="note">${U.pronto ? '<b>Pronto:</b> este celular já abre os jogos sem internet.' : 'Abra esta página uma vez com internet, antes de sair. Depois ela abre sem sinal.'}</p></div>`);
}
function trofeus() { const t = {}; for (const g in JOGOS) for (const p of lideres(g)) t[p] = (t[p] || 0) + 1; return t; }
function hub() {
  const t = trofeus(), l = gente().sort((a, b) => (t[b.id] || 0) - (t[a.id] || 0));
  return tela('sky', 'hub', `<header class="bar"><a href="/">Mesa Cheia</a><nav>${sinal()}</nav></header>${cena()}<div class="body">
    <div class="codigo"><div><small>Viagem</small><b>${U.v}</b></div><button class="btn mini" data-a="convida">Convidar</button></div>
    <h2>Quem está no carro</h2><ul class="gente">${gente().map((p) => `<li data-key="g${p.id}"><button data-a="pessoa" data-p="${p.id}">${bolinha(p)}<span>${p.id === eu ? 'Você' : esc(p.nome)}</span>${t[p.id] ? `<em>${t[p.id]}</em>` : ''}</button></li>`).join('')}<li data-key="mais"><button data-a="folha" data-k="gente"><i class="bola mais">+</i><span>Mais um</span></button></li></ul>
    ${l.some((p) => t[p.id]) ? `<p class="note">O número mostra em quantos jogos a pessoa está na frente.</p>` : ''}
    <h2>De olho na estrada</h2>${grade((j) => !j.voz)}<h2>Só na voz</h2><p class="note alto">Quem está sem celular também joga. Alguém marca o ponto.</p>${grade((j) => j.voz)}
    <p class="aviso"><b>Quem dirige não mexe no celular.</b> Toque em “Mais um” para pôr o motorista na lista e marcar por ele.</p>
    <button class="link" data-a="larga">Sair desta viagem</button></div>`);
}
const grade = (f) => `<ul class="jogos">${Object.entries(JOGOS).filter(([, j]) => f(j)).map(([k, j]) => { const w = lideres(k); return `<li data-key="j${k}"><button data-a="jogo" data-k="${k}" data-tone="${j.tom}">${j.art}<b>${j.nome}</b><small>${w.length ? (w.length > 1 ? 'Empate na frente' : `Na frente: ${nome(w[0]).toLowerCase() === 'você' ? 'você' : nome(w[0])}`) : j.linha}</small></button></li>`; }).join('')}</ul>`;
const quem = (txt = 'Marcando para') => gente().length < 2 ? '' : `<div class="quem" data-key="quem"><small>${txt}</small><div>${gente().map((p) => `<button data-key="q${p.id}" data-a="quem" data-p="${p.id}" aria-pressed="${U.quem === p.id}">${bolinha(p)}<span>${p.id === eu ? 'Você' : esc(p.nome)}</span></button>`).join('')}</div></div>`;
function placar(g) {
  const q = V.pts[g] || {}, l = gente().sort((a, b) => (q[b.id] || 0) - (q[a.id] || 0)), w = lideres(g);
  return `<h2>Placar</h2><ul class="placar" data-key="pl">${l.map((p) => `<li data-key="p${p.id}">${bolinha(p)}<span>${p.id === eu ? 'Você' : esc(p.nome)}</span>${w.includes(p.id) ? '<small>na frente</small>' : ''}<b>${q[p.id] || 0}</b></li>`).join('')}</ul>`;
}
const recentes = (g) => { const l = V.hist.filter((e) => e.g === g && conta1(e)).slice(-5).reverse(); return !l.length ? '' : `<h2>Últimos lances</h2><ul class="lances" data-key="la">${l.map((e) => `<li data-key="${e.i}"><span><b>${nome(e.p)}:</b> ${conta1(e)}</span><button data-a="desfaz" data-i="${e.i}">Desfazer</button></li>`).join('')}</ul>`; };

const TELA = {
  conta: () => `${quem('Quem viu primeiro?')}<div class="alvos">${Object.entries(ALVOS).filter(([k]) => V.alvo[k].on).map(([k, a]) => `<button data-key="a${k}" data-a="vi" data-v="${k}">${a[0]}<b>${a[1]}</b><em>+${V.alvo[k].pts}</em></button>`).join('')}</div><button class="link" data-a="folha" data-k="pontos">Mudar os pontos</button>${placar('conta')}`,
  cor: () => { const c = V.cor[U.quem], d = CORES[c], p = V.gente[U.quem], escolhe = !d || U.troca;
    return `${quem()}${escolhe ? `<p class="lead">${U.quem === eu ? 'Escolha a sua cor de carro.' : `Qual é a cor de ${esc(p?.nome)}?`}</p><div class="cores">${Object.entries(CORES).map(([k, x]) => { const o = gente().find((q) => q.id !== U.quem && V.cor[q.id] === k); return `<button data-key="c${k}" data-a="cor" data-v="${k}" ${o ? 'disabled' : ''}><i style="background:${x[1]}"></i><b>${x[0]}</b><small>${o ? `é de ${nome(o.id).toLowerCase() === 'você' ? 'você' : nome(o.id)}` : `vale ${x[2]}`}</small></button>`; }).join('')}</div>`
      : `<button class="gigante" data-key="gg" data-a="vicor" style="--c:${d[1]}">${VEIC.carro(d[1])}<b>Passou um ${d[0].toLowerCase()}!</b><em>+${d[2]}</em></button><button class="link" data-a="troca">Trocar de cor</button>`}${placar('cor')}`; },
  gado: () => { const l = V.lado[U.quem], G = V.gado, time = (k) => gente().filter((p) => V.lado[p.id] === k).map((p) => bolinha(p, 'p')).join('');
    return `<div class="lados">${[['e', 'Esquerda'], ['d', 'Direita']].map(([k, n]) => `<div class="${l === k ? 'meu' : ''}" data-key="l${k}"><small>${n}</small><b>${G[k]}</b><div>${time(k)}</div></div>`).join('')}</div>${Math.max(G.e, G.d) >= 50 ? `<p class="vitoria">O lado ${G.e > G.d ? 'esquerdo' : 'direito'} passou de 50 e ganhou!</p>` : ''}${quem()}
      ${!l || U.troca ? `<p class="lead">${U.quem === eu ? 'De que lado do carro você está?' : `De que lado está ${esc(V.gente[U.quem]?.nome)}?`}</p><div class="dois"><button class="btn" data-a="lado" data-v="e">Esquerda</button><button class="btn" data-a="lado" data-v="d">Direita</button></div>`
      : `<div class="bichos">${Object.entries(BICHOS).map(([k, b]) => `<button data-key="b${k}" data-a="bicho" data-v="${k}"><b>${b[0]}</b><em>+${b[1]}</em></button>`).join('')}</div><button class="btn cem" data-a="cem">${U.arm === 'cem' ? 'Toque de novo: zera o outro lado' : 'Cemitério!'}</button><button class="link" data-a="troca">Trocar de lado</button>`}`; },
  bingo: () => { const b = V.bingo[U.quem] || { n: 0, m: new Map() }, c = cartela(U.quem, b.n), cheia = b.m.size === 9, li = new Set(LINHAS.filter((l) => l.every((k) => b.m.has(k))).flat());
    return `${quem('Cartela de')}<div class="cartela" data-key="ct${U.quem}${b.n}">${c.map((t, k) => `<button data-a="marca" data-v="${k}" aria-pressed="${b.m.has(k)}" class="${li.has(k) ? 'linha' : ''}"><span>${esc(t)}</span></button>`).join('')}</div>${cheia ? '<p class="vitoria">Cartela cheia!</p><button class="btn" data-a="nova">Pegar outra cartela</button>' : `<p class="note mid">${linhas(b.m) ? `${linhas(b.m)} linha${linhas(b.m) > 1 ? 's' : ''} completa${linhas(b.m) > 1 ? 's' : ''}.` : 'Três em linha fazem ponto.'}</p>`}${placar('bingo')}`; },
  alfabeto: () => { const n = V.letra[U.quem] || 0, fim = n >= ABC.length;
    return `${quem()}${fim ? '<p class="vitoria">Chegou ao Z!</p>' : `<p class="lead mid">Ache uma palavra ${'QXZ'.includes(ABC[n]) ? 'que tenha' : 'que comece com'}</p><button class="letra" data-key="lt${U.quem}${n}" data-a="letra">${ABC[n]}<small>Achei! Falei a palavra</small></button>`}<p class="abc">${[...ABC].map((c, i) => `<i class="${i < n ? 'ok' : i === n ? 'vez' : ''}">${c}</i>`).join('')}</p>${placar('alfabeto')}`; },
  poquer: () => { const l = V.mao[U.quem] || [], q = [...gente()].filter((p) => V.mao[p.id]).sort((a, b) => (V.pts.poquer[b.id] || 0) - (V.pts.poquer[a.id] || 0));
    return `${quem()}${l.length >= 3 ? `<p class="lead mid">${U.quem === eu ? 'Você já pegou' : `${esc(V.gente[U.quem]?.nome)} já pegou`} as 3 placas.</p>` : `<form data-f="placa" class="form"><label for="pl">Placa ${l.length + 1} de 3</label><input id="pl" name="pl" class="placa" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABC1D23"><button class="btn">Pegar esta placa</button></form>`}
      ${l.length ? `<ul class="maos">${l.map((m) => `<li data-key="${m.i}"><b>${esc(m.v)}</b><span>${MAOS[m.r]}</span></li>`).join('')}</ul>` : ''}${q.length ? `<h2>Melhor mão de cada um</h2><ul class="placar">${q.map((p) => `<li data-key="p${p.id}">${bolinha(p)}<span>${p.id === eu ? 'Você' : esc(p.nome)}</span><b class="txt">${MAOS[V.pts.poquer[p.id] || 0]}</b></li>`).join('')}</ul>` : ''}`; },
  palavra: () => { const x = V.trio.at(-1), w = x && V.venceu[x.i];
    return `${x && !w ? `<div class="trio" data-key="${x.i}">${[...x.v].map((c, i) => `<b style="--i:${i}">${c}</b>`).join('')}</div><p class="lead mid">Uma palavra com as três letras, nesta ordem.</p><h2>Quem falou primeiro?</h2>${botoes('vence')}<button class="link" data-a="trio">Ninguém achou. Outras letras</button>`
      : `${w ? `<p class="vitoria">${nome(w)} ${verbo(w, 'achou', 'achou')} a palavra de ${x.v}!</p>` : ''}<form data-f="trio" class="form"><label for="tr">As três letras de uma placa</label><input id="tr" name="tr" class="placa" maxlength="3" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="CMO"><button class="btn">Valendo!</button></form><button class="btn alt" data-a="trio">Sortear as letras</button>`}${placar('palavra')}`; },
  aposta: () => { const x = V.ap.at(-1), T = x?.ini ? Math.max(0, x.ini + x.min * 60000 - hora()) : 0;
    if (!x || (x.pago && !U.ver)) return `${x ? `<p class="vitoria">Foram ${x.n} ${APOSTAS[x.th] || ''}. ${x.win.length ? `${x.win.map(nome).join(' e ')} ${x.win.length > 1 ? 'chegaram' : 'chegou'} ${x.mosca ? 'na mosca: +3' : 'mais perto: +2'}` : ''}</p>` : ''}<h2>Contar o quê?</h2><div class="ops">${Object.entries(APOSTAS).map(([k, t]) => `<button data-a="th" data-v="${k}" aria-pressed="${U.th === k}">${t}</button>`).join('')}</div><h2>Por quanto tempo?</h2><div class="ops">${[1, 3, 5, 10].map((m) => `<button data-a="min" data-v="${m}" aria-pressed="${U.min === m}">${m} min</button>`).join('')}</div><button class="btn" data-a="abreap">Abrir os palpites</button>${placar('aposta')}`;
    if (!x.ini) { const c = U.chute[x.i + U.quem] ?? x.ch[U.quem] ?? 5; return `<p class="lead mid">Quantos <b>${APOSTAS[x.th]}</b> vão passar em ${x.min} min?</p>${quem('Palpite de')}<div class="passo"><button data-a="chute" data-v="-5">−5</button><button data-a="chute" data-v="-1">−1</button><b>${c}</b><button data-a="chute" data-v="1">+1</button><button data-a="chute" data-v="5">+5</button></div><button class="btn" data-a="mandachute">${x.ch[U.quem] == null ? 'Dar este palpite' : 'Trocar o palpite'}</button>${Object.keys(x.ch).length ? `<ul class="placar">${Object.entries(x.ch).map(([p, n]) => V.gente[p] ? `<li data-key="h${p}">${bolinha(V.gente[p])}<span>${nome(p)}</span><b>${n}</b></li>` : '').join('')}</ul><button class="btn alt" data-a="largaap">Todos deram palpite. Começar!</button>` : ''}`; }
    return `<p class="lead mid">Só uma pessoa conta. Faltam</p><p class="relogio" data-key="rel">${Math.floor(T / 60000)}:${String(Math.floor(T / 1000) % 60).padStart(2, '0')}</p><button class="gigante" data-a="um" style="--c:#ffc83d"><strong>${x.n}</strong><b>Passou mais um</b></button><button class="link" data-a="menos">Contei errado: tirar um</button>`; },
};
const botoes = (a) => `<div class="venc">${gente().map((p) => `<button data-key="v${p.id}" data-a="${a}" data-p="${p.id}">${bolinha(p)}<span>${p.id === eu ? 'Eu' : esc(p.nome)}</span></button>`).join('')}</div>`;
for (const g in DECK) TELA[g] = () => { const n = vezDe(g), [t, k] = alvoDe(g, n);
  return `<div class="pedido" data-key="pd${n}"><small>${g === 'cacada' ? `Vale ${pt(k)}` : g === 'cantoria' ? 'Cante uma música com' : 'Fale'}</small><b>${esc(t)}</b></div><h2>${g === 'cacada' ? 'Quem achou primeiro?' : 'Quem foi primeiro?'}</h2>${botoes('achei')}<button class="link" data-a="pula">${g === 'cacada' ? 'Ninguém acha. Outra coisa' : 'Ninguém conseguiu. Próxima'}</button>${placar(g)}`; };
function jogo() {
  const g = U.jogo, j = JOGOS[g];
  return tela(j.tom, 'jogo' + g, `<header class="bar"><button data-a="hub">Jogos</button><nav>${sinal()}</nav></header><div class="body"><h1 class="big med">${j.nome}</h1><button class="link cj" data-a="folha" data-k="como">Como se joga</button>${TELA[g]()}${recentes(g)}${V.hist.some((e) => e.g === g) || V.ap.length && g === 'aposta' ? `<button class="link" data-a="zera">${U.arm === 'zera' ? 'Toque de novo para zerar os pontos' : 'Recomeçar este jogo'}</button>` : ''}</div>`);
}
const FOLHA = {
  como: () => { const j = JOGOS[U.jogo]; return `<div class="fj">${j.art}<h2>${j.nome}</h2></div><ol>${j.como.map((t) => `<li>${t}</li>`).join('')}</ol>`; },
  rede: () => `<h2>${rede === 'ok' ? 'Conectado' : 'Sem sinal'}</h2><p>${rede === 'ok' ? (falta() ? `Faltam ${falta()} lances para mandar.` : 'Tudo o que você marcou já chegou aos outros.') : `Pode continuar jogando. ${falta() ? `${falta()} lance${falta() > 1 ? 's estão guardados' : ' está guardado'} aqui e vai para os outros quando o sinal voltar.` : 'O que você marcar fica guardado aqui.'}`}</p><p>Sem sinal, cada celular mostra só o que ele mesmo marcou. Se isso atrapalhar, <b>usem um celular só</b>: dá para marcar os pontos de todo mundo nele.</p>${U.pronto ? '<p>Este celular abre os jogos mesmo sem internet.</p>' : ''}`,
  gente: () => `<h2>Pôr alguém sem celular</h2><p>Serve para o motorista, para criança e para quem ficou sem bateria. Você marca os pontos por essa pessoa.</p><form data-f="gente" class="form"><label for="ng">Nome</label><input id="ng" name="ng" maxlength="14" autocomplete="off" autocapitalize="words"><button class="btn">Pôr no carro</button></form>`,
  pessoa: () => { const p = V.gente[U.alvo]; return !p ? '' : `<div class="fj">${bolinha(p, 'g')}<h2>${p.id === eu ? 'Você' : esc(p.nome)}</h2></div><h3>Cor</h3><div class="tintas">${TINTA.map((c, i) => `<button data-a="tinta" data-v="${i}" aria-pressed="${p.c === i}" aria-label="Cor ${i + 1}" style="background:${c}"></button>`).join('')}</div>${p.id === eu ? '' : `<button class="btn alt" data-a="tira">${U.arm === 'tira' ? 'Toque de novo para tirar' : 'Tirar do carro'}</button>`}`; },
  pontos: () => `<h2>Quanto vale cada um</h2><p>Vale para todo mundo. Os pontos já marcados não mudam.</p><ul class="ajuste">${Object.entries(ALVOS).map(([k, a]) => { const c = V.alvo[k]; return `<li data-key="k${k}" class="${c.on ? '' : 'off'}">${a[0]}<b>${a[1]}</b><div><button data-a="alvo" data-v="${k}" data-d="-1" ${c.on ? '' : 'disabled'} aria-label="Menos">−</button><span>${c.pts}</span><button data-a="alvo" data-v="${k}" data-d="1" ${c.on ? '' : 'disabled'} aria-label="Mais">+</button></div><button class="liga" data-a="liga" data-v="${k}" aria-pressed="${c.on}">${c.on ? 'Vale' : 'Não vale'}</button></li>`; }).join('')}</ul>`,
};
const folha = () => `<div id="folha" class="${U.folha ? 'open' : ''}" ${U.folha ? '' : 'inert'}><button class="sombra" data-a="fecha" aria-label="Fechar"></button><section role="dialog"><button class="link fx" data-a="fecha">Fechar</button><div data-key="fo${U.folha}">${U.folha ? FOLHA[U.folha]() : ''}</div></section></div>`;

/* ---------- desenho da tela sem recriar o que não mudou ---------- */
function kids(old, neu) {
  const keyed = new Map(), stay = new Set([...neu.children].map((c) => c.dataset.key));
  for (const c of [...old.children]) if (c.dataset.key) { if (stay.has(c.dataset.key)) keyed.set(c.dataset.key, c); else c.remove(); }
  let cur = old.firstChild;
  for (const n of [...neu.childNodes]) {
    const k = n.dataset?.key; let m = null;
    if (k) { if (keyed.has(k)) { m = keyed.get(k); if (m !== cur) old.insertBefore(m, cur); else cur = cur.nextSibling; } } else if (cur && cur.nodeName === n.nodeName && !cur.dataset?.key) { m = cur; cur = cur.nextSibling; }
    if (m && m.nodeName === n.nodeName) patch(m, n); else old.insertBefore(n, cur);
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
function desenha() {
  if (U.jogo === 'aposta') { const x = V.ap.at(-1); if (x?.ini && !x.pago && hora() >= x.ini + x.min * 60000) { soma(); buzz([60, 60, 60]); } }
  const box = document.createElement('div'); box.innerHTML = (!U.v ? entrada() : U.jogo ? jogo() : hub()) + folha();
  const app = $('#app'), a = app.firstElementChild, b = box.firstElementChild;
  if (a?.dataset.key !== b.dataset.key) scrollTo(0, 0);
  kids(app, box); $('meta[name=theme-color]').content = getComputedStyle($('main')).backgroundColor; document.documentElement.style.background = getComputedStyle($('main')).backgroundColor;
}
setInterval(() => { if (U.jogo === 'aposta' && V.ap.at(-1)?.ini && !V.ap.at(-1).pago) desenha(); }, 500);
let avisoT;
function dizer(t, i) { // com i, oferece desfazer
  const el = $('#toast'); el.innerHTML = `<span>${t}</span>${i ? `<button data-a="desfaz" data-i="${i}">Desfazer</button>` : ''}`; el.className = ''; void el.offsetWidth; el.className = 'on'; clearTimeout(avisoT); avisoT = setTimeout(() => { el.className = ''; }, i ? 4500 : 3000);
}
function gemeo(e) { // o mesmo carro marcado em dois celulares quase juntos
  const k = e.v.split('|')[0], o = V.hist.find((q) => q.g === 'conta' && q.i !== e.i && q.p !== e.p && q.v.split('|')[0] === k && Math.abs(q.t - e.t) < 7000);
  if (o) dizer(`${nome(o.p)} e ${nome(e.p).replace('Você', 'você')} marcaram ${ALVOS[k][1].toLowerCase()} juntos. É o mesmo?`, o.t > e.t ? o.i : e.i);
}
function armado(k) { if (U.arm === k) { U.arm = null; return true; } U.arm = k; setTimeout(() => { if (U.arm === k) { U.arm = null; desenha(); } }, 3000); return false; }
const marcou = (e) => { buzz(25); dizer(`${nome(e.p)}: ${conta1(e)}`, e.i); };

/* ---------- navegação: o Voltar do celular volta para a lista ---------- */
const calaAviso = () => { $('#toast').className = ''; };
function vai(o) { calaAviso(); Object.assign(U, o); const n = U.folha ? 2 : U.jogo ? 1 : 0; if (n > (history.state?.n || 0)) history.pushState({ n, jogo: U.jogo }, ''); desenha(); }
addEventListener('popstate', () => { calaAviso(); if (U.folha) U.folha = null; else if (U.jogo) { U.jogo = null; U.quem = eu; U.troca = false; } desenha(); });
const recua = () => history.state?.n ? history.back() : (U.folha ? U.folha = null : U.jogo = null);

const entrou = (nm) => { // põe esta pessoa na viagem, com uma cor livre
  const usadas = new Set(Object.values(V.gente).map((p) => p.c)), livre = TINTA.findIndex((_, i) => !usadas.has(i));
  lance('viagem', 'gente', `${V.gente[eu]?.c ?? (livre < 0 ? sorte(TINTA.length) : livre)}|${nm}`, eu);
};
function embarca(c) { const nm = U.nome.trim(); if (!nm) { dizer('Escreva o seu nome primeiro.'); $('#nm')?.focus(); return; } loja.set('nome', nm); abre(c); if (V.gente[eu]?.nome !== nm) entrou(nm); U.convite = ''; history.replaceState({ n: 0 }, '', '/estrada?v=' + c); marcaSync(50); }
const A = {
  jogo(d) { U.quem = eu; U.troca = false; vai({ jogo: d.k }); }, hub() { recua(); }, folha(d) { vai({ folha: d.k }); }, fecha() { recua(); },
  pessoa(d) { U.alvo = d.p; vai({ folha: 'pessoa' }); }, quem(d) { U.quem = d.p; U.troca = false; }, troca() { U.troca = true; },
  semconvite() { U.convite = ''; history.replaceState(null, '', '/estrada'); }, volta(d) { embarca(d.c); },
  larga() { if (!armado('larga')) return dizer('Toque de novo para sair. Os lances ficam guardados neste celular.'); gravaJa(); loja.set('ultima', U.v); loja.set('atual', null); U.v = null; history.replaceState(null, '', '/estrada'); },
  async convida() { const link = `${location.origin}/estrada?v=${U.v}`; try { if (navigator.share) await navigator.share({ title: 'Modo Estrada', text: `Entre na viagem ${U.v}`, url: link }); else if (!navigator.clipboard) dizer(`Os outros entram com as letras ${U.v}.`); else { await navigator.clipboard.writeText(link); dizer('Link copiado.'); } } catch { /* fechou a janela de enviar */ } },
  vi(d) { const e = lance('conta', 'vi', `${d.v}|${V.alvo[d.v].pts}`, U.quem); marcou(e); gemeo(e); },
  cor(d) { lance('cor', 'cor', d.v, U.quem); U.troca = false; }, vicor() { marcou(lance('cor', 'vi', V.cor[U.quem], U.quem)); },
  lado(d) { lance('gado', 'lado', d.v, U.quem); U.troca = false; }, bicho(d) { marcou(lance('gado', 'vi', `${V.lado[U.quem]}:${d.v}`, U.quem)); },
  cem() { if (armado('cem')) { marcou(lance('gado', 'cem', V.lado[U.quem], U.quem)); buzz([80, 50, 200]); } },
  marca(d) { const b = V.bingo[U.quem] || { n: 0, m: new Map() }, i = b.m.get(Number(d.v)), n = linhas(b.m); if (i) return void lance('bingo', 'x', i, U.quem); lance('bingo', 'm', `${b.n}:${d.v}`, U.quem); const f = linhas(V.bingo[U.quem].m); buzz(f > n ? [40, 40, 120] : 20); if (f > n) dizer('Bingo! Fechou uma linha: +3'); },
  nova() { lance('bingo', 'nova', V.bingo[U.quem].n, U.quem); },
  achei(d) { marcou(lance(U.jogo, 'achei', vezDe(U.jogo), d.p)); }, pula() { lance(U.jogo, 'pula', vezDe(U.jogo), eu); },
  letra() { marcou(lance('alfabeto', 'letra', ABC[V.letra[U.quem] || 0], U.quem)); },
  trio() { let t = ''; for (let n = 0; n < 40 && !/[^AEIOU].*[^AEIOU]/.test(t); n++) { const w = PALAVRAS[sorte(PALAVRAS.length)].normalize('NFD').replace(/[^a-z]/g, ''), a = sorte(w.length - 2), b = a + 1 + sorte(w.length - a - 2), c = b + 1 + sorte(w.length - b - 1); t = (w[a] + w[b] + w[c]).toUpperCase(); } lance('palavra', 'trio', t, eu); }, // sai de uma palavra de verdade: sempre tem resposta
  vence(d) { marcou(lance('palavra', 'vence', V.trio.at(-1).i, d.p)); },
  th(d) { U.th = d.v; }, min(d) { U.min = Number(d.v); }, abreap() { lance('aposta', 'abre', `${U.th}|${U.min}`, eu); },
  chute(d) { const x = V.ap.at(-1), k = x.i + U.quem; U.chute[k] = Math.max(0, Math.min(999, (U.chute[k] ?? x.ch[U.quem] ?? 5) + Number(d.v))); buzz(8); },
  mandachute() { const x = V.ap.at(-1); lance('aposta', 'chute', U.chute[x.i + U.quem] ?? x.ch[U.quem] ?? 5, U.quem); const o = gente().find((p) => V.ap.at(-1).ch[p.id] == null); if (o) U.quem = o.id; },
  largaap() { lance('aposta', 'larga', '', eu); }, um() { lance('aposta', 'um', '1', eu); buzz(20); }, menos() { lance('aposta', 'um', '-1', eu); },
  desfaz(d) { const e = L.find((q) => q.i === d.i); if (!e || V.fora.has(e.i)) return; lance(e.g, 'x', e.i, eu); $('#toast').className = ''; buzz(12); },
  zera() { if (armado('zera')) { lance(U.jogo, 'zera', '', eu); dizer('Jogo zerado.'); } },
  alvo(d) { const c = V.alvo[d.v]; lance('conta', 'alvo', `${d.v}|${Math.max(1, Math.min(20, c.pts + Number(d.d)))}|1`, eu); }, liga(d) { const c = V.alvo[d.v]; lance('conta', 'alvo', `${d.v}|${c.pts}|${c.on ? 0 : 1}`, eu); },
  tinta(d) { const p = V.gente[U.alvo]; lance('viagem', 'gente', `${d.v}|${p.nome}`, p.id); }, tira() { if (armado('tira')) { lance('viagem', 'sai', '', U.alvo); recua(); } },
};
const F = {
  entra(f) { U.nome = f.nm.value; embarca(U.convite || Array.from({ length: 5 }, () => LETRAS[sorte(LETRAS.length)]).join('')); },
  codigo(f) { const c = f.cd.value.toUpperCase().replace(/[^A-Z]/g, ''); U.nome = $('#nm').value; if (c.length < 4) return dizer('O código tem 4 ou mais letras.'); embarca(c); },
  gente(f) { const n = f.ng.value.trim(); if (!n) return; const u = new Set(Object.values(V.gente).map((p) => p.c)), c = TINTA.findIndex((_, i) => !u.has(i)); lance('viagem', 'gente', `${c < 0 ? sorte(TINTA.length) : c}|${n}`, novoId(8)); f.reset(); recua(); },
  placa(f) { const p = f.pl.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (!/^[A-Z]{3}\d[A-Z\d]\d{2}$/.test(p)) return dizer('Placa tem 7 letras e números, como ABC1D23.'); const e = lance('poquer', 'mao', p, U.quem); f.reset(); document.activeElement?.blur(); marcou(e); },
  trio(f) { const t = f.tr.value.toUpperCase().replace(/[^A-Z]/g, ''); if (t.length !== 3) return dizer('São três letras.'); lance('palavra', 'trio', t, eu); },
};
document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; A[b.dataset.a]?.(b.dataset); desenha(); });
document.addEventListener('submit', (e) => { e.preventDefault(); F[e.target.dataset.f]?.(e.target); desenha(); });
document.addEventListener('input', (e) => { if (e.target.id === 'nm') U.nome = e.target.value; });

/* ---------- partida ---------- */
if (navigator.serviceWorker) navigator.serviceWorker.register('/sw.js').then(() => navigator.serviceWorker.ready).then(() => { U.pronto = true; desenha(); }).catch(() => {});
navigator.storage?.persist?.().catch(() => {});
history.replaceState({ n: 0 }, '', location.href);
if (U.convite && U.convite !== U.v) U.v = null; else if (U.v) { U.convite = ''; const c = U.v; abre(c); if (!V.gente[eu]) { U.v = null; U.convite = c; } else marcaSync(50); }
if (!U.v) soma();
desenha();
if (url.searchParams.has('sem')) dizer('Sem internet. O Modo Estrada funciona assim mesmo.');
