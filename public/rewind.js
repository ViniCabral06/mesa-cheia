'use strict';
/* Retrospectiva da noite: o servidor escolhe os cartões e a tela atual; aqui ficam os textos e o desenho. */
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const secs = (n) => `${String(n).replace('.', ',')} s`;
// prêmio: [cor, título, frase]; m = mais de uma pessoa
const PRIZE = {
  craque: ['yellow', 'Craque da noite', (n) => `${plural(n, 'ponto', 'pontos')} somando todos os jogos`],
  olho: ['green', 'Olho de águia', (n, m, of) => `${plural(n, 'acerto', 'acertos')}${of ? ` em ${plural(of, 'chute', 'chutes')}` : ''}`],
  mosca: ['sky', 'Mira perfeita', (n) => `${plural(n, 'nota', 'notas')} na mosca`],
  pensador: ['sky', 'Cabeça pensante', (n) => `${secs(n)} para responder, em média`],
  gatilho: ['red', 'Dedo no gatilho', (n) => `${secs(n)} para responder, em média`],
  mentiroso: ['red', 'Mentira profissional', (n, m) => `${m ? 'Escaparam' : 'Escapou'} ${plural(n, 'vez', 'vezes')} como impostor`],
  suspeito: ['pink', 'Sempre sob suspeita', (n) => `${plural(n, 'acusação', 'acusações')} no Impostor`],
  cara: ['yellow', 'A cara da mesa', (n) => `${plural(n, 'voto', 'votos')} no Mais Provável`],
  viveu: ['green', 'Já viveu de tudo', (n) => `${n} vezes “eu já” no Eu Nunca`],
  onda: ['sky', 'Na onda da mesa', (n) => `${n} vezes com a maioria`],
  contra: ['red', 'Do contra', (n) => `${n} vezes com a minoria, sem medo`],
  ideias: ['pink', 'Fonte de ideias', (n) => `${plural(n, 'tema sorteado', 'temas sorteados')} na noite`],
  artilharia: ['yellow', 'Artilharia pesada', (n) => `${plural(n, 'bolinha jogada', 'bolinhas jogadas')}`],
  alvo: ['pink', 'Alvo preferido', (n) => `${plural(n, 'bolinha recebida', 'bolinhas recebidas')}`],
  primeiro: ['green', 'Sabe muito bem quem é', (n, m) => `${m ? 'Descobriram' : 'Descobriu'} o personagem antes de todo mundo${n > 1 ? `, ${n} vezes` : ''}`],
  pagador: ['red', 'Prendas em dia', (n) => `${plural(n, 'prenda paga', 'prendas pagas')}`],
};
// cartão de cada pessoa: [título, frase]
const BADGE = {
  vitorias: ['Gosto de vitória', (n) => `${plural(n, 'partida vencida', 'partidas vencidas')}`],
  escapou: ['Cara de paisagem', (n) => `escapou ${plural(n, 'vez', 'vezes')} como impostor`],
  pego: ['Coração transparente', (n) => `foi impostor e a mesa leu tudo no rosto${n > 1 ? `, ${n} vezes` : ''}`],
  mosca: ['Mira calibrada', (n) => `${plural(n, 'nota', 'notas')} na mosca`],
  primeiro: ['Autoconhecimento em dia', () => 'descobriu primeiro quem era'],
  ultimo: ['Mistério até o fim', () => 'ninguém guardou o personagem por tanto tempo'],
  acertos: ['Faro fino', (n) => `${plural(n, 'acerto', 'acertos')} na noite`],
  temas: ['Cabeça criativa', (n) => `${plural(n, 'tema sorteado', 'temas sorteados')}`],
  ja: ['Vida bem vivida', (n) => `${plural(n, 'resposta', 'respostas')} “eu já”`],
  provavel: ['Fama reconhecida', (n) => `${plural(n, 'voto', 'votos')} no Mais Provável`],
  minoria: ['Opinião própria', (n) => `${plural(n, 'vez', 'vezes')} com a minoria`],
  maioria: ['Sintonia com a mesa', (n) => `${plural(n, 'vez', 'vezes')} com a maioria`],
  suspeito: ['Presença que chama atenção', (n) => `${plural(n, 'acusação', 'acusações')} no Impostor`],
  prendas: ['Palavra cumprida', (n) => `${plural(n, 'prenda paga', 'prendas pagas')}`],
  jogou: ['Braço solto', (n) => `${plural(n, 'bolinha jogada', 'bolinhas jogadas')}`],
  recebeu: ['Ímã de bolinha', (n) => `${plural(n, 'bolinha recebida', 'bolinhas recebidas')}`],
  pontos: ['Ponto a ponto', (n) => `${plural(n, 'ponto', 'pontos')} na noite`],
  rodadas: ['Presença garantida', (n) => `${plural(n, 'rodada', 'rodadas')} na mesa`],
  energia: ['Energia da mesa', () => 'a noite não seria a mesma sem essa presença'],
};
const REW_TONES = ['pink', 'green', 'yellow', 'red', 'sky'];
const rewTone = (c, i) => PRIZE[c.k]?.[0] || (c.k === 'abre' ? 'red' : c.k === 'fim' ? 'sky' : REW_TONES[i % 5]);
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
    body = `<h1 class="big">A noite de vocês</h1><div class="rwall ${s.players.length > 10 ? 'many' : ''}">${s.players.map((p, i) => `<i style="--i:${i}">${orn(p)}</i>`).join('')}</div>
      <ul class="rwfacts">${facts.map(([a, b], i) => `<li style="--i:${i}"><b>${a}</b><span>${b}</span></li>`).join('')}</ul>`;
  } else if (c.k === 'gente') {
    body = c.who.length === 1 ? rewOne([c.who[0].id], BADGE[c.who[0].k][0], BADGE[c.who[0].k][1](c.who[0].n), w.i)
      : `<h1 class="big">E teve também</h1><ul class="rwfour">${c.who.map((q, i) => `<li style="--i:${i}">${orn(P(q.id))}<div><b>${you(q.id)}</b><strong>${BADGE[q.k][0]}</strong><span>${BADGE[q.k][1](q.n)}</span></div></li>`).join('')}</ul>`;
  } else if (c.k === 'fim') {
    const place = (q) => c.rank.filter((o) => o.n > q.n).length, r = c.rank;
    body = `<h1 class="big">O pódio da noite</h1><div class="podium">${RAYS}${[r[1], r[0], r[2]].filter(Boolean).map((q) => `<div class="p${Math.min(2, place(q))}"><div class="who">${orn(P(q.id))}<span>${esc(P(q.id).name)}</span></div><div class="col"><b>${q.n}</b><small>${q.n === 1 ? 'ponto' : 'pontos'}</small></div></div>`).join('')}</div>
      ${r.length > 3 ? `<ul class="score">${r.slice(3).map((q, i) => `<li style="--i:${i + 6}">${orn(P(q.id))}<span>${esc(P(q.id).name)}</span><em></em><b>${q.n}</b></li>`).join('')}</ul>` : ''}`;
  } else body = rewOne(c.ids, PRIZE[c.k][1], PRIZE[c.k][2](c.n, c.ids.length > 1, c.of), w.i);
  function rewOne(ids, title, line, i) {
    return `<div class="stage tight rwone e${i % 4} ${ids.length > 1 ? 'some' : ''}">${RAYS}<div class="rwho">${ids.map((q, k) => `<i style="--i:${k}">${orn(P(q))}</i>`).join('')}</div>
      <p class="rwname">${names(ids)}</p><h1 class="big" style="font-size:${fit(title, 320, 54)}px">${esc(title)}</h1><p class="rwline">${line}</p></div>`;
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
    const s = S.st, me = P(s.me), w = s.rew, mine = w.cards.flatMap((c) => c.who || []).find((q) => q.id === s.me), [title, line] = BADGE[mine.k];
    const won = w.cards.filter((c) => c.ids?.includes(s.me)).map((c) => PRIZE[c.k][1]).slice(0, 3);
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
    put(line(mine.n), 1370, 48, 'Texto', 960, '#fff');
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
