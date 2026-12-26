'use strict';
/* Tutorial animado: cenas curtas com os bonecos da sala. Carrega antes do app.js; tudo que é dele só é usado dentro das funções.
   Cada cena é [cor, frase, desenho] num quadro de 320 x 300, em que 1 unidade vale pelo menos 1 px. O quadro final precisa se explicar parado. */

/* peças */
const tG = (cls, d, body, vars = '') => `<g class="${cls}" style="--d:${d}ms;${vars}">${body}</g>`;
const tPop = (d, body) => tG('tpop', d, body);
const tFly = (d, x, y, body) => tG('tfly', d, body, `--x:${x}px;--y:${y}px`);
const tOut = (d, body) => tG('tout', d, body);
const tDoll = (p, x, y, w) => orn(p).replace(/class="[^"]*"/, `x="${x}" y="${y}" width="${w}" height="${(w * 1.1).toFixed(1)}" overflow="visible"`);
const tText = (t, x, y, size = 28, c = INK) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${c}">${t}</text>`;
const tBox = (x, y, w, h, c, r = 12) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${INK}" stroke-width="4"/>`;
const tCard = (cx, y, w, t, c = '#fff', ink = INK) => tBox(cx - w / 2, y, w, 44, c) + tText(t, cx, y + 32, 28, ink);
// balão de fala; tip é onde fica o bico, embaixo
const tSay = (cx, y, w, t, tip = cx, c = '#fff') => `${tBox(cx - w / 2, y, w, 48, c, 20)}<path d="M${tip - 10} ${y + 46}l10 16 10-16" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>${tText(t, cx, y + 34)}`;
const tPts = (cx, y, t) => `<circle cx="${cx}" cy="${y}" r="25" fill="#ffc83d" stroke="${INK}" stroke-width="4"/>${tText(t, cx - 1, y + 10)}`;
const tArrow = (x, y, deg) => `<g transform="translate(${x} ${y}) rotate(${deg})"><path d="M-9 30V-2H-22L0-30 22-2H9V30z" fill="#ffc83d" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>`;
const tGift = (cx, y) => `${tBox(cx - 28, y + 14, 56, 36, '#ff9dba', 5)}${tBox(cx - 33, y, 66, 17, '#ff5a4d', 5)}<path d="M${cx - 7} ${y}h14v50h-14z" fill="#ffc83d" stroke="${INK}" stroke-width="4"/>`;
const tVote = (cx, y) => `${tBox(cx - 18, y, 36, 28, '#fff', 5)}<path d="M${cx - 8} ${y + 14}l6 6 11-12" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`;
const tDial = (v, d) => {
  const nums = Array.from({ length: 10 }, (_, i) => { const [x, y] = at(124, i * 18 + 9).split(' '); return tText(i + 1, x, Number(y) + 9, 28); }).join('');
  return `<g stroke="${INK}" stroke-width="4" stroke-linejoin="round">${FACE}</g>${nums}<g class="tneedle" style="--d:${d}ms;--to:${(v - 5.5) * 18}deg"><path d="M144 164L160 40l16 124z" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/></g><circle cx="160" cy="164" r="17" fill="#fff" stroke="${INK}" stroke-width="4"/>`;
};
const TX = [40, 120, 200, 280]; // quatro bonecos numa fila
const tRow = (c, y = 226) => c.map((p, i) => tDoll(p, TX[i] - 33, y, 66)).join('');
// quatro bonecos em volta da mesa, em sentido horário
const TQ = [[80, 0], [240, 0], [240, 152], [80, 152]];
const tQuad = (c) => c.map((p, i) => tDoll(p, TQ[i][0] - 38, TQ[i][1] + 62, 76)).join('');

/* cenas que mais de um jogo usa */
const tWrite = (c, text, frase) => ['yellow', frase, `${tDoll(c[0], 104, 0, 112)}
  ${tFly(1900, 0, -78, `${tBox(24, 190, 272, 60, '#fff')}${tText(text, 160, 230, 30)}${tG('ttype', 300, '<rect x="40" y="196" width="240" height="44" fill="#fff"/>')}`)}
  ${tBox(12, 244, 296, 54, '#ff5a4d', 10)}<path d="M146 244h28v54h-28z" fill="#ffc83d" stroke="${INK}" stroke-width="4"/>`];
