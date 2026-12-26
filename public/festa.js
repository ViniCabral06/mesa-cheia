'use strict';
/* Os 5 jogos de festa: Quem Matou o Mostarda?, Apresentação no Escuro, Falso Especialista, Duelo de Pérolas e Mímica do Caos.
   Regras em festa.js, conteúdo em acervo/festa.js, desenhos em public/desenhos.js. */
const F_KINDS = ['detetive', 'palestra', 'especialista', 'perolas', 'mimica'];
T_MIN.mimica = 4;
NEW_RESULTS.push('det_fim', 'pal_fim', 'esp_fim', 'per_fim', 'mim_fim');
const artF = (g) => artZ('-6 -6 212 212', g);

Object.assign(NEW_GAMES, {
  detetive: {
    name: 'Quem Matou o Mostarda?', line: 'Quem foi, com o quê e em que lugar?', art: artF(lupaG),
    how: ['O jogo esconde três cartas: quem matou, onde e com que arma. Duas inocentes ficam abertas e as outras são divididas entre vocês. Depois de 10 turnos, todos acusam em segredo. Carta que está na sua mão não é a resposta.', 'Na sua vez, dê um palpite com os três. A primeira pessoa da roda que tiver uma dessas cartas mostra uma só para você, e inventa um álibi em voz alta.', 'O caderno risca sozinho o que você viu. A cada volta, a perícia descarta uma carta para todo mundo.', 'Já sabe a resposta? Acuse na sua vez. Se errar, perde só uma vez.'],
    pts: 'Quem resolve o caso ganha 4 pontos. Álibi aprovado por metade da mesa vale 1.',
  },
  palestra: {
    name: 'Apresentação no Escuro', line: 'Uma palestra séria com slides que a mesa sabotou.', art: artF(palcoG),
    how: ['Uma pessoa é o palestrante e escolhe um estilo secreto. As outras montam os slides, cada uma uma parte: capa, gráfico, antes e depois, depoimento ou prova.', 'Os slides aparecem um a um, sem o palestrante ter visto nada. Ele explica tudo como se fosse sério.', 'No fim, a mesa dá de 1 a 5 estrelas e escolhe o melhor slide.'],
    pts: 'O palestrante ganha a média das estrelas. Cada slide que apareceu vale 1, e o melhor ganha mais 2.',
  },
  especialista: {
    name: 'Falso Especialista', line: 'Encaixe a palavra secreta na entrevista sem dar na cara.', art: artF(micG),
    how: ['Uma pessoa vira especialista em um assunto absurdo e outra faz as perguntas. A plateia escolhe uma palavra-armadilha.', 'O especialista precisa encaixar a palavra na conversa sem ninguém perceber. A plateia aposta em quem vence e pode mandar uma pergunta bomba.', 'No fim, o entrevistador procura a palavra entre 8 opções.'],
    pts: 'Achou a palavra, ou ela não foi dita: 3 para o entrevistador. Passou batida: 3 para o especialista. Aposta certa vale 2.',
  },
  perolas: {
    name: 'Duelo de Pérolas', line: 'Duas respostas absurdas, um voto. Vence a pior.', art: artF(perolasG),
    how: ['Cada um responde em segredo a perguntas absurdas. Cada pergunta vai para duas pessoas.', 'As duas respostas duelam sem nome, e a mesa vota na mais engraçada. Se todo mundo votar na mesma, é lavada.', 'Na última rodada, a Pérola de Ouro, todos respondem à mesma pergunta e o voto vale o dobro.'],
    pts: 'Cada voto vale 1. Lavada dá mais 2. Se as duas pessoas escreverem a mesma coisa, cada uma ganha 2.',
  },
  mimica: {
    name: 'Mímica do Caos', line: 'Telefone sem fio de mímica, ou só com barulhos.', art: artF(mimicoG),
    how: ['Só a primeira pessoa vê a cena. Ela faz a mímica para a segunda, a segunda passa para a terceira, e assim por diante. Quem espera fica de costas.', 'A última pessoa da fila chuta o que era, e a mesa vê no que a cena virou.', 'No Rádio Caos não tem fila: uma pessoa faz só barulhos, todos de olhos fechados, e cada um escreve o que ouviu.'],
    pts: 'Chegou perto: 2 para cada um da fila. Melhor ator ganha 2, e quem julga ganha 1. No Rádio Caos, o melhor chute ganha 3 e o ator, 2.',
  },
});

Object.assign(NEW_PAYS, {
  detetive: 'quem errou a acusação (ou um detetive que não resolveu o caso).',
  palestra: 'o palestrante, se tirar 2 estrelas ou menos.',
  especialista: 'quem perder o duelo entre entrevistador e especialista.',
  perolas: 'quem fizer menos pontos na rodada.',
  mimica: 'quem travar a corrente quando o chute passar longe.',
});

function festaOptions(R) {
  const k = S.st.kind, c = S.st.cfg, kids = c.packs.includes('criancas');
  const adult = kids ? ' Com Crianças marcado, o conteúdo adulto fica de fora.' : ' Se houver criança na mesa, marque Crianças.';
  const chips = (t, key, items, cur) => `<h2>${t}</h2><div class="modes chips" role="group">${items.map(([v, l]) => `<button data-key="o${v}" data-a="opta" data-k="${key}" data-v="${v}" aria-pressed="${cur === v}">${l}</button>`).join('')}</div>`;
  let extra = '';
  if (k === 'palestra') extra = chips('Como montar os slides', 'palModo', [['edit', 'Cada um faz uma parte'], ['rapido', 'Só desenho e legenda']], c.palModo === 'rapido' ? 'rapido' : 'edit');
  if (k === 'mimica') extra = chips('Modo', 'mimModo', [['mimica', 'Mímica'], ['som', 'Rádio Caos (só barulhos)']], c.mimModo === 'som' ? 'som' : 'mimica');
  const tip = { detetive: 'Cada partida é um caso novo, com outros suspeitos, armas e lugares.', palestra: 'O papel de palestrante passa por todo mundo.', especialista: 'Especialista e entrevistador mudam a cada rodada.', perolas: 'São 3 rodadas. A última é a Pérola de Ouro.', mimica: 'Precisa de 4 pessoas.' }[k];
  return `${extra}${k === 'detetive' || k === 'perolas' ? '' : `<ul class="cfg">${R}</ul>`}<p class="note">${tip}${adult}</p>`;
}

/* ---------- peças comuns ---------- */
const nomeF = (i) => i === S.st.me ? 'Você' : esc(P(i)?.name || 'Quem saiu');
const figu = (g, cls = '') => `<svg class="figu ${cls}" viewBox="-6 -6 212 212" aria-hidden="true">${g}</svg>`;
const palco = (g, h, p, cls) => `<div class="stage palcof">${figu(g, cls)}<h1 class="big q">${h}</h1>${p ? `<p class="lead">${p}</p>` : ''}</div>`;
const estrela = (on, i = 0) => `<svg class="estr ${on ? 'on' : ''}" style="--i:${i}" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3l5.200 10.800 11.800 1.600-8.600 8.200 2.100 11.700L20 29.600 9.500 35.300l2.100-11.700L3 15.400l11.800-1.600z" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></svg>`;
const espera = (h, p) => `<h1 class="big q">${h}</h1><p class="lead">${p}</p>${crowd(inPlay())}`;

