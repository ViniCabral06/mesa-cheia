'use strict';
/* Corrida de Cavalinho: uma pista de terra em zigue-zague, com a mesa e os bichos da casa montados uns nos outros. Regras em jogos/corrida.js. */

/* ---------- os bichos, na mesma moldura dos bonecos ---------- */
const corBicho = (corpo, g) => `<svg class="orn" viewBox="0 0 80 88" aria-hidden="true">${dG(`${dP(BODY, corpo)}${g}`, 3)}</svg>`;
const COR_BICHO = {
  caramelo: ['Caramelo', corBicho('#d99a4e', `${dP('M22 26q-14-4-15 14 0 14 9 16 8-6 9-20zM58 26q14-4 15 14 0 14-9 16-8-6-9-20z', '#a8692c')}${dP('M40 14q22 0 22 25 0 26-22 26T18 39q0-25 22-25z', '#e0a35a')}${dP('M40 43q13 0 13 11 0 10-13 10t-13-10q0-11 13-11z', '#fff3da')}${dP('M34 45h12l-6 7z', DK)}${dL('M40 52v4q-5 4-8 0M40 56q5 4 8 0')}${dP('M37 59h7q1 9-3 9t-4-9z', '#ff7d8c')}${dE(31, 35)}${dE(49, 35)}${dP('M20 70q20 10 40 0v7q-20 9-40 0z', '#d3222a')}`)],
  pato: ['Pato', corBicho('#fff', `${dP('M40 12q21 0 21 26T40 64 19 38q0-26 21-26z', '#fff')}${dP('M37 13q-8-6-3-13 1 6 6 6 0-6 6-7-2 7 1 14z', '#fff')}${dP('M20 44q20-9 40 0 7 3 5 8-24 9-50 0-2-5 5-8z', '#ff9b2f')}${dL('M20 50q20 5 40 0')}${dE(31, 34, 3.5)}${dE(49, 34, 3.5)}${dP('M40 74l-12-7v14zM40 74l12-7v14z', '#2d62c4')}`)],
  capivara: ['Capivara', corBicho('#9a6538', `${dP('M22 20q-6-9 2-10 6 0 7 8zM58 20q6-9-2-10-6 0-7 8z', '#7a4c27')}${dP('M40 13q20 0 21 22 5 28-21 29-26-1-21-29 1-22 21-22z', '#b57a45')}${dP('M40 39q17 0 17 13T40 65 23 52q0-13 17-13z', '#8a5830')}<circle cx="34" cy="47" r="2.500" fill="${DK}" stroke="none"/><circle cx="46" cy="47" r="2.500" fill="${DK}" stroke="none"/>${dL('M40 51v5M33 58q7 4 14 0')}${dL('M27 33h8M45 33h8')}<circle cx="40" cy="7" r="7" fill="#ff8a3d"/>${dP('M41 1q6-5 9 0-5 4-9 0z', '#2f9e6b')}`)],
  galinha: ['Galinha', corBicho('#fff', `${dP('M29 17q-5-12 4-13 2-7 8-3 6-4 8 3 8 2 2 13z', '#d3222a')}${dP('M40 13q20 0 20 25T40 64 20 38q0-25 20-25z', '#fff')}${dP('M32 42h16l-8 11z', '#ffc83d')}${dP('M36 52q-3 10 1 11 4 0 3-9 0 9 4 9 4-2 1-11l-5 2z', '#d3222a')}${dE(31, 35, 3.5)}${dE(49, 35, 3.5)}${dL('M26 28l8 3M54 28l-8 3')}${dL('M24 78q5-6 8 0 4-6 8 0 4-6 8 0 4-6 8 0')}`)],
  jegue: ['Jegue', corBicho('#8a9aa6', `${dP('M25 24Q11 4 17-3q12 3 15 21zM55 24Q69 4 63-3 51 0 48 18z', '#8a9aa6')}${dP('M40 12q18 0 18 22 0 32-18 32T22 34q0-22 18-22z', '#9fb0bb')}${dP('M33 14q-1-12 7-13 8 1 7 13-7 7-14 0z', '#4a3a30')}${dP('M40 43q15 0 15 12T40 67 25 55q0-12 15-12z', '#e9eef1')}${dP('M32 57h16v5q-8 5-16 0z', '#fff')}${dL('M40 57v7')}<circle cx="35" cy="50" r="2" fill="${DK}" stroke="none"/><circle cx="45" cy="50" r="2" fill="${DK}" stroke="none"/>${dE(31, 34, 3.5)}${dE(49, 34, 3.5)}`)],
};
const COR_COR = ['#ff5a4d', '#3b7dd8', '#ffc83d', '#54c48b', '#b58cf0'];
const corQuem = (c) => S.st.cor[c], corDoll = (c, face) => { const o = corQuem(c); return o.b ? COR_BICHO[o.b][1] : orn(P(o.p), '', face); };
const corNome = (c) => { const o = corQuem(c); return o.b ? COR_BICHO[o.b][0] : you(o.p); }, corNum = (c) => `<b class="cornum" style="--c:${COR_COR[c]}">${c + 1}</b>`;

