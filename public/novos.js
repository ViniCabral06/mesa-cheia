'use strict';
/* Quem Disse Isso?, Ordem Secreta e Desenho sem Fio: as telas. Carrega antes do app.js; o que é dele só é usado dentro das funções.
   As regras ficam em novos.js, no servidor. */
const NEW_GAMES = {
  disse: { name: 'Quem Disse Isso?', line: 'Uma frase absurda e três suspeitos.', art: '<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#0c2e25" stroke-width="3" stroke-linejoin="round"><path d="M6 6h38a6 6 0 0 1 6 6v18a6 6 0 0 1-6 6H24L12 47V36H6a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4z" fill="#fff"/><circle cx="48" cy="46" r="14" fill="#ffc83d"/></g><path d="M13 25v-6q0-5 5-6M27 25v-6q0-5 5-6" fill="none" stroke="#d3222a" stroke-width="5" stroke-linecap="round"/><path d="M44 43q0-4 4-4t4 4q0 3-4 4v2M48 53v.500" fill="none" stroke="#0c2e25" stroke-width="3" stroke-linecap="round"/></svg>',
    how: ['Dá para jogar de dois jeitos: com frases reais de famosos ou com respostas da própria mesa.', 'Famosos: aparece uma frase real e até três suspeitos. Dá para dar palpite normal (+1) ou ligar “Cravei!” (+2 se acertar, −1 se errar).', 'Da mesa: todos respondem à mesma pergunta em segredo. O jogo mostra até três respostas, uma por vez, e a mesa vota em quem escreveu.', 'Se a resposta for sua, vote em outra pessoa para disfarçar.'], pts: 'Acerto normal vale 1 ponto; com “Cravei!” vale 2 (mas errar tira 1). No jeito da mesa, enganar mais da metade também vale 1.' },
  ordem: { name: 'Ordem Secreta', line: 'Cada um tem um número. Monte a fila certa sem saber os números.', art: '<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#0c2e25" stroke-width="3" stroke-linejoin="round"><rect x="6" y="42" width="52" height="16" rx="5" fill="#ff5a4d"/><rect x="6" y="24" width="38" height="16" rx="5" fill="#ffc83d"/><rect x="6" y="6" width="24" height="16" rx="5" fill="#8fd0f0"/></g></svg>',
    how: ['Cada pessoa recebe um número secreto de 1 a 100, e a mesa recebe um tema, como “coisas assustadoras”.', 'Escreva um exemplo que valha o seu número. Com 90, algo de sair correndo. Com 5, uma joaninha.', 'Cada um monta em segredo a fila que acha certa, do menor para o maior.', 'No fim, os números aparecem e a mesa compara as filas. Nos ajustes, dá para trocar por uma fila só, em que todo mundo mexe.'], pts: 'Cada cartão no lugar certo da sua fila vale 1 ponto, e a fila perfeita vale mais 2. Na fila única, ganha 1 quem ficou no lugar certo, e todos ganham 2 se ela estiver perfeita.' },
  desenho: { name: 'Desenho sem Fio', line: 'Desenhe a frase, adivinhe o desenho e veja no que deu.', art: '<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#0c2e25" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><rect x="5" y="8" width="42" height="48" rx="5" fill="#fff"/><path d="M13 42c5-16 9-16 11-5s6 8 9-2" fill="none" stroke="#d3222a" stroke-width="4"/><path d="M36 47l3-11L55 8l8 5-17 28z" fill="#ffc83d"/><path d="M13 18h16M13 25h10" fill="none"/></g></svg>',
    how: ['Cada um escreve uma frase maluca, ou pega uma ideia pronta.', 'O caderno passa para a próxima pessoa, que desenha a frase. A seguinte só vê o desenho e escreve o que acha que é. E assim por diante.', 'No fim, a mesa abre os cadernos juntos e descobre no que cada frase virou.', 'Depois todos votam no melhor desenho.'], pts: 'Cada voto que o seu desenho receber vale 1 ponto. Uma partida é uma volta completa.' },
};
const NEW_PAYS = { disse: 'alguém que errou. No jeito da mesa, quem acertou menos.', ordem: 'alguém que ficou no lugar errado da fila.', desenho: 'quem recebeu menos votos.' };
const NEW_RESULTS = ['quoted', 'owned', 'sorted', 'arted'];
/* os jogos de public/jogos/ se registram aqui, e app.js consulta antes dos casos dele */
const NEW_OPTIONS = {}; // kind -> (R) => os ajustes na sala; R é a linha de rodadas
const NEW_SECRET = {}; // kind -> () => [título, palavra, nota] do papel, ou null
const NEW_SALA = {}; // kind -> () => roda a cada desenho da sala, com este jogo escolhido
const NEW_SUSP = []; // resultados que seguram um suspense antes de aparecer
const NEW_ESPIA = []; // fases em que dá para rever o papel
const face = (k) => orn({ skin: k, g: 'm', av: 0 });
const deQuem = () => S.st.gente && !S.st.junto ? '.' + S.st.me : ''; // num celular dividido, o rascunho de uma pessoa não pode aparecer para a seguinte
const chaveDe = (k) => `${k}${S.st.code}${S.st.game}.${S.st.round}${deQuem()}`;
const rkey = (k) => `${k}${S.st.game}.${S.st.round}.${S.st.notice?.id || ''}${deQuem()}`;
const inPlay = () => S.st.players.filter((p) => p.playing);
const missing = (one = 'Falta 1 pessoa.', many = 'Faltam # pessoas.') => wait(inPlay().filter((p) => !p.done).length, one, many);
const oneField = (label, max, hint, btnText, extra = '') => `<form data-f="say" class="form" id="nf"><label for="nt">${label}</label><input id="nt" maxlength="${max}" autocomplete="off" autocapitalize="sentences" enterkeyhint="done" placeholder="${hint}"></form>${extra}`;