/* ---------- 1. Quem Matou o Mostarda? ---------- */
const DT = { s: 'Quem', c: 'Onde', a: 'Arma' }, dKeys = Object.keys(DT);
function dLocal() { // escolhas e riscos ficam só neste celular
  const id = `${S.st.code}${S.st.game}.${S.st.round}`;
  if (S.det?.id !== id) { const g = store.get('caso'); S.det = { id, tab: 's', pega: {}, modo: 0, risco: g?.id === id ? g.risco : {} }; }
  return S.det;
}
const dFace = (n) => { const k = [...n].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7); if (/^(Cachorro|Gato)/.test(n)) return slideSvg(/^C/.test(n) ? 'cachorro_oculos' : 'gato_juiz').replace('class="sart"', 'class="orn"').replace('0 0 160 110', '25 0 110 110'); return orn({ g: /^(Vó|Tia|Dona|Dançarina|Manicure|Sogra|Madrinha|Mulher|Moça|Menina|Rainha|Cantora|Professora|Blogueira|Influencer|Vizinha|Noiva|Síndica|Atriz|Prima|Cozinheira|Cartomante)\b/.test(n) || /a$/.test(n.split(' ')[0]) ? 'f' : 'm', av: k % 48, skin: '', name: '' }); };
const dIcon = (n) => S.st.cards.s.includes(n) ? dFace(n) : `<svg class="orn" viewBox="0 0 160 140" aria-hidden="true">${S.st.cards.c.includes(n) ? localG : alvoG}</svg>`;
function dMark(n) { // o que este celular já sabe da carta
  const v = S.st.seen?.[n]; if (v) return ['x', v === 'eu' ? 'na sua mão' : v === 'saiu' ? 'descartada' : nomeF(v)];
  const m = dLocal().risco[n]; return m === 1 ? ['x', 'você riscou'] : m === 2 ? ['q', 'suspeita'] : ['', ''];
}
function fichas(pega) { // pega: escolher para o palpite; senão, riscar
  const s = S.st, D = dLocal(), k = D.tab;
  return `<div class="tabs dtabs" data-key="dt" role="tablist" style="--n:3">${dKeys.map((t) => `<button role="tab" data-a="dtab" data-k="${t}" aria-selected="${k === t}">${DT[t]}<small>${pega ? D.pega[t] ? esc(D.pega[t]) : 'escolha' : `${s.cards[t].filter((o) => dMark(o)[0] !== 'x').length} de ${s.cards[t].length}`}</small></button>`).join('')}</div>
    <div class="dcartas" data-key="dc${k}">${s.cards[k].map((o) => { const [m, w] = dMark(o); return `<button data-a="${pega ? 'dpega' : 'drisca'}" data-v="${esc(o)}" class="${m}" ${pega ? `aria-pressed="${D.pega[k] === o}"` : ''}>${k === 's' ? dFace(o) : ''}<span><b>${esc(o)}</b>${w ? `<small>${w}</small>` : ''}</span></button>`; }).join('')}</div>`;
}
const caderno = () => `<div data-key="cad"><p class="note" data-key="dn">Seu caderno: toque para riscar ou marcar suspeita.</p>${fichas()}</div>`;
const trioT = (c) => `<b>${esc(c[0])}</b>, em <b>${esc(c[1])}</b>, com <b>${esc(c[2])}</b>`;
const trioC = (c) => `<ul class="tres" data-key="tr">${c.map((n, i) => `<li>${dIcon(n)}<small>${Object.values(DT)[i]}</small><b>${esc(n)}</b></li>`).join('')}</ul>`;
function dLog() {
  const l = S.st.log || []; if (!l.length) return '';
  return `<h2 data-key="lh">O que já perguntaram</h2><ul class="lorotas dlog" data-key="ll">${l.map((o, i) => `<li data-key="g${l.length - i}"><p>${nomeF(o.by)}${o.fail ? ' acusou' : ''}: ${trioT(o.trio)}.</p><p><b>${o.fail ? 'Errou e perde uma vez.' : o.ref ? `${nomeF(o.ref)} mostrou uma carta.` : 'Ninguém tinha nenhuma!'}</b>${!o.fail && o.ref && o.skipped?.length ? ` Não ${o.skipped.length > 1 ? 'tinham' : 'tinha'}: ${o.skipped.map(nomeF).join(', ')}.` : ''}</p></li>`).join('')}</ul>`;
}
function detVez() {
  const s = S.st, key = rkey('dv'), D = dLocal(), n = s.log.length;
  if (D.modo === 2) { D.modo = 0; D.pega = {}; }
  if (s.fora) return outside(key);
  if (s.cur !== s.me) return main('sky', key, `${cron()}<h1 class="big q">${nomeF(s.cur)} investiga</h1>${caderno()}${dLog()}`, force('Passar a vez'));
  const cheio = dKeys.every((k) => D.pega[k]), arm = S.arm === 'dacusa';
  return main(D.modo ? 'red' : 'yellow', key + 'm' + n + D.modo, `${cron()}<h1 class="big q">${D.modo ? 'Acusação final' : 'Dê o seu palpite'}</h1>${D.modo ? '<p class="lead">Se errar, você perde a próxima vez.</p>' : ''}${fichas(true)}<button class="link" data-key="dmodo" data-a="dmodo">${D.modo ? 'Voltar ao palpite' : 'Já sei quem foi! Quero acusar'}</button>${dLog()}`,
    btn(D.modo ? 'dacusa' : 'detAsk', !cheio ? `Falta escolher: ${dKeys.filter((k) => !D.pega[k]).map((k) => DT[k].toLowerCase()).join(', ')}` : D.modo ? arm ? 'Toque de novo para acusar' : 'Acusar' : 'Perguntar à mesa', cheio ? '' : 'disabled'));
}
function detFinal() {
  const s = S.st, key = rkey('dz'), D = dLocal(), cheio = dKeys.every((k) => D.pega[k]);
  if (D.modo === 2) D.modo = 0;
  if (s.fora) return outside(key);
  if (s.enviou) return main('night', key + 'ok', `${cron()}<h1 class="big q">Acusação lacrada</h1><p class="lead">Esperando o resto da mesa.</p>`, force('Abrir o envelope'));
  return main('red', key, `${cron()}<h1 class="big q">Todos acusam agora</h1><p class="lead">Em segredo. Quem acertar tudo pontua.</p>${fichas(true)}`, btn('dsecreta', cheio ? 'Acusar' : 'Escolha suspeito, onde e arma', cheio ? '' : 'disabled') + force('Abrir o envelope'));
}
function detRefuta() {
  const s = S.st, key = rkey('dr') + s.log.length, eu = s.ask.by === s.me;
  if (s.fora) return outside(key);
  if (s.refuter === s.me) return main('pink', key, `${cron()}<h1 class="big q">Mostre uma carta para ${nomeF(s.ask.by)}</h1><p class="lead">Só ${nomeF(s.ask.by)} vai ver. Depois, invente um álibi em voz alta!</p><div class="opcoes">${s.hand.filter((c) => s.ask.trio.includes(c)).map((c) => `<button class="miniat" data-a="detShow" data-v="${esc(c)}">${dIcon(c)}<span>${esc(c)}</span></button>`).join('')}</div>`);
  return main('sky', key, `${cron()}<h1 class="big q">${nomeF(s.refuter)} tem uma dessas</h1>${trioC(s.ask.trio)}${eu ? '<p class="lead">A carta vai aparecer só para você.</p>' : caderno()}`, force('Mostrar uma sem esperar'));
}
function detMostra() {
  const s = S.st, key = rkey('dm') + s.log.length, eu = s.ask.by === s.me, livre = !s.refuter && !s.ask.trio.some((c) => s.seen[c]), fora = s.ask.trio.some((c) => s.seen[c] === 'saiu'), D = dLocal();
  if (s.fora) return outside(key);
  if (D.modo === 2 && !s.used) return main('red', key + 'sec', `${cron()}<h1 class="big q">Acusação secreta</h1><p class="lead">Só uma por partida. Ninguém fica sabendo se errar.</p>${fichas(true)}<button class="link" data-key="dsv" data-a="dsecmodo">Voltar</button>`, btn('dsecreta', dKeys.every((k) => D.pega[k]) ? 'Acusar em segredo' : 'Escolha suspeito, onde e arma', dKeys.every((k) => D.pega[k]) ? '' : 'disabled'));
  const secreta = s.used ? '<p class="note mid" data-key="su">Sua acusação secreta já foi usada.</p>' : '<button class="link" data-key="dsm" data-a="dsecmodo">Já sei! Acusar em segredo</button>';
  if (!s.refuter) {
    const arm = S.arm === 'dacusaja';
    return main('green', key, `${cron()}${palco(lupaG, 'Ninguém tem essas cartas!', fora ? 'Só que uma delas já tinha sido descartada.' : eu && !livre ? 'Mas você já tinha riscado uma delas.' : 'Pista quente. Alguém está perto da resposta.', 'treme2 menor')}${trioC(s.ask.trio)}${secreta}`,
      eu ? (livre ? btn('dacusaja', arm ? 'Toque de novo para acusar' : 'Acusar esses três') + '<button class="btn alt" data-a="detNext">Passar a vez</button>' : btn('detNext', 'Passar a vez')) : force('Passar a vez'));
  }
  const alibi = `<div class="pena alibi" data-key="al"><small>${s.refuter === s.me ? 'Seu álibi' : `Álibi de ${nomeF(s.refuter)}`}</small><b>${esc(s.alibiPrompt || '')}</b></div>`;
  const voto = s.refuter === s.me ? `<p class="lead mid">${s.alibiVotes ? `${s.alibiVotes} ${s.alibiVotes === 1 ? 'pessoa acreditou' : 'pessoas acreditaram'}.` : 'Convença a mesa!'}</p>` : `<button class="acredito" data-key="acr" data-a="detAlibi" ${s.myAlibi ? 'disabled' : ''}><b>${s.myAlibi ? 'Você acreditou' : 'Acreditei no álibi'}</b><small>Metade da mesa vale 1 ponto.</small></button>`;
  return main(s.shown ? 'yellow' : 'pink', key, `${cron()}<h1 class="big q">${s.shown ? eu ? `${nomeF(s.shown.by)} mostrou para você` : 'Você mostrou em segredo' : `${nomeF(s.refuter)} mostrou uma carta`}</h1>
    ${s.shown ? `<div class="cartona" data-key="ct"><small>${eu ? 'Já riscada no caderno' : `Só ${nomeF(s.ask.by)} viu`}</small><div class="cicon">${dIcon(s.shown.card)}</div><b>${esc(s.shown.card)}</b></div>` : `<div class="cartona verso" data-key="cv"><b>?</b></div>`}${alibi}${voto}${secreta}`, eu ? btn('detNext', 'Passar a vez') : force('Passar a vez'));
}
function detFim() {
  const s = S.st, key = rkey('df');
  if (S.suspense) return main('night', key + 's', palco(lupaG, 'Abrindo o envelope…', '', 'treme2'));
  return main('green', key, `<div class="stage tight">${RAYS}<div class="culpado">${s.win ? orn(P(s.win)) : dFace(s.crime[0])}</div><ul class="tres vira">${s.crime.map((c, i) => `<li style="--i:${i}">${dIcon(c)}<small>${Object.values(DT)[i]}</small><b>${esc(c)}</b></li>`).join('')}</ul>
    <p class="lead depois">${s.win ? `${nomeF(s.win)} resolveu o caso!` : 'O culpado escapou!'}</p></div>${prendaCard()}<h2>Placar</h2>${scores()}`, onward(), 'result');
}

