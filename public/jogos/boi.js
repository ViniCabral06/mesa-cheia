'use strict';
/* Fila do Boi: brincos de gado numerados entrando nos currais, um a um. Regras em jogos/boi.js. */

/* ---------- o boi e os brincos ---------- */
const boiCara = (pelo = '#a8632f', mancha = '#fff') => `${dP('M10 12Q0 10 3-1q7 7 15 7M38 12q10-2 7-13-7 7-15 7', '#fff3da')}${dP('M9 17q-9-4-9 3 3 7 11 5zM39 17q9-4 9 3-3 7-11 5z', pelo)}${dP('M24 4q16 0 16 17 0 9-4 16H12Q8 30 8 21 8 4 24 4z', pelo)}${dP('M24 4q7 0 7 12 0 8-7 10-7-2-7-10 0-12 7-12z', mancha)}${dP('M24 27q14 0 14 9 0 10-14 10T10 36q0-9 14-9z', '#ffb3a6')}${dE(16, 19, 2.8)}${dE(32, 19, 2.8)}${dE(19, 35, 1.9)}${dE(29, 35, 1.9)}${dL('M19 41q5 3 10 0')}`;
const BOI = `<svg class="boicara" viewBox="-2 -4 52 52" aria-hidden="true">${dG(boiCara(), 3)}</svg>`;
// o boizinho que conta: só a silhueta, para caber pequeno
const BOI_MINI = `<path d="M4 7Q0 5 1 0q3 3 7 3h4q4 0 7-3 1 5-3 7 0 5-2 7-1 4-4 4t-4-4q-2-2-2-7z"/>`;
const boisDe = (c) => c === 55 ? 7 : c > 10 && c < 100 && c % 11 === 0 ? 5 : c % 10 === 0 ? 3 : c % 10 === 5 ? 2 : 1;
const boiSoma = (l) => l.reduce((a, c) => a + boisDe(c), 0);
const BOI_COR = { 1: '#fff', 2: '#ffe27a', 3: '#ffb56b', 5: '#ffa3bb', 7: '#ff7a6b' };
// brinco: a etiqueta com o furo em cima. O valor em bois vai escrito, não só na cor
function boiTag(c) {
  const n = boisDe(c);
  return `<svg viewBox="0 0 60 46" aria-hidden="true"><path d="M21 6q0-4 4-4h10q4 0 4 4h12q7 0 7 7v24q0 7-7 7H9q-7 0-7-7V13q0-7 7-7z" fill="${BOI_COR[n]}" stroke="${DK}" stroke-width="3.500" stroke-linejoin="round"/><circle cx="30" cy="8" r="2.400" fill="${DK}"/>${dT(c, c > 99 ? 24 : 23, 36, c > 99 ? 21 : 27)}<g transform="translate(42.500 14) scale(.62)" fill="${DK}">${BOI_MINI}</g>${dT(n, 48.5, 38.5, 14)}</svg>`;
}
const boiGado = (n) => !n ? 'nenhum boi' : n === 1 ? '1 boi' : `${n} bois`;
// onde a carta entraria com as filas de agora; a mesma conta do servidor
function boiOnde(filas, c) {
  const fim = filas.map((l) => l.at(-1)), perto = Math.max(...fim.filter((x) => x < c)), b = filas.map(boiSoma);
  if (!(perto > 0)) { const fila = b.indexOf(Math.min(...b)); return { fila, leva: b[fila], menor: true }; }
  const fila = fim.indexOf(perto); return { fila, leva: filas[fila].length > 4 ? b[fila] : 0 };
}

/* ---------- os currais ---------- */
// o = { alvo: onde a escolhida cairia, c, nova: a carta que acabou de entrar, porta: a que está na porteira, treme: a fila que vai embora, donos: carta -> quem pôs }
function boiCurral(filas, o = {}) {
  return `<ol class="boipasto ${filas.length > 4 ? 'seis' : ''}" data-key="pasto">${filas.map((l, k) => {
    const alvo = o.alvo?.fila === k ? o.alvo : null, porta = o.treme === k;
    const vaga = (i) => alvo && !alvo.leva && i === l.length;
    return `<li class="boifila ${alvo ? 'alvo' : ''} ${porta ? 'vai' : ''}" data-key="f${k}" aria-label="Fila ${k + 1}: ${l.join(', ')}. Vale ${boiGado(boiSoma(l))}.${alvo ? ' A sua carta cairia aqui agora.' : ''}">${Array.from({ length: 5 }, (_, i) => `<span class="${i === 4 ? 'quinta' : ''}" data-key="v${i}">${l[i] ? `<i class="boitag ${o.nova === l[i] ? 'nova' : ''}" data-key="c${l[i]}">${boiTag(l[i])}${o.donos?.[l[i]] ? `<u>${orn(o.donos[l[i]], '', true)}</u>` : ''}</i>` : vaga(i) ? `<i class="boitag sonho" data-key="s">${boiTag(o.c)}</i>` : ''}</span>`).join('')}<b class="boiporta" data-key="p">${porta ? `<i class="boitag nova" data-key="e${o.porta}">${boiTag(o.porta)}</i>` : alvo?.leva ? `<i class="boitag sonho" data-key="s">${boiTag(o.c)}</i>` : `${BOI}<em>${boiSoma(l)}</em>`}</b></li>`;
  }).join('')}</ol>`;
}
const boiConta = (b) => `<h2 data-key="hb">Bois de cada um</h2><ul class="boiconta" data-key="conta">${inPlay().filter((p) => p.id in b).map((p) => `<li data-key="b${p.id}" class="${p.id === S.st.me ? 'eu' : ''}"><i>${orn(p, '', true)}</i><span>${you(p.id)}</span><b data-key="n${b[p.id]}">${b[p.id]}</b></li>`).join('')}</ul>`;
const boiChave = () => `bM${S.st.code}${S.st.game}.${S.st.round}`;

