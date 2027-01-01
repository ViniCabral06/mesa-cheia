'use strict';
/* Quiz do Casarão: Picles pergunta, os suspeitos aplicam as provas e a mesa foge pelo corredor à meia-noite. Regras em jogos/quiz.js, elenco em elenco.js. */

/* ---------- desenhos ---------- */
// o lençol cobre o boneco da pessoa: chapéu e topo do cabelo continuam de fora, para dar para saber quem é
const QUI_LENCOL = `<path d="M40 15q23 1 25 27l10 44q-7 5-14 0-7 5-14 0-7 5-14 0-7 5-14 0-7 5-14 0l10-44q2-26 25-27z" fill="#fff" ${cs(3)}/><path d="M21 56l-3 20M59 60l2 16" fill="none" stroke="#b9c9e6" stroke-width="3" stroke-linecap="round"/><ellipse cx="32" cy="40" rx="5" ry="7" fill="${CI}"/><ellipse cx="48" cy="40" rx="5" ry="7" fill="${CI}"/><circle cx="34" cy="37" r="1.800" fill="#fff"/><circle cx="50" cy="37" r="1.800" fill="#fff"/><path d="M36 53q4 5 8 0" fill="none" ${cs(3)}/>`;
const quiAlma = (i) => S.st.alma.includes(i);
const quiBoneco = (p, alma = quiAlma(p.id), cls = '') => `<i class="quibon ${alma ? 'alma' : ''} ${cls}">${orn(p, '', !alma && cls === 'rosto')}${alma ? `<svg class="quilencol" viewBox="0 0 80 88" aria-hidden="true">${QUI_LENCOL}</svg>` : ''}</i>`;
const QUI_V = '<svg class="quimarca v" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 5" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const QUI_X = '<svg class="quimarca x" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>';
const QUI_CORES = [['Vermelha', '#ff5a4d'], ['Azul', '#5bb7ec'], ['Verde', '#7ccb5c'], ['Roxa', '#b58ae8']];
const quiTaca = (c, ruim) => `<svg viewBox="0 0 64 72" aria-hidden="true"><path d="M32 44v18M18 66h28" fill="none" ${cs(6)}/><path d="M10 6h44q2 40-22 40T10 6z" fill="#fff" ${cs(4)}/><path d="M13 18h38q-2 24-19 24T13 18z" fill="${c}"/>${ruim ? `<g ${cs(2.5)}><path d="M21 24q0-9 11-9t11 9q0 6-4 7v5H25v-5q-4-1-4-7z" fill="#fff"/></g><circle cx="27.500" cy="25" r="2.600" fill="${CI}"/><circle cx="36.500" cy="25" r="2.600" fill="${CI}"/>` : '<circle cx="25" cy="25" r="3" fill="#fff" opacity=".7"/><circle cx="36" cy="32" r="2" fill="#fff" opacity=".7"/>'}</svg>`;
const QUI_PORTA = `<svg class="quiporta" viewBox="0 0 80 70" aria-hidden="true"><path d="M12 70V34Q12 6 40 6t28 28v36z" fill="#ffe27a" ${cs(5)}/><path d="M68 70V34q0-10-5-17l12 7v46z" fill="#a8643a" ${cs(4)}/><circle cx="40" cy="30" r="9" fill="#fff"/></svg>`;