/* ---------- 2. Apresentação no Escuro ---------- */
const PAL_ROLE = {
  capa: ['Faça a capa', 'Um título chocante e um subtítulo.'], grafico: ['Faça um gráfico', 'Dê um título e um nome para cada barra.'], antes_depois: ['Antes e depois', 'Escolha dois desenhos e escreva as legendas.'],
  depoimento: ['Invente um depoimento', 'Uma frase absurda e quem falou.'], prova: ['Mostre uma prova', 'Escolha um desenho e escreva a legenda.'], passos: ['Um plano em 3 passos', 'É assim que a palestra termina.'],
};
function renderSlide(sl) { // o que aparece no telão
  if (!sl) return '';
  if (sl.kind === 'capa') return `<div class="slide capa"><b>${esc(sl.t1 || sl.cap)}</b><p>${esc(sl.t2 || '')}</p></div>`;
  if (sl.kind === 'grafico') return `<div class="slide"><b>${esc(sl.t1 || sl.cap)}</b><ul class="barras">${(sl.bars || []).map((b, i) => `<li><span>${esc(b)}</span><i style="--w:${[0.78, 0.4, 0.16][i]};--c:${['#ff5a4d', '#ffc83d', '#54c48b'][i]};--i:${i}"></i><em>${[68, 24, 8][i]}%</em></li>`).join('')}</ul></div>`;
  if (sl.kind === 'antes_depois') return `<div class="slide"><div class="ad"><figure>${slideSvg(sl.art)}<figcaption><small>Antes</small>${esc(sl.t1)}</figcaption></figure><figure>${slideSvg(sl.art2 || sl.art)}<figcaption><small>Depois</small>${esc(sl.t2)}</figcaption></figure></div></div>`;
  if (sl.kind === 'depoimento') return `<div class="slide depo"><p class="cinco">${[0, 1, 2, 3, 4].map((i) => estrela(true, i)).join('')}</p><b>“${esc(sl.t1 || sl.cap)}”</b><p>${esc(sl.t2 || 'Especialista anônimo')}</p></div>`;
  if (sl.kind === 'passos') return `<div class="slide"><b>O plano</b><ol class="passos">${(sl.steps || []).map((t, i) => `<li style="--i:${i}">${esc(t)}</li>`).join('')}</ol></div>`;
  return `<div class="slide">${slideSvg(sl.art)}<b>${esc(sl.cap)}</b></div>`;
}
const telao = (sl, k) => `<div class="telao" data-key="tl"><div class="tela" data-key="t${k}">${renderSlide(sl)}</div></div>`;
function palPrep() {
  const s = S.st, key = rkey('pp');
  if (s.fora) return outside(key);
  if (s.speaker === s.me) return main('yellow', key + 'sp', `${cron()}<p class="lead tag6">Você é o palestrante. O tema:</p><h1 class="big q">${esc(s.tema)}</h1><p class="lead">A mesa está montando os seus slides. Escolha como você vai falar:</p>
    <div class="opcoes">${(s.styleOpts || []).map((st) => `<button data-a="palStyle" data-v="${esc(st)}" aria-pressed="${s.style === st}">${esc(st)}</button>`).join('')}</div>`, force('Começar sem esperar'));
  if (s.mySub) return main('green', key + 'ok', `${cron()}<h1 class="big q">Seu slide está pronto</h1>${telao(s.mySub, 'meu')}<p class="lead">${missing()}</p>`, force('Começar sem esperar'));
  const role = s.role || 'prova', [h, sub] = PAL_ROLE[role] || PAL_ROLE.prova;
  const art = S.palArt?.k === key ? S.palArt.a : s.opts[0] || 'pato_terno', art2 = S.palArt2?.k === key ? S.palArt2.a : s.opts[1] || s.opts[0] || 'boleto';
  const grade = (a, cur) => `<div class="sgrid">${(s.opts || []).map((o) => `<button type="button" data-a="${a}" data-v="${o}" aria-label="Desenho ${o.replace(/_/g, ' ')}" aria-pressed="${cur === o}">${slideSvg(o)}</button>`).join('')}</div>`;
  const campo = (id, max, ph, label = '') => `${label ? `<label for="${id}">${label}</label>` : ''}<input id="${id}" maxlength="${max}" placeholder="${ph}" autocomplete="off" autocapitalize="sentences" ${label ? '' : `aria-label="${ph}"`}>`;
  const fields = {
    capa: () => campo('p_t1', 46, 'O segredo que ninguém conta', 'Título') + campo('p_t2', 56, 'Testado em três pombos', 'Subtítulo'),
    grafico: () => campo('p_t1', 46, 'Causas do atraso', 'Título do gráfico') + campo('p_b1', 24, 'Barra grande', 'As três barras') + campo('p_b2', 24, 'Barra média') + campo('p_b3', 24, 'Barra pequena'),
    antes_depois: () => `<label for="p_t1">Antes</label>${grade('palArt', art)}${campo('p_t1', 34, 'Legenda do antes')}<label for="p_t2">Depois</label>${grade('palArt2', art2)}${campo('p_t2', 34, 'Legenda do depois')}`,
    depoimento: () => campo('p_t1', 64, 'Mudou a minha vida', 'O que a pessoa disse') + campo('p_t2', 30, 'Dona Creuza, 82 anos', 'Quem disse'),
    passos: () => campo('p_b1', 36, 'Passo 1', 'Os três passos') + campo('p_b2', 36, 'Passo 2') + campo('p_b3', 36, 'Passo 3'),
    prova: () => grade('palArt', art) + campo('pc', 52, 'Aqui vemos o culpado', 'Legenda'),
  }[role] || (() => '');
  return main('sky', key, `${cron()}<h1 class="big q">${h}</h1><p class="lead">${nomeF(s.speaker)} vai falar sobre: <b>${esc(s.tema)}</b>. ${sub}</p><form class="form" id="pf" data-f="palSlide" data-role="${role}">${fields()}</form>`,
    `<div class="duo3"><button class="btn alt" data-a="palIdea">Me ajuda</button><button class="btn" form="pf">Enviar</button></div>${force('Começar sem esperar')}`);
}
function palShow() {
  const s = S.st, key = rkey('ps'), sp = s.speaker === s.me;
  return main('red', key, `${cron()}<p class="lead tag6">${esc(s.tema)}</p>${telao(s.slide, s.si)}<div class="pontos" role="img" aria-label="Slide ${s.si + 1} de ${s.total}">${Array.from({ length: s.total }, (_, i) => `<i class="${i <= s.si ? 'on' : ''}"></i>`).join('')}</div>
    ${sp ? `<div class="pena"><small>Fale assim</small><b>${esc(s.style || '')}</b></div>` : `<div class="noar">${orn(P(s.speaker))}<p>${nomeF(s.speaker)} está explicando.</p></div>`}`,
    sp || isHost() ? btn('palNext', s.si + 1 < s.total ? 'Próximo slide' : 'Terminar a palestra') : '');
}
function palVota() {
  const s = S.st, key = rkey('pv');
  if (s.fora) return outside(key);
  if (s.speaker === s.me) return main('pink', key + 'sp', `${cron()}${espera('A mesa está dando nota', missing())}`, force('Encerrar a votação'));
  if (s.myRate !== null && s.myBest !== null) return main('pink', key + 'ok', `${cron()}${espera('Voto enviado', missing())}`, force('Encerrar a votação'));
  if (!S.palDraft || S.palDraft.k !== key) S.palDraft = { k: key, rate: s.myRate, best: s.myBest };
  const d = S.palDraft;
  return main('pink', key, `${cron()}<h1 class="big q">Quantas estrelas para ${nomeF(s.speaker)}?</h1>
    <div class="notas5">${[1, 2, 3, 4, 5].map((n) => `<button data-a="palDraftRate" data-v="${n}" aria-label="${n} de 5" aria-pressed="${d.rate === n}">${estrela(n <= (d.rate || 0), n)}</button>`).join('')}</div>
    <h2>E o melhor slide?</h2><div class="opcoes">${s.slides.map((sl, i) => `<button data-a="palDraftBest" data-v="${i}" class="${sl.art && sl.kind !== 'capa' ? 'miniat' : ''}" aria-pressed="${d.best === i}" ${sl.by === s.me ? 'disabled' : ''}>${['prova', 'antes_depois'].includes(sl.kind || 'prova') && sl.art ? slideSvg(sl.art) : ''}${esc(sl.cap)}${sl.by === s.me ? ' (seu)' : ''}</button>`).join('')}</div>`,
    btn('palConfirm', d.rate === null ? 'Toque nas estrelas' : d.best === null ? 'Falta escolher o slide' : 'Votar', d.rate !== null && d.best !== null ? '' : 'disabled') + force('Encerrar a votação'));
}
function palFim() {
  const s = S.st, key = rkey('pf');
  if (S.suspense) return main('red', key + 's', palco(palcoG, 'E a nota da mesa é…', '', 'treme2'));
  const top = s.topSlide.map((i) => s.slides[i]).filter(Boolean);
  return main('green', key, `<div class="stage tight">${RAYS}<div class="culpado">${orn(P(s.speaker))}</div><h1 class="big">${nomeF(s.speaker)}</h1><p class="cinco grande" role="img" aria-label="${s.avg} de 5 estrelas">${[1, 2, 3, 4, 5].map((n) => estrela(n <= s.avg, n)).join('')}</p>${s.style ? `<p class="lead">O estilo secreto era: <b>${esc(s.style)}</b></p>` : ''}</div>
    ${top.length ? `<h2>${top.length > 1 ? 'Os melhores slides' : 'O melhor slide'}</h2>${top.map((sl, i) => `${telao(sl, 'f' + i)}<p class="lead mid">${sl.by ? `Feito por ${nomeF(sl.by)}` : ''}</p>`).join('')}` : ''}${prendaCard()}<h2>Placar</h2>${scores()}`, onward(), 'result');
}

