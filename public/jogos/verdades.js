'use strict';
/* Duas Verdades e uma Mentira: três papéis presos com fita, e um deles é conversa fiada. Regras em jogos/verdades.js. */
const VER_MAX = 80; // letras por frase, igual ao servidor
const VER_COR = ['#ffe27a', '#9ad8f5', '#ffb3c9'];

/* ---------- escrever: o que está neste celular vale mais do que o que o servidor já recebeu ---------- */
function verMeu() {
  const s = S.st, k = `${s.code}${s.game}.${s.me}`;
  if (S.verL?.k !== k) {
    const g = store.get('verRasc');
    S.verL = g?.k === k ? g : { k, l: [0, 1, 2].map((i) => s.meu?.l[i] || ''), falsa: s.meu?.falsa ?? null, id: [0, 1, 2] };
  }
  return S.verL;
}
let verT = 0;
function verGuarda() {
  const o = verMeu(); store.set('verRasc', o);
  clearTimeout(verT); verT = setTimeout(() => { verT = 0; if (S.st?.phase === 'ver_escreve' && !P(S.st.me).done) tell({ t: 'ver_rasc', l: o.l, falsa: o.falsa }); }, 500);
}
const verLisa = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
function verFalta() { // o que o botão diz enquanto não dá para guardar
  const { l, falsa } = verMeu(), n = l.filter((t) => !t.trim()).length, lisas = l.map(verLisa).filter(Boolean);
  return n ? n === 3 ? 'Escreva três frases' : n === 1 ? 'Falta 1 frase' : `Faltam ${n} frases` : new Set(lisas).size < lisas.length ? 'Duas frases estão iguais' : falsa === null ? 'Marque a mentira' : '';
}
// a ideia é o começo da frase: um toque põe no papel, e a pessoa só completa
const verIdeia = (i) => { const { id } = verMeu(), l = S.st.ideias; return l[id[i] % l.length] || ''; };
const verUsou = (i) => verMeu().l[i].startsWith(verIdeia(i));
function verFolhinha(i) {
  const o = verMeu(), t = o.l[i], ideia = verIdeia(i), usou = verUsou(i), livre = !t.trim();
  return `<li class="verpapel ${o.falsa === i ? 'falsa' : ''}" data-key="f${i}" style="--c:${VER_COR[i]}"><label for="ver${i}">Frase ${i + 1}</label><button type="button" class="vermarca" data-a="verFalsa" data-i="${i}" aria-pressed="${o.falsa === i}">${o.falsa === i ? 'É a mentira' : 'É mentira?'}</button>
    <textarea id="ver${i}" data-ver="${i}" rows="2" maxlength="${VER_MAX}" autocomplete="off" autocapitalize="sentences" enterkeyhint="${i < 2 ? 'next' : 'done'}" placeholder="Algo sobre você, de verdade ou não">${esc(t)}</textarea>
    <div class="verideia" data-key="id">${livre ? `<button type="button" data-a="verUsa" data-i="${i}"><small>Comece com</small><b>${esc(ideia)}…</b></button>` : `<span>${usou && t.trim().length <= ideia.length + 1 ? 'Agora complete a frase.' : ''}</span>`}<button type="button" class="veroutra" data-a="verOutra" data-i="${i}" ${livre || usou && t.trim() === ideia ? '' : 'hidden'}>Outra ideia</button></div></li>`;
}
function verEscreve() {
  const s = S.st, key = rkey('vE');
  if (s.fora) return outside(key, force('Seguir sem esperar'));
  if (P(s.me).done) return main('green', key + 'ok', `<h1 class="big q">Guardado!</h1>${cron()}<p class="lead">${missing()} Vá treinando a cara de paisagem: as três frases aparecem misturadas.</p>${s.vezes && inPlay().length > s.vezes ? `<p class="note">A mesa está cheia: ${s.vezes} pessoas sorteadas têm a vez. Quem ficar sem ganha 2 pontos e começa na frente na próxima.</p>` : ''}<button class="link" data-key="muda" data-a="verMuda">Mudar minhas frases</button>${crowd(inPlay())}`, force('Seguir sem esperar'));
  const falta = verFalta();
  return main('pink', key, `<div class="vertopo" data-key="topo"><h1 class="big q">Três frases sobre você</h1>${cron()}</div>
    <ol class="verfolha" data-key="folha">${[0, 1, 2].map(verFolhinha).join('')}</ol><p class="note" data-key="nota">Mentira boa parece verdade. Verdade boa parece mentira.</p>`,
  `<button class="btn" data-key="ok" data-a="verDiz" ${falta ? 'disabled' : ''}>${falta || 'Guardar as três'}</button>${force('Seguir sem esperar')}`, 'verescreve');
}