/* ---------- peças ---------- */
const quiChave = (k, n = '') => `${k}${S.st.code}${S.st.game}.${n}`;
const quiTopo = (t) => `<div class="quitopo" data-key="topo"><strong>${t}</strong>${cron()}</div>`;
const quiFala = (quem, t, humor = '', alto = 84) => `<div class="quifala" data-key="fala">${suspeito(quem, humor)}<div data-key="t${esc(t)}" role="status"><h1 style="font-size:${roomy(t, 225, innerHeight < 667 ? Math.min(alto, 50) : innerHeight < 760 ? alto : 100, 27)}px">${esc(t)}</h1></div></div>`;
const quiRostos = (l) => `<span class="quirostos">${l.map((i) => quiBoneco(P(i), quiAlma(i), 'rosto')).join('')}</span>`;
const quiMesa = () => `<ul class="quimesa ${inPlay().length > 10 ? '' : 'poucos'}" data-key="mesa" aria-label="A mesa">${inPlay().map((p) => `<li data-key="m${p.id}" class="${p.done ? 'ok' : ''}" aria-label="${you(p.id)}${quiAlma(p.id) ? ', fantasma' : ''}: ${p.done ? 'pronto' : 'falta'}">${quiBoneco(p, quiAlma(p.id), 'rosto')}${p.done ? QUI_V : ''}</li>`).join('')}</ul>`;
const quiFora = () => `<p class="note mid" data-key="fora">${isHost() ? 'Você ainda não está na partida. Toque em “Pôr na mesa” para entrar agora.' : `Peça para ${esc(P(S.st.host).name)} pôr você na mesa: dá para entrar agora.`}</p>`;
// continuar: quem já tocou espera; quem comanda sempre pode seguir, mesmo de fora
const quiSegue = (t) => (S.st.fora ? '' : P(S.st.me).done ? `<p class="waiting">${missing()}</p>` : btn('quiVai', t, 'data-key="vai"')) + force('Seguir sem esperar');
function quiEsc(vazio) { // a escolha desta tela, antes de ir para a mesa
  const k = quiChave('', S.st.passo);
  if (S.quiE?.k !== k) S.quiE = { k, v: S.st.meu ?? vazio };
  return S.quiE;
}
function quiUmaVez(k, fn) { if (S.quiU !== k) { S.quiU = k; setTimeout(fn, 60); } }

/* ---------- a pergunta e a resposta, na mesma tela ---------- */
function quiPergunta() {
  const s = S.st, viu = s.phase === 'qui_certa', meu = viu ? s.resp[s.me] : s.meu, eu = quiAlma(s.me), ok = viu && meu === s.certa;
  const ops = s.q.ops.map((t, i) => {
    const quem = viu ? Object.keys(s.resp).filter((k) => s.resp[k] === i) : [], cls = viu ? i === s.certa ? 'certa' : i === meu ? 'errada' : 'apaga' : '';
    return `<li data-key="o${i}"><button data-a="quiResp" data-v="${i}" class="${cls}" aria-pressed="${meu === i}" ${viu || s.fora ? 'disabled' : ''}><b>${viu && i === s.certa ? QUI_V : viu && i === meu ? QUI_X : 'ABCD'[i]}</b><span>${esc(t)}</span>${quem.length ? quiRostos(quem) : ''}</button></li>`;
  }).join('');
  let baixo = s.fora ? quiFora() + quiMesa() : `<p class="note mid quidica" data-key="dica">${s.meu !== null ? 'Dá para trocar até todos responderem.' : eu ? 'Fantasma não faz prova, mas ponto é ponto.' : 'Errou, vai para a prova.'}</p>${quiMesa()}`;
  if (viu) {
    quiUmaVez(quiChave('c', s.num), () => { buzz(ok ? [30, 40, 90] : 60); if (ok) sparks(innerWidth / 2, innerHeight * 0.5, 24); });
    const r = s.reus, t = !r.length ? s.alma.length ? 'Ninguém vai para a prova.' : 'Todo mundo acertou! Ninguém vai para a prova.' : r.includes(s.me) ? r.length === 1 ? 'Só você vai para a prova!' : `Você e mais ${r.length - 1} vão para a prova!` : r.length < 4 ? `${primeira(lista(r.map(vc)))} ${r.length > 1 ? 'vão' : 'vai'} para a prova.` : `${r.length} pessoas vão para a prova.`;
    baixo = `<div class="quireus" data-key="reus"><p>${t}</p>${r.length > 3 || (r.length && r.includes(s.me)) ? quiRostos(r) : ''}</div>`;
  }
  const topo = !viu ? `Pergunta ${s.num} de ${s.nq}` : s.fora ? 'Resposta' : ok ? 'Acertou!' : meu === undefined ? 'Passou a hora!' : 'Errou!';
  return main(!viu || s.fora ? 'night' : ok ? 'green' : 'pink', quiChave('qQ', s.num), `${quiTopo(topo)}${quiFala('picles', s.q.txt, viu && !ok ? 'desc' : '', viu ? 50 : 72)}<ol class="quiops" data-key="ops">${ops}</ol>${baixo}`,
    viu ? quiSegue(s.vem === 'prova' ? 'Ir para a prova' : s.vem === 'largada' ? 'Ir para o corredor' : 'Próxima pergunta') : force('Fechar sem esperar'), 'quit');
}

