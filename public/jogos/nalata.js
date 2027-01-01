'use strict';
/* Na Lata: quinze símbolos, um celular por pessoa no centro da mesa, e o grito na ponta da língua. Regras em jogos/nalata.js. */

/* ---------- os símbolos: forma e cor diferentes, para dar para ver do outro lado da mesa ---------- */
// [nome, cor do cartão, desenho, letra clara?]
const latD = (d, f = '#fff') => `<path d="${d}" fill="${f}"/>`, latL = (d) => `<path d="${d}" fill="none"/>`;
const LAT_S = [
  ['Raio', '#ffc83d', latD('M58 6L20 56h24L36 94l44-54H55z')],
  ['Gota', '#2d62c4', latD('M50 6q34 40 34 58a34 32 0 0 1-68 0Q16 46 50 6z') + latL('M34 62q0 16 16 18'), 1],
  ['Coração', '#e0343c', latD('M50 90C8 62 6 40 12 26 22 8 44 14 50 32 56 14 78 8 88 26c6 14 4 36-38 64z'), 1],
  ['Folha', '#1f8a55', latD('M14 86Q4 18 88 10 92 92 22 80z') + latL('M10 92L62 38M36 64V44M48 52h20'), 1],
  ['Lua', '#45368f', latD('M62 8a43 43 0 1 0 30 56A36 36 0 0 1 62 8z'), 1],
  ['Pipa', '#ff8a3d', latD('M52 4l30 32-30 42-30-42z') + latL('M52 4v74M22 36h60M52 78q-16 4-4 10t-8 8')],
  ['Peixe', '#2fb5ac', latD('M6 50q30-38 62-8l24-20v56L68 58Q36 88 6 50z') + '<circle cx="28" cy="46" r="4" fill="#0c2e25"/>'],
  ['Chave', '#a8703c', latD('M92 42H50a22 22 0 1 0 0 16h10v14h12V58h6v14h14z') + '<circle cx="28" cy="50" r="7" fill="#a8703c"/>', 1],
  ['Estrela', '#ff8fbf', latD('M50 6l13 29 31 4-23 21 6 32-27-16-27 16 6-32L6 39l31-4z')],
  ['Guarda-chuva', '#a4d649', latD('M6 52a44 42 0 0 1 88 0q-11-9-22 0-11-9-22 0-11-9-22 0-11-9-22 0z') + latL('M50 4v6M50 50v34q0 10-10 10t-10-10')],
  ['Casa', '#8fd0f0', latD('M8 50L50 10l42 40H80v40H20V50z') + latD('M42 90V62h16v28z', '#0c2e25')],
  ['Olho', '#c7a2ee', latD('M4 50q46-60 92 0-46 60-92 0z') + '<circle cx="50" cy="50" r="17" fill="#0c2e25"/>'],
  ['Cacto', '#f4e3b6', latD('M40 92V72H28Q14 72 14 56V42h12v12q0 6 6 6h8V20q0-12 10-12t10 12v28h8q6 0 6-6V32h12v14q0 16-14 16H60v30z')],
  ['Sino', '#cf1f74', latD('M50 8q28 4 28 36 0 20 12 32H10q12-12 12-32Q22 12 50 8z') + latD('M38 78a12 12 0 0 0 24 0z'), 1],
  ['Xícara', '#98a7ad', latD('M14 36h56v28q0 22-28 22T14 64z') + latL('M70 44q20-4 20 10T68 68M30 24q-6-8 0-16M46 24q-6-8 0-16')],
];
const latSvg = (s) => `<svg viewBox="0 0 100 100" role="img" aria-label="${LAT_S[s][0]}"><g stroke="#0c2e25" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">${LAT_S[s][2]}</g></svg>`;
const latCor = (s) => `--c:${LAT_S[s][1]};--t:${LAT_S[s][3] ? '#fff' : '#0c2e25'}`;
const latPt = (n) => `<u aria-label="${n} ${n === 1 ? 'ponto' : 'pontos'}">${n}</u>`;

