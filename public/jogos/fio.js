'use strict';
/* Corte o Fio: a mesa inteira contra uma marmita que faz tique-taque. Regras em jogos/fio.js.
   Um fio chega como 0 (fechado) ou [número, estado]: 1 é mostrado, 2 é cortado, e número 0 é vermelho. */

/* ---------- desenhos ---------- */
const FIO_TESOURA = `<svg class="fiotesoura" viewBox="0 0 60 60" aria-hidden="true">${dG(`<g class="fiola">${dP('M27 33L50 6q5 5 2 11L33 38z', '#dfe9ee')}<circle cx="18" cy="45" r="8" fill="none" stroke="#ff5a4d" stroke-width="6"/></g><g class="fiolb">${dP('M33 33L10 6q-5 5-2 11l19 21z', '#fff')}<circle cx="42" cy="45" r="8" fill="none" stroke="#ff5a4d" stroke-width="6"/></g>`, 3)}</svg>`;
// a bomba é uma marmita. cara: 'riso', 'medo' ou 'bum'
const fioMarmita = (cara = 'medo', mostra = '0:07') => dG(`${dL('M34 44Q28 14 50 20T66 8', '#2d62c4', 7)}${dL('M62 44q-4-22 14-20t22-8', '#ffc83d', 7)}${dL('M88 44q2-18 20-12', '#d3222a', 7)}
  ${dP('M14 52q0-10 10-10h72q10 0 10 10v44q0 12-12 12H26q-12 0-12-12z', '#3fb6cf')}${dP('M10 42h100v12H10z', '#8fdcef')}<rect x="38" y="58" width="44" height="18" rx="5" fill="${DK}"/>${dT(mostra, 60, 72, 14, '#ffc83d')}
  ${dE(40, 86, 4)}${dE(80, 86, 4)}${dL(cara === 'riso' ? 'M50 90q10 10 20 0' : cara === 'bum' ? 'M52 96q8-12 16 0z' : 'M50 96l5-5 5 5 5-5 5 5')}`, 4);
const fioArte = (cara, mostra) => `<svg viewBox="0 0 120 120" aria-hidden="true">${fioMarmita(cara, mostra)}</svg>`;

/* ---------- o que esta pessoa está escolhendo ---------- */
const fioChave = () => `${S.st.code}${S.st.game}.${S.st.round}.${S.st.notice?.id || ''}`;
function fioEsc() { // recomeça a cada vez
  const k = fioChave() + S.st.phase.slice(0, 6) + S.st.n + S.st.me;
  if (S.fioE?.k !== k) S.fioE = { k, meu: 0, id: null, at: null };
  const e = S.fioE;
  if (e.id && !S.st.fios[e.id]) e.id = e.at = null; // a pessoa saiu
  return e;
}
const fioNome = (id) => id === 'mesa' ? 'Fios de quem saiu' : you(id);
const fioDe = (id) => id === 'mesa' ? 'da mesa' : id === S.st.me ? 'seu' : `de ${esc(P(id).name)}`;
const fioFalta = (n) => 4 - Object.values(S.st.fios).flat().filter((o) => o && o[0] === n && o[1] === 2).length;
const fioTenho = (n) => (S.st.meus || []).filter(([v, est]) => v === n && est !== 2).length;
const fioMinha = () => S.st.phase === 'fio_vez' && S.st.daVez === S.st.me && !S.st.fora;
const fioSo = (n) => n > 0 && fioTenho(n) === fioFalta(n);
const fioConta = (n, um, varios) => wait(n, um, varios);

