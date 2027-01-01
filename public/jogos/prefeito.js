'use strict';
/* Palavra do Prefeito: a prefeitura da mesa, com faixa, placar de respostas e botões grandes. Regras em jogos/prefeito.js. */

/* ---------- desenhos ---------- */
const PRE_FAIXA = `<path d="M13 70l11-6 36 24H41z" fill="#2f9e6b" ${cs(3)}/><path d="M19 67l30 21" fill="none" stroke="#ffc83d" stroke-width="4"/><circle cx="47" cy="83" r="6" fill="#ffc83d" ${cs(2.5)}/>`;
const preDoll = (p, cls = '') => `<i class="predoll ${cls}">${orn(p)}<svg viewBox="0 0 80 88" aria-hidden="true">${PRE_FAIXA}</svg></i>`;
const preI = (g) => `<svg viewBox="0 0 48 48" aria-hidden="true"><g ${cs(4)}>${g}</g></svg>`;
const PRE_R = { // resposta: nome, cor, desenho
  sim: ['Sim', '#7ed3a8', preI('<circle cx="24" cy="24" r="19" fill="#fff"/><path d="M14 25l7 7 13-15" fill="none" stroke="#1f7a45" stroke-width="6"/>')],
  nao: ['Não', '#ff8f86', preI('<circle cx="24" cy="24" r="19" fill="#fff"/><path d="M16 16l16 16M32 16L16 32" fill="none" stroke="#d3222a" stroke-width="6"/>')],
  talvez: ['Talvez', '#8fd0f0', preI('<circle cx="24" cy="24" r="19" fill="#fff"/><path d="M13 27q6-10 11-3t11-3" fill="none" stroke="#2d62c4" stroke-width="6"/>')],
  quente: ['Tá quente!', '#ffb27a', preI('<path d="M24 4q2 8 9 14t7 13q0 14-16 14T8 31q0-7 6-12 1 6 5 7 1-12 5-22z" fill="#ff5a4d"/><path d="M24 26q7 6 7 11 0 7-7 7t-7-7q0-5 7-11z" fill="#ffc83d"/>')],
};
const preArte = `<svg viewBox="0 0 64 64" aria-hidden="true"><g ${cs(3)}><path d="M8 58q0-20 24-20t24 20z" fill="#2d62c4"/><circle cx="32" cy="27" r="14" fill="#e0a878"/><path d="M15 17h34M21 17V4h22v13z" fill="#0c2e25"/><path d="M21 12h22" stroke="#d3222a" stroke-width="4"/><path d="M14 45l9-6 25 19H34z" fill="#2f9e6b"/><path d="M18 42l22 16" stroke="#ffc83d" fill="none"/><path d="M24 33q4-5 8 0 4-5 8 0-4 4-8 1-4 3-8-1z" fill="#5a3a22"/></g><circle cx="27" cy="26" r="2" fill="${CI}"/><circle cx="37" cy="26" r="2" fill="${CI}"/></svg>`;

/* ---------- peças ---------- */
const preN = (k) => S.st.falas.filter((v) => v === k).length, preFeitas = () => S.st.falas.length - preN('quente');
// uma casa por resposta: dá para ver quanto falta
function preFichas() {
  const l = S.st.falas.filter((v) => v !== 'quente'), n = l.length;
  return `<div class="prefichas" data-key="fichas" role="img" aria-label="${n} de ${S.st.max} respostas usadas">${Array.from({ length: S.st.max }, (_, i) => `<i data-key="f${i}${l[i] || ''}" style="${l[i] ? `--c:${PRE_R[l[i]][1]}` : ''}" class="${l[i] ? 'on' : ''}"></i>`).join('')}</div>`;
}
const preResta = () => { const n = S.st.max - preFeitas(); return n === 1 ? 'Resta 1 resposta' : `Restam ${n} respostas`; };
const prePlacar = () => `<ul class="preplacar" data-key="placar">${['sim', 'nao', 'talvez'].map((k) => `<li style="--c:${PRE_R[k][1]}"><b data-key="${k}${preN(k)}">${preN(k)}</b>${PRE_R[k][0]}</li>`).join('')}</ul>`;
const prePapel = () => NEW_SECRET.prefeito() ? `<button class="btn alt hold" data-key="peek" data-hold>Segure para rever ${S.st.papel === 'prefeito' ? 'a palavra' : 'seu papel'}</button>` : '';