/* ---------- a mesa: o meu cartão grande, e o de cada um logo abaixo ---------- */
const latBaixa = () => innerHeight < 660; // navegador com a barra à mostra: tudo encolhe (o mesmo corte está em jogos.css)
function latLetra(t, fila) { // a palavra mais comprida cabe inteira, e o resto em até três linhas
  const w = (Math.min(innerWidth, 480) - 45) / 2 - (fila > 4 ? 66 : 76), h = (fila > 4 ? 34 : fila > 2 ? 37 : 66) - (latBaixa() ? 10 : 0);
  return Math.max(10, Math.min(fila > 4 ? 15 : 19, w / (Math.max(...t.split(' ').map((x) => x.length)) * 0.6), Math.sqrt((w * h) / (0.72 * t.length)))).toFixed(1);
}
// no cartão deitado, o que sobra ao lado do símbolo: quatro linhas de até 28 px
function latLado(t) {
  const baixa = latBaixa(), svg = baixa ? 76 : 108, w = Math.min(innerWidth, 480) - svg - (baixa ? 136 : 126), h = baixa ? 74 : 106;
  return Math.max(13, Math.min(28, w / (Math.max(...t.split(' ').map((x) => x.length)) * 0.6), Math.sqrt((w * h) / (0.72 * t.length)))).toFixed(1);
}
function latCartao(p, grande, fila) {
  const s = S.st, o = s.mesa[p.id];
  return grande ? `<div class="latmeu" data-key="eu${o.v}" style="${latCor(o.s)}">${latSvg(o.s)}<b style="font-size:${grande === 'lado' ? latLado(o.c) : roomy(o.c, 285, latBaixa() ? 60 : 90, 48)}px">${esc(o.c)}</b>${latPt(s.pontos[p.id])}</div>`
    : `<li data-key="c${p.id}.${o.v}" style="${latCor(o.s)}">${latSvg(o.s)}<p><b style="font-size:${latLetra(o.c, fila)}px">${esc(o.c)}</b><small>${latPt(s.pontos[p.id])}<span>${you(p.id)}</span></small></p></li>`;
}
function latVira() {
  const s = S.st, eu = s.mesa[s.me], l = inPlay().filter((p) => p.id !== s.me && s.mesa[p.id]), fila = Math.ceil(l.length / 2), min = Math.ceil(restaMs() / 60000);
  if (eu && S.latV !== s.game + '.' + eu.v) { if (S.latV?.startsWith(s.game + '.')) buzz(25); S.latV = s.game + '.' + eu.v; }
  const aviso = s.comeca ? '<b>Celulares no centro, tela para cima!</b>' : `Viu um igual? Grite! Até ${s.alvo} pontos, ${min > 1 ? `faltam ${Math.min(8, min)} min` : 'último minuto'}.`;
  return main('night', `latV${s.code}${s.game}`, `<p class="latdica ${s.comeca ? 'comeca' : ''}" data-key="dica">${s.fora || !eu ? s.cheia ? 'A mesa está cheia. Você entra na próxima.' : 'Você está só olhando desta vez.' : aviso}</p>${eu ? latCartao({ id: s.me }, fila > 4 ? 'lado' : 'alto') : ''}<ul class="latmesa f${fila}" data-key="mesa">${l.map((p) => latCartao(p, '', fila)).join('')}</ul>`, force('Encerrar a partida'), `lat ${fila > 4 ? 'latcheia' : ''}`);
}