/* ---------- peças ---------- */
function fioPainel() { // o detonador e o que ainda falta cortar
  const s = S.st, nums = Array.from({ length: s.ate }, (_, i) => i + 1);
  return `<div class="fiopainel" data-key="painel"><p role="img" aria-label="Detonador: ${s.erros} de ${s.aguenta} erros que ele aguenta">Erros ${Array.from({ length: s.aguenta }, (_, i) => `<i class="${i < s.erros ? 'on' : ''}"></i>`).join('')}<svg viewBox="0 0 120 120" aria-hidden="true">${fioMarmita()}</svg></p><p>${s.verm ? `<i class="verm"></i>${fioConta(s.verm, '1 vermelho', '# vermelhos')}` : 'Sem vermelho'}</p></div>
    <ul class="fiofalta" data-key="falta" aria-label="Quantos fios faltam de cada número">${nums.map((n) => { const q = fioFalta(n); return `<li class="${q ? '' : 'foi'}" aria-label="${n}: ${q ? fioConta(q, 'falta 1', 'faltam #') : 'completo'}"><b>${n}</b><u>${q ? '<i></i>'.repeat(q) : '✓'}</u></li>`; }).join('')}</ul>`;
}
const fioCls = (o) => !o ? 'fecha' : `${o[1] === 2 ? 'corte' : 'vista'} ${o[0] ? '' : 'verm'}`;
const fioMini = (l, alvo) => `<span class="fiomini">${l.map((o, k) => `<i class="${fioCls(o)} ${k === alvo ? 'mira' : ''}">${o ? o[0] || '!' : ''}</i>`).join('')}</span>`;
// botão e fio parado têm data-key diferente: o app não troca a tag de quem ficou, e o antigo sobraria na tela
// quem está sendo apontado agora: o lance, a mira ao vivo ou a escolha deste celular
function fioAlvo() {
  const s = S.st, e = fioEsc(), l = s.lance;
  if (l) return l.alvo ? { id: l.alvo, at: l.at } : l.res === 'ajuda' ? { id: l.de, at: l.at } : null;
  return fioMinha() ? e.at !== null ? { id: e.id, at: e.at } : null : s.mira;
}
function fioLinha(id, aberta, alvo) {
  const s = S.st, l = s.fios[id], p = id !== 'mesa' && P(id), minha = fioMinha(), at = alvo?.id === id ? alvo.at : -1, disse = (s.disse?.[id] || []).sort((a, b) => a - b);
  const nome = `<b>${p ? orn(p, '', true) : ''}<span>${fioNome(id)}</span>${disse.length ? `<small>disse ${lista(disse)}</small>` : ''}</b>`;
  if (!aberta) return `<li data-key="p${id}" class="${s.daVez === id ? 'vez' : ''}"><button data-a="fioAbre" data-id="${id}" aria-label="Ver os fios ${fioDe(id)}">${nome}${fioMini(l, at)}</button></li>`;
  return `<li data-key="p${id}" class="aberta ${s.daVez === id ? 'vez' : ''}">${nome}<div class="fiofios">${l.map((o, k) => {
    const cls = `${fioCls(o)} ${k === at ? `mira ${s.lance && !s.lance.res ? 'fiotre' : ''}` : ''}`, txt = o ? o[0] || '!' : `${k + 1}º`, diz = o ? `${o[0] || 'vermelho'}, ${o[1] === 2 ? 'cortado' : 'à vista'}` : `${k + 1}º fio, fechado`;
    return minha && !(o && (o[1] === 2 || !fioTenho(o[0]))) ? `<button data-key="b${k}" data-a="fioMira" data-id="${id}" data-at="${k}" class="${cls}" aria-pressed="${k === at}" aria-label="${diz}">${txt}</button>` : `<i data-key="w${k}" class="${cls}" role="img" aria-label="${diz}">${txt}</i>`;
  }).join('')}</div></li>`;
}
function fioMesa() {
  const s = S.st, todos = s.ordem.filter((i) => s.fios[i]), eu = todos.indexOf(s.me), l = [...todos.slice(eu + 1), ...todos.slice(0, Math.max(0, eu))], alvo = fioAlvo(), e = fioEsc();
  if (s.fios.mesa) l.push('mesa');
  const abre = alvo && l.includes(alvo.id) && (s.lance || !e.id) ? alvo.id : l.includes(e.id) ? e.id : l.includes(S.fioA) ? S.fioA : l[0];
  return `<ul class="fiomesa ${l.length > 4 ? 'fioduas' : ''}" data-key="mesa">${l.map((id) => fioLinha(id, id === abre, alvo)).join('')}</ul>`;
}
// os próprios fios, na ordem; iguais seguidos viram um botão só
function fioMeus(pode) {
  const s = S.st, e = fioEsc(), alvo = fioAlvo(), g = [];
  s.meus.forEach(([v, est], at) => { const u = g.at(-1); if (u && v && u.v === v && u.est === est) u.ats.push(at); else g.push({ v, est, ats: [at] }); });
  return `<section class="fiomeus" data-key="meus"><h2>Seus fios <small>${pode ? 'toque em um número' : 'não mostre a tela'}</small></h2><div class="fiofios">${g.map(({ v, est, ats }) => {
    const mira = alvo?.id === s.me && ats.includes(alvo.at), cls = `${est === 2 ? 'corte' : est === 1 ? 'vista' : 'fiomeu'} ${v ? '' : 'verm'} ${mira ? `mira ${s.lance && !s.lance.res ? 'fiotre' : ''}` : ''}`, txt = `${v || '!'}${ats.length > 1 ? `<small>×${ats.length}</small>` : ''}`;
    const diz = `${v || 'vermelho'}${ats.length > 1 ? `, ${ats.length} fios` : ''}${est === 2 ? ', cortado' : est ? ', a mesa já viu' : ''}`;
    return pode && v && est !== 2 ? `<button data-key="b${ats[0]}" data-a="fioNum" data-v="${v}" data-at="${ats[0]}" class="${cls} ${ats.length > 1 ? 'varios' : ''}" aria-pressed="${e.meu === v}" aria-label="${diz}">${txt}</button>` : `<i data-key="m${ats[0]}" class="${cls}" role="img" aria-label="${diz}">${txt}</i>`;
  }).join('')}</div></section>`;
}
const fioTopo = (t, sub, lado) => `<div class="fiotopo" data-key="topo"><div role="status"><h1>${t}</h1><p>${sub}</p></div>${lado}</div>`;