/* ---------- os papéis ---------- */
NEW_SECRET.prefeito = () => ({
  prefeito: ['A palavra é', S.st.w, 'Responda só pelos botões.'],
  sabotador: ['Você sabota! A palavra é', S.st.w, S.st.phase === 'pre_voto' ? 'Vote em alguém para disfarçar.' : 'Atrapalhe sem dar na vista.'],
  morador: ['Você é', 'Morador', 'Descubra a palavra e quem sabota.'],
})[S.st.papel] || null;
function prePapelTela() {
  const s = S.st, key = rkey('eP');
  if (s.fora) return outside(key, force('Seguir sem esperar'));
  const eu = P(s.me).done, visto = S.peeked === key, meu = s.pref === s.me;
  return main('green', key, `<div class="prequem" data-key="quem">${preDoll(P(s.pref))}<p>${meu ? '<b>A prefeitura é sua!</b>Só você responde às perguntas.' : `<b>${esc(P(s.pref).name)} está na prefeitura</b>e vai responder às perguntas.`}</p></div>${gift(eu ? 'Guarde segredo' : 'Segure o presente', eu ? missing() : 'Esconda a tela dos outros antes.', eu)}`,
    eu ? force('Seguir sem esperar') : btn('preVi', 'Já vi', visto ? '' : 'disabled'), 'reveal prepapel');
}

/* ---------- as perguntas ---------- */
// daqui até a votação, a tela de quem sabota é igual à dos moradores: alguém pode olhar de lado. A dica fica no papel que se segura
function prePergunta() {
  const s = S.st, key = rkey('eQ'), ult = s.falas.at(-1);
  if (s.papel === 'prefeito') return main('yellow', key + 'p', `${cron()}
    <div class="predesfaz" data-key="desf"><p>${preResta()}</p><button data-a="preDesfaz" ${ult ? '' : 'disabled'}>${ult ? `Desfazer “${PRE_R[ult][0]}”` : 'Desfazer'}</button></div>${preFichas()}
    <div class="prebotoes" data-key="bots" role="group" aria-label="Sua resposta">${Object.entries(PRE_R).map(([k, [t, c, art]]) => `<button data-a="preDiz" data-v="${k}" style="--c:${c}" class="${ult === k ? 'ult' : ''}">${art}<b>${t}</b></button>`).join('')}<button data-a="preDiz" data-v="achou" class="achou"><b>Acharam a palavra!</b></button></div>`,
  prePapel() + force('Ir para a votação'), 'prebot');
  if (S.preK !== key || s.falas.length < S.preF) { S.preK = key; S.preF = s.falas.length; } else if (s.falas.length > S.preF) { S.preF = s.falas.length; buzz(ult === 'quente' ? [30, 40, 80] : 24); }
  const [t, c, art] = PRE_R[ult] || ['Pode perguntar!', '#fff', ''];
  return main('sky', key, `${cron()}
    <div class="prefala" data-key="fala">${preDoll(P(s.pref))}<div class="prebalao ${ult || 'nada'}" data-key="b${s.falas.length}${ult || ''}" style="--c:${c}" role="status">${art}<b>${t}</b></div></div>
    <p class="prenome" data-key="nome">${esc(P(s.pref).name)} responde pelos botões</p>
    ${prePlacar()}${preFichas()}<p class="note mid" data-key="resta">${preResta()}.</p>
    <p class="lead preajuda" data-key="aj">${s.fora ? 'Você entra na próxima rodada. Enquanto isso, só assista: quem sabe a palavra está na mesa.' : 'Perguntem em voz alta coisas de sim ou não. Quem souber a palavra, fale! E fique de olho: alguém está atrapalhando.'}</p>`,
  prePapel() + force('Ir para a votação'), 'premesa');
}