/* ---------- 3. Falso Especialista ---------- */
const duplaE = () => { const s = S.st; return `<div class="mesa2" data-key="dup"><div>${orn(P(s.hostE))}<b>${nomeF(s.hostE)}</b><small>entrevista</small></div>${figu(micG)}<div>${orn(P(s.spec))}<b>${nomeF(s.spec)}</b><small>especialista</small></div></div>`; };
function espArm() {
  const s = S.st, key = rkey('ea');
  if (s.fora) return outside(key);
  if (s.me === s.spec) return main('yellow', key + 'sp', `${cron()}${palco(micG, 'Você é especialista!', `Assunto: <b>${esc(s.tema)}</b>. A plateia está escolhendo a palavra que você vai ter que encaixar.`)}`, force('Começar a entrevista'));
  if (s.me === s.hostE) return main('yellow', key + 'ho', `${cron()}${palco(micG, `Você entrevista ${nomeF(s.spec)}`, `Assunto: <b>${esc(s.tema)}</b>. Fique de ouvido em qualquer palavra fora do lugar.`)}`, force('Começar a entrevista'));
  return main('pink', key, `${cron()}<h1 class="big q">Escolha a palavra-armadilha</h1><p class="lead">${nomeF(s.spec)} vai ter que encaixar essa palavra falando sobre: <b>${esc(s.tema)}</b>.</p>
    <div class="opcoes">${s.trapOpts.map((w, i) => `<button data-a="espArm" data-v="${i}" aria-pressed="${s.myVote === i}" ${s.myVote !== null ? 'disabled' : ''}>${esc(w)}</button>`).join('')}</div>${s.myVote !== null ? `<p class="lead mid">${missing()}</p>` : ''}`, force('Começar a entrevista'));
}
function espLive() {
  const s = S.st, key = rkey('el'), spec = s.me === s.spec, ent = s.me === s.hostE, foi = s.tempo * 1000 - restaMs();
  if (s.fora) return outside(key);
  const desc = s.susCount ? `<p class="note mid" data-key="sus${s.susCount}">${s.susCount === 1 ? '1 pessoa desconfiou' : `${s.susCount} pessoas desconfiaram`}.</p>` : '';
  const bomba = s.bombQ ? `<div class="pena bombaq" data-key="bq"><small>Pergunta bomba de ${nomeF(s.bombQ.by)}</small><b>${esc(s.bombQ.q)}</b></div>` : '';
  const acao = (a, b, small, on, off, x = '') => `<button class="acao" data-a="${a}" ${x} aria-pressed="${!!on}" ${off ? 'disabled' : ''}><b>${b}</b><small>${small}</small></button>`;
  const body = spec ? `<div class="cartona" data-key="ct"><small>Encaixe na conversa, sem dar na cara</small><b>${esc(s.trap)}</b></div>${bomba}${desc}`
    : ent ? `${bomba}${desc}<h2>Perguntas para ajudar</h2><ul class="provas">${(s.prompts || []).map((q) => `<li>${esc(q)}</li>`).join('')}</ul>`
      : `<div class="cartona mini" data-key="ct"><small>A armadilha (segredo da plateia)</small><b>${esc(s.trap)}</b></div>
        <h2>Quem vai ganhar?</h2><div class="acoes">${acao('espBet', nomeF(s.hostE), 'vai achar a palavra', s.myBet === 'pesca', s.myBet, 'data-v="pesca"')}${acao('espBet', nomeF(s.spec), 'vai passar batido', s.myBet === 'escapa', s.myBet, 'data-v="escapa"')}</div>
        ${!s.myBet ? '<p class="note">Aposte para poder atrapalhar.</p>' : `<h2>Atrapalhe</h2><div class="acoes">${acao('espSus', 'Desconfiei!', 'deixa o especialista nervoso', s.mySus, s.mySus)}${acao('espBomb', 'Pergunta bomba', s.bombQ ? 'já foi mandada' : 'manda uma pergunta difícil', s.bombQ, s.bombQ)}</div>`}${bomba}${desc}`;
  return main('yellow', key, `${cron()}${spec || ent ? duplaE() : ''}<p class="lead mid"><b>${esc(s.tema)}</b></p>${body}`, ent || isHost() ? btn('espDone', foi < 30000 ? `Dá para encerrar em ${Math.ceil((30000 - foi) / 1000)}` : 'Encerrar a entrevista', foi < 30000 ? 'disabled' : '') : '');
}
function espCheck() {
  const s = S.st, key = rkey('ec');
  if (s.fora) return outside(key);
  if (s.me === s.hostE) return main('sky', key + 'w', `${cron()}${espera('A mesa está conferindo', 'A palavra-armadilha foi dita ou não?')}`, force('Seguir sem esperar'));
  return main('yellow', key, `${cron()}<h1 class="big q">${s.me === s.spec ? 'Você' : nomeF(s.spec)} falou “${esc(s.trap)}”?</h1><div class="sides duel par"><button data-a="espCheck" data-v="s" aria-pressed="${s.myCheck === 's'}" ${s.myCheck ? 'disabled' : ''}>Falou</button><button data-a="espCheck" data-v="n" aria-pressed="${s.myCheck === 'n'}" ${s.myCheck ? 'disabled' : ''}>Não falou</button></div>${s.myCheck ? `<p class="lead mid">${missing()}</p>` : ''}`, force('Seguir sem esperar'));
}
function espPesca() {
  const s = S.st, key = rkey('ep');
  if (s.fora) return outside(key);
  if (s.me !== s.hostE) return main('sky', key + 'w', `${cron()}${palco(anzolG, `${nomeF(s.hostE)} está procurando`, `A palavra era <b>${esc(s.trap)}</b>. Ninguém fala nada!`, 'pesca')}`, force('Encerrar a procura'));
  return main('sky', key, `${cron()}<h1 class="big q">Qual era a palavra-armadilha?</h1><div class="oito">${s.fishOpts.map((w) => `<button data-a="espFish" data-v="${esc(w)}">${esc(w)}</button>`).join('')}</div>`, force('Encerrar a procura'));
}
function espFim() {
  const s = S.st, key = rkey('ef');
  if (S.suspense) return main('night', key + 's', palco(anzolG, !s.spoke ? 'A plateia não ouviu a palavra…' : s.fish ? `${nomeF(s.hostE)} disse “${esc(s.fish)}”` : `${nomeF(s.hostE)} não chutou nada`, s.spoke ? 'Será?' : '', 'pesca'));
  const quem = s.caught ? s.hostE : s.spec;
  return main(s.caught ? 'pink' : 'green', key, `<div class="stage tight">${RAYS}<div class="culpado">${orn(P(quem))}</div><p class="lead tag6">A palavra era</p><h1 class="big pop">${esc(s.trap)}</h1><p class="lead">${!s.spoke ? `${nomeF(s.spec)} não conseguiu falar. Ponto de ${nomeF(s.hostE)}!` : s.caught ? `${nomeF(s.hostE)} achou!` : `Passou batido. ${nomeF(s.spec)} enganou todo mundo!`}</p></div>${prendaCard()}<h2>Placar</h2>${scores()}`, onward(), 'result');
}

/* ---------- 4. Duelo de Pérolas ---------- */
function perResp() {
  const s = S.st, key = rkey('pr'), todo = (s.tasks || []).find((t) => !t.ans);
  if (s.fora) return outside(key);
  if (!todo) return main('pink', key + 'ok', `${cron()}${espera('Tudo respondido', missing())}`, force('Ir para os duelos'));
  const falta = s.tasks.filter((t) => !t.ans).length;
  return main(s.ouro ? 'yellow' : 'pink', key + todo.k, `${cron()}<p class="lead tag6">${s.ouro ? 'Pérola de Ouro: todos respondem, e o voto vale o dobro' : falta > 1 ? `Faltam ${falta} respostas` : 'Falta 1 resposta'}</p><h1 class="big q">${esc(todo.q)}</h1>
    <form class="form" id="perf" data-f="perAns" data-k="${todo.k}"><label for="pt">Sua resposta</label><input id="pt" maxlength="64" placeholder="Quanto pior, melhor" autocomplete="off" autocapitalize="sentences"></form>`,
    `<div class="duo3"><button class="btn alt" data-a="perIdea">Me ajuda</button><button class="btn" form="perf">Enviar</button></div>${force('Ir para os duelos')}`);
}
function perDuelo() {
  const s = S.st, key = rkey('pd') + s.at;
  if (s.fora) return outside(key);
  return main('sky', key, `${cron()}<p class="lead tag6">Duelo ${s.at + 1} de ${s.total}</p><h1 class="big q">${esc(s.q)}</h1>
    <div class="duelop">${s.pair.map((a, i) => `<button data-a="perVote" data-v="${i}" aria-pressed="${s.myVote === i}" ${s.mine || s.myVote !== null ? 'disabled' : ''}>${esc(a)}</button>`).join('')}<i class="vsx">x</i></div>
    <p class="lead mid">${s.mine ? 'Uma delas é sua. Disfarce!' : s.myVote !== null ? missing() : 'Toque na mais engraçada.'}</p>`, force('Revelar sem esperar'));
}
function perOuroVota() {
  const s = S.st, key = rkey('po');
  if (s.fora) return outside(key);
  return main('yellow', key, `${cron()}<p class="lead tag6">Pérola de Ouro: cada voto vale 2</p><h1 class="big q">${esc(s.q)}</h1><div class="opcoes">${(s.ouroList || []).map((o) => `<button data-a="perOuroVote" data-v="${o.id}" aria-pressed="${s.myVote === o.id}" ${o.id === s.me || s.myVote !== null ? 'disabled' : ''}>${esc(o.text)}${o.id === s.me ? ' (sua)' : ''}</button>`).join('')}</div>${s.myVote !== null ? `<p class="lead mid">${missing()}</p>` : ''}`, force('Revelar sem esperar'));
}
// primeiro os votos, um a um; depois o carimbo; por último, quem escreveu
function perResBody(s) {
  if (s.ouro) {
    const l = [...(s.ouroList || [])].sort((a, b) => (s.ouroCounts?.[a.id] || 0) - (s.ouroCounts?.[b.id] || 0)), v = (o) => s.ouroCounts?.[o.id] || 0;
    return `<h1 class="big q">${esc(s.q)}</h1><ul class="ouro">${l.map((o, i) => `<li class="${s.ouroWin.includes(o.id) ? 'ok' : ''}" style="--d:${i * 700}ms"><b>${esc(o.text)}</b><p>${orn(P(o.id))}<span>${nomeF(o.id)}</span><em>${v(o) === 1 ? '1 voto' : `${v(o)} votos`}</em></p></li>`).join('')}</ul>`;
  }
  const n = Math.max(...s.score), t0 = 500 + n * 350, win = (i) => s.twins || s.score[i] === n;
  return `<h1 class="big q">${esc(s.q)}</h1><div class="duelop fimd">${s.pair.map((a, i) => `<div class="resp ${win(i) ? '' : 'perdeu'}" style="--fim:${t0}ms"><b>${esc(a)}</b><p class="votos" aria-label="${s.score[i]} votos">${(s.votos?.[i] || []).map((id, k) => `<i style="--d:${400 + k * 350}ms">${P(id) ? orn(P(id)) : ''}</i>`).join('')}</p><p class="autorp" style="--d:${t0 + 500}ms">${nomeF(s.owners[i])}${s.auto?.[i] ? '<small>frase pronta, não pontua</small>' : ''}</p></div>`).join('')}</div>
    ${s.twins || s.lavada ? `<p class="carimbo" style="--d:${t0}ms">${s.twins ? 'Mentes gêmeas!' : 'Lavada!'}</p>` : ''}`;
}
function perRes() {
  const s = S.st;
  return main('yellow', rkey('pe') + s.at, `${cron()}${perResBody(s)}`, isHost() ? btn('next', 'Próximo duelo') : '');
}
const perFim = () => main('green', rkey('px'), `${perResBody(S.st)}${prendaCard()}<h2>Placar</h2>${scores()}`, onward(), 'result');

