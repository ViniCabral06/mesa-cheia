'use strict';
/* Quem Matou o Mostarda?: telas do Casarão. Regras em casarao.js (raiz), mapa em tabuleiro.js, personagens em elenco.js. */
const SALA_ART = { // chão e móveis de cada cômodo, em 200 x 200
  cozinha: ['#ffd98a', `<path d="M14 58h84v44H14z" fill="#d3202a" ${cs(5)}/><circle cx="38" cy="58" r="13" fill="${CI}"/><circle cx="74" cy="58" r="13" fill="${CI}"/><path class="chama" d="M74 44q-9-10 0-20 9 10 0 20z" fill="#ff9f2e" ${cs(3)}/><path d="M24 80h64" ${cs(5)}/><path d="M124 26v24M146 26v32M168 26v24" ${cs(5)}/><circle cx="124" cy="58" r="10" fill="#5b6c75" ${cs(4)}/><path d="M138 58h16v18h-16z" fill="#cfd9de" ${cs(4)}/><circle cx="168" cy="58" r="10" fill="#5b6c75" ${cs(4)}/>`],
  fria: ['#c4ecff', `<path d="M110 22h70v82h-70z" fill="#fff" ${cs(5)}/><path d="M110 54h70M122 34v10M122 66v18" ${cs(5)}/><g class="neve" ${cs(5)}><path d="M52 24v48M31 36l42 24M73 36L31 60"/></g><path d="M22 104l9-20 11 20zM50 106l7-14 8 14z" fill="#9bd8f7" ${cs(4)}/>`],
  despensa: ['#f3c69a', `<path d="M16 26h112v78H16z" fill="#a8643a" ${cs(5)}/><path d="M16 64h112" ${cs(5)}/><path d="M26 42h18v22H26zM52 36h16v28H52zM96 44h20v20H96z" fill="#8fd86f" ${cs(4)}/><circle cx="82" cy="54" r="9" fill="#ffc83d" ${cs(4)}/><path d="M28 80h22v24H28zM60 84h18v20H60z" fill="#fff1c9" ${cs(4)}/><path d="M146 104q-8-44 16-44t18 44z" fill="#fff1c9" ${cs(5)}/><path d="M150 64h24" ${cs(6)}/>`],
  salao: ['#f7a8c4', `<circle cx="100" cy="24" r="17" fill="#fff" ${cs(5)}/><path class="disco" d="M86 24h28M100 8v32M90 13q8 11 0 22M110 13q-8 11 0 22" fill="none" ${cs(2.500)}/><path d="M24 104V62h44v42z" fill="${CI}" ${cs(5)}/><circle cx="46" cy="84" r="12" fill="#ffc83d" ${cs(4)}/><path d="M140 66h44M162 66v38M148 104h28" ${cs(6)}/><path d="M152 62V44h18v18z" fill="#8fd3f5" ${cs(4)}/>`],
  horta: ['#a9dd7c', `<path d="M14 82h112v24H14z" fill="#8a5230" ${cs(5)}/><path class="folha" d="M32 82q-14-20 0-34 14 14 0 34zM70 82q-14-20 0-34 14 14 0 34zM108 82q-14-20 0-34 14 14 0 34z" fill="#2f9a4f" ${cs(4)}/><path d="M144 104V72h32v32z" fill="#5bb7ec" ${cs(5)}/><path d="M176 82l18-16M144 78q-12 2-12 12" fill="none" ${cs(5)}/><circle cx="172" cy="30" r="15" fill="#ffc83d" ${cs(5)}/>`],
  adega: ['#c7a8ee', `<g ${cs(5)}><circle cx="44" cy="82" r="22" fill="#a8643a"/><circle cx="92" cy="82" r="22" fill="#a8643a"/><circle cx="68" cy="42" r="22" fill="#a8643a"/></g><g fill="#ffc83d" ${cs(3)}><circle cx="44" cy="82" r="7"/><circle cx="92" cy="82" r="7"/><circle cx="68" cy="42" r="7"/></g><path d="M136 104V58l7-12V28h12v18l7 12v46zM166 104V66l5-8V46h10v12l5 8v38z" fill="#d3202a" ${cs(5)}/>`],
};
const casaNome = (c) => SUSPEITO[c]?.nome || ARMA[c]?.nome || TAB.salas[c]?.nome || c;
const casaIcon = (c, h) => SUSPEITO[c] ? suspeito(c, h) : ARMA[c] ? arma(c) : `<svg class="salag" viewBox="0 0 200 120" aria-hidden="true"><rect x="4" y="4" width="192" height="112" rx="14" fill="${SALA_ART[c][0]}" ${cs(6)}/>${SALA_ART[c][1]}</svg>`;
const CASA_K = { s: S_IDS, c: Object.keys(TAB.salas), a: A_IDS }, CASA_T = { s: 'Quem', c: 'Onde', a: 'Arma' };
const CASA_SVG = (() => { // a planta: chão do corredor, cômodos, portas e a cena do crime
  const piso = TAB.corredor.map((n) => { const [x, y] = n.split(',').map(Number); return `<rect x="${x * 100 + 5}" y="${y * 100 + 5}" width="90" height="90" rx="14" fill="${(x + y) % 2 ? '#fff6df' : '#ffe9b8'}"/>`; }).join('');
  const salas = Object.entries(TAB.salas).map(([k, s]) => `<g transform="translate(${s.x * 100} ${s.y * 100})"><rect x="7" y="7" width="186" height="186" rx="20" fill="${SALA_ART[k][0]}" ${cs(9)}/><g transform="translate(0 6)">${SALA_ART[k][1]}</g>${s.tubo ? `<g transform="translate(${s.x ? 166 : 34} ${s.y ? 166 : 166})"><circle r="17" fill="#5b6c75" ${cs(5)}/><path d="M-9-6H9M-9 0H9M-9 6H9" stroke="#fff" stroke-width="3"/></g>` : ''}</g>`).join('');
  const portas = Object.values(TAB.salas).flatMap((s) => s.portas.map((p) => { const [x, y] = p.split(',').map(Number), h = y >= s.y && y < s.y + 2, px = h ? (x < s.x ? s.x * 100 + 7 : (s.x + 2) * 100 - 7) : x * 100 + 50, py = h ? y * 100 + 50 : y < s.y ? s.y * 100 + 7 : (s.y + 2) * 100 - 7; return `<rect x="${px - (h ? 9 : 28)}" y="${py - (h ? 28 : 9)}" width="${h ? 18 : 56}" height="${h ? 56 : 18}" rx="5" fill="#ffc83d" ${cs(5)}/>`; })).join('');
  const giz = `<g transform="translate(300 300)"><rect x="5" y="5" width="90" height="190" rx="18" fill="#8a2f3a" ${cs(6)}/><rect x="16" y="16" width="68" height="168" rx="10" fill="none" stroke="#ffc83d" stroke-width="4" stroke-dasharray="10 7"/><g transform="translate(72 42) rotate(88) scale(.76)">${vitima().replace('viewBox', 'width="168" height="116" viewBox')}</g></g>`;
  return `<svg class="planta" viewBox="0 0 700 800" aria-hidden="true"><rect x="-6" y="-6" width="712" height="812" rx="34" fill="#c98d4f"/>${piso}${salas}${portas}${giz}</svg>`;
})();
const casaLupa = `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M36 36l16 16" ${cs(11)}/><path d="M37 37l14 14" stroke="#d3202a" stroke-width="5" stroke-linecap="round"/><circle cx="25" cy="25" r="17" fill="#c4ecff" ${cs(5)}/><path d="M16 24q1-9 9-9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`;
const casaBanana = `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 22q-4 18-24 24 10 8 20 0 2 8 4 8t4-8q10 8 20 0-20-6-24-24z" fill="#ffd84d" ${cs(4)}/><path d="M27 10h6v14h-6z" fill="#a8643a" ${cs(3)}/></svg>`;
const casaDado = (n) => `<svg viewBox="0 0 60 60" aria-hidden="true"><rect x="5" y="5" width="50" height="50" rx="13" fill="#fff" ${cs(5)}/>${({ 0: [], 4: [[19, 19], [41, 19], [19, 41], [41, 41]], 5: [[19, 19], [41, 19], [30, 30], [19, 41], [41, 41]], 6: [[19, 17], [41, 17], [19, 30], [41, 30], [19, 43], [41, 43]] }[n] || []).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${CI}"/>`).join('')}${n ? '' : `<path d="M22 24q1-9 9-9t8 9q-1 6-9 9v5M30 46v1" fill="none" ${cs(6)}/>`}</svg>`;

/* onde cada peça fica, em centésimos de casa */
function casaLugar(no, k, total, peao) {
  const s = TAB.salas[no];
  if (!s) { const [x, y] = no.split(',').map(Number); return [x * 100 + 50, y * 100 + 50]; }
  const passo = Math.min(52, 150 / Math.max(1, total));
  return [s.x * 100 + 100 + (k - (total - 1) / 2) * passo, s.y * 100 + (peao ? 152 : 82)];
}
function casaLugares() {
  const s = S.st, por = {}, out = {};
  for (const i in s.pos) (por[s.pos[i]] ||= []).push(i);
  for (const no in por) por[no].forEach((i, k) => { out[i] = casaLugar(no, k, por[no].length, true); });
  return out;
}
function casaAnima() { // peões pulam de casa em casa quando alguém anda
  const s = S.st; if (!s?.trilha || S.show) return;
  const id = `${s.code}${s.game}`, novo = S.casN?.id !== id, visto = novo ? Infinity : S.casN.n, max = Math.max(novo ? 0 : S.casN.n, 0, ...Object.values(s.trilha).map((t) => t.n));
  const base = document.querySelector('#app > main:not(.bye) .casa'); if (!base) return;
  S.casN = { id, n: max };
  if (calm.matches) return;
  const w = base.clientWidth / 700, fim = casaLugares();
  for (const i in s.trilha) {
    const t = s.trilha[i]; if (t.n <= visto || t.c.length < 2 || !fim[i]) continue;
    const el = base.querySelector(`[data-peao="${i}"]`); if (!el) continue;
    const pts = [...t.c.slice(0, -1).map((n) => casaLugar(n, 0, 1, true)), fim[i]], kf = [];
    pts.forEach(([x, y], k) => {
      const dx = (x - fim[i][0]) * w, dy = (y - fim[i][1]) * w;
      kf.push({ transform: `translate(${dx}px,${dy}px) scale(1.12,.88)`, offset: k / (pts.length - 1) });
      if (k < pts.length - 1) { const [a, b] = pts[k + 1]; kf.push({ transform: `translate(${((x + a) / 2 - fim[i][0]) * w}px,${((y + b) / 2 - fim[i][1]) * w - 12}px) scale(.92,1.1)`, offset: (k + 0.5) / (pts.length - 1) }); }
    });
    kf.push({ transform: 'none', offset: 1 });
    el.animate(kf, { duration: Math.min(1500, pts.length * 210), easing: 'linear' });
    if (i === s.me) t.c.forEach((_, k) => k && setTimeout(() => buzz(8), k * 190));
  }
}
function casaTab(alvos) { // o tabuleiro; alvos: aonde este celular pode ir agora
  const s = S.st, lug = casaLugares(), pc = (v, t) => (v / t * 100).toFixed(2), por = {};
  queueMicrotask(casaAnima);
  for (const k in s.npc) (por[s.npc[k]] ||= []).push(k);
  const npc = Object.entries(por).flatMap(([no, l]) => l.map((k, n) => { const [x, y] = casaLugar(no, n, l.length); return `<i class="npc" data-key="n${k}" style="left:${pc(x, 700)}%;top:${pc(y, 800)}%;--d:${S_IDS.indexOf(k)}">${suspeito(k)}</i>`; })).join('');
  const nomes = Object.entries(TAB.salas).map(([k, r]) => { const ok = alvos?.[k]; return `<button class="sala ${ok ? 'vai' : ''}" data-key="r${k}" data-a="casVai" data-v="${k}" ${ok ? '' : 'disabled'} style="left:${pc(r.x * 100, 700)}%;top:${pc(r.y * 100, 800)}%"><b>${r.nome}</b></button>`; }).join('');
  const lupas = s.lupas.map((l) => { const [x, y] = casaLugar(l); return `<button class="lupa ${alvos?.[l] ? 'vai' : ''}" data-key="l${l}" data-a="casVai" data-v="${l}" aria-label="Lupa" ${alvos?.[l] ? '' : 'disabled'} style="left:${pc(x, 700)}%;top:${pc(y, 800)}%">${casaLupa}</button>`; }).join('');
  const cascas = s.casca.map((c) => { const r = TAB.salas[c]; return `<i class="casca" data-key="b${c}" style="left:${pc(r.x * 100 + 168, 700)}%;top:${pc(r.y * 100 + 110, 800)}%">${casaBanana}</i>`; }).join('');
  const peoes = Object.keys(s.pos).sort((a, b) => (a === s.me) - (b === s.me)).map((i) => `<i class="peao ${i === s.me ? 'eu' : ''} ${s.lacres[i] ? 'lac' : ''}" data-key="p${i}" data-peao="${i}" style="left:${pc(lug[i][0], 700)}%;top:${pc(lug[i][1], 800)}%">${orn(P(i))}</i>`).join('');
  return `<div class="casa ${alvos ? 'escolhe' : ''}" data-key="casa">${CASA_SVG}${nomes}${npc}${cascas}${lupas}${peoes}</div>`;
}

/* ---------- caderno ---------- */
function casaLocal() {
  const id = `${S.st.code}${S.st.game}`;
  if (S.cas?.id !== id) { const g = store.get('caso2'); S.cas = { id, aba: 'casa', pega: {}, lac: {}, acusa: false, risco: g?.id === id ? g.risco : {} }; }
  return S.cas;
}
const casaSabe = (c) => { const v = S.st.seen?.[c]; return v === 'eu' ? 'na sua mão' : v === 'saiu' ? 'na mesa' : v ? P(v) ? nomeF(v) : 'vista' : ''; };
function casaGrade(k, acao, sel) {
  const D = casaLocal();
  return `<div class="cgrade k-${k}" data-key="g${k}${acao}">${CASA_K[k].map((c) => { const w = casaSabe(c), q = D.risco[c]; return `<button data-a="${acao}" data-k="${k}" data-v="${c}" class="${w ? 'x' : q ? 'q' : ''}" ${sel === undefined ? '' : `aria-pressed="${sel === c}"`}>${casaIcon(c)}<b>${SUSPEITO[c]?.curto || ARMA[c]?.curto || casaNome(c)}</b>${w ? `<small>${w}</small>` : ''}</button>`; }).join('')}</div>`;
}
function casaCaderno() {
  const s = S.st, resta = (k) => CASA_K[k].filter((c) => !s.seen[c]).length;
  const linha = (o, i) => `<li data-key="h${s.log.length - i}"><p>${nomeF(o.by)}: <b>${casaNome(o.s)}</b>, ${TAB.salas[o.c].nome}, <b>${casaNome(o.a)}</b>.</p><p><b>${o.who ? `${nomeF(o.who)} mostrou uma carta.` : 'Ninguém tinha nenhuma!'}</b>${o.who && o.pulou?.length ? ` Não ${o.pulou.length > 1 ? 'tinham' : 'tinha'}: ${o.pulou.map(nomeF).join(', ')}.` : ''}</p></li>`;
  return `<p class="note" data-key="cn">O que está riscado não é do crime. Toque para marcar uma suspeita.</p>${['s', 'c', 'a'].map((k) => `<h2>${CASA_T[k]}: ${resta(k) === 1 ? 'só sobrou uma!' : `restam ${resta(k)}`}</h2>${casaGrade(k, 'casRisca')}`).join('')}${s.log.length ? `<h2>O que já perguntaram</h2><ul class="lorotas dlog">${s.log.map(linha).join('')}</ul>` : ''}`;
}
const casaAbas = () => { const D = casaLocal(); return `<div class="tabs ctabs" data-key="abas" role="tablist" style="--n:2">${[['casa', 'Casarão'], ['cad', 'Caderno']].map(([k, t]) => `<button role="tab" data-a="casAba" data-k="${k}" aria-selected="${D.aba === k}">${t}</button>`).join('')}</div>`; };
const casaTopo = (t) => `${cron()}${t ? `<h1 class="big q ctit">${t}</h1>` : ''}`;
const casaLacres = () => { const l = Object.keys(S.st.lacres); return l.length ? `<p class="note mid" data-key="lacs">${l.length === 1 ? `${nomeF(l[0])} já lacrou a acusação!` : `${l.length} já lacraram a acusação!`}</p>` : ''; };

/* ---------- telas ---------- */
function casaAcusa(voltar) {
  const D = casaLocal(), ok = ['s', 'c', 'a'].every((k) => D.lac[k]), arm = S.arm === 'casLacra';
  return main('red', rkey('cL'), `${cron()}<h1 class="big q">${voltar ? 'Acusação final' : 'Hora de acusar!'}</h1><p class="lead">Fica lacrada até o fim, e não dá para mudar. Cada acerto vale 2.</p>${['s', 'c', 'a'].map((k) => `<h2>${CASA_T[k]}</h2>${casaGrade(k, 'casLac', D.lac[k] || '')}`).join('')}`,
    btn('casLacra', !ok ? 'Escolha quem, onde e a arma' : arm ? 'Toque de novo para lacrar' : 'Lacrar a acusação', ok ? '' : 'disabled') + (voltar ? '<button class="link" data-a="casAcusa">Voltar</button>' : force('Abrir o envelope')));
}
function casaAnda() {
  const s = S.st, D = casaLocal(), eu = !s.fora && s.pos[s.me], key = rkey('cA');
  if (eu && D.acusa && !s.lacre) return casaAcusa(true);
  if (D.aba === 'cad' && eu) return main('sky', key, `${casaTopo('')}${casaAbas()}${casaCaderno()}`, eu && !s.perg && !s.lacre ? `<button class="btn" data-a="casAba" data-k="casa">Voltar para jogar</button>${casaLink()}` : s.lacre ? '' : casaLink());
  if (!eu) return main('sky', key, `${casaTopo('')}${casaTab()}`, force('Fechar a rodada'));
  if (s.lacre) return main('sky', key, `${casaTopo('Acusação lacrada')}${casaAbas()}${casaTab()}`, `<p class="waiting">${missing()}</p>${force('Fechar a rodada')}`);
  if (s.perg) return main('sky', key, `${casaTopo(s.achou ? s.achou === 'nada' ? 'A lupa não achou nada' : 'Você achou uma pista!' : 'Pergunta feita!')}${casaAbas()}${s.achou && s.achou !== 'nada' ? `<div class="cachou" data-key="ach">${casaIcon(s.achou)}<p><b>${casaNome(s.achou)}</b> é inocente. Já risquei no caderno.</p></div>` : ''}${casaTab()}`, `<p class="waiting">${missing()}</p>${casaLink()}${force('Fechar a rodada')}`);
  const sala = TAB.salas[s.pos[s.me]];
  if (s.foi && sala && !(S.casEspera > performance.now())) {
    const p = D.pega, ok = p.s && p.a;
    return main('yellow', key, `${casaTopo(`Quem foi, e com o quê?`)}${casaAbas()}${s.tombo ? `<p class="ctombo" data-key="tb">${casaBanana}<span>Você escorregou na casca de ${nomeF(s.tombo.dono)}, que viu uma carta sua!</span></p>` : ''}<p class="note conde" data-key="onde">O lugar da pergunta é onde você está: <b>${sala.nome}</b>.</p><div class="cperg" data-key="cpg">${casaGrade('s', 'casPega', p.s || '')}${casaGrade('a', 'casPega', p.a || '')}</div>`,
      btn('casPerg', ok ? 'Perguntar' : !p.s ? 'Escolha quem' : 'Escolha a arma', ok ? '' : 'disabled') + (s.temCasca ? `<button class="link" data-key="bn" data-a="casCasca">Armar uma casca de banana aqui</button>` : ''));
  }
  const alvos = s.dado && !s.foi ? { ...TAB.alcance(s.pos[s.me], s.dado), [s.pos[s.me]]: null } : null;
  const t = !s.dado ? 'Role o dado para andar' : !s.foi ? 'Toque aonde quer ir' : 'Andando…';
  return main('sky', key, `${casaTopo(t)}${casaAbas()}${casaTab(alvos)}`, !s.dado ? `<button class="btn cdado" data-key="dd" data-a="casDado">${casaDado(0)}<span>Rolar o dado</span></button>` : `<div class="cdado saiu" data-key="ds${s.vez}">${casaDado(s.dado)}<p><b>${s.dado} passos.</b> ${s.foi ? '' : 'Cômodo: pergunte. Lupa: pista na hora.'}</p></div>`);
}
function casaMostra() {
  const s = S.st, q = s.pede[0], key = rkey('cM');
  if (!q) return main('sky', key, `${casaTopo('Estão escolhendo o que mostrar')}${casaTab()}`, `<p class="waiting">${missing()}</p>${force('Seguir sem esperar')}`);
  return main('pink', key + q.by, `${casaTopo(`Mostre uma carta para ${nomeF(q.by)}`)}<p class="lead">Só ${nomeF(q.by)} vai ver. Prefira uma que ${P(q.by).g === 'f' ? 'ela' : 'ele'} já conheça!</p><div class="cmostra">${q.opts.map((c) => `<button data-a="casMostra" data-by="${q.by}" data-v="${c}">${casaIcon(c)}<b>${casaNome(c)}</b></button>`).join('')}</div>`);
}
const casaCarta = (c, t) => `<div class="cflip" data-key="cf${c}"><div class="cf-in"><div class="cf-v">?</div><div class="cf-f">${casaIcon(c)}<b>${casaNome(c)}</b></div></div></div><p class="lead mid depoisf">${t}</p>`;
function casaPista() {
  const s = S.st, D = casaLocal(), key = rkey('cP') + s.vez, q = s.minha, pr = P(s.me).done, T = { s: 'era um suspeito', c: 'era um lugar', a: 'era uma arma' };
  if (s.fora) return outside(key);
  if (D.acusa && !s.lacre) return casaAcusa(true);
  if (D.aba === 'cad') return main('sky', key + 'c', `${casaTopo('')}${casaAbas()}${casaCaderno()}`, casaPronta(pr));
  const cena = !q ? '' : `<div class="ccena" data-key="cen">${suspeito(q.s, q.who ? 'desc' : 'susto')}<div class="balao"><b>“${SUSPEITO[q.s].fala}”</b><small>${SUSPEITO[q.s].nome}, ${SUSPEITO[q.s].papel}</small></div></div>`;
  const nada = q && !q.who ? [q.s, q.c, q.a].every((c) => !s.seen[c]) : false;
  const res = !q ? s.achou && s.achou !== 'nada' ? casaCarta(s.achou, 'A lupa provou: é inocente!') : '<p class="lead">Você não perguntou nesta rodada.</p>'
    : q.card ? casaCarta(q.card, `${nomeF(q.who)} mostrou para você: não é do crime.`) : `<div class="cquente" data-key="cq"><b>Ninguém tem essas cartas!</b><p>${nada ? 'Pista quente: pode ser exatamente isso!' : 'Mas você já conhecia uma delas.'}</p></div>`;
  const nova = [...(s.tombo ? [`<li class="nova">Você escorregou, e ${nomeF(s.tombo.dono)} viu <b>${casaNome(s.tombo.card)}</b>.</li>`] : []), ...s.pegos.map((p) => `<li class="nova">${nomeF(p.i)} escorregou na sua casca, e você viu: <b>${casaNome(p.card)}</b>.</li>`), ...s.escuta.map((e) => `<li class="nova">Você escutou atrás da porta: a carta que ${nomeF(e.who)} mostrou para ${nomeF(e.by)} ${T[e.tipo]}.</li>`)];
  const extra = [...s.mostrei.map((m) => `<li>Você mostrou <b>${casaNome(m.card)}</b> para ${nomeF(m.by)}.</li>`), ...s.caidos.filter((i) => i !== s.me && !s.pegos.some((p) => p.i === i)).map((i) => `<li>${nomeF(i)} escorregou numa casca de banana!</li>`)];
  const outros = s.qs.filter((o) => o.by !== s.me);
  return main('yellow', key, `${casaTopo('')}${casaAbas()}${nova.length ? `<ul class="provas curta" data-key="nv">${nova.join('')}</ul>` : ''}${cena}${res}${casaLacres()}${extra.length ? `<ul class="provas curta" data-key="ex">${extra.join('')}</ul>` : ''}${outros.length ? `<h2>O resto da casa</h2><ul class="provas curta" data-key="ot">${outros.map((o) => `<li>${nomeF(o.by)}: ${SUSPEITO[o.s].curto}, ${TAB.salas[o.c].nome}, ${casaNome(o.a)}. <b>${o.who ? `${nomeF(o.who)} mostrou.` : 'Ninguém tinha!'}</b></li>`).join('')}</ul>` : ''}`, casaPronta(pr));
}
const casaPronta = (pr) => (pr ? `<p class="waiting">${missing()}</p>${force('Seguir sem esperar')}` : btn('casPronto', 'Próxima rodada')) + casaLink();
function casaLink() { return S.st.lacre ? '' : '<button class="link" data-key="lac" data-a="casAcusa">Já sei quem foi! Acusar</button>'; }
function casaVoz() { // interrogatório: a pessoa responde em voz alta, no papel do suspeito
  const s = S.st, z = s.voz, eu = z.by === s.me, key = rkey('cZ') + s.vez, B = SUSPEITO[z.s], fim = s.phase === 'cas_vozr';
  const cara = `<div class="cvoz ${fim ? '' : 'papo'}" data-key="cv">${suspeito(z.s, fim ? z.ok ? '' : 'culpa' : 'desc')}<div class="cdupla">${orn(P(z.by))}</div></div>`;
  if (fim) return main(z.ok ? 'green' : 'red', key + 'r', `<div class="stage tight">${cara}<h1 class="big pop">${z.ok ? 'A mesa acreditou!' : 'Ninguém engoliu essa!'}</h1><p class="lead">${z.ok ? eu ? z.card ? `Prêmio: <b>${casaNome(z.card)}</b> é inocente. Já risquei no caderno.` : 'Você já conhece todas as cartas da mesa!' : `${nomeF(z.by)} ganhou uma pista secreta.` : `${B.nome} continua na lista.`}</p></div>`, force('Seguir'));
  const q = `<div class="balao cperga" data-key="cq"><small>O delegado pergunta:</small><b>“${z.p}”</b></div>`;
  if (eu) return main('yellow', key, `${cron()}<h1 class="big q">Você é ${B.nome}!</h1>${cara}${q}<p class="lead">Responda em voz alta, com a voz ${B.g === 'f' ? 'dela' : 'dele'}. Se a mesa acreditar, você ganha uma pista.</p>`, `<p class="waiting">${z.n ? `${z.n} já votaram` : 'A mesa vota depois de ouvir'}</p>${force('Fechar a votação')}`);
  return main('pink', key, `${cron()}<h1 class="big q">${nomeF(z.by)} é ${B.nome}!</h1>${cara}${q}${s.fora ? '' : `<div class="sides duel par" role="group" aria-label="Seu voto">${[['s', 'Acredito'], ['n', 'Mentira!']].map(([v, t]) => `<button data-a="casVoz" data-v="${v}" aria-pressed="${z.meu === v}">${t}</button>`).join('')}</div><p class="note mid">Votar com a maioria vale 1 ponto.</p>`}`, force('Fechar a votação'));
}
function casaFinal() {
  const s = S.st;
  if (s.fora) return outside(rkey('cF'));
  if (s.lacre) return main('night', rkey('cF'), `${cron()}<h1 class="big q">Acusação lacrada</h1><div class="cfila">${S_IDS.map((k) => suspeito(k, 'desc')).join('')}</div><p class="lead">${missing()}</p>`, force('Abrir o envelope'));
  const D = casaLocal();
  if (D.aba === 'cad') return main('sky', rkey('cFc'), `${cron()}${casaAbas()}${casaCaderno()}`, '<button class="btn" data-a="casAba" data-k="casa">Voltar para a acusação</button>');
  return casaAcusa(false).replace('<h1', '<button class="link" data-key="vc" data-a="casAba" data-k="cad">Ver o caderno</button><h1');
}
function casaFim() {
  const s = S.st, key = rkey('cX'), c = s.crime, S1 = SUSPEITO[c.s];
  if (S.suspense) return main('night', key + 's', `<div class="crevela" style="--n:${S_IDS.indexOf(c.s)}"><h1 class="big q">O envelope diz…</h1><div class="cduas"><div class="cflip" style="--t:700ms"><div class="cf-in"><div class="cf-v">?</div><div class="cf-f">${casaIcon(c.c)}<b>${casaNome(c.c)}</b></div></div></div><div class="cflip" style="--t:1700ms"><div class="cf-in"><div class="cf-v">?</div><div class="cf-f">${casaIcon(c.a)}<b>${casaNome(c.a)}</b></div></div></div></div>
    <div class="cpolicia">${S_IDS.map((k, i) => `<i class="${k === c.s ? 'foi' : ''}" style="--i:${i}">${suspeito(k, 'susto', 'antes')}${k === c.s ? suspeito(k, 'culpa', 'pego') : ''}</i>`).join('')}</div><p class="lead mid cculp">Foi ${S1.nome}!</p></div>`);
  const ids = Object.keys(s.palpites).sort((a, b) => s.ok[b] - s.ok[a]);
  return main('green', key, `<div class="stage tight">${RAYS}<div class="cculpado">${suspeito(c.s, 'culpa')}</div><h1 class="big pop" style="font-size:${fit(S1.nome, 330, 52)}px">${S1.nome}</h1><p class="lead">${TAB.salas[c.c].nome}, com ${ARMA[c.a].nome}. ${s.win ? `${nomeF(s.win)} ${s.win === s.me ? 'resolveu' : 'resolveu'} o caso!` : 'Ninguém acertou tudo.'}</p></div>
    <h2>As acusações</h2><ul class="cpalp">${ids.map((i) => `<li>${orn(P(i))}<em>${nomeF(i)}</em><span>${['s', 'c', 'a'].map((k) => `<b class="${s.palpites[i][k] === c[k] ? 'ok' : ''}">${s.palpites[i][k] ? SUSPEITO[s.palpites[i][k]]?.curto || ARMA[s.palpites[i][k]]?.curto || casaNome(s.palpites[i][k]) : '?'}</b>`).join('')}</span></li>`).join('')}</ul>${prendaCard()}<h2>Placar</h2>${scores()}`, onward(), 'result');
}
const casaVelho = () => main('sky', rkey('cV'), '<h1 class="big q">O caso mudou de casa</h1><p class="lead">Este jogo ganhou um tabuleiro novo. Quem comanda a sala começa o caso de novo.</p>', force('Começar o caso'));

Object.assign(NEW_SCREENS, { cas_anda: casaAnda, cas_mostra: casaMostra, cas_pista: casaPista, cas_final: casaFinal, cas_voz: casaVoz, cas_vozr: casaVoz, det_fim: casaFim, det_vez: casaVelho, det_refuta: casaVelho, det_mostra: casaVelho, det_final: casaVelho });
Object.assign(NEW_ACTS, {
  casAba(d) { buzz(8); casaLocal().aba = d.k; scrollTo(0, 0); },
  casDado() { buzz([20, 40, 20, 40, 40]); casaLocal().pega = {}; tell({ t: 'casDado' }); },
  casVai(d) { const s = S.st, c = TAB.alcance(s.pos[s.me], s.dado || 0)[d.v]; if (!c || s.foi) return; buzz(16); const ms = c.length > 1 ? Math.min(1500, c.length * 210) + 350 : 0; S.casEspera = performance.now() + ms; setTimeout(render, ms + 40); tell({ t: 'casVai', to: d.v, lupa: !TAB.salas[d.v] }); },
  casPega(d) { buzz(10); casaLocal().pega[d.k] = d.v; },
  casPerg() { const p = casaLocal().pega; buzz(20); tell({ t: 'casPerg', s: p.s, a: p.a }); },
  casCasca() { buzz([15, 30, 15]); tell({ t: 'casCasca' }); toast('Casca armada! Quem escorregar mostra uma carta para você.'); },
  casMostra(d) { buzz(16); tell({ t: 'casMostra', by: d.by, card: d.v }); },
  casPronto() { buzz(12); casaLocal().aba = 'casa'; tell({ t: 'casPronto' }); },
  casAcusa() { const D = casaLocal(); buzz(12); S.arm = null; D.acusa = !D.acusa; scrollTo(0, 0); },
  casLac(d) { buzz(10); S.arm = null; const D = casaLocal(); D.lac[d.k] = d.v; tell({ t: 'casRasc', ...D.lac }); },
  casVoz(d) { buzz(14); tell({ t: 'casVoz', v: d.v }); },
  casLacra() { if (!armed('casLacra')) return; const D = casaLocal(); buzz([30, 40, 60]); tell({ t: 'casLacra', ...D.lac }); D.acusa = false; },
  casRisca(d) { if (S.st.seen?.[d.v]) return; buzz(8); const D = casaLocal(); D.risco[d.v] = !D.risco[d.v]; store.set('caso2', { id: D.id, risco: D.risco }); },
});
Object.assign(NEW_GAMES.detetive, {
  line: 'Ande pelo Casarão, pergunte e descubra o culpado.', art: artF(`<g transform="translate(14 4) scale(1.42)">${SUSPEITO.cebola.d('')}</g>`),
  how: ['Mataram o Mostarda. O jogo esconde três cartas: quem foi, onde e com que arma. As outras são inocentes, e cada um recebe algumas.', 'Todos jogam ao mesmo tempo. Role o dado e ande: num cômodo, você pergunta sobre um suspeito e uma arma naquele lugar. Se alguém tiver uma dessas cartas, mostra só para você.', 'Parar numa lupa risca uma carta inocente na hora, mas você fica sem perguntar. Quem está no mesmo cômodo escuta parte da resposta. E cada um tem uma casca de banana: quem escorregar nela mostra uma carta a você.', 'Três vezes por partida tem interrogatório: alguém vira um suspeito e responde em voz alta. Se a mesa acreditar, ganha uma pista.', 'Quando souber, lacre a acusação. São até 6 rodadas, e tudo acaba antes se metade da mesa lacrar.'],
  pts: 'Cada acerto da acusação vale 2: quem, onde e arma. Os três certos valem mais 3, e o primeiro a lacrar certo ganha mais 2. No interrogatório, votar com a maioria vale 1.',
});
NEW_PAYS.detetive = 'quem errou mais na acusação.';
const tSusp = (id, x, y, w, h) => `<svg x="${x}" y="${y}" width="${w}" height="${w * 1.14}" viewBox="-4 -4 128 146">${SUSPEITO[id].d(h || '')}</svg>`, tArm = (id, x, y, w) => `<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="-2 -4 100 100">${ARMA[id].d}</svg>`, tSala = (id, x, y, w) => `<svg x="${x}" y="${y}" width="${w}" height="${w * 0.6}" viewBox="0 0 200 120"><rect x="4" y="4" width="192" height="112" rx="14" fill="${SALA_ART[id][0]}" ${cs(6)}/>${SALA_ART[id][1]}</svg>`;
NEW_TUT.detetive = (c) => [
  ['yellow', 'Mataram o Mostarda! Um destes seis foi o culpado.', `<svg x="70" y="0" width="180" height="124" viewBox="-4 -4 168 116">${vitima().replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>${S_IDS.map((k, i) => tPop(300 + i * 180, tSusp(k, 14 + (i % 3) * 100, 120 + Math.floor(i / 3) * 96, 82, i % 2 ? 'desc' : 'susto'))).join('')}`],
  ['sky', 'Role o dado e ande até um cômodo.', `${tSala('cozinha', 170, 20, 140)}${[0, 1, 2, 3].map((i) => tBox(20 + i * 42, 150 - (i > 2 ? 20 : 0), 38, 38, i % 2 ? '#fff6df' : '#ffe9b8', 8)).join('')}<svg x="20" y="30" width="86" height="86" viewBox="0 0 60 60">${casaDado(5).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>${tFly(500, -150, 90, tDoll(c[0], 196, 100, 90))}${tDoll(c[1], 30, 214, 76)}${tDoll(c[2], 214, 214, 76)}`],
  ['pink', 'Pergunte ali: quem foi, e com que arma?', `${tDoll(c[0], 4, 150, 110)}${tPop(300, tSusp('queijo', 120, 10, 110, 'desc'))}${tPop(700, tArm('garfo', 236, 30, 74))}${tDoll(c[1], 206, 150, 110)}${tFly(1300, 60, 0, tBox(134, 160, 62, 84, '#fff', 10) + tArm('garfo', 140, 172, 50))}`],
  ['green', 'Quem tiver a carta mostra só a você. Ela é inocente.', `${tBox(94, 10, 132, 168, '#fff', 18)}${tSusp('picles', 108, 18, 100, '')}${tPop(700, tX(160, 90))}${tDoll(c[0], 16, 186, 100)}${tDoll(c[1], 204, 186, 100)}`],
  ['red', 'Descobriu? Lacre a acusação antes dos outros!', `${tSusp('ketchup', 20, 10, 124, 'culpa')}${tPop(400, tSala('adega', 160, 14, 146))}${tPop(700, tArm('frigideira', 190, 106, 80))}${tG('thop', 1100, tDoll(c[0], 110, 186, 104))}${tPop(1400, tPts(226, 210, '+9'))}`],
];