/* ---------- escolher ---------- */
function boiEsc() {
  const k = `${boiChave()}.${S.st.vez}`;
  if (S.boiE?.k !== k) S.boiE = { k, c: null };
  return S.boiE;
}
function boiRegra(c, a) {
  if (c === null) return ['Escolha uma carta', 'Ela entra depois do número menor mais perto. A sexta da fila leva o gado!'];
  if (a.menor) return [`Agora levaria ${boiGado(a.leva)}`, 'Ela é menor que todas as filas. Os outros também jogam: pode mudar.'];
  if (a.leva) return [`Agora seria a sexta: ${boiGado(a.leva)}`, 'Mas os outros também jogam: pode mudar.'];
  return ['Agora cairia aqui', 'Mas os outros também jogam: pode mudar.'];
}
function boiEscolhe() {
  const s = S.st, e = boiEsc(), c = s.eu ?? e.c, a = c === null || s.fora ? null : boiOnde(s.filas, c);
  const topo = `<div class="boitopo" data-key="topo"><strong>Carta ${s.vez} de ${s.vezes}</strong>${cron()}</div>`, pasto = boiCurral(s.filas, { alvo: a, c });
  if (s.fora) return main('green', boiChave(), `${topo}${pasto}<p class="lead" data-key="fora">${isHost() ? 'Você ainda não está na partida. Toque em “Pôr na mesa” para entrar agora.' : `Peça para ${esc(P(s.host).name)} pôr você na mesa: dá para entrar agora, sem parar o jogo.`}</p>${boiConta(s.bois)}`, force('Entrar sem esperar'), 'boi');
  if (s.eu) return main('green', boiChave(), `${topo}${pasto}<p class="boiregra" data-key="regra" role="status"><b>Você jogou a ${s.eu}</b>${missing()}</p>${boiConta(s.bois)}<div data-key="mesa">${crowd(inPlay())}</div>`, force('Entrar sem esperar'), 'boi');
  const r = boiRegra(c, a), mais = Math.max(...Object.values(s.bois)), eu = s.bois[s.me], tem = !mais ? 'Ninguém levou boi ainda.' : `Você ${eu ? '' : 'não '}tem ${boiGado(eu)}. ${eu === mais ? 'É quem mais tem!' : `Quem mais tem está com ${mais}.`}`;
  return main('green', boiChave(), `${topo}${pasto}<p class="boiregra" data-key="regra" role="status"><b>${r[0]}</b>${r[1]}</p><ul class="boimao" data-key="mao" aria-label="Sua mão">${s.mao.map((n) => `<li data-key="m${n}"><button data-a="boiV" data-v="${n}" aria-pressed="${c === n}" aria-label="${n}, ${boiGado(boisDe(n))}">${boiTag(n)}</button></li>`).join('')}</ul><p class="boitem" data-key="tem">${tem}</p>`,
  btn('boiJoga', c === null ? 'Toque numa carta' : `Jogar a ${c}`, `data-key="ok" ${c === null ? 'disabled' : ''}`), 'boi');
}

