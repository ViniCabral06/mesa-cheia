'use strict';
/* Jogos de times (Agentes na Mesa, Palavra Proibida, Três Tempos, Infiltrado) e o Mata-mata do Cinema: as telas.
   Carrega depois de novos.js e antes do app.js, e entra nas mesmas listas de lá. As regras ficam em times.js, no servidor. */
const TINTAS = { vermelho: ['#d3222a', '#fff', 'Vermelho'], azul: ['#2d62c4', '#fff', 'Azul'], verde: ['#1f7a45', '#fff', 'Verde'], amarelo: ['#ffc83d', '#0c2e25', 'Amarelo'], rosa: ['#ff9dba', '#0c2e25', 'Rosa'], laranja: ['#ff8a3d', '#0c2e25', 'Laranja'] };
const T_MIN = { agentes: 4, proibida: 4, tempos: 4, infiltrado: 6, cidade: 4 }, T_KINDS = ['agentes', 'proibida', 'tempos', 'infiltrado', 'chave'], T_NOPACK = ['agentes', 'infiltrado', 'chave'];
const artT = (body) => `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#0c2e25" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
Object.assign(NEW_GAMES, {
  agentes: { name: 'Agentes na Mesa', line: 'Dois times, 16 palavras e uma bomba.', art: artT('<rect x="5" y="5" width="25" height="25" rx="5" fill="#ff5a4d"/><rect x="34" y="5" width="25" height="25" rx="5" fill="#fff"/><rect x="5" y="34" width="25" height="25" rx="5" fill="#8fd0f0"/><path d="M50 35l4-5" fill="none"/><circle cx="46" cy="47" r="12" fill="#0c2e25"/>'),
    how: ['São dois times, e cada um tem um chefe. Aparecem 16 palavras: 6 de um time, 5 do outro, 4 de ninguém e uma bomba.', 'Só os chefes veem de quem é cada palavra. Na sua vez, o chefe dá uma dica de uma palavra só e um número: “Verão, 3” quer dizer três palavras ligadas a verão.', 'O time conversa e aponta uma palavra. Ela abre quando todos os agentes apontam para a mesma. Acertou, continua. Abriu palavra dos outros ou de ninguém, passa a vez.', 'Quem abrir a bomba perde na hora.'], pts: 'Vence o quadro quem achar primeiro todas as suas palavras. A chefia troca a cada quadro.' },
  proibida: { name: 'Palavra Proibida', line: 'Faça o time adivinhar sem dizer o óbvio.', art: artT('<rect x="12" y="5" width="40" height="54" rx="6" fill="#fff"/><path d="M12 11a6 6 0 0 1 6-6h28a6 6 0 0 1 6 6v10H12z" fill="#ffc83d"/><path d="M21 31h22M21 40h22M21 49h22" fill="none" stroke="#d3222a" stroke-width="4"/>'),
    how: ['Uma pessoa do time recebe uma palavra e tem que explicar em voz alta para o próprio time adivinhar.', 'Só que quatro palavras são proibidas. Para explicar Praia, não vale dizer areia, mar, sol nem verão. Também não vale dizer a própria palavra nem fazer mímica.', 'O outro time vê a carta e vigia. Ouviu palavra proibida, toca no botão: o time perde 1 ponto.', 'Acabou o tempo, é a vez do outro time.'], pts: 'Cada palavra adivinhada vale 1 ponto para o time. Dá para pular até 3 por vez.' },
  tempos: { name: 'Três Tempos', line: 'Fale, resuma e faça mímica, com as mesmas cartas.', art: artT('<circle cx="32" cy="36" r="23" fill="#fff"/><path d="M32 36V13a23 23 0 0 1 20 34.500z" fill="#ff5a4d"/><path d="M32 36l20 11.500a23 23 0 0 1-40 0z" fill="#ffc83d"/><path d="M27 5h10M32 5v8" fill="none"/>'),
    how: ['O jogo sorteia um monte de personagens dos temas marcados. As mesmas cartas voltam nos três tempos.', 'Primeiro tempo: explique falando o que quiser, menos o nome.', 'Segundo tempo: agora só vale uma palavra por carta.', 'Terceiro tempo: só mímica, sem som. Como todo mundo já viu as cartas, dá certo e fica muito engraçado.', 'Os times se revezam até o monte acabar. Pular devolve a carta para o fim do monte.'], pts: 'Cada carta adivinhada vale 1 ponto para o time.' },
  infiltrado: { name: 'Infiltrado', line: 'Cada time tem um traidor. Descubram quem é.', art: artT('<circle cx="21" cy="24" r="12" fill="#8fd0f0"/><path d="M3 58c0-13 8-19 18-19s18 6 18 19z" fill="#8fd0f0"/><circle cx="45" cy="28" r="11" fill="#ff5a4d"/><path d="M28 59c0-12 7-17 17-17s16 5 16 17z" fill="#ff5a4d"/><path d="M34 26h22v5q-5 4-10-1h-2q-5 5-10 1z" fill="#0c2e25"/>'),
    how: ['São dois times. Em cada um, o jogo escolhe em segredo um infiltrado, que na verdade trabalha para o outro time.', 'São quatro missões. Em Sintonia, todos marcam a mesma opção sem falar. Em Pergunta, o time discute e vota na resposta. No Cofre, cada um põe moedas em segredo para a soma dar certo.', 'O infiltrado tenta estragar sem chamar atenção. Nas perguntas, ele fica sabendo a resposta certa.', 'O resultado de cada missão aparece sem dizer quem marcou o quê. No fim, cada time vota em quem acha que é o seu infiltrado.'], pts: 'Cada missão vale até 2 pontos para o time. Pegar o infiltrado vale 3 para o time, e se ele escapar os 3 vão para o outro. Quem está do lado vencedor ganha 3 pontos, e acertar o voto vale mais 1.' },
  chave: { name: 'Mata-mata', line: 'Oito filmes, uma chave e o gosto da mesa.', art: artT('<rect x="3" y="4" width="58" height="56" rx="8" fill="#fff"/><path d="M10 14h9v14h-9M10 38h9v14h-9M19 21h10v24H19M29 33h9" fill="none" stroke-width="4"/><path d="M40 22h15v8a7 7 0 0 1-15 0zM47 38v7M42 46h11" fill="#ffc83d"/>'),
    how: ['O jogo sorteia oito filmes e monta uma chave, como na Copa. Também dá para jogar com séries, vilões, novelas, cantores e comidas.', 'Antes de começar, cada um aposta em segredo em quem vai ser o campeão da mesa.', 'A cada duelo, todos votam no preferido. Quem tem mais votos passa. Empate vai para o sorteio.', 'Defendam os seus: vale convencer a mesa.'], pts: 'Sua aposta foi campeã: 3 pontos. Chegou à final: 2. Chegou à semifinal: 1.' },
});
Object.assign(NEW_PAYS, { agentes: 'alguém do time que perdeu.', proibida: 'alguém do time que perdeu.', tempos: 'alguém do time que perdeu.', infiltrado: 'alguém que fez menos pontos na rodada.', chave: 'alguém que apostou pior.' });
NEW_RESULTS.push('espiado', 'exposto', 'campeao');

/* ---------- times ---------- */
const tintaDe = (t) => TINTAS[S.st.sides?.[t].cor || (t === 'a' ? 'vermelho' : 'azul')], nomeT = (t) => tintaDe(t)[2], outroT = (t) => t === 'a' ? 'b' : 'a', meuT = () => P(S.st.me).tm;
const toneT = (t) => 't-' + S.st.sides[t].cor, corT = (t) => `--c:${tintaDe(t)[0]};--f:${tintaDe(t)[1]}`;
const umaLinha = (s, w, max) => Math.round(Math.min(max, w / ([...String(s)].length * 0.56))); // título que cabe em uma linha só
const palavraCabe = (s, w, max) => Math.round(Math.min(max, w / (Math.max(...String(s).split(/\s+/).map((x) => [...x].length)) * 0.64)));
const doTime = (t) => S.st.players.filter((p) => p.tm === t);
const versus = (n = null) => `<div class="versus" data-key="vs">${['a', 'b'].map((t) => `<div style="${corT(t)}"><span>${nomeT(t)}${S.st.players.length && meuT() === t ? '<small>seu time</small>' : ''}</span><b data-key="n${n ? n[t] : S.st.sides[t].n}">${n ? n[t] : S.st.sides[t].n}</b></div>`).join('')}</div>`;
function teamBox() {
  const s = S.st, boss = isHost(), need = (T_MIN[s.kind] || 4) / 2;
  return `<h2>Os times</h2><p>${boss ? 'Toque em alguém para mudar de time.' : 'Toque em você para mudar de time.'} Cada time escolhe a sua cor.</p>
    <div class="timao" data-key="timao">${['a', 'b'].map((t) => { const l = doTime(t), can = boss || meuT() === t; return `<section style="${corT(t)}"><h3>${nomeT(t)}</h3>
      <ul>${l.map((p) => `<li data-key="tm${p.id}"><button data-a="lado" data-id="${p.id}" ${boss || p.id === s.me ? '' : 'disabled'}>${orn(p)}<span>${you(p.id)}</span></button></li>`).join('')}${l.length < need ? `<li class="vaga" data-key="vg">${wait(need - l.length, 'Falta 1', 'Faltam #')}</li>` : ''}</ul>
      ${can ? `<div class="tintas" role="group" aria-label="Cor do time ${nomeT(t)}">${s.CORES.map((c) => `<button data-a="cor" data-tm="${t}" data-c="${c}" style="--k:${TINTAS[c][0]}" aria-pressed="${s.sides[t].cor === c}" aria-label="${TINTAS[c][2]}" ${s.sides[outroT(t)].cor === c ? 'disabled' : ''}></button>`).join('')}</div>` : ''}</section>`; }).join('')}</div>
    ${boss ? '<button class="btn alt" data-a="sortear">Sortear os times</button>' : ''}`;
}
function teamOptions() {
  const s = S.st, c = s.cfg, boss = isHost(), n = s.players.length;
  const chips = (k, list) => `<div class="modes chips" role="group">${list.map(([v, t]) => `<button data-key="o${v}" data-a="opta" data-k="${k}" data-v="${v}" aria-pressed="${String(c[k]) === String(v)}" ${boss ? '' : 'disabled'}>${t}</button>`).join('')}</div>`;
  const clock = `<h2>Tempo de cada vez</h2>${chips('tempo', [[30, '30 s'], [45, '45 s'], [60, '1 min'], [90, '1 min e meio']])}`;
  if (s.kind === 'agentes') return `<ul class="cfg">${stepper('voltas', 'Quadros na partida', 1, 5)}</ul><p class="note">São 16 palavras por quadro. Com número ímpar, quem faz a última dica pode ter vantagem. Prefira par.</p>`;
  if (s.kind === 'proibida') { const big = Math.max(doTime('a').length, doTime('b').length, 2) * 2 * c.vez; return `${clock}<ul class="cfg">${stepper('vez', 'Vezes que cada um explica', 1, 3)}</ul><p class="note">São ${big} vezes ao todo, uns ${Math.max(1, Math.round(big * (c.tempo + 20) / 60))} minutos. ${c.packs.includes('criancas') ? 'Com o grupo Crianças, as cartas adultas ficam de fora.' : 'Tem carta adulta no meio. Se houver criança, marque Crianças.'}</p>`; }
  if (s.kind === 'tempos') return `${clock}<p class="note">São ${Math.max(15, Math.min(30, n * 3))} personagens, tirados dos temas marcados. As mesmas cartas voltam nos três tempos.</p>`;
  if (s.kind === 'infiltrado') return `<ul class="cfg">${stepper('voltas', 'Rodadas', 1, 5)}</ul><p class="note">Cada rodada tem quatro missões e uma votação, e os infiltrados mudam. Precisa de 3 pessoas em cada time.</p>`;
  return `<h2>Mata-mata de quê?</h2>${chips('chave', [...(s.chaves || []), ['surpresa', 'Surpresa']])}<ul class="cfg">${stepper('voltas', 'Chaves na partida', 1, 5)}</ul><p class="note">Cada chave tem oito nomes e sete duelos.</p>`;
}
function finalT() { // o pódio dos jogos em que o time inteiro vence
  const s = S.st, { a, b } = s.sides, win = a.n === b.n ? null : a.n > b.n ? 'a' : 'b', title = win ? `${nomeT(win)} venceu!` : 'Empate!', unit = (n) => s.kind === 'agentes' ? (n === 1 ? 'quadro' : 'quadros') : n === 1 ? 'ponto' : 'pontos';
  const cups = s.players.filter((p) => p.wins).sort((x, y) => y.wins - x.wins), voz = s.voz && P(s.voz[0]);
  return main(win ? toneT(win) : 'pink', `f${s.game}`, `<h1 class="big pop" style="font-size:${umaLinha(title, 330, 60)}px">${title}</h1><p class="lead">${win ? (meuT() === win ? 'É o seu time. Comemore!' : 'Peçam revanche.') : 'Ninguém levou a melhor.'}</p>
    <div class="arena" data-key="arena">${['a', 'b'].map((t) => `<section class="${t === win ? 'win' : ''}" style="${corT(t)}"><b>${s.sides[t].n}</b><small>${unit(s.sides[t].n)}</small><ul>${doTime(t).map((p, i) => `<li style="--i:${i}">${orn(p)}<span>${you(p.id)}</span></li>`).join('')}</ul></section>`).join('')}</div>
    ${prendaCard()}${voz ? `<h2>A voz da mesa</h2><div class="quem">${orn(voz)}<p class="lead">${you(voz.id)} ${s.voz[1] === 1 ? 'fez o time acertar 1 carta' : `fez o time acertar ${s.voz[1]} cartas`}.</p></div>` : ''}
    ${cups.length ? `<h2>Vitórias nesta sala</h2><ul class="votes">${cups.map((p) => `<li><span>${esc(p.name)}</span><b>${p.wins}</b></li>`).join('')}</ul>` : ''}`,
  rewBtn() + (isHost() ? btn('again', `Jogar ${GAMES[s.kind].name} de novo`) + '<button class="link" data-a="lobby">Mudar os times ou o jogo</button>' : `<p class="waiting">Esperando ${esc(P(s.host).name)} escolher o próximo</p>`), 'final');
}

/* ---------- Agentes na Mesa ---------- */
const SIGNS = { a: '<circle cx="8" cy="8" r="5"/>', b: '<rect x="3" y="3" width="10" height="10"/>', x: '<circle cx="7" cy="10" r="5"/><path d="M10 6l4-5"/>', n: '' };
function grid16(live) {
  const s = S.st, sel = casaDe();
  return `<div class="mesa16 ${s.k && s.phase !== 'espiado' ? 'chefe' : ''}" data-key="m16" style="--ca:${tintaDe('a')[0]};--fa:${tintaDe('a')[1]};--cb:${tintaDe('b')[0]};--fb:${tintaDe('b')[1]}">${s.w.map((w, i) => {
    const k = s.o[i] || (s.k ? s.k[i] : ''), who = Object.keys(s.pt || {}).filter((p) => s.pt[p] === i), name = { a: `do ${nomeT('a')}`, b: `do ${nomeT('b')}`, n: 'de ninguém', x: 'a bomba' }[k];
    return `<button data-key="w${i}" data-a="casa" data-i="${i}" class="${k ? 'k' + k : ''} ${s.o[i] ? 'aberta' : ''} ${s.last?.i === i ? 'nova' : ''}" aria-pressed="${sel === i}" ${live && !s.o[i] ? '' : 'disabled'} aria-label="${esc(w)}${k ? ', ' + name : ''}">${k ? `<svg viewBox="0 0 16 16" aria-hidden="true">${SIGNS[k]}</svg>` : ''}<span class="${[...w].length > 8 ? 'p' : ''}">${esc(w)}</span>${who.length ? `<i>${who.slice(0, 3).map((p) => orn(P(p), '', true)).join('')}</i>` : ''}</button>`;
  }).join('')}</div>`;
}
const casaKey = () => rkey('g') + (S.st.last?.n || 0) + S.st.phase + S.st.vez;
const casaDe = () => S.casa?.k === casaKey() ? S.casa.i : null;
const lastWord = () => { const l = S.st.last; return !l ? '' : `<p class="note mid" data-key="lw${l.n}">${esc(S.st.w[l.i])} era ${l.k === 'x' ? 'a bomba' : l.k === 'n' ? 'de ninguém' : `do ${nomeT(l.k)}`}.</p>`; };
const leftBar = () => { const s = S.st; return `<div class="versus" data-key="vs">${['a', 'b'].map((t) => `<div class="${s.vez === t ? 'vez' : ''}" style="${corT(t)}"><span>${nomeT(t)}<small>${s.vez === t ? 'na vez' : 'espera'}</small></span><b data-key="n${s.left[t]}">${s.left[t]}</b></div>`).join('')}</div>`; };
function spyHint() {
  const s = S.st, boss = s.chief[s.vez] === s.me, chief = s.k && !boss, who = esc(P(s.chief[s.vez]).name), n = S.num?.k === casaKey() ? S.num.n : 1;
  const title = boss ? 'Dê a sua dica' : `${who} vai dar a dica`;
  return main(toneT(s.vez), rkey('g'), `<h1 class="big q" data-key="h${boss}">${title}</h1>${leftBar()}${grid16(false)}${s.last ? lastWord() : boss ? '' : `<p class="note mid" data-key="n0">${s.k ? 'Só os chefes veem as cores. Esconda a tela.' : `Chefes: ${['a', 'b'].map((t) => `${you(s.chief[t])} (${nomeT(t)})`).join(' e ')}.`}</p>`}
    ${boss ? `<form data-f="dica" class="form dicaf" id="df"><label for="dw">Uma palavra só, e quantas ela liga</label><input id="dw" maxlength="20" autocomplete="off" autocapitalize="sentences" enterkeyhint="done" placeholder="Verão"><div class="nums" role="group" aria-label="Quantas palavras">${[1, 2, 3, 4, 5, 6].filter((k) => k <= Math.max(1, s.left[s.vez])).map((k) => `<button type="button" data-a="num" data-v="${k}" aria-pressed="${n === k}">${k}</button>`).join('')}</div></form>` : ''}`,
  boss ? '<button class="btn" form="df">Dar a dica</button>' : (chief ? '<p class="waiting">Você é chefe: não dê pista com a cara.</p>' : '') + force('Passar a vez'), `agentes ${boss ? 'chefia' : ''}`);
}
function spyPoint() {
  const s = S.st, t = s.vez, chief = !!s.k, agent = !s.fora && !chief && meuT() === t, sel = casaDe(), mine = s.pt[s.me], team = inPlay().filter((p) => p.tm === t && p.id !== s.chief[t]), stops = team.filter((p) => s.pt[p.id] === -1).length;
  const foot = !agent ? `<p class="waiting">${chief && s.chief[t] === s.me ? 'Seu time está pensando. Cara de paisagem!' : `É a vez do ${nomeT(t)}.`}</p>`
    : mine !== undefined ? `<p class="waiting">${mine < 0 ? 'Você quer parar.' : `Você apontou ${esc(s.w[mine])}.`} ${wait(team.length - team.filter((p) => s.pt[p.id] === mine).length, 'Falta 1 pessoa concordar.', 'Faltam # pessoas concordarem.')}</p><button class="link" data-a="apontar" data-v="${mine}">Mudar de ideia</button>`
      : (sel === null ? btn('apontar', 'Toque em uma palavra', 'disabled data-key="ap"') : btn('apontar', `${team.length > 1 ? 'Aponto para' : 'Abrir'} ${esc(s.w[sel])}`, `data-key="ap" data-v="${sel}"`)) + `<button class="link" data-a="apontar" data-v="-1">Parar e passar a vez${stops ? ` (${stops} de ${team.length})` : ''}</button>`;
  return main(toneT(t), rkey('g'), `<h1 class="big dicona" data-key="cl${s.clues.length}" style="font-size:${umaLinha(s.clue.w + ', 3', 320, 50)}px">${esc(s.clue.w)}, ${s.clue.n}</h1>${leftBar()}${grid16(agent && mine === undefined)}
    ${s.last ? lastWord() : ''}<p class="note mid" data-key="lf">${s.clue.left === 1 ? 'Dá para abrir mais 1.' : `Dá para abrir até ${s.clue.left}.`}</p>`, foot + force('Seguir sem esperar'), 'agentes');
}
function spyEnd() {
  const s = S.st, l = s.last;
  return main(toneT(s.win), rkey('G'), `<h1 class="big pop" style="font-size:${umaLinha(nomeT(s.win) + ' venceu!', 320, 56)}px">${nomeT(s.win)} venceu!</h1><p class="lead">${s.why === 'bomba' ? `O ${nomeT(l.t)} abriu ${esc(s.w[l.i])}, que era a bomba.` : `Achou todas as palavras${l.t !== s.win ? ', e a última foi o outro time que abriu' : ''}.`}</p>
    ${grid16(false)}${prendaCard()}${versus()}<h2>As dicas</h2><ul class="votes">${s.clues.map((c) => `<li><span>${nomeT(c.t)}</span><b>${esc(c.w)}, ${c.n}</b></li>`).join('')}</ul>`, onward(), 'result agentes');
}

/* ---------- Palavra Proibida e Três Tempos ---------- */
const TEMPO3 = [['Primeiro tempo', 'Explique falando. Só não vale o nome.'], ['Segundo tempo', 'Uma palavra só por carta.'], ['Terceiro tempo', 'Só mímica, sem som.']];
const stageTag = () => S.st.stage === null ? '' : `<p class="tempo3" data-key="st${S.st.stage}"><b>${TEMPO3[S.st.stage][0]}</b> ${TEMPO3[S.st.stage][1]}</p>`;
function getReady() {
  const s = S.st, who = P(s.who), me = s.who === s.me, v = s.prev, mark = { sim: 'acertou', pulou: 'pulou', falta: 'proibida' };
  const old = v ? `<h2>${v.fim ? 'O monte acabou!' : 'Última vez'}</h2><p>${esc(P(v.who).name)}, do ${nomeT(v.t)}: ${v.pts === 1 || v.pts === -1 ? `${v.pts} ponto` : `${v.pts} pontos`}.</p>${v.log.length || v.left ? `<ul class="votes saiu">${v.log.map((l) => `<li><span>${esc(l.w)}</span><b class="${l.ok === 'sim' ? 'hit' : ''}">${mark[l.ok]}</b></li>`).join('')}${v.left && s.kind === 'proibida' ? `<li><span>${esc(v.left)}</span><b>ficou no ar</b></li>` : ''}</ul>` : ''}` : '';
  return main(toneT(s.vez), rkey('v') + s.turno, `${stageTag()}<div class="stage tight"><div class="unmask"><i style="--i:0">${orn(who)}</i></div><h1 class="big" style="font-size:${fit(me ? 'Sua vez!' : who.name, 330, 56)}px">${me ? 'Sua vez!' : esc(who.name)}</h1><p class="lead">${me ? `Você explica para o ${nomeT(s.vez)}. A carta aparece quando você começar.` : meuT() === s.vez && !s.fora ? 'Vai explicar para vocês. Preparem-se para adivinhar!' : s.kind === 'proibida' ? `Explica para o ${nomeT(s.vez)}. Fiquem de ouvido nas palavras proibidas.` : `Explica para o ${nomeT(s.vez)}.`}</p></div>${versus()}
    <p class="note mid">${s.kind === 'proibida' ? `Vez ${s.turno + 1} de ${s.turnos}.` : wait(s.resta, 'Falta 1 carta no monte.', 'Faltam # cartas no monte.')}</p>${old}`, me ? btn('valendo', 'Começar o tempo') : `<p class="waiting">Esperando ${esc(who.name)} começar</p>${force(`Começar por ${esc(who.name)}`)}`, 'talk');
}
const restaMs = () => { const s = S.st; s.fimAt ??= performance.now() + s.ms; return Math.max(0, s.fimAt - performance.now()); };
const cron = () => { const ms = restaMs(); return `<div class="cron ${ms < 10000 ? 'fim' : ''}" data-key="cron" role="timer"><b>${Math.ceil(ms / 1000)}</b><p><i style="transform:scaleX(${(ms / (S.st.tempo * 1000)).toFixed(3)})"></i></p></div>`; };
function talkOut() {
  const s = S.st, me = s.who === s.me, mate = !s.fora && !me && meuT() === s.vez, who = esc(P(s.who).name), c = s.card;
  const paperC = c && `<div class="carta ${c.no ? '' : 'so'}" data-key="ct${s.n}"><strong style="font-size:${roomy(c.w, 280, c.no ? 90 : 170, 50)}px">${esc(c.w)}</strong>${c.no ? `<ul>${c.no.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>` : ''}</div>`;
  const count = `<p class="lead mid" data-key="ok${s.ok}">${s.ok === 1 ? '1 acerto' : `${s.ok} acertos`}${s.resta !== null ? `, ${wait(s.resta, 'falta 1 carta', 'faltam # cartas')}` : ''}</p>`;
  const key = rkey('x') + s.turno;
  if (me) return main(toneT(s.vez), key, `${cron()}${stageTag()}${paperC}${s.foul?.n === s.n ? `<p class="note mid" data-key="fl${s.n}">${esc(P(s.foul.by).name)} ouviu palavra proibida: menos 1.</p>` : ''}${count}`, `<div class="duo3"><button class="btn alt" data-a="carta" data-v="pula" ${s.kind === 'proibida' && !s.skips ? 'disabled' : ''}>Pular${s.kind === 'proibida' ? ` (${s.skips})` : ''}</button><button class="btn" data-a="carta" data-v="sim">Acertou</button></div>`, 'gogo');
  if (c) return main(toneT(s.vez), key, `${cron()}<h1 class="big q">Vigie ${who}</h1>${paperC}${count}`, `<button class="btn" data-a="falta">Falou palavra proibida!</button>`, 'gogo');
  return main(toneT(s.vez), key, `${cron()}${stageTag()}<div class="stage tight"><div class="vivo">${orn(P(s.who))}</div><h1 class="big">${mate ? 'Adivinhe!' : `Vez do ${nomeT(s.vez)}`}</h1><p class="lead">${mate ? `Grite o que ${who} está ${s.stage === 2 ? 'imitando' : 'explicando'}.` : 'Silêncio! Não vale ajudar.'}</p></div>${count}`, '', 'gogo');
}
let lastTic = 0;
setInterval(() => { // o relógio anda sem redesenhar a tela
  const s = typeof S === 'undefined' ? null : S.st;
  if (!s || s.ms === undefined || document.hidden) return; // fala, prova e as falas do Tribunal
  const el = document.querySelector('main:not(.bye) .cron'); if (!el) return;
  const ms = restaMs(), sec = Math.ceil(ms / 1000);
  el.querySelector('b').textContent = sec; el.querySelector('i').style.transform = `scaleX(${(ms / (s.tempo * 1000)).toFixed(3)})`; el.classList.toggle('fim', ms < 10000);
  if (sec !== lastTic && sec <= 5 && s.who === s.me) buzz(sec ? 30 : 300);
  lastTic = sec;
}, 200);

/* ---------- Infiltrado ---------- */
function spySecret() {
  const s = S.st, t = meuT(), o = outroT(t);
  if (s.role === 'infiltrado') return ['Você é o', 'Infiltrado', s.phase === 'missao' && s.q?.certa != null ? `A certa é ${esc(s.q.op[s.q.certa])}. Leve o time ao erro.` : `Finja ser do ${nomeT(t)}, mas ajude o ${nomeT(o)}.`];
  return ['Você é mesmo do', nomeT(t), 'Alguém do seu time é infiltrado.'];
}
const MISSAO = { sintonia: ['Sintonia', 'Sem falar nada! Marquem todos a mesma opção.'], fato: ['Pergunta', 'Conversem em voz alta. Vale a mais votada do time.'], cofre: ['Cofre', ''] };
const papelBtn = () => peekBtn('Segure para rever quem você é');
function mission6() {
  const s = S.st, key = rkey('i') + s.m;
  if (s.fora) return outside(key);
  const q = s.q, t = meuT(), team = inPlay().filter((p) => p.tm === t), head = `<p class="lead tag6">Missão ${s.m + 1} de ${s.ms2}, ${MISSAO[q.k][0]}</p>`, title = q.k === 'cofre' ? `Juntem ${q.alvo} moedas` : q.q;
  const rule = q.k === 'cofre' ? `Vocês são ${q.n}. Combinem em voz alta e ponham de 0 a 10 cada um. O jogo só mostra a soma.` : MISSAO[q.k][1];
  if (s.my !== null) return main(toneT(t), key + 'ok', `${head}<h1 class="big q">${esc(title)}</h1><p class="lead">${q.k === 'cofre' ? `Você pôs ${s.my}.` : `Você marcou ${esc(q.op[s.my])}.`} ${missing()}</p>${crowd(inPlay())}`, papelBtn() + force('Seguir sem esperar'));
  const k = Math.max(0, team.findIndex((p) => p.id === s.me)), order = q.k === 'cofre' ? [] : q.op.map((_, i) => q.k === 'sintonia' ? (i + k) % q.op.length : i); // cada um vê a lista em outra ordem: não vale combinar "a primeira"
  return main(toneT(t), key, `${head}<h1 class="big q">${esc(title)}</h1><p class="lead">${rule}</p>${q.k === 'cofre'
    ? `<div class="quantos onze" role="group" aria-label="Quantas moedas">${Array.from({ length: 11 }, (_, i) => `<button data-a="missao" data-v="${i}">${i}</button>`).join('')}</div>`
    : `<div class="opcoes">${order.map((i) => `<button data-a="missao" data-v="${i}">${esc(q.op[i])}</button>`).join('')}</div>`}`, papelBtn() + force('Seguir sem esperar'));
}
function missionEnd() {
  const s = S.st, last = s.m >= s.ms2 - 1;
  return main('yellow', rkey('j') + s.m, `<p class="lead tag6">Missão ${s.m + 1} de ${s.ms2}, ${MISSAO[s.qs.a.k][0]}</p><h1 class="big q">Como foi</h1>${versus(s.pts)}
    ${['a', 'b'].map((t) => { const q = s.qs[t], r = s.res[t]; return `<section class="balanco" style="${corT(t)}"><h2>${nomeT(t)}: ${r.pts === 2 ? 'missão cumprida' : r.pts ? 'quase' : 'falhou'}<em>+${r.pts}</em></h2><p>${q.k === 'cofre' ? `Precisava de ${q.alvo} moedas. O cofre tem ${r.sum}.` : esc(q.q)}</p>
      ${q.k === 'cofre' ? '' : `<ul>${q.op.map((o, i) => `<li class="${q.k === 'fato' && i === q.certa ? 'certa' : ''}"><span>${esc(o)}${q.k === 'fato' && i === q.certa ? ', a certa' : ''}</span><b>${r.n[i]}</b></li>`).join('')}</ul>`}</section>`; }).join('')}
    <p class="note mid">Alguém destoou? Desconfiem em voz alta.</p>`, isHost() ? btn('next', last ? 'Hora de acusar' : 'Próxima missão') : `<p class="waiting">Esperando ${esc(P(s.host).name)} seguir</p>`, 'result');
}
function accuse6() {
  const s = S.st, key = rkey('k'), t = meuT(), team = inPlay().filter((p) => p.tm === t && p.id !== s.me);
  if (s.fora) return outside(key);
  if (s.myVote) return main(toneT(t), key + 'ok', `<h1 class="big q">Você acusou ${esc(P(s.myVote).name)}</h1><p class="lead">${missing('Falta 1 voto.', 'Faltam # votos.')}</p>${crowd(inPlay())}`, force('Revelar sem esperar'));
  return main(toneT(t), key, `<h1 class="big q">Quem é o infiltrado do ${nomeT(t)}?</h1><p class="lead">Discutam e votem. ${s.role === 'infiltrado' ? 'Jogue a culpa em outra pessoa.' : 'Se o time acertar, ganha 3 pontos.'}</p>${ballot(team)}`, btn('acusa', S.pick ? `Acusar ${esc(P(S.pick).name)}` : 'Escolha alguém', S.pick ? '' : 'disabled') + force('Revelar sem esperar'));
}
function exposed() {
  const s = S.st, key = rkey('l'), title = s.win ? `${nomeT(s.win)} venceu!` : 'Empate!';
  if (S.suspense) return main('night', key + 's', suspense(inPlay().map((p) => p.id), 'Os infiltrados eram…'));
  return main('green', key, `<h1 class="big">Os infiltrados</h1><div class="arena espias">${['a', 'b'].map((t) => `<section style="${corT(t)}"><div>${orn(P(s.spy[t]))}</div><strong>${you(s.spy[t])}</strong><p>Fingia ser do ${nomeT(t)}. ${s.caught[t] ? 'Foi pego!' : 'Escapou.'}</p></section>`).join('')}</div>
    <h2>${title}</h2>${versus(s.pts)}<p class="note">Nas missões: ${nomeT('a')} ${s.mpts.a}, ${nomeT('b')} ${s.mpts.b}. ${['a', 'b'].map((t) => `Mais 3 para o ${nomeT(s.caught[t] ? t : outroT(t))}, porque ${esc(P(s.spy[t]).name)} ${s.caught[t] ? 'foi pego' : 'escapou'}.`).join(' ')}</p>
    ${prendaCard()}<h2>Os votos</h2><ul class="votes">${Object.keys(s.votes).map((i) => `<li data-key="o${i}"><span>${esc(P(i).name)}</span><b class="${s.votes[i] === s.spy[P(i).tm] ? 'hit' : ''}">${esc(P(s.votes[i]).name)}</b></li>`).join('')}</ul><h2>Placar</h2>${scores()}`, onward(), 'result');
}

/* ---------- Mata-mata ---------- */
const CARTAZ = ['#ff5a4d', '#ffc83d', '#8fd0f0', '#ff9dba', '#4fbf86', '#fff'];
const cartaz = (i) => { const x = S.st.it[i]; return x.skin ? `<i class="cartaz">${face(x.skin)}</i>` : `<i class="cartaz letra" style="background:${CARTAZ[i % 6]}">${esc([...x.n.replace(/^(O|A|Os|As|Um|Uma) /, '')][0])}</i>`; };
const faseDe = (m) => m < 4 ? `Quartas de final, duelo ${m + 1} de 4` : m < 6 ? `Semifinal ${m - 3} de 2` : 'A grande final';
function tree() { // a chave: quem passou fica, quem caiu risca
  const s = S.st, w = s.ws, row = (l) => l.map((i) => `<li>${i === undefined ? 'a definir' : esc(s.it[i].n)}</li>`).join('');
  return `<h2>A chave</h2><div class="galhos"><div><h3>Quartas</h3><ul>${s.it.map((x, i) => `<li class="${w.length > (i >> 1) ? (w[i >> 1] === i ? 'ok' : 'fora') : ''}">${esc(x.n)}</li>`).join('')}</ul></div><div><h3>Semifinais</h3><ul>${row([w[0], w[1], w[2], w[3]])}</ul></div><div><h3>Final</h3><ul>${row([w[4], w[5]])}</ul></div></div>`;
}
function bet8() {
  const s = S.st, key = rkey('b');
  if (s.fora) return outside(key);
  if (s.myBet !== null) return main('pink', key + 'ok', `<h1 class="big q">Sua aposta: ${esc(s.it[s.myBet].n)}</h1><p class="lead">${missing()} Guarde segredo e faça campanha.</p>${crowd(inPlay())}`, force('Começar sem esperar'));
  const sel = S.aposta?.k === key ? S.aposta.i : null;
  return main('pink', key, `<h1 class="big q">Quem a mesa vai coroar?</h1><p class="lead">${esc(s.tema)}. Aposte em quem vence no voto da mesa, não só no seu favorito.</p>
    <div class="chave8">${s.it.map((x, i) => `<button data-a="escolhe8" data-i="${i}" aria-pressed="${sel === i}">${cartaz(i)}<span><b>${esc(x.n)}</b>${x.sub ? `<small>${esc(x.sub)}</small>` : ''}</span></button>${i % 2 ? '' : '<em>contra</em>'}`).join('')}</div>`, btn('aposta', sel === null ? 'Escolha um' : `Aposto em ${esc(s.it[sel].n)}`, sel === null ? 'disabled' : '') + force('Começar sem esperar'));
}
function duel8() {
  const s = S.st, key = rkey('d') + s.m;
  if (s.fora) return outside(key);
  if (s.my !== null) return main(s.m === 6 ? 'red' : 'sky', key + 'ok', `<p class="lead tag6">${faseDe(s.m)}</p><h1 class="big q">Você votou em ${esc(s.it[s.d[s.my]].n)}</h1><p class="lead">${missing('Falta 1 voto.', 'Faltam # votos.')}</p>${crowd(inPlay())}`, force('Revelar sem esperar'));
  return main(s.m === 6 ? 'red' : 'sky', key, `<p class="lead tag6">${faseDe(s.m)}</p><h1 class="big q">Quem passa?</h1><div class="duelo filme">${s.d.map((i, k) => `<button data-a="duelo" data-v="${k}" style="--i:${k}">${cartaz(i)}<b style="font-size:${palavraCabe(s.it[i].n, 116, 24)}px">${esc(s.it[i].n)}</b>${s.it[i].sub ? `<small>${esc(s.it[i].sub)}</small>` : ''}</button>`).join('<em>ou</em>')}</div>${s.myBet !== null ? `<p class="note mid">Sua aposta: ${esc(s.it[s.myBet].n)}</p>` : ''}`, force('Revelar sem esperar'));
}
const pros = (l, k) => Object.keys(l.votes).filter((i) => l.votes[i] === k);
function duelEnd() {
  const s = S.st, l = s.last, win = s.it[l.d[l.w]], lose = s.it[l.d[1 - l.w]], dead = s.myBet !== null && s.myBet === l.d[1 - l.w];
  return main('green', rkey('e') + s.m, `<p class="lead tag6">${faseDe(s.m)}</p><div class="stage tight">${RAYS}<div class="unmask">${cartaz(l.d[l.w])}</div><h1 class="big pop" style="font-size:${roomy(win.n, 330, 120, 50)}px">${esc(win.n)}</h1><p class="lead">${l.tie ? `Empate em ${l.n[0]} a ${l.n[1]}! Passou no sorteio.` : `Tirou ${esc(lose.n)} por ${Math.max(...l.n)} a ${Math.min(...l.n)}.`}${dead ? ' Era a sua aposta!' : ''}</p></div>
    <div class="split">${l.d.map((i, k) => `<section><h2>${esc(s.it[i].n)}: ${l.n[k]}</h2><ul class="crowd">${pros(l, k).map((p, j) => `<li style="--i:${j}"><button data-a="toss" data-id="${p}">${orn(P(p))}<span>${you(p)}</span></button></li>`).join('')}</ul></section>`).join('')}</div>${tree()}`, isHost() ? btn('next', s.m === 5 ? 'Ir para a final' : 'Próximo duelo') : `<p class="waiting">Esperando ${esc(P(s.host).name)} seguir</p>`, 'result');
}
function champion() {
  const s = S.st, key = rkey('h'), l = s.last, c = s.ws[6], win = s.it[c], hit = Object.keys(s.bets).filter((i) => s.bets[i] === c);
  if (S.suspense) return main('red', key + 's', `<div class="stage"><div class="parade dupla">${[0, 1, 0, 1].map((d, i) => `<i style="--i:${i}">${cartaz(l.d[d])}</i>`).join('')}</div><h1 class="big">E o campeão da mesa é…</h1></div>`);
  return main('yellow', key, `<div class="stage tight">${RAYS}<div class="unmask">${cartaz(c)}</div><h1 class="big pop" style="font-size:${roomy(win.n, 330, 130, 56)}px">${esc(win.n)}</h1><p class="lead">${l.tie ? 'Empate na final, decidido no sorteio.' : `Venceu ${esc(s.it[l.d[1 - l.w]].n)} por ${Math.max(...l.n)} a ${Math.min(...l.n)}.`} ${hit.length ? `${hit.map(you).join(', ')} ${hit.length > 1 ? 'apostaram' : 'apostou'} certo.` : 'Ninguém apostou nele.'}</p></div>
    ${prendaCard()}<h2>As apostas</h2><ul class="votes">${Object.keys(s.bets).sort((a, b) => s.delta[b] - s.delta[a]).map((i) => `<li data-key="o${i}"><span>${esc(P(i).name)}</span><b class="${s.bets[i] === c ? 'hit' : ''}">${esc(s.it[s.bets[i]].n)}</b></li>`).join('')}</ul>${tree()}<h2>Placar</h2>${scores()}`, onward(), 'result');
}
Object.assign(NEW_SCREENS, { dica: spyHint, aponta: spyPoint, espiado: spyEnd, vai: getReady, fala: talkOut, missao: mission6, mfim: missionEnd, acusa: accuse6, exposto: exposed, aposta: bet8, duelo: duel8, dfim: duelEnd, campeao: champion });

/* ---------- toques ---------- */
Object.assign(NEW_ACTS, {
  lado(d) { buzz(10); tell({ t: 'lado', id: d.id }); },
  cor(d) { buzz(10); tell({ t: 'cor', tm: d.tm, c: d.c }); },
  sortear() { buzz(20); tell({ t: 'sortear' }); },
  opta(d) { S.st.cfg = { ...S.st.cfg, [d.k]: d.k === 'tempo' ? Number(d.v) : d.v }; tell({ t: 'cfg', cfg: S.st.cfg }); },
  casa(d) { buzz(10); const i = Number(d.i); S.casa = { k: casaKey(), i: casaDe() === i ? null : i }; },
  num(d) { buzz(10); S.num = { k: casaKey(), n: Number(d.v) }; },
  apontar(d) { buzz(12); if (d.v !== undefined) tell({ t: 'aponta', i: Number(d.v), at: S.st.last?.n || 0 }); },
  valendo() { buzz(30); tell({ t: 'valendo' }); },
  carta(d) { buzz(d.v === 'sim' ? 40 : 12); tell({ t: 'carta', v: d.v, at: S.st.n }); },
  falta() { buzz([60, 40, 60]); tell({ t: 'falta', at: S.st.n }); },
  missao(d) { buzz(12); tell({ t: 'missao', v: Number(d.v), m: S.st.m }); },
  acusa() { if (S.pick) tell({ t: 'acusa', target: S.pick }); },
  escolhe8(d) { buzz(10); S.aposta = { k: rkey('b'), i: Number(d.i) }; },
  aposta() { if (S.aposta) tell({ t: 'aposta', v: S.aposta.i }); },
  duelo(d) { buzz(12); tell({ t: 'duelo', v: Number(d.v), m: S.st.m }); },
});
NEW_FORMS.dica = (f) => {
  const el = $('#dw', f), w = el.value.trim();
  if (!w) return need(el, 'Escreva a dica.');
  if (/\s/.test(w)) return need(el, 'A dica é uma palavra só.');
  el.blur(); tell({ t: 'dica', w, n: S.num?.k === casaKey() ? S.num.n : 1 });
};

/* ---------- tutorial ---------- */
const tFour = (cells) => cells.map(([t, c, f], i) => tBox(8 + (i % 2) * 154, 4 + (i >> 1) * 56, 146, 48, c, 10) + tText(t, 81 + (i % 2) * 154, 38 + (i >> 1) * 56, 26, f || INK)).join('');
Object.assign(NEW_TUT, {
  agentes: (c) => { const [A, , ] = tintaDe('a'), fa = tintaDe('a')[1], [B] = tintaDe('b'), fb = tintaDe('b')[1]; return [
    ['sky', 'São dois times, e cada um tem um chefe.', `${tBox(4, 60, 150, 180, A, 20)}${tBox(166, 60, 150, 180, B, 20)}${[0, 1].map((i) => tFly(200 + i * 200, -60, 0, tDoll(c[i], 10 + i * 70, 120, 70))).join('')}${[2, 3].map((i) => tFly(200 + i * 200, 60, 0, tDoll(c[i], 172 + (i - 2) * 70, 120, 70))).join('')}${tPop(1300, tCard(56, 68, 96, 'Chefe', '#fff'))}${tPop(1500, tCard(264, 68, 96, 'Chefe', '#fff'))}`],
    ['yellow', 'Só o chefe vê de quem é cada palavra.', `${tPop(400, tFour([['Praia', A, fa], ['Vela', B, fb], ['Sol', A, fa], ['Bomba', '#0c2e25', '#fff']]))}${tDoll(c[0], 100, 156, 124)}`],
    ['pink', 'Ele dá uma dica só, e o time aponta.', `${tFour([['Praia', A, fa], ['Vela', '#fff'], ['Sol', A, fa], ['Rei', '#fff']])}${tPop(300, tSay(112, 122, 200, 'Verão, 2', 70))}${tDoll(c[0], 8, 190, 100)}${tG('thop', 1300, tDoll(c[1], 206, 190, 100))}${tPop(1700, tArrow(134, 98, -30))}`],
    ['red', 'Abriu a bomba? O time perde na hora.', `${tPop(300, tBox(70, 20, 180, 80, '#0c2e25', 16) + tText('Bomba', 160, 74, 40, '#fff'))}${c.map((p, i) => tG('thop', 1100 + i * 150, tDoll(p, TX[i] - 36, 180, 72))).join('')}`],
  ]; },
  proibida: (c) => [
    ['yellow', 'Explique a palavra sem dizer as proibidas.', `${tPop(200, `${tBox(80, 2, 160, 176, '#fff', 14)}${tBox(80, 2, 160, 50, '#ffc83d', 14)}${tText('Praia', 160, 38, 32)}${['areia', 'mar', 'sol', 'verão'].map((w, i) => tText(w, 160, 80 + i * 28, 26, '#d3222a')).join('')}`)}${tDoll(c[0], 104, 184, 106)}`],
    ['sky', 'O seu time grita a resposta.', `${tDoll(c[0], 10, 150, 120)}${tPop(300, tSay(120, 84, 230, 'Vou no feriado', 66))}${tPop(1300, tSay(220, 10, 150, 'Praia!', 250))}${tDoll(c[1], 196, 170, 110)}${tPop(1900, tPts(290, 160, '+1'))}`],
    ['red', 'O outro time vigia. Falou, perde ponto.', `${tDoll(c[0], 10, 150, 120)}${tPop(300, tSay(110, 84, 200, 'Tem areia…', 66))}${tDoll(c[2], 196, 170, 110)}${tPop(1300, tSay(236, 10, 156, 'Proibida!', 250))}${tPop(1900, tPts(110, 176, '−1'))}`],
  ],
  tempos: (c) => [
    ['yellow', 'Primeiro tempo: explique falando.', `${tCard(160, 4, 150, 'Batman')}${tDoll(c[0], 100, 170, 120)}${tPop(500, tSay(160, 90, 296, 'Herói com capa preta', 160))}`],
    ['pink', 'Segundo tempo: as mesmas cartas, uma palavra só.', `${tCard(160, 4, 150, 'Batman')}${tDoll(c[0], 100, 170, 120)}${tPop(500, tSay(160, 90, 170, 'Morcego', 160))}`],
    ['sky', 'Terceiro tempo: só mímica.', `${tCard(160, 4, 150, 'Batman')}${tG('thop', 500, tG('thop', 1500, tDoll({ skin: 'morcego' }, 90, 90, 140)))}`],
    ['green', 'Cada carta certa é um ponto do time.', `${tRow(c)}${TX.map((x, i) => tPop(500 + i * 200, tPts(x, 180, '+1'))).join('')}${tPop(100, tCard(160, 60, 250, 'Acertaram!', '#ffc83d'))}`],
  ],
  infiltrado: (c) => { const A = tintaDe('a')[0], B = tintaDe('b')[0]; return [
    ['sky', 'Cada time tem um infiltrado do outro lado.', `${tBox(4, 60, 150, 180, A, 20)}${tBox(166, 60, 150, 180, B, 20)}${[0, 1].map((i) => tDoll(c[i], 10 + i * 70, 120, 70)).join('')}${[2, 3].map((i) => tDoll(c[i], 172 + (i - 2) * 70, 120, 70)).join('')}${tPop(900, tCard(116, 200, 44, '?', '#ffc83d'))}${tPop(1200, tCard(206, 200, 44, '?', '#ffc83d'))}`],
    ['yellow', 'O time faz missões juntos.', `${tPop(200, tBox(20, 4, 280, 96, '#fff', 16) + tText('Juntem 20', 160, 46, 30) + tText('moedas no cofre', 160, 84, 28))}${tRow(c)}${TX.map((x, i) => tFly(900 + i * 200, 0, 40, tPts(x, 184, ['5', '5', '1', '5'][i]))).join('')}`],
    ['pink', 'Deu 16? Alguém sabotou, e não aparece quem.', `${tPop(200, tCard(160, 10, 250, '16 de 20', '#ff9dba'))}${tPop(900, tSay(100, 110, 170, 'Fui eu não', 60))}${tPop(1500, tSay(234, 164, 120, 'Hum…', 270))}${tRow(c)}`],
    ['green', 'No fim, votem em quem é o traidor.', `${tG('tgrow', 600, tDoll(c[2], 100, 10, 120))}${[0, 1, 3].map((k, i) => tDoll(c[k], [12, 124, 236][i], 218, 72)).join('')}${[0, 1, 2].map((i) => tFly(500 + i * 250, 0, 50, tVote([48, 160, 272][i], 180))).join('')}`],
  ]; },
  chave: (c) => [
    ['pink', 'Saem oito nomes. Aposte no campeão da mesa.', `${tPop(200, tFour([['Titanic', '#ffc83d'], ['Avatar', '#fff'], ['Shrek', '#fff'], ['Matrix', '#fff']]))}${tRow(c)}${TX.map((x, i) => tPop(1200 + i * 160, tCard(x, 168, 44, '?'))).join('')}`],
    ['sky', 'Duelo por duelo, todos votam no preferido.', `${tFly(200, -170, 0, tBox(4, 8, 146, 150, '#ffc83d', 22) + tText('Titanic', 77, 94, 32))}${tFly(500, 170, 0, tBox(170, 8, 146, 150, '#ff9dba', 22) + tText('Shrek', 243, 94, 32))}${tPop(1000, `<circle cx="160" cy="84" r="24" fill="#fff" stroke="#0c2e25" stroke-width="4"/>${tText('ou', 160, 93)}`)}${tRow(c, 218)}${TX.map((x, i) => tFly(1300 + i * 200, 0, 40, tVote(x, 176))).join('')}`],
    ['green', 'Quem apostou no campeão ganha 3 pontos.', `${tG('tgrow', 500, tBox(60, 20, 200, 90, '#ffc83d', 20) + tText('Shrek', 160, 80, 46))}${tRow(c)}${tPop(1300, tPts(TX[1], 190, '+3'))}`],
  ],
});