const tAsk = (c, tone, frase, lines) => [tone, frase, `${tPop(250, `${tBox(4, 20, 312, 30 + lines.length * 36, '#fff', 18)}${lines.map((l, i) => tText(l, 160, 64 + i * 36)).join('')}`)}${c.map((p, i) => tG('thop', 1500 + i * 180, tDoll(p, TX[i] - 36, 208, 72))).join('')}`];
const tSecret = (c, frase, opts) => ['sky', frase, `${opts.map((o, i) => tG(i ? '' : 'tpress', 1300, tBox(24, 4 + i * 76, 272, 66, i ? '#ff9dba' : '#ffc83d', 22) + tText(o, 160, 48 + i * 76, 32))).join('')}
  ${tFly(500, 60, 130, `<path transform="translate(20 0)" d="M226 92V52c0-13 18-13 18 0v26l22 5c9 2 13 8 12 17l-4 28h-36l-22-30c-7-10 4-17 10-6z" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`)}
  ${tRow(c)}${TX.map((x, i) => tPop(2100 + i * 160, tCard(x, 174, 44, '?'))).join('')}`];
// os bonecos correm para o lado que escolheram; os três primeiros de um lado, o último do outro
const tSplit = (c, tone, frase, opts) => [tone, frase, `${tBox(2, 2, 196, 296, '#ffc83d', 20)}${tBox(206, 2, 112, 296, '#ff9dba', 20)}${tText(opts[0], 100, 40, 30)}${opts[1].split(' ').map((w, i, a) => tText(w, 262, 40 + i * 30, a.length > 1 || w.length < 7 ? 28 : 26)).join('')}
  ${[[54, 118], [146, 118], [100, 212], [262, 150]].map(([x, y], i) => tFly(300 + i * 160, 160 - x, 230 - y, tDoll(c[i], x - 34, y, 68))).join('')}
  ${[[86, 108], [178, 108], [144, 214]].map(([x, y], i) => tPop(2000 + i * 160, tPts(x - 6, y, '+1'))).join('')}`];