/* ajustes na sala */
function newOptions(R) {
  const s = S.st, c = s.cfg, n = s.players.length;
  if (s.kind === 'disse') {
    const pick = (v, t, sub) => `<button data-a="fonte" data-v="${v}" aria-pressed="${c.fonte === v}" ${isHost() ? '' : 'disabled'}><b>${t}</b>${sub}</button>`;
    const pickM = (v, t, sub) => `<button data-a="mundo" data-v="${v}" aria-pressed="${(c.mundo || 'br') === v}" ${isHost() ? '' : 'disabled'}><b>${t}</b>${sub}</button>`;
    return `<h2>Quem disse?</h2><div class="source" role="group" aria-label="De quem são as frases?">${pick('famosos', 'Famosos', 'Frases reais de TV, futebol, música e personagens')}${pick('mesa', 'A mesa', 'Cada um responde em segredo, e a mesa adivinha')}</div>
      ${c.fonte === 'famosos' ? `<h2>Quais famosos?</h2><div class="source" role="group" aria-label="Catálogo de famosos">${pickM('br', 'Brasil e Pop', 'Só quem a mesa toda conhece')}${pickM('todos', 'Brasil + Mundo', 'Inclui políticos e celebridades gringas')}</div>` : ''}
      <ul class="cfg">${R}</ul>
      <p class="note">${c.fonte === 'mesa' ? 'Todos respondem à mesma pergunta. Saem até três respostas por rodada.' : c.packs.includes('criancas') ? 'O grupo Crianças está marcado: as frases adultas ficam de fora.' : 'Tem frase adulta no meio. Se houver criança jogando, marque Crianças em “Quem está na mesa?”.'}</p>`;
  }
  if (s.kind === 'ordem') return `<h2>Quem arruma a fila?</h2><div class="modes chips" role="group">${[['cada', 'Cada um faz a sua'], ['juntos', 'Todo mundo mexe']].map(([v, t]) => `<button data-key="om${v}" data-a="opta" data-k="ordemModo" data-v="${v}" aria-pressed="${(s.cfg.ordemModo || 'cada') === v}" ${isHost() ? '' : 'disabled'}>${t}</button>`).join('')}</div><ul class="cfg">${R}</ul><p class="note">Fica melhor com 5 pessoas ou mais. Ninguém pode falar o próprio número.</p>`;
  if (s.kind !== 'desenho') return `<ul class="cfg">${R}</ul>`; // jogo de public/jogos/ sem ajuste próprio
  const dt = c.drawTempo ?? 60;
  return `<h2>Tempo para desenhar</h2><div class="modes chips" role="group">${[[45, '45 s'], [60, '1 min'], [90, '1 min e meio'], [120, '2 min'], [0, 'Livre']].map(([v, t]) => `<button data-key="dt${v}" data-a="opta" data-k="drawTempo" data-v="${v}" aria-pressed="${dt === v}" ${isHost() ? '' : 'disabled'}>${t}</button>`).join('')}</div><p class="note">Quando o tempo acaba, o desenho segue do jeito que estiver. Com ${n < 3 ? 3 : n} pessoas, cada caderno passa por ${Math.min(n < 3 ? 3 : n % 2 ? n : n - 1, n > 10 ? 5 : 7)} mãos.</p>`;
}

/* ---------- Quem Disse Isso? ---------- */
const says = (t, cls = '') => `<blockquote class="fala ${cls}" style="font-size:${roomy(t, 300, innerHeight < 700 ? 116 : 170, 34)}px">“${esc(t)}”</blockquote>`;
function quote() {
  const s = S.st, key = rkey('q');
  if (s.fora) return outside(key);
  if (s.myVote) return main('yellow', key + 'ok', `<h1 class="big q">Você ${s.myConf ? 'cravou' : 'disse'}: ${esc(s.duo.find(([k]) => k === s.myVote)[1])}</h1>${says(s.q, 'min')}<p class="lead">${s.myConf ? 'Apostou dobrado. ' : ''}${missing()}</p>${crowd(inPlay())}`, force('Revelar sem esperar'));
  const crava = S.crava === key;
  return main('yellow', key, `<h1 class="big q">Quem disse isso?</h1>${says(s.q)}
    ${P(s.me).score > 0 ? `<button type="button" class="crava" data-a="crava" aria-pressed="${crava}">${crava ? 'Cravado! Agora escolha quem foi' : 'Tem certeza? Toque aqui: acertou, 2 pontos; errou, perde 1'}</button>` : ''}
    <div class="duelo ${s.duo.length > 2 ? 'tres' : ''}">${s.duo.map(([k, n, what], i) => `<button data-a="quote" data-v="${k}" style="--i:${i}">${face(k)}<span><b>${esc(n)}</b><small>${esc(what)}</small></span></button>`).join(s.duo.length > 2 ? '' : '<em>ou</em>')}</div>`, force('Revelar sem esperar'));
}
function quoted2() {
  const s = S.st, key = rkey('Q'), [, name, what] = s.duo.find(([k]) => k === s.who);
  if (S.suspense) return main('yellow', key + 's', `<div class="stage"><div class="parade dupla">${s.duo.map(([k], i) => `<i style="--i:${i}">${face(k)}</i>`).join('')}</div><h1 class="big">Quem disse foi…</h1></div>`);
  const ok = Object.keys(s.votes).filter((i) => s.votes[i] === s.who), mine = s.myVote && (s.myVote === s.who ? (s.myConf ? 'Você cravou e acertou! (+2)' : 'Você acertou.') : (s.myConf ? 'Cravou e quebrou a cara! (−1)' : 'Você errou.'));
  return main(s.myVote && s.myVote !== s.who ? 'red' : 'green', key, `<div class="stage tight">${RAYS}<div class="unmask"><i style="--i:0">${face(s.who)}</i></div><h1 class="big pop" style="font-size:${fit(name, 330, 56)}px">${esc(name)}</h1><p class="lead">${mine ? mine + ' ' : ''}${ok.length ? `${ok.length} de ${Object.keys(s.votes).length} acertaram.`.replace(/^1 (de \d+) acertaram/, '1 $1 acertou') : 'Ninguém acertou.'}</p></div>
    ${says(s.q, 'min')}<p class="note mid">${esc(what[0].toUpperCase() + what.slice(1))}. ${esc(s.where)}.</p>
    ${prendaCard()}
    <h2>Os palpites</h2><ul class="votes">${Object.keys(s.votes).map((i) => `<li data-key="o${i}"><span>${esc(P(i).name)}${s.conf?.[i] ? '<small>cravou</small>' : ''}</span><b class="${s.votes[i] === s.who ? 'hit' : ''}">${esc(s.duo.find(([k]) => k === s.votes[i])[1])}</b></li>`).join('')}</ul>
    <h2>Placar</h2>${scores()}`, onward(), 'result');
}
function confess() {
  const s = S.st, key = rkey('c');
  if (s.fora) return outside(key);
  if (s.said) return main('pink', key + 'ok', `<h1 class="big">Resposta guardada</h1><p class="lead">Você escreveu “${esc(s.said)}”. ${missing()} Cara de quem não sabe de nada.</p>${crowd(inPlay())}`, force('Seguir sem esperar'));
  return main('pink', key, `<h1 class="big q">${esc(s.q)}</h1>${oneField('Sua resposta, em segredo', 60, 'Diga a verdade')}<p class="note">A mesa vai tentar descobrir quem escreveu.</p>`, `<button class="btn" form="nf">Guardar</button>${force('Seguir sem esperar')}`);
}
function whose() {
  const s = S.st, key = rkey('w') + s.at, head = `<p class="lead">${esc(s.q)}</p>${says(s.text)}`;
  if (s.fora) return outside(key);
  if (s.myVote) return main('sky', key + 'ok', `<h1 class="big q">Seu voto: ${s.myVote === s.me ? 'você' : esc(P(s.myVote).name)}</h1>${head}<p class="lead">${missing('Falta 1 voto.', 'Faltam # votos.')}</p>${crowd(inPlay())}`, force('Revelar sem esperar'));
  return main('sky', key, `<h1 class="big q">Quem escreveu?</h1>${head}${s.own ? '<p class="note mid">Essa é a sua. Vote em alguém para disfarçar.</p>' : ''}${ballot(inPlay().filter((p) => p.id !== s.me))}`, btn('whose', S.pick ? `Foi ${esc(P(S.pick).name)}` : 'Escolha alguém', S.pick ? '' : 'disabled') + force('Revelar sem esperar'));
}
function owned() {
  const s = S.st, key = rkey('W') + s.at, name = s.who === s.me ? 'Você!' : P(s.who).name;
  if (S.suspense) return main('sky', key + 's', suspense(inPlay().map((p) => p.id), 'Quem escreveu foi…'));
  const right = Object.keys(s.votes).filter((i) => i !== s.who && s.votes[i] === s.who);
  return main('green', key, `<div class="stage tight">${RAYS}<div class="unmask"><i style="--i:0">${orn(P(s.who))}</i></div><h1 class="big pop" style="font-size:${fit(name, 330, 64)}px">${esc(name)}</h1><p class="lead">${s.fooled ? 'Enganou a mesa e ganhou 1 ponto.' : right.length ? `${right.map(you).join(', ')} ${right.length > 1 ? 'acertaram' : 'acertou'}.` : 'Ninguém votou.'}</p></div>${says(s.text, 'min')}
    ${prendaCard()}<h2>Os votos</h2><ul class="votes">${Object.keys(s.votes).filter((i) => i !== s.who).map((i) => `<li data-key="o${i}"><span>${esc(P(i).name)}</span><b class="${s.votes[i] === s.who ? 'hit' : ''}">${esc(P(s.votes[i]).name)}</b></li>`).join('')}</ul>
    ${s.more ? '' : `<h2>Placar</h2>${scores()}`}`, onward(), 'result');
}