/* ---------- peças e botões ---------- */
const corI = (g) => `<svg viewBox="0 0 48 48" aria-hidden="true">${dG(g, 3)}</svg>`;
const COR_I = {
  volta: corI(`${dL('M12 44V6')}${dP('M12 7h29l-7 9 7 9H12z', '#fff')}${dP('M12 7h9v9h-9zM21 16h9v9h-9zM30 7h9l-5 7v2h-4z', DK)}`),
  final: corI(`${dP('M14 6h20v13a10 10 0 0 1-20 0z', '#ffc83d')}${dL('M14 10H6q0 11 9 11M34 10h8q0 11-9 11M24 29v8')}${dP('M14 37h20v6H14z', '#ff5a4d')}`),
  casca: corI(`${dP('M22 16q-16 4-19 21 8 3 14-7-1 10 6 14 7-3 6-13 6 8 15 5-2-17-17-20z', '#ffd84a')}${dP('M21 6h7v11h-7z', '#fff3b0')}${dL('M22 18q-4 6-5 12M27 18q3 6 2 13')}`),
  turbo: corI(`${dP('M28 3L9 27h12l-4 18 22-26H26z', '#ff7a2f')}`),
};
const COR_T = { volta: 'Líder', final: 'Campeão', casca: 'Casca', turbo: 'Turbo' };
const corEhPeca = (k) => k === 'casca' || k === 'turbo';
const corPeca = (casa, tipo, cls = '') => `<i class="corpeca ${tipo} ${cls}" data-key="pc${casa}${cls}" style="${corXY(casa)}">${COR_I[tipo]}</i>`;
const COR_COROA = `<svg class="corcoroa" viewBox="0 0 40 28" aria-hidden="true">${dG(dP('M4 24L2 6l10 8 8-12 8 12 10-8-2 18z', '#ffc83d'), 3)}</svg>`;