/* ---------- a votação ---------- */
const PRE_FIM = { achou: 'Acharam a palavra!', respostas: 'Acabaram as respostas!', tempo: 'Acabou o tempo!', mesa: 'Hora de votar!' };
const preVolta = () => S.st.volta ? `<button class="link" data-key="volta" data-a="preVolta">${S.arm === 'preVolta' ? 'Toque de novo para voltar' : 'Foi sem querer: voltar às perguntas'}</button>` : '';
function preVoto() {
  const s = S.st, key = rkey('eV');
  if (s.fora) return outside(key, force('Revelar sem esperar'));
  if (s.meu) return main('pink', key + 'ok', `<h1 class="big q">Seu voto: ${esc(P(s.meu).name)}</h1><p class="lead">${missing('Falta 1 voto.', 'Faltam # votos.')} Quem sabota ainda pode estar rindo.</p>${crowd(inPlay())}`, preVolta() + prePapel() + force('Revelar sem esperar'));
  return main('pink', key, `<p class="presub">${PRE_FIM[s.porque]}</p><h1 class="big q">Quem é o sabotador?</h1><p class="lead">Quem fez pergunta esquisita ou levou a mesa para o lado errado?</p>${ballot(inPlay().filter((p) => p.id !== s.me && p.id !== s.pref))}`,
    btn('preVota', S.pick ? `É ${esc(P(S.pick).name)}` : 'Escolha alguém', S.pick ? '' : 'disabled') + preVolta() + force('Revelar sem esperar'));
}

/* ---------- o fim ---------- */
function preFim() {
  const s = S.st, key = rkey('eF'), eu = s.sab === s.me;
  if (S.suspense) return main('pink', key + 's', suspense(inPlay().filter((p) => p.id !== s.pref).map((p) => p.id), 'O sabotador era…'));
  const nome = eu ? 'Você!' : P(s.sab).name, conta = s.pego ? (s.achou ? 'A mesa achou a palavra e pegou quem sabotava: 2 pontos para cada.' : 'A palavra escapou, mas o sabotador foi pego: 1 ponto para cada um da mesa.') : s.achou ? 'A mesa achou a palavra e ganha 1 ponto cada. Mas o sabotador escapou e leva 2.' : 'A palavra escapou, e o sabotador também: ele leva 3 pontos.', certo = s.votes[s.me] === s.sab, bonus = certo ? ' Você votou certo e ganha mais 1!' : Object.values(s.votes).includes(s.sab) ? ' Quem votou no sabotador ganha mais 1.' : '';
  const votos = Object.keys(s.votes);
  return main(s.pego ? 'green' : 'red', key, `<div class="stage tight">${RAYS}<div class="unmask"><i style="--i:0">${orn(P(s.sab))}</i></div><p class="presub">O sabotador ${s.pego ? 'foi pego' : 'escapou'}</p><h1 class="big pop" style="font-size:${fit(nome, 330, 60)}px">${esc(nome)}</h1></div>
    <div class="tag" data-key="w"><p>${s.achou ? 'A mesa acertou a palavra' : 'Ninguém disse a palavra'}</p><strong style="font-size:${fit(s.w, 270, 42)}px">${esc(s.w)}</strong></div><p class="lead">${conta}${bonus}</p>
    ${prendaCard()}${votos.length ? `<h2>Os votos</h2><ul class="votes">${votos.map((i) => `<li data-key="o${i}"><span>${you(i)}${i === s.pref ? '<small>na prefeitura</small>' : ''}</span><b class="${s.votes[i] === s.sab ? 'hit' : ''}">${you(s.votes[i])}</b></li>`).join('')}</ul>` : ''}
    <h2>Placar</h2>${scores()}`, onward(), 'result');
}

/* ---------- ajustes ---------- */
T_MIN.prefeito = 4;
NEW_OPTIONS.prefeito = (R) => { const n = S.st.players.length, r = S.st.cfg.rounds; return `<ul class="cfg">${R}</ul><p class="note">${r < n ? `Para todo mundo passar pela prefeitura, use ${n} rodadas. ` : ''}Cada rodada leva uns 5 minutos. Fica melhor com 5 pessoas ou mais.</p>`; };