/* ---------- as provas ---------- */
const QUI_P = { // nome, quem aplica, a frase que explica tudo, botão
  tacas: ['Taças', 'ketchup', () => 'Uma das taças tem veneno. Escolha uma e beba!', (v) => v === null ? 'Escolha uma taça' : `Beber a ${QUI_CORES[v][0].toLowerCase()}`],
  sombras: ['Sombras', 'sal', (s) => s.so ? 'Minha lanterna vai bater num esconderijo. Fuja dele!' : 'Escolha um esconderijo só seu. Repetiu, foi pego!', (v) => v === null ? 'Escolha um esconderijo' : `Esconder no ${v}`],
  retratos: ['Retratos', 'queijo', () => quiVendo() ? 'Decore a ordem destes retratos!' : 'Agora toque neles na mesma ordem!', (v) => v.length < 5 ? `Faltam ${5 - v.length}` : 'É esta a ordem'],
};
// os retratos ficam à vista só no começo; o celular vira sozinho quando o tempo acaba
function quiVendo() {
  const s = S.st, k = quiChave('', s.passo);
  if (S.quiO?.k !== k) {
    S.quiO = { k, ordem: s.ordem || null, fim: performance.now() + (s.ver || 0) };
    if (s.ver) setTimeout(() => { if (S.st && S.quiO?.k === k && S.st.phase === 'qui_prova') { S.quiO.ordem = null; buzz(20); render(); } }, s.ver);
  }
  return S.quiO.ordem && performance.now() < S.quiO.fim ? S.quiO.ordem : null;
}
const quiQuadro = (id, n, extra = '') => `<span class="quiquadro ${extra}">${id ? suspeito(id) : ''}${n ? `<b>${n}</b>` : ''}</span>`;
function quiCena(joga) { // o que está em jogo; joga: este celular pode tocar
  const s = S.st, fim = s.phase === 'qui_prova_fim', e = fim ? { v: s.faz[s.me] ?? null } : quiEsc(s.tipo === 'retratos' ? [] : null), off = joga ? '' : 'disabled';
  const quem = (v) => fim ? quiRostos(s.reus.filter((i) => s.faz[i] === v)) : '';
  if (s.tipo === 'tacas') return `<div class="quitacas" data-key="cena">${QUI_CORES.map(([nome, c], i) => { const ruim = fim && s.ruins.includes(i); return `<button data-key="t${i}" data-a="quiPoe" data-v="${i}" aria-pressed="${e.v === i}" class="${fim ? ruim ? 'ruim' : 'boa' : ''}" ${off}>${quiTaca(c, ruim)}<span>${fim ? ruim ? 'Veneno!' : 'Suco' : nome}</span>${quem(i)}</button>`; }).join('')}</div>`;
  if (s.tipo === 'sombras') return `<div class="quisombras ${s.casas > 10 ? 'muitas' : ''} ${(fim ? s.reus.length > 14 : !s.reus.includes(s.me)) ? 'longe' : ''}" data-key="cena">${Array.from({ length: s.casas }, (_, k) => k + 1).filter((v) => !fim || s.casas < 6 || s.acesos.includes(v) || s.reus.some((i) => s.faz[i] === v)).map((v) => { const la = fim ? s.reus.filter((i) => s.faz[i] === v) : []; return `<button data-key="e${v}" data-a="quiPoe" data-v="${v}" aria-pressed="${e.v === v}" aria-label="Esconderijo ${v}" class="${la.length > 1 || (fim && s.acesos.includes(v)) ? 'luz' : ''}" ${off}><b>${v}</b>${la.length ? quiRostos(la) : '<i class="quiolhos"></i>'}</button>`; }).join('')}</div>`;
  const ver = fim ? s.ordem : quiVendo();
  if (ver) return `<div class="quiparede" data-key="ver">${ver.map((id, i) => quiQuadro(id, i + 1)).join('')}</div>`;
  const l = Array.isArray(e.v) ? e.v : [];
  return `<div class="quiparede vazia" data-key="poe">${[0, 1, 2, 3, 4].map((i) => quiQuadro(joga || s.meu ? l[i] : null, i + 1, l[i] ? '' : 'nada')).join('')}</div>${joga ? `<div class="quicartas" data-key="cartas">${s.cartas.map((id) => `<button data-key="r${id}" data-a="quiRetrato" data-v="${id}" aria-pressed="${l.includes(id)}" aria-label="${SUSPEITO[id].nome}${l.includes(id) ? `, ${l.indexOf(id) + 1}º. Toque para tirar` : ''}">${suspeito(id)}<span>${SUSPEITO[id].curto}</span></button>`).join('')}</div>` : ''}`;
}
const quiTam = (k) => { const n = S.st.reus.length; return n > 14 ? 'muitos mar' : n > k ? 'muitos' : ''; };
const quiTorcida = (i) => Object.values(S.st.torce).filter((k) => k === i).length;
function quiProva() {
  const s = S.st, [nome, quem, frase, botao] = QUI_P[s.tipo], reu = s.reus.includes(s.me), joga = reu && s.meu === null, tr = reu ? quiTorcida(s.me) : 0, topo = quiTopo(nome) + quiFala(quem, frase(s));
  const key = quiChave('qP', s.num);
  if (reu) {
    const v = quiEsc(s.tipo === 'retratos' ? [] : null).v, pronto = s.tipo === 'retratos' ? v.length === 5 && !quiVendo() : v !== null;
    return main('red', key, `${topo}${quiCena(joga && !(s.tipo === 'retratos' && quiVendo()))}<p class="note mid" data-key="tr">${tr ? wait(tr, '1 pessoa torce por você!', '# pessoas torcem por você!') : joga ? 'Quem perde vira fantasma.' : missing()}</p>`,
      (joga ? s.tipo === 'retratos' && quiVendo() ? '<p class="waiting">Olho nos retratos…</p>' : btn('quiFaz', botao(v), `data-key="ok" ${pronto ? '' : 'disabled'}`) : '<p class="waiting">Escolha feita. Agora é torcer.</p>') + force('Revelar sem esperar'), 'quit');
  }
  const minha = s.torce[s.me];
  return main('night', key, `${topo}${quiCena(false)}<p class="quipede" data-key="pede">${s.fora ? 'Quem será que escapa?' : 'Quem escapa? Seu palpite vale!'}</p>
    <ul class="quitorce ${quiTam(4)}" data-key="torce">${s.reus.map((i) => { const p = P(i), n = quiTorcida(i); return `<li data-key="r${i}"><button data-a="quiTorce" data-id="${i}" aria-pressed="${minha === i}" aria-label="Torcer por ${esc(p.name)}" ${s.fora ? 'disabled' : ''}>${quiBoneco(p, false)}${p.done ? QUI_V : ''}<span>${esc(p.name)}</span><small class="${n ? 'tem' : ''}">${n ? s.reus.length > 4 ? `+${n}` : `${n} ${n > 1 ? 'torcem' : 'torce'}` : p.done ? 'já foi' : 'pensando'}</small></button></li>`; }).join('')}</ul>${s.fora ? quiFora() : ''}`,
  force('Revelar sem esperar'), 'quit');
}
function quiProvaFim() {
  const s = S.st, [nome, quem] = QUI_P[s.tipo], reu = s.reus.includes(s.me), cai = s.caiu.includes(s.me), n = s.caiu.length, salvos = s.reus.filter((i) => !s.caiu.includes(i));
  const t = reu ? cai ? 'Você virou fantasma!' : 'Você escapou!' : !n ? 'Todo mundo escapou!' : n === 1 ? `${P(s.caiu[0]).name} virou fantasma!` : `${n} viraram fantasma!`;
  quiUmaVez(quiChave('f', s.num), () => { buzz(cai ? [80, 50, 80] : 30); if (reu && !cai) sparks(innerWidth / 2, innerHeight * 0.4, 30); });
  const gente = [...s.caiu, ...salvos].map((i, k) => { const alma = k < n; return `<li data-key="g${i}" style="--i:${k}" class="${alma ? 'caiu' : ''}">${quiBoneco(P(i), alma, alma ? 'cai' : '')}<span>${you(i)}</span><small>${alma ? 'fantasma' : 'escapou'}</small></li>`; }).join('');
  const acerto = s.torce[s.me] && !reu ? s.caiu.includes(s.torce[s.me]) ? 'Sua torcida não bastou.' : `Torcida certa! ${s.palpites[s.me] > 1 ? `Já são ${s.palpites[s.me]}.` : 'Quem mais acerta larga na frente.'}` : '';
  return main(reu ? cai ? 'pink' : 'green' : 'night', quiChave('qP', s.num), `${quiTopo(nome)}${quiFala(quem, t, n ? '' : 'susto', 58)}${quiCena(false)}
    <ul class="quigente ${quiTam(5)}" data-key="g">${gente}</ul><p class="note mid" data-key="lg">${acerto || (n ? 'Fantasma segue no jogo e foge no fim.' : 'Ninguém caiu desta vez.')}</p>`,
  quiSegue(s.vem === 'largada' ? 'Ir para o corredor' : 'Próxima pergunta'), 'quit');
}