/* ---------- o duelo, que a tela só confirma depois de dar tempo de notar ---------- */
function latDuelo() {
  const s = S.st, [a, b] = s.duelo, key = `latD${s.code}${s.game}.${s.nd}`, cat = (i) => s.mesa[i].c, simb = s.mesa[a].s, duelo = s.duelo.includes(s.me);
  if (S.latK !== key) { S.latK = key; buzz(duelo ? [160, 60, 160] : 40); }
  if (s.saiu) {
    if (S.latF !== key) { S.latF = key; if (s.saiu === s.me) { buzz([40, 40, 200]); confetti(50); } }
    const ok = P(s.saiu), eu = s.saiu === s.me;
    return main(s.saiu === 'ninguem' ? 'sky' : eu ? 'green' : duelo ? 'red' : 'green', key + 'f', `<div class="stage latsaiu">${s.saiu === 'ninguem' ? `<i>${latSvg(simb)}</i><h1 class="big">Ninguém levou!</h1>` : `<i>${orn(ok)}</i><h1 class="big pop" style="font-size:${eu ? 60 : fit(ok.name, 320, 56)}px">${eu ? 'Ponto seu!' : esc(ok.name)}</h1><p class="lead">${eu ? `Você tem ${s.pontos[s.me]}.` : `Falou primeiro: ${s.pontos[s.saiu]} de ${s.alvo}.`}</p>`}</div>`, '', 'lat');
  }
  if (duelo) {
    const o = a === s.me ? b : a;
    return main('red', key, `${cron()}<div class="latgrita" data-key="g"><p>Grite!</p><h1 style="font-size:${roomy(cat(o), 320, latBaixa() ? 120 : 210, 84)}px">${esc(cat(o))}</h1><div style="${latCor(simb)}">${latSvg(simb)}<span>a categoria de<b>${esc(P(o).name)}</b></span></div><p class="latnota">Já gritou? Espere os juízes.</p></div>`, force('Seguir sem ponto'), 'lat');
  }
  const meu = s.votos[s.me], quem = (i) => Object.values(s.votos).filter((v) => v === i).length, julga = !s.fora;
  const lado = (i, o) => `<button class="latlado" data-key="l${i}" data-a="latPonto" data-id="${i}" aria-pressed="${meu === i}" ${julga ? '' : 'disabled'} style="${latCor(simb)}">${orn(P(i))}<span><b style="font-size:${fit(P(i).name, 190, latBaixa() ? 32 : 38)}px">${esc(P(i).name)}</b><small>tem que dizer</small><strong>${esc(cat(o))}</strong></span>${quem(i) ? `<u>${quem(i)} ${quem(i) > 1 ? 'votos' : 'voto'}</u>` : ''}</button>`;
  return main('yellow', key, `<div class="lattopo" data-key="topo"><h1 class="big q">${julga ? 'Quem falou primeiro?' : 'Duelo na mesa!'}</h1>${cron()}</div><div class="latlados" data-key="lados">${lado(a, b)}${lado(b, a)}</div>
    <p class="latnota" data-key="nota" role="status">${!julga ? s.cheia ? 'A mesa está cheia. Você entra na próxima.' : 'Você está só olhando desta vez.' : meu ? 'Falta mais um juiz concordar. Dá para mudar.' : s.pede > 1 ? 'Vale quando dois juízes concordam.' : 'Você é o juiz: a sua palavra vale.'}</p>`,
  (julga ? `<button class="link" data-key="ng" data-a="latPonto" data-id="ninguem" aria-pressed="${meu === 'ninguem'}">${meu === 'ninguem' ? 'Você disse: ninguém acertou' : 'Ninguém acertou'}</button>` : '') + force('Seguir sem ponto'), 'lat latjuiz');
}

/* ---------- o fim ---------- */
function latFim() {
  const s = S.st, key = rkey('latF'), l = inPlay().filter((p) => p.id in s.pontos).sort((a, b) => s.pontos[b.id] - s.pontos[a.id]), topo = s.pontos[l[0].id], m = l.filter((p) => s.pontos[p.id] === topo).map((p) => p.id);
  const t = !topo ? 'Ninguém pontuou!' : m.length > 1 ? 'Empate no grito!' : m[0] === s.me ? 'Você ganhou no grito!' : `${P(m[0]).name} ganhou no grito!`;
  return main(topo && m.includes(s.me) ? 'green' : 'sky', key, `<div class="stage tight">${RAYS}${topo ? `<div class="latvence">${m.slice(0, 3).map((i) => orn(P(i))).join('')}</div>` : ''}<h1 class="big pop" style="font-size:${fit(t, 330, 50)}px">${esc(t)}</h1><p class="lead">${s.duelos === 1 ? 'Foi 1 duelo' : `Foram ${s.duelos} duelos`}. ${topo >= s.alvo ? `Chegou a ${topo} primeiro.` : topo ? `O tempo acabou com ${topo} na frente.` : ''}</p></div>
    ${prendaCard()}<h2>Placar</h2>${scores()}`, onward(), 'result');
}

/* ---------- ligações com o app ---------- */
NEW_RESULTS.push('lat_fim');
Object.assign(NEW_SCREENS, { lat_vira: latVira, lat_duelo: latDuelo, lat_fim: latFim });
Object.assign(NEW_ACTS, { latPonto(d) { if (S.st.phase !== 'lat_duelo' || S.st.saiu || S.st.votos[S.st.me] === d.id) return; buzz([20, 30, 50]); tell({ t: 'lat_ponto', id: d.id, n: S.st.nd }); } });
NEW_OPTIONS.nalata = () => { const n = S.st.players.length; return `<p class="note">De 3 a 12 pessoas, em volta de uma mesa. Vence quem fizer ${n > 9 ? 4 : 5} pontos primeiro, ou quem estiver na frente depois de 8 minutos.</p><p class="note">Aumentem o brilho e deixem os celulares no centro. Cada um mostra a mesa toda: também dá para jogar olhando só o seu.</p>`; };

