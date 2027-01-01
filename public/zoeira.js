'use strict';
/* Nem que a Vaca Tussa, Mentira Deslavada, Duvido!, Bomba-Relógio e Tribunal da Mesa: as telas.
   Carrega depois de times.js e antes do app.js, e entra nas mesmas listas de lá. As regras ficam em zoeira.js, no servidor. */
const Z_KINDS = ['vaca', 'mentira', 'duvido', 'bomba', 'tribunal', 'querendo'];
T_MIN.tribunal = 4; T_NOPACK.push('vaca'); NEW_RESULTS.push('tossiu', 'verdade', 'provou', 'bum', 'sentenca', 'perola');

/* ---------- desenhos ---------- */
const vacaG = (tosse) => `<g stroke="#0c2e25" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M62 34C42 34 34 20 38 6c8 10 18 12 32 14zM138 34c20 0 28-14 24-28-8 10-18 12-32 14z" fill="#e6dcc3"/><path d="M50 52C28 40 12 46 8 58c10 14 28 16 44 10zM150 52c22-12 38-6 42 6-10 14-28 16-44 10z" fill="#ff9dba"/><path d="M50 60c0-30 22-44 50-44s50 14 50 44v34c0 26-22 44-50 44s-50-18-50-44z" fill="#fff"/><path d="M102 17c30 0 47 16 47 43v22c-22 4-40-6-44-24-3-14-9-24-3-41z" fill="#0c2e25"/><ellipse cx="100" cy="116" rx="${tosse ? 54 : 50}" ry="${tosse ? 38 : 30}" fill="#ff9dba"/>${tosse
  ? '<path d="M60 68l20 10-20 8M140 68l-20 10 20 8" fill="none"/><path d="M140 68l-20 10 20 8" fill="none" stroke="#fff"/><ellipse cx="100" cy="128" rx="24" ry="17" fill="#0c2e25"/><path d="M86 134c8-7 20-7 28 0-4 10-24 10-28 0z" fill="#d3222a" stroke-width="3"/>'
  : '<path d="M84 128c8 7 24 7 32 0" fill="none"/>'}</g>${tosse ? '' : '<circle cx="72" cy="76" r="8" fill="#0c2e25"/><circle cx="128" cy="68" r="8" fill="#fff"/>'}<g fill="#0c2e25"><ellipse cx="82" cy="106" rx="5" ry="7"/><ellipse cx="118" cy="106" rx="5" ry="7"/></g>`;
const VACA = (tosse, cls = '') => `<svg class="vaca ${cls}" viewBox="0 0 200 160" aria-hidden="true">${vacaG(tosse)}</svg>`;
const bombaG = '<g stroke="#0c2e25" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M128 54c8-22 24-28 38-18" fill="none" stroke-width="12"/><path d="M128 54c8-22 24-28 38-18" fill="none" stroke="#e6dcc3" stroke-width="5"/><g class="faisca"><path d="M170 8l5 14 15-3-9 13 11 11-15 1-1 15-11-10-12 8 3-14-13-7 14-5-2-15 12 8z" fill="#ffc83d"/></g><circle cx="92" cy="116" r="66" fill="#24473d"/><path d="M112 40l34 20-13 21-33-20z" fill="#8a9a94"/></g><path d="M50 100a46 46 0 0 1 26-28" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/><g><circle cx="72" cy="118" r="9" fill="#fff"/><circle cx="112" cy="118" r="9" fill="#fff"/><path d="M60 100l18 7M124 100l-18 7M76 146c8-8 24-8 32 0" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>';
const BOMBA = (cls = '') => `<svg class="bombona ${cls}" viewBox="0 0 200 190" aria-hidden="true">${bombaG}</svg>`;
const ESTOURO = '<svg class="estouro" viewBox="-100 -100 200 200" aria-hidden="true"><g stroke="#0c2e25" stroke-width="5" stroke-linejoin="round"><path d="M0-96l20 40 40-26-6 46 44-4-32 34 32 30-46 2 6 44-38-24L0 94l-20-40-40 24 6-44-46-2 32-30-32-34 44 4-6-46 40 26z" fill="#ff8a3d"/><path d="M0-56l12 26 26-14-6 28 26 6-24 14 14 24-28-4-4 26-16-20-20 16 2-26-28 0 20-20-20-18 28-2-4-26 18 14z" fill="#ffc83d"/></g></svg>';
const marteloG = '<g stroke="#0c2e25" stroke-width="5" stroke-linejoin="round"><path d="M86 74l74 62-14 17-74-62z" fill="#a8672f"/><path d="M34 66l48-54 48 42-48 54z" fill="#c98544"/><path d="M26 58l14-14 50 44-14 16zM74 4l14-2 50 44-14 14z" fill="#ffc83d"/></g>';
const MARTELO = (cls = '') => `<svg class="martelo ${cls}" viewBox="0 0 180 170" aria-hidden="true"><rect x="14" y="146" width="104" height="18" rx="7" fill="#a8672f" stroke="#0c2e25" stroke-width="5"/><g class="bate">${marteloG}</g></svg>`;
const cartasG = '<g stroke="#0c2e25" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><rect x="20" y="34" width="84" height="120" rx="12" fill="#ff9dba" transform="rotate(-16 62 94)"/><rect x="98" y="30" width="84" height="120" rx="12" fill="#ffc83d" transform="rotate(14 140 90)"/><rect x="58" y="20" width="88" height="126" rx="12" fill="#fff"/><path d="M74 46h56M74 64h34" fill="none"/><path d="M74 92h56" fill="none" stroke="#d3222a" stroke-width="9"/><path d="M82 116q20 18 40 0" fill="none"/></g>';
const artZ = (vb, g) => `<svg viewBox="${vb}" aria-hidden="true">${g}</svg>`;