const TUT = {
  cidade(c, cfg) {
    const w = cfg.scene === 'lobo', bad = w ? 'Lobo' : 'Bandido', moon = '<path d="M150 4a38 38 0 1 0 34 58 34 34 0 0 1-34-58z" fill="#ffc83d" stroke="#0c2e25" stroke-width="4" stroke-linejoin="round"/>';
    return [
      ['sky', 'Cada um recebe um papel secreto.', `${tQuad(c)}${TQ.map(([x, y], i) => tPop(400 + i * 350, tCard(x, y + 8, i === 2 ? 122 : 136, [w ? 'Vidente' : 'Detetive', w ? 'Aldeão' : 'Cidadão', bad, 'Anjo'][i].replace('Anjo', w ? 'Cura' : 'Anjo'), i === 2 ? '#d3222a' : '#fff', i === 2 ? '#fff' : INK))).join('')}`],
      ['night', 'De noite, o bando ataca. A cidade vigia.', `${moon}${tDoll(c[2], 14, 120, 120)}${tDoll(c[0], 186, 120, 120)}${tFly(900, -90, 0, tArrow(160, 176, 90))}${tPop(1900, tSay(74, 72, 120, 'Ataco!'))}${tPop(2700, tSay(246, 72, 120, 'Zzz…'))}`],
      ['yellow', 'De dia, contem suas pistas. Alguém mente!', `${tRow(c.slice(1).concat(c[0]).slice(0, 3).concat(c[3]))}${tPop(500, tSay(104, 60, 196, 'Vi você sair!', 60))}${tPop(1500, tSay(226, 124, 170, 'Eu? Nunca!', 250))}`],
      ['red', cfg.court === false ? 'O mais votado sai do jogo.' : 'O mais votado se defende, e a mesa julga.', `${tDoll(c[2], 104, 0, 112)}${[0, 1, 3].map((k, i) => tDoll(c[k], [8, 122, 236][i], 212, 76)).join('')}${[[78, 168, 42], [160, 172, 0], [242, 168, -42]].map(([x, y, r], i) => tFly(500 + i * 450, [-30, 0, 30][i], 40, tArrow(x, y, r))).join('')}`],
      ['green', 'A cidade vence se tirar todo o bando.', `${c.map((p, i) => i === 2 ? '' : tG('thop', 500 + i * 200, tDoll(p, [16, 122, 0, 228][i], 90, 90))).join('')}${tPop(1500, tCard(160, 236, 240, 'Vitória!', '#ffc83d'))}`],
    ];
  },
  impostor(c, cfg, n) {
    if (cfg.twin) return [
      ['sky', 'Uma pessoa recebe uma palavra diferente.', `${tQuad(c)}${TQ.map(([x, y], i) => tPop(400 + i * 350, tCard(x, y + 8, 124, i === 2 ? 'Piscina' : 'Praia', i === 2 ? '#ff9dba' : '#fff'))).join('')}`],
      ['yellow', 'Nem ela sabe. Fale algo ligado à sua.', `${tQuad(c)}${TQ.map(([x, y], i) => tPop(300 + i * 850, tSay(x, y + 2, 140, ['Areia', 'Sol', 'Cloro?', 'Onda'][i]))).join('')}`],
      TUT.impostor(c, { ...cfg, twin: false }, n)[2], TUT.impostor(c, { ...cfg, twin: false }, n)[3],
    ];
    const many = Math.min(cfg.impostors, Math.max(1, Math.floor((n - 1) / 2))) > 1, back = cfg.dir === -1 ? [0, 3, 2, 1] : [0, 1, 2, 3];
    return [
      ['sky', many ? 'Todos recebem a mesma palavra. Menos os impostores.' : 'Todos recebem a mesma palavra. Um é impostor.', `${tQuad(c)}${TQ.map(([x, y], i) => `${tOut(1300 + i * 150, tFly(150 + i * 120, 0, -90, tGift(x, y + 4)))}${tPop(1450 + i * 150 + (i === 2 ? 700 : 0), i === 2 ? tCard(x, y + 8, 142, 'Impostor', '#d3222a', '#fff') : tCard(x, y + 8, 110, 'Praia'))}`).join('')}`],
      ['yellow', 'Um por vez, fale uma palavra ligada.', `${tQuad(c)}${back.map((q, i) => tPop(300 + i * 850, tSay(TQ[q][0], TQ[q][1] + 2, 148, ['Areia', 'Mar', 'É… calor?', 'Onda'][q]))).join('')}`],
      ['pink', 'Votem em quem está fingindo.', `${tDoll(c[2], 104, 0, 112)}${[0, 1, 3].map((k, i) => tDoll(c[k], [8, 122, 236][i], 212, 76)).join('')}${[[78, 168, 42], [160, 172, 0], [242, 168, -42]].map(([x, y, r], i) => tFly(500 + i * 450, [-30, 0, 30][i], 40, tArrow(x, y, r))).join('')}`],
      ['green', 'Pegaram o impostor! Ponto para a mesa.', `${tG('thop', 1100, tDoll(c[2], 85, 0, 150))}${tG('tfall', 700, `<g transform="translate(85 0) scale(1.875)"><path d="M19 33q21 6 42 0c2 12-4 19-12 18-5 0-7-5-9-5s-4 5-9 5c-8 1-14-6-12-18z" fill="#d3222a" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/><circle cx="32" cy="41" r="4" fill="#fff"/><circle cx="48" cy="41" r="4" fill="#fff"/></g>`)}${[0, 1, 3].map((k, i) => tDoll(c[k], [16, 122, 228][i], 212, 76) + tPop(1900 + i * 200, tPts([92, 198, 292][i], 206, many ? '+1' : '+2'))).join('')}`],
    ];
  },
  nota: (c) => [
    ['sky', 'Só uma pessoa vê a nota.', `${tOut(2100, tDial(3, 200))}${tPop(2300, tDoll(c[0], 60, 12, 140) + tCard(236, 70, 62, '3', '#ffc83d'))}${[1, 2, 3].map((k, i) => tDoll(c[k], 22 + i * 102, 226, 66) + tPop(2700 + i * 160, tCard(55 + i * 102, 176, 44, '?'))).join('')}`],
    ['yellow', 'Na sua vez, invente uma pergunta.', `${tDoll(c[1], 8, 128, 150)}${tDoll(c[0], 196, 168, 114)}${tCard(253, 112, 56, '?')}${tPop(500, tSay(116, 30, 200, 'Um carro?', 84))}`],
    ['pink', 'A resposta vale aquela nota.', `${tDoll(c[1], 12, 178, 104)}${tDoll(c[0], 154, 128, 150)}${tSay(92, 98, 172, 'Um carro?', 64)}${tPop(700, tSay(200, 14, 216, 'Fusca velho!', 229, '#ffc83d'))}`],
    ['sky', 'Adivinhem a nota no mostrador.', `${tDial(3, 600)}${tRow(c.slice(1).concat(c[0]).slice(0, 3)).replace(/<svg x="(\d+)"/g, (_, x) => `<svg x="${Number(x) + 40}"`)}${[80, 160, 240].map((x, i) => tPop(2300 + i * 220, tPts(x + 28, 220, ['+3', '+2', '+3'][i]))).join('')}`],
  ],
  // cada celular se vê com o papel virado, como no jogo
  quemsou: (c) => [
    ['sky', 'Todos veem quem você é. Menos você.', `${tQuad(c)}${TQ.map(([x, y], i) => tFly(300 + i * 400, 160 - x, 130 - y, tCard(x, y + 26, 122, ['?', 'Cuca', 'Sereia', 'Curupira'][i], i ? '#fff' : '#ffc83d'))).join('')}`],
    ['yellow', 'Na sua vez, pergunte: sim ou não?', `${tDoll(c[0], 14, 136, 144)}${tCard(86, 126, 62, '?', '#ffc83d')}${tDoll(c[1], 204, 184, 104)}${tPop(400, tSay(122, 6, 220, 'Sou famoso?', 86))}${tPop(1900, tSay(256, 112, 104, 'Sim!'))}`],
    ['green', 'Acertou? A mesa confirma.', `${tDoll(c[0], 88, 136, 144)}${tOut(1500, tCard(160, 126, 62, '?', '#ffc83d'))}${tPop(1600, tCard(160, 126, 100, 'Saci', '#ffc83d'))}${tPop(300, tSay(160, 6, 220, 'Sou o Saci!'))}${tDoll(c[1], 4, 218, 74)}${tDoll(c[2], 242, 218, 74)}${tPop(2200, tPts(262, 160, '+3'))}`],
  ],
  provavel: (c) => [
    tAsk(c, 'pink', 'Sai uma pergunta para todos.', ['Quem é mais', 'provável de dormir', 'no filme?']),
    ['sky', 'Cada um vota em segredo.', `${tRow(c)}${TX.map((x, i) => tG('tdrop', 1500 + i * 220, tFly(400 + i * 220, 0, 60, tVote(x, 176)), `--x:${160 - x}px;--y:-110px`)).join('')}${tBox(90, 34, 140, 96, '#ff5a4d', 14)}${tBox(122, 50, 76, 12, INK, 6)}${tText('Votos', 160, 106)}`],
    ['green', 'Votou com a maioria? Um ponto.', `${tG('tgrow', 1700, tDoll(c[1], 100, 24, 120))}${[0, 1, 2].map((i) => tFly(300 + i * 350, [-90, 0, 90][i], 90, tVote(112 + i * 48, 160))).join('')}${[0, 2, 3].map((k, i) => tDoll(c[k], [12, 124, 236][i], 218, 72) + (tPop(2300 + i * 180, tPts([90, 202, 294][i], 222, '+1')))).join('')}`],
  ],
  nunca: (c) => [
    tAsk(c, 'pink', 'Sai uma frase para todos.', ['Eu nunca', 'dormi no cinema.']),
    tSecret(c, 'Responda em segredo: já ou nunca?', ['Eu já', 'Eu nunca']),
    ['green', 'Quantos já fizeram? Acerte e pontue.', `${tRow(c)}${TX.map((x, i) => tPop(1500 + i * 250, tCard(x, 176, 72, i === 2 ? 'Não' : 'Já', i === 2 ? '#ff9dba' : '#ffc83d'))).join('')}${[2, 3, 4].map((v, i) => tG(i === 1 ? 'tpress' : '', 700, tBox(44 + i * 82, 30, 68, 68, i === 1 ? '#ffc83d' : '#fff', 18) + tText(v, 78 + i * 82, 76, 40))).join('')}${tPop(2800, tPts(196, 32, '+2'))}`],
  ],
  isso: (c, cfg) => cfg.alvo !== false ? [
    ['pink', 'Saem duas opções e um alvo.', `${tFly(200, -170, 0, tBox(4, 8, 100, 150, '#ffc83d', 22) + tText('Praia', 54, 94, 34))}${tFly(500, 170, 0, tBox(216, 8, 100, 150, '#ff9dba', 22) + tText('Serra', 266, 94, 34))}${tG('tgrow', 1000, tDoll(c[0], 114, 40, 92))}${c.slice(1).map((p, i) => tDoll(p, 22 + i * 102, 214, 72)).join('')}`],
    ['sky', 'O alvo escolhe. A mesa tenta adivinhar.', `${tDoll(c[0], 104, 0, 112)}${tPop(900, tCard(160, 112, 62, '?', '#ffc83d'))}${c.slice(1).map((p, i) => tDoll(p, 22 + i * 102, 226, 66) + tPop(1500 + i * 250, tCard(55 + i * 102, 176, 98, i === 1 ? 'Serra' : 'Praia', i === 1 ? '#ff9dba' : '#ffc83d'))).join('')}`],
    ['green', 'Adivinhou? Um ponto. Surpreendeu? Também.', `${tDoll(c[0], 104, 0, 112)}${tPop(500, tCard(160, 112, 110, 'Praia', '#ffc83d'))}${c.slice(1).map((p, i) => tDoll(p, 22 + i * 102, 214, 72) + (i === 1 ? '' : tPop(1300 + i * 200, tPts(92 + i * 102, 214, '+1')))).join('')}`],
  ] : [
    ['pink', 'Saem duas opções.', `${tFly(200, -170, 0, tBox(4, 8, 152, 170, '#ffc83d', 22) + tText('Praia', 80, 104, 42))}${tFly(500, 170, 0, tBox(164, 8, 152, 170, '#ff9dba', 22) + tText('Serra', 240, 104, 42))}${tPop(1100, `<circle cx="160" cy="146" r="28" fill="#fff" stroke="${INK}" stroke-width="4"/>${tText('ou', 160, 155)}`)}${tRow(c, 218)}`],
    tSecret(c, 'Escolha a sua em segredo.', ['Praia', 'Serra']),
    tSplit(c, 'green', 'O lado com mais gente pontua.', ['Praia', 'Serra']),
  ],
  ...NEW_TUT,
};
const TWRITE = {
  impostor: ['Praia', 'Antes, escrevam palavras em segredo.'],
  quemsou: ['Saci', 'Escrevam personagens em segredo.'],
  provavel: ['dormir no filme', 'Antes, completem a frase em segredo.'],
  nunca: ['dormi no cinema', 'Antes, completem a frase em segredo.'],
  isso: ['praia ou serra', 'Antes, escrevam duas opções em segredo.'],
};
function tutScenes(kind) {
  const s = S.st, n = s.players.length, k = kind === 'quemsou' ? s.players.findIndex((p) => p.id === s.me) : s.game % n;
  const c = Array.from({ length: 4 }, (_, i) => i < n ? s.players[(k + i) % n] : CAST[i]); // mesa pequena ganha um figurante
  return [...(TWRITE[kind] && (kind === 'isso' ? s.cfg.own : s.cfg.write && !(kind === 'impostor' && s.cfg.twin)) ? [tWrite(c, ...TWRITE[kind])] : []), ...TUT[kind](c, s.cfg, n)];
}