const latSolta = (s, x, y, w, g = 0) => `<g transform="translate(${x} ${y}) rotate(${g} ${w / 2} ${w / 2})"><rect width="${w}" height="${w}" rx="${w / 6}" fill="${LAT_S[s][1]}" stroke="#0c2e25" stroke-width="4"/><svg x="${w * 0.14}" y="${w * 0.14}" width="${w * 0.72}" height="${w * 0.72}" viewBox="0 0 100 100">${latSvg(s).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg></g>`;
const latArte = `<svg viewBox="0 0 120 120" aria-hidden="true">${latSolta(0, 4, 40, 54, -10)}${latSolta(0, 62, 44, 54, 9)}<path d="M42 30L34 12M60 26V6M78 30l8-18" fill="none" stroke="#d3222a" stroke-width="7" stroke-linecap="round"/></svg>`;
Object.assign(NEW_GAMES, {
  nalata: { name: 'Na Lata', line: 'Símbolo igual? Grite antes do outro!', art: latArte,
    how: ['Ponham os celulares no centro da mesa. Cada um mostra um símbolo e uma categoria, e de 4 em 4 segundos a carta de alguém muda.', 'Apareceu em outro celular um símbolo igual ao seu? Duelo! Grite algo da categoria da outra pessoa antes que ela grite algo da sua.', 'Gritou e a tela não disse nada? É de propósito: ela só confirma o duelo 3 segundos depois, para não entregar. Quem gritou espera os juízes.', 'Cada celular mostra a mesa toda, então também dá para jogar olhando só o seu.', 'Quem está fora do duelo toca em quem falou primeiro. Vale quando dois concordam; com três pessoas na mesa, basta um.'],
    pts: 'Cada duelo vencido vale 1. Quem fizer 5 primeiro vence, ou 4 se houver 10 pessoas ou mais. A partida acaba em 8 minutos.' },
});
NEW_PAYS.nalata = 'alguém que venceu menos duelos.';

const tLatCel = (s, x, y, t) => `${tBox(x, y, 100, 128, '#fff', 14)}${latSolta(s, x + 14, y + 10, 72)}${tText(t, x + 50, y + 114, 24)}`;
Object.assign(NEW_TUT, {
  nalata: (c) => [
    ['sky', 'Um símbolo, uma categoria.', `${[[0, 'Fruta'], [2, 'Cor'], [4, 'Animal']].map(([s, t], i) => tPop(250 + i * 400, tLatCel(s, 4 + i * 106, 40, t))).join('')}${c.slice(0, 3).map((p, i) => tDoll(p, 20 + i * 106, 204, 76)).join('')}`],
    ['red', 'Igual? Grite a do outro!', `${tLatCel(2, 20, 84, 'Fruta')}${tOut(900, tLatCel(6, 200, 84, 'Animal'))}${tPop(1000, tLatCel(2, 200, 84, 'Animal'))}${tDoll(c[0], 26, 214, 80)}${tDoll(c[1], 210, 214, 80)}${tPop(1900, tSay(84, 10, 140, 'Gato!', 60, '#ffc83d'))}`],
    ['night', 'A tela atrasa de propósito.', `${tLatCel(2, 20, 84, 'Fruta')}${tLatCel(2, 200, 84, 'Animal')}${tDoll(c[0], 26, 214, 80)}${tDoll(c[1], 210, 214, 80)}${tPop(300, tSay(72, 10, 132, 'Gato!', 60, '#ffc83d'))}${tPop(700, tSay(250, 10, 116, 'Uva!', 250, '#ffc83d'))}${tPop(1500, tText('3 s', 160, 140, 34, '#fff'))}${tPop(2400, tCard(160, 226, 112, 'Duelo!', '#d3222a', '#fff'))}`],
    ['yellow', 'Quem está fora toca em quem falou primeiro.', `${tPop(200, tBox(8, 8, 146, 130, LAT_S[2][1], 20) + tDoll(c[0], 36, 20, 92))}${tPop(200, tBox(166, 8, 146, 130, LAT_S[2][1], 20) + tDoll(c[1], 194, 20, 92))}${tFly(1000, 0, 80, tArrow(82, 146, 0))}${tPop(1800, tPts(140, 24, '+1'))}${tDoll(c[2], 60, 206, 84)}${tDoll(c[3], 176, 206, 84)}`],
  ],
});