/* ---------- a pista: três retas de seis casas, medidas em "u", a largura de uma casa ---------- */
const COR_L = 6.5, COR_SOBE = 0.54; // largura da pista e quanto cada carona sobe
const corCol = (casa) => Math.floor(casa / 6) % 2 ? 5 - casa % 6 : casa % 6, corX = (casa) => 0.75 + corCol(casa);
const corFica = [[-0.26, 0], [0.26, 0], [-0.26, 0.6], [0.26, 0.6], [0, 1.2]]; // a arquibancada da largada
let corH = [1.3, 1.3, 1.3];
const corY = (casa) => { const f = Math.floor(casa / 6); return corH.slice(0, f + 1).reduce((a, b) => a + b, 0) - 0.3; };
const corXY = (casa) => `--x:${corX(casa)};--y:${corY(casa).toFixed(3)}`;
// cada reta tem a altura da maior pilha que vai passar por ela, para nada pular no meio da volta
function corMede(estados) {
  corH = [0, 1, 2].map((f) => Math.max(1.22, ...estados.map((e) => Math.max(...e.slice(f * 6, f * 6 + 6).map((l, k) => !l.length ? 0 : f + k === 0 ? (l.some((c) => c > 3) ? 2.25 : l.some((c) => c > 1) ? 1.65 : 1.22) : 1.3 + COR_SOBE * (l.length - 1))))));
}
function corEstrada() {
  const [a, b, c] = [0, 6, 12].map(corY), r = 0.75, l = 5.75;
  const d = `M.6 ${a}H${l}C6.24 ${a} 6.24 ${b} ${l} ${b}H${r}C.26 ${b} .26 ${c} ${r} ${c}H5.9`, H = corH.reduce((x, y) => x + y, 0);
  const mato = [[0.5, 0], [2.6, 1], [4.7, 0], [1.7, 2], [3.7, 2], [3.2, 0], [5.3, 1]].map(([x, f]) => `<path d="M${x} ${(corY(f * 6) - 0.62).toFixed(2)}l-.07-.13M${x} ${(corY(f * 6) - 0.62).toFixed(2)}l.02-.17M${x} ${(corY(f * 6) - 0.62).toFixed(2)}l.1-.11" stroke="#1f7a45" stroke-width=".045" stroke-linecap="round"/>`).join('');
  const flor = [[1.55, 0, '#fff'], [5.6, 0, '#ff9dba'], [2.15, 1, '#ffc83d'], [4.2, 1, '#fff'], [0.9, 2, '#ff9dba'], [2.7, 2, '#fff'], [5.7, 2, '#ffc83d']].map(([x, f, cor]) => `<g transform="translate(${x} ${(corY(f * 6) - 0.55).toFixed(2)})" fill="${cor}">${[0, 72, 144, 216, 288].map((g) => `<circle r=".038" cy="-.05" transform="rotate(${g})"/>`).join('')}<circle r=".03" fill="#e8872b"/></g>`).join('');
  return `<svg class="corestrada" data-key="estrada" viewBox="0 0 ${COR_L} ${H.toFixed(3)}" aria-hidden="true">${mato}${flor}<g fill="none" stroke-linecap="round"><path d="${d}" stroke="${DK}" stroke-width=".66"/><path d="${d}" stroke="#f3cf94" stroke-width=".56"/><path d="${d}" stroke="#d9a861" stroke-width=".03" stroke-dasharray=".12 .14" transform="translate(0 .19)"/></g>
    ${Array.from({ length: 16 }, (_, k) => k + 1).map((i) => `<text x="${corX(i)}" y="${(corY(i) + 0.09).toFixed(2)}" font-size=".27" text-anchor="middle" fill="#7a4c1c" font-family="Festa, sans-serif">${i}</text>`).join('')}
    <g transform="translate(${corX(17) - 0.17} ${c - 0.27})">${Array.from({ length: 12 }, (_, i) => `<path d="M${(i % 2) * 0.16} ${(i >> 1) * 0.09}h.16v.09h-.16z" fill="${(i + (i >> 1)) % 2 ? '#fff' : DK}"/>`).join('')}</g></svg>`;
}
/* estado: uma lista por casa, de baixo para cima. o = { vao: quem está no ar, salto: par ou ímpar, efeito, lider, pecas, toca } */
function corPista(estado, estados, folga, o = {}) {
  corMede(estados);
  const H = corH.reduce((a, b) => a + b, 0), gente = [];
  estado.forEach((l, casa) => l.forEach((c, k) => {
    const [dx, dy] = casa ? [k % 2 ? 0.07 : l.length > 1 ? -0.05 : 0, k * COR_SOBE] : corFica[c], vai = o.vao?.includes(c);
    gente[c] = `<i class="corgente ${casa ? '' : 'fica'} ${vai ? `vai s${o.salto % 2} ${o.efeito || ''}` : ''}" data-key="c${c}" style="--x:${(corX(casa) + dx).toFixed(3)};--y:${(corY(casa) + 0.13 - dy).toFixed(3)};z-index:${casa ? (vai ? 20 : 10) + k : 14 - (c >> 1)}"><span>${corDoll(c)}${corNum(c)}${o.lider === c ? COR_COROA : ''}</span></i>`;
  }));
  const quem = estado.map((l, i) => l.length ? `${i ? i === 17 ? 'na chegada' : `na casa ${i}` : 'na largada'}: ${l.map(corNome).join(', ')}` : '').filter(Boolean).join('; ');
  return `<div class="corpista ${o.toca ? 'toca' : ''}" data-key="pista" style="--h:${H.toFixed(3)};--folga:${folga}px"><div class="cordentro" role="${o.toca ? 'group' : 'img'}" aria-label="A pista. ${quem}">${corEstrada()}${o.pecas || ''}${gente.join('')}${o.toca || ''}</div></div>`;
}
const corFrente = (e) => e.findLast((l) => l.length).at(-1);
const corChave = () => `nC${S.st.code}${S.st.game}.${S.st.round}`;