/* ---------- Ordem Secreta ---------- */
// o número só aparece enquanto a pessoa segura o botão: o celular pode ficar na mesa
const verNum = () => S.st.junto ? '' : peekBtn('Segure para ver seu número');
function hint() {
  const s = S.st, key = rkey('o');
  if (s.fora) return outside(key);
  if (s.said) return main('sky', key + 'ok', `<h1 class="big">Exemplo guardado</h1><p class="lead">“${esc(s.said)}”. ${missing()}</p>${crowd(inPlay())}`, verNum() + force('Seguir sem esperar'));
  return main('sky', key, `<h1 class="big q">${esc(s.tema)}</h1><p class="lead">1 é ${esc(s.lo)} e 100 é ${esc(s.hi)}.</p><button class="btn alt hold vernum" data-key="vn" data-hold>Segure para ver seu número</button>${oneField('Um exemplo que valha o seu número', 36, 'Sem escrever o número')}`, `<button class="btn" form="nf">Guardar</button>${force('Seguir sem esperar')}`, 'numero');
}
function sorting() {
  const s = S.st, key = rkey('O'), at = s.list.indexOf(S.sel), pronto = !s.juntos && P(s.me).done, off = s.fora || pronto;
  const rows = s.list.map((i, k) => `<li data-key="f${i}"><button class="${s.novo === i ? 'novo' : ''}" data-a="sel" data-id="${i}" aria-pressed="${S.sel === i}" ${off ? 'disabled' : ''}>${orn(P(i))}<span><b>${esc(s.says[i])}</b><small>${you(i)}</small></span><em>${k + 1}º</em></button></li>`).join('');
  const lead = pronto ? `Sua fila está guardada. ${missing()}` : at >= 0 ? 'Agora toque no lugar para onde ele vai.' : s.juntos ? 'A fila é da mesa: qualquer um pode mexer.' : 'Monte a sua fila. Só você vê. Toque em um cartão para mudar de lugar.';
  const cta = s.fora ? force('Revelar sem esperar')
    : at >= 0 && !off ? `<div class="two2 tctl" data-key="mv"><button data-a="nudge" data-v="-1" ${at ? '' : 'disabled'}>Subir</button><button data-a="nudge" data-v="1" ${at < s.list.length - 1 ? '' : 'disabled'}>Descer</button></div><button class="link" data-a="sel" data-id="${S.sel}">Deixar aqui</button>`
      : s.juntos ? (isHost() ? btn('shut', S.arm === 'fila' + key ? 'Toque de novo para revelar' : 'Fechar a fila') : `<p class="waiting">Quem comanda a sala fecha a fila</p>`) + verNum()
        : `<button class="btn ${pronto ? 'alt' : ''}" data-key="ag" data-a="agree">${pronto ? 'Mexer de novo' : 'Minha fila está pronta'}</button>${pronto ? force('Revelar sem esperar') : verNum()}`;
  return main(pronto ? 'yellow' : 'sky', key, `<h1 class="big q">${esc(s.tema)}</h1><p class="lead">${lead}</p>
    <p class="ponta" data-key="p1">Menor: ${esc(s.lo)}</p><ol class="fila" data-key="fila">${rows}</ol><p class="ponta" data-key="p2">Maior: ${esc(s.hi)}</p>`, cta);
}
function sortedEach() { // a ordem certa e a fila de cada um, para comparar
  const s = S.st, key = rkey('X'), n = s.list.length, ac = (i) => s.filas[i].filter((j, k) => s.list[k] === j).length, eu = s.filas[s.me] ? ac(s.me) : null;
  const title = eu === null ? 'A ordem certa' : eu === n ? 'Fila perfeita!' : `Você acertou ${eu} de ${n}`;
  const quem = Object.keys(s.filas).sort((a, b) => ac(b) - ac(a));
  return main(eu === n ? 'green' : 'yellow', key, `<h1 class="big pop" style="font-size:${fit(title, 340, 52)}px">${title}</h1><p class="lead">${esc(s.tema)}, de 1 (${esc(s.lo)}) a 100 (${esc(s.hi)}).</p>
    <ol class="fila fim">${s.list.map((i, k) => { const m = eu === null ? k : s.filas[s.me].indexOf(i); return `<li data-key="f${i}" class="${m === k ? 'ok' : ''}" style="--i:${k}"><div>${orn(P(i))}<span><b>${esc(s.says[i])}</b><small>${you(i)}${m === k ? '' : `, você pôs em ${m + 1}º`}</small></span><em>${s.nums[i]}</em></div></li>`; }).join('')}</ol>
    <h2>A fila de cada um</h2><ul class="filas">${quem.map((i) => `<li data-key="q${i}"><p><b>${you(i)}</b> ${ac(i)} de ${n}</p><div>${s.filas[i].map((j, k) => `<i class="${s.list[k] === j ? 'ok' : ''}">${s.nums[j]}</i>`).join('')}</div></li>`).join('')}</ul>
    ${prendaCard()}<h2>Placar</h2>${scores()}`, onward(), 'result');
}
function sorted2() {
  if (S.st.filas) return sortedEach();
  const s = S.st, key = rkey('X'), title = s.all ? 'Fila perfeita!' : s.ok.length ? `${s.ok.length} no lugar certo` : 'Tudo trocado!';
  return main(s.all ? 'green' : 'yellow', key, `<h1 class="big pop" style="font-size:${fit(title, 340, 60)}px">${title}</h1><p class="lead">${esc(s.tema)}, de 1 (${esc(s.lo)}) a 100 (${esc(s.hi)}).</p>
    <ol class="fila fim">${s.list.map((i, k) => `<li data-key="f${i}" class="${s.ok.includes(i) ? 'ok' : ''}" style="--i:${k}"><div>${orn(P(i))}<span><b>${esc(s.says[i])}</b><small>${you(i)}${s.ok.includes(i) ? '' : ', fora do lugar'}</small></span><em>${s.nums[i]}</em></div></li>`).join('')}</ol>
    ${prendaCard()}<h2>Placar</h2>${scores()}`, onward(), 'result');
}