Object.assign(NEW_GAMES, {
  vaca: { name: 'Nem que a Vaca Tussa', line: 'Chute um número, suba o lance ou duvide.', art: artZ('-4 -20 208 200', vacaG(false)),
    how: ['Aparece uma pergunta que se responde com um número, como “quantos ossos tem o pescoço da girafa?”. Ninguém precisa saber a resposta.', 'A primeira pessoa dá um chute baixo. A próxima sobe pelo menos 10% ou grita “nem que a vaca tussa!”.', 'Duvidou, a resposta aparece. Se o último número passou da resposta, quem chutou leva o mico. Se não passou, o mico é de quem duvidou.'], pts: 'Quem ganha a disputa leva 2 pontos, ou 3 se o número for exato ou quase. Quem leva o mico não pontua, e quem ficou de fora ganha 1 se acertar o palpite.' },
  mentira: { name: 'Mentira Deslavada', line: 'Invente uma mentira que pareça verdade.', art: artT('<circle cx="28" cy="34" r="22" fill="#ffc83d"/><path d="M40 32l20 3q3 5-2 7l-20-1" fill="#ff9dba"/><path d="M14 22l8 3M34 25l8-4M18 47q8 5 15-1" fill="none"/><path d="M20 32v1M34 32v1" fill="none" stroke-width="5"/>'),
    how: ['Aparece um fato verdadeiro e muito estranho, com um pedaço faltando.', 'Cada um completa com uma mentira, em segredo. Quanto mais convincente, melhor.', 'Todas as respostas aparecem misturadas com a verdadeira. Escolha a que você acha que é real.', 'Nos ajustes dá para trocar os fatos pelo dicionário: sai uma palavra rara, como “xeta”, e cada um inventa o significado.'], pts: 'Achar a verdade vale 2 pontos. Cada pessoa que cair na sua mentira vale 1.' },
  duvido: { name: 'Duvido!', line: 'Diga quantos você consegue. Alguém vai duvidar.', art: artT('<path d="M8 6h48a5 5 0 0 1 5 5v26a5 5 0 0 1-5 5H34L20 57V42H8a5 5 0 0 1-5-5V11a5 5 0 0 1 5-5z" fill="#ff5a4d"/><path d="M32 13v13" fill="none" stroke="#fff" stroke-width="7"/><path d="M32 35v.5" fill="none" stroke="#fff" stroke-width="7"/>'),
    how: ['Sai um tema, como “sabores de pizza”. A primeira pessoa diz quantos consegue falar em 30 segundos.', 'A próxima promete mais ou grita “duvido!”.', 'Duvidou, quem prometeu tem 30 segundos para provar. Uma pessoa conta, e o resto da mesa palpita se vai dar certo.'], pts: 'Quem prova ganha 3 pontos. Se falhar, quem duvidou leva os 3. Palpite certo vale 1, e quem conta também ganha 1.' },
  bomba: { name: 'Bomba-Relógio', line: 'Fale uma palavra e passe a bomba. Rápido!', art: artZ('-8 -6 212 200', bombaG),
    how: ['Um celular começa com a bomba. Quem está com ela acende o pavio, e o tema aparece para todos.', 'Diga uma coisa do tema em voz alta e toque para passar a bomba à próxima pessoa. Não vale repetir.', 'Ninguém sabe quando ela explode. Se a mesa não aceitar a sua palavra, diga outra antes de passar.'], pts: 'Quem estiver com a bomba na hora não pontua. Todos os outros ganham 1 ponto.' },
  tribunal: { name: 'Tribunal da Mesa', line: 'Defenda o réu enquanto a história só piora.', art: artZ('-6 -8 192 186', `<rect x="14" y="146" width="104" height="18" rx="7" fill="#a8672f" stroke="#0c2e25" stroke-width="5"/>${marteloG}`),
    how: ['O jogo sorteia um réu e uma história, como “empurrou uma criança do escorregador”.', 'Em equipes, duas pessoas acusam e duas defendem, uma delas o próprio réu. As equipes veem fatos que ajudam e que atrapalham, e combinam o que dizer. Cada lado também tem um segredo que o outro não conhece.', 'Fala a acusação, depois a defesa. Aí surgem fatos piores para os dois lados, e fala a outra pessoa de cada equipe.', 'No um contra um, os fatos caem no meio da fala.', 'O resto da mesa é o júri, que não vê os fatos, e vota em segredo. Empate absolve.'], pts: 'Promotor ou defesa, quem vence ganha 3 pontos. No júri, votar com a maioria vale 1. Réu absolvido que teve advogado também ganha 1.' },
  querendo: { name: 'Sem Querer Querendo', line: 'Complete a frase com a pior carta da sua mão.', art: artZ('0 0 200 180', cartasG),
    how: ['Aparece uma frase com um buraco no meio. Cada pessoa tem 6 cartas na mão.', 'Escolha a carta que deixa a frase mais absurda, ou escreva a sua na hora. Uma vez por rodada dá para trocar a mão inteira.', 'As respostas aparecem misturadas e sem dono. Leiam em voz alta e votem na melhor. Não vale votar na sua.'], pts: 'Cada voto vale 1 ponto, e a mais votada ganha mais 1. Com até 5 pessoas entra também uma carta da sorte, que não é de ninguém.' },
});
Object.assign(NEW_PAYS, { querendo: 'quem fez menos pontos na rodada.', vaca: 'quem levou o mico.', mentira: 'quem fez menos pontos na rodada.', duvido: 'quem perdeu a disputa.', bomba: 'quem estava com a bomba.', tribunal: 'o réu, se for culpado. Se for inocente, o promotor.' });

function zoaOptions(R) {
  const k = S.st.kind, kids = S.st.cfg.packs.includes('criancas');
  const adult = kids ? ' Com o grupo Crianças marcado, o conteúdo adulto fica de fora.' : ' Tem coisa adulta no meio. Se houver criança, marque Crianças.';
  const modo = k === 'tribunal' ? `<h2>Como é o julgamento?</h2><div class="modes chips" role="group">${[['equipes', 'Em equipes'], ['solo', 'Um contra um']].map(([v, t]) => `<button data-key="jm${v}" data-a="opta" data-k="juriModo" data-v="${v}" aria-pressed="${(S.st.cfg.juriModo || 'equipes') === v}" ${isHost() ? '' : 'disabled'}>${t}</button>`).join('')}</div>` : k === 'mentira' ? `<h2>Mentir sobre o quê?</h2><div class="modes chips" role="group">${[['fatos', 'Fatos estranhos'], ['dicionario', 'Palavras raras']].map(([v, t]) => `<button data-key="mm${v}" data-a="opta" data-k="mentModo" data-v="${v}" aria-pressed="${(S.st.cfg.mentModo || 'fatos') === v}" ${isHost() ? '' : 'disabled'}>${t}</button>`).join('')}</div>` : '';
  return `${modo}<ul class="cfg">${R}</ul><p class="note">${{ vaca: 'Quem leva o mico começa a rodada seguinte.', mentira: S.st.cfg.mentModo === 'dicionario' ? 'Sai uma palavra que existe de verdade, e cada um inventa o que ela quer dizer. Fica melhor com 4 pessoas ou mais.' : `Fica melhor com 4 pessoas ou mais.${adult}`, duvido: `Quem perde começa a rodada seguinte.${adult}`, querendo: `Tem cartas para cada grupo marcado. Quem não gostar da mão escreve a própria.${adult}`, bomba: `Cada rodada é uma bomba. O tempo dela muda sempre.${adult}`, tribunal: `${S.st.cfg.juriModo === 'solo' ? 'Os fatos caem no meio da fala, a cada 25 segundos. A partir de 6 pessoas, o réu ganha um advogado.' : 'Precisa de 5 pessoas: duas acusam e duas defendem. As equipes têm tempo para combinar antes de falar. Com 4, vira um contra um.'}${adult}` }[k]}</p>`;
}

