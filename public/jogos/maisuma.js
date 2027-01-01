'use strict';
/* Só Mais Uma: uma bandeja de coxinhas, e a mesa toda resolvendo junto se puxa a próxima. Regras em jogos/maisuma.js. */

/* ---------- as cartas ---------- */
const MAI_COR = ['', '#ffffff', '#ffe27a', '#ffb27a', '#ffb3c9', '#cdb6f7', '#9ad8f5', '#8fdcb4', '#c5e37c', '#ff9d94', '#eec49c'];
const maiCoxinha = (x, y, s, cara = '') => `<g transform="translate(${x} ${y}) scale(${s})">${dP('M20 2q2 9 10 16 9 7 9 17 0 13-19 13T1 35q0-10 9-17 8-7 10-16z', '#dd9440')}${dL('M9 34l2 2M15 26l2 1M28 27l2-1M31 36l2-1M14 41l2-1', '#9a5a1c', 2.5)}${cara}</g>`;
const maiCara = `${dE(14, 31, 2.6)}${dE(26, 31, 2.6)}${dL('M15 38q5 5 10 0', DK, 2.5)}`;
const maiRede = (g) => `<svg viewBox="0 0 60 84" aria-hidden="true">${g}</svg>`;
const maiFundo = (c) => `<rect x="2" y="2" width="56" height="80" rx="9" fill="${c}" stroke="${DK}" stroke-width="4"/>`;
// o copo que borbulha salva a barriga; a bandeja dobra a conta
const maiCopo = dG(`${dP('M17 42h26l-3 32H20z', '#fff')}${dP('M18 52h24l-2 22H20z', '#7fd6e8')}<circle cx="26" cy="64" r="2.500" fill="#fff"/><circle cx="33" cy="58" r="2.500" fill="#fff"/><circle cx="31" cy="46" r="2" fill="#7fd6e8"/>`, 3);
const MAI_FACE = {
  chance: maiRede(`${maiFundo('#fff')}<path d="M4 11q0-7 7-7h38q7 0 7 7v23H4z" fill="#3fb6cf"/>${dT('2ª', 30, 21, 17, '#fff')}${dT('chance', 30, 32, 12, '#fff')}${maiCopo}`),
  dobro: maiRede(`${maiFundo('#0c2e25')}${dT('×2', 30, 42, 32, '#ffc83d')}${dG(`${maiCoxinha(9, 48, 0.5)}${maiCoxinha(31, 48, 0.5)}${dL('M9 74h42', '#fff')}`, 3)}`),
};
for (let n = 1; n <= 10; n++) MAI_FACE[n] = maiRede(`${maiFundo(MAI_COR[n])}${dT(n, 30, 45, n > 9 ? 42 : 48)}${dG(maiCoxinha(19, 51, 0.56), 4)}`);
const MAI_COSTAS = maiRede(`${maiFundo('#d3222a')}<rect x="8" y="8" width="44" height="68" rx="5" fill="none" stroke="#ffc83d" stroke-width="2.500"/>${dG(maiCoxinha(13, 22, 0.85, maiCara), 3)}`);
const MAI_DIZ = { chance: 'Segunda Chance', dobro: 'Dobro' };
const maiNome = (c) => MAI_DIZ[c] || String(c);

/* ---------- contas, iguais às do servidor ---------- */
const maiNums = (l) => l.filter(Number.isInteger);
const maiSoma = (l) => maiNums(l).reduce((a, b) => a + b, 0) * (l.includes('dobro') ? 2 : 1) + (new Set(maiNums(l)).size > 6 ? 15 : 0);
// a virada tem dois tempos: as costas tremendo e a carta aberta. É função do relógio, então quem recarrega cai no tempo certo
const MAI_TREME = 1000;
let maiProx = 0;
function maiAberta() {
  const s = S.st; if (s.phase !== 'mais_vira') return true;
  const falta = MAI_TREME - (s.tempo * 1000 - restaMs());
  if (falta <= 0 || calm.matches) return true;
  clearTimeout(maiProx); maiProx = setTimeout(() => { if (S.st?.phase === 'mais_vira') render(); }, falta + 12);
  return false;
}
// o que cada pessoa tem na tela agora: { mao, est, nova: a carta que acabou de sair, salvou }
function maiDe(i, aberta) {
  const s = S.st, mao = s.maos[i] || [], nova = s.veio?.[i];
  if (nova === undefined) return { mao, est: s.est[i] };
  if (!aberta) return { mao: [...mao, 'costas'], est: 'joga', gira: true };
  return { mao: [...mao, nova], est: s.est[i], nova, salvou: !!s.salvou[i] };
}