/* ---------- a mesa caça a mentira ---------- */
const verChave = (k) => `${k}${S.st.code}${S.st.game}.${S.st.n}.${S.st.autor}${deQuem()}`;
const verNome = (i) => fit(P(i).name, innerWidth - 150, 38);
function verQuem(sub) { // de quem são as frases
  const s = S.st, eu = s.autor === s.me;
  return `<div class="verquem" data-key="quem">${orn(P(s.autor))}<div><small>Pessoa ${s.n} de ${s.de}</small><h1 style="font-size:${eu ? 34 : verNome(s.autor)}px">${eu ? 'É a sua vez' : esc(P(s.autor).name)}</h1>${s.sem && s.n === 1 && s.phase === 'ver_vota' ? '<p class="versem">Escreveu e não teve a vez? Mais 2.</p>' : `<p>${sub}</p>`}</div></div>`;
}
function verVota() {
  const s = S.st, key = verChave('vV'), eu = s.autor === s.me, pe = force('Revelar sem esperar');
  const papel = (t, i, cls = '') => `<p class="verfrase ${cls}" data-key="t${i}" style="--c:${VER_COR[i]}"><span>${esc(t)}</span></p>`;
  if (eu) return main('yellow', key, `${verQuem('Leia as três em voz alta, com a mesma cara.')}${cron()}<div class="verlista" data-key="l">${s.frases.map((t, i) => papel(t, i)).join('')}</div><p class="lead" data-key="falta">${missing('Falta 1 voto.', 'Faltam # votos.')} Responda às perguntas da mesa. Ou enrole.</p>`, pe, 'vervota');
  if (s.fora || s.meu !== null) return main('yellow', key, `${verQuem(s.fora ? 'Qual delas é mentira? Opine em voz alta.' : 'Voto guardado. Não entregue.')}${cron()}<div class="verlista" data-key="l">${s.frases.map((t, i) => papel(t, i, s.meu === i ? 'minha' : '')).join('')}</div><p class="lead" data-key="falta">${missing('Falta 1 voto.', 'Faltam # votos.')}</p>`, pe, 'vervota');
  const p = S.verP?.k === key ? S.verP.v : null;
  return main('yellow', key, `${verQuem('Qual destas é a mentira?')}${cron()}<div class="verlista" data-key="l" role="group" aria-label="Qual é a mentira?">${s.frases.map((t, i) => `<button class="verfrase" data-key="t${i}" data-a="verPega" data-i="${i}" aria-pressed="${p === i}" style="--c:${VER_COR[i]}"><span>${esc(t)}</span></button>`).join('')}</div>`,
    btn('verChuta', p === null ? 'Toque na mentira' : 'Essa é a mentira', `data-key="ok" ${p === null ? 'disabled' : ''}`) + pe, 'vervota');
}