/* ---------- a entrada: a tela é função do tempo, então quem recarrega cai na carta certa ---------- */
const BOI_INI = 600;
let boiProx = 0;
function boiQuadro(ms) { // o que já entrou "ms" depois de abrir a porteira, e quando muda de novo
  const s = S.st, t = ms - BOI_INI, k = Math.min(s.lances.length, Math.floor(t / s.passo)), filas = s.filas.map((l) => [...l]), b = { ...s.bois }, donos = {};
  const entra = (l) => { if (l.bois) { filas[l.fila] = [l.c]; if (l.by) b[l.by] += l.bois; } else filas[l.fila].push(l.c); if (l.by) donos[l.c] = P(l.by); };
  for (const l of s.lances.slice(0, Math.max(0, k))) entra(l);
  if (t < 0) return { filas, b, donos, k: -1, muda: -t };
  if (k >= s.lances.length) return { filas, b, donos, k, muda: 0 };
  const l = s.lances[k], d = t - k * s.passo, meio = s.passo * 0.55;
  if (l.bois && d < meio) return { filas, b, donos, k, l, treme: l.fila, muda: meio - d }; // a sexta na porteira: a fila treme antes de ir embora
  entra(l);
  return { filas, b, donos, k, l, foi: true, muda: s.passo - d };
}
function boiMesa() {
  const s = S.st, q = boiQuadro(calm.matches ? Infinity : Math.max(0, s.tempo * 1000 - restaMs())), { l } = q, quem = l && (l.by ? you(l.by) : 'Quem saiu');
  clearTimeout(boiProx);
  if (q.muda) boiProx = setTimeout(() => { if (S.st?.phase === 'boi_mesa') render(); }, q.muda + 10);
  const marca = `${s.vez}.${q.k}${!!q.foi}`;
  if (S.boiF !== marca) { S.boiF = marca; if (l?.by === s.me) buzz(l.bois ? [60, 40, 160] : 16); }
  const meu = s.lances.find((o) => o.by === s.me), pior = s.lances.reduce((a, o) => o.bois > a.bois ? o : a), ultima = s.vez >= s.vezes;
  const fala = q.k < 0 ? [ultima ? 'A última carta!' : 'Abre a porteira!', ultima ? 'Essa entra sozinha.' : 'Da menor para a maior.']
    : l ? l.bois ? [`${quem} levou ${boiGado(l.bois)}!`, l.c < Math.min(...s.filas.map((f) => f.at(-1))) && q.treme !== undefined && q.filas[l.fila].length < 5 ? `A ${l.c} é menor que todas.` : 'O gado foi junto.'] : [`${quem}: ${l.c}`, 'Entrou na fila.']
      : [!meu ? 'Todas entraram.' : meu.bois ? `Você levou ${boiGado(meu.bois)}!` : 'Você escapou desta!', pior.bois && pior !== meu ? `${pior.by ? you(pior.by) : 'Quem saiu'} levou ${boiGado(pior.bois)}.` : pior.bois ? '' : 'Ninguém levou nada.'];
  const espera = s.lances.slice(Math.max(0, q.k), Math.max(0, q.k) + 7);
  return main('green', boiChave(), `<div class="boitopo" data-key="topo"><ul class="boiespera" data-key="espera" aria-label="As próximas cartas">${espera.length ? espera.map((o) => `<li class="${o === l ? 'vez' : ''} ${o.by === s.me ? 'eu' : ''}" data-key="w${o.c}">${o.by ? orn(P(o.by), '', true) : ''}<b>${o.c}</b></li>`).join('') : `<li class="fecha" data-key="fecha">Porteira fechada.</li>`}</ul></div>${boiCurral(q.filas, { donos: q.donos, nova: q.foi ? l.c : null, treme: q.treme, porta: l?.c })}<p class="boiregra mesa ${l?.bois ? 'levou' : ''}" data-key="regra" role="status"><b>${fala[0]}</b>${fala[1]}</p>${boiConta(q.b)}`, force('Pular a entrada'), 'boi');
}

/* ---------- o fim ---------- */
function boiFim() {
  const s = S.st, key = rkey('bF');
  if (S.suspense) return main('green', key + 's', suspense(inPlay().map((p) => p.id), 'Contando o gado…'));
  const l = inPlay().filter((p) => p.id in s.bois).sort((a, b) => s.bois[a.id] - s.bois[b.id]), menos = s.bois[l[0].id], mais = s.bois[l.at(-1).id];
  const m = l.filter((p) => s.bois[p.id] === menos).map((p) => p.id), v = l.filter((p) => s.bois[p.id] === mais).map((p) => p.id);
  const t = menos === mais ? 'Empate geral no pasto!' : m.length > 1 ? 'Empate no pasto!' : m[0] === s.me ? 'Você venceu!' : `${P(m[0]).name} venceu!`;
  const gente = (q) => q.length > 3 ? `${q.length} pessoas` : lista(q.map(vc)), menor = m.length > 1 && menos !== mais ? `${primeira(gente(m))} empataram com ${boiGado(menos)}.` : `Menos gado: ${boiGado(menos)}.`;
  return main(m.includes(s.me) ? 'yellow' : 'sky', key, `<div class="stage tight"><div class="boidono">${BOI}<b>${menos}</b></div><h1 class="big pop" style="font-size:${fit(t, 330, 50)}px">${esc(t)}</h1><p class="lead">${menor}${menos === mais ? '' : ` Quem encheu o pasto: ${gente(v)}, com ${boiGado(mais)}.`}</p></div>
    ${prendaCard()}<h2>Placar</h2><p class="note">Cada um ganha a diferença entre ${boiGado(mais)} e os seus.</p>${scores()}${boiConta(s.bois)}`, onward(), 'result boi');
}