/* ---------- Desenho sem Fio (estilo Gartic Phone) ---------- */
// 16 cores prontas + seletor de cor livre (#rrggbb) + ferramentas: pincel (p), reta (l), círculo (c/C), retângulo (r/R), triângulo (t/T) e balde de fundo (b).
const PENS = [
  ['#0c2e25', 'Preto'], ['#7b848b', 'Cinza'], ['#ffffff', 'Borracha'], ['#d3222a', 'Vermelho'],
  ['#ff7a2f', 'Laranja'], ['#ffc83d', 'Amarelo'], ['#8bd450', 'Verde-limão'], ['#1f8a4c', 'Verde'],
  ['#2ec4d6', 'Ciano'], ['#2d62c4', 'Azul'], ['#7b4fa3', 'Roxo'], ['#ff6fa5', 'Rosa'],
  ['#f8d3b4', 'Pele claro'], ['#c68642', 'Pele médio'], ['#7a4a2b', 'Marrom'], ['#6b1d2e', 'Vinho'],
], NIBS = [3, 8, 16, 28], INK_MAX = 23500;
const TOOLS = [
  ['p', 'Pincel', '<path d="M4 20l4-1 11-11-3-3L5 16l-1 4z"/>'],
  ['l', 'Reta', '<path d="M4 20L20 4"/>'],
  ['c', 'Círculo', '<circle cx="12" cy="12" r="8"/>'],
  ['r', 'Retângulo', '<rect x="4" y="5" width="16" height="14" rx="1"/>'],
  ['t', 'Triângulo', '<polygon points="12,4 21,20 3,20"/>'],
  ['b', 'Fundo', '<path d="M4 13l7-7 8 8-7 7-8-8z"/><path d="M19 15c1.5 2 2 3.2 2 4a2 2 0 1 1-4 0c0-.8.5-2 2-4z" fill="currentColor"/>'],
];
const PICS = {}, asked = new Set();
let askT = 0;
const hex2 = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
const colHex = (c) => typeof c === 'string' && c.startsWith('#') ? c : (PENS[Number(c)] || PENS[0])[0];
const colCode = (c) => typeof c === 'string' && c.startsWith('#') ? c.toLowerCase() : Number(c).toString(16);
const pack = (l) => l.map((t) => `${colCode(t.c)}${t.k && t.k !== 'p' ? t.k : ''}${t.w}${t.p.map(hex2).join('')}.`).join('');
function unpack(d) {
  return String(d || '').split('.').filter(Boolean).map((s) => {
    let i = 0, c, k = 'p';
    if (s[0] === '#') { c = s.slice(0, 7); i = 7; } else { c = parseInt(s[0], 16); i = 1; }
    if (/[plcrRtTcCb]/.test(s[i])) { k = s[i]; i++; }
    const w = Number(s[i]) || 0, p = (s.slice(i + 1).match(/../g) || []).map((h) => parseInt(h, 16));
    return { c, k, w, p };
  });
}
function trace(p) { // curva pelos pontos médios: o traço sai redondo mesmo com poucos pontos
  if (p.length < 4) return `M${p[0]} ${p[1]}h.1`;
  let d = `M${p[0]} ${p[1]}`;
  for (let i = 2; i < p.length - 2; i += 2) d += `Q${p[i]} ${p[i + 1]} ${(p[i] + p[i + 2]) / 2} ${(p[i + 1] + p[i + 3]) / 2}`;
  return d + `L${p[p.length - 2]} ${p[p.length - 1]}`;
}
function shapeEl(t) {
  const col = colHex(t.c), sw = NIBS[t.w] || 4, p = t.p, k = t.k || 'p';
  if (k === 'b') return `<rect x="0" y="0" width="256" height="256" fill="${col}" stroke="none"/>`;
  if (p.length < 2) return '';
  if (k === 'p') return `<path d="${trace(p)}" stroke="${col}" stroke-width="${sw}" fill="none"/>`;
  const [x1, y1, x2 = x1, y2 = y1] = p;
  if (k === 'l') return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${sw}"/>`;
  const filled = k === k.toUpperCase(), lx = Math.min(x1, x2), ly = Math.min(y1, y2), rw = Math.abs(x2 - x1), rh = Math.abs(y2 - y1);
  if (k === 'r' || k === 'R') return `<rect x="${lx}" y="${ly}" width="${rw}" height="${rh}" stroke="${col}" stroke-width="${filled ? 0 : sw}" fill="${filled ? col : 'none'}"/>`;
  if (k === 'c' || k === 'C') return `<ellipse cx="${(x1 + x2) / 2}" cy="${(y1 + y2) / 2}" rx="${rw / 2}" ry="${rh / 2}" stroke="${col}" stroke-width="${filled ? 0 : sw}" fill="${filled ? col : 'none'}"/>`;
  if (k === 't' || k === 'T') return `<polygon points="${(x1 + x2) / 2},${ly} ${lx + rw},${ly + rh} ${lx},${ly + rh}" stroke="${col}" stroke-width="${filled ? 0 : sw}" fill="${filled ? col : 'none'}"/>`;
  return '';
}
const sheetSvg = (l) => `<svg class="folha" viewBox="0 0 256 256" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round">${l.map(shapeEl).join('')}</g></svg>`;
function pic(k) {
  if (!k) return '<div class="folha vazia"><p>Não deu tempo de desenhar</p></div>';
  if (PICS[k]) return sheetSvg(unpack(PICS[k]));
  if (!asked.has(k)) {
    asked.add(k); clearTimeout(askT);
    askT = setTimeout(() => { const ids = [...asked].filter((i) => !PICS[i]); asked.clear(); if (ids.length) tell({ t: 'pics', ids }); }, 60);
  }
  return '<div class="folha vazia"><p>Chegando…</p></div>';
}
function inkNow() { // o desenho desta etapa; sobrevive se a página recarregar
  const k = `${S.st.code}.${S.st.game}.${S.st.step}${deQuem()}`;
  if (S.ink?.k !== k) { const kept = store.get('ink'); S.ink = kept?.k === k ? { tool: 'p', fill: false, r: [], ...kept, l: unpack(kept.d) } : { k, l: [], r: [], c: 0, w: 1, tool: 'p', fill: false }; }
  S.ink.r ||= []; S.ink.tool ||= 'p';
  return S.ink;
}
const stepNo = () => `Etapa ${S.st.step + 1} de ${S.st.T}`;
function handed(key, text) { return main('green', key + 'ok', `${S.st.ms !== undefined ? cron() : ''}<h1 class="big">Entregue!</h1><p class="lead">${text} ${missing()}</p>${crowd(inPlay())}`, '<button class="link" data-a="redo">Mudar o que entreguei</button>' + force('Seguir sem esperar')); }
function phrase() {
  const s = S.st, key = rkey('d') + s.step;
  if (s.fora) return outside(key);
  if (s.work) return handed(key, `“${esc(s.work)}” vai virar desenho.`);
  return main('pink', key, `${s.ms !== undefined ? cron() : ''}<h1 class="big">Escreva uma cena maluca</h1><p class="lead">A próxima pessoa vai ter que desenhar isso.</p>${oneField('Sua frase', 60, 'Um gato dirigindo um ônibus')}<button class="btn alt ideia" data-a="idea">Quero uma ideia</button>`, `<button class="btn" form="nf">Entregar</button>${force('Seguir sem esperar')}`);
}
function drawing() {
  const s = S.st, key = rkey('d') + s.step;
  if (s.fora) return outside(key);
  if (s.work) return handed(key, 'Agora alguém vai tentar entender o que é.');
  const ink = inkNow(), full = pack(ink.l).length > INK_MAX, custom = typeof ink.c === 'string' && ink.c.startsWith('#'), shapeMode = ['c', 'r', 't'].includes(ink.tool);
  return main('yellow', key, `${s.ms !== undefined ? cron() : ''}<h1 class="tarefa" style="font-size:${roomy(s.task, 330, 68, 30)}px">${esc(s.task)}</h1>
    <div class="pad ${full ? 'cheio' : ''}" data-pad data-key="pad">${sheetSvg(ink.l)}</div>
    <div class="tools" role="radiogroup" aria-label="Ferramenta" data-key="tools">${TOOLS.map(([k, n, svg]) => `<button role="radio" data-a="tool" data-v="${k}" aria-checked="${ink.tool === k}" aria-label="${n}" title="${n}"><svg viewBox="0 0 24 24" aria-hidden="true">${svg}</svg></button>`).join('')}${shapeMode ? `<button type="button" class="fill-tog" data-a="fillTog" aria-pressed="${!!ink.fill}" title="Preencher forma">${ink.fill ? 'Cheio' : 'Borda'}</button>` : ''}</div>
    <div class="cores gartic" role="radiogroup" aria-label="Cor" data-key="cores">${PENS.map(([c, n], i) => `<button role="radio" data-a="pen" data-v="${i}" aria-checked="${ink.c === i}" aria-label="${n}" style="--c:${c}">${i === 2 ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 20l-6-6L14 3l7 7-10 10zM8 9l7 7" fill="none" stroke="#0c2e25" stroke-width="2.500" stroke-linejoin="round"/></svg>' : ''}</button>`).join('')}<label class="cor-livre ${custom ? 'on' : ''}" title="Outra cor" style="--c:${custom ? ink.c : '#ff5a4d'}"><input type="color" data-c="custom" value="${colHex(ink.c)}" aria-label="Escolher outra cor"><span>+</span></label></div>
    <div class="pontas" data-key="pontas"><div role="radiogroup" aria-label="Grossura">${NIBS.map((w, i) => `<button role="radio" data-a="nib" data-v="${i}" aria-checked="${ink.w === i}" aria-label="${['Fino', 'Médio', 'Grosso', 'Gigante'][i]}"><i style="--w:${[5, 10, 16, 22][i]}px"></i></button>`).join('')}</div><button data-a="undo" ${ink.l.length ? '' : 'disabled'}>↩</button><button data-a="redostroke" ${ink.r.length ? '' : 'disabled'}>↪</button><button data-a="wipe" ${ink.l.length ? '' : 'disabled'}>${S.arm === 'wipe' ? 'Limpar?' : 'Limpar'}</button></div>`,
  `<button class="btn" data-a="hand" ${ink.l.length ? '' : 'disabled'}>${full ? 'Acabou a tinta: entregar' : 'Entregar'}</button>${force('Seguir sem esperar')}`, 'desenha');
}
function telling() {
  const s = S.st, key = rkey('d') + s.step;
  if (s.fora) return outside(key);
  if (s.work) return handed(key, `Para você, era “${esc(s.work)}”.`);
  return main('sky', key, `${s.ms !== undefined ? cron() : ''}<h1 class="big q">O que é isto?</h1><div class="quadro" data-key="qd">${pic(s.pic)}</div>${oneField(`Desenho de ${esc(P(s.from).name)}. Descreva a cena`, 60, 'Um chute vale')}`, `<button class="btn" form="nf">Entregar</button>${force('Seguir sem esperar')}`);
}
function album() {
  const s = S.st, l = s.steps, cur = l[l.length - 1], old = l[l.length - 2], end = l.length === s.T, last = s.page === s.pages - 1, mine = s.owner === s.me;
  const show = (x) => x.k === 'd' ? `<div class="quadro">${pic(x.v)}</div>` : `<p class="frase" style="font-size:${roomy(x.v, 300, 150, 38)}px">${esc(x.v)}</p>`;
  const did = (x, first) => `<p class="autor">${orn(P(x.by))}<span>${x.by === s.me ? 'Você' : esc(P(x.by).name)} ${x.k === 'd' ? 'desenhou' : first ? 'escreveu' : 'entendeu'}</span></p>`;
  return main(['pink', 'yellow', 'sky', 'green'][s.book % 4], rkey('a') + s.book, `<h1 class="big q">Caderno de ${mine ? 'você' : esc(P(s.owner).name)}</h1>
    ${old ? `<div class="antes" data-key="o${s.page}">${old.k === 'd' ? `<div class="quadro">${pic(old.v)}</div>` : `<p>“${esc(old.v)}”</p>`}</div>` : ''}
    <div class="agora" data-key="n${s.page}">${did(cur, l.length === 1)}${show(cur)}</div>
    ${end ? `<div class="tag" data-key="end"><p>Começou como</p><strong style="font-size:${fit(l[0].v, 270, 26)}px">${esc(l[0].v)}</strong><p>e terminou como</p><strong style="font-size:${fit(cur.v, 270, 26)}px">${esc(cur.v)}</strong></div>` : ''}`,
  mine || isHost() ? btn('page', last ? 'Votar no melhor desenho' : end ? 'Próximo caderno' : 'Virar a página') + (isHost() && !last ? force('Pular para a votação') : '') : `<p class="waiting">${esc(P(s.owner).name)} está virando as páginas</p>`);
}
function artVote() {
  const s = S.st, key = rkey('v'), v = s.gallery.find((g0) => g0.id === s.myVote);
  if (s.fora) return outside(key);
  if (s.myVote || !s.gallery.some((g0) => !g0.own)) return main('red', key + 'ok', `<h1 class="big">Voto guardado</h1><p class="lead">${missing('Falta 1 voto.', 'Faltam # votos.')}</p>${v ? `<div class="quadro">${pic(v.id)}</div>` : ''}${crowd(inPlay())}`, force('Encerrar a votação'));
  return main('red', key, `<h1 class="big">O melhor desenho</h1><p class="lead">Vale o mais bonito ou o mais engraçado. No seu não dá.</p><ul class="galeria">${s.gallery.map((x) => `<li data-key="g${x.id}"><button data-a="pickArt" data-id="${x.id}" aria-pressed="${S.pick === x.id}" ${x.own ? 'disabled' : ''}>${pic(x.id)}<span>${x.own ? 'Seu desenho' : esc(x.q)}</span></button></li>`).join('')}</ul>`, btn('artVote', S.pick ? 'Votar neste' : 'Escolha um desenho', S.pick ? '' : 'disabled') + force('Encerrar a votação'));
}
function arted() {
  const s = S.st, key = rkey('A'), top = s.best[0], many = s.best.length > 1;
  if (S.suspense) return main('red', key + 's', suspense(inPlay().map((p) => p.id), 'A obra-prima é de…'));
  const names = [...new Set(s.best.map((b) => b.by))].map((i) => i === s.me ? 'Você' : P(i).name).join(' e ');
  return main('green', key, `<div class="stage tight">${top ? `<div class="quadro premio">${pic(top.id)}</div>` : ''}<h1 class="big pop" style="font-size:${fit(names || 'Ninguém votou', 330, 56)}px">${esc(names || 'Ninguém votou')}</h1>${top ? `<p class="lead">${many ? 'Empate, com' : 'Com'} ${top.n === 1 ? '1 voto' : top.n + ' votos'}${many ? ' cada' : ''}. A frase era “${esc(top.q)}”.</p>` : ''}</div>
    ${prendaCard()}${s.rank.length > 1 ? `<h2>Os mais votados</h2><ul class="galeria">${s.rank.slice(1).map((x) => `<li><div>${pic(x.id)}<span>${esc(P(x.by).name)}, ${x.n === 1 ? '1 voto' : x.n + ' votos'}</span></div></li>`).join('')}</ul>` : ''}<h2>Placar</h2>${scores()}`, onward(), 'result');
}
const NEW_SCREENS = { quote, quoted: quoted2, confess, whose, owned, hint, sort: sorting, sorted: sorted2, phrase, draw: drawing, tell: telling, album, art: artVote, arted };

/* toques */
const keepInk = () => { const { k, l, c, w } = S.ink, d = pack(l); store.set('ink', { k, c, w, d }); return d; };
const NEW_ACTS = {
  fonte(d) { S.st.cfg = { ...S.st.cfg, fonte: d.v }; tell({ t: 'cfg', cfg: S.st.cfg }); },
  mundo(d) { S.st.cfg = { ...S.st.cfg, mundo: d.v }; tell({ t: 'cfg', cfg: S.st.cfg }); },
  crava() { const k = rkey('q'); buzz(14); S.crava = S.crava === k ? null : k; },
  quote(d) { const k = rkey('q'); buzz(12); tell({ t: 'quote', v: d.v, conf: S.crava === k }); S.crava = null; },
  whose() { if (S.pick) tell({ t: 'whose', target: S.pick }); },
  sel(d) { // toca em um, depois no lugar onde ele deve ficar
    buzz(10); S.arm = null;
    if (!S.sel || S.sel === d.id) { S.sel = S.sel === d.id ? null : d.id; return; }
    tell({ t: 'place', id: S.sel, to: S.st.list.indexOf(d.id) }); S.sel = null;
  },
  nudge(d) { buzz(10); tell({ t: 'place', id: S.sel, to: S.st.list.indexOf(S.sel) + Number(d.v) }); },
  agree() { buzz(12); S.sel = null; tell({ t: 'agree' }); },
  shut() { const k = 'fila' + rkey('O'); buzz(14); if (S.arm !== k) { S.arm = k; return; } S.arm = null; adianta(); 
  },
  idea() { const l = S.st.ideas; if (!l.length) return; S.ideaAt = ((S.ideaAt ?? -1) + 1) % l.length; const el = $('main:not(.bye) #nt'); if (el) el.value = l[S.ideaAt]; buzz(10); },
  pen(d) { S.ink.c = Number(d.v); if (S.ink.c === 2 && !S.ink.w) S.ink.w = 2; if (S.ink.c === 2 && S.ink.tool === 'b') S.ink.tool = 'p'; },
  tool(d) { buzz(8); S.ink.tool = d.v; },
  fillTog() { buzz(8); S.ink.fill = !S.ink.fill; },
  nib(d) { S.ink.w = Number(d.v); },
  undo() { const last = S.ink.l.pop(); if (last) S.ink.r.push(last); sendSketch(); },
  redostroke() { const next = S.ink.r.pop(); if (next) S.ink.l.push(next); sendSketch(); },
  wipe() { if (armed('wipe')) { S.ink.r = []; S.ink.l = []; keepInk(); } },
  hand() { const d = keepInk(); if (d) tell({ t: 'pass', step: S.st.step, d }); },
  redo() { tell({ t: 'redo' }); },
  page() { tell({ t: 'page', at: S.st.page }); },
  pickArt(d) { buzz(10); S.pick = S.pick === d.id ? null : d.id; },
  artVote() { if (S.pick) tell({ t: 'art', v: S.pick }); },
};
const NEW_FORMS = {
  say(f) {
    const el = $('#nt', f), text = el.value.trim(), s = S.st;
    if (!text) return need(el, 'Escreva alguma coisa.');
    if (s.phase === 'hint' && /\d/.test(text)) return need(el, 'Sem números! Dê um exemplo.');
    el.blur();
    tell(s.phase === 'confess' || s.phase === 'hint' ? { t: s.phase, text } : { t: 'pass', step: s.step, text });
  },
};

/* a mão no papel (pincel, reta, círculo, retângulo, triângulo e balde de fundo) */
let pen = null, sketchT = 0;
function sendSketch() { clearTimeout(sketchT); const d = keepInk(), step = S.st.step; sketchT = setTimeout(() => { if (d && S.st?.phase === 'draw') tell({ t: 'sketch', step, d }); }, 700); } // se a mesa seguir sem esperar, vale o que já foi desenhado
const penAt = (e, r) => [Math.max(0, Math.min(255, ((e.clientX - r.left) / r.width) * 256)), Math.max(0, Math.min(255, ((e.clientY - r.top) / r.height) * 256))].map(Math.round);
document.addEventListener('input', (e) => {
  if (e.target.dataset?.c === 'custom' && S.ink) { S.ink.c = e.target.value.toLowerCase(); render(); }
});
document.addEventListener('pointerdown', (e) => {
  const el = e.target.closest?.('main:not(.bye) [data-pad]');
  if (!el || !e.isPrimary || e.button || lost || pen) return;
  e.preventDefault();
  if (pack(S.ink.l).length > INK_MAX) return toast('Acabou a tinta. Desfaça algo ou entregue.');
  const tool = S.ink.tool || 'p';
  S.ink.r = [];
  if (tool === 'b') { // balde de fundo: preenche o quadro inteiro com a cor atual
    S.ink.l.push({ c: S.ink.c, k: 'b', w: 0, p: [0, 0] });
    sendSketch(); render(); return;
  }
  el.setPointerCapture(e.pointerId);
  const k = ['c', 'r', 't'].includes(tool) && S.ink.fill ? tool.toUpperCase() : tool;
  const r = el.firstElementChild.getBoundingClientRect(), [x, y] = penAt(e, r);
  const t = { c: S.ink.c, k, w: S.ink.w, p: k === 'p' ? [x, y] : [x, y, x, y] };
  pen = { id: e.pointerId, el, r, t, room: INK_MAX + 400 - pack(S.ink.l).length };
  S.ink.l.push(t); render();
});
document.addEventListener('pointermove', (e) => {
  if (!pen || e.pointerId !== pen.id) return;
  const p = pen.t.p, k = pen.t.k;
  if (k === 'p') {
    for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) {
      const [x, y] = penAt(q, pen.r);
      if (Math.hypot(x - p[p.length - 2], y - p[p.length - 1]) >= 2.5 && p.length * 2 < pen.room) p.push(x, y);
    }
    pen.el.querySelector('g')?.lastElementChild?.setAttribute('d', trace(p));
    return;
  }
  const [x, y] = penAt(e, pen.r);
  p[2] = x; p[3] = y;
  const el = pen.el.querySelector('g')?.lastElementChild;
  if (!el) return;
  const [x1, y1] = p, lx = Math.min(x1, x), ly = Math.min(y1, y), rw = Math.abs(x - x1), rh = Math.abs(y - y1);
  if (k === 'l') { el.setAttribute('x2', x); el.setAttribute('y2', y); }
  else if (k === 'r' || k === 'R') { el.setAttribute('x', lx); el.setAttribute('y', ly); el.setAttribute('width', rw); el.setAttribute('height', rh); }
  else if (k === 'c' || k === 'C') { el.setAttribute('cx', (x1 + x) / 2); el.setAttribute('cy', (y1 + y) / 2); el.setAttribute('rx', rw / 2); el.setAttribute('ry', rh / 2); }
  else if (k === 't' || k === 'T') { el.setAttribute('points', `${(x1 + x) / 2},${ly} ${lx + rw},${ly + rh} ${lx},${ly + rh}`); }
});
for (const ev of ['pointerup', 'pointercancel']) document.addEventListener(ev, (e) => { if (!pen || e.pointerId !== pen.id) return; pen = null; if (S.st?.phase === 'draw') { sendSketch(); render(); } });

// a fila desliza até a posição nova
const flipFrom = () => new Map([...document.querySelectorAll('main:not(.bye) .fila:not(.fim) > li')].map((x) => [x.dataset.key, x.getBoundingClientRect().top]));
function flipTo(was) {
  if (!was.size || calm.matches) return;
  for (const x of document.querySelectorAll('main:not(.bye) .fila:not(.fim) > li')) {
    const d = (was.get(x.dataset.key) ?? NaN) - x.getBoundingClientRect().top;
    if (Math.abs(d) > 2) x.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.77, 0, .175, 1)' });
  }
}

/* tutorial: três ou quatro cenas para cada jogo */
const tBar = (y, w, t, c) => tBox(12, y, w, 46, c, 12) + `<text x="28" y="${y + 33}" font-size="28" style="text-anchor:start" fill="#0c2e25">${t}</text>`;
const tInk = '<g fill="none" stroke="#0c2e25" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><circle cx="160" cy="92" r="34"/><path d="M134 68l-4-28 22 16M186 68l4-28-22 16M146 88v2M174 88v2M152 106q8 7 16 0M118 98H92M118 108l-24 8M202 98h26M202 108l24 8"/></g>';
const NEW_TUT = {
  disse: (c, cfg) => cfg.fonte === 'mesa' ? [
    tAsk(c, 'pink', 'Sai uma pergunta. Responda em segredo.', ['Qual foi o seu', 'maior mico?']),
    ['sky', 'Quem escreveu esta resposta? Vote.', `${tPop(200, tBox(4, 20, 312, 86, '#fff', 18) + tText('“Caí na piscina', 160, 58) + tText('de terno”', 160, 92))}${tRow(c)}${TX.map((x, i) => tFly(1100 + i * 220, 0, 60, tVote(x, 176))).join('')}`],
    ['green', 'Acertou, 1 ponto. Enganou a mesa, também.', `${tG('tgrow', 900, tDoll(c[1], 100, 40, 120))}${[0, 2, 3].map((k, i) => tDoll(c[k], [12, 124, 236][i], 218, 72)).join('')}${tPop(1500, tPts(236, 70, '+1'))}${tPop(1900, tPts(92, 222, '+1'))}`],
  ] : [
    ['yellow', 'Sai uma frase que alguém disse de verdade.', `${tPop(250, tBox(4, 12, 312, 118, '#fff', 18) + tText('“Eu tenho as', 160, 60, 32) + tText('melhores palavras”', 160, 102, 32))}${c.map((p, i) => tG('thop', 1500 + i * 180, tDoll(p, TX[i] - 36, 208, 72))).join('')}`],
    ['sky', 'São três suspeitos. Escolha um.', `${tFly(200, -170, 0, tBox(4, 8, 148, 190, '#ffc83d', 22) + tDoll({ skin: 'trump' }, 18, 28, 120))}${tFly(500, 170, 0, tBox(168, 8, 148, 190, '#ff9dba', 22) + tDoll({ skin: 'borat' }, 182, 28, 120))}${tPop(1100, `<circle cx="160" cy="104" r="26" fill="#fff" stroke="#0c2e25" stroke-width="4"/>${tText('ou', 160, 113)}`)}${tRow(c, 218)}`],
    ['green', 'Acertou quem falou? Um ponto.', `${tG('tgrow', 700, tDoll({ skin: 'trump' }, 96, 30, 128))}${tRow(c)}${[0, 2, 3].map((k, i) => tPop(1500 + i * 180, tPts(TX[k] + 22, 226, '+1'))).join('')}`],
  ],
  ordem: (c) => [
    ['sky', 'Cada um recebe um número secreto.', `${tQuad(c)}${TQ.map(([x, y], i) => tPop(400 + i * 350, tCard(x, y + 8, 76, ['73', '5', '41', '98'][i], i ? '#fff' : '#ffc83d'))).join('')}`],
    ['yellow', 'Dê um exemplo que valha o seu número.', `${tText('Coisas assustadoras', 160, 34, 28)}${tDoll(c[0], 14, 138, 144)}${tCard(238, 196, 76, '73', '#ffc83d')}${tPop(700, tSay(160, 62, 220, 'Barata voadora', 86))}`],
    ['pink', 'Monte a fila que você acha certa.', `${tFly(1300, 0, 114, tBar(20, 200, 'Joaninha', '#8fd0f0'))}${tBar(78, 240, 'Trovão', '#ffc83d')}${tFly(1300, 0, -114, tBar(136, 296, 'Barata voadora', '#ff9dba'))}${tRow(c, 222)}`],
    ['green', 'Os números aparecem. Comparem as filas!', `${[['Joaninha', 200, '5', '#8fd0f0'], ['Trovão', 240, '41', '#ffc83d'], ['Barata voadora', 296, '73', '#ff9dba']].map(([t, , v, k], i) => tBar(10 + i * 62, 230, t, k) + tPop(500 + i * 400, tCard(280, 11 + i * 62, 64, v))).join('')}${tRow(c, 222)}${TX.map((x, i) => tPop(2000 + i * 150, tPts(x + 22, 222, '+1'))).join('')}`],
  ],
  desenho: (c) => [
    tAsk(c, 'pink', 'Cada um escreve uma cena maluca.', ['Um gato', 'na academia']),
    ['yellow', 'A próxima pessoa desenha a sua frase.', `${tBox(60, 6, 200, 168, '#fff', 14)}${tFly(500, 0, 30, tInk)}${tDoll(c[1], 110, 188, 100)}`],
    ['sky', 'A seguinte só vê o desenho e diz o que é.', `<g transform="translate(-52 0)">${tBox(60, 6, 200, 168, '#fff', 14)}${tInk}</g>${tDoll(c[2], 200, 178, 112)}${tPop(900, tSay(108, 196, 212, 'Uma onça brava', 200))}`],
    ['green', 'No fim, a mesa vê no que deu. E ri.', `${tPop(200, tCard(160, 6, 276, 'Gato na academia'))}${tArrow(160, 84, 180)}${tPop(900, tCard(160, 124, 230, 'Onça brava', '#ffc83d'))}${c.map((p, i) => tG('thop', 1500 + i * 180, tDoll(p, TX[i] - 36, 208, 72))).join('')}`],
  ],
};