/* ---------- 5. Mímica do Caos e Rádio Caos ---------- */
const fila = () => { const s = S.st; return `<ol class="corrente" data-key="fila">${s.chain.map((i, k) => `<li class="${k === (s.phase === 'mim_chute' ? s.chain.length - 1 : s.at) ? 'navez' : k < s.at ? 'foi' : ''}">${P(i) ? orn(P(i)) : ''}<small>${nomeF(i)}</small></li>`).join('')}</ol>`; };
function mimCena() {
  const s = S.st, key = rkey('mc'), who = s.actor || s.chain[0], radio = s.modo === 'radio';
  if (s.fora) return outside(key);
  if (who === s.me) return main('yellow', key + 'me', `${cron()}<h1 class="big q">Só você está vendo</h1><div class="cartona" data-key="ct${s.swapped}"><small>${radio ? 'Faça só com barulhos' : 'Faça só com gestos'}</small><b>${esc(s.cena)}</b></div><p class="lead">${radio ? 'Sem falar nenhuma palavra. A mesa vai chutar de olhos fechados.' : `Mostre só para ${nomeF(s.nextP)}. Sem som!`}</p>`, `<div class="duo3">${s.swapped ? '' : '<button class="btn alt" data-a="mimSwap">Trocar</button>'}<button class="btn" data-a="mimGo">Pronto</button></div>`);
  return main('sky', key + 'w', `${cron()}${palco(radio ? radioG : mimicoG, `${nomeF(who)} está lendo a cena`, radio ? 'Já já, todos fecham os olhos.' : 'Quem não for a vez fica de costas.')}${radio ? '' : fila()}`, force('Seguir sem esperar'));
}
function mimPassa() { return mimPalco(true); }
function mimAtua() { return mimPalco(false); }
function mimPalco(antes) {
  const s = S.st, key = rkey(antes ? 'mp' : 'ma') + s.at, radio = s.modo === 'radio', eu = s.cur === s.me;
  if (s.fora) return outside(key);
  if (radio) return eu ? main('yellow', key + 'r', `${cron()}<h1 class="big q">Valendo! Só barulhos</h1><div class="cartona" data-key="ct"><b>${esc(s.cena)}</b></div>`, btn('mimGo', 'Terminei')) : main('night', key + 'o', `${cron()}${palco(radioG, 'Feche os olhos!', `${nomeF(s.actor)} está fazendo os sons. Escute bem.`, 'toca')}`, force('Ir para os chutes'));
  const at = s.chain.indexOf(s.me), ve = at < 0 || at < s.at, cena = s.cena ? `<div class="cartona mini" data-key="ct"><small>A cena</small><b>${esc(s.cena)}</b></div>` : '';
  if (eu) return main('yellow', key + 'c', `${cron()}<h1 class="big q">${antes ? `Chame ${nomeF(s.nextP)}` : `Faça para ${nomeF(s.nextP)}`}</h1><p class="lead">${s.cena ? '' : 'Repita o que você viu. '}Só gestos, sem som.</p>${cena || figu(mimicoG, 'acena')}${fila()}`, btn('mimGo', antes ? 'Valendo!' : 'Pronto, entendeu'));
  if (s.nextP === s.me) return main('green', key + 'n', `${cron()}${palco(mimico('olha'), antes ? 'Vire para a frente!' : 'Olhe bem!', antes ? `${nomeF(s.cur)} vai fazer para você.` : 'Depois é você quem passa adiante.')}${fila()}`, force(antes ? 'Começar agora' : 'Passar adiante'));
  if (ve) return main('sky', key + 'a', `${cron()}<h1 class="big q">Assista e não conte nada</h1>${cena}<p class="lead mid">${nomeF(s.cur)} faz, ${nomeF(s.nextP)} tenta entender.</p>${figu(pipocaG)}${fila()}`, force(antes ? 'Começar agora' : 'Passar adiante'));
  return main('red', key + 'b', `${cron()}${palco(mimico('costas'), 'De costas!', 'Não olhe. O celular vibra e apita na sua vez.')}${fila()}`, force(antes ? 'Começar agora' : 'Passar adiante'));
}
function mimChute() {
  const s = S.st, key = rkey('mh'), radio = s.modo === 'radio', eu = radio ? s.actor !== s.me : s.lastP === s.me;
  if (s.fora) return outside(key);
  if (radio && (s.actor === s.me || s.myGuess)) return main('sky', key + 'a', `${cron()}${espera(s.myGuess ? 'Chute enviado' : 'A mesa está chutando', missing())}`, force('Ir para a votação'));
  if (!eu) return main('sky', key + 'w', `${cron()}${palco(mimico('duvida'), `${nomeF(s.lastP)} vai chutar`, 'Todo mundo pode virar de volta.')}${fila()}`, force('Seguir sem esperar'));
  return main('yellow', key, `${cron()}<h1 class="big q">${radio ? 'O que você ouviu?' : 'O que era a cena?'}</h1><form class="form" id="mf" data-f="mimGuess"><label for="mt">Seu chute</label><input id="mt" maxlength="64" placeholder="${radio ? 'Um gato derrubando o copo' : 'Um ninja abrindo salgadinho'}" autocomplete="off" autocapitalize="sentences"></form>`, '<button class="btn" form="mf">Chutar</button>' + (radio ? force('Ir para a votação') : ''));
}
function mimVota() {
  const s = S.st, key = rkey('mv');
  if (s.fora) return outside(key);
  if (s.modo === 'radio') {
    if (s.actor === s.me || s.myStar) return main('pink', key + 'ok', `${cron()}${espera(s.actor === s.me ? 'A mesa está votando' : 'Voto enviado', missing())}`, force('Revelar o resultado'));
    return main('pink', key, `${cron()}<div class="cartona mini" data-key="ct"><small>A cena era</small><b>${esc(s.cena)}</b></div><h2>Qual chute foi o melhor?</h2><div class="opcoes">${(s.guessList || []).map((g) => `<button data-a="mimRadioVote" data-v="${g.id}" ${g.id === s.me ? 'disabled' : ''}>${esc(g.text)}${g.id === s.me ? ' (seu)' : ''}</button>`).join('')}<button data-a="mimRadioVote" data-v="ninguem">Ninguém chegou perto</button></div>`, force('Revelar o resultado'));
  }
  const judges = s.judges || [], juiz = !judges.length || judges.includes(s.me);
  if ((!juiz || !!s.myHit) && !!s.myStar) return main('pink', key + 'ok', `${cron()}${espera('Voto enviado', missing())}`, force('Revelar o resultado'));
  if (!S.mimDraft || S.mimDraft.k !== key) S.mimDraft = { k: key, hit: s.myHit, star: s.myStar };
  const d = S.mimDraft, falta = juiz && !d.hit ? 'Diga se chegou perto' : !d.star ? 'Falta o melhor ator' : '';
  return main('pink', key, `${cron()}<div class="virou"><div><small>Começou assim</small><b>${esc(s.cena)}</b></div><i></i><div class="fimv"><small>E virou</small><b>${esc(s.guess)}</b></div></div>
    ${juiz ? `<h2>Chegou perto?</h2><div class="acoes dois">${[['s', 'Chegou'], ['n', 'Viajou']].map(([v, t]) => `<button class="acao" data-a="mimDraftHit" data-v="${v}" aria-pressed="${d.hit === v}"><b>${t}</b></button>`).join('')}</div>` : '<p class="lead mid">A plateia julga se chegou perto.</p>'}
    <h2>Quem foi o melhor ator?</h2><ul class="crowd vote ${d.star ? 'has' : ''}">${s.chain.filter((i) => i !== s.me && P(i)).map((i, k) => `<li data-key="v${i}" style="--i:${k}"><button data-a="mimDraftStar" data-v="${i}" aria-pressed="${d.star === i}">${orn(P(i))}<span>${nomeF(i)}</span></button></li>`).join('')}</ul>`,
    btn('mimConfirm', falta || 'Votar', falta ? 'disabled' : '') + force('Revelar o resultado'));
}
function mimFim() {
  const s = S.st, key = rkey('mx'), radio = s.modo === 'radio';
  if (S.suspense) return main('night', key + 's', palco(radio ? radioG : mimico('duvida'), radio ? 'O melhor chute foi…' : 'A mesa julgou…', '', 'treme2'));
  const b = s.best[0], g = radio && s.guessList.find((x) => x.id === b);
  return main(s.hit ? 'green' : 'red', key, `<div class="stage tight">${s.hit ? RAYS : ''}${b && P(b) ? `<div class="culpado">${orn(P(b))}</div>` : ''}<h1 class="big pop">${radio ? g ? esc(g.text) : 'Ninguém acertou' : s.hit ? 'Chegou perto!' : 'Perdeu tudo no caminho'}</h1>${s.best.length ? `<p class="lead">${s.best.map(nomeF).join(' e ')}: ${radio ? 'o melhor chute' : 'melhor ator'}</p>` : ''}</div>
    ${radio ? `<div class="cartona mini"><small>A cena era</small><b>${esc(s.cena)}</b></div>` : `<div class="virou"><div><small>Começou assim</small><b>${esc(s.cena)}</b></div><i></i><div class="fimv"><small>E virou</small><b>${esc(s.guess)}</b></div></div>`}${prendaCard()}<h2>Placar</h2>${scores()}`, onward(), 'result');
}