/* ---------- o corredor: uma tela só, da largada à porta, para os bonecos andarem de verdade ---------- */
const quiLargo = (k) => 94 - k * 3.6; // a largura do tapete em cada casa: afunila até a porta
function quiPista() {
  const s = S.st, N = s.porta + 1, gente = inPlay().filter((p) => p.id in s.pos), filas = Array.from({ length: N }, (_, k) => gente.filter((p) => s.pos[p.id] === k));
  const chao = Array.from({ length: N }, (_, k) => { const a = quiLargo(k - 0.5), b = quiLargo(k + 0.5), y = 100 - k * 100 / N, h = 100 / N; return `<path d="M${50 - a / 2} ${y}h${a}L${50 + b / 2} ${y - h}h${-b}z" fill="${k === s.porta ? '#ffe27a' : k % 2 ? '#a83246' : '#8a2f3a'}"/>`; }).join('');
  const quem = filas.flatMap((l, k) => l.map((p, i) => {
    const w = Math.min(quiLargo(k) / l.length, gente.length > 8 ? 9.5 : 13), eu = p.id === s.me;
    return `<i class="quicorre ${eu ? 'eu' : ''} ${s.phase === 'qui_corre' && s.anda[p.id] ? `anda s${s.volta % 2}` : ''} ${s.venceu === p.id ? 'sai' : ''}" data-key="c${p.id}" style="--x:${(50 + (i - (l.length - 1) / 2) * w).toFixed(2)};--y:${(k * 100 / N).toFixed(2)};--i:${i};z-index:${eu ? 40 : 30 - k}">${quiBoneco(p)}${eu ? '<em>Você</em>' : ''}</i>`;
  }));
  // a ordem dos elementos não muda: assim cada boneco desliza de uma casa para a outra
  const ordem = gente.map((p) => quem.find((h) => h.includes(`data-key="c${p.id}"`)));
  const fala = [...gente].sort((a, b) => s.pos[b.id] - s.pos[a.id]).map((p) => `${you(p.id)}, casa ${s.pos[p.id]}`).join('; ');
  return `<div class="quipista ${gente.length > 8 ? 'cheia' : ''}" data-key="pista" role="img" aria-label="O corredor tem ${s.porta} casas até a porta. ${fala}"><svg class="quichao" data-key="chao" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${chao}</svg>${QUI_PORTA}${ordem.join('')}</div>`;
}
const quiFaltam = () => { const n = S.st.porta - (S.st.pos[S.st.me] ?? 0); return n <= 0 ? 'Na porta!' : n === 1 ? 'Falta 1 casa' : `Faltam ${n} casas`; };
function quiCorrida() {
  const s = S.st, key = quiChave('qC'), eu = quiAlma(s.me), ph = s.phase;
  if (ph === 'qui_largada') return main('night', key, `${quiTopo('Meia-noite!')}${quiPista()}<div class="quipainel" data-key="p0"><h1>A porta abriu. Corram!</h1><p>Marque o que faz parte do tema: cada acerto anda 1 casa. Primeiro na porta ganha!</p>${s.alma.length || s.fora ? `<p>${eu || s.fora ? 'Você larga atrás, mas, se acertar os 3, anda 4.' : 'Cuidado: fantasma que acerta os 3 anda 4.'}</p>` : ''}${s.frente.length ? `<p><b>${s.frente.length > 3 ? `${s.frente.length} pessoas torceram` : `${primeira(lista(s.frente.map(vc)))} ${s.frente.length > 1 ? 'torceram' : 'torceu'}`} melhor e ${s.frente.length > 1 ? 'largam' : 'larga'} 1 casa à frente.</b></p>` : ''}</div>${s.fora ? quiFora() : ''}`, quiSegue('Correr!'), 'quit quicor');
  const viu = ph === 'qui_corre', l = viu ? s.meu || [] : s.fora ? [] : quiEsc([null, null, null]).v, n = s.anda?.[s.me];
  const itens = s.itens.map((o, k) => {
    const txt = o.txt ?? o, b = (v, t) => `<button data-a="quiMarca" data-k="${k}" data-v="${v ? 1 : ''}" aria-pressed="${l[k] === v}" aria-label="${esc(txt)}: ${t}" class="${viu ? o.ok === v ? 'certa' : l[k] === v ? 'errada' : 'apaga' : ''}" ${viu || s.fora ? 'disabled' : ''}>${v ? QUI_V : QUI_X}${t}</button>`;
    return `<li data-key="i${k}"><span>${esc(txt)}</span>${s.fora && !viu ? '' : b(true, 'Sim') + b(false, 'Não')}</li>`;
  }).join('');
  if (viu) quiUmaVez(quiChave('a', s.passo), () => { buzz(s.venceu === s.me ? [60, 40, 60, 40, 200] : n ? 30 : 60); if (s.venceu === s.me) sparks(innerWidth / 2, innerHeight * 0.25, 60); });
  const topo = viu ? s.venceu ? 'A porta!' : s.fora ? 'Correndo!' : n ? `Andou ${n}!` : 'Ficou parado!' : s.fora ? `Rodada ${s.volta}` : quiFaltam();
  const chegou = viu && s.venceu && (s.pos[s.venceu] >= s.porta ? `${you(s.venceu)} chegou na porta!` : `Acabou o tempo: ${vc(s.venceu)} ficou mais perto!`);
  return main('night', key, `${quiTopo(topo)}${quiPista()}<div class="quipainel" data-key="p1"><h1 data-key="t${s.volta}${chegou ? 'f' : ''}" role="status"><b style="font-size:${Math.max(16, Math.min(22, Math.round(560 / (chegou || s.tema).length)))}px">${chegou || esc(s.tema)}</b><small>${chegou ? esc(s.tema) : !viu ? 'Faz parte?' : n === 4 ? 'Você atravessou a parede!' : 'A resposta'}</small></h1><ul class="quiitens" data-key="l${s.volta}">${itens}</ul></div>${s.fora && !viu ? quiFora() : ''}`,
    viu ? force(s.venceu ? 'Ver o final' : 'Seguir sem esperar') : force('Correr sem esperar'), 'quit quicor');
}

