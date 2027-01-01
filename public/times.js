'use strict';
/* Jogos de times (Agentes na Mesa, Palavra Proibida, Três Tempos, Infiltrado) e o Mata-mata do Cinema: as telas.
   Carrega depois de novos.js e antes do app.js, e entra nas mesmas listas de lá. As regras ficam em times.js, no servidor. */
const TINTAS = { vermelho: ['#d3222a', '#fff', 'Vermelho'], azul: ['#2d62c4', '#fff', 'Azul'], verde: ['#1f7a45', '#fff', 'Verde'], amarelo: ['#ffc83d', '#0c2e25', 'Amarelo'], rosa: ['#ff9dba', '#0c2e25', 'Rosa'], laranja: ['#ff8a3d', '#0c2e25', 'Laranja'] };
const T_MIN = { agentes: 4, proibida: 4, tempos: 4, infiltrado: 4, cidade: 4 }, T_KINDS = ['agentes', 'proibida', 'tempos', 'infiltrado', 'chave'], T_NOPACK = ['agentes', 'infiltrado', 'chave'];
const artT = (body) => `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#0c2e25" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
Object.assign(NEW_GAMES, {
  agentes: { name: 'Agentes na Mesa', line: 'Dois times, 16 palavras e uma bomba.', art: artT('<rect x="5" y="5" width="25" height="25" rx="5" fill="#ff5a4d"/><rect x="34" y="5" width="25" height="25" rx="5" fill="#fff"/><rect x="5" y="34" width="25" height="25" rx="5" fill="#8fd0f0"/><path d="M50 35l4-5" fill="none"/><circle cx="46" cy="47" r="12" fill="#0c2e25"/>'),
    how: ['São dois times, e cada um tem um chefe. Aparecem 16 palavras: 6 de um time, 5 do outro, 4 de ninguém e uma bomba.', 'Só os chefes veem de quem é cada palavra. O chefe tem um relógio para dar uma dica de uma palavra só e um número: “Verão, 3”. Se demorar, a mesa pode buzinar!', 'O time conversa e aponta uma palavra. Com a maioria do time concordando, ela abre. Acertou, continua. Abriu palavra dos outros ou de ninguém, passa a vez.', 'Quem abrir a bomba perde na hora.'], pts: 'Vence o quadro quem achar primeiro todas as suas palavras. A chefia troca a cada quadro.' },
  proibida: { name: 'Palavra Proibida', line: 'Faça o time adivinhar sem dizer o óbvio.', art: artT('<rect x="12" y="5" width="40" height="54" rx="6" fill="#fff"/><path d="M12 11a6 6 0 0 1 6-6h28a6 6 0 0 1 6 6v10H12z" fill="#ffc83d"/><path d="M21 31h22M21 40h22M21 49h22" fill="none" stroke="#d3222a" stroke-width="4"/>'),
    how: ['Uma pessoa do time recebe uma palavra e tem que explicar em voz alta para o próprio time adivinhar.', 'Só que quatro palavras são proibidas. Para explicar Praia, não vale dizer areia, mar, sol nem verão. Também não vale dizer a própria palavra nem fazer mímica.', 'O outro time vê a carta e vigia. Ouviu palavra proibida, toca no botão: o time perde 1 ponto.', 'Acabou o tempo, é a vez do outro time.'], pts: 'Cada palavra adivinhada vale 1 ponto para o time. Dá para pular até 3 por vez.' },
  tempos: { name: 'Três Tempos', line: 'Fale, resuma e faça mímica, com as mesmas cartas.', art: artT('<circle cx="32" cy="36" r="23" fill="#fff"/><path d="M32 36V13a23 23 0 0 1 20 34.500z" fill="#ff5a4d"/><path d="M32 36l20 11.500a23 23 0 0 1-40 0z" fill="#ffc83d"/><path d="M27 5h10M32 5v8" fill="none"/>'),
    how: ['Cada um escreve algumas cartas, e elas formam o monte. Nos ajustes, dá para usar só cartas prontas. As mesmas cartas voltam nos três tempos.', 'Primeiro tempo: explique falando o que quiser, menos o nome.', 'Segundo tempo: agora só vale uma palavra por carta.', 'Terceiro tempo: só mímica, sem som. Como todo mundo já viu as cartas, dá certo e fica muito engraçado.', 'Os times se revezam até o monte acabar. Não dá para pular carta. Se quem explica falar o nome, usar duas palavras ou fizer som na mímica, dois do outro time votam e a vez acaba. O voto do anfitrião basta.'], pts: 'Cada carta adivinhada vale 1 ponto para o time.' },
  infiltrado: { name: 'Infiltrado', line: 'Alguém na mesa está sabotando. Descubram quem é.', art: artT('<circle cx="21" cy="24" r="12" fill="#8fd0f0"/><path d="M3 58c0-13 8-19 18-19s18 6 18 19z" fill="#8fd0f0"/><circle cx="45" cy="28" r="11" fill="#ff5a4d"/><path d="M28 59c0-12 7-17 17-17s16 5 16 17z" fill="#ff5a4d"/><path d="M34 26h22v5q-5 4-10-1h-2q-5 5-10 1z" fill="#0c2e25"/>'),
    how: ['Um jogador da mesa é escolhido em segredo como o Infiltrado (ou dois, com 8+ pessoas). Também dá para jogar em Dois Times nos ajustes.', 'São três missões. Sintonia: marquem a mesma resposta, sem falar. Debate: combinem em voz alta. Termômetro: deem notas parecidas, sem falar.', 'O infiltrado tenta sabotar as missões sem levantar suspeita.', 'O resultado mostra quem marcou o quê. Depois das 3 missões, a mesa conversa e vota em quem é o infiltrado.'], pts: 'Se a mesa pegar o infiltrado, os leais vencem (2 pontos, mais 1 se bateram a meta e mais 1 para quem votou nele). Quem apontou certo e não foi ouvido leva 2. Se ele escapar, o infiltrado leva 3 pts (+2 se sabotou a meta).' },
  chave: { name: 'Mata-mata', line: 'Uma chave eliminatória com o gosto da mesa.', art: artT('<rect x="3" y="4" width="58" height="56" rx="8" fill="#fff"/><path d="M10 14h9v14h-9M10 38h9v14h-9M19 21h10v24H19M29 33h9" fill="none" stroke-width="4"/><path d="M40 22h15v8a7 7 0 0 1-15 0zM47 38v7M42 46h11" fill="#ffc83d"/>'),
    how: ['Escolha uma categoria pronta (Filmes Clássicos, Comédia, Terror, Séries, Comidas, Perrengues…) ou deixe a mesa escrever os próprios competidores!', 'No início, todos podem marcar o que NÃO conhecem para o jogo trocar antes das apostas.', 'Antes dos duelos, cada um aposta em segredo no campeão. Na copa de 8, quem perder a aposta nas quartas escolhe outro.', 'A cada duelo, todos votam no preferido. Empatou? Desempate no grito (15s) ou Voto de Minerva!'], pts: 'Aposta campeã: 4 pontos na copa de 8 (final 2, semi 1) e 3 na rápida (final 1). Repescagem campeã: 2 pts (final: 1). Apostou sozinho, ou quase, no campeão: mais 1.' },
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
  const s = S.st, boss = isHost(), need = s.kind === 'infiltrado' ? 3 : 2;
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
  if (s.kind === 'agentes') return `<h2>Tempo do chefe</h2>${chips('dicaTempo', [[45, '45 s'], [60, '1 min'], [90, '1 min e meio'], [0, 'Livre']])}<ul class="cfg">${stepper('voltas', 'Quadros na partida', 1, 5)}</ul><p class="note">São 16 palavras por quadro. Quando o chefe demora, a mesa pode buzinar! A maioria do time já abre a palavra.</p>`;
  if (s.kind === 'proibida') { const big = Math.max(doTime('a').length, doTime('b').length, 2) * 2 * c.vez; return `${clock}<ul class="cfg">${stepper('vez', 'Vezes que cada um explica', 1, 3)}</ul><p class="note">São ${big} vezes ao todo, uns ${Math.max(1, Math.round(big * (c.tempo + 20) / 60))} minutos. ${c.packs.includes('criancas') ? '' : 'Carta adulta só entra com o tema Adulto marcado.'}</p>`; }
  if (s.kind === 'tempos') return `${clock}<ul class="cfg"><li><span>A mesa escreve as cartas</span>${boss ? `<button class="sw" role="switch" data-a="flip" data-k="temposOwn" aria-checked="${c.temposOwn !== false}" aria-label="A mesa escreve as cartas"><i></i></button>` : `<b>${c.temposOwn !== false ? 'Sim' : 'Não'}</b>`}</li>${c.temposOwn !== false ? stepper('words', 'Cartas que cada um escreve', 1, 10) : ''}</ul><p class="note">${c.temposOwn !== false ? 'Se der menos de 15 cartas, os temas marcados completam.' : `São ${Math.max(15, Math.min(30, n * 3))} personagens, tirados dos temas marcados.`} As mesmas cartas voltam nos três tempos.</p>`;
  if (s.kind === 'infiltrado') return `<ul class="cfg"><li><span>Jogar em dois times (6+ pessoas)</span>${boss ? `<button class="sw" role="switch" data-a="flip" data-k="times2" aria-checked="${!!c.times2}" aria-label="Jogar em dois times"><i></i></button>` : `<b>${c.times2 ? 'Sim' : 'Não'}</b>`}</li>${stepper('voltas', 'Rodadas', 1, 5)}</ul><p class="note">${c.times2 ? 'Dois times de 3+ pessoas, cada um com um infiltrado.' : 'Mesa toda junta (4+ pessoas) contra 1 infiltrado (ou 2, com 8+ pessoas). Três missões, um minuto de conversa e a votação.'}</p>`;
  const pickOwn = (v, t, sub) => `<button data-a="chaveOwn" data-v="${v ? 1 : ''}" aria-pressed="${!!c.chaveOwn === v}" ${boss ? '' : 'disabled'}><b>${t}</b>${sub}</button>`;
  return `<h2>De onde vêm os competidores?</h2><div class="source" role="group" aria-label="Origem dos competidores">${pickOwn(false, 'Prontos', 'Sorteados da categoria escolhida')}${pickOwn(true, 'A mesa escreve', 'Filmes, comidas, pessoas ou o que quiserem')}</div>
    ${c.chaveOwn ? `<ul class="cfg">${stepper('words', 'Itens que cada um escreve', 1, 6)}</ul>` : `<h2>Mata-mata de quê?</h2>${chips('chave', [...(s.chaves || []), ['surpresa', 'Surpresa']])}`}
    <h2>Tamanho da copa</h2>${chips('tamanho', [[4, 'Rápida (4)'], [8, 'Completa (8)']])}<ul class="cfg">${stepper('voltas', 'Chaves na partida', 1, 5)}</ul><p class="note">${c.chaveOwn ? 'Cada pessoa escreve seus competidores em segredo. Se faltar para fechar a chave, o jogo completa.' : c.tamanho === 4 ? 'Copa rápida: 4 nomes e 3 duelos.' : 'Copa Completa: 8 nomes, 7 duelos e repescagem na semifinal.'} Antes de apostar, todos podem trocar itens que não conhecem.</p>`;
}
function finalT() { // o pódio dos jogos em que o time inteiro vence
  const s = S.st, { a, b } = s.sides, win = a.n === b.n ? null : a.n > b.n ? 'a' : 'b', title = win ? `${nomeT(win)} venceu!` : 'Empate!', unit = (n) => s.kind === 'codigo' ? (n === 1 ? 'vitória' : 'vitórias') : s.kind === 'agentes' ? (n === 1 ? 'quadro' : 'quadros') : n === 1 ? 'ponto' : 'pontos';
  const cups = s.players.filter((p) => p.wins).sort((x, y) => y.wins - x.wins), voz = s.voz && P(s.voz[0]);
  // a arena pode empurrar a votação para fora da tela: um atalho avisa que ela existe (quem decide se aparece é avisaVoto, medindo)
  const atalhoVoto = s.prox ? '<button class="btn alt irvoto" data-key="irvoto" data-a="irVoto" hidden>Vote no próximo jogo</button>' : '';
  return main(win ? toneT(win) : 'pink', `f${s.game}`, `<h1 class="big pop" style="font-size:${umaLinha(title, 330, 60)}px">${title}</h1><p class="lead">${win ? (meuT() === win ? 'É o seu time. Comemore!' : 'Peçam revanche.') : 'Ninguém levou a melhor.'}</p>
    ${atalhoVoto}
    <div class="arena" data-key="arena">${['a', 'b'].map((t) => `<section class="${t === win ? 'win' : ''}" style="${corT(t)}"><b>${s.sides[t].n}</b><small>${unit(s.sides[t].n)}</small><ul>${doTime(t).map((p, i) => `<li style="--i:${i}">${orn(p)}<span>${you(p.id)}</span></li>`).join('')}</ul></section>`).join('')}</div>
    ${votacao()}
    ${atalhos('Mudar os times ou o jogo')}
    ${prendaCard()}${voz ? `<h2>A voz da mesa</h2><div class="quem">${orn(voz)}<p class="lead">${you(voz.id)} ${s.voz[1] === 1 ? 'fez o time acertar 1 carta' : `fez o time acertar ${s.voz[1]} cartas`}.</p></div>` : ''}
    ${cups.length ? `<h2>Vitórias nesta sala</h2><ul class="votes">${cups.map((p) => `<li><span>${esc(p.name)}</span><b>${p.wins}</b></li>`).join('')}</ul>` : ''}`,
  denovo(), 'final');
}

/* ---------- Agentes na Mesa ---------- */
const SIGNS = { a: '<circle cx="8" cy="8" r="5"/>', b: '<rect x="3" y="3" width="10" height="10"/>', x: '<circle cx="7" cy="10" r="5"/><path d="M10 6l4-5"/>', n: '' };
function grid16(live, rasc = false) {
  const s = S.st, sel = casaDe(), drafts = rasc ? (S.rasc?.[rkey('r')] || []) : [];
  return `<div class="mesa16 ${s.k && s.phase !== 'espiado' ? 'chefe' : ''}" data-key="m16" style="--ca:${tintaDe('a')[0]};--fa:${tintaDe('a')[1]};--cb:${tintaDe('b')[0]};--fb:${tintaDe('b')[1]}">${s.w.map((w, i) => {
    const k = s.o[i] || (s.k ? s.k[i] : ''), who = Object.keys(s.pt || {}).filter((p) => s.pt[p] === i), name = { a: `do ${nomeT('a')}`, b: `do ${nomeT('b')}`, n: 'de ninguém', x: 'a bomba' }[k];
    const on = rasc ? drafts.includes(i) : sel === i;
    return `<button data-key="w${i}" data-a="${rasc ? 'rasc' : 'casa'}" data-i="${i}" class="${k ? 'k' + k : ''} ${s.o[i] ? 'aberta' : ''} ${s.last?.i === i ? 'nova' : ''} ${rasc && on ? 'rasc' : ''}" aria-pressed="${on}" ${(live || rasc) && !s.o[i] ? '' : 'disabled'} aria-label="${esc(w)}${k ? ', ' + name : ''}">${k ? `<svg viewBox="0 0 16 16" aria-hidden="true">${SIGNS[k]}</svg>` : ''}<span class="${[...w].length > 8 ? 'p' : ''}">${esc(w)}</span>${who.length ? `<i>${who.slice(0, 3).map((p) => orn(P(p), '', true)).join('')}</i>` : ''}</button>`;
  }).join('')}</div>`;
}
const casaKey = () => rkey('g') + (S.st.last?.n || 0) + S.st.phase + S.st.vez;
const casaDe = () => S.casa?.k === casaKey() ? S.casa.i : null;
const lastWord = () => { const l = S.st.last; return !l ? '' : `<p class="note mid" data-key="lw${l.n}">${esc(S.st.w[l.i])} era ${l.k === 'x' ? 'a bomba' : l.k === 'n' ? 'de ninguém' : `do ${nomeT(l.k)}`}.</p>`; };
const leftBar = () => { const s = S.st; return `<div class="versus" data-key="vs">${['a', 'b'].map((t) => `<div class="${s.vez === t ? 'vez' : ''}" style="${corT(t)}"><span>${nomeT(t)}<small>${s.vez === t ? 'na vez' : 'espera'}</small></span><b data-key="n${s.left[t]}">${s.left[t]}</b></div>`).join('')}</div>`; };
function spyHint() {
  const s = S.st, boss = s.chief[s.vez] === s.me, chief = s.k && !boss, who = esc(P(s.chief[s.vez]).name), n = S.num?.k === casaKey() ? S.num.n : 1;
  const title = boss ? 'Dê a sua dica' : `${who} vai dar a dica`;
  const honk = s.buzina ? `<p class="note mid buz" data-key="bz${s.buzina.n}">${esc(P(s.buzina.by).name)} buzinou pro chefe!</p>` : '';
  const tarde = s.demorou && !s.last ? `<p class="note mid" data-key="dm">O tempo da dica acabou, e a vez passou.</p>` : '';
  return main(toneT(s.vez), rkey('g'), `${s.ms !== undefined ? cron() : ''}<h1 class="big q" data-key="h${boss}">${title}</h1>${leftBar()}${grid16(false, !!chief)}${tarde}${honk}${s.last ? lastWord() : boss ? '' : `<p class="note mid" data-key="n0">${chief ? 'Enquanto espera, toque nas suas palavras para planejar a próxima dica (só você vê).' : `Chefes: ${['a', 'b'].map((t) => `${you(s.chief[t])} (${nomeT(t)})`).join(' e ')}.`}</p>`}
    ${boss ? `<form data-f="dica" class="form dicaf" id="df"><label for="dw">Uma palavra que lembre as suas. Ela lembra quantas?</label><input id="dw" maxlength="20" autocomplete="off" autocapitalize="sentences" enterkeyhint="done" placeholder="Verão"><div class="nums" role="group" aria-label="Quantas palavras">${[1, 2, 3, 4, 5, 6].filter((k) => k <= Math.max(1, s.left[s.vez])).map((k) => `<button type="button" data-a="num" data-v="${k}" aria-pressed="${n === k}">${k}</button>`).join('')}</div></form>` : ''}`,
  boss ? '<button class="btn" form="df">Dar a dica</button>' : `<button class="btn alt" data-a="buzina">Buzinar para ${who}</button>${chief ? '<p class="waiting">Você é chefe: não dê pista com a cara.</p>' : ''}` + force('Passar a vez'), `agentes ${boss ? 'chefia' : ''}`);
}
function spyPoint() {
  const s = S.st, t = s.vez, chief = !!s.k, agent = !s.fora && !chief && meuT() === t, sel = casaDe(), mine = s.pt[s.me], team = inPlay().filter((p) => p.tm === t && p.id !== s.chief[t]), stops = team.filter((p) => s.pt[p.id] === -1).length, need = s.aberto ? 1 : Math.floor(team.length / 2) + 1; // num celular só, o time decide junto
  const foot = !agent ? `<p class="waiting">${chief && s.chief[t] === s.me ? 'Seu time está pensando. Cara de paisagem!' : `É a vez do ${nomeT(t)}.`}</p>`
    : mine !== undefined ? `<p class="waiting">${mine < 0 ? 'Você quer parar.' : `Você apontou ${esc(s.w[mine])}.`} ${wait(Math.max(1, need - team.filter((p) => s.pt[p.id] === mine).length), 'Falta 1 pessoa para abrir.', 'Faltam # pessoas para abrir.')}</p><button class="link" data-a="apontar" data-v="${mine}">Mudar de ideia</button>`
      : (sel === null ? btn('apontar', 'Toque em uma palavra', 'disabled data-key="ap"') : btn('apontar', `${need > 1 ? 'Aponto para' : 'Abrir'} ${esc(s.w[sel])}`, `data-key="ap" data-v="${sel}"`)) + `<button class="link" data-a="apontar" data-v="-1">Parar e passar a vez${stops ? ` (${stops} de ${need})` : ''}</button>`;
  return main(toneT(t), rkey('g'), `<h1 class="big dicona" data-key="cl${s.clues.length}" style="font-size:${umaLinha(s.clue.w + ', 3', 320, 50)}px">${esc(s.clue.w)}, ${s.clue.n}</h1>${leftBar()}${grid16(agent && mine === undefined)}
    ${s.last ? lastWord() : ''}<p class="note mid" data-key="lf">${s.clue.left === 1 ? 'Vocês ainda podem abrir 1 palavra.' : `Vocês ainda podem abrir até ${s.clue.left} palavras.`}</p>`, foot + force('Seguir sem esperar'), 'agentes');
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
  const old = v ? `<h2>${v.fim ? 'O monte acabou!' : 'Última vez'}</h2><p>${esc(P(v.who).name)}, do ${nomeT(v.t)}: ${v.pts === 1 || v.pts === -1 ? `${v.pts} ponto` : `${v.pts} pontos`}.${v.queima ? ` A vez acabou antes: ${QUEIMA[v.stage].toLowerCase()}.` : ''}</p>${v.log.length || v.left ? `<ul class="votes saiu">${v.log.map((l) => `<li><span>${esc(l.w)}</span><b class="${l.ok === 'sim' ? 'hit' : ''}">${mark[l.ok]}</b></li>`).join('')}${v.left && s.kind === 'proibida' ? `<li><span>${esc(v.left)}</span><b>ficou no ar</b></li>` : ''}</ul>` : ''}` : '';
  return main(meuTom(), rkey('v') + s.turno, `${stageTag()}<div class="stage tight"><div class="unmask"><i style="--i:0">${orn(who)}</i></div><p class="lead tag6">Vez do ${nomeT(s.vez)}</p><h1 class="big" style="font-size:${fit(me ? 'Sua vez!' : who.name, 330, 56)}px">${me ? 'Sua vez!' : esc(who.name)}</h1><p class="lead">${me ? `Você explica para o ${nomeT(s.vez)}. A carta aparece quando você começar.` : meuT() === s.vez && !s.fora ? 'Vai explicar para vocês. Preparem-se para adivinhar!' : s.kind === 'proibida' ? `Explica para o ${nomeT(s.vez)}. Fiquem de ouvido nas palavras proibidas.` : `Explica para o ${nomeT(s.vez)}.`}</p></div>${versus()}
    <p class="note mid">${s.kind === 'proibida' ? `Vez ${s.turno + 1} de ${s.turnos}.` : wait(s.resta, 'Falta 1 carta no monte.', 'Faltam # cartas no monte.')}</p>${old}`, me ? btn('valendo', 'Começar o tempo') : `<p class="waiting">Esperando ${esc(who.name)} começar</p>${force(`Começar por ${esc(who.name)}`)}`, 'talk');
}
const meuTom = () => toneT(!S.st.fora && meuT() || S.st.vez); // o fundo é sempre a cor do time da pessoa, não a do time da vez
const restaMs = () => { const s = S.st; s.fimAt ??= performance.now() + s.ms; return Math.max(0, s.fimAt - performance.now()); };
const cron = () => { if (S.st.ms === undefined) return ''; const ms = restaMs(); return `<div class="cron ${ms < 10000 ? 'fim' : ''}" data-key="cron" role="timer"><b>${Math.ceil(ms / 1000)}</b><p><i style="transform:scaleX(${(ms / (S.st.tempo * 1000)).toFixed(3)})"></i></p></div>`; };
const QUEIMA = ['Falou o nome', 'Falou mais de uma palavra', 'Falou ou fez som']; // o que encerra a vez em cada tempo
function talkOut() {
  const s = S.st, me = s.who === s.me, mate = !s.fora && !me && meuT() === s.vez, who = esc(P(s.who).name), c = s.card;
  const paperC = c && `<div class="carta ${c.no ? '' : 'so'}" data-key="ct${s.n}"><strong style="font-size:${roomy(c.w, 280, c.no ? 90 : 170, 50)}px">${esc(c.w)}</strong>${c.no ? `<ul>${c.no.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>` : ''}</div>`;
  const count = `<p class="lead mid" data-key="ok${s.ok}">${s.ok === 1 ? '1 acerto' : `${s.ok} acertos`}${s.resta !== null ? `, ${wait(s.resta, 'falta 1 carta', 'faltam # cartas')}` : ''}</p>`;
  const key = rkey('x') + s.turno;
  if (me) return main(meuTom(), key, `${cron()}${stageTag()}${paperC}${s.foul?.n === s.n ? `<p class="note mid" data-key="fl${s.n}">${esc(P(s.foul.by).name)} ouviu palavra proibida: menos 1.</p>` : ''}${count}`, `${s.kind === 'proibida' ? `<div class="duo3"><button class="btn alt" data-a="carta" data-v="pula" ${s.skips ? '' : 'disabled'}>Pular (${s.skips})</button><button class="btn" data-a="carta" data-v="sim">Acertou</button></div>` : '<button class="btn" data-a="carta" data-v="sim">Acertou</button>'}${s.gente ? `<button class="link" data-a="${s.kind === 'proibida' ? 'falta' : 'queimou'}">${s.kind === 'proibida' ? 'Falou palavra proibida' : S.arm === 'qm' + s.turno ? 'Toque de novo: acabar a vez' : QUEIMA[s.stage]}</button>` : ''}`, 'gogo');
  if (c) return main(meuTom(), key, `${cron()}<h1 class="big q">Vigie ${who}</h1>${paperC}${count}`, `<button class="btn" data-a="falta">Falou palavra proibida!</button>`, 'gogo');
  return main(meuTom(), key, `${cron()}${stageTag()}<div class="stage tight"><div class="vivo">${orn(P(s.who))}</div><h1 class="big">${mate ? 'Adivinhe!' : `Vez do ${nomeT(s.vez)}`}</h1><p class="lead">${mate ? `Grite o que ${who} está ${s.stage === 2 ? 'imitando' : 'explicando'}.` : 'Silêncio! Não vale ajudar.'}</p></div>${count}`, s.kind === 'tempos' && (isHost() || (!mate && !s.fora)) ? `<button class="btn ${s.meuQ || S.arm === 'qm' + s.turno ? '' : 'alt'}" data-a="queimou">${S.arm === 'qm' + s.turno ? 'Toque de novo: acabar a vez' : QUEIMA[s.stage] + '!'}</button><p class="note mid" data-key="qv${s.qv}">${isHost() ? 'Seu voto acaba a vez na hora.' : s.meuQ ? `Você votou. ${s.qv} de ${s.qn} para acabar a vez.` : s.qv ? `${s.qv} de ${s.qn} já votaram para acabar a vez.` : s.qn > 1 ? 'Precisa de 2 votos do seu time.' : 'Seu voto acaba a vez.'}</p>` : '', 'gogo');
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
  const s = S.st;
  if (s.solo) {
    if (s.role === 'infiltrado') {
      const mate = s.parceiro?.length ? ` Seu parceiro: ${s.parceiro.map((i) => P(i).name).join(', ')}.` : '';
      return ['Você é o', 'Infiltrado', `Sabote as missões sem levantar suspeita.${mate}`];
    }
    return ['Você é', 'Leal à mesa', `${s.nSpies > 1 ? `Há ${s.nSpies} infiltrados` : 'Há 1 infiltrado'} tentando sabotar vocês.`];
  }
  const t = meuT(), o = outroT(t);
  if (s.role === 'infiltrado') return ['Você é o', 'Infiltrado', `Finja ser do ${nomeT(t)}, mas sabote para ajudar o ${nomeT(o)}.`];
  return ['Você é mesmo do', nomeT(t), 'Alguém do seu time é infiltrado.'];
}
const MISSAO = {
  sintonia: ['Sintonia', 'Sem falar nada! Marquem todos a mesma opção.'],
  debate: ['Debate de mesa', 'Conversem em voz alta para combinar uma só resposta, e marquem em segredo!'],
  cofre: ['Cofre', ''],
  termo: ['Termômetro', 'Sem falar nada! De 1 (odeio) a 5 (amo), tentem ficar perto uns dos outros.'],
};
const papelBtn = () => peekBtn('Segure para rever quem você é');
function mission6() {
  const s = S.st, key = rkey('i') + s.m;
  if (s.fora) return outside(key);
  const q = s.q, t = s.solo ? null : meuT(), tone = s.solo ? 'sky' : toneT(t);
  const team = s.solo ? inPlay() : inPlay().filter((p) => p.tm === t);
  const head = `<p class="lead tag6">Missão ${s.m + 1} de ${s.ms2} · ${MISSAO[q.k][0]}${s.solo ? ` · ${s.pts.a} de ${s.meta} pontos` : ''}</p>`;
  const title = q.k === 'cofre' ? `Juntem ${q.alvo} moedas` : q.q;
  const rule = q.k === 'cofre' ? `Vocês são ${q.n}. Combinem em voz alta e ponham de 0 a 10 cada um. O jogo só mostra a soma.` : MISSAO[q.k][1];
  const spyTip = s.role === 'infiltrado' ? `<p class="note mid">Dica do infiltrado: ${q.k === 'debate' ? 'finja que concorda na conversa e fure o combinado, ou plante dúvida.' : q.k === 'termo' ? 'jogue uma nota lá na ponta oposta para estourar a distância!' : q.k === 'cofre' ? 'ponha moedas a mais ou a menos sem parecer óbvio.' : 'destoe do grupo para quebrar a sintonia.'}</p>` : '';
  if (s.my !== null) {
    const mineTxt = q.k === 'cofre' ? `Você pôs ${s.my}.` : q.k === 'termo' ? `Você deu nota ${s.my}.` : `Você marcou ${esc(q.op[s.my])}.`;
    return main(tone, key + 'ok', `${head}<h1 class="big q">${esc(title)}</h1><p class="lead">${mineTxt} ${missing()}</p>${crowd(inPlay())}`, papelBtn() + force('Seguir sem esperar'));
  }
  const k = Math.max(0, team.findIndex((p) => p.id === s.me)), order = q.op ? q.op.map((_, i) => q.k === 'sintonia' ? (i + k) % q.op.length : i) : [];
  const body = q.k === 'cofre'
    ? `<div class="quantos onze" role="group" aria-label="Quantas moedas">${Array.from({ length: 11 }, (_, i) => `<button data-a="missao" data-v="${i}">${i}</button>`).join('')}</div>`
    : q.k === 'termo'
      ? `<div class="termo5" role="group" aria-label="Nota de 1 a 5">${[['1', 'Odeio'], ['2', 'Ruim'], ['3', 'Tanto faz'], ['4', 'Gosto'], ['5', 'Amo']].map(([n, l]) => `<button data-a="missao" data-v="${n}"><b>${n}</b><small>${l}</small></button>`).join('')}</div>`
      : `<div class="opcoes">${order.map((i) => `<button data-a="missao" data-v="${i}">${esc(q.op[i])}</button>`).join('')}</div>`;
  return main(tone, key, `${head}<h1 class="big q">${esc(title)}</h1><p class="lead">${rule}</p>${body}${spyTip}`, papelBtn() + force('Seguir sem esperar'));
}
function missionCard(q, r, label, style) {
  const verdict = r.pts === 2 ? 'missão cumprida' : r.pts ? 'quase lá' : 'sabotada!';
  let detail = '';
  if (q.k === 'cofre') detail = `<p>Alvo: <b>${q.alvo}</b> moedas · Cofre deu <b>${r.sum}</b>${r.sum !== q.alvo ? ` (${r.sum > q.alvo ? `+${r.sum - q.alvo}` : r.sum - q.alvo})` : ' na mosca!'}</p>`;
  else if (q.k === 'termo') detail = `<p>${esc(q.q)}. Distância entre as notas: <b>${r.span}</b></p>`;
  else detail = `<p>${esc(q.q)}</p>` + (r.quem ? '' : `<ul>${q.op.map((o, i) => `<li><span>${esc(o)}</span><b>${r.n[i]}</b></li>`).join('')}</ul>`);
  if (r.quem) { // uma linha por pessoa, com quem destoou primeiro
    const vs = r.quem.map(([, v]) => v).sort((a, b) => a - b), meio = vs[vs.length >> 1], top = q.k === 'termo' ? 0 : Math.max(...r.n);
    const longe = (v) => q.k === 'termo' ? Math.abs(v - meio) : top - r.n[v];
    detail += `<ul class="quemm">${[...r.quem].sort((a, b) => longe(b[1]) - longe(a[1])).map(([i, v]) => `<li class="${longe(v) > (q.k === 'termo' ? 1 : 0) ? 'fora' : ''}"><span>${orn(P(i), '', true)}${you(i)}</span><b>${q.k === 'termo' ? `nota ${v}` : esc(q.op[v])}</b></li>`).join('')}</ul>`;
  } // quem marcou o quê: é o que dá assunto para acusar
  return `<section class="balanco" style="${style}"><h2>${label}: ${verdict}<em>+${r.pts}</em></h2>${detail}</section>`;
}
function missionEnd() {
  const s = S.st, last = s.m >= s.ms2 - 1, q0 = s.qs.a;
  const bar = s.solo
    ? `<div class="pena" data-key="pl"><small>Placar das missões</small><b>${s.pts.a} de ${s.meta} pontos para a meta</b></div>`
    : versus(s.pts);
  const cards = s.solo
    ? missionCard(s.qs.a, s.res.a, 'A mesa', '--c:#2d62c4;--f:#fff')
    : ['a', 'b'].map((t) => missionCard(s.qs[t], s.res[t], nomeT(t), corT(t))).join('');
  return main('yellow', rkey('j') + s.m, `<p class="lead tag6">Missão ${s.m + 1} de ${s.ms2} · ${MISSAO[q0.k][0]}</p><h1 class="big q">Evidências na mesa</h1>${bar}${cards}
    <p class="note mid">Alguém furou o combinado ou destoou? Apontem o dedo em voz alta!</p>`, isHost() ? btn('next', last ? 'Hora de acusar' : 'Próxima missão') : `<p class="waiting">Esperando ${esc(P(s.host).name)} seguir</p>`, 'result');
}
function talkSpy() {
  const s = S.st;
  return main('pink', rkey('cv'), `${cron()}<h1 class="big q">Quem está sabotando?</h1><p class="lead">Conversem. Lembrem quem marcou o quê e cobrem explicações.</p>`, isHost() ? btn('next', 'Votar agora') : '<p class="waiting">A votação abre em seguida</p>');
}
function accuse6() {
  const s = S.st, key = rkey('k'), t = s.solo ? null : meuT(), tone = s.solo ? 'red' : toneT(t);
  const team = s.solo ? inPlay().filter((p) => p.id !== s.me) : inPlay().filter((p) => p.tm === t && p.id !== s.me);
  if (s.fora) return outside(key);
  if (s.myVote) return main(tone, key + 'ok', `<h1 class="big q">Você acusou ${esc(P(s.myVote).name)}</h1><p class="lead">${missing('Falta 1 voto.', 'Faltam # votos.')}</p>${crowd(inPlay())}`, force('Revelar sem esperar'));
  const title = s.solo ? 'Quem é o infiltrado da mesa?' : `Quem é o infiltrado do ${nomeT(t)}?`;
  return main(tone, key, `<h1 class="big q">${title}</h1><p class="lead">Discutam e votem. ${s.role === 'infiltrado' ? 'Jogue a culpa em outra pessoa.' : 'Se a mesa pegar o infiltrado, vocês vencem!'}</p>${ballot(team)}`, btn('acusa', S.pick ? `Acusar ${esc(P(S.pick).name)}` : 'Escolha alguém', S.pick ? '' : 'disabled') + force('Revelar sem esperar'));
}
function exposed() {
  const s = S.st, key = rkey('l');
  if (S.suspense) return main('night', key + 's', suspense(inPlay().map((p) => p.id), s.solo && s.spies.length === 1 ? 'O infiltrado era…' : 'Os infiltrados eram…'));
  if (s.solo) {
    const won = s.win === 'leais', namesSpy = s.spies.map(you).join(' e ');
    return main(won ? 'green' : 'red', key, `<div class="stage tight">${RAYS}<div class="unmask">${s.spies.map((i, k) => `<i style="--i:${k}">${orn(P(i))}</i>`).join('')}</div>
      <h1 class="big pop">${won ? 'A mesa pegou!' : 'O infiltrado escapou!'}</h1>
      <p class="lead">${namesSpy} ${s.spies.length > 1 ? 'eram os infiltrados' : 'era o infiltrado'}. Nas missões a mesa fez ${s.mpts.a} de ${s.meta} pontos.</p></div>
      ${prendaCard()}<h2>Os votos</h2><ul class="votes">${Object.keys(s.votes).map((i) => `<li data-key="o${i}"><span>${esc(P(i).name)}</span><b class="${s.spies.includes(s.votes[i]) ? 'hit' : ''}">${esc(P(s.votes[i]).name)}</b></li>`).join('')}</ul><h2>Placar</h2>${scores()}`, onward(), 'result');
  }
  const title = s.win ? `${nomeT(s.win)} venceu!` : 'Empate!';
  return main('green', key, `<h1 class="big">Os infiltrados</h1><div class="arena espias">${['a', 'b'].map((t) => `<section style="${corT(t)}"><div>${orn(P(s.spy[t]))}</div><strong>${you(s.spy[t])}</strong><p>Fingia ser do ${nomeT(t)}. ${s.caught[t] ? 'Foi pego!' : 'Escapou.'}</p></section>`).join('')}</div>
    <h2>${title}</h2>${versus(s.pts)}<p class="note">Nas missões: ${nomeT('a')} ${s.mpts.a}, ${nomeT('b')} ${s.mpts.b}. ${['a', 'b'].map((t) => `Mais 3 para o ${nomeT(s.caught[t] ? t : outroT(t))}, porque ${esc(P(s.spy[t]).name)} ${s.caught[t] ? 'foi pego' : 'escapou'}.`).join(' ')}</p>
    ${prendaCard()}<h2>Os votos</h2><ul class="votes">${Object.keys(s.votes).map((i) => `<li data-key="o${i}"><span>${esc(P(i).name)}</span><b class="${s.votes[i] === s.spy[P(i).tm] ? 'hit' : ''}">${esc(P(s.votes[i]).name)}</b></li>`).join('')}</ul><h2>Placar</h2>${scores()}`, onward(), 'result');
}

/* ---------- Mata-mata ---------- */
const CARTAZ = ['#ff5a4d', '#ffc83d', '#8fd0f0', '#ff9dba', '#4fbf86', '#fff'];
const cartaz = (i) => { const x = S.st.it[i]; return x.skin ? `<i class="cartaz">${face(x.skin)}</i>` : `<i class="cartaz letra" style="background:${CARTAZ[i % 6]}">${esc([...x.n.replace(/^(O|A|Os|As|Um|Uma) /, '')][0])}</i>`; };
const faseDe = (m) => S.st.sz === 4 ? (m < 2 ? `Semifinal ${m + 1} de 2` : 'A grande final') : (m < 4 ? `Quartas de final, duelo ${m + 1} de 4` : m < 6 ? `Semifinal ${m - 3} de 2` : 'A grande final');
function tree() { // a chave: quem passou fica, quem caiu risca
  const s = S.st, w = s.ws, row = (l) => l.map((i) => `<li>${i === undefined ? 'a definir' : esc(s.it[i].n)}</li>`).join('');
  if (s.sz === 4) return `<h2>A chave</h2><div class="galhos"><div><h3>Semifinais</h3><ul>${s.it.map((x, i) => `<li class="${w.length > (i >> 1) ? (w[i >> 1] === i ? 'ok' : 'fora') : ''}">${esc(x.n)}</li>`).join('')}</ul></div><div><h3>Final</h3><ul>${row([w[0], w[1]])}</ul></div></div>`;
  return `<h2>A chave</h2><div class="galhos"><div><h3>Quartas</h3><ul>${s.it.map((x, i) => `<li class="${w.length > (i >> 1) ? (w[i >> 1] === i ? 'ok' : 'fora') : ''}">${esc(x.n)}</li>`).join('')}</ul></div><div><h3>Semifinais</h3><ul>${row([w[0], w[1], w[2], w[3]])}</ul></div><div><h3>Final</h3><ul>${row([w[4], w[5]])}</ul></div></div>`;
}
function veto8() {
  const s = S.st, key = rkey('vt'), boss = isHost();
  if (s.fora) return outside(key);
  const cutNote = s.hostCuts ? `<p class="note mid" data-key="hc">O anfitrião trocou ${s.hostCuts === 1 ? '1 item' : `${s.hostCuts} itens`}.</p>` : '';
  const hostList = boss ? `<div class="chave8 veto host-cut">${s.it.map((x, i) => `<div class="vrow"><div class="vinfo">${cartaz(i)}<span><b>${esc(x.n)}</b>${x.sub ? `<small>${esc(x.sub)}</small>` : ''}</span></div><button class="cut-btn" data-a="vetoCut" data-i="${i}" title="Eliminar repetido ou já usado">Cortar</button></div>`).join('')}</div>` : '';
  if (s.myVeto !== null) {
    const n = s.myVeto.length;
    return main('sky', key + 'ok', `<h1 class="big q">${n ? `Você pediu para trocar ${n}` : 'Você conhece todos!'}</h1><p class="lead">${missing()} Quem ninguém conhecer sai antes das apostas.${boss ? ' Se algum já saiu em outra copa, toque em Cortar.' : ''}</p>${cutNote}${hostList}${crowd(inPlay())}`, force('Seguir sem esperar'));
  }
  const picks = S.vetos?.k === key ? S.vetos.l : [];
  return main('sky', key, `<h1 class="big q">Todo mundo conhece?</h1><p class="lead">${esc(s.tema)}. Toque nos que você <b>não conhece</b> para trocar.</p>${cutNote}
    <div class="chave8 veto">${s.it.map((x, i) => `<div class="vitem"><button data-a="vetoToggle" data-i="${i}" aria-pressed="${picks.includes(i)}">${cartaz(i)}<span><b>${esc(x.n)}</b>${x.sub ? `<small>${esc(x.sub)}</small>` : ''}</span><em class="vt">${picks.includes(i) ? 'Trocar' : 'Conheço'}</em></button></div>`).join('')}</div>`,
    btn('vetoGo', picks.length ? `Trocar ${picks.length} e seguir` : 'Conheço todos, seguir!') + force('Seguir sem esperar'));
}
function bet8() {
  const s = S.st, key = rkey('b');
  if (s.fora) return outside(key);
  if (s.myBet !== null) return main('pink', key + 'ok', `<h1 class="big q">Sua aposta: ${esc(s.it[s.myBet].n)}</h1><p class="lead">${missing()} Guarde segredo e faça campanha.</p>${crowd(inPlay())}`, force('Começar sem esperar'));
  const sel = S.aposta?.k === key ? S.aposta.i : null;
  return main('pink', key, `<h1 class="big q">Quem a mesa vai coroar?</h1><p class="lead">${esc(s.tema)}. Aposte em quem vence no voto da mesa, não só no seu favorito.</p>${s.swapped ? `<p class="note mid" data-key="sw">${s.swapped === 1 ? '1 item foi trocado' : `${s.swapped} itens foram trocados`} porque alguém não conhecia.</p>` : ''}
    <div class="chave8">${s.it.map((x, i) => `<button data-a="escolhe8" data-i="${i}" aria-pressed="${sel === i}">${cartaz(i)}<span><b>${esc(x.n)}</b>${x.sub ? `<small>${esc(x.sub)}</small>` : ''}</span></button>${i % 2 ? '' : '<em>contra</em>'}`).join('')}</div>`, btn('aposta', sel === null ? 'Escolha um' : `Aposto em ${esc(s.it[sel].n)}`, sel === null ? 'disabled' : '') + force('Começar sem esperar'));
}
function repesca8() {
  const s = S.st, key = rkey('rp'), semis = s.ws.slice(0, 4);
  if (s.fora) return outside(key);
  if (!s.canRepesca || s.myRepesca !== null) {
    const aliveTxt = !s.canRepesca ? `Sua aposta (${esc(s.it[s.myBet].n)}) segue viva na semifinal!` : `Repescagem marcada: ${esc(s.it[s.myRepesca].n)} (+2 se vencer).`;
    return main('yellow', key + 'ok', `<h1 class="big q">Repescagem</h1><p class="lead">${aliveTxt} ${missing()}</p>${crowd(inPlay())}`, force('Seguir sem esperar'));
  }
  const sel = S.rep?.k === key ? S.rep.i : null;
  return main('yellow', key, `<h1 class="big q">O seu saiu!</h1><p class="lead">${esc(s.it[s.myBet].n)} saiu. Escolha outro para torcer: vale até 2 pontos.</p>
    <div class="chave8">${semis.map((i, k) => { const x = s.it[i]; return `<button data-a="escolheR" data-i="${i}" aria-pressed="${sel === i}">${cartaz(i)}<span><b>${esc(x.n)}</b>${x.sub ? `<small>${esc(x.sub)}</small>` : ''}</span></button>${k % 2 ? '' : '<em>contra</em>'}`; }).join('')}</div>`, btn('repesca', sel === null ? 'Escolha seu novo favorito' : `Torço por ${esc(s.it[sel].n)}`, sel === null ? 'disabled' : '') + force('Seguir sem esperar'));
}
function duel8() {
  const s = S.st, key = rkey('d') + s.m, last = s.m === (s.sz === 4 ? 2 : 6), runoff = s.phase === 'desempate';
  if (s.fora) return outside(key);
  const myPick = s.myRepesca !== null ? s.myRepesca : s.myBet;
  if (s.my !== null) return main(runoff || last ? 'red' : 'sky', key + (runoff ? 'r' : '') + 'ok', `${runoff ? cron() : ''}<p class="lead tag6">${runoff ? 'Desempate no grito!' : faseDe(s.m)}</p><h1 class="big q">Você votou em ${esc(s.it[s.d[s.my]].n)}</h1><p class="lead">${missing('Falta 1 voto.', 'Faltam # votos.')}</p>${crowd(inPlay())}`, force('Revelar sem esperar'));
  const shout = runoff && s.def ? `<div class="pena" data-key="sh"><small>15s para virar votos!</small><b>${esc(P(s.def[0]).name)} defende ${esc(s.it[s.d[0]].n)} · ${esc(P(s.def[1]).name)} defende ${esc(s.it[s.d[1]].n)}</b></div>` : '';
  return main(runoff || last ? 'red' : 'sky', key + (runoff ? 'r' : ''), `${runoff ? cron() : ''}<p class="lead tag6">${runoff ? 'Empate! Desempate no grito' : faseDe(s.m)}</p><h1 class="big q">${runoff ? 'Vote de novo!' : 'Quem passa?'}</h1>${shout}<div class="duelo filme">${s.d.map((i, k) => `<button data-a="duelo" data-v="${k}" style="--i:${k}">${cartaz(i)}<b style="font-size:${palavraCabe(s.it[i].n, 116, 24)}px">${esc(s.it[i].n)}</b>${s.it[i].sub ? `<small>${esc(s.it[i].sub)}</small>` : ''}</button>`).join('<em>ou</em>')}</div>${myPick !== null ? `<p class="note mid">${s.myRepesca !== null ? 'Sua repescagem' : 'Sua aposta'}: ${esc(s.it[myPick].n)}</p>` : ''}`, force('Revelar sem esperar'));
}
function minerva8() {
  const s = S.st, key = rkey('mv') + s.m, me = s.minerva === s.me;
  if (s.fora) return outside(key);
  return main('red', key, `<p class="lead tag6">Empatou de novo!</p><h1 class="big pop">${me ? 'Voto de Minerva é SEU!' : `Voto de Minerva de ${esc(P(s.minerva).name)}`}</h1>
    <p class="lead">${me ? 'O destino deste duelo está nas suas mãos. Escolha quem passa!' : 'Façam barulho para convencer o juiz do desempate!'}</p>
    ${me ? `<div class="duelo filme">${s.d.map((i, k) => `<button data-a="minerva" data-v="${k}" style="--i:${k}">${cartaz(i)}<b style="font-size:${palavraCabe(s.it[i].n, 116, 24)}px">${esc(s.it[i].n)}</b></button>`).join('<em>ou</em>')}</div>` : `<div class="stage tight"><div class="vivo">${orn(P(s.minerva))}</div></div>`}`, force('Sortear sem esperar'));
}
const pros = (l, k) => Object.keys(l.votes).filter((i) => l.votes[i] === k);
function duelEnd() {
  const s = S.st, l = s.last, win = s.it[l.d[l.w]], lose = s.it[l.d[1 - l.w]], dead = s.myBet !== null && s.myBet === l.d[1 - l.w], last = s.m === (s.sz === 4 ? 1 : 5);
  const how = l.minerva ? `Decidido no Voto de Minerva de ${esc(P(l.minerva).name)}!` : l.tie ? `Empate! Passou no sorteio.` : `Tirou ${esc(lose.n)} por ${Math.max(...l.n)} a ${Math.min(...l.n)}${l.runoff ? ' no desempate no grito!' : '.'}`;
  return main('green', rkey('e') + s.m, `<p class="lead tag6">${faseDe(s.m)}</p><div class="stage tight">${RAYS}<div class="unmask">${cartaz(l.d[l.w])}</div><h1 class="big pop" style="font-size:${roomy(win.n, 330, 120, 50)}px">${esc(win.n)}</h1><p class="lead">${how}${dead ? (s.sz === 8 && s.m < 4 ? ' Era a sua aposta, mas tem repescagem na semifinal!' : ' Era a sua aposta!') : ''}</p></div>
    <div class="split">${l.d.map((i, k) => `<section><h2>${esc(s.it[i].n)}: ${l.n[k]}</h2><ul class="crowd">${pros(l, k).map((p, j) => `<li style="--i:${j}"><button data-a="toss" data-id="${p}">${orn(P(p))}<span>${you(p)}</span></button></li>`).join('')}</ul></section>`).join('')}</div>${tree()}`, isHost() ? btn('next', last ? 'Ir para a final' : s.sz === 8 && s.m === 3 ? 'Seguir para semifinais' : 'Próximo duelo') : `<p class="waiting">Esperando ${esc(P(s.host).name)} seguir</p>`, 'result');
}
function champion() {
  const s = S.st, key = rkey('h'), l = s.last, c = s.ws[s.sz === 4 ? 2 : 6], win = s.it[c], hit = Object.keys(s.bets).filter((i) => s.bets[i] === c);
  if (S.suspense) return main('red', key + 's', `<div class="stage"><div class="parade dupla">${[0, 1, 0, 1].map((d, i) => `<i style="--i:${i}">${cartaz(l.d[d])}</i>`).join('')}</div><h1 class="big">E o campeão da mesa é…</h1></div>`);
  return main('yellow', key, `<div class="stage tight">${RAYS}<div class="unmask">${cartaz(c)}</div><h1 class="big pop" style="font-size:${roomy(win.n, 330, 130, 56)}px">${esc(win.n)}</h1><p class="lead">${l.minerva ? `Decidido no Voto de Minerva de ${esc(P(l.minerva).name)}!` : l.tie ? 'Empate na final, decidido no sorteio.' : `Venceu ${esc(s.it[l.d[1 - l.w]].n)} por ${Math.max(...l.n)} a ${Math.min(...l.n)}.`} ${hit.length ? `${hit.map(you).join(', ')} ${hit.length > 1 ? 'apostaram' : 'apostou'} certo.` : 'Ninguém apostou nele de cara.'}${s.zebra?.length ? ` Quase ninguém acreditava: ${s.zebra.map(you).join(', ')} ${s.zebra.length > 1 ? 'ganham' : 'ganha'} mais 1 ponto.` : ''}</p></div>
    ${prendaCard()}<h2>As apostas</h2><ul class="votes">${Object.keys(s.bets).sort((a, b) => s.delta[b] - s.delta[a]).map((i) => `<li data-key="o${i}"><span>${esc(P(i).name)}${s.repesca?.[i] !== undefined ? `<small>repescagem: ${esc(s.it[s.repesca[i]].n)}</small>` : ''}</span><b class="${s.bets[i] === c ? 'hit' : ''}">${esc(s.it[s.bets[i]].n)}</b></li>`).join('')}</ul>${tree()}<h2>Placar</h2>${scores()}`, onward(), 'result');
}
Object.assign(NEW_SCREENS, { dica: spyHint, aponta: spyPoint, espiado: spyEnd, vai: getReady, fala: talkOut, missao: mission6, mfim: missionEnd, conversa: talkSpy, acusa: accuse6, exposto: exposed, veto: veto8, aposta: bet8, repesca: repesca8, duelo: duel8, desempate: duel8, minerva: minerva8, dfim: duelEnd, campeao: champion });

/* ---------- toques ---------- */
Object.assign(NEW_ACTS, {
  lado(d) { buzz(10); tell({ t: 'lado', id: d.id }); },
  cor(d) { buzz(10); tell({ t: 'cor', tm: d.tm, c: d.c }); },
  sortear() { buzz(20); tell({ t: 'sortear' }); },
  opta(d) { S.st.cfg = { ...S.st.cfg, [d.k]: ['tempo', 'dicaTempo', 'tamanho', 'drawTempo'].includes(d.k) ? Number(d.v) : d.v }; tell({ t: 'cfg', cfg: S.st.cfg }); },
  chaveOwn(d) { S.st.cfg = { ...S.st.cfg, chaveOwn: !!d.v }; tell({ t: 'cfg', cfg: S.st.cfg }); },
  vetoToggle(d) { buzz(10); const k = rkey('vt'), i = Number(d.i); if (S.vetos?.k !== k) S.vetos = { k, l: [] }; const l = S.vetos.l, at = l.indexOf(i); if (at >= 0) l.splice(at, 1); else l.push(i); },
  vetoCut(d) { buzz(18); tell({ t: 'vetoCut', i: Number(d.i) }); },
  vetoGo() { const k = rkey('vt'), l = S.vetos?.k === k ? S.vetos.l : []; buzz(16); tell({ t: 'veto', v: l }); S.vetos = null; },
  casa(d) { buzz(10); const i = Number(d.i); S.casa = { k: casaKey(), i: casaDe() === i ? null : i }; },
  rasc(d) { buzz(8); const k = rkey('r'), i = Number(d.i), m = S.rasc ||= {}, l = m[k] ||= []; const at = l.indexOf(i); if (at >= 0) l.splice(at, 1); else l.push(i); },
  buzina() { buzz([40, 30, 40]); tell({ t: 'buzina' }); },
  num(d) { buzz(10); S.num = { k: casaKey(), n: Number(d.v) }; },
  apontar(d) { buzz(12); if (d.v !== undefined) tell({ t: 'aponta', i: Number(d.v), at: S.st.last?.n || 0 }); },
  valendo() { buzz(30); tell({ t: 'valendo' }); },
  carta(d) { buzz(d.v === 'sim' ? 40 : 12); tell({ t: 'carta', v: d.v, at: S.st.n }); },
  queimou() { const k = 'qm' + S.st.turno; buzz(30); if ((isHost() || S.st.gente) && S.arm !== k) { S.arm = k; return; } S.arm = null; tell({ t: 'queimou', turno: S.st.turno }); },
  falta() { buzz([60, 40, 60]); tell({ t: 'falta', at: S.st.n }); },
  missao(d) { buzz(12); tell({ t: 'missao', v: Number(d.v), m: S.st.m }); },
  acusa() { if (S.pick) tell({ t: 'acusa', target: S.pick }); },
  escolhe8(d) { buzz(10); S.aposta = { k: rkey('b'), i: Number(d.i) }; },
  aposta() { if (S.aposta) tell({ t: 'aposta', v: S.aposta.i }); },
  escolheR(d) { buzz(10); S.rep = { k: rkey('rp'), i: Number(d.i) }; },
  repesca() { if (S.rep) tell({ t: 'repesca', v: S.rep.i }); },
  duelo(d) { buzz(12); tell({ t: 'duelo', v: Number(d.v), m: S.st.m }); },
  minerva(d) { buzz(30); tell({ t: 'minerva', v: Number(d.v) }); },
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
  infiltrado: (c) => [
    ['sky', 'Um de vocês é o infiltrado, em segredo.', `${tPop(600, tCard(160, 40, 80, '?', '#ffc83d'))}${tRow(c)}`],
    ['yellow', 'A mesa faz três missões juntos.', `${tPop(200, tBox(20, 20, 280, 110, '#fff', 16) + tText('Marquem igual', 160, 68, 30) + tText('sem falar', 160, 106, 28))}${tRow(c)}`],
    ['pink', 'Depois aparece quem marcou o quê.', `${tPop(300, tCard(160, 40, 250, 'Quem destoou?', '#ff9dba'))}${tRow(c)}`],
    ['green', 'Conversem e votem no traidor.', `${tG('tgrow', 600, tDoll(c[2], 100, 10, 120))}${[0, 1, 3].map((k, i) => tDoll(c[k], [12, 124, 236][i], 218, 72)).join('')}${[0, 1, 2].map((i) => tFly(500 + i * 250, 0, 50, tVote([48, 160, 272][i], 180))).join('')}`],
  ],
  chave: (c) => [
    ['pink', 'Saem os nomes. Aposte no campeão da mesa.', `${tPop(200, tFour([['Titanic', '#ffc83d'], ['Avatar', '#fff'], ['Shrek', '#fff'], ['Matrix', '#fff']]))}${tRow(c)}${TX.map((x, i) => tPop(1200 + i * 160, tCard(x, 168, 44, '?'))).join('')}`],
    ['sky', 'Duelo por duelo, todos votam no preferido.', `${tFly(200, -170, 0, tBox(4, 8, 146, 150, '#ffc83d', 22) + tText('Titanic', 77, 94, 32))}${tFly(500, 170, 0, tBox(170, 8, 146, 150, '#ff9dba', 22) + tText('Shrek', 243, 94, 32))}${tPop(1000, `<circle cx="160" cy="84" r="24" fill="#fff" stroke="#0c2e25" stroke-width="4"/>${tText('ou', 160, 93)}`)}${tRow(c, 218)}${TX.map((x, i) => tFly(1300 + i * 200, 0, 40, tVote(x, 176))).join('')}`],
    ['green', 'Apostou no campeão? São os pontos maiores.', `${tG('tgrow', 500, tBox(60, 20, 200, 90, '#ffc83d', 20) + tText('Shrek', 160, 80, 46))}${tRow(c)}${tPop(1300, tPts(TX[1], 190, '+3'))}`],
  ],
});
