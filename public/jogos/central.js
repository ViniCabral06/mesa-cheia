'use strict';
/* Central de Comando: o painel de uma cozinha maluca, com a comanda no alto e o fogo subindo por trás. Regras em jogos/central.js. */

/* ---------- desenhos ---------- */
const cenBalde = (cheio) => `<svg class="cenbalde ${cheio ? '' : 'vazio'}" viewBox="0 0 30 32" aria-hidden="true"><path d="M5 11Q15-6 25 11" fill="none" ${cs(2.5)}/><path d="M3 11h24l-4 18H7z" fill="${cheio ? '#8fd0f0' : 'none'}" ${cs(2.5)} ${cheio ? '' : 'stroke-dasharray="3 4"'}/>${cheio ? `<path d="M4 12q3 4 6 0t6 0 6 0 5 0" fill="#fff" ${cs(2)}/>` : ''}</svg>`;
// uma parede de labaredas: a altura vem de --f, de 0 (nenhuma) a 1
const CEN_LING = [[0, 60, 330], [46, 58, 230], [92, 66, 300], [146, 56, 200], [190, 64, 280], [240, 60, 220], [288, 72, 340]];
const cenLabareda = (x, l, a) => `M${x - 14} 402Q${x - 8} ${402 - a * 0.45} ${x + l * 0.2} ${402 - a * 0.62}Q${x + l * 0.3} ${402 - a * 0.8} ${x + l * 0.55} ${402 - a}Q${x + l * 0.6} ${402 - a * 0.7} ${x + l * 0.95} ${402 - a * 0.5}Q${x + l + 16} ${402 - a * 0.3} ${x + l + 12} 402z`;
const CEN_FOGO = `<svg viewBox="0 0 360 400" preserveAspectRatio="none" aria-hidden="true">${CEN_LING.map(([x, l, a], i) => `<g class="cenling" style="--i:${i}"><path d="${cenLabareda(x, l, a)}" fill="#ff5a4d"/><path d="${cenLabareda(x + 10, l - 20, a * 0.66)}" fill="#ff9a3d"/><path d="${cenLabareda(x + 18, l - 36, a * 0.38)}" fill="#ffe27a"/></g>`).join('')}</svg>`;
const cenFogo = (f) => `<div class="cenfogo" data-key="fogo" style="--f:${f.toFixed(2)}">${CEN_FOGO}</div>`;
const CEN_LUVA = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 21v-7Q2 11 4 8q2-2 4 1V5q0-3 5-3t6 5v7l-2 7z" fill="#ffc83d" ${cs(2.5)}/><path d="M7 17h10" ${cs(2)}/></svg>`;
const CEN_GOELA = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10v5h4l9 5V4L7 10z" fill="#8fd0f0" ${cs(2.5)}/><path d="M19 8l3-2M20 12h3M19 16l3 2" ${cs(2)}/></svg>`;
const CEN_BRASA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2q7 7 6 13a6 6 0 0 1-12 0q0-4 3-6 0 3 2 3 2-4 1-10z" fill="#ff5a4d" stroke="#0c2e25" stroke-width="2.500" stroke-linejoin="round"/></svg>';