/* ---------- a revelação ---------- */
const VER_PERGUNTA = ['Quando foi isso?', 'Quem estava junto?', 'E como terminou?', 'Tem foto? Tem prova?', 'Quem mais sabe disso?', 'Faria de novo?', 'Onde foi, exatamente?', 'E o que você falou na hora?', 'Qual foi a pior parte?', 'O que você não contou ainda?']; // dez: uma por vez, sem repetir
const verCaras = (l, cabem = 9) => `<i class="vercaras">${l.slice(0, cabem).map((i) => orn(P(i), '', true)).join('')}${l.length > cabem ? `<b>+${l.length - cabem}</b>` : ''}</i>`;
function verGente(l) { return l.length > 3 ? `${l.slice(0, 2).map(vc).join(', ')} e mais ${l.length - 2}` : lista(l.map(vc)); }
function verRevela() {
  const s = S.st, key = verChave('vR'), eu = s.autor === s.me, quem = (i) => Object.keys(s.votos).filter((v) => s.votos[v] === i);
  if (S.suspense) return main('yellow', key + 's', `${verQuem(s.rufa ? 'A mesa foi toda na mesma…' : new Set(Object.values(s.votos)).size > 2 ? 'Cada um foi para um lado…' : 'A mentira é…')}<div class="verlista versusp">${s.frases.map((t, i) => `<div class="verfrase" style="--c:${VER_COR[i]};--i:${i}"><span>${esc(t)}</span>${verCaras(quem(i))}</div>`).join('')}</div>`, '', 'vervota');
  const acertou = quem(s.falsa), caiu = Object.keys(s.votos).filter((i) => s.votos[i] !== s.falsa), ponto = Math.min(3, caiu.length);
  // cada desfecho tem a sua frase: a mesa inteira, ninguém, uma pessoa só contra o resto, ou rachada
  const pegou = s.meu === s.falsa, varios = acertou.length + caiu.length > 1, todos = varios && !acertou.length, zero = varios && !caiu.length, so = (l) => l.length === 1 && acertou.length + caiu.length > 2;
  const t = todos ? eu ? 'Enganou a mesa toda!' : 'Todo mundo caiu!' : zero ? eu ? 'Ninguém caiu!' : 'Ninguém caiu nessa!' : eu ? so(acertou) ? 'Quase todos caíram!' : caiu.length ? `Você enganou ${caiu.length}!` : 'Ninguém caiu!'
    : s.meu === null ? 'Era mentira!' : pegou ? so(acertou) ? 'Só você pegou!' : 'Você pegou a mentira!' : so(caiu) ? 'Só você caiu!' : 'Você caiu!';
  const nomes = caiu.length > 3 ? caiu.includes(s.me) ? `Você e mais ${caiu.length - 1} caíram.` : `${caiu.length} pessoas caíram.` : caiu.length && `${primeira(verGente(caiu))} ${caiu.length > 1 ? 'caíram' : 'caiu'}.`; // com muita gente, as caras já estão nos papéis
  const sub = eu ? todos ? `Mais ${ponto} para você. Que cara de pau!` : so(acertou) ? `Mais ${ponto}. Só ${vc(acertou[0])} desconfiou.` : caiu.length ? `Mais ${ponto} para você${caiu.length > 3 ? ', que é o máximo.' : `. ${nomes}`}` : 'A mesa conhece você bem demais.'
    : todos ? `Mais ${ponto} para ${esc(P(s.autor).name)}.` : zero ? `${pegou ? 'Mais 2 para cada um. ' : ''}Mentira fraca!` : `${pegou ? 'Mais 2. ' : ''}${!pegou && so(caiu) ? 'O resto da mesa nem piscou.' : caiu.length ? nomes : acertou.length ? 'Ninguém caiu nessa.' : 'Ninguém votou.'}`;
  // a verdade em que menos gente acreditou é a que rende história
  const vs = [0, 1, 2].filter((i) => i !== s.falsa).sort((a, b) => quem(b).length - quem(a).length || s.frases[b].length - s.frases[a].length)[0];
  return main(eu ? caiu.length ? 'green' : 'sky' : s.meu === s.falsa ? 'green' : s.meu === null ? 'sky' : 'red', key, `<div class="verplaca" data-key="placa" role="status"><h1 style="font-size:${Math.min(40, Math.floor(335 / (t.length * 0.56)))}px">${t}</h1><p>${sub}</p></div>
    <div class="verlista" data-key="l">${s.frases.map((f, i) => `<div class="verfrase ${i === s.falsa ? 'falsa' : 'certa'}" data-key="t${i}" style="--c:${VER_COR[i]}"><span>${esc(f)}</span><div><em>${i === s.falsa ? 'Mentira' : i === vs ? 'Verdade: conte essa!' : 'Verdade'}</em>${quem(i).length ? verCaras(quem(i), i === vs ? 3 : 6) : ''}</div></div>`).join('')}</div>
    <div class="verconta" data-key="conta">${orn(P(s.autor), '', true)}<p><b>${eu ? 'Conte a história!' : `Conta, ${esc(P(s.autor).name)}!`}</b><span>${VER_PERGUNTA[(s.n + s.game * 3) % VER_PERGUNTA.length]}</span></p></div>`,
  eu || s.junto && s.gente.includes(s.autor) ? btn('verSegue', s.n < s.de ? 'Contei! Próxima pessoa' : 'Contei! Ver os pontos', 'data-key="ok"') : isHost() ? force('Seguir para a próxima') : `<p class="waiting">${esc(P(s.autor).name)} conta e passa a vez</p>`, 'vervota verfinal');
}