/* telas */
function lesson(list, i, k) {
  const [, text, art] = list[i];
  return `<div class="tsegs" data-key="segs" role="img" aria-label="Cena ${i + 1} de ${list.length}">${list.map((_, j) => `<i data-key="${j === i ? `now${i}.${k}` : `${j < i ? 'ok' : 'no'}${j}`}" class="${j < i ? 'ok' : j === i ? 'now' : ''}"></i>`).join('')}</div>
    <div class="tart" data-key="art${i}.${k}"><svg viewBox="0 0 320 300" aria-hidden="true">${art}</svg></div><h1 class="tcap" data-key="cap${i}.${k}" aria-live="polite">${text}</h1>`;
}
const tutCtl = (a, i, n) => `<div class="tctl" data-key="ctl"><button data-a="${a}" data-v="-1" ${i ? '' : 'disabled'}>Voltar</button><button data-a="${a}" data-v="0">Repetir</button><button data-a="${a}" data-v="1" ${i < n - 1 ? '' : 'disabled'}>Avançar</button></div>`;
function tutorial() {
  flakes.length = 0; // a neve da sala não cai por cima da lição
  const s = S.st, list = tutScenes(s.kind), i = Math.min(s.tut.i, list.length - 1), end = i === list.length - 1, lack = s.kind === 'cidade' ? 4 - s.players.filter((p) => !p.cafe).length : (T_MIN[s.kind] || 3) - s.players.length;
  return main(list[i][0], `tut${s.game}`, lesson(list, i, s.tut.k), isHost()
    ? (end ? `<button class="btn" data-key="go" data-a="start" ${lack > 0 ? 'disabled' : ''}>${lack > 0 ? wait(lack, 'Falta 1 pessoa', 'Faltam # pessoas') : 'Começar o jogo'}</button>` : `<button class="btn" data-key="nx" data-a="tut" data-v="1">Todos entenderam? Próxima (${i + 1} de ${list.length})</button>`)
      + `<div class="tctl two2" data-key="ctl"><button data-a="tut" data-v="-1" ${i ? '' : 'disabled'}>Voltar</button><button data-a="tut" data-v="0">Repetir</button></div>${end || lack > 0 ? '' : '<button class="link" data-key="sk" data-a="start">Pular o tutorial</button>'}`
    : `<p class="waiting ${end ? '' : 'hush'}" data-key="wait">${esc(P(s.host).name)} ${end ? 'vai começar o jogo' : 'passa para a próxima quando todos entenderem'}</p>`, 'tut');
}