/* ---------- ligações com o app ---------- */
NEW_RESULTS.push('pre_fim'); NEW_SUSP.push('pre_fim'); NEW_ESPIA.push('pre_pergunta', 'pre_voto');
Object.assign(NEW_SCREENS, { pre_papel: prePapelTela, pre_pergunta: prePergunta, pre_voto: preVoto, pre_fim: preFim });
let preToque = 0, preTira = 0; // dois toques seguidos no susto valem um
Object.assign(NEW_ACTS, {
  preVi() { buzz(16); tell({ t: 'pre_vi' }); },
  preDiz(d) { const t = performance.now(); if (t - preToque < 280) return; preToque = t; buzz(d.v === 'achou' ? [30, 40, 90] : 22); tell({ t: 'pre_diz', v: d.v }); },
  preDesfaz() { const t = performance.now(); if (t - preTira < 400) return; preTira = t; buzz(12); tell({ t: 'pre_desfaz', n: S.st.falas.length }); },
  preVolta() { if (armed('preVolta')) { buzz(16); tell({ t: 'pre_desfaz', volta: true }); } },
  preVota() { if (!S.pick) return; buzz(20); tell({ t: 'pre_vota', id: S.pick }); },
});

Object.assign(NEW_GAMES, {
  prefeito: { name: 'Palavra do Prefeito', line: 'Só sim, não ou talvez. E alguém sabota as perguntas.', art: preArte,
    how: ['Uma pessoa vai para a prefeitura e recebe uma palavra. O sabotador, que ninguém sabe quem é, também recebe.', 'A mesa tem 4 minutos para perguntar em voz alta. A prefeitura não fala: responde só pelos botões, até 36 vezes.', 'Achou que sabe? Diga a palavra. O sabotador tenta levar todo mundo para longe, sem dar na vista.', 'No fim, todos votam em quem parece ter sabotado.'], pts: 'Achar a palavra vale 1 ponto para a mesa, e pegar o sabotador vale mais 1. Quem votou no sabotador ganha outro, mesmo se ele escapar. Aí o sabotador ganha 2, ou 3 se ninguém achou a palavra.' },
});
NEW_PAYS.prefeito = 'o sabotador, se for pego. Se escapar, alguém que errou o voto.';

const tPref = (p, x, y, w) => `${tDoll(p, x, y, w)}<g transform="translate(${x} ${y}) scale(${w / 80})">${PRE_FAIXA}</g>`;
Object.assign(NEW_TUT, {
  prefeito: (c) => [
    ['sky', 'O prefeito sabe a palavra. O sabotador também.', `${tPref(c[0], 104, 0, 112)}${tPop(500, tCard(160, 112, 150, 'Vulcão', '#ffc83d'))}${tRow(c.slice(1).concat(CAST[3]), 214)}${tPop(1300, tCard(TX[1], 176, 110, 'Vulcão', '#d3222a', '#fff'))}`],
    ['yellow', 'Perguntem em voz alta. Ele só aperta botões.', `${tPop(200, tSay(112, 6, 210, 'É um bicho?', 60))}${tDoll(c[1], 16, 74, 84)}${tPref(c[0], 210, 74, 92)}${tPop(1200, `${tBox(12, 196, 142, 88, PRE_R.sim[1], 20)}${tText('Sim', 83, 252, 36)}`)}${tPop(1200, tG('tpress', 2000, `${tBox(166, 196, 142, 88, PRE_R.nao[1], 20)}${tText('Não', 237, 252, 36)}`))}`],
    ['pink', 'O sabotador atrapalha sem dar na vista.', `${tPop(300, tSay(160, 8, 280, 'Será que é de comer?', 160))}${tDoll(c[2], 100, 78, 120)}${tDoll(c[1], 4, 214, 76)}${tDoll(c[3], 240, 214, 76)}${tPop(1500, tCard(160, 230, 150, 'Hum…'))}`],
    ['green', 'Votem em quem sabotou. Voto certo vale ponto!', `${tDoll(c[2], 98, 8, 124)}${[0, 1, 3].map((k, i) => tDoll(c[k], [8, 122, 236][i], 218, 76)).join('')}${[[78, 176, 42], [160, 182, 0], [242, 176, -42]].map(([x, y, r], i) => tFly(500 + i * 400, [-30, 0, 30][i], 40, tArrow(x, y, r))).join('')}${tPop(2000, tPts(258, 40, '+1'))}`],
  ],
});