/* ---------- o fim ---------- */
function quiFim() {
  const s = S.st, w = s.venceu, eu = w === s.me, alma = quiAlma(w), t = eu ? 'Você escapou!' : `${P(w).name} escapou!`;
  const resto = inPlay().filter((p) => p.id !== w && p.id in s.pos).sort((a, b) => s.pos[b.id] - s.pos[a.id]);
  return main(eu ? 'green' : 'night', rkey('qF'), `<div class="stage tight">${RAYS}<div class="quisaida">${QUI_PORTA}${quiBoneco(P(w), alma)}</div><h1 class="big pop" style="font-size:${fit(t, 330, 52)}px">${esc(t)}</h1><p class="lead">${alma ? 'Fugiu de lençol e tudo.' : 'Saiu com vida do casarão.'} A porta vale 10 pontos, e cada pergunta certa vale 1.</p></div>
    ${prendaCard()}<h2>Placar</h2>${scores()}${resto.length ? `<h2>Ficaram no casarão</h2><ul class="quigente">${resto.map((p, k) => `<li data-key="g${p.id}" style="--i:${k}">${quiBoneco(p)}<span>${you(p.id)}</span><small>${s.pos[p.id] >= s.porta ? 'na porta' : s.porta - s.pos[p.id] === 1 ? 'faltou 1' : `faltaram ${s.porta - s.pos[p.id]}`}</small></li>`).join('')}</ul>` : ''}`, onward(), 'result');
}