/* ---------- ligações com o app ---------- */
T_NOPACK.push('boi'); // não usa palavras: serve para qualquer grupo
NEW_OPTIONS.boi = () => '<p class="note">Uma partida são 8 cartas de cada pessoa: uns 4 minutos.</p>';
NEW_RESULTS.push('boi_fim'); NEW_SUSP.push('boi_fim');
Object.assign(NEW_SCREENS, { boi_escolhe: boiEscolhe, boi_mesa: boiMesa, boi_fim: boiFim });
Object.assign(NEW_ACTS, {
  boiV(d) { const e = boiEsc(), c = Number(d.v); e.c = e.c === c ? null : c; buzz(14); render(); },
  boiJoga() { const { c } = boiEsc(); if (c === null || S.st.eu) return; buzz([20, 40, 40]); tell({ t: 'boi_carta', c, n: S.st.vez }); },
});

const boiSolto = (x, y, w) => `<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="-2 -4 52 52" overflow="visible">${dG(boiCara(), 3)}</svg>`;
const boiEtiq = (c, x, y, w) => `<svg x="${x}" y="${y}" width="${w}" height="${(w * 46 / 60).toFixed(1)}" viewBox="0 0 60 46" overflow="visible">${boiTag(c).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
const boiArte = `<svg viewBox="0 0 120 120" aria-hidden="true">${boiSolto(24, 2, 72)}${boiEtiq(7, 2, 78, 40)}${boiEtiq(33, 41, 82, 40)}${boiEtiq(80, 80, 78, 40)}</svg>`;
Object.assign(NEW_GAMES, {
  boi: { name: 'Fila do Boi', line: 'Ponha sua carta na fila e não seja a sexta.', art: boiArte,
    how: ['Cada pessoa recebe 8 cartas. A cada vez, todos escolhem uma em segredo, e a tela mostra onde ela cairia agora.', 'As cartas entram da menor para a maior. Cada uma vai para a fila em que o último número é menor que o dela e o mais perto.', 'Cada fila só tem 5 lugares. Quem põe a sexta leva os bois das cinco, e a carta dela começa a fila de novo.', 'Carta menor que todas as filas leva a fila com menos bois. Quem não escolhe em 30 segundos joga a menor da mão.'],
    pts: 'Quase toda carta vale 1 boi. Terminada em 5 vale 2; em 0, 3; de dois números iguais, 5; e a 55 vale 7. No fim, cada um ganha a diferença entre os próprios bois e os de quem levou mais.' },
});
NEW_PAYS.boi = 'quem levar mais bois.';

const tFila = (y, l) => `${tBox(6, y, 308, 62, '#7cc08a', 14)}${l.map((c, i) => boiEtiq(c, 12 + i * 50, y + 13, 47)).join('')}`;
Object.assign(NEW_TUT, {
  boi: (c) => [
    ['green', 'Todo mundo escolhe uma carta em segredo.', `${[8, 27, 46].map((n, i) => tPop(200 + i * 250, boiEtiq(n, 22 + i * 96, i === 1 ? 8 : 24, 84))).join('')}${tG('tpress', 1300, tBox(106, 0, 108, 86, 'none', 16))}${tRow(c, 180)}`],
    ['sky', 'Ela entra atrás do menor mais perto.', `${tFila(40, [12, 24])}${tFila(118, [41])}${tFly(1000, 60, 150, boiEtiq(27, 112, 53, 47))}${tDoll(c[0], 124, 208, 78)}`],
    ['pink', 'A sexta da fila leva o gado inteiro!', `${tFila(30, [12, 24, 27, 30, 33])}${tFly(900, 0, 150, boiEtiq(38, 262, 43, 47))}${tDoll(c[1], 60, 150, 110)}${tPop(1700, `${boiSolto(190, 150, 70)}${tPts(270, 196, '11')}`)}`],
    ['yellow', 'Menos bois, mais pontos. Cuidado com a 55!', `${[[7, 1], [25, 2], [40, 3], [33, 5], [55, 7]].map(([n, b], i) => tPop(200 + i * 300, `${boiEtiq(n, 8 + (i % 3) * 104 + (i > 2 ? 50 : 0), i > 2 ? 100 : 8, 92)}`)).join('')}${tDoll(c[2], 60, 196, 86)}${tPop(1900, boiSolto(180, 200, 72))}`],
  ],
});