/* ---------- registro de telas, toques e formulários ---------- */
Object.assign(NEW_SCREENS, {
  det_vez: detVez, det_refuta: detRefuta, det_mostra: detMostra, det_final: detFinal, det_fim: detFim,
  pal_prep: palPrep, pal_show: palShow, pal_vota: palVota, pal_fim: palFim,
  esp_arm: espArm, esp_live: espLive, esp_check: espCheck, esp_pesca: espPesca, esp_fim: espFim,
  per_resp: perResp, per_duelo: perDuelo, per_ouro_vota: perOuroVota, per_res: perRes, per_fim: perFim,
  mim_cena: mimCena, mim_passa: mimPassa, mim_atua: mimAtua, mim_chute: mimChute, mim_vota: mimVota, mim_fim: mimFim,
});
// o botão de encerrar a entrevista conta os segundos sozinho
// se o relógio vai acabar com algo escrito no campo, manda o que tiver
setInterval(() => {
  if (typeof S === 'undefined' || !['pal_prep', 'per_resp', 'mim_chute'].includes(S.st?.phase) || restaMs() > 1300) return;
  const f = $('main:not(.bye) form[data-f]'), k = rkey(S.st.phase) + (f?.dataset.k || ''); if (!f || S.mandou === k || ![...f.querySelectorAll('input')].some((i) => i.value.trim())) return;
  S.mandou = k; NEW_FORMS[f.dataset.f]?.(f);
}, 400);
// apito curto para quem está de costas ou de olhos fechados (o iPhone não vibra no navegador)
let apito;
addEventListener('pointerdown', () => { if (typeof S === 'undefined' || S.st?.kind !== 'mimica') return; try { apito ??= new AudioContext(); apito.resume(); } catch { /* sem som */ } }, { passive: true });
function sinal() {
  if (apito?.state !== 'running') return;
  [660, 880].forEach((hz, i) => { const o = apito.createOscillator(), g = apito.createGain(), t = apito.currentTime + i * 0.16; o.frequency.value = hz; o.type = 'triangle'; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.3, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15); o.connect(g).connect(apito.destination); o.start(t); o.stop(t + 0.16); });
}
setInterval(() => { if (typeof S !== 'undefined' && S.st?.phase === 'esp_live' && $('main:not(.bye) [data-a="espDone"][disabled]')) render(); }, 1000);
const ideia = (k, list, falta) => { S[k] ??= Math.floor(Math.random() * 99); return list.length ? list[S[k]++ % list.length] : falta; };
const poe = (id, v) => { const el = $(`main:not(.bye) #${id}`); if (el) el.value = [...v].slice(0, el.maxLength > 0 ? el.maxLength : 64).join(''); };

Object.assign(NEW_ACTS, {
  dtab(d) { buzz(8); dLocal().tab = d.k; },
  dpega(d) { buzz(10); S.arm = null; const D = dLocal(); D.pega[D.tab] = d.v; const falta = dKeys.find((k) => !D.pega[k]); if (falta) D.tab = falta; },
  drisca(d) { if (S.st.seen?.[d.v]) return; buzz(8); const D = dLocal(); D.risco[d.v] = ((D.risco[d.v] || 0) + 1) % 3; store.set('caso', { id: D.id, risco: D.risco }); },
  dmodo() { buzz(12); S.arm = null; const D = dLocal(); D.modo = D.modo ? 0 : 1; },
  detAsk() { const D = dLocal(), p = D.pega; buzz(16); tell({ t: 'detAsk', s: p.s, c: p.c, a: p.a }); D.pega = {}; D.tab = 's'; },
  dacusa() { if (!armed('dacusa')) return; const D = dLocal(), p = D.pega; buzz(24); tell({ t: 'detAccuse', s: p.s, c: p.c, a: p.a }); D.modo = 0; D.pega = {}; },
  dsecmodo() { buzz(12); const D = dLocal(); D.modo = D.modo === 2 ? 0 : 2; D.pega = {}; D.tab = 's'; },
  dsecreta() { const D = dLocal(), p = D.pega; buzz(24); tell({ t: 'detSecreta', s: p.s, c: p.c, a: p.a }); D.modo = 0; D.pega = {}; },
  dacusaja() { if (!armed('dacusaja')) return; const [s, c, a] = S.st.ask?.trio || []; buzz(24); tell({ t: 'detAccuse', s, c, a }); },
  detShow(d) { buzz(16); tell({ t: 'detShow', card: d.v }); },
  detAlibi() { buzz(12); tell({ t: 'detAlibi' }); },
  detNext() { buzz(12); tell({ t: 'detNext' }); },
  palStyle(d) { buzz(12); tell({ t: 'palStyle', style: d.v }); },
  palArt(d) { buzz(10); S.palArt = { k: rkey('pp'), a: d.v }; },
  palArt2(d) { buzz(10); S.palArt2 = { k: rkey('pp'), a: d.v }; },
  palIdea() {
    buzz(10);
    const role = S.st.role || 'prova', i = () => ideia('palIdea', S.st.ideas || [], 'Confia no processo');
    if (role === 'grafico') { poe('p_t1', i()); poe('p_b1', 'Preguiça'); poe('p_b2', 'Café frio'); poe('p_b3', 'Milagre'); } else if (role === 'depoimento') { poe('p_t1', i()); poe('p_t2', 'Dona Creuza, 82 anos'); } else if (role === 'passos') { poe('p_b1', i()); poe('p_b2', i()); poe('p_b3', 'Ficar rico'); } else if (role === 'prova') poe('pc', i());
    else { poe('p_t1', i()); poe('p_t2', i()); }
  },
  palNext() { buzz(12); tell({ t: 'palNext' }); },
  palDraftRate(d) { buzz(10); if (S.palDraft) S.palDraft.rate = Number(d.v); },
  palDraftBest(d) { buzz(10); if (S.palDraft) S.palDraft.best = Number(d.v); },
  palConfirm() { const d = S.palDraft; if (d && d.rate !== null && d.best !== null) { buzz(16); tell({ t: 'palVote', rate: d.rate, best: d.best }); } },
  espArm(d) { buzz(14); tell({ t: 'espArm', v: Number(d.v) }); },
  espBet(d) { buzz(14); tell({ t: 'espBet', bet: d.v }); },
  espSus() { buzz(18); tell({ t: 'espBet', sus: true }); },
  espBomb() { buzz(20); tell({ t: 'espBet', bomb: true }); },
  espDone() { buzz(16); tell({ t: 'espDone' }); },
  espCheck(d) { buzz(14); tell({ t: 'espCheck', v: d.v }); },
  espFish(d) { buzz(18); tell({ t: 'espFish', w: d.v }); },
  perIdea() { buzz(10); poe('pt', ideia('perIdea', S.st.ideas || [], 'Foi o cachorro')); },
  perVote(d) { buzz(14); tell({ t: 'perVote', v: Number(d.v) }); },
  perOuroVote(d) { buzz(14); tell({ t: 'perVote', id: d.v }); },
  mimSwap() { buzz(12); tell({ t: 'mimSwap' }); },
  mimGo() { buzz(16); tell({ t: 'mimGo' }); },
  mimRadioVote(d) { buzz(14); tell({ t: 'mimVote', star: d.v }); },
  mimDraftHit(d) { buzz(10); if (S.mimDraft) S.mimDraft.hit = d.v; },
  mimDraftStar(d) { buzz(10); if (S.mimDraft) S.mimDraft.star = d.v; },
  mimConfirm() { const d = S.mimDraft; if (d?.star) { buzz(16); tell({ t: 'mimVote', hit: d.hit, star: d.star }); } },
});