/* ---------- ligações com o app ---------- */
T_NOPACK.push('quiz'); // as perguntas servem para qualquer grupo
NEW_OPTIONS.quiz = () => '<p class="note">São 8 perguntas e a corrida final: uns 6 minutos. Funciona de 3 a 20 pessoas, e dá para entrar no meio.</p>';
NEW_RESULTS.push('qui_fim');
Object.assign(NEW_SCREENS, { qui_pergunta: quiPergunta, qui_certa: quiPergunta, qui_prova: quiProva, qui_prova_fim: quiProvaFim, qui_largada: quiCorrida, qui_corredor: quiCorrida, qui_corre: quiCorrida, qui_fim: quiFim });
Object.assign(NEW_ACTS, {
  quiResp(d) { buzz(16); tell({ t: 'qui_resp', n: S.st.passo, v: Number(d.v) }); },
  quiVai() { buzz(14); tell({ t: 'qui_vai', n: S.st.passo }); },
  quiPoe(d) { buzz(14); quiEsc(null).v = Number(d.v); render(); },
  quiRetrato(d) { const e = quiEsc([]); buzz(14); e.v = e.v.includes(d.v) ? e.v.filter((k) => k !== d.v) : [...e.v, d.v].slice(0, 5); render(); },
  quiFaz() { const { v } = S.quiE || {}; if (v === null || v === undefined) return; buzz([20, 40, 40]); tell({ t: 'qui_prova', n: S.st.passo, v }); },
  quiTorce(d) { buzz(12); tell({ t: 'qui_torce', n: S.st.passo, id: d.id }); },
  quiMarca(d) { const e = quiEsc([null, null, null]), l = [...e.v]; l[Number(d.k)] = !!d.v; buzz(14); if (tell({ t: 'qui_marca', n: S.st.passo, l })) { e.v = l; render(); } },
});