/* ---------- o fim ---------- */
function verFim() {
  const s = S.st, key = rkey('vF');
  if (s.nada) return main('sky', key, `<div class="stage tight"><h1 class="big pop">Ninguém contou nada!</h1><p class="lead">O tempo acabou sem nenhum trio de frases pronto. Na próxima, toque em “Comece com” e complete a ideia.</p></div><h2>Placar</h2>${scores()}`, onward(), 'result');
  const topo = Math.max(...s.hist.map((o) => o.caiu)), melhor = topo ? s.hist.filter((o) => o.caiu === topo) : [], faro = Object.entries(s.faro).filter(([i]) => P(i).name !== 'Quem saiu').sort((a, b) => b[1][0] - a[1][0]), m = faro[0]?.[1][0] || 0, bons = faro.filter(([, [n]]) => n === m).map(([i]) => i);
  const t = melhor.length === 1 ? 'A mentira da noite' : melhor.length ? 'As mentiras da noite' : 'Ninguém enganou ninguém';
  return main('green', key, `<div class="stage tight"><h1 class="big pop" style="font-size:${fit(t, 330, 46)}px">${t}</h1></div>
    ${melhor.slice(0, 3).map((o) => `<div class="vermelhor">${orn(P(o.i), '', true)}<p><b>${you(o.i)}</b><span>“${esc(o.mentira)}”</span><small>${o.caiu} de ${o.de} ${o.de > 1 ? 'acreditaram' : 'acreditou'}</small></p></div>`).join('')}
    ${m ? `<p class="lead">Melhor faro: ${verGente(bons)}, com ${m} ${m > 1 ? 'mentiras pegas' : 'mentira pega'}.</p>` : ''}
    ${prendaCard()}<h2>Placar</h2>${scores()}${s.sem.length ? `<p class="note">Mais 2 para quem escreveu e não teve a vez: ${lista(s.sem.map(vc))}. Na próxima, ${s.sem.length > 1 ? 'começam' : 'começa'} na frente.</p>` : ''}<h2>Todas as mentiras</h2><ul class="vertodas">${s.hist.map((o, i) => `<li data-key="h${i}">${orn(P(o.i), '', true)}<p><b>${you(o.i)}</b> ${esc(o.mentira)}</p><em>${o.caiu}</em></li>`).join('')}</ul><p class="note">O número é quanta gente acreditou.</p>`, onward(), 'result');
}