/* ---------- a jogada ---------- */
function corEsc() {
  const k = `${corChave()}.${S.st.volta}`;
  if (S.corE?.k !== k) S.corE = { k, tipo: 'volta', v: null };
  return S.corE;
}
const corDiz = ({ tipo, v }) => tipo === 'volta' ? `${corNome(v)} na frente nesta volta` : tipo === 'final' ? `${corNome(v)} campeão da corrida` : `${tipo === 'casca' ? 'Casca' : 'Turbo'} na casa ${v}`;
const COR_REGRA = {
  volta: () => 'Quem termina esta volta na frente? Vale 3, ou 5 se só você acertar. Errou, perde 1.',
  final: () => `Quem vence a corrida? Agora vale ${S.st.vale} e cai a cada volta. Errou, perde 1. Só uma vez!`,
  casca: () => 'Toque numa casa vazia. Quem parar nela volta 1, e você ganha 1 ponto por escorregão.',
  turbo: () => 'Toque numa casa vazia. Quem parar nela avança 1, e você ganha 1 ponto por impulso.',
};
function corAposta() {
  const s = S.st, e = corEsc(), joga = !s.fora && !s.meu, peca = joga && corEhPeca(e.tipo);
  const minha = corEhPeca(s.meu?.tipo) ? s.meu : peca && e.v ? e : null;
  const toca = peca ? Array.from({ length: 15 }, (_, i) => i + 2).filter((i) => !s.pista[i].length).map((i) => `<button class="corcasa" data-key="t${i}" data-a="corV" data-v="${i}" aria-pressed="${e.v === i}" aria-label="Casa ${i}" style="${corXY(i)}"></button>`).join('') : '';
  corMede([s.pista]);
  const pista = corPista(s.pista, [s.pista], joga ? 438 : 340, { lider: s.volta > 1 ? corFrente(s.pista) : null, pecas: minha ? corPeca(minha.v, minha.tipo, 'minha') : '', toca });
  const topo = `<div class="cortopo" data-key="topo"><strong>Volta ${s.volta}</strong>${cron()}</div>`;
  if (s.fora) return main('sky', corChave(), `${topo}${pista}<p class="lead" data-key="fora">Você entra na próxima corrida. Enquanto isso, torça em voz alta.</p>`, force('Largar sem esperar'), 'cors');
  if (s.meu) return main('sky', corChave(), `${topo}${pista}<p class="corminha" data-key="minha"><i>${COR_I[s.meu.tipo]}</i><span><b>${corDiz(s.meu)}</b>${missing()}</span></p><div data-key="mesa">${crowd(inPlay())}</div>`, force('Largar sem esperar'), 'cors');
  const nomes = `<ul class="corescolhe" data-key="quem">${s.cor.map((_, c) => `<li><button data-a="corV" data-v="${c}" aria-pressed="${e.v === c}">${corDoll(c, true)}${corNum(c)}<span>${corNome(c)}</span></button></li>`).join('')}</ul>`;
  const sel = e.v === null ? (peca ? 'Escolha uma casa' : 'Escolha um corredor') : peca ? `${COR_T[e.tipo]} na casa ${e.v}` : e.tipo === 'final' ? `Campeão: ${corNome(e.v)}` : `Na frente: ${corNome(e.v)}`;
  return main('sky', corChave(), `${topo}${pista}
    <div class="cortipos" data-key="tipos" role="group" aria-label="Sua jogada">${Object.keys(COR_T).map((k) => `<button data-a="corTipo" data-v="${k}" aria-pressed="${e.tipo === k}" ${k === 'final' && s.final ? 'disabled' : ''}>${COR_I[k]}<span>${COR_T[k]}</span></button>`).join('')}</div>
    <p class="corregra" data-key="regra">${COR_REGRA[e.tipo]()}</p>${peca ? `<p class="corseta" data-key="seta">${s.final ? `Seu campeão é ${corNome(s.final.c)}.` : 'Duas peças na mesma casa se anulam.'}</p>` : nomes}`,
  btn('corJoga', sel, `data-key="ok" ${e.v === null ? 'disabled' : ''}`), 'cors');
}