/* ---------- a dica do começo ---------- */
const FIO_FALA = 'Podem conversar sobre o que já está à vista e sobre quem arrisca; ninguém diz, nem dá a entender, que fios tem ou onde está o vermelho.';
function fioVe() {
  const s = S.st, key = 'fioV' + fioChave(), pede = s.meus && !s.dei && s.meus.some(([v]) => v), { meu } = fioEsc();
  return main('yellow', key, `${fioTopo(s.fora ? 'A mesa está olhando os fios' : pede ? 'Mostre um fio à mesa' : 'Dica dada!', s.fora ? 'Você entra na próxima partida.' : pede ? 'Uma dica para começar: escolha um número seu.' : missing(), cron())}
    ${fioPainel()}${s.meus ? fioMeus(pede) : ''}
    <div class="fioregra" data-key="regra"><p><b>Nível ${s.nivel}.</b> Os fios vão de 1 a ${s.ate}, quatro de cada, sempre do menor para o maior.${s.verm ? ` ${fioConta(s.verm, 'O vermelho fica escondido entre eles', 'Os # vermelhos ficam escondidos entre eles')}: cortou, explodiu.` : ''}</p><p><b>Pode falar?</b> ${FIO_FALA}</p></div>`,
  `${pede ? btn('fioVi', meu ? `Mostrar um ${meu}` : 'Escolha um número', `data-key="ok" ${meu ? '' : 'disabled'}`) : ''}${force('Começar sem esperar')}`, 'fio');
}