/* os três controles: alavanca, botão de mola e roda de 0 a 5 */
const cenChave = (v) => `<svg class="cenarte" viewBox="0 0 100 72" aria-hidden="true"><rect x="24" y="8" width="52" height="56" rx="16" fill="#c9d6d1" ${cs(4)}/><rect x="42" y="16" width="16" height="40" rx="8" fill="${CI}"/><g class="cenalav ${v ? 'sobe' : ''}"><path d="M50 36v-22" ${cs(9)}/><path d="M50 36v-22" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="12" r="11" fill="${v ? '#4fbf86' : '#ff5a4d'}" ${cs(4)}/></g></svg>`;
const CEN_BOTAO = `<svg class="cenarte" viewBox="0 0 100 72" aria-hidden="true"><path d="M16 50v8q0 8 34 8t34-8v-8z" fill="#c9d6d1" ${cs(4)}/><ellipse cx="50" cy="50" rx="34" ry="10" fill="#eef3f0" ${cs(4)}/><g class="cendomo"><path d="M24 47q0-37 26-37t26 37q-10 7-26 7t-26-7z" fill="#ff5a4d" ${cs(4)}/><path d="M33 34q3-13 14-15" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></g></svg>`;
const cenAng = (v) => v * 50 - 125;
const CEN_NUM = [0, 1, 2, 3, 4, 5].map((n) => { const a = (cenAng(n) * Math.PI) / 180; return [n, (50 + 41 * Math.sin(a)).toFixed(1), (46 - 37 * Math.cos(a) + 5).toFixed(1)]; });
const cenRoda = (v, ang) => `<svg class="cenarte cenroda" viewBox="0 0 100 80" aria-hidden="true">${CEN_NUM.map(([n, x, y]) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${n === v ? 21 : 15}" fill="${n === v ? '#b0151d' : CI}">${n}</text>`).join('')}<g class="cengiro" style="--a:${ang.toFixed(0)}deg"><path d="M50 17l5 6 8 0 3 7 7 4-2 8 4 6-6 6-1 8-8 1-6 6-6-3-8 2-5-6-8-2 0-8-6-6 4-6-2-8 7-4 3-7 8 0z" transform="translate(5 4.600) scale(.9)" fill="#ffc83d" ${cs(4)}/><path d="M50 44V25" ${cs(8)}/><path d="M50 44V26" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g></svg>`;

/* ---------- o que mudou aqui, antes de o servidor saber ---------- */
let cenQ = 0;
const cenLoc = new Map(), cenEspera = new Map(); // controle -> { v, q, em }; controle -> envio marcado
let cenG = null; // a roda que está sendo girada
const cenAchei = (id) => S.st?.painel?.find((c) => c.id === id);
function cenVal(c) {
  const s = S.st, l = cenLoc.get(c.id);
  if (cenG?.id === c.id) return cenG.v;
  if (!l || l.fase !== s.phase) return c.v;
  return s.phase === 'cen_pronto' || (l.q > (s.toque || 0) && performance.now() - l.em < 2500) ? l.v : c.v; // mensagem perdida: em 2,5 s volta ao que o servidor sabe
}
function cenManda(c, v) {
  if (cenTravado()) return cenLoc.delete(c.id);
  const l = { v, q: cenQ = Math.max(Date.now(), cenQ + 1), em: performance.now(), fase: S.st.phase };
  cenLoc.set(c.id, l); S.cenUlt = c.id;
  if (S.st.phase !== 'cen_joga') return; // antes de começar, é só treino
  tell({ t: 'cen_mexe', c: c.id, v, q: l.q });
  setTimeout(() => { if (cenLoc.get(c.id) === l) { cenLoc.delete(c.id); if (S.st?.phase === 'cen_joga') render(); } }, 2600);
}

/* ---------- peças ---------- */
const CEN_COZ = [['Cozinha da Vó', '#ff9dba'], ['Cozinha do Tio', '#8fd0f0'], ['Cozinha da Laje', '#ffc83d']];
function cenControle(c, i, vivo) {
  const v = cenVal(c), g = cenG?.id === c.id, dica = c.tipo === 'chave' ? c.verbos[v ? 1 : 0] : c.tipo === 'botao' ? c.verbos[0] : 'Gire ou toque';
  const diz = c.tipo === 'roda' ? `${c.nome}, em ${v}` : `${dica} ${c.art} ${c.nome}`, longa = Math.max(...c.nome.split(/[\s-]/).map((p) => [...p].length)) > 10;
  return `<li data-key="c${c.id}" style="--i:${i}"><button class="cenctl ${c.tipo} ${v ? 'on' : ''} ${g ? 'gira' : ''}" ${vivo ? `data-cen="${c.id}"` : 'tabindex="-1"'} aria-label="${diz}">${c.tipo === 'chave' ? cenChave(v) : c.tipo === 'botao' ? CEN_BOTAO : cenRoda(v, g ? cenG.ang : cenAng(v))}<b class="${longa ? 'longa' : ''}">${esc(c.nome)}</b><small>${dica}</small></button></li>`;
}
function cenPainel(vivo) {
  const aviso = cenAviso();
  return `<ul class="cenpainel ${vivo ? '' : 'parado'} ${aviso ? 'travado' : ''}" data-key="painel" aria-label="Seus controles">${S.st.painel.map((c, i) => cenControle(c, i, vivo)).join('')}${aviso}</ul>`;
}
const cenBaldes = (n, max) => `<span class="cenbaldes" role="img" aria-label="${n} de ${max} baldes">${Array.from({ length: max }, (_, i) => `<i data-key="b${i}${i < n}">${cenBalde(i < n)}</i>`).join('')}</span>`;
function cenTopo() {
  const s = S.st, z = s.cozinhas[s.coz];
  const outras = s.cozinhas.length > 1 ? `<ul class="cenmini" data-key="mini">${s.cozinhas.map((o, i) => `<li class="${i === s.coz ? 'eu' : ''} ${o.caiu ? 'caiu' : ''}" style="--c:${CEN_COZ[i][1]}" aria-label="${CEN_COZ[i][0]}: ${o.caiu ? 'caiu' : o.salva ? 'salvou a ceia' : `nível ${o.nivel}, ${o.vida} baldes`}"><b>${CEN_COZ[i][0].split(' ').at(-1)}</b><span>${o.caiu ? 'Caiu' : o.salva ? 'Salva' : `N${o.nivel}`}</span>${o.caiu || o.salva ? '' : `${cenBalde(true)}<span>${o.vida}</span>`}</li>`).join('')}</ul>` : '';
  return `<div class="centopo" data-key="topo"><b class="cennivel">Nível ${z.nivel}</b>${cenBaldes(z.vida, s.vidas)}<span class="cenfeitos" aria-label="${s.feitos} de ${s.meta} ordens cumpridas">${s.feitos}/${s.meta}</span><p class="cenmeta"><i style="transform:scaleX(${(s.feitos / s.meta).toFixed(3)})"></i></p></div>${outras}`;
}

/* ---------- a comanda ---------- */
// O fim de cada prazo é medido uma vez por visão: redesenhar não devolve tempo. A barra corre sozinha, e uma visão nova não a faz pular
function cenPrazo(o, onde = 'cenO') {
  o.fimAt ??= performance.now() + o.ms;
  const a = S[onde];
  if (a?.n !== o.n || Math.abs(a.fim - o.fimAt) > 900) S[onde] = { n: o.n, k: (a?.k || 0) + 1, fim: o.fimAt, t: o.t, corrido: o.t - (o.fimAt - performance.now()) };
  return S[onde];
}
// com movimento reduzido a barra não corre: cada desenho já a põe no tamanho certo
function cenBarra(p) {
  if (!calm.matches) return `animation-duration:${p.t}ms;animation-delay:-${Math.max(0, p.corrido).toFixed(0)}ms`;
  const r = Math.max(0, Math.min(1, (p.fim - performance.now()) / p.t));
  return `transform:scaleX(${r.toFixed(3)});background:${r > 0.5 ? '#2f9e6b' : r > 0.25 ? '#f0a020' : '#d3222a'}`;
}
function cenComanda() {
  const o = S.st.ordem;
  if (!o) return `<div class="cenord vazia" data-key="o0"><p class="cennome" style="font-size:34px">Respire: já vem outra ordem.</p></div>`;
  const p = cenPrazo(o), selo = o.por === 'fez' ? '<em class="censelo boa">Cumprida!</em>' : o.por === 'venceu' ? '<em class="censelo ruim">Queimou!</em>' : o.por === 'troca' ? '<em class="censelo">Trocou!</em>' : '';
  const maior = innerHeight >= 700 ? 60 : innerHeight <= 600 ? (o.depois ? 30 : 44) : !o.depois ? 52 : S.st.cozinhas.length > 1 ? 40 : 46; // tela baixa: o nome em duas linhas e o número da roda precisam caber juntos
  return `<div class="cenord ${o.por}" data-key="o${o.n}" aria-live="assertive"><div class="cenprazo" role="timer" aria-label="Prazo da ordem"><i data-key="p${p.k}" style="${cenBarra(p)}"></i></div>
    <p class="cenverbo">${esc(o.antes)}</p><p class="cennome" style="font-size:${fit(o.nome, Math.min(innerWidth, 460) - 76, maior)}px">${esc(o.nome)}</p>${o.depois ? `<p class="cennum">${esc(o.depois)}</p>` : ''}${selo}</div>`;
}
if (typeof setInterval !== 'undefined') setInterval(() => { // com movimento reduzido, a barra anda de meio em meio segundo
  if (typeof S === 'undefined' || S.st?.phase !== 'cen_joga' || !calm.matches) return;
  for (const [q, p] of [['.cenprazo i', S.cenO], ['.centrava i', S.cenTv]]) { const i = p && $(`main:not(.bye) ${q}`); if (i) i.style.cssText = cenBarra(p); }
}, 500);
// mexi no que ninguém pediu: o meu painel para um instante
const cenTravado = () => { const t = S.st?.trava; return !!t && cenPrazo(t, 'cenTv').fim > performance.now(); };
function cenAviso() {
  if (!cenTravado()) return '';
  const p = S.cenTv;
  if (S.cenSoltaK !== p.k) { S.cenSoltaK = p.k; setTimeout(() => { if (S.st?.phase === 'cen_joga') render(); }, p.fim - performance.now() + 30); } // o servidor não avisa que destravou
  return `<li class="centrava" data-key="tv${p.k}" role="alert"><div><b>Ninguém pediu!</b><span>Painel travado. Espere um grito.</span><p><i style="${cenBarra(p)}"></i></p></div></li>`;
}

// acerto, erro, balde gasto e queda: cada um tem o próprio jeito de tremer
function cenSente() {
  const s = S.st, z = s.cozinhas[s.coz], a = S.cenV, k = rkey('') + s.coz;
  S.cenV = { k, n: s.ordem?.n, fez: s.fez, vida: z.vida, nivel: z.nivel, fim: z.caiu || z.salva, trava: s.trava?.n || 0 };
  if (a?.k !== k || z.nivel !== a.nivel || (z.caiu || z.salva) !== a.fim) S.cenBate = 0; // o clarão do balde perdido não atravessa para a tela seguinte
  if (a?.k !== k) return;
  if (s.fez > a.fez) { // cumpri a ordem de alguém
    const el = $(`main:not(.bye) [data-cen="${S.cenUlt}"]`), b = el?.getBoundingClientRect();
    buzz([25, 35, 70]);
    if (b) { sparks(b.x + b.width / 2, b.y + b.height / 3, 22); setTimeout(() => { const e = $(`main:not(.bye) [data-cen="${S.cenUlt}"]`); if (!e) return; const t = document.createElement('em'); t.className = 'cenboa'; t.textContent = 'Boa!'; t.style.cssText = `left:${b.x + b.width / 2}px;top:${b.y + 6}px`; document.body.append(t); setTimeout(() => t.remove(), 800); }); }
  }
  if (s.trava && s.trava.n !== a.trava) buzz([90, 40, 90]);
  if (z.caiu && !a.fim) return buzz([400, 90, 400]);
  if (z.salva && !a.fim) { buzz([60, 50, 60, 50, 240]); return confetti(); }
  if (z.nivel > a.nivel) { buzz([50, 50, 50, 50, 160]); return confetti(60); }
  if (z.vida < a.vida) { buzz(s.ordem?.por === 'venceu' && s.ordem.n !== a.n ? [180, 60, 180] : 110); S.cenBate = (S.cenBate || 0) + 1; } else if (s.ordem?.n !== a.n) buzz(s.ordem?.por === 'fez' ? 45 : 25);
}

/* ---------- telas ---------- */
const cenGente = (z) => z.ids.map(you);
function cenPlacar(fim) { // todas as cozinhas, para quem está só olhando e para o resultado
  const s = S.st, l = s.cozinhas.map((z, i) => ({ ...z, i })).filter((z) => z.ids.length);
  return `<ul class="cencoz" data-key="coz">${l.map((z) => `<li data-key="z${z.i}" class="${z.caiu ? 'caiu' : ''}" style="--c:${CEN_COZ[z.i][1]}"><div><b>${s.cozinhas.length > 1 ? CEN_COZ[z.i][0] : 'A cozinha'}</b><span>${z.salva ? 'Salvou a ceia!' : z.caiu ? `Caiu no nível ${z.nivel}` : `${fim ? 'Parou no' : 'Está no'} nível ${z.nivel}`}${fim && !z.salva ? ` (${z.feitos}/${z.meta})` : ''}</span></div>${z.salva || z.caiu ? '' : cenBaldes(z.vida, s.vidas)}<p>${z.ids.map((i) => orn(P(i), '', true)).join('')}</p></li>`).join('')}</ul>`;
}
function cenPronto() {
  const s = S.st, key = rkey('cenP'), z = s.cozinhas[s.coz], varias = s.cozinhas.length > 1;
  if (s.fora) return cenOlha(key + 'f');
  if (P(s.me).done) return main('sky', key + 'ok', `<h1 class="big q">Avental no lugar!</h1><p class="lead">${missing()} ${varias ? `Você está na ${CEN_COZ[s.coz][0]}, com ${lista(cenGente(z).filter((n) => n !== 'Você'))}.` : ''}</p>${crowd(inPlay())}`, force('Começar sem esperar'));
  return main('yellow', key, `<h1 class="big q cenp">Seu painel</h1><p class="lead cenl">${varias ? `<b>${CEN_COZ[s.coz][0]}.</b> ` : ''}Decore os nomes e teste os controles. Quando gritarem um deles, é com você.</p>${cenPainel(true)}`, btn('cenOk', 'Decorei!', 'data-key="ok"') + force('Começar sem esperar'), 'centela cenpronto');
}
function cenOlha(key) {
  const s = S.st, z = s.cozinhas[s.coz], t = !z ? 'A cozinha está pegando fogo' : z.salva ? 'Vocês salvaram a ceia!' : 'Sua cozinha caiu!';
  return main(!z ? 'sky' : z.salva ? 'green' : 'red', key, `<h1 class="big q">${t}</h1><p class="lead">${!z ? 'Você entra na próxima rodada. Enquanto isso, grite ordens que não existem.' : `${z.salva ? `Os ${s.niveis} níveis, inteirinhos.` : `Vocês chegaram ao nível ${z.nivel}.`} A rodada acaba quando a última cozinha parar.`}</p>${cenPlacar()}`, force('Encerrar a rodada'));
}
function cenJoga() {
  const s = S.st, z = s.cozinhas[s.coz];
  if (z) cenSente();
  if (!z || z.caiu || z.salva) return cenOlha(rkey('cenO') + (z ? z.salva : ''));
  const nivel = s.phase === 'cen_nivel', cai = 1 - z.vida / s.vidas;
  const meio = nivel ? `<div class="cenord cennovo" data-key="n${z.nivel}"><p class="cennome">Nível ${z.nivel}</p><p class="cenavisa">${z.nivel === 1 ? 'Grite a sua ordem. Escute a dos outros!' : `Painel novo! Agora são ${s.prazo} segundos por ordem.`}</p>${cron()}</div>` : cenComanda();
  return main('night', rkey('cenJ') + z.nivel, `${cenFogo(cai)}${cenTopo()}${meio}${cenPainel(!nivel)}<div class="cenbate" data-key="bate${S.cenBate || 0}" ${S.cenBate ? '' : 'hidden'}></div>`, nivel ? '' : force('Encerrar a rodada'), `centela ${z.vida === 1 ? 'fim' : ''}`);
}
function cenFim() {
  const s = S.st, key = rkey('cenF'), l = s.cozinhas.filter((z) => z.ids.length), varias = l.length > 1, minha = s.cozinhas[s.coz ?? s.cozinhas.findIndex((z) => z.ids.includes(s.me))], um = l[0];
  if (S.cenFimK !== key) { S.cenFimK = key; if (!l.some((z) => z.salva) && l.some((z) => z.caiu)) buzz([400, 90, 400]); else confetti(); }
  const boa = varias ? s.melhor.some((i) => s.cozinhas[i] === minha) : um.salva, m = s.melhor.map((i) => CEN_COZ[i][0]);
  const t = l.every((z) => z.salva) ? 'A ceia está salva!' : !varias ? um.caiu ? 'A cozinha caiu!' : 'Fogo apagado!' : m.length > 1 ? 'Empate no fogão!' : `${m[0]} foi mais longe!`;
  const sub = !varias ? um.salva ? `Vocês passaram os ${s.niveis} níveis. A vó está orgulhosa.` : `Vocês chegaram ao nível ${um.nivel}, com ${um.feitos} de ${um.meta} ordens dele cumpridas.` : 'Cada um ganha o nível da própria cozinha. Quem foi mais longe leva mais 3; no mesmo nível, valem as ordens cumpridas nele.';
  const conta = (o, z) => Math.max(0, ...z.ids.map((i) => o[i] || 0)), nomes = (ids) => ids.length < 4 ? lista(ids.map(you)) : ids.includes(s.me) ? `Você e mais ${ids.length - 1}` : `${ids.length} pessoas`;
  const nota = (nome, ponto, arte, quem, o, texto) => { // uma linha por cozinha
    const q = l.filter((z) => conta(o, z) && quem(z).length);
    return q.length ? `<li>${arte}<p><b>${nome}${ponto ? ' <em>+1</em>' : ''}</b>${q.map((z) => `<span>${varias ? `${CEN_COZ[s.cozinhas.indexOf(z)][0].split(' ').at(-1)}: ` : ''}${nomes(quem(z))}, ${texto(conta(o, z))}</span>`).join('')}</p></li>` : '';
  };
  const notas = nota('Mão na massa', 1, CEN_LUVA, (z) => z.mao, s.atendeu, (n) => n === 1 ? 'atendeu 1 pedido dos outros' : `${n} pedidos dos outros`)
    + nota('Goela de ouro', 1, CEN_GOELA, (z) => z.goela, s.grito, (n) => n === 1 ? '1 ordem cumprida' : `${n} ordens cumpridas`)
    + nota('Deixou queimar', 0, CEN_BRASA, (z) => z.ids.filter((i) => s.queima[i] === conta(s.queima, z)), s.queima, (n) => n === 1 ? '1 ordem vencida no painel' : `${n} ordens vencidas no painel`);
  const cr = Object.entries(s.cracha).filter(([i]) => P(i)).sort(([a], [b]) => (b === s.me) - (a === s.me));
  return main(boa ? 'green' : 'red', key, `${boa || um.salva ? '' : cenFogo(0.9)}<div class="stage tight">${cenPeru(boa && !(minha || um).caiu)}<h1 class="big pop" style="font-size:${fit(t, 330, 46)}px">${t}</h1><p class="lead">${sub}</p></div>
    ${prendaCard()}${varias ? `<h2>As cozinhas</h2>${cenPlacar(true)}` : ''}${notas ? `<ul class="cennotas">${notas}</ul>` : ''}
    ${cr.length ? `<h2>Sem bônus, com crachá</h2><ul class="cencracha">${cr.map(([i, t]) => `<li>${orn(P(i), '', true)}<p><b>${esc(t)}</b>${you(i)}</p></li>`).join('')}</ul>` : ''}
    <h2>Placar</h2>${scores()}`, onward(), 'result cenfim');
}
// o peru: dourado na travessa, ou carvão com fumaça
const cenPeru = (bom) => `<svg class="cenperu" viewBox="0 0 160 104" aria-hidden="true">${bom ? '<g fill="none" stroke="#ffe27a" stroke-width="6" stroke-linecap="round"><path d="M22 34L10 24M138 34l12-10M80 12V2M46 18l-7-11M114 18l7-11"/></g>' : `<path class="cenfumo" d="M58 30q-12-10 0-18t0-14M84 24q-12-10 0-18t0-14M108 30q-12-10 0-18t0-14" fill="none" stroke="#c9d6d1" stroke-width="7" stroke-linecap="round"/>`}<ellipse cx="80" cy="88" rx="74" ry="13" fill="#fff" ${cs(4)}/><path d="M28 82q-6-46 46-50 50-2 58 34 2 12-8 16z" fill="${bom ? '#d98a3d' : '#3a3f42'}" ${cs(4)}/><path d="M100 82q-14-30 10-36 20-2 24 18l14-8q8-2 8 5t-8 6l-16 9q-10 8-32 6z" fill="${bom ? '#e9a75a' : '#4c5357'}" ${cs(4)}/><path d="M46 52q8-10 22-10" fill="none" stroke="${bom ? '#ffe0ae' : '#ff5a4d'}" stroke-width="5" stroke-linecap="round"/></svg>`;

/* ---------- toques: na hora em que o dedo encosta, com quantos dedos forem ---------- */
function cenToca(c, el) {
  const v = cenVal(c); buzz(14);
  if (c.tipo === 'chave') cenManda(c, v ? 0 : 1);
  else if (c.tipo === 'botao') { if (!calm.matches) el.animate([{ transform: 'none' }, { transform: 'scale(.93)' }, { transform: 'none' }], 170); cenManda(c, 1); cenLoc.delete(c.id); } else { // roda: um toque soma 1, e o valor viaja quando o dedo para, para não cumprir ordem só de passagem
    const n = (v + 1) % 6; cenLoc.set(c.id, { v: n, q: Infinity, em: performance.now(), fase: S.st.phase });
    clearTimeout(cenEspera.get(c.id));
    cenEspera.set(c.id, setTimeout(() => { cenEspera.delete(c.id); if (cenAchei(c.id) && cenG?.id !== c.id) { cenManda(c, n); render(); } }, 260));
  }
  render();
}
const cenPode = (alvo) => {
  const el = alvo.closest?.('main:not(.bye) [data-cen]'), c = el && cenAchei(Number(el.dataset.cen));
  if (!c) return null;
  if (lost) { toast('Reconectando, só um instante.'); return null; }
  if (cenTravado()) { buzz(40); return null; }
  return { el, c };
};
document.addEventListener('pointerdown', (e) => {
  if (e.button) return;
  const o = cenPode(e.target); if (!o) return;
  if (o.c.tipo !== 'roda') return cenToca(o.c, o.el);
  if (cenG) return;
  const b = $('.cenroda', o.el).getBoundingClientRect(), v = cenVal(o.c), pende = cenEspera.has(o.c.id); // pende: toques que ainda não viajaram
  clearTimeout(cenEspera.get(o.c.id)); cenEspera.delete(o.c.id);
  cenG = { id: o.c.id, dedo: e.pointerId, c: o.c, el: o.el, x: e.clientX, y: e.clientY, cx: b.x + b.width / 2, cy: b.y + b.height * 0.55, v, ang: cenAng(v), andou: false, pende };
  try { o.el.setPointerCapture(e.pointerId); } catch { /* o dedo já saiu */ }
});
document.addEventListener('pointermove', (e) => {
  const g = cenG; if (g?.dedo !== e.pointerId) return;
  if (!g.andou && Math.hypot(e.clientX - g.x, e.clientY - g.y) < 9) return;
  g.andou = true;
  // o ponteiro da roda aponta para o dedo, dentro do arco de 0 a 5
  g.ang = Math.max(-125, Math.min(125, (Math.atan2(e.clientX - g.cx, g.cy - e.clientY) * 180) / Math.PI));
  const v = Math.round((g.ang + 125) / 50);
  if (v !== g.v) { g.v = v; buzz(9); render(); } else $('.cengiro', g.el)?.style.setProperty('--a', `${g.ang.toFixed(0)}deg`);
});
function cenSolta(e) {
  const g = cenG; if (g?.dedo !== e.pointerId) return;
  cenG = null;
  if (!cenAchei(g.id)) return render(); // o painel trocou no meio do giro
  if (g.andou) { if (g.v !== g.c.v || cenLoc.has(g.id)) cenManda(g.c, g.v); render(); } else if (e.type === 'pointerup') cenToca(cenAchei(g.id), g.el); else { if (g.pende) cenManda(g.c, g.v); render(); } // o sistema tomou o dedo: o que já estava escolhido vale
}
addEventListener('pointerup', cenSolta); addEventListener('pointercancel', cenSolta);
document.addEventListener('click', (e) => { if (e.detail) return; const o = cenPode(e.target); if (o) cenToca(o.c, o.el); }); // teclado e leitor de tela

/* ---------- ligações com o app ---------- */
T_NOPACK.push('central'); // os controles servem para qualquer grupo
NEW_RESULTS.push('cen_fim');
Object.assign(NEW_SCREENS, { cen_pronto: cenPronto, cen_joga: cenJoga, cen_nivel: cenJoga, cen_fim: cenFim });
Object.assign(NEW_ACTS, { cenOk() { buzz([20, 40, 40]); tell({ t: 'cen_ok' }); } });
const CEN_RITMO = { tranquilo: ['Tranquilo', 'De 18 a 8 segundos por ordem, e 2 baldes de volta a cada nível. Bom para família e primeira vez.', 4], ligeiro: ['Ligeiro', 'De 12 a 5 segundos por ordem, e 1 balde de volta a cada nível. Para quem já pegou o jeito.', 3] };
NEW_OPTIONS.central = () => {
  const c = S.st.cfg, n = S.st.players.length, r = CEN_RITMO[c.cenRitmo];
  const ritmo = isHost() ? `<h2>Ritmo</h2><div class="modes chips" role="group" aria-label="Ritmo">${Object.entries(CEN_RITMO).map(([v, [t]]) => `<button data-key="cr${v}" data-a="opta" data-k="cenRitmo" data-v="${v}" aria-pressed="${c.cenRitmo === v}">${t}</button>`).join('')}</div>` : `<ul class="cfg"><li><span>Ritmo</span><b>${r[0]}</b></li></ul>`;
  return `${ritmo}<p class="note">${r[1]}</p><ul class="cfg">${stepper('cenRodadas', 'Rodadas', 1, 20)}</ul><p class="note">Cada rodada dura até uns ${r[2]} minutos. ${n > 8 ? `Com ${n} pessoas, são ${n > 16 ? 'três' : 'duas'} cozinhas disputando quem aguenta mais: sentem perto de quem está na sua.` : 'Até 8 pessoas, a mesa toda cuida da mesma cozinha.'} Liguem o som da garganta: aqui se joga gritando.</p>`;
};

const cenArtePainel = `<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M14 46Q10 22 26 6q0 14 10 18Q46 14 44 0q20 12 22 30 8-4 8-14 22 12 24 36z" fill="#ff5a4d" ${cs(4)}/><path d="M32 48q0-14 12-22 2 8 8 8 6-4 6-10 14 10 14 24z" fill="#ffe27a"/><rect x="8" y="44" width="104" height="68" rx="16" fill="#fffdf4" ${cs(4)}/><circle cx="36" cy="78" r="18" fill="#ffc83d" ${cs(4)}/><path d="M36 78l8-11" ${cs(5)}/><rect x="68" y="56" width="26" height="44" rx="13" fill="#c9d6d1" ${cs(4)}/><path d="M81 80V64" ${cs(6)}/><circle cx="81" cy="62" r="9" fill="#4fbf86" ${cs(4)}/></svg>`;
Object.assign(NEW_GAMES, {
  central: { name: 'Central de Comando', line: 'A ceia pega fogo, e o botão certo está na mão de outro.', art: cenArtePainel,
    how: ['Cada celular tem 4 controles de nome ridículo e uma ordem no alto, como “Ligue a Farofa Turbo”. Quase sempre o controle está com outra pessoa: grite!', 'Ouviu o nome de um controle seu? Mexa nele antes que a barra da ordem acabe. A alavanca muda com um toque, o botão é só apertar, e a roda gira de 0 a 5.', 'Ordem vencida gasta um balde de água. São 6 baldes. Sem nenhum, a cozinha cai.', 'Mexeu no que ninguém pediu? Seu painel trava uns segundos. Apertar tudo só piora!', 'A cada nível vem um painel novo, baldes de volta e menos tempo por ordem. São 8 níveis, no ritmo tranquilo ou no ligeiro.', 'A partir de 9 pessoas, a mesa se divide em cozinhas que disputam quem aguenta mais.'],
    pts: 'Cada um ganha o nível em que a própria cozinha chegou. Com mais de uma cozinha, a que for mais longe leva mais 3 por pessoa. Em cada cozinha, mais 1 para quem mais atendeu os outros e mais 1 para quem teve mais ordens cumpridas.' },
});
NEW_PAYS.central = 'alguém da cozinha que foi menos longe. Se a ceia se salvar, ninguém.';