/* ---------- a corrida: a tela é função do tempo que passou, então quem recarrega cai no lance certo ---------- */
const COR_LANCE = 1400, COR_PULO = 230;
let corProx = 0;
function corMove(e, pilha, casa) { const n = e.map((l) => l.filter((c) => !pilha.includes(c))); n[casa] = [...n[casa], ...pilha]; return n; }
function corQuadro(ms) { // o que está na tela "ms" depois da largada, e quando muda de novo
  const s = S.st, t = ms - COR_LANCE, k = Math.floor(t / COR_LANCE);
  if (t < 0) return { e: s.pista, k: -1, muda: -t };
  if (k >= s.lances.length) return { e: s.lances.at(-1).depois, k: s.lances.length, muda: 0 };
  const l = s.lances[k], antes = k ? s.lances[k - 1].depois : s.pista, d = t - k * COR_LANCE, p = Math.floor(d / COR_PULO), resto = (n) => n - d;
  const anda = l.meio - l.de; // quem cruza a chegada pode andar menos que o dado
  if (p < anda) return { e: corMove(antes, l.pilha, l.de + p + 1), k, l, vao: l.pilha, salto: k + p, muda: resto((p + 1) * COR_PULO) };
  if (l.peca && d < anda * COR_PULO + 90) return { e: corMove(antes, l.pilha, l.meio), k, l, muda: resto(anda * COR_PULO + 90) };
  return { e: l.depois, k, l, vao: l.peca ? l.pilha : null, salto: k + anda, efeito: l.peca || '', fim: true, muda: resto(COR_LANCE) };
}
function corCorre() {
  const s = S.st, ms = calm.matches ? Infinity : Math.max(0, s.tempo * 1000 - restaMs()), q = corQuadro(ms), ant = `${s.volta}.${q.k}${q.fim ? 'f' : ''}`;
  clearTimeout(corProx);
  if (q.muda) corProx = setTimeout(() => { if (S.st?.phase === 'cor_corre') render(); }, q.muda + 12);
  if (S.corF !== ant) { S.corF = ant; if (q.fim) buzz(q.l.peca ? [30, 40, 60] : 14); }
  const volta = s.lances.reduce((v, o) => [...v, corMove(v.at(-1), o.pilha, o.meio), o.depois], [s.pista]);
  corMede(volta); // antes das peças, que dependem da altura de cada reta
  const pecas = s.pecas.map((o) => corPeca(o.casa, o.tipo, q.l?.peca && q.l.meio === o.casa && q.fim ? 'pega' : '')).join('') + (q.k < 0 ? s.nulas.map((c) => `<i class="corpeca nula" data-key="nu${c}" style="${corXY(c)}">${COR_I.casca}</i>`).join('') : '');
  const { l } = q, dono = l?.by ? (l.by === s.me ? 'sua' : `de ${esc(P(l.by).name)}`) : '';
  const fala = q.k < 0 ? ['Foi dada a largada!', s.nulas.length ? 'Peças na mesma casa se anularam.' : s.pecas.length ? 'Olha a pista!' : 'Pista limpa nesta volta.'] : !l ? [`${corNome(corFrente(q.e))} está na frente!`, 'Fim da volta.']
    : q.fim && l.peca === 'casca' ? ['Escorregou!', `Casca ${dono}: volta 1 casa.`] : q.fim && l.peca === 'turbo' ? ['Turbo!', `Turbo ${dono}: mais 1 casa.`]
      : [`${corNome(l.c)} anda ${l.casas}`, l.pilha.length > 1 ? `E leva ${lista(l.pilha.slice(1).map((c) => corEh(c) ? 'você' : corNome(c)))} nas costas.` : l.para === 17 ? 'Cruzou a chegada!' : `Vai para a casa ${l.meio}.`];
  return main('sky', corChave(), `<div class="cortopo" data-key="topo"><strong>Volta ${s.volta}</strong><ul class="corfila" data-key="fila" aria-hidden="true">${s.lances.map((o, i) => `<li class="${i < q.k ? 'foi' : i === q.k ? 'vez' : ''}">${corDoll(o.c, true)}</li>`).join('')}</ul></div>
    ${corPista(q.e, volta, 368, { vao: q.vao, salto: q.salto, efeito: q.efeito, pecas, lider: l || q.k < 0 ? null : corFrente(q.e) })}
    <div class="corfala" data-key="fala" role="status">${l ? `<b class="cordado" data-key="d${q.k}">${l.casas}</b>` : ''}<p><b>${fala[0]}</b>${fala[1]}</p></div>${s.meu ? `<p class="corminha fina" data-key="minha"><i>${COR_I[s.meu.tipo]}</i><span>${corDiz(s.meu)}</span></p>` : ''}`, force('Pular a corrida'), 'cors');
}
const corEh = (c) => corQuem(c).p === S.st.me;