const quiArte = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M6 60V26L32 5l26 21v34z" fill="#4a3a7a" ${cs(3)}/><path d="M2 29L32 4l30 25" fill="none" ${cs(5)}/><path d="M24 60V44q0-9 8-9t8 9v16z" fill="#ffe27a" ${cs(3)}/><path d="M12 34h7v8h-7zM45 34h7v8h-7z" fill="#ffc83d" ${cs(2.5)}/><g transform="translate(30 22) scale(.46)">${QUI_LENCOL}</g></svg>`;
Object.assign(NEW_GAMES, {
  quiz: { name: 'Quiz do Casarão', line: 'Errou, tem prova. Virou fantasma? Ainda dá para fugir.', art: quiArte,
    how: ['São 8 perguntas de quatro opções, com 20 segundos cada. Todos respondem ao mesmo tempo, no próprio celular.', 'Quem erra ou não responde vai para uma prova rápida: taças com veneno, esconderijos no escuro ou retratos para decorar.', 'Quem perde a prova vira fantasma e continua no jogo, respondendo e torcendo. Fantasma não faz prova.', 'Quem está fora da prova torce por alguém. Quem mais acertar quem escapa larga 1 casa à frente no corredor.', 'No fim, a porta abre e todos correm. Marque o que faz parte do tema: cada acerto anda 1 casa. Quem está vivo larga 2 casas na frente, mas o fantasma que acerta os 3 atravessa a parede e anda 4.'], pts: 'Cada pergunta certa vale 1 ponto. Quem chega primeiro na porta leva 10 e ganha a partida. No empate, passa antes quem está vivo ou torceu melhor; entre eles, quem respondeu antes.' },
});
NEW_PAYS.quiz = 'quem ficar mais longe da porta.';

