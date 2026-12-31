'use strict';
/* Retrospectiva da noite: o servidor escolhe os cartões e a tela atual; aqui ficam os textos e o desenho. */
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const secs = (n) => `${String(n).replace('.', ',')} s`;
const nx = (n) => plural(n, 'vez', 'vezes');
const any = (l, t) => l[(t || 0) % l.length]; // o servidor manda "t": a mesma variação em todos os celulares
// prêmio: [cor, títulos, frases]; m = mais de uma pessoa
const PRIZE = {
  craque: ['yellow', ['Craque da noite', 'Quem mandou na mesa', 'Fora de série', 'Coleção de pontos'], [(n) => `${plural(n, 'ponto', 'pontos')} somando tudo`, (n, m) => `${m ? 'Fizeram' : 'Fez'} ${plural(n, 'ponto', 'pontos')} e ninguém alcançou`, (n) => `${plural(n, 'ponto', 'pontos')}. Alguém pare essa máquina`]],
  olho: ['green', ['Olho de águia', 'Não deixa passar nada', 'Detetive de sofá'], [(n, m, of) => `${plural(n, 'acerto', 'acertos')}${of ? ` em ${plural(of, 'chute', 'chutes')}` : ''}`, (n) => `Acertou ${nx(n)}. Sorte é que não é`]],
  mosca: ['sky', ['Mira perfeita', 'Na mosca de novo', 'Lê pensamentos'], [(n) => `${plural(n, 'nota', 'notas')} na mosca`, (n) => `Cravou a nota ${nx(n)}`]],
  pensador: ['sky', ['Cabeça pensante', 'Sem pressa nenhuma', 'A mesa que espere'], [(n) => `${secs(n)} para responder, em média`, (n) => `Média de ${secs(n)} por resposta. Deu tempo de pegar um café`]],
  gatilho: ['red', ['Dedo no gatilho', 'Nem leu, já respondeu', 'Relâmpago'], [(n) => `${secs(n)} para responder, em média`, (n) => `Média de ${secs(n)}. Piscou, perdeu`]],
  mentiroso: ['red', ['Mentira profissional', 'Cara de santo', 'Merece um Oscar'], [(n, m) => `${m ? 'Escaparam' : 'Escapou'} ${nx(n)} como impostor`, (n) => `${nx(n)} impostor, e ninguém percebeu`]],
  suspeito: ['pink', ['Sempre sob suspeita', 'Culpa até provar o contrário', 'A mesa não perdoa'], [(n) => `${plural(n, 'acusação', 'acusações')} no Impostor`, (n) => `Levou ${plural(n, 'dedo apontado', 'dedos apontados')} na cara`]],
  cara: ['yellow', ['A cara da mesa', 'Unanimidade', 'Todo mundo pensou igual'], [(n) => `${plural(n, 'voto', 'votos')} no Mais Provável`, (n) => `Lembrança da mesa ${nx(n)}`]],
  viveu: ['green', ['Já viveu de tudo', 'Tem história para contar', 'Currículo extenso'], [(n) => `${nx(n)} “eu já” no Eu Nunca`, (n) => `Confessou ${nx(n)}. E a gente acreditou`]],
  onda: ['sky', ['Na onda da mesa', 'Voz do povo', 'Combina com todo mundo'], [(n) => `${nx(n)} com a maioria`, (n) => `Votou igual à mesa ${nx(n)}`]],
  contra: ['red', ['Do contra', 'Opinião não se discute', 'Remando sozinho'], [(n) => `${nx(n)} com a minoria, sem medo`, (n) => `Discordou da mesa ${nx(n)} e dormiu em paz`]],
  ideias: ['pink', ['Fonte de ideias', 'Roteirista da noite', 'Mente fértil'], [(n) => `${plural(n, 'tema sorteado', 'temas sorteados')}`, (n) => `${plural(n, 'ideia virou', 'ideias viraram')} rodada`]],
  artilharia: ['yellow', ['Artilharia pesada', 'Braço de aço', 'Terror da mesa'], [(n) => `${plural(n, 'arremesso', 'arremessos')}`, (n) => `Jogou coisa nos outros ${nx(n)}`]],
  alvo: ['pink', ['Alvo preferido', 'Ímã de pancada', 'Precisa de um guarda-chuva'], [(n) => `${plural(n, 'pancada recebida', 'pancadas recebidas')}`, (n) => `Levou ${plural(n, 'coisa', 'coisas')} na cara e continuou sorrindo`]],
  primeiro: ['green', ['Sabe muito bem quem é', 'Autoconhecimento em dia'], [(n, m) => `${m ? 'Descobriram' : 'Descobriu'} o personagem antes de todo mundo${n > 1 ? `, ${nx(n)}` : ''}`]],
  pagador: ['red', ['Prendas em dia', 'Palavra é palavra', 'Pagou tudo'], [(n) => `${plural(n, 'prenda paga', 'prendas pagas')}`, (n) => `Encarou ${plural(n, 'prenda', 'prendas')} sem reclamar. Quase`]],
  anjo: ['sky', ['Anjo da guarda', 'Plantão 24 horas', 'Hoje não, assassino'], [(n) => `Salvou ${plural(n, 'vida', 'vidas')} no Cidade Dorme`]],
  faro: ['green', ['Faro de detetive', 'Achou o culpado', 'Caso encerrado'], [(n) => `Descobriu alguém do bando ${nx(n)}`]],
  bando: ['red', ['Terror da cidade', 'Dormiu tranquilo', 'O crime compensou'], [(n) => `Venceu ${nx(n)} pelo bando`]],
  duro: ['yellow', ['Duro na queda', 'Sobreviveu a tudo', 'Ninguém derruba'], [(n) => `Chegou ao fim com vida ${nx(n)} no Cidade Dorme`]],
  cova: ['pink', ['Primeira vítima', 'Nem deu tempo de dormir', 'Azar tem nome'], [(n) => `Foi quem saiu primeiro ${nx(n)} no Cidade Dorme`]],
  arte: ['pink', ['Artista da mesa', 'Já pode expor', 'Traço de gênio'], [(n) => `${plural(n, 'voto', 'votos')} nos desenhos`]],
  lingua: ['red', ['Ninguém reconheceu', 'Mistério ambulante'], [(n) => `Respondeu e enganou a mesa ${nx(n)}`]],
  golpista: ['red', ['Manda na cidade', 'Chefe da máfia', 'Deu o golpe'], [(n, m) => `${m ? 'Venceram' : 'Venceu'} ${nx(n)} no Golpe de Estado`]],
  bufao: ['yellow', ['O bobo riu por último', 'Enganou todo mundo'], [(n) => `Fez a mesa votar errado ${nx(n)}`]],
};
// cartão de cada pessoa: [títulos, frases]
const BADGE = {
  vitorias: [['Gosto de vitória', 'Coleciona troféus', 'Veio para ganhar'], [(n) => `${plural(n, 'partida vencida', 'partidas vencidas')}`]],
  escapou: [['Cara de paisagem', 'Mente que nem sente', 'Sangue frio'], [(n) => `escapou ${nx(n)} como impostor`]],
  pego: [['Coração transparente', 'Não sabe mentir', 'O rosto entregou'], [(n) => `foi impostor e a mesa leu tudo no rosto${n > 1 ? `, ${nx(n)}` : ''}`]],
  mosca: [['Mira calibrada', 'Nota dez em notas'], [(n) => `${plural(n, 'nota', 'notas')} na mosca`]],
  primeiro: [['Autoconhecimento em dia', 'Se olhou no espelho'], [() => 'descobriu primeiro quem era']],
  ultimo: [['Mistério até o fim', 'Crise de identidade'], [() => 'ninguém guardou o personagem por tanto tempo']],
  acertos: [['Faro fino', 'Intuição afiada', 'Chuta bem'], [(n) => `${plural(n, 'acerto', 'acertos')}`]],
  temas: [['Cabeça criativa', 'Fábrica de temas', 'Inventor da mesa'], [(n) => `${plural(n, 'tema sorteado', 'temas sorteados')}`]],
  ja: [['Vida bem vivida', 'Sem arrependimentos', 'Livro aberto'], [(n) => `${plural(n, 'resposta', 'respostas')} “eu já”`]],
  provavel: [['Fama reconhecida', 'Lembrança certa', 'Todo mundo apontou'], [(n) => `${plural(n, 'voto', 'votos')} no Mais Provável`]],
  minoria: [['Opinião própria', 'Pensa diferente', 'Fora da curva'], [(n) => `${nx(n)} com a minoria`]],
  maioria: [['Sintonia com a mesa', 'Termômetro da turma', 'Fala por todos'], [(n) => `${nx(n)} com a maioria`]],
  suspeito: [['Presença que chama atenção', 'Jeito de culpado', 'Eu juro que não fui eu'], [(n) => `${plural(n, 'acusação', 'acusações')} no Impostor`]],
  prendas: [['Palavra cumprida', 'Coragem comprovada', 'Topa tudo'], [(n) => `${plural(n, 'prenda paga', 'prendas pagas')}`]],
  jogou: [['Braço solto', 'Pontaria duvidosa', 'Não larga o tomate'], [(n) => `${plural(n, 'arremesso', 'arremessos')}`]],
  recebeu: [['Para-raios da mesa', 'Levou e não reclamou', 'Capacete recomendado'], [(n) => `${plural(n, 'pancada recebida', 'pancadas recebidas')}`]],
  pontos: [['Ponto a ponto', 'Devagar e sempre', 'De grão em grão'], [(n) => `${plural(n, 'ponto', 'pontos')}`]],
  rodadas: [['Presença garantida', 'Não perdeu uma', 'Firme na cadeira'], [(n) => `${plural(n, 'rodada', 'rodadas')} na mesa`]],
  salvou: [['Mãos de anjo', 'Salvou a pele de alguém'], [(n) => `${plural(n, 'vida salva', 'vidas salvas')} no Cidade Dorme`]],
  achou: [['Olho clínico', 'Lupa na mão'], [(n) => `achou alguém do bando ${nx(n)}`]],
  bando: [['Doce por fora', 'Cuidado com essa pessoa'], [(n) => `venceu ${nx(n)} pelo bando`]],
  vivo: [['Sete vidas', 'Casca grossa'], [(n) => `chegou ao fim com vida ${nx(n)}`]],
  cedo: [['Dormiu e não acordou', 'Saiu cedo da festa'], [(n) => `foi a primeira baixa ${nx(n)} no Cidade Dorme`]],
  bobo: [['Bobo só no nome', 'Riu por último'], [(n) => `venceu como bobo da corte ${nx(n)}`]],
  arte: [['Mão de artista', 'Rabisco premiado'], [(n) => `${plural(n, 'voto', 'votos')} nos desenhos`]],
  enganou: [['Caixinha de surpresas', 'Quem diria'], [(n) => `enganou a mesa com uma resposta ${nx(n)}`]],
  golpes: [['Poder nas mãos', 'Ninguém segura', 'Saiu na Gazeta'], [(n) => `venceu ${nx(n)} no Golpe de Estado`]],
  energia: [['Energia da mesa', 'Alma da festa', 'Presença ilustre'], [() => 'a noite não seria a mesma sem essa presença']],
};
const badgeOf = (q) => [any(BADGE[q.k][0], q.t), any(BADGE[q.k][1], q.t)(q.n)];
const OPEN = ['A noite de vocês', 'E a noite continua', 'Ainda tem mais', 'Vocês não param', 'Madrugada adentro'];
const FACT = { // curiosidades no cartão da pessoa
  jogo: (k, n) => [GAMES[k]?.art, 'Melhor jogo', `${GAMES[k]?.name}, ${plural(n, 'ponto', 'pontos')}`],
  obj: (k, n) => [thingArt(thing(k)), 'O que mais jogou', `${THROWS[thing(k)].name}, ${n}x`],
  alvo: (k, n) => [orn(P(k)), 'Alvo favorito', `${k === S.st.me ? 'Você' : P(k).name}, ${n}x`],
  titulo: (k, n) => ['', 'Título da mesa', `Mais provável de ${n}`],
  taca: (k, n) => ['', 'Partidas vencidas', String(n)],
  rodadas: (k, n) => ['', 'Rodadas na mesa', String(n)],
};
const factList = (f) => f?.length ? `<ul class="rwbits">${f.map(([k, a, n], i) => { const [art, label, text] = FACT[k](a, n); return `<li style="--i:${i}">${art || ''}<div><small>${label}</small><b>${esc(text)}</b></div></li>`; }).join('')}</ul>` : '';
const REW_TONES = ['pink', 'green', 'yellow', 'red', 'sky'];
const rewTone = (c, i) => PRIZE[c.k]?.[0] || (c.k === 'abre' ? 'red' : c.k === 'roteiro' ? 'green' : c.k === 'rixa' ? 'red' : c.k === 'arsenal' ? 'yellow' : c.k === 'fim' ? 'sky' : REW_TONES[i % 5]);
const rewTell = (go) => tell({ t: 'rewind', go });
const REW_ACTS = {
  rewind() { S.menu = false; rewTell('open'); },
  rewgo(d) { const w = S.st.rew; if (w) rewTell(Math.min(w.cards.length - 1, Math.max(0, w.i + Number(d.v)))); },
  rewpause() { rewTell('pause'); },
  rewclose() { rewTell('close'); },
  rewsave() { saveCard(); },
};
const rewBtn = () => S.st.canRew && isHost() ? '<button class="btn alt rwopen" data-key="rwopen" data-a="rewind">Ver a retrospectiva da noite</button>' : '';