/* ---------- lances ---------- */
const num = (n) => Number(n).toLocaleString('pt-BR');
const tapas = () => rkey('z');
function bidding() {
  const s = S.st, key = tapas(), cow = s.kind === 'vaca', b = s.bids.at(-1), me = s.cur === s.me && !s.fora, cur = esc(P(s.cur).name), n0 = b?.n || 0;
  if (s.fora) return outside(key);
  const said = b ? `<div class="lance" data-key="b${s.bids.length}">${orn(P(b.by))}<p><small>${you(b.by)} disse</small><b style="font-size:${umaLinha(num(b.n), 210, 64)}px">${num(b.n)}</b></p></div>` : `<div class="lance nada" data-key="b0">${cow ? VACA(false) : ''}<p><small>${me ? 'Você começa.' : `${cur} começa.`} ${cow ? 'Um número baixo é mais seguro.' : 'Quantos dá para falar em 30 segundos?'}</small></p></div>`;
  const quick = (b ? [1, 2, 3, 5].map((k) => n0 + k) : [3, 5, 7, 10]).filter((k) => k <= 60);
  const cowStep = n0 < 10 ? [1, 2, 5, 10] : n0 < 50 ? [2, 5, 10, 25] : n0 < 300 ? [5, 15, 50, 100] : n0 < 2000 ? [25, 100, 250, 500] : [100, 500, 2000, 5000];
  const cowMin = n0 + Math.max(1, Math.ceil(n0 / 10)), cowQuick = b ? [...new Set(cowStep.map((k) => Math.max(cowMin, n0 + k)))] : [5, 15, 50, 100];
  const turn = !me ? `<p class="lead mid" data-key="t${s.bids.length}${s.cur}">${b ? `Vez de ${cur}: mais que isso ou ${cow ? 'a vaca tosse' : 'duvida'}?` : ''}</p>`
    : cow ? `<div class="digo" role="group" aria-label="Subir rápido" data-key="cq${s.bids.length}">${cowQuick.map((k) => `<button data-a="digo" data-v="${k}">${num(k)}</button>`).join('')}</div><form data-f="lance" class="form" id="lf" data-key="lf${s.bids.length}"><label for="ln">${b ? `Ou digite outro número (${num(cowMin)} ou mais)` : 'Ou digite seu número'}</label><input id="ln" type="text" inputmode="numeric" maxlength="9" autocomplete="off" enterkeyhint="done"></form>`
      : `<div class="digo" role="group" aria-label="Quantos você consegue?" data-key="dg${s.bids.length}">${quick.map((k) => `<button data-a="digo" data-v="${k}">${k}</button>`).join('')}</div>`;
  const old = s.bids.slice(0, -1).reverse();
  return main(cow ? 'sky' : 'yellow', key, `<h1 class="big q">${cow ? esc(s.q) : `Quantos você consegue: ${esc(s.tema)}?`}</h1>${cow && s.u ? `<p class="lead tag6">Resposta em: <b>${esc(s.u)}</b></p>` : ''}${said}${turn}${old.length ? `<ul class="votes antigos">${old.slice(0, 5).map((o, i) => `<li data-key="h${s.bids.length - 2 - i}"><span>${you(o.by)}</span><b>${num(o.n)}</b></li>`).join('')}</ul>` : ''}`,
  me ? (cow ? (b ? '<div class="duo3"><button class="btn" form="lf">Falar</button><button class="btn alt" data-a="naovai">Nem que a vaca tussa!</button></div>' : '<button class="btn" form="lf">Falar</button>') : b ? `<button class="btn" data-a="naovai">Duvido ${b.n}!</button>` : '') : `<p class="waiting">Esperando ${cur}</p>${force(`Pular a vez de ${cur}`)}`, 'lances');
}
function guessCow() { // a disputa acabou; quem ficou de fora palpita antes de a resposta sair
  const s = S.st, key = rkey('se'), who = esc(P(s.who).name), free = !s.fora && ![s.who, s.by].includes(s.me);
  return main('pink', key, `${cron()}<h1 class="big q">${esc(s.q)}</h1><div class="lance" data-key="sl">${orn(P(s.who))}<p><small>${you(s.who)} disse</small><b style="font-size:${umaLinha(num(s.alvo), 210, 64)}px">${num(s.alvo)}</b></p></div>${free ? `<h2>E aí, passou da resposta?</h2><div class="sides duel par" role="group" aria-label="Seu palpite">${[['sim', 'Passou'], ['nao', 'Não passou']].map(([v, t]) => `<button data-a="palpita" data-v="${v}" aria-pressed="${s.myBet === v}">${t}</button>`).join('')}</div><p class="note mid">Acertou o palpite, 1 ponto.</p>` : `<p class="lead mid">${s.by === s.me ? `Você duvidou de ${who}.` : s.who === s.me ? `${esc(P(s.by).name)} duvidou de você.` : ''} A mesa está dando palpite.</p>`}`, force('Mostrar a resposta'), 'lances');
}
function coughed() {
  const s = S.st, key = rkey('t'), u = s.certa === 1 ? s.u.replace(/s$/, '') : s.u;
  if (S.suspense) return main('sky', key + 's', `<div class="stage">${VACA(false, 'quase')}<h1 class="big">Será que a vaca tosse?</h1><p class="lead">${esc(s.q)}</p></div>`);
  const bad = P(s.perdeu), txt = s.mosca ? `${you(s.who)} disse ${num(s.bids.at(-1).n)}. Na mosca! (+3)` : s.quase ? `${you(s.who)} disse ${num(s.bids.at(-1).n)} e foi quase na mosca! (+3)` : s.ok ? `${you(s.who)} disse ${num(s.bids.at(-1).n)} e não passou.` : `${you(s.who)} disse ${num(s.bids.at(-1).n)} e passou da conta.`;
  return main(s.perdeu === s.me ? 'red' : 'green', key, `<div class="stage tight">${VACA(true, 'tosse')}<h1 class="big pop" style="font-size:${umaLinha(num(s.certa), 320, 96)}px">${num(s.certa)}</h1><p class="lead"><b>${esc(u)}</b></p><p class="lead">${txt}</p></div>
    <div class="mico">${orn(bad)}<p>${s.perdeu === s.me ? 'O mico é seu' : `O mico é de ${esc(bad.name)}`}</p></div><p class="note mid">${esc(s.q)}</p>
    ${prendaCard()}<h2>Os lances</h2><ul class="votes">${s.bids.map((o) => `<li><span>${you(o.by)}</span><b class="${o.n <= s.certa ? 'hit' : ''}">${num(o.n)}</b></li>`).join('')}</ul><h2>Placar</h2>${scores()}`, onward(), 'result');
}
function stageUp() {
  const s = S.st, key = rkey('p'), who = esc(P(s.who).name), head = `<div class="stage tight"><div class="unmask"><i style="--i:0">${orn(P(s.who))}</i></div><h1 class="big">${s.who === s.me ? 'Prove!' : 'Duvidaram!'}</h1><p class="lead">${s.who === s.me ? 'Você' : who} prometeu ${s.alvo} ${esc(s.tema)} em 30 segundos.</p></div>`;
  const free = !s.fora && ![s.who, s.by, s.juiz].includes(s.me), votes = `<p class="note mid">${s.juiz === s.me ? 'Você vai contar as respostas' : `${esc(P(s.juiz).name)} vai contar as respostas`}. ${s.by === s.me ? 'Foi você que duvidou.' : `Quem duvidou foi ${esc(P(s.by).name)}.`}</p>`;
  if (s.who === s.me) return main('red', key, head + votes, btn('subiu', 'Começar os 30 segundos'));
  return main('red', key, `${head}${free ? `<div class="sides duel par" role="group" aria-label="Seu palpite">${[['sim', 'Consegue'], ['nao', 'Não consegue']].map(([v, t]) => `<button data-a="palpita" data-v="${v}" aria-pressed="${s.myBet === v}">${t}</button>`).join('')}</div>` : ''}${votes}`, `<p class="waiting">Esperando ${who} começar</p>${force(`Começar por ${who}`)}`, 'palanque');
}
function proving() {
  const s = S.st, key = rkey('P'), who = esc(P(s.who).name), judge = s.juiz === s.me || (isHost() && s.who !== s.me && !P(s.juiz).on);
  return main('yellow', key, `${cron()}<h1 class="big q">${s.who === s.me ? `Fale ${s.alvo} ${esc(s.tema)}!` : judge ? `Conte os acertos de ${who}` : `${who}: ${esc(s.tema)}`}</h1><div class="conta" aria-live="polite"><b data-key="c${s.conta}">${s.conta}</b><span>de ${s.alvo}</span></div>${judge ? '<p class="note mid">Toque a cada resposta certa. Repetida não vale.</p>' : ''}`,
    judge ? '<div class="duo3"><button class="btn alt" data-a="conta" data-v="-1">Tirar 1</button><button class="btn" data-a="conta" data-v="1">Valeu!</button></div>' : `<p class="waiting">${esc(P(s.juiz).name)} está contando</p>${force('Encerrar o tempo')}`, 'gogo');
}
function proved() {
  const s = S.st, key = rkey('Q'), title = s.ok ? 'Provou!' : 'Não deu!', B = Object.keys(s.bets);
  return main(s.ok ? 'green' : 'red', key, `<div class="stage tight">${s.ok ? RAYS : ''}<div class="unmask"><i style="--i:0">${orn(P(s.ok ? s.who : s.by))}</i></div><h1 class="big pop" style="font-size:${umaLinha(title, 330, 76)}px">${title}</h1><p class="lead">${you(s.who)} falou ${s.conta} de ${s.alvo} ${esc(s.tema)}. ${s.ok ? `${you(s.by)} duvidou à toa.` : `${you(s.by)} fez bem em duvidar.`}</p></div>
    ${prendaCard()}${B.length ? `<h2>Os palpites</h2><ul class="votes">${B.map((i) => `<li><span>${esc(P(i).name)}</span><b class="${(s.bets[i] === 'sim') === s.ok ? 'hit' : ''}">${s.bets[i] === 'sim' ? 'Consegue' : 'Não consegue'}</b></li>`).join('')}</ul>` : ''}<h2>Placar</h2>${scores()}`, onward(), 'result');
}