NEW_FORMS.palSlide = (f) => {
  const role = f.dataset.role || 'prova', el = (id) => $('#' + id, f), val = (id) => (el(id)?.value || '').trim(), s = S.st, key = rkey('pp');
  const art = S.palArt?.k === key ? S.palArt.a : s.opts[0], art2 = S.palArt2?.k === key ? S.palArt2.a : s.opts[1] || s.opts[0];
  const pede = { capa: ['p_t1'], grafico: ['p_t1', 'p_b1', 'p_b2'], antes_depois: ['p_t1', 'p_t2'], depoimento: ['p_t1'], passos: ['p_b1', 'p_b2'], prova: ['pc'] }[role];
  const falta = pede.find((id) => !val(id)); if (falta) return need(el(falta), 'Falta preencher este campo.');
  document.activeElement?.blur();
  const m = { t: 'palSlide', t1: val('p_t1'), t2: val('p_t2'), b1: val('p_b1'), b2: val('p_b2'), b3: val('p_b3'), cap: val('pc'), art, art2 };
  tell(Object.fromEntries(Object.entries(m).filter(([k, v]) => v && (!k.startsWith('art') || ['prova', 'antes_depois'].includes(role)))));
};
NEW_FORMS.perAns = (f) => { const el = $('#pt', f), text = el.value.trim(); if (!text) return need(el, 'Escreva sua resposta.'); el.blur(); tell({ t: 'perAns', k: Number(f.dataset.k), text }); };
NEW_FORMS.mimGuess = (f) => { const el = $('#mt', f), text = el.value.trim(); if (!text) return need(el, 'Escreva o que você acha que era.'); el.blur(); tell({ t: 'mimGuess', text }); };

/* ---------- tutoriais ---------- */
const tSlide = (k, x, y, w) => slideSvg(k).replace('class="sart"', `x="${x}" y="${y}" width="${w}" height="${(w * 0.6875).toFixed(1)}"`);
const tCarta = (cx, y, art) => tBox(cx - 34, y, 68, 84, '#fff', 10) + art(cx, y); // carta com desenho
const tVerso = (cx, y) => tBox(cx - 34, y, 68, 84, '#d3222a', 10) + tText('?', cx, y + 58, 48, '#ffc83d');
const TRIO = [(cx, y) => tDoll({ g: 'm', av: 3, skin: '', name: '' }, cx - 31, y + 8, 62), (cx, y) => tArt(portaG, cx - 40, y + 8, 0.49), (cx, y) => tArt(panetoneG, cx - 37, y + 10, 0.46)], CRIME = [TRIO[0], TRIO[1], (cx, y) => tArt(frigiG, cx - 34, y + 10, 0.43)];
const tEnvelope = (cx, y) => `${tBox(cx - 82, y, 164, 88, '#ffc83d', 8)}<path d="M${cx - 80} ${y + 4}l80 50 80-50" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="${cx}" cy="${y + 54}" r="13" fill="#d3222a" stroke="${INK}" stroke-width="4"/>`;
const tTela = (y, h, body) => `${tBox(28, y, 264, h, '#fff', 8)}${body}${tBox(18, y - 8, 284, 16, '#ff5a4d', 6)}`;
const tX = (cx, y) => `<circle cx="${cx}" cy="${y}" r="24" fill="#d3222a" stroke="${INK}" stroke-width="4"/><path d="M${cx - 9} ${y - 9}l18 18M${cx + 9} ${y - 9}l-18 18" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`;
const tStar = (cx, cy, k = 1) => `<path transform="translate(${cx - 20 * k} ${cy - 20 * k}) scale(${k})" d="M20 3l5.200 10.800 11.800 1.600-8.600 8.200 2.100 11.700L20 29.600 9.500 35.300l2.100-11.700L3 15.400l11.800-1.600z" fill="#ffc83d" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
const tPapel = (cx, y, l, c = '#fff') => { const f = [].concat(l); return tBox(cx - 68, y, 136, 24 + f.length * 28, c, 12) + f.map((t, i) => tText(t, cx, y + 34 + i * 28, 23)).join(''); };
// quem está de costas: só a nuca do boneco
const tCostas = (p, x, y, w) => { const k = w / 80; return `${tDoll(p, x, y, w)}<g transform="translate(${x} ${y}) scale(${k})"><path d="M20 38q0-22 20-22t20 22q0 22-20 23-20-1-20-23z" fill="#5a3a22" stroke="${INK}" stroke-width="3"/></g>`; };
const tGesto = (x, y) => `<path d="M${x} ${y}l-14-12M${x - 6} ${y + 24}h-18M${x + 104} ${y}l14-12M${x + 110} ${y + 24}h18" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;