/* ---------- a conta da volta ---------- */
const corSinal = (n) => n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0';
function corFez(i) { // o que a jogada de alguém deu
  const s = S.st, j = s.jogs[i];
  if (!j) return 'não jogou';
  if (j.tipo === 'volta') return `apostou em ${corEh(j.v) ? 'você' : corNome(j.v)}`;
  if (j.tipo === 'final') return j.v === undefined ? 'apostou no campeão, em segredo' : `campeão: ${corNome(j.v)}`;
  const n = s.ganho[i];
  return s.nulas.includes(j.v) ? `${COR_T[j.tipo]} na ${j.v}, anulad${j.tipo === 'casca' ? 'a' : 'o'}` : `${COR_T[j.tipo]} na ${j.v}: ${n ? n === 1 ? 'pegou 1' : `pegou ${n}` : 'ninguém parou'}`;
}
const corLista = () => { const s = S.st; return `<ul class="corconta" data-key="conta">${inPlay().filter((p) => p.id in s.ganho).sort((a, b) => s.ganho[b.id] - s.ganho[a.id] || s.pts[b.id] - s.pts[a.id]).map((p) => `<li data-key="g${p.id}"><i>${orn(p, '', true)}</i><span><b>${you(p.id)}</b>${corFez(p.id)}</span><em class="${s.ganho[p.id] > 0 ? 'mais' : s.ganho[p.id] < 0 ? 'menos' : ''}">${corSinal(s.ganho[p.id])}</em></li>`).join('')}</ul>`; };
function corMeu() {
  const s = S.st, j = s.meu, g = s.ganho?.[s.me];
  if (s.fora) return ['', ''];
  if (!j && !(s.me in s.ganho)) return ['Você entrou agora', 'Jogue na próxima volta.']; // posto na mesa com a conta na tela
  if (!j) return ['Você não jogou', 'Sem jogada, sem ponto.'];
  if (j.tipo === 'volta') return g > 0 ? [`Acertou! ${corSinal(g)}`, g === 5 ? 'Só você apostou certo.' : 'Aposta certeira.'] : ['Errou: −1', `Você apostou em ${corEh(j.v) ? 'você' : corNome(j.v)}.`];
  if (j.tipo === 'final') return ['Aposta guardada', `${corNome(j.v)} tem que vencer a corrida.`];
  return g > 0 ? [`${j.tipo === 'casca' ? 'Pegou gente!' : 'Deu impulso!'} ${corSinal(g)}`, `${COR_T[j.tipo]} na casa ${j.v}.`] : ['Nada desta vez', s.nulas.includes(j.v) ? 'Outra peça na mesma casa anulou a sua.' : `Ninguém parou na casa ${j.v}.`];
}
function corPaga() {
  const s = S.st, [a, b] = corMeu(), eu = P(s.me).done, g = s.ganho[s.me] || 0;
  return main(g > 0 ? 'green' : 'sky', corChave(), `<div class="cortopo" data-key="topo"><strong>Volta ${s.volta}</strong>${cron()}</div>
    ${corPista(s.pista, [s.pista], 400, { lider: s.lider })}
    <div class="corfala paga" data-key="fala" role="status">${corNum(s.lider)}<p><b>${corNome(s.lider)} ${corEh(s.lider) ? 'lidera' : 'na frente'}</b>${a ? `<strong>${a}</strong> ${b}` : ''}</p></div>
    <h2 data-key="h">Nesta volta</h2>${corLista()}`,
  (s.fora ? '' : eu ? `<p class="waiting" data-key="esp">${missing()}</p>` : btn('corVai', 'Próxima volta', 'data-key="vai"')) + force('Seguir sem esperar'), 'cors');
}