// chamada a cada estado novo: fecha o que estiver por cima e comemora a troca de tela
function rewound(prev, m) {
  if (!m.rew) return;
  if (!prev?.rew) { S.menu = S.closet = S.shelf = S.hold = false; }
  if (prev && prev.rew?.i === m.rew.i) return;
  const c = m.rew.cards[m.rew.i], i = m.rew.i;
  buzz(20);
  setTimeout(() => {
    if (S.st?.rew?.i !== i || document.hidden) return;
    if (c.k === 'craque' || c.k === 'fim') confetti(160); else if (c.k !== 'gente' || c.who.length === 1) sparks(innerWidth / 2, innerHeight * 0.36, 30);
  }, 650);
}

function rewind() {
  const s = S.st, w = s.rew, c = w.cards[w.i], n = w.cards.length, last = w.i === n - 1, boss = isHost(), tone = rewTone(c, w.i);
  const steps = `<div class="rwbar" data-key="bar" aria-hidden="true">${w.cards.map((_, i) => `<i data-key="${i === w.i ? `on${w.at}` : `st${i}`}" class="${i < w.i ? 'past' : i === w.i ? (w.auto && !last ? 'now' : 'past') : ''}"></i>`).join('')}</div>`;
  const names = (ids) => ids.map(you).join(ids.length > 2 ? ', ' : ' e ').replace(/, ([^,]*)$/, ' e $1');
  let body;
  if (c.k === 'abre') {
    const t = c.night, time = t.min < 60 ? [t.min || 1, t.min > 1 ? 'minutos juntos' : 'minuto juntos'] : [`${Math.floor(t.min / 60)}h${String(t.min % 60).padStart(2, '0')}`, 'de sala aberta'];
    const facts = [[t.partidas, t.partidas === 1 ? 'partida' : 'partidas'], [t.rodadas || 0, t.rodadas === 1 ? 'rodada' : 'rodadas'], time, [t.votos || 0, t.votos === 1 ? 'voto secreto' : 'votos secretos']];
    body = `<h1 class="big">${any(OPEN, c.t)}</h1>${c.novas ? `<p class="rwnew"><b>+${c.novas}</b> ${c.novas === 1 ? 'rodada' : 'rodadas'} desde a última retrospectiva</p>` : ''}<div class="rwall ${s.players.length > 10 ? 'many' : ''}">${s.players.map((p, i) => `<i style="--i:${i}">${orn(p)}</i>`).join('')}</div>
      <ul class="rwfacts">${facts.map(([a, b], i) => `<li style="--i:${i}"><b>${a}</b><span>${b}</span></li>`).join('')}</ul>`;
  } else if (c.k === 'gente') {
    body = c.who.length === 1 ? rewOne([c.who[0].id], ...badgeOf(c.who[0]), w.i, factList(c.who[0].f))
      : `<h1 class="big">E teve também</h1><ul class="rwfour">${c.who.map((q, i) => `<li style="--i:${i}">${orn(P(q.id))}<div><b>${you(q.id)}</b><strong>${badgeOf(q)[0]}</strong><span>${badgeOf(q)[1]}</span></div></li>`).join('')}</ul>`;
  } else if (c.k === 'roteiro') {
    const max = Math.max(...c.games.map(([, q]) => q));
    body = `<h1 class="big">${any(['O roteiro da noite', 'O que vocês jogaram', 'Por onde a mesa passou'], c.t)}</h1><ul class="rwroad">${c.games.map(([k, q], i) => `<li style="--i:${i};--f:${q / max}">${GAMES[k]?.art || ''}<div><b>${GAMES[k]?.name || ''}</b><i></i></div><strong>${q}</strong></li>`).join('')}</ul><p class="rwline">rodadas de cada jogo, na ordem da noite</p>`;
  } else if (c.k === 'rixa') {
    const [x, y] = c.na >= c.nb ? [[c.a, c.na], [c.b, c.nb]] : [[c.b, c.nb], [c.a, c.na]];
    body = `<h1 class="big">${any(['A rixa da noite', 'Isso é pessoal', 'Guerra declarada'], c.t)}</h1><div class="rwduel">${[x, y].map(([i, q], k) => `<div style="--i:${k}">${orn(P(i))}<span>${you(i)}</span><b>${q}</b></div>`).join('<em>x</em>')}</div><p class="rwline">${plural(c.na + c.nb, 'arremesso', 'arremessos')} só entre os dois</p>`;
  } else if (c.k === 'arsenal') {
    body = `<h1 class="big">${any(['O arsenal da mesa', 'Choveu de tudo', 'Bagunça registrada'], c.t)}</h1><div class="rwtop">${thingArt(thing(c.things[0][0]))}</div><p class="rwname">${THROWS[thing(c.things[0][0])].name} na liderança</p><ul class="rwroad small">${c.things.map(([k, q], i) => `<li style="--i:${i};--f:${q / c.things[0][1]}">${thingArt(thing(k))}<div><b>${THROWS[thing(k)].name}</b><i></i></div><strong>${q}</strong></li>`).join('')}</ul><p class="rwline">${plural(c.n, 'coisa voou', 'coisas voaram')} por cima da mesa</p>`;
  } else if (c.k === 'fim') {
    const place = (q) => c.rank.filter((o) => o.n > q.n).length, r = c.rank;
    body = `<h1 class="big">O pódio da noite</h1><div class="podium">${RAYS}${[r[1], r[0], r[2]].filter(Boolean).map((q) => `<div class="p${Math.min(2, place(q))}"><div class="who">${orn(P(q.id))}<span>${esc(P(q.id).name)}</span></div><div class="col"><b>${q.n}</b><small>${q.n === 1 ? 'ponto' : 'pontos'}</small></div></div>`).join('')}</div>
      ${r.length > 3 ? `<ul class="score">${r.slice(3).map((q, i) => `<li style="--i:${i + 6}">${orn(P(q.id))}<span>${esc(P(q.id).name)}</span><em></em><b>${q.n}</b></li>`).join('')}</ul>` : ''}`;
  } else body = rewOne(c.ids, any(PRIZE[c.k][1], c.t), any(PRIZE[c.k][2], c.t)(c.n, c.ids.length > 1, c.of), w.i);
  function rewOne(ids, title, line, i, extra = '') {
    return `<div class="stage tight rwone e${i % 4} ${ids.length > 1 ? 'some' : ''} ${extra ? 'more' : ''}">${RAYS}<div class="rwho">${ids.map((q, k) => `<i style="--i:${k}">${orn(P(q))}</i>`).join('')}</div>
      <p class="rwname">${names(ids)}</p><h1 class="big" style="font-size:${fit(title, 320, 54)}px">${esc(title)}</h1><p class="rwline">${line}</p>${extra}</div>`;
  }
  const host = esc(P(s.host).name), mine = w.cards.some((q) => q.who?.some((x) => x.id === s.me));
  const cta = last ? `<div class="${boss && mine ? 'rwend' : ''}">` + (mine ? `<button class="btn ${boss ? 'alt' : ''}" data-a="rewsave">Guardar imagem</button>` : '') + (boss ? btn('rewclose', 'Voltar para a sala') : `<p class="waiting">Esperando ${host} voltar para a sala</p>`) + '</div>'
    : boss ? `<div class="rwnav"><button class="btn alt" data-a="rewgo" data-v="-1" ${w.i ? '' : 'disabled'}>Voltar</button><button class="btn alt" data-a="rewpause">${w.auto ? 'Pausar' : 'Tocar'}</button><button class="btn" data-a="rewgo" data-v="1">Avançar</button></div>` : `<p class="waiting">${host} está passando as telas</p>`;
  return `<main class="s rw" data-tone="${tone}" data-key="rw${s.game}.${w.i}" style="--ms:${w.ms}ms">${steps}<header class="bar" data-key="top"><span>Retrospectiva da noite</span>${boss && !last ? '<nav><button data-a="rewclose">Fechar</button></nav>' : ''}</header>
    <div class="body" data-key="body">${body}</div>${boss && !last ? '<div class="taps" data-key="taps" aria-hidden="true"><button tabindex="-1" data-a="rewgo" data-v="-1"></button><button tabindex="-1" data-a="rewgo" data-v="1"></button></div>' : ''}<div class="cta" data-key="cta">${cta}</div></main>`;
}