Object.assign(NEW_TUT, {
  detetive: (c) => [
    ['sky', 'O jogo esconde três cartas: quem, onde e arma.', `${[60, 160, 260].map((x, i) => tG('tdrop', 1900 + i * 350, tVerso(x, 34) + tText(['Quem', 'Onde', 'Arma'][i], x, 26, 24), `--x:${160 - x}px;--y:98px`)).join('')}${[100, 160, 220].map((x, i) => tPop(2350 + i * 350, tVerso(x, 62 + (i % 2 ? -10 : 0)))).join('')}${tG('thop', 3300, tEnvelope(160, 118))}${tRow(c)}`],
    ['pink', 'Carta na sua mão não é do crime. Já vem riscada.', `${tDoll(c[0], 92, 0, 132)}${[100, 220].map((x, i) => tFly(300 + i * 300, 0, 80, tCarta(x, 168, TRIO[i + 1])) + tPop(1300 + i * 400, tX(x + 30, 172))).join('')}`],
    ['yellow', 'Na sua vez, dê um palpite com as três.', `${tDoll(c[0], 100, 164, 120)}${[60, 160, 260].map((x, i) => tFly(400 + i * 600, 160 - x, 130, tCarta(x, 38, TRIO[i])) + tPop(700 + i * 600, tText(['Quem', 'Onde', 'Arma'][i], x, 28, 26))).join('')}${tDoll(c[1], 6, 222, 70)}${tDoll(c[2], 244, 222, 70)}`],
    ['pink', 'Quem tem uma delas mostra só a você, com um álibi.', `${tPop(1500, tSay(176, 6, 276, 'Eu tava na missa!', 252))}${tDoll(c[0], 6, 112, 116)}${tDoll(c[1], 200, 112, 116)}${tFly(500, 100, 0, `<g transform="rotate(-6 160 140)">${tCarta(156, 96, TRIO[2])}</g>`)}${tDoll(c[2], 92, 232, 60)}${tDoll(c[3], 168, 232, 60)}${tPop(1000, tText('?', 160, 262, 34))}`],
    ['green', 'Acusou certo, vence. Errou, perde uma vez.', `${[80, 160, 240].map((x, i) => tFly(300 + i * 250, 160 - x, 90, tCarta(x, 4, CRIME[i]))).join('')}${tEnvelope(160, 78)}${tG('thop', 1300, tDoll(c[0], 24, 178, 108))}${tPop(1500, tPts(140, 200, '+4'))}${tDoll(c[1], 188, 184, 102)}${tPop(2100, tX(292, 206))}`],
  ],
  palestra: (c) => [
    ['yellow', 'A mesa monta os slides em segredo.', `${tDoll(c[0], 8, 92, 116)}${tPop(200, tText('?', 66, 78, 60))}${['grafico_cai', 'pato_terno', 'pizza_abacaxi'].map((k, i) => tFly(500 + i * 550, [-10, 40, 90][i], 170, `<g transform="rotate(${[-7, 5, -2][i]} 220 86)">${tBox(144 + i * 4, 24 + i * 24, 144, 102, '#fff', 12)}${tSlide(k, 150 + i * 4, 30 + i * 24, 132)}</g>`)).join('')}${[1, 2, 3].map((k, i) => tDoll(c[k], 126 + i * 64, 228, 62)).join('')}`],
    ['red', 'Eles aparecem um a um, sem aviso.', `${tTela(16, 160, `${tSlide('grafico_cai', 50, 22, 220)}`)}${tG('tfly', 1500, tBox(28, 16, 264, 160, '#fff', 8) + tSlide('pato_terno', 50, 22, 220) + tBox(18, 8, 284, 16, '#ff5a4d', 6), '--x:0px;--y:-150px')}${tG('thop', 1700, tDoll(c[0], 108, 186, 104))}`],
    ['sky', 'Explique tudo no seu estilo secreto.', `${tTela(12, 112, tSlide('pato_terno', 90, 18, 146))}${tDoll(c[0], 4, 176, 108)}${tPop(500, tSay(196, 138, 236, 'Irmãos, o pato!', 104))}${tPop(1100, `${tText('Estilo secreto:', 212, 224, 25)}${tCard(212, 232, 184, 'Pastor', '#ffc83d')}`)}`],
    ['green', 'A mesa dá nota e escolhe o melhor slide.', `${[0, 1, 2, 3, 4].map((i) => tPop(300 + i * 260, tStar(48 + i * 56, 32, 1.3))).join('')}${tG('thop', 1700, tDoll(c[0], 10, 74, 126))}${tPop(1800, tPts(144, 96, '+5'))}${tPop(2300, `${tBox(174, 106, 132, 94, '#fff', 12)}${tSlide('pato_terno', 180, 112, 120)}`)}${[1, 2, 3].map((k, i) => tDoll(c[k], [30, 122, 210][i], 220, 72)).join('')}${tPop(2800, tPts(294, 226, '+3'))}`],
  ],
  especialista: (c) => [
    ['pink', 'A plateia escolhe a palavra-armadilha.', `${['Sogra', 'Cimento', 'Pavê'].map((w, i) => tG(i === 1 ? 'tpress' : '', 1900, tCard(160, 6 + i * 54, 224, w, i === 1 ? '#ffc83d' : '#fff'))).join('')}${tCostas(c[0], 7, 226, 66)}${[1, 2, 3].map((k) => tDoll(c[k], TX[k] - 33, 226, 66)).join('')}${[1, 2, 3].map((k, i) => tFly(700 + i * 300, 0, 60, tVote([128, 204, 280][i] - 4, 178))).join('')}`],
    ['sky', 'O especialista encaixa a palavra sem dar na cara.', `${tPop(300, tSay(110, 4, 206, 'E o amor?', 56))}${tPop(1100, tSay(182, 74, 268, 'É tipo cimento…', 258, '#ffc83d'))}${tDoll(c[1], 0, 152, 108)}${tDoll(c[0], 212, 152, 108)}${tArt(`<g>${dG(`${dP('M88 90h24l-6 100H94z', DK)}<circle cx="100" cy="62" r="34" fill="#c7cdd6"/>${dL('M70 50q30 16 60 0M68 74q32 14 64 0', '#8a9aa6', 5)}`, 6)}</g>`, 90, 144, 0.7)}${tDoll(c[2], 106, 254, 46)}${tDoll(c[3], 166, 254, 46)}`],
    ['yellow', 'O entrevistador procura a palavra entre 8.', `${['Boleto', 'Pagode', 'Chinelo', 'Cimento', 'Farofa', 'Sogra', 'Uber', 'Queijo'].map((w, i) => { const x = i % 2 ? 240 : 80, y = 2 + (i >> 1) * 46; return tBox(x - 74, y, 148, 40, '#fff') + (i === 3 ? tPop(2300, tBox(x - 74, y, 148, 40, '#ffc83d')) : '') + tText(w, x, y + 29, 24); }).join('')}${tDoll(c[1], 24, 194, 100)}${tG('tfly', 900, tArt(anzolSo, 268, 24, 0.44), '--x:-170px;--y:20px')}`],
    ['green', 'Achou, ganha o entrevistador. Passou, o especialista.', `${tBox(4, 4, 150, 292, '#ff9dba', 20)}${tBox(166, 4, 150, 292, '#ffc83d', 20)}${tText('Achou', 79, 42, 28)}${tText('Passou', 241, 42, 28)}${tArt(anzolG, 24, 57, 0.5)}${tPop(700, tCard(79, 142, 128, 'Cimento').replace(/font-size="28"/, 'font-size="25"'))}${tArt(anzolSo, 197, 57, 0.5)}${tPop(1100, tText('Ufa!', 241, 176, 34))}${tDoll(c[1], 30, 192, 88)}${tDoll(c[0], 192, 192, 88)}${tPop(1500, tPts(122, 206, '+3'))}${tPop(1900, tPts(286, 206, '+3'))}`],
  ],
  perolas: (c) => [
    ['pink', 'Duas pessoas respondem à mesma pergunta.', `${tPop(200, `${tBox(10, 4, 300, 92, '#fff', 18)}${tText('Pior frase para ouvir', 160, 42, 25)}${tText('do dentista', 160, 76, 25)}`)}${tDoll(c[0], 14, 134, 116)}${tDoll(c[1], 190, 134, 116)}${[72, 248].map((x, i) => tPop(900 + i * 500, `${tBox(x - 44, 224, 88, 62, i ? '#8fd0f0' : '#ffc83d', 8)}<path d="M${x - 28} 244h56M${x - 28} 262h36" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`)).join('')}`],
    ['sky', 'As respostas duelam e a mesa vota.', `${tFly(300, -170, 0, tPapel(76, 26, ['“Ops!”', 'e saiu', 'correndo'], '#ffc83d'))}${tFly(300, 170, 0, tPapel(244, 26, ['“Era o', 'outro', 'dente”'], '#fff'))}${tPop(1000, tPts(160, 78, 'x'))}${tRow(c)}${[[200, 50], [280, 102]].map(([x, to], i) => tFly(1500 + i * 280, x - to, 60, tVote(to, 150))).join('')}`],
    ['green', 'Todos votaram na mesma? Lavada, mais 2 pontos!', `${tG('tfall', 1300, tPapel(250, 20, ['“Era o', 'outro', 'dente”']))}${tPapel(84, 20, ['“Ops!”', 'e saiu', 'correndo'], '#ffc83d')}${[0, 1].map((i) => tPop(300 + i * 350, tVote(56 + i * 56, 140))).join('')}${tPop(1900, `<g transform="rotate(-6 214 92)">${tBox(148, 56, 156, 64, '#ff5a4d', 14)}${tText('Lavada!', 226, 99, 32, '#fff')}</g>`)}${tG('thop', 2100, tDoll(c[0], 100, 176, 114))}${tPop(2400, tPts(232, 206, '+4'))}`],
    ['yellow', 'Na última rodada, todos respondem e vale o dobro.', `${tFly(300, 0, -90, `<g>${tArt(ostraSo, 76, 0, 0.86)}<circle cx="162" cy="88" r="36" fill="#ffc83d" stroke="${INK}" stroke-width="6"/>${tText('x2', 161, 100, 34)}</g>`)}${tRow(c)}${TX.map((x, i) => tFly(1100 + i * 220, 0, 50, `${tBox(x - 26, 196, 52, 34, '#fff', 6)}<path d="M${x - 14} 208h28M${x - 14} 219h18" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`)).join('')}`],
  ],
  mimica: (c, cfg) => cfg.mimModo === 'som' ? [
    ['yellow', 'Uma pessoa vê a cena e só pode fazer barulhos.', `${tDoll(c[0], 6, 130, 136)}${tPop(300, tBox(160, 60, 148, 150, '#fff', 14) + tArt(ninjaG, 164, 66, 0.88))}${tPop(1000, tSay(110, 24, 200, 'Tchá! Splash!', 80).replace(/font-size="28"/, 'font-size="25"'))}`],
    ['night', 'Todos os outros ficam de olhos fechados.', `${tG('thop', 500, tArt(mimico('ouvido'), 72, 8, 0.88))}${[0, 1].map((i) => tPop(700 + i * 400, `<path d="M${i ? 262 : 58} 70q${i ? 24 : -24} 30 0 60M${i ? 280 : 40} 52q${i ? 40 : -40} 48 0 96" fill="none" stroke="#ffc83d" stroke-width="7" stroke-linecap="round"/>`)).join('')}${tRow(c)}`],
    ['pink', 'Cada um escreve o que ouviu.', `${tDoll(c[1], 6, 190, 92)}${tDoll(c[2], 114, 190, 92)}${tDoll(c[3], 222, 190, 92)}${tPop(400, tCard(160, 8, 280, 'Ninja no banho?'))}${tPop(1000, tCard(160, 64, 260, 'Gato na pia?', '#ffc83d'))}${tPop(1600, tCard(160, 120, 280, 'Karatê na chuva?').replace(/font-size="28"/, 'font-size="26"'))}`],
    ['green', 'O melhor chute ganha 3. O ator ganha 2.', `${tArt(ninjaG, 92, 0, 0.84)}${tG('thop', 700, tDoll(c[1], 18, 140, 124))}${tPop(1000, tPts(142, 156, '+3'))}${tDoll(c[0], 190, 160, 104)}${tPop(1500, tPts(292, 170, '+2'))}`],
  ] : [
    ['yellow', 'Só a primeira pessoa vê a cena.', `${tDoll(c[0], 0, 110, 140)}${tPop(300, tBox(148, 16, 160, 150, '#fff', 14) + tArt(padreG, 164, 22, 0.8) + tText('Padre', 228, 158, 26))}${[1, 2, 3].map((k, i) => tCostas(c[k], 134 + i * 62, 218, 60)).join('')}`],
    ['red', 'Ela faz a mímica só para a próxima.', `${tG('thop', 400, tG('thop', 1500, tDoll(c[0], 26, 56, 118)))}${tPop(300, tGesto(34, 110))}${tG('thop', 900, `<g transform="translate(85 146)">${dG(`${dP('M-3 40q-16-2-16-20l12-30q3-6 5 0l-1 50zM3 40q16-2 16-20L7-10q-3-6-5 0z', (SKIN[lookOf(c[0])[0]] || '#e8a272'))}`, 4)}</g>`)}${tDoll(c[1], 186, 56, 118)}${tCostas(c[2], 86, 216, 70)}${tCostas(c[3], 166, 216, 70)}${tPop(900, tArt(relogioG, 126, -8, 0.45))}`],
    ['sky', 'E assim vai. A última pessoa chuta o que era.', `${[0, 1, 2].map((i) => tPop(300 + i * 500, `<path d="M${TX[i] + 24} 184q16-22 34-2m0-14v16h-16" fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`)).join('')}${tRow(c, 200)}${tPop(200, tArt(padreG, -10, 78, 0.6))}${tPop(1900, tArt(ninjaG, 226, 78, 0.6))}${tPop(2300, tSay(170, 4, 290, 'Ninja no banho?!', 282))}`],
    ['green', 'Vejam no que virou e votem no melhor ator.', `${tPop(200, tBox(8, 20, 122, 128, '#fff', 14) + tArt(padreG, 10, 24, 0.74))}${tPop(1000, tArrow(160, 84, 90))}${tPop(1600, tBox(190, 20, 122, 128, '#ffc83d', 14) + tArt(ninjaG, 192, 24, 0.74))}${tG('thop', 2500, tDoll(c[1], 108, 178, 104))}${tDoll(c[2], 6, 220, 74)}${tDoll(c[3], 240, 220, 74)}${[[42, 118], [278, 166]].map(([x, to], i) => tFly(1700 + i * 300, x - to, 40, tVote(to, 160))).join('')}${tPop(2900, tPts(234, 200, '+2'))}`],
  ],
});