const QUI_EX = ['Que bicho faz o mel?', 'Vespa', 'Abelha', 'Mosca', 'Grilo']; // fora do acervo, para o tutorial não entregar resposta
const tAlma = (p, x, y, w) => `${tDoll(p, x, y, w)}<g transform="translate(${x} ${y}) scale(${w / 80})">${QUI_LENCOL}</g>`;
Object.assign(NEW_TUT, {
  quiz: (c) => [
    ['night', 'Responda no seu celular.', `${tPop(200, tSay(160, 4, 300, QUI_EX[0], 160))}${QUI_EX.slice(1).map((t, i) => tPop(600 + i * 150, tCard(i % 2 ? 240 : 80, 86 + (i >> 1) * 56, 146, t, i === 1 ? '#7ed3a8' : '#fff'))).join('')}${tRow(c, 214)}`],
    ['red', 'Errou? Tem prova!', `${QUI_CORES.map(([, cor], i) => tPop(300 + i * 150, `<g transform="translate(${8 + i * 78} 26) scale(1.08)">${quiTaca(cor, i === 2).replace(/<\/?svg[^>]*>/g, '')}</g>`)).join('')}${tPop(1100, tCard(160, 128, 250, 'Uma tem veneno!', '#ffc83d'))}${tDoll(c[1], 104, 184, 108)}`],
    ['pink', 'Perdeu? Jogue de fantasma!', `${tDoll(c[0], 4, 96, 96)}${tDoll(c[2], 220, 96, 96)}${tDoll(c[1], 100, 76, 120)}${tFly(900, 0, -120, `<g transform="translate(100 76) scale(1.5)">${QUI_LENCOL}</g>`)}${tPop(1700, tSay(160, 8, 190, 'Buuu!', 160))}`],
    ['night', 'Corram para a porta!', `<path d="M116 92h88l96 206H20z" fill="#8a2f3a" stroke="${INK}" stroke-width="4"/><path d="M95 140h130M70 192h180" stroke="#c9566a" stroke-width="4"/><g transform="translate(104 -6) scale(1.4)">${QUI_PORTA.replace(/<\/?svg[^>]*>/g, '')}</g>${tFly(400, 0, 60, tDoll(c[0], 92, 112, 76))}${tFly(700, 0, 90, tDoll(c[2], 166, 130, 76))}${tFly(1200, 0, 120, tAlma(c[1], 122, 196, 84))}`],
  ],
});