// "Ver o tutorial": só neste celular. Fecha sozinho quando o jogo anda ou chega a vez da pessoa.
const soloKey = (s) => `${s.game}:${s.phase}:${s.round}:${!!s.order && s.order[s.turn % s.order.length] === s.me}`;
function tutLayers() { // dentro de over(): a pergunta de quem comanda e o tutorial particular
  const s = S.st, ask = S.ask && s.phase === 'lobby' && isHost();
  let h = `<div class="sheet task ${ask ? 'open' : ''}" data-key="ask" ${ask ? '' : 'inert'}><button class="shade" data-a="askClose" aria-label="Fechar"></button><section role="dialog" aria-label="Todos sabem jogar?"><h2>Todos sabem jogar?</h2>${btn('askYes', 'Sim, começar')}<button class="btn alt" data-a="askNo">Não, mostrar</button></section></div>`;
  if (S.solo && S.solo.key !== soloKey(s)) S.solo = null;
  if (S.solo) {
    const list = tutScenes(S.solo.kind), i = S.solo.i = Math.min(S.solo.i, list.length - 1);
    h += `<div class="tsolo s tut" data-tone="${list[i][0]}" data-key="solo" role="dialog" aria-label="Tutorial"><header class="bar"><span>${GAMES[S.solo.kind].name}</span><nav><button data-a="soloClose">Fechar</button></nav></header><div class="body">${lesson(list, i, S.solo.k)}</div><div class="cta">${tutCtl('soloStep', i, list.length)}<button class="btn ${i === list.length - 1 ? '' : 'alt'}" data-a="soloClose">Entendi</button></div></div>`;
  }
  return h;
}
let askAt = 0;
const askOk = () => performance.now() - askAt > 600; // segundo toque de um toque duplo
const TUT_ACTS = {
  start() {
    const s = S.st;
    if (s.phase !== 'lobby' || s.known?.includes(s.kind)) return tell({ t: 'start' });
    S.ask = true; askAt = performance.now();
  },
  askClose() { if (askOk()) S.ask = false; },
  askYes() { if (askOk()) { S.ask = false; tell({ t: 'start' }); } },
  askNo() { if (askOk()) { S.ask = false; tell({ t: 'start', tut: true }); } },
  tut(d) { if (performance.now() - moved > 600) tell({ t: 'tut', at: S.st.tut.i, to: S.st.tut.i + Number(d.v) }); },
  solo(d) { S.menu = false; S.solo = { kind: d.k, i: 0, k: 0, key: soloKey(S.st) }; },
  soloStep(d) { S.solo.i = Math.max(0, S.solo.i + Number(d.v)); S.solo.k++; },
  soloClose() { S.solo = null; },
};
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && (S.solo || S.ask)) { S.solo = null; S.ask = false; render(); } });