/* ---------- a partida: pensar, cortar e ver o resultado são a mesma tela ---------- */
function fioDiz() { // [título, frase]
  const s = S.st, l = s.lance, nome = (i) => esc(P(i).name);
  if (!l) {
    if (fioMinha()) return ['Sua vez!', 'Ache o par de um número seu na mão de alguém.'];
    return [`Vez de ${nome(s.daVez)}`, !s.mira ? 'Pensando no que cortar…' : s.mira.id === s.me ? `Apontou para o seu ${s.mira.at + 1}º fio. Cara de paisagem!` : `Apontando para o ${s.mira.at + 1}º fio ${fioDe(s.mira.id)}.`];
  }
  const eu = l.de === s.me, erros = `O detonador andou: ${s.erros} de ${s.aguenta}.`;
  if (!l.res) return [`Será um ${l.v}?`, `${you(l.de)} vai cortar o ${l.at + 1}º fio ${fioDe(l.alvo)}…`];
  if (l.res === 'cortou') return l.alvo ? ['Cortou!', `Saiu um ${l.v} ${fioDe(l.de)} e um ${fioDe(l.alvo)}.`] : [`${eu ? 'Você fechou' : `${nome(l.de)} fechou`} o ${l.v}!`, `Tinha na mão ${fioConta(l.qt, 'o último', `os # últimos`)}.`];
  if (l.res === 'errou') return [`Ops, era um ${l.saiu}!`, erros];
  if (l.res === 'ajuda') return [`${you(l.de)} mostrou um ${l.saiu}`, 'Preferiu não cortar. O detonador não mexeu.'];
  return l.res === 'tempo' ? ['O tempo acabou!', erros] : ['Celular apagado', `A vez de ${nome(l.de)} passou.`];
}
function fioEfeito() { // uma vez por lance
  const s = S.st, l = s.lance, k = `${fioChave()}${s.n}${l ? l.res || 'espera' : ''}`;
  if (S.fioT === k) return;
  const antes = S.fioT; S.fioT = k;
  if (!antes?.startsWith(fioChave())) return; // acabou de chegar: o que já passou não se repete
  if (!l) { if (fioMinha()) { buzz([80, 50, 80]); som('vez'); } return; }
  if (!l.res) { buzz([12, 200, 12, 200, 12, 200, 12, 160, 12, 120, 12]); return som('suspense'); }
  if (l.bum) { buzz([400, 80, 300]); som('estouro'); if (!calm.matches) confetti(160); return; }
  buzz(l.res === 'cortou' ? [20, 40, 60] : l.res === 'ajuda' ? 20 : [140, 60, 140]);
}
function fioJogo() {
  const s = S.st, l = s.lance, minha = fioMinha(), e = fioEsc(), key = 'fioM' + fioChave();
  fioEfeito();
  if (l?.bum) return main('red', key + 'B', `<div class="fiobum" role="status"><div class="fionuvem">${RAYS}${fioArte('bum', '0:00')}</div><h1 class="big pop">BUM!</h1><p class="lead">${l.res === 'vermelho' ? 'Era um fio vermelho.' : 'O detonador chegou ao fim.'} Voou purpurina até no teto.</p><div class="fiocaras">${inPlay().map((p, i) => `<i style="--i:${i}">${orn(p, '', true)}</i>`).join('')}</div></div>`, '', 'fio');
  const [t, sub] = fioDiz(), so = minha && fioSo(e.meu), certo = e.at !== null && s.fios[e.id]?.[e.at];
  const abre = minha && e.meu && s.ajudas > 0 && s.meus.some(([v, est]) => v === e.meu && !est);
  const pe = !minha ? l ? '' : force(P(s.daVez).on ? 'Passar a vez (conta um erro)' : 'Passar a vez')
    : `${so ? btn('fioCorta', fioConta(fioTenho(e.meu), `Cortar o último ${e.meu}`, `Cortar os # últimos ${e.meu}`), 'data-key="ok"')
      : btn('fioCorta', !e.meu ? 'Escolha um número seu' : e.at === null ? `Aponte quem tem outro ${e.meu}` : `Cortar o ${e.meu}: ${certo ? '' : `${e.at + 1}º fio `}${fioDe(e.id)}`, `data-key="ok" ${e.meu && e.at !== null ? '' : 'disabled'}`)}
      ${s.ajudas > 0 ? `<button class="link" data-key="ajuda" data-a="fioAjuda" ${abre ? '' : 'disabled'}>${e.arma ? 'Toque de novo para confirmar' : abre ? `Não cortar: mostrar meu ${e.meu} (${fioConta(s.ajudas, 'resta 1', 'restam #')})` : `Sem certeza? Dá para mostrar um fio seu (${s.ajudas})`}</button>` : ''}`;
  return main(minha || l?.de === s.me ? 'yellow' : 'sky', key, `${fioTopo(t, sub, l ? `<div class="fiolado ${l.res ? l.res === 'cortou' ? 'corta' : '' : 'abre'}">${FIO_TESOURA}</div>` : cron())}
    ${fioPainel()}${fioMesa()}${s.meus ? fioMeus(minha) : '<p class="note" data-key="fora">Você está assistindo e entra na próxima partida.</p>'}`, pe, 'fio');
}

/* ---------- o fim ---------- */
function fioFim() {
  const s = S.st, key = rkey('fioF'), v = s.venceu, t = v ? 'Bomba desarmada!' : 'A bomba venceu!', sobe = s.prox > s.nivel;
  if (v && S.fioC !== key) { S.fioC = key; setTimeout(() => confetti(), 400); }
  const pe = !isHost() ? onward() : btn('next', v ? sobe ? `Encarar o nível ${s.prox}` : 'Desarmar outra vez' : 'Tentar de novo') + `<button class="link" data-key="fin" data-a="finish">${S.arm === 'finish' ? 'Toque de novo para confirmar' : 'Encerrar e ver o pódio'}</button>`;
  return main(v ? 'green' : 'red', key, `<div class="stage tight">${v ? RAYS : ''}<div class="fiofim">${fioArte(v ? 'riso' : 'bum', v ? 'ok!' : '0:00')}</div><h1 class="big pop" style="font-size:${fit(t, 330, 48)}px">${t}</h1><p class="lead">${v ? `Nível ${s.nivel} vencido ${s.erros ? `com ${fioConta(s.erros, '1 erro', '# erros')}` : 'sem nenhum erro'}. 3 pontos para cada um. ${sobe ? '' : 'Não existe nível mais difícil que este!'}` : `Nível ${s.nivel}. Todo mundo perde junto, e ninguém tem culpa: bomba é assim mesmo.`}</p></div>
    ${prendaCard()}${s.prenda ? '<p class="note">A prenda saiu no sorteio entre a mesa toda.</p>' : ''}<h2>O que cada um tinha</h2><ul class="fiomesa fiotudo">${Object.entries(s.fios).map(([id, l]) => `<li><b>${id === 'mesa' ? '' : orn(P(id), '', true)}<span>${fioNome(id)}</span></b>${fioMini(l, -1)}</li>`).join('')}</ul><h2>Placar</h2>${scores()}`, pe, 'result fio');
}

/* ---------- ligações com o app ---------- */
T_NOPACK.push('fio'); // só números: serve para qualquer grupo
NEW_RESULTS.push('fio_fim');
Object.assign(NEW_SCREENS, { fio_ve: fioVe, fio_vez: fioJogo, fio_corta: fioJogo, fio_fim: fioFim });
const fioAvisa = (e) => tell({ t: 'fio_mira', n: S.st.n, ...(e.at !== null && { id: e.id, at: e.at }) });
Object.assign(NEW_ACTS, {
  fioAbre(d) { S.fioA = d.id; const e = fioEsc(); if (e.id && e.id !== d.id) { e.id = e.at = null; if (fioMinha()) fioAvisa(e); } buzz(8); render(); },
  fioNum(d) {
    const e = fioEsc(), v = Number(d.v), o = e.at !== null && S.st.fios[e.id][e.at];
    e.arma = false; e.meu = e.meu === v ? 0 : v; e.meuAt = Number(d.at);
    if (S.st.phase === 'fio_vez' && e.at !== null && (fioSo(e.meu) || (o && o[0] !== e.meu))) { e.id = e.at = null; fioAvisa(e); }
    buzz(12); render();
  },
  fioMira(d) {
    if (!fioMinha()) return;
    const e = fioEsc(), at = Number(d.at), o = S.st.fios[d.id][at], mesmo = e.id === d.id && e.at === at;
    e.arma = false; e.id = mesmo ? null : d.id; e.at = mesmo ? null : at; S.fioA = d.id;
    if (!mesmo && o) e.meu = o[0]; else if (!mesmo && fioSo(e.meu)) e.meu = 0; // fio à vista já diz o número
    buzz(14); fioAvisa(e); render();
  },
  fioCorta() {
    const e = fioEsc(); if (!fioMinha() || !e.meu) return;
    if (fioSo(e.meu)) tell({ t: 'fio_ultimos', n: S.st.n, meu: e.meu }); else if (e.at !== null) tell({ t: 'fio_aponta', n: S.st.n, meu: e.meu, id: e.id, at: e.at });
  },
  fioAjuda() {
    const e = fioEsc(), at = S.st.meus.findIndex(([v, est]) => v === e.meu && !est); if (!fioMinha() || !e.meu || at < 0) return;
    if (!e.arma) { e.arma = true; buzz(10); return render(); }
    tell({ t: 'fio_ajuda', n: S.st.n, at });
  },
  fioVi() { const e = fioEsc(); if (!e.meu) return; buzz(20); tell({ t: 'fio_vi', at: e.meuAt }); },
  fioNivel(d) { buzz(8); tell({ t: 'cfg', cfg: { fioNivel: Number(d.v) } }); },
});
const FIO_NV = ['', 'Fios de 1 a 6, sem vermelho. Para aprender.', 'Fios de 1 a 8 e 1 vermelho.', 'Fios de 1 a 9 e 1 vermelho.', 'Fios de 1 a 10 e 2 vermelhos.', 'Fios de 1 a 12 e 2 vermelhos.', 'Fios de 1 a 12 e 3 vermelhos. Boa sorte.'];
NEW_OPTIONS.fio = () => {
  const n = S.st.cfg.fioNivel || 1;
  return `<h2>Nível</h2>${isHost() ? `<div class="modes chips" role="group" aria-label="Nível">${[1, 2, 3, 4, 5, 6].map((v) => `<button data-a="fioNivel" data-v="${v}" aria-pressed="${n === v}">${v}</button>`).join('')}</div>` : ''}<p class="note">${isHost() ? '' : `Nível ${n}. `}${FIO_NV[n]} Venceu, a mesa sobe um nível. Cada partida leva de 5 a 12 minutos.</p>`;
};
Object.assign(NEW_GAMES, {
  fio: { name: 'Corte o Fio', line: 'A mesa inteira contra uma bomba.', art: fioArte('medo'),
    how: ['É a mesa toda contra a bomba: todo mundo ganha ou perde junto. Há quatro fios de cada número, repartidos entre vocês, e cada um vê só os seus. Dos outros, dá para ver a posição: os fios ficam sempre do menor para o maior.', 'Na sua vez, escolha um número seu e aponte, na mão de alguém, o fio que você acha que é igual. Acertou? Os dois são cortados. Errou? O fio aparece para todos e o detonador anda.', 'Se todos os que faltam de um número estão com você, corte sozinho. E, em vez de cortar, dá para mostrar um fio seu: cada pessoa pode fazer isso duas vezes.', 'Cortou um vermelho, a bomba explode. Ela também explode quando a mesa erra mais do que o detonador aguenta: o número de pessoas menos 1, e no nível 1 um erro a mais. Deixar o tempo acabar conta como erro.', `Pode falar? ${FIO_FALA}`],
    pts: 'Bomba desarmada, 3 pontos para cada um, e a mesa sobe de nível. Explodiu, ninguém pontua.' },
});
NEW_PAYS.fio = 'alguém sorteado, quando a bomba explode.';

const tFio = (x, y, t, c = '#43525c', w = 36) => `<rect x="${x}" y="${y}" width="${w}" height="52" rx="9" fill="${c}" stroke="${DK}" stroke-width="4"/>${t ? tText(t, x + w / 2, y + 36, 27, c === '#43525c' || c === '#d3222a' ? '#fff' : DK) : ''}`;
const tFioL = (x, y, l) => l.map(([t, c], i) => tFio(x + i * 42, y, t, c)).join(''), tFioB = (x, y, w, cara, m) => `<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 0 120 120">${fioMarmita(cara, m)}</svg>`;
Object.assign(NEW_TUT, {
  fio: (c) => [
    ['sky', 'Todos contra a bomba. Cada um vê só os próprios fios.', `${tFioB(100, 0, 120)}${tPop(400, tFioL(56, 130, [1, 3, 3, 5, 8].map((n) => [n, '#fff'])))}${tRow(c, 210)}`],
    ['yellow', 'Dos outros, só a posição: do menor para o maior.', `${tDoll(c[1], 116, 0, 88)}${tPop(300, tFioL(56, 106, [[''], [''], [4, '#a9dcf7'], [''], ['']]))}${tPop(1200, tCard(84, 180, 136, 'de 1 a 4'))}${tPop(1700, tCard(236, 180, 136, 'de 4 a 6'))}`],
    ['green', 'Aponte o par de um número seu. Acertou, corta os dois!', `${tDoll(c[0], 22, 0, 88)}${tDoll(c[2], 210, 0, 88)}${tFio(48, 112, 5, '#fff')}${tFio(236, 112, '')}${tPop(900, tArrow(160, 138, 90))}${tPop(1800, tFio(236, 112, 5, '#a9dcf7'))}${tPop(2400, `<svg x="110" y="186" width="100" height="100" viewBox="0 0 60 60">${FIO_TESOURA.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`)}`],
    ['red', 'Errou, o detonador anda. Cortou vermelho, explode!', `${tPop(200, tFio(70, 10, 7, '#a9dcf7'))}${tPop(700, tX(88, 92))}${tPop(1300, tFio(214, 10, '!', '#d3222a'))}${tPop(1900, tFioB(160, 76, 144, 'bum', '0:00'))}${tDoll(c[3], 40, 196, 88)}`],
    ['pink', 'Fale só do que está à vista. Seus fios são segredo!', `${tPop(300, tSay(160, 2, 290, 'Eu tenho dois 5!', 110))}${tPop(1200, tX(276, 74))}${tDoll(c[0], 62, 76, 92)}${tDoll(c[1], 176, 76, 92)}${tPop(1900, tCard(146, 200, 236, 'Arrisca você!', '#ffc83d') + `<circle cx="282" cy="222" r="24" fill="#1f7a45" stroke="${DK}" stroke-width="4"/><path d="M271 222l8 9 15-17" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`)}`],
  ],
});