/* ---------- Mentira Deslavada ---------- */
const lacuna = (q, w = '') => esc(q).replace('___', w ? `<mark>${esc(w)}</mark>` : '<i class="buraco" role="img" aria-label="espaço em branco"></i>');
const fato = (s, w, h = 190) => `<blockquote class="fala fato" style="font-size:${roomy(s.q, 300, innerHeight < 700 ? h * 0.7 : h, 32)}px"><p>${lacuna(s.q, w)}</p></blockquote>`;
function lying() {
  const s = S.st, key = rkey('l'), dic = s.cfg.mentModo === 'dicionario';
  if (s.fora) return outside(key);
  if (s.said) return main('pink', key + 'ok', `<h1 class="big q">Mentira guardada</h1>${fato(s, s.said)}<p class="lead">${missing()} Cara de paisagem.</p>${crowd(inPlay())}`, force('Seguir sem esperar'));
  return main('pink', key, `<h1 class="big q">${dic ? 'Invente o significado' : 'Complete com uma mentira'}</h1>${fato(s)}<form data-f="mente" class="form" id="nf"><label for="nt">${dic ? 'O que você vai dizer que é' : 'A sua mentira'}</label><input id="nt" maxlength="40" autocomplete="off" autocapitalize="none" enterkeyhint="done"></form>`, `<button class="btn" form="nf">Guardar</button>${force('Seguir sem esperar')}`, dic ? 'dicio' : '');
}
function truthPick() {
  const s = S.st, key = rkey('e');
  if (s.fora) return outside(key);
  if (s.my !== null) return main('sky', key + 'ok', `<h1 class="big q">Sua escolha</h1>${fato(s, s.opts[s.my].t)}<p class="lead">${missing('Falta 1 voto.', 'Faltam # votos.')}</p>${crowd(inPlay())}`, force('Revelar sem esperar'));
  return main('sky', key, `<h1 class="big q">${s.cfg.mentModo === 'dicionario' ? 'Qual é o significado?' : 'Qual é a verdade?'}</h1>${fato(s, '', 120)}<div class="opcoes">${s.opts.map((o, i) => `<button data-a="escolhe" data-v="${i}" ${o.own ? 'disabled' : ''}>${esc(o.t)}${o.own ? '<small>Sua mentira</small>' : ''}</button>`).join('')}</div>`, force('Revelar sem esperar'));
}
function truthOut() {
  const s = S.st, key = rkey('E'), hit = Object.keys(s.votes).filter((i) => s.opts[s.votes[i]].v), mine = s.votes[s.me];
  if (S.suspense) return main('sky', key + 's', suspense(inPlay().map((p) => p.id), 'A verdade é…'));
  const rows = s.opts.map((o, i) => ({ ...o, fell: Object.keys(s.votes).filter((p) => s.votes[p] === i) })).filter((o) => !o.v).sort((a, b) => b.fell.length - a.fell.length);
  return main(mine !== undefined && !s.opts[mine].v ? 'red' : 'green', key, `<h1 class="big pop" style="font-size:${roomy(s.v, 330, 130, 60)}px">${esc(s.v)}</h1>${fato(s, s.v)}<p class="lead">${hit.length ? `${hit.map(you).join(', ')} ${hit.length > 1 ? 'acharam' : 'achou'} a verdade.` : 'Ninguém achou a verdade!'}</p>
    ${prendaCard()}<h2>As mentiras</h2><ul class="lorotas">${rows.map((o, i) => `<li style="--i:${i}"><b>${esc(o.t)}</b><p>${o.by.length ? `De ${o.by.map(you).join(' e ')}. ` : 'Inventada pelo jogo. '}${o.fell.length ? `${o.fell.length > 1 ? 'Caíram' : 'Caiu'}: ${o.fell.map(you).join(', ')}.` : 'Ninguém caiu.'}</p></li>`).join('')}</ul><h2>Placar</h2>${scores()}`, onward(), 'result');
}

/* ---------- Bomba-Relógio ---------- */
const pressa = () => { const s = S.st; s.haAt ??= performance.now() - s.ha; const t = (performance.now() - s.haAt) / 1000; return t < 10 ? 'q0' : t < 22 ? 'q1' : 'q2'; }; // só diz há quanto tempo está acesa: a hora de explodir fica no servidor
function lightUp() {
  const s = S.st, key = rkey('a'), me = s.cur === s.me && !s.fora, who = esc(P(s.cur).name);
  return main('yellow', key, `<div class="stage">${BOMBA('apagada')}<h1 class="big">${me ? 'A bomba é sua' : `A bomba está com ${who}`}</h1><p class="lead">${me ? 'O tema aparece quando você acender. Diga uma coisa do tema em voz alta e passe.' : 'Preparem-se. O tema aparece quando ela for acesa.'}</p></div>`, me ? btn('acende', 'Acender o pavio') : `<p class="waiting">Esperando ${who} acender</p>${force(`Acender por ${who}`)}`);
}
function burning() {
  const s = S.st, key = rkey('f'), me = s.cur === s.me && !s.fora, nx = esc(P(s.cur).name);
  return main(me ? 'red' : 'sky', key + (me ? s.n : ''), `<h1 class="big tema" style="font-size:${roomy(s.tema, 330, 110, 44)}px">${esc(s.tema)}</h1><div class="stage tight">${me ? BOMBA(pressa()) : `<div class="porta" data-key="w${s.cur}">${orn(P(s.cur))}${BOMBA(pressa())}</div><p class="lead">A bomba está com <b>${nx}</b></p>`}</div>`,
    me ? '<button class="btn passa" data-a="passa">Passar a bomba!</button>' : force(`Passar por ${nx}`), 'fogo');
}
setInterval(() => { // o tremor aumenta sem redesenhar a tela
  const s = typeof S === 'undefined' ? null : S.st;
  if (!s || s.phase !== 'pavio' || document.hidden) return;
  const q = pressa();
  document.querySelectorAll('main:not(.bye) .bombona').forEach((b) => { if (!b.classList.contains(q)) { b.classList.remove('q0', 'q1', 'q2'); b.classList.add(q); } });
  if (s.cur === s.me) buzz(q === 'q0' ? 25 : q === 'q1' ? 45 : [45, 60, 45]);
}, 700);
function boomed() {
  const s = S.st, key = rkey('F'), me = s.perdeu === s.me;
  return main('red', key, `<div class="stage tight"><div class="cabum">${ESTOURO}${orn(P(s.perdeu))}</div><h1 class="big pop" style="font-size:80px">Bum!</h1><p class="lead">${me ? 'Explodiu na sua mão.' : `Explodiu na mão de ${esc(P(s.perdeu).name)}.`} A bomba passou por ${s.n + 1 === 1 ? '1 mão' : `${s.n + 1} mãos`}.</p><p class="note">${esc(s.tema)}</p></div>
    ${prendaCard()}<h2>Placar</h2>${scores()}`, onward(), 'result');
}