/* ---------- peças ---------- */
function maiCartas({ mao, est, nova, salvou, gira }, mini) {
  const fim = mao.length - 1, vale = (c) => Number.isInteger(c);
  return mao.map((c, k) => {
    const bis = vale(c) && nova === c && (est === 'estourou' || salvou), cls = [gira && k === fim ? 'treme' : '', nova !== undefined && k === fim ? 'abre' : '', bis ? 'bis' : '', salvou && c === 'chance' ? 'gasta' : ''].join(' ');
    return mini ? `<i class="${cls} ${c}" data-key="k${k}" style="--c:${MAI_COR[c] || ''}">${c === 'costas' ? '' : c === 'chance' ? '2ª' : c === 'dobro' ? '×2' : c}</i>` : `<li class="maicarta ${cls}" data-key="k${k}" style="--k:${k}" aria-label="${c === 'costas' ? 'carta virada' : maiNome(c)}">${MAI_FACE[c] || MAI_COSTAS}</li>`;
  }).join('');
}
const MAI_EST = { parou: 'parou', estourou: 'estourou!', sete: 'sete!' };
const maiFora = (p) => `<i class="maicaco">${orn(p, '', true)}</i>`;
function maiLugar(p, d, cls = '') {
  const v = d.est === 'estourou' ? 0 : maiSoma(d.salvou ? d.mao.slice(0, -1) : d.mao); // a repetida que a Segunda Chance salvou não soma
  return `<li data-key="p${p.id}" class="mailugar ${d.est} ${p.id === S.st.me ? 'eu' : ''} ${cls}">${maiFora(p)}<span><b>${you(p.id)}</b><small>${d.salvou ? 'salvou!' : MAI_EST[d.est] || (S.st.phase === 'mais_escolhe' ? p.done ? 'decidiu' : 'pensando' : S.st.veio && !(p.id in S.st.veio) ? 'chegou' : 'puxou')}</small></span><em>${v}</em><div>${maiCartas(d, true)}</div></li>`;
}
function maiMesa(aberta) { // quem ainda puxa vem na frente
  const s = S.st, l = inPlay().filter((p) => p.id !== s.me && s.maos[p.id]), joga = (p) => s.veio ? s.veio[p.id] !== undefined : s.est[p.id] === 'joga';
  return `<ul class="maimesa" data-key="mesa">${[...l.filter(joga), ...l.filter((p) => !joga(p))].map((p) => maiLugar(p, maiDe(p.id, aberta))).join('')}</ul>`;
}
const maiOu = (l) => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} ou ${l.at(-1)}`;
const maiChave = () => `mM${S.st.code}${S.st.game}.${S.st.round}`;

/* ---------- a rodada: escolher e virar são a mesma tela ---------- */
function maiFala(d, aberta) {
  const s = S.st, vira = s.phase === 'mais_vira', sete = s.acaba && aberta && Object.keys(s.est).filter((i) => s.est[i] === 'sete');
  if (vira && !aberta) return d.gira ? ['Vai virar…', 'Segura o coração!'] : ['Olha a mesa…', 'As cartas vão virar.'];
  if (d.est === 'sete') return ['Sete diferentes!', 'Mais 15 pontos, e a rodada acabou.'];
  if (d.est === 'estourou') return ['Estourou!', d.nova ? `Saiu outro ${d.nova}. Foi tudo embora.` : 'Nesta rodada não sobrou nada.'];
  if (sete?.length) return [`${lista(sete.map(vc))} fechou sete!`, 'A rodada acabou. Quem não estourou guarda os pontos.'];
  if (d.salvou) return ['Ufa!', `Outro ${d.nova}, mas a Segunda Chance salvou.`];
  if (d.nova === 'dobro') return s.maos[s.me].includes('dobro') ? ['Outro Dobro!', 'Só um conta, mas pelo menos você não estourou.'] : ['Dobro!', 'Sua soma vale duas vezes.'];
  if (d.nova === 'chance') return ['Segunda Chance!', 'Ela salva você de um número repetido.'];
  if (d.nova) return [`Passou! Mais ${d.nova}.`, 'Esse você ainda não tinha.'];
  if (d.est === 'parou') return ['Você parou.', 'Agora é só assistir aos gulosos.'];
  return s.eu ? [s.eu === 'puxa' ? 'Mais uma!' : 'Chega pra mim.', missing()] : null;
}
function maiJogo() {
  const s = S.st, aberta = maiAberta(), escolhe = s.phase === 'mais_escolhe', relogio = `<div class="maitopo" data-key="topo">${escolhe ? cron() : `<p class="maivirando">${aberta ? 'Virou!' : 'Virando…'}</p>`}</div>`;
  const pe = escolhe ? force('Virar sem esperar') : '';
  if (s.fora || !s.maos[s.me]) return main('sky', maiChave(), `${relogio}<p class="lead" data-key="fora">${isHost() ? 'Você ainda não está na partida. Toque em “Pôr na mesa” para entrar agora.' : `Peça para ${esc(P(s.host).name)} pôr você na mesa: dá para entrar agora, sem parar o jogo.`}</p>${maiMesa(aberta)}`, pe, 'mais');
  const d = maiDe(s.me, aberta), toca = `${s.vez}${s.phase}${aberta}`;
  if (S.maiT !== toca) { // uma vez por virada
    S.maiT = toca;
    if (!escolhe && aberta && d.nova !== undefined) { buzz(d.est === 'estourou' ? [120, 50, 220] : d.est === 'sete' ? [40, 40, 40, 40, 200] : 20); if (d.est === 'sete') confetti(); else if (d.nova === 'dobro') sparks(innerWidth / 2, innerHeight * 0.35); }
    else if (!escolhe && !aberta && d.gira) buzz([12, 90, 12, 90, 12, 90, 12]);
  }
  const limpa = d.mao.filter((c) => c !== 'costas'), nums = maiNums(d.est === 'estourou' || d.salvou ? s.maos[s.me] : limpa), total = d.est === 'estourou' ? 0 : maiSoma(d.salvou ? s.maos[s.me] : limpa), fala = maiFala(d, aberta), joga = d.est === 'joga' && (escolhe || d.nova !== undefined || d.gira), preso = s.eu || !escolhe; // na virada os botões ficam, presos, para a tela não pular
  const risco = [...nums].sort((a, b) => a - b), sete = new Set(nums).size;
  const texto = fala ? `<b>${fala[0]}</b>${fala[1]}` : `<b>Não pode repetir</b>${limpa.includes('chance') ? `Se sair outro ${maiOu(risco)}, a Segunda Chance salva uma vez.` : `Outro ${maiOu(risco)} estoura.`}`;
  const tom = d.est === 'estourou' ? 'red' : d.est === 'parou' ? 'green' : d.est === 'sete' ? 'pink' : 'yellow';
  return main(tom, maiChave(), `${relogio}
    <ul class="maimao ${d.est} ${d.est !== 'joga' && d.nova === undefined ? 'quieta' : ''} ${d.mao.length > 8 ? 'cheia' : d.mao.length > 3 ? 'meia' : ''}" data-key="mao" aria-label="Sua mão">${maiCartas(d)}</ul>
    <div class="maiconta" data-key="conta"><p class="maitotal"><b data-key="t${total}">${total}</b>${total === 1 ? 'ponto' : 'pontos'}</p><p class="maisete" role="img" aria-label="${sete} de 7 números diferentes">${Array.from({ length: 7 }, (_, k) => `<i class="${k < sete ? 'on' : ''}"></i>`).join('')}<small>${sete} de 7 diferentes</small></p></div>
    <p class="maifala" data-key="fala" role="status">${texto}</p>
    ${joga ? `<div class="maibts" data-key="bts"><button class="btn alt" data-a="maiPara" ${preso ? 'disabled' : ''} aria-pressed="${s.eu === 'para'}">Parar com ${total}</button><button class="btn" data-a="maiPuxa" ${preso ? 'disabled' : ''} aria-pressed="${s.eu === 'puxa'}">Só mais uma!</button></div>` : ''}
    <h2 data-key="h">A mesa</h2>${maiMesa(aberta)}`, pe, 'mais');
}

/* ---------- o fim da rodada ---------- */
function maiFim() {
  const s = S.st, key = rkey('mF'), l = inPlay().filter((p) => s.maos[p.id]).sort((a, b) => (s.delta[b.id] || 0) - (s.delta[a.id] || 0)), topo = s.delta[l[0].id] || 0, m = l.filter((p) => s.delta[p.id] === topo).map((p) => p.id), sete = l.filter((p) => s.est[p.id] === 'sete');
  const t = !topo ? 'Todo mundo estourou!' : sete.length ? 'Sete diferentes!' : m.length > 1 ? 'Empate na gula!' : m[0] === s.me ? 'A rodada é sua!' : `A rodada é de ${P(m[0]).name}!`;
  const est = l.filter((p) => s.est[p.id] === 'estourou').length;
  return main(s.est[s.me] === 'estourou' ? 'red' : m.includes(s.me) ? 'green' : 'sky', key, `<div class="stage tight">${sete.length ? RAYS : ''}<h1 class="big pop" style="font-size:${fit(t, 330, 50)}px">${esc(t)}</h1><p class="lead">${topo ? `${sete.length ? `${primeira(lista(sete.map((p) => vc(p.id))))} fechou a rodada. ` : ''}A melhor mão fez ${topo}. ` : ''}${est ? `${est === 1 ? 'Uma pessoa estourou' : `${est} pessoas estouraram`}.` : 'Ninguém estourou.'}</p></div>
    ${prendaCard()}<h2>As mãos</h2><ul class="maimesa">${l.map((p) => maiLugar(p, { mao: s.maos[p.id], est: s.est[p.id] })).join('')}</ul><h2>Placar</h2>${scores()}`, onward(), 'result mais');
}

/* ---------- ligações com o app ---------- */
T_NOPACK.push('maisuma'); // não usa palavras: serve para qualquer grupo
NEW_RESULTS.push('mais_fim');
Object.assign(NEW_SCREENS, { mais_escolhe: maiJogo, mais_vira: maiJogo, mais_fim: maiFim });
const maiQuer = (v) => { if (S.st.eu) return; buzz(v === 'puxa' ? [20, 30, 40] : 20); tell({ t: 'mais_quer', v, n: S.st.vez }); };
Object.assign(NEW_ACTS, { maiPuxa: () => maiQuer('puxa'), maiPara: () => maiQuer('para') });

const maiSolta = (c, x, y, w, g = 0) => `<svg x="${x}" y="${y}" width="${w}" height="${w * 1.4}" viewBox="0 0 60 84" overflow="visible"><g transform="rotate(${g} 30 42)">${(MAI_FACE[c] || MAI_COSTAS).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g></svg>`;
const maiArte = `<svg viewBox="0 0 120 120" aria-hidden="true">${maiSolta(7, 4, 22, 50, -12)}${maiSolta(10, 34, 12, 54)}${maiSolta('costas', 68, 24, 50, 13)}</svg>`;
Object.assign(NEW_GAMES, {
  maisuma: { name: 'Só Mais Uma', line: 'Puxa ou para? Número repetido estoura tudo.', art: maiArte,
    how: ['Cada pessoa começa com uma carta. Todos decidem ao mesmo tempo, em 10 segundos: puxar só mais uma ou parar. Quem não escolhe, para.', 'As cartas vão de 1 a 10, e o baralho tem tantas cópias quanto o número: um só 1 e dez do 10. Carta alta vale mais e repete mais.', 'Repetiu um número que já tem, estourou: perde os pontos da rodada. A Segunda Chance salva de uma repetida. O Dobro dobra a soma, uma vez só.', 'Sete números diferentes: mais 15 pontos, e a rodada acaba para todos na hora.'],
    pts: 'Quem parou, ou não estourou até o fim, ganha a soma das próprias cartas.' },
});
NEW_PAYS.maisuma = 'alguém que estourou.';

Object.assign(NEW_TUT, {
  maisuma: (c) => [
    ['yellow', 'Todo mundo decide junto: puxa ou para?', `${[3, 9].map((n, i) => tPop(200 + i * 300, maiSolta(n, 62 + i * 68, 6, 62))).join('')}${tFly(1100, 0, -90, tG('thop', 1900, maiSolta('costas', 198, 6, 62)))}${tPop(700, tCard(84, 118, 140, 'Parar'))}${tPop(700, tCard(238, 118, 150, 'Mais uma!', '#ffc83d'))}${tRow(c, 196)}`],
    ['pink', 'Repetiu um número? Estourou!', `${[3, 9, 9].map((n, i) => tFly(300 + i * 500, 0, -120, maiSolta(n, 42 + i * 82, 20, 74, i === 2 ? 8 : 0))).join('')}${tPop(2000, tCard(160, 148, 220, 'Perdeu tudo!', '#d3222a', '#fff'))}${tDoll(c[1], 122, 210, 78)}`],
    ['green', 'Parou, guardou. Sete diferentes valem mais 15!', `${[1, 4, 6, 8, 3, 9, 10].map((n, i) => tPop(200 + i * 220, maiSolta(n, 14 + (i % 4) * 75 + (i > 3 ? 36 : 0), i > 3 ? 98 : 4, 64))).join('')}${tPop(2000, tPts(262, 226, '+15'))}${tDoll(c[2], 120, 204, 84)}`],
  ],
});