/* ---------- ligações com o app ---------- */
NEW_RESULTS.push('ver_fim'); NEW_SUSP.push('ver_revela');
Object.assign(NEW_SCREENS, { ver_escreve: verEscreve, ver_vota: verVota, ver_revela: verRevela, ver_fim: verFim });
const verCampo = (i) => $(`main:not(.bye) [data-ver="${i}"]`);
function verPoe(i, t) { // o campo já tocado não obedece mais ao HTML: o texto entra direto
  const el = verCampo(i); verMeu().l[i] = t; if (el) el.value = t;
  verGuarda(); render(); if (el) { el.focus(); el.setSelectionRange(t.length, t.length); }
}
Object.assign(NEW_ACTS, {
  verUsa(d) { const i = Number(d.i); buzz(12); verPoe(i, verIdeia(i) + ' '); },
  verOutra(d) { // pula as ideias que já estão nos outros papéis
    const i = Number(d.i), o = verMeu(), n = S.st.ideias.length, usou = o.l[i].trim() && verUsou(i);
    do o.id[i] = (o.id[i] + 1) % n; while (o.id.some((v, k) => k !== i && v === o.id[i]));
    buzz(10); if (usou) verPoe(i, verIdeia(i) + ' '); else { verGuarda(); render(); }
  },
  verFalsa(d) { const o = verMeu(), i = Number(d.i); o.falsa = o.falsa === i ? null : i; buzz(14); verGuarda(); render(); },
  verDiz() { if (verFalta()) return; const { l, falsa } = verMeu(); clearTimeout(verT); verT = 0; document.activeElement?.blur(); buzz([20, 40, 40]); tell({ t: 'ver_diz', l, falsa }); },
  verMuda() { tell({ t: 'ver_muda' }); },
  verPega(d) { const k = verChave('vV'), i = Number(d.i); S.verP = { k, v: S.verP?.k === k && S.verP.v === i ? null : i }; buzz(14); render(); },
  verChuta() { if (S.verP?.k !== verChave('vV') || S.verP.v === null) return; buzz([20, 40, 40]); tell({ t: 'ver_chuta', v: S.verP.v, n: S.st.n }); },
  verVezes(d) { S.st.cfg = { ...S.st.cfg, verVezes: Number(d.v) }; tell({ t: 'cfg', cfg: S.st.cfg }); },
  verSegue() { buzz(20); tell({ t: 'ver_segue', n: S.st.n }); },
});
document.addEventListener('input', (e) => {
  if (!e.target.dataset?.ver) return;
  const i = Number(e.target.dataset.ver); verMeu().l[i] = e.target.value.replace(/\s*\n\s*/g, ' '); verGuarda(); render();
});
document.addEventListener('focusin', (e) => { // depois que o teclado subiu, o campo fica no meio do que sobrou da tela
  if (e.target.dataset?.ver) setTimeout(() => { if (document.activeElement === e.target) e.target.scrollIntoView({ block: 'center' }); }, 320);
});
document.addEventListener('keydown', (e) => { // o Enter vai para a frase seguinte
  if (e.key !== 'Enter' || e.isComposing || !e.target.dataset?.ver) return;
  e.preventDefault(); const nx = verCampo(Number(e.target.dataset.ver) + 1); if (nx) nx.focus(); else e.target.blur();
});
NEW_OPTIONS.verdades = () => {
  const v = S.st.cfg.verVezes, n = S.st.players.length, vao = v ? Math.min(v, n) : n, min = Math.round((150 + vao * 65) / 60);
  return `${n > 6 || v !== 10 ? `<h2>Quantas pessoas têm a vez?</h2><div class="modes chips" role="group" aria-label="Quantas pessoas têm a vez">${[[6, '6 sorteadas'], [10, '10 sorteadas'], [0, 'Todo mundo']].map(([k, t]) => `<button data-key="vz${k}" data-a="verVezes" data-v="${k}" aria-pressed="${v === k}" ${isHost() ? '' : 'disabled'}>${t}</button>`).join('')}</div>` : ''}<p class="note">Todos escrevem e todos votam. ${n > 2 ? `Com ${n} pessoas, a partida leva uns ${min} minutos.` : ''}${vao < n ? ' Quem escrever e ficar sem a vez ganha 2 pontos e começa na frente na próxima.' : ''}</p>`;
};