/* ---------- a chegada ---------- */
function corFim() {
  const s = S.st, key = rkey('nCf'), c = s.camp, nome = corNome(c), t = corEh(c) ? 'Você venceu a corrida!' : `${nome} venceu!`;
  const ordem = s.pista.flatMap((l) => l).reverse(), ap = inPlay().filter((p) => s.finais[p.id]).sort((a, b) => s.premio[b.id] - s.premio[a.id]);
  return main(s.premio[s.me] > 0 || corEh(c) ? 'green' : 'sky', key, `<div class="stage tight">${RAYS}<div class="corvence">${COR_COROA}${corDoll(c)}</div><h1 class="big pop" style="font-size:${fit(t, 330, 50)}px">${t}</h1><ol class="corordem">${ordem.map((o, i) => `<li style="--i:${i}"><em>${i + 1}º</em>${corDoll(o, true)}<span>${corNome(o)}</span></li>`).join('')}</ol></div>
    ${prendaCard()}<h2>Quem apostou no campeão</h2>${ap.length ? `<ul class="corconta">${ap.map((p) => `<li data-key="a${p.id}"><i>${orn(p, '', true)}</i><span><b>${you(p.id)}</b>${corEh(s.finais[p.id].c) ? 'você' : corNome(s.finais[p.id].c)}, na volta ${s.finais[p.id].volta}</span><em class="${s.premio[p.id] > 0 ? 'mais' : 'menos'}">${corSinal(s.premio[p.id])}</em></li>`).join('')}</ul>` : '<p class="note">Ninguém arriscou.</p>'}
    <h2>Placar</h2>${scores()}<h2>A última volta</h2>${corLista()}`, onward(), 'result');
}

/* ---------- ligações com o app ---------- */
T_NOPACK.push('corrida'); // não usa palavras: serve para qualquer grupo
NEW_OPTIONS.corrida = () => '<p class="note">Uma partida é uma corrida de umas 6 voltas: menos de 5 minutos. Com menos de 5 pessoas, os bichos da casa completam a largada.</p>';
NEW_RESULTS.push('cor_fim');
Object.assign(NEW_SCREENS, { cor_aposta: corAposta, cor_corre: corCorre, cor_paga: corPaga, cor_fim: corFim });
Object.assign(NEW_ACTS, {
  corTipo(d) { const e = corEsc(); if (e.tipo === d.v) return; if (corEhPeca(e.tipo) !== corEhPeca(d.v)) e.v = null; e.tipo = d.v; buzz(10); render(); },
  corV(d) { const e = corEsc(), v = Number(d.v); e.v = e.v === v ? null : v; buzz(14); render(); },
  corJoga() { const { tipo, v } = corEsc(); if (v === null) return; buzz([20, 40, 40]); tell({ t: 'cor_joga', tipo, v, n: S.st.volta }); },
  corVai() { buzz(14); tell({ t: 'cor_vai', n: S.st.volta }); },
});