/* ---------- Tribunal da Mesa ---------- */
const ALEGA = [['Senhoras e senhores do júri…', 'Eu tenho uma testemunha!', 'A prova estava na geladeira.'], ['Protesto, excelência!', 'Meu cliente estava dormindo.', 'A verdadeira culpada é a sogra.']];
const crime = () => { const s = S.st; return `<div class="ficha"><div>${orn(P(s.reu))}</div><p><small>${s.reu === s.me ? 'Você' : esc(P(s.reu).name)} é acusado de</small><b style="font-size:${roomy(s.crime, 200, 120, 26)}px">${esc(s.crime)}</b></p></div>`.replace('é acusado', P(s.reu).g === 'f' ? 'é acusada' : 'é acusado'); };
const reuG = () => P(S.st.reu).g === 'f' ? 'Culpada' : 'Culpado';
const papeisT = () => { const s = S.st; return `<ul class="votes papeis" data-key="pap"><li><span>Acusação</span><b>${[s.prom, s.prom2].filter(Boolean).map(you).join(' e ')}</b></li><li><span>Defesa</span><b>${(s.eq ? [s.adv, s.reu] : [s.adv]).map(you).join(' e ')}</b></li><li><span>Júri</span><b>${s.jury.map(you).join(', ')}</b></li></ul>`; };
const PAPEIS = [['reu', 'Quem é acusado'], ['prom', 'Quem acusa'], ['adv', 'Quem defende']];
function castT() { // só quem comanda: escolhe quem faz cada papel
  const s = S.st, vivos = s.players.filter((p) => p.playing !== false && [s.reu, s.prom, s.adv, s.prom2, ...s.jury].includes(p.id));
  return main('yellow', rkey('cE'), `<h1 class="big q">Escolha os papéis</h1>${[...PAPEIS, ...(s.eq ? [['prom2', 'Quem acusa junto']] : [])].map(([k, t]) => `<h2>${t}</h2><div class="modes chips" role="group">${vivos.map((p) => `<button data-key="${k}${p.id}" data-a="papel" data-k="${k}" data-id="${p.id}" aria-pressed="${s[k] === p.id}">${k === 'adv' && !s.eq && p.id === s.reu ? `${you(p.id)} (se defende)` : you(p.id)}</button>`).join('')}</div>`).join('')}<p class="note">O resto da mesa é o júri. Se a pessoa já tem um papel, os dois trocam.</p>`, btn('papeis', 'Pronto'));
}
function charge() {
  if (isHost() && S.casting === rkey('cE')) return castT();
  const s = S.st, key = rkey('c'), me = s.prom === s.me, who = esc(P(s.prom).name);
  if (s.fora && !isHost()) return outside(key);
  const role = me || s.prom2 === s.me ? 'Você acusa' : s.adv === s.me ? (s.reu === s.me ? 'Você é o réu. Defenda-se!' : 'Você defende') : s.reu === s.me ? (s.eq ? 'Você é o réu e também se defende' : 'Você está no banco dos réus') : 'Você é do júri';
  return main('yellow', key, `<h1 class="big q">${role.replace('o réu', P(s.reu).g === 'f' ? 'a ré' : 'o réu')}</h1>${crime()}${papeisT()}<p class="note">${!s.jurado ? (s.eq ? 'Sua equipe vai ver os fatos do caso e combinar o que dizer. Depois, cada um fala uma vez.' : 'A cada 25 segundos aparece um fato novo que atrapalha quem está falando. Depois tem réplica e tréplica.') : 'Só as equipes veem os fatos do caso. Escutem bem os dois lados antes de votar.'}</p>`, (me ? btn('sessao', s.eq ? 'Abrir o caso' : 'Começar a acusação') : `<p class="waiting">Esperando ${who} começar</p>${force(`Começar por ${who}`)}`) + (isHost() ? '<button class="link" data-key="cast" data-a="papeis">Escolher os papéis</button>' : ''));
}
const provaT = (t, n, pro) => pro ? `<div class="provat" data-key="fv${n}"><small>Atrapalha a acusação: ${n} de ${S.st.nfavor}</small><b style="font-size:${roomy(t, 290, 130, 32)}px">${esc(t)}</b></div>` : `<div class="provat" data-key="pv${n}"><small>${n > 1 ? 'E piora' : 'Descobriram'}: ${n} de ${S.st.nprovas}</small><b style="font-size:${roomy(t, 290, 130, 32)}px">${esc(t)}</b></div>`;
const ladoT = () => { const s = S.st; return s.jurado || s.fora ? '' : [s.prom, s.prom2].includes(s.me) ? 'a' : 'd'; };
function fatosT() { // os fatos dos dois lados, só para as equipes; os que acabaram de chegar ficam em destaque
  const s = S.st, a = ladoT() === 'a', lista = (t, l) => `<h2>${t}</h2><ul class="provas curta">${[...(s.volta ? l.slice(3) : []), ...l.slice(0, 3)].sort((f, g) => (g === s.segredo) - (f === s.segredo)).map((f) => `<li class="${f === s.segredo ? 'segr' : l.indexOf(f) >= 3 ? 'nova' : ''}">${f === s.segredo ? '<small>Só a sua equipe sabe</small>' : ''}${esc(f)}</li>`).join('')}</ul>`;
  const favor = lista(a ? 'Atrapalha vocês' : 'Ajuda vocês', s.favor), contra = lista(a ? 'Ajuda vocês' : 'Atrapalha vocês', s.provas);
  return a ? favor + contra : contra + favor;
}
function huddle() {
  const s = S.st, key = rkey('H' + s.volta), a = ladoT() === 'a', par = a ? [s.prom, s.prom2] : [s.adv, s.reu], dupla = par.find((i) => i !== s.me), fala = s.volta ? par[1] : par[0];
  if (s.fora) return outside(key);
  if (s.jurado) return main('pink', key + 'j', `${cron()}<h1 class="big q">${s.volta ? 'Descobriram coisas novas!' : 'As equipes estão combinando'}</h1>${crime()}<p class="lead">Só elas veem os fatos. Você julga pelo que ouvir.</p>${papeisT()}`, force('Começar as falas'));
  const ok = P(s.me).done;
  return main(a ? 'red' : 'sky', key, `${cron()}<h1 class="big q">${s.volta ? 'Fatos novos!' : 'Combinem em segredo'}</h1><p class="lead">Sua dupla: <b>${you(dupla)}</b>. ${fala === s.me ? 'Desta vez quem fala é você.' : `Desta vez fala ${esc(P(fala).name)}.`}</p>${fatosT()}`, ok ? `<p class="waiting">${missing()}</p>${force('Começar as falas')}` : btn('combinado', 'Estamos prontos'));
}
function pleading() {
  const s = S.st, def = s.phase === 'advogado', on = s.on, me = on === s.me, key = rkey((def ? 'D' : 'C') + s.volta), nome = def ? 'Tréplica' : 'Réplica';
  if (s.jurado || s.fora || s.eq) {
    const minha = !s.jurado && !s.fora, ordem = s.eq ? `Fala ${(s.volta ? 2 : 0) + (def ? 2 : 1)} de 4` : s.volta ? nome : def ? 'Defesa' : 'Acusação', cta = me ? btn('sessao', 'Terminei') : force(def ? 'Encerrar a defesa' : 'Encerrar a acusação');
    if (!minha) return main(def ? 'sky' : 'red', key, `${cron()}<div class="stage tight"><div class="vivo">${orn(P(on))}</div><p class="lead tag6">${ordem}</p><h1 class="big">${esc(P(on).name)} ${def ? 'defende' : 'acusa'}</h1></div>${crime()}`, cta, 'gogo');
    return main(def ? 'sky' : 'red', key, `${cron()}<p class="lead tag6">${ordem}. Crime: ${esc(s.crime)}</p><h1 class="big q">${me ? (def ? 'Defenda!' : 'Acuse!') : `${esc(P(on).name)} ${def ? 'defende' : 'acusa'}`}</h1>${fatosT()}`, cta, 'gogo');
  }
  if (def && s.provas.length) return main('sky', key, `${cron()}<h1 class="big q">${s.volta ? `${nome}: ` : ''}${me ? (s.volta ? 'defenda até o fim!' : 'Continue defendendo!') : `${esc(P(on).name)} precisa defender`}</h1>${provaT(s.provas.at(-1), s.provas.length)}<h2>O que já se sabe</h2><ul class="provas"><li>Crime: ${esc(s.crime)}.</li>${s.provas.slice(0, -1).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`, me ? btn('sessao', 'Terminei a defesa') : force('Encerrar a defesa'), 'gogo');
  if (!def && s.favor.length) return main('red', key, `${cron()}<h1 class="big q">${s.volta ? `${nome}: ` : ''}${me ? (s.volta ? 'acuse de novo!' : 'Continue acusando!') : `${esc(P(on).name)} precisa acusar`}</h1>${provaT(s.favor.at(-1), s.favor.length, true)}<h2>O que já se sabe</h2><ul class="provas"><li>Crime: ${esc(s.crime)}.</li>${s.favor.slice(0, -1).map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`, me ? btn('sessao', 'Terminei a acusação') : force('Encerrar a acusação'), 'gogo');
  return main(def ? 'sky' : 'red', key, `${cron()}<div class="stage tight"><div class="vivo">${orn(P(on))}</div><h1 class="big">${me ? (def ? 'Defenda!' : 'Acuse!') : def ? 'A defesa fala' : 'A acusação fala'}</h1></div>${crime()}${me ? `<p class="note mid">Se travar: “${ALEGA[def ? 1 : 0][s.round % 3]}”</p>` : ''}`,
    me ? btn('sessao', 'Terminei') : force(def ? 'Encerrar a defesa' : 'Encerrar a acusação'), 'gogo');
}
function verdictVote() {
  const s = S.st, key = rkey('J');
  if (s.fora) return outside(key);
  if (!s.jurado || s.my) return main('pink', key + 'ok', `<h1 class="big q">${s.my ? `Você votou: ${s.my === 'c' ? reuG().toLowerCase() : 'inocente'}` : 'O júri está decidindo'}</h1>${crime()}<p class="lead">${missing('Falta 1 voto.', 'Faltam # votos.')}</p>${crowd(inPlay().filter((p) => s.jury.includes(p.id)))}`, force('Encerrar a votação'));
  return main('pink', key, `<h1 class="big">Qual é o veredito?</h1>${crime()}<div class="sides duel par"><button data-a="juri" data-v="c">${reuG()}</button><button data-a="juri" data-v="i">Inocente</button></div><p class="note mid">Voto secreto. Os fatos do caso aparecem depois da sentença.</p>`, force('Encerrar a votação'));
}
function sentence() {
  const s = S.st, key = rkey('S'), her = P(s.reu).g === 'f', title = s.culpa ? (her ? 'Culpada!' : 'Culpado!') : 'Inocente!', [c, i] = s.placar;
  if (S.suspense) return main('yellow', key + 's', `<div class="stage">${MARTELO('bum3')}<h1 class="big">Silêncio no tribunal!</h1></div>`);
  return main(s.culpa ? 'red' : 'green', key, `<div class="stage tight"><div class="unmask ${s.culpa ? 'preso' : ''}"><i style="--i:0">${orn(P(s.reu))}</i>${s.culpa ? '<svg class="grade" viewBox="0 0 100 100" aria-hidden="true"><path d="M10 0v100M37 0v100M63 0v100M90 0v100M0 8h100M0 92h100" stroke="#0c2e25" stroke-width="7"/></svg>' : ''}</div><h1 class="big pop" style="font-size:${umaLinha(title, 330, 72)}px">${title}</h1><p class="lead">${c === i ? `Empate em ${c} a ${i}. Na dúvida, a mesa absolve.` : `Por ${Math.max(c, i)} a ${Math.min(c, i)}.`} ${s.culpa ? `${you(s.prom)} convenceu o júri.` : `${you(s.adv)} venceu a causa.`}</p></div>
    ${s.pena ? `<div class="pena"><small>A sentença</small><b>${esc(s.pena)}</b></div>` : ''}<p class="note mid">O crime: ${esc(s.crime)}.</p>
    ${prendaCard()}${Object.keys(s.votes).length ? `<h2>O júri</h2><ul class="votes">${Object.keys(s.votes).map((p) => `<li><span>${esc(P(p).name)}</span><b class="${(s.votes[p] === 'c') === s.culpa ? 'hit' : ''}">${s.votes[p] === 'c' ? reuG() : 'Inocente'}</b></li>`).join('')}</ul>` : ''}<h2>Placar</h2>${scores()}${s.favor.length ? `<h2>A favor do réu</h2><ul class="provas">${s.favor.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`.replace('do réu', P(s.reu).g === 'f' ? 'da ré' : 'do réu') : ''}${s.provas.length ? `<h2>Contra</h2><ul class="provas">${s.provas.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}`, onward(), 'result');
}
/* ---------- Sem Querer Querendo ---------- */
const JUNTA = { de: { o: 'do', a: 'da', os: 'dos', as: 'das' }, em: { o: 'no', a: 'na', os: 'nos', as: 'nas' }, por: { o: 'pelo', a: 'pela', os: 'pelos', as: 'pelas' }, a: { o: 'ao', a: 'à', os: 'aos', as: 'às' } };
function encaixa(q, w) { // "por causa de" + "o vizinho" vira "por causa do vizinho"
  let [a, b] = q.split('___');
  const p = /(^|\s)(de|em|por|a) $/i.exec(a), art = /^(o|a|os|as) /.exec(w);
  if (p && art) { a = a.slice(0, a.length - p[2].length - 1); w = JUNTA[p[2].toLowerCase()][art[1]] + w.slice(art[1].length); }
  if (/[.!?] $/.test(a)) w = w[0].toUpperCase() + w.slice(1);
  if (/[.!?]$/.test(w) && b[0] === '.') b = b.slice(1);
  return `${esc(a)}<mark>${esc(w)}</mark>${esc(b)}`;
}
const frase = (s, w, h = 150) => `<blockquote class="fala fato" style="font-size:${roomy(s.q.replace('___', w || 'uma resposta'), 300, innerHeight < 700 ? h * 0.75 : h, 30)}px"><p>${w ? encaixa(s.q, w) : lacuna(s.q)}</p></blockquote>`;
function filling() {
  const s = S.st, key = rkey('q');
  if (s.fora) return outside(key);
  if (s.said) return main('sky', key + 'ok', `<h1 class="big q">Carta na mesa</h1>${frase(s, s.said)}<p class="lead">${missing()} Não entregue que é sua.</p>${crowd(inPlay())}`, force('Seguir sem esperar'));
  const mine = s.mao.includes(S.carta) ? S.carta : '';
  return main('sky', key, `<h1 class="big q">Complete a frase</h1>${frase(s, mine, 130)}<div class="opcoes mao" data-key="mao">${s.mao.map((c) => `<button data-a="cartaD" data-v="${esc(c)}" aria-pressed="${c === mine}">${esc(c)}</button>`).join('')}</div>${s.trocou ? '' : '<button class="link" data-key="tm" data-a="trocamao">Trocar as 6 cartas</button>'}<form data-f="carta" data-key="qf" class="form" id="qf"><label for="qt">Ou escreva a sua</label><input id="qt" maxlength="45" autocomplete="off" autocapitalize="none" enterkeyhint="send"><button class="btn alt">Usar a minha</button></form>`, btn('jogacarta', mine ? 'Jogar esta carta' : 'Escolha uma carta', mine ? '' : 'disabled') + force('Seguir sem esperar'));
}
function best() {
  const s = S.st, key = rkey('b'), leitor = s.leitor ? P(s.leitor) : null;
  if (s.fora) return outside(key);
  if (s.my !== null) return main('pink', key + 'ok', `<h1 class="big q">Seu voto</h1>${frase(s, s.opts[s.my].t)}<p class="lead">${missing('Falta 1 voto.', 'Faltam # votos.')}</p>${crowd(inPlay())}`, force('Revelar sem esperar'));
  const readCard = leitor ? `<div class="pena" data-key="lt"><small>Quem lê esta rodada</small><b>${leitor.id === s.me ? 'Você lê todas em voz alta!' : `${esc(leitor.name)} lê em voz alta antes da votação`}</b></div>` : '';
  return main('pink', key, `<h1 class="big q">Qual ficou melhor?</h1>${readCard}<div class="opcoes frases">${s.opts.map((o, i) => `<button data-a="prefere" data-v="${i}" ${o.own ? 'disabled' : ''}><span>${encaixa(s.q, o.t)}</span>${o.own ? '<small>A sua carta</small>' : ''}</button>`).join('')}</div>`, force('Revelar sem esperar'));
}
function pearl() {
  const s = S.st, key = rkey('Q');
  if (S.suspense) return main('pink', key + 's', suspense(inPlay().map((p) => p.id), 'E a melhor foi…'));
  const n = (i) => Object.values(s.votes).filter((v) => v === i).length, who = (o) => o.by.length ? o.by.map(you).join(' e ') : 'Carta da sorte';
  const rows = s.opts.map((o, i) => ({ ...o, n: n(i) })).sort((a, b) => b.n - a.n), one = s.top.length === 1 ? s.opts[s.top[0]] : null;
  const title = !s.top.length ? 'Ninguém votou' : one ? (one.by.length ? one.by.map(you).join(' e ') : 'Deu a sorte!') : 'Deu empate!';
  return main('yellow', key, `<h1 class="big pop" style="font-size:${roomy(title, 330, 90, 56)}px">${esc(title)}</h1>${s.top.slice(0, 3).map((i) => frase(s, s.opts[i].t, s.top.length > 1 ? 90 : 170)).join('')}${one && !one.by.length ? '<p class="lead">A carta que ninguém escolheu ganhou de todos vocês.</p>' : one?.nova ? '<p class="lead">Escrita na hora! (+1 bônus de originalidade)</p>' : ''}
    ${prendaCard()}<h2>As cartas</h2><ul class="lorotas">${rows.map((o, i) => `<li style="--i:${i}"><b>${esc(o.t)}</b><p>${who(o)}${o.nova ? ' · escrita na hora' : ''}. ${o.n ? (o.n > 1 ? `${o.n} votos.` : '1 voto.') : 'Nenhum voto.'}</p></li>`).join('')}</ul><h2>Placar</h2>${scores()}`, onward(), 'result');
}
Object.assign(NEW_SCREENS, { sera: guessCow, completa: filling, prefere: best, perola: pearl, lance: bidding, tossiu: coughed, palco: stageUp, prova: proving, provou: proved, inventa: lying, escolhe: truthPick, verdade: truthOut, acende: lightUp, pavio: burning, bum: boomed, denuncia: charge, combina: huddle, promotor: pleading, advogado: pleading, juri: verdictVote, sentenca: sentence });

/* ---------- toques ---------- */
Object.assign(NEW_ACTS, {
  digo(d) { buzz(12); tell({ t: 'lance', n: Number(d.v), at: S.st.bids.length }); },
  naovai() { buzz([60, 40, 60]); tell({ t: 'naovai', at: S.st.bids.length }); },
  palpita(d) { buzz(12); tell({ t: 'palpita', v: d.v }); },
  subiu() { buzz(30); tell({ t: 'subiu' }); },
  conta(d) { buzz(d.v === '1' ? 30 : 12); tell({ t: 'conta', v: Number(d.v) }); },
  escolhe(d) { buzz(12); tell({ t: 'escolhe', v: Number(d.v) }); },
  combinado() { buzz(16); tell({ t: 'combinado' }); },
  papeis() { const k = rkey('cE'); buzz(10); S.casting = S.casting === k ? null : k; },
  papel(d) { buzz(12); tell({ t: 'papel', k: d.k, id: d.id }); },
  cartaD(d) { buzz(12); S.carta = S.carta === d.v ? '' : d.v; render(); if (S.carta) $('.fato')?.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' }); },
  jogacarta() { if (S.carta) { buzz(20); tell({ t: 'completa', v: S.carta }); } },
  trocamao() { buzz(20); S.carta = ''; tell({ t: 'trocamao' }); },
  prefere(d) { buzz(12); tell({ t: 'prefere', v: Number(d.v) }); },
  acende() { buzz(40); tell({ t: 'acende' }); },
  passa() { buzz(40); tell({ t: 'passa', at: S.st.n }); },
  sessao() { buzz(20); tell({ t: 'sessao', at: S.st.phase }); },
  juri(d) { buzz(20); tell({ t: 'juri', v: d.v }); },
});
NEW_FORMS.lance = (f) => {
  const el = $('#ln', f), n = Number(el.value.replace(/\D/g, '')), low = S.st.bids.at(-1)?.n || 0;
  if (!n) return need(el, 'Escreva um número.');
  if (n <= low) return need(el, `Tem que ser mais que ${num(low)}.`);
  el.blur(); tell({ t: 'lance', n, at: S.st.bids.length });
};
NEW_FORMS.carta = (f) => { const el = $('#qt', f), text = el.value.trim(); if (!text) return need(el, 'Escreva a sua carta.'); el.blur(); tell({ t: 'completa', text }); };
NEW_FORMS.mente = (f) => { const el = $('#nt', f), text = el.value.trim(); if (!text) return need(el, 'Escreva a sua mentira.'); el.blur(); tell({ t: 'inventa', text }); };

/* ---------- tutorial ---------- */
const tArt = (g, x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${g}</g>`;
Object.assign(NEW_TUT, {
  vaca: (c) => [
    tAsk(c, 'sky', 'A resposta é sempre um número.', ['Quantos dentes', 'tem um cachorro?']),
    ['yellow', 'Um por vez, sempre subindo.', `${[0, 1, 2].map((i) => tDoll(c[i], 6 + i * 106, 170, 96) + tPop(300 + i * 700, tSay(54 + i * 106, 100 - i * 38, 84, ['20', '35', '60'][i]))).join('')}`],
    ['pink', 'Achou demais? Duvide!', `${tDoll(c[3], 100, 150, 126)}${tPop(500, tSay(160, 74, 300, 'Nem que a vaca tussa!', 160).replace('font-size="28"', 'font-size="26"'))}`],
    ['green', 'Passou da resposta? O mico é seu.', `${tG('thop', 300, tArt(vacaG(true), 74, 0, 0.86))}${tPop(900, tCard(160, 150, 150, 'São 42'))}${tDoll(c[2], 20, 206, 84)}${tDoll(c[3], 216, 206, 84)}${tPop(1500, tCard(150, 246, 76, 'Mico', '#ff9dba'))}${tPop(1800, tPts(292, 216, '+2'))}`],
  ],
  mentira: (c, cfg) => cfg.mentModo === 'dicionario' ? [
    ['pink', 'A palavra existe. O que ela quer dizer?', `${tPop(250, `${tBox(4, 20, 312, 150, '#fff', 18)}${tText('“Xeta”', 160, 68, 42)}${tText('quer dizer', 160, 104)}${tBox(96, 118, 128, 38, '#ffc83d', 10)}`)}${tRow(c)}`],
    ['yellow', 'Invente um significado que convença.', `${tQuad(c)}${TQ.map(([x, y], i) => tPop(300 + i * 450, tCard(x, y + 8, 136, ['Formiga', 'Careta', 'Flecha', 'Sapato'][i]))).join('')}`],
    ['green', 'Ache o verdadeiro, ou engane alguém.', `${['Formiga', 'Beijo soprado', 'Careta'].map((w, i) => tG(i === 1 ? 'tpress' : '', 900, tBox(24, 4 + i * 58, 230, 50, i === 1 ? '#ffc83d' : '#fff', 14) + tText(w, 139, 38 + i * 58))).join('')}${tRow(c)}${tPop(1500, tPts(286, 88, '+2'))}${tPop(1900, tPts(286, 28, '+1'))}`],
  ] : [
    ['pink', 'O fato é real. Falta um pedaço.', `${tPop(250, `${tBox(4, 20, 312, 150, '#fff', 18)}${tText('O cocô do vombate', 160, 66)}${tText('tem formato de', 160, 102)}${tBox(96, 118, 128, 38, '#ffc83d', 10)}`)}${tRow(c)}`],
    ['yellow', 'Complete com uma boa mentira.', `${tQuad(c)}${TQ.map(([x, y], i) => tPop(300 + i * 450, tCard(x, y + 8, 136, ['Estrela', 'Banana', 'Rosca', 'Pera'][i]))).join('')}`],
    ['green', 'Ache a verdade, ou engane alguém.', `${['Estrela', 'Cubo', 'Banana'].map((w, i) => tG(i === 1 ? 'tpress' : '', 900, tBox(24, 4 + i * 58, 230, 50, i === 1 ? '#ffc83d' : '#fff', 14) + tText(w, 139, 38 + i * 58))).join('')}${tRow(c)}${tPop(1500, tPts(286, 88, '+2'))}${tPop(1900, tPts(286, 28, '+1'))}`],
  ],
  duvido: (c) => [
    ['yellow', 'Quantos você fala em 30 segundos?', `${tCard(160, 4, 240, 'Sabores de pizza', '#ffc83d')}${tDoll(c[0], 100, 170, 120)}${tPop(500, tSay(160, 90, 130, 'Oito!', 160))}`],
    ['sky', 'A próxima pessoa promete mais ou duvida.', `${tDoll(c[0], 10, 170, 110)}${tDoll(c[1], 198, 170, 110)}${tSay(66, 96, 104, 'Oito!')}${tPop(900, tSay(240, 40, 150, 'Duvido!', 252, '#ff9dba'))}`],
    ['red', 'Duvidou? Agora tem que provar.', `${tDoll(c[0], 8, 160, 124)}${['Calabresa', 'Milho', 'Alho'].map((w, i) => tPop(300 + i * 500, tCard(100 + (i % 2) * 130, 4 + i * 48, 156, w))).join('')}${tPop(1900, tBox(190, 176, 110, 100, '#ffc83d', 18) + tText('3 de 8', 245, 238, 32))}`],
    ['green', 'Provou, ganha 3. Falhou, quem duvidou ganha.', `${tG('thop', 400, tDoll(c[0], 30, 90, 120))}${tDoll(c[1], 180, 120, 100)}${tPop(1000, tPts(146, 90, '+3'))}`],
  ],
  bomba: (c) => [
    ['yellow', 'Fale algo do tema e passe a bomba.', `${tCard(160, 4, 220, 'Coisas verdes', '#ffc83d')}${tDoll(c[0], 10, 170, 110)}${tDoll(c[1], 200, 170, 110)}${tPop(500, tSay(76, 96, 130, 'Alface!', 66))}${tFly(1300, -130, 0, tArt(bombaG, 212, 78, 0.42))}`],
    ['sky', 'Ninguém sabe quando ela explode.', `${tG('thop', 300, tG('thop', 1100, tArt(bombaG, 62, 4, 1.02)))}${tRow(c)}`],
    ['red', 'Bum! Quem estava com ela não pontua.', `${tPop(300, `<g transform="translate(160 96) scale(.96)">${ESTOURO.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`)}${tDoll(c[1], 114, 50, 92)}${[0, 2, 3].map((k, i) => tDoll(c[k], 22 + i * 102, 222, 70) + tPop(1100 + i * 180, tPts(94 + i * 102, 222, '+1'))).join('')}`],
  ],
  querendo: (c) => [
    ['sky', 'A frase tem um buraco. Complete!', `${tBox(4, 6, 312, 96, '#fff', 18)}${tText('Fui demitido por', 160, 44)}${tBox(60, 56, 200, 36, '#ffc83d', 10)}${['Um pombo', 'O chulé', 'Um ninja'].map((w, i) => tPop(400 + i * 350, tCard(58 + i * 102, 128 + (i % 2) * 14, 98, w).replace(/font-size="28"/, 'font-size="19"'))).join('')}${tRow(c)}`],
    ['pink', 'Leiam em voz alta e votem na melhor.', `${['Um pombo', 'O chulé', 'Um ninja'].map((w, i) => tG(i === 1 ? 'tpress' : '', 900, tBox(24, 4 + i * 58, 230, 50, i === 1 ? '#ffc83d' : '#fff', 14) + tText(w, 139, 38 + i * 58))).join('')}${tRow(c)}${tPop(1300, tVote(286, 76))}`],
    ['green', 'Cada voto vale 1. A melhor ganha mais 1.', `${tG('thop', 400, tDoll(c[1], 100, 100, 130))}${tPop(900, tCard(160, 30, 180, 'O chulé!', '#ffc83d'))}${tPop(1400, tPts(272, 130, '+3'))}`],
  ],
  tribunal: (c) => [    ['yellow', 'Sai um réu e um crime absurdo.', `${tDoll(c[0], 90, 0, 140)}${tPop(500, `${tBox(10, 168, 300, 92, '#fff', 14)}${tText('Comeu a última', 160, 206)}${tText('coxinha', 160, 240)}`)}`],
    ['red', 'A acusação fala. Vale inventar prova.', `${tDoll(c[1], 8, 150, 130)}${tDoll(c[0], 210, 190, 96)}${tPop(500, tSay(150, 66, 280, 'Tinha farelo na meia!', 74).replace('font-size="28"', 'font-size="25"'))}`],
    ['sky', 'A história só piora. Continue defendendo!', `${tDoll(c[0], 180, 150, 130)}${tPop(400, `${tBox(8, 6, 304, 56, '#ffc83d', 12)}${tText('Era a avó dele!', 160, 44)}`)}${tPop(1700, tSay(150, 84, 280, 'Ela que pediu!', 236))}`],
    ['green', 'O júri vota em segredo.', `${tG('thop', 400, tArt(marteloG, 84, 0, 0.86))}${[2, 3].map((k, i) => tDoll(c[k], 50 + i * 130, 200, 92) + tPop(900 + i * 300, tVote(96 + i * 130, 160))).join('')}`],
  ],
});