// três papéis: dois retos e o da mentira, torto e de nariz comprido
const verArte = `<svg viewBox="0 0 120 120" aria-hidden="true">${dG(`${dP('M10 8h64v36H10z', '#fff')}${dP('M44 42h66v34H44z', '#9ad8f5')}<g transform="rotate(-7 50 96)">${dP('M8 78h78v34H8z', '#ff9dba')}${dE(30, 91, 3.5)}${dE(46, 91, 3.5)}${dP('M44 97h50q7 0 7 5t-7 5H44z', '#ffc83d')}</g>${dL('M20 20h42M20 31h28M55 54h42M55 65h26')}${dL('M90 14l8 8 14-16', '#1f9d5a', 7)}`)}</svg>`;
Object.assign(NEW_GAMES, {
  verdades: { name: 'Duas Verdades e uma Mentira', line: 'Três frases sobre você. A mesa caça a falsa.', art: verArte,
    how: ['Cada um escreve três frases sobre si, em segredo, e marca qual é mentira. Travou? Cada papel traz uma ideia para começar.', 'Uma pessoa por vez: as três frases dela aparecem misturadas. Ela lê em voz alta, a mesa pergunta o que quiser e todos votam na mentira.', 'Com a mentira revelada, a pessoa conta a história da verdade mais difícil de engolir.', 'Com mais de 10 pessoas, 10 são sorteadas para ter a vez. Dá para mudar nos ajustes, e quem fica sem começa na frente na próxima.'],
    pts: 'Achar a mentira vale 2. Cada pessoa enganada vale 1 para quem escreveu, até 3. Escreveu e não teve a vez? Mais 2.' },
});
NEW_PAYS.verdades = 'quem fez menos pontos.';

const tVerPapel = (x, y, w, t, c) => `${tBox(x, y, w, 50, c, 8)}${tText(t, x + w / 2, y + 34, 25)}`;
Object.assign(NEW_TUT, {
  verdades: (c) => [
    ['pink', 'Três frases, uma mentira.', `${['Dormi num barco', 'Caí do palco', 'Tive um pavão'].map((t, i) => tPop(250 + i * 450, tVerPapel(2, 4 + i * 60, 204, t, VER_COR[i]))).join('')}${tPop(1900, tCard(264, 128, 104, 'Mentira', '#d3222a', '#fff'))}${tDoll(c[0], 112, 190, 96)}`],
    ['yellow', 'A mesa vota na mentira.', `${tDoll(c[0], 104, 0, 112)}${tPop(300, tSay(76, 128, 148, 'Que barco?', 60))}${tPop(1100, tSay(236, 128, 156, 'Duvido!', 262))}${c.slice(1).map((p, i) => tDoll(p, 22 + i * 102, 214, 76)).join('')}`],
    ['green', 'Achou a mentira, 2. Enganou alguém, 1 por pessoa.', `${tPop(200, tVerPapel(50, 4, 220, 'Tive um pavão', VER_COR[2]))}${tPop(900, `<g transform="rotate(-8 160 66)">${tCard(160, 48, 150, 'Mentira!', '#d3222a', '#fff')}</g>`)}${[0, 1, 2].map((i) => tDoll(c[i], 14 + i * 102, 178, 88)).join('')}${tPop(1500, tPts(58, 144, '+1'))}${tPop(1900, tPts(160, 144, '+2'))}`],
  ],
});