const corArte = `<svg viewBox="0 0 120 120" aria-hidden="true">${dG(`${dP('M4 92h112v20H4z', '#f3cf94')}${dL('M16 102h12M42 102h12M68 102h12M94 102h12', '#a8692c')}`, 4)}<g transform="translate(22 32) scale(.78)">${COR_BICHO.caramelo[1].replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g><g transform="translate(34 -2) scale(.62)">${COR_BICHO.pato[1].replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>${dG(`${dL('M100 92V26')}${dP('M100 28H82v20h18z', '#fff')}${dP('M100 28h-9v10h9zM91 38h-9v10h9z', DK)}`, 3.5)}</svg>`;
Object.assign(NEW_GAMES, {
  corrida: { name: 'Corrida de Cavalinho', line: 'Aposte em quem ganha e encha a pista de casca de banana.', art: corArte,
    how: ['Cinco corredores, da mesa e dos bichos da casa, disputam 16 casas. Eles andam sozinhos: a cada volta, cada um avança de 1 a 3.', 'Quem para numa casa ocupada sobe nas costas e pega carona. No alto da pilha é quem está na frente.', 'A cada volta, todos escolhem uma jogada em segredo: apostar em quem lidera, apostar no campeão, pôr uma casca ou pôr um turbo.', 'A corrida acaba quando alguém passa da casa 16.'],
    pts: 'Acertar o líder da volta vale 3, ou 5 se só você acertou. O campeão vale 8 na primeira volta e 2 a menos a cada volta, até 2. Aposta errada tira 1. Cada um que cai na sua casca ou no seu turbo dá 1.' },
});
NEW_PAYS.corrida = 'quem terminar com menos pontos.';

const tBicho = (k, x, y, w) => `<svg x="${x}" y="${y}" width="${w}" height="${w * 1.1}" viewBox="0 0 80 88" overflow="visible">${COR_BICHO[k][1].replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
const tPista = (y, de) => `${tBox(-6, y, 332, 56, '#f3cf94', 6)}${[0, 1, 2, 3].map((i) => tText(de + i, 40 + i * 80, y + 41, 30, '#7a4c1c')).join('')}`;
const tCorI = (k, x, y, w) => `<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 0 48 48" overflow="visible">${COR_I[k].replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
Object.assign(NEW_TUT, {
  corrida: (c) => [
    ['sky', 'Cinco correm sozinhos. Quem chega primeiro vence.', `${tPista(232, 13)}${tFly(300, -90, 0, tDoll(c[0], 238, 146, 80))}${tFly(700, -110, 0, tBicho('caramelo', 160, 146, 80))}${tFly(1100, -60, 0, tBicho('pato', 0, 146, 80))}${tCorI('volta', 246, 60, 70)}`],
    ['yellow', 'Parou em cima? Vai de carona, e na frente!', `${tPista(232, 5)}${tFly(1500, -160, 0, `${tBicho('capivara', 156, 142, 86)}${tG('tfly', 500, tDoll(c[1], 158, 88, 84), '--x:-60px;--y:-70px')}`)}${tPop(2300, tCard(200, 26, 150, 'Líder!', '#ff5a4d', '#fff'))}`],
    ['green', 'Aposte em quem lidera a volta ou no campeão.', `${tBox(14, 24, 140, 150, '#fff', 20)}${tCorI('volta', 48, 38, 72)}${tText('Líder', 84, 156, 32)}${tBox(166, 24, 140, 150, '#fff', 20)}${tCorI('final', 200, 38, 72)}${tText('Campeão', 236, 156, 30)}${tPop(1100, tPts(84, 224, '+3'))}${tPop(1600, tPts(236, 224, '+8'))}`],
    ['pink', 'Ou ponha casca e turbo na pista.', `${tPista(232, 5)}${tCorI('casca', 92, 180, 56)}${tCorI('turbo', 252, 180, 56)}${tFly(900, -110, -20, tG('thop', 1600, tBicho('jegue', 76, 116, 84)))}${tPop(1900, tCard(110, 40, 190, 'Volta 1 casa'))}${tPop(2300, tPts(276, 62, '+1'))}`],
  ],
});