const tCenCtl = (x, y, nome, arte) => `${tBox(x, y, 128, 96, '#fffdf4', 16)}<svg x="${x + 22}" y="${y + 4}" width="84" height="58" viewBox="0 0 100 72">${arte.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>${tText(nome, x + 64, y + 84, 16)}`;
const tCenFogo = (y, h) => `<svg x="0" y="${y}" width="320" height="${h}" viewBox="0 0 360 400" preserveAspectRatio="none">${CEN_FOGO.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
Object.assign(NEW_TUT, {
  central: (c) => [
    ['night', 'A ceia pegou fogo! Cada um cuida de 4 controles.', `${tCenFogo(150, 150)}${[['Farofa Turbo', cenChave(1)], ['Limão Nervoso', CEN_BOTAO], ['Fogo do Peru', cenRoda(3, cenAng(3))], ['Pão de Alface', CEN_BOTAO]].map(([n, a], i) => tPop(250 + i * 260, tCenCtl(i % 2 ? 168 : 24, i > 1 ? 118 : 10, n, a))).join('')}`],
    ['yellow', 'O botão da sua ordem está com outro. Grite!', `${tDoll(c[0], 4, 176, 110)}${tDoll(c[1], 206, 176, 110)}${tPop(250, `${tBox(14, 8, 292, 70, '#fff', 14)}${tText('Ligue a Farofa Turbo', 160, 53, 27)}`)}${tPop(1300, tSay(136, 104, 262, 'LIGUE A FAROFA!', 62))}`],
    ['sky', 'Ouviu um controle seu? Mexa rápido!', `${tDoll(c[1], 4, 150, 130)}${tPop(200, tSay(156, 8, 284, 'Fogo do Peru em 4!', 240))}${tOut(1700, tCenCtl(176, 120, 'Fogo do Peru', cenRoda(1, cenAng(1))))}${tPop(1700, tCenCtl(176, 120, 'Fogo do Peru', cenRoda(4, cenAng(4))))}${tPop(2300, tCard(240, 236, 118, 'Boa!', '#7ed3a8'))}`],
    ['red', 'Ordem vencida gasta um balde. Sem balde, a cozinha cai!', `${tCenFogo(96, 204)}${tBox(20, 14, 280, 74, '#fff', 16)}${[0, 1, 2, 3, 4, 5].map((i) => { const b = (v) => `<svg x="${32 + i * 44}" y="28" width="38" height="42" viewBox="0 0 30 32">${cenBalde(v).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`; return i < 3 ? b(true) : `${b(false)}${tOut(700 + (5 - i) * 600, b(true))}`; }).join('')}${tDoll(c[0], 30, 170, 110)}${tDoll(c[2], 180, 170, 110)}`],
  ],
});