/* ---------- cartão pessoal em imagem ---------- */
async function saveCard() {
  if (S.saving) return;
  S.saving = true;
  try {
    const s = S.st, me = P(s.me), w = s.rew, mine = w.cards.flatMap((c) => c.who || []).find((q) => q.id === s.me), [title, line] = badgeOf(mine);
    const won = w.cards.filter((c) => PRIZE[c.k] && c.ids?.includes(s.me)).map((c) => any(PRIZE[c.k][1], c.t)).slice(0, 3);
    await Promise.all([document.fonts.load('80px Festa'), document.fonts.load('700 40px Texto')]);
    const c = document.createElement('canvas'), x = c.getContext('2d'), W = c.width = 1080, H = c.height = 1920;
    x.fillStyle = '#ffc83d'; x.fillRect(0, 0, W, H);
    x.save(); x.translate(W / 2, 760); x.fillStyle = '#ffdf8a'; // raios chapados
    for (let i = 0; i < 12; i++) { x.rotate(Math.PI / 6); x.beginPath(); x.moveTo(0, 0); x.lineTo(-190, -1500); x.lineTo(190, -1500); x.fill(); }
    x.restore();
    const svg = orn(me).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="880" ').replace('viewBox="0 0 80 88"', 'viewBox="-10 -14 100 110"').replace('>', '>' + $('#torso').outerHTML);
    const img = new Image();
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await img.decode();
    x.drawImage(img, 140, 270, 800, 880);
    x.textAlign = 'center';
    const put = (t, y, px, font = 'Festa', max = 940, color = INK) => { do x.font = `${font === 'Festa' ? 400 : 700} ${px}px ${font}, sans-serif`; while (x.measureText(t).width > max && (px -= 2) > 20); x.fillStyle = color; x.fillText(t, W / 2, y); };
    put('A minha noite na Mesa Cheia', 130, 62);
    put(me.name, 250, 112);
    x.fillStyle = '#d3222a'; x.strokeStyle = INK; x.lineWidth = 12;
    x.beginPath(); x.rect(-20, 1130, W + 40, 300); x.fill(); x.stroke();
    put(title, 1280, 112, 'Festa', 940, '#fff');
    put(line, 1370, 48, 'Texto', 960, '#fff');
    [[w.mine.pontos, 'pontos', 'ponto'], [w.mine.vitorias, 'vitórias', 'vitória'], [w.mine.rodadas, 'rodadas', 'rodada']].forEach(([n, many, one], i) => {
      x.save(); x.translate((i - 1) * 320, 0); put(String(n), 1590, 130, 'Festa', 290); put(n === 1 ? one : many, 1650, 44, 'Texto', 290); x.restore();
    });
    if (won.length) put(won.join(' · '), 1770, 52);
    put(new Date().toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }), 1855, 38, 'Texto');
    const blob = await new Promise((ok) => c.toBlob(ok, 'image/png')), file = new File([blob], 'mesa-cheia.png', { type: 'image/png' });
    if (navigator.canShare?.({ files: [file] })) { try { return void await navigator.share({ files: [file] }); } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = file.name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
    toast('Imagem guardada nos downloads.');
  } catch { toast('Não deu para criar a imagem neste celular.'); } finally { S.saving = false; }
}
