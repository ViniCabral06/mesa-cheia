'use strict';
/* Golpe de Estado: telas e animações. Regras em ../golpe.js; desenhos em golpe-arte.js; visual em golpe.css (classes gd-). */
const GD_ACAO = { // n: nome no botão; q: o que acontece; c: de quem é
  renda: { n: 'Bico', q: '+1' }, ajuda: { n: 'Contrabando', q: '+2' }, golpe: { n: 'Golpe de Estado', q: 'paga 7' },
  taxa: { n: 'Proteção', q: '+3', c: 'dom' }, aposta: { n: 'Dobrar', q: 'até +5', c: 'agiota' }, partilha: { n: 'Partilha', q: '+3, dá 1', c: 'banqueira' },
  matar: { n: 'Encomenda', q: 'paga 3', c: 'sicario' }, extorquir: { n: 'Extorsão', q: 'tira 2', c: 'capanga' },
  troca: { n: 'Troca', q: 'vê 2', c: 'falsario' }, troca1: { n: 'Troca', q: 'vê 1', c: 'informante' }, espiar: { n: 'Interrogar', q: 'vê 1', c: 'informante' }, baderna: { n: 'Baderna', q: 'vê 2', c: 'trapaceiro' },
  vira: { n: 'Virar casaca', q: '1 ou 2' }, desviar: { n: 'Limpar o cofre', q: 'leva tudo' },
};
const GD_FAM = [['Rubi', '#c4263c'], ['Esmeralda', '#1f9a62']];
const gdMoeda = '<svg class="gd-m" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#a8741f"/><circle cx="12" cy="11" r="10" fill="#f0c763"/><circle cx="12" cy="11" r="7" fill="none" stroke="#a8741f" stroke-width="1.500"/><path d="M14.500 8q-4-2-4.500.6t4 2.600-4.500 2.500M12 5.800v10.600" fill="none" stroke="#7c5212" stroke-width="1.600" stroke-linecap="round"/></svg>';
const gdEmblema = (f) => `<svg class="gd-fam" viewBox="0 0 24 28" role="img" aria-label="Família ${GD_FAM[f][0]}"><path d="M12 1l10 4v9q0 8-10 13Q2 22 2 14V5z" fill="${GD_FAM[f][1]}" stroke="#f3d58a" stroke-width="2" stroke-linejoin="round"/>${f ? '<path d="M8 8h8l3 5-7 8-7-8z" fill="#fff" fill-opacity=".85"/>' : '<path d="M12 7l6 7-6 7-6-7z" fill="#fff" fill-opacity=".85"/>'}</svg>`;
const gdDe = (c) => `${GD_CARTAS[c].ar} ${GD_CARTAS[c].n}`;
const gdVoce = (i) => i === S.st.me ? 'você' : esc(P(i).name), gdQuem = (i) => i === S.st.me ? 'Você' : esc(P(i).name);
const gdVida = (i) => (S.st.cartas[i] || []).filter((k) => !k.up).length;
/* carta: c = personagem ou null (de costas); abre = virada para cima */
const gdCarta = (c, o = {}) => `<${o.a ? 'button' : 'div'} class="gd-c ${o.cls || ''} ${o.abre ? 'abre' : ''}" ${o.a ? `data-a="${o.a}" data-v="${o.v}"` : ''} ${o.sel === undefined ? '' : `aria-pressed="${o.sel}"`} ${o.key ? `data-key="${o.key}"` : ''} style="${o.st || ''}"><span class="gd-vira"><span class="gd-frente ${c ? 'gd-art-' + c : ''}">${c ? `<b>${GD_CARTAS[c].n}</b>` : ''}</span><span class="gd-verso gd-art-verso"></span></span>${o.furos ? gdFuros : ''}${o.x || ''}</${o.a ? 'button' : 'div'}>`;
const gdFuros = `<svg class="gd-furos" viewBox="0 0 200 300" aria-hidden="true">${[[70, 90], [130, 140], [84, 206]].map(([x, y], i) => `<g style="--i:${i}" transform="translate(${x} ${y})"><path d="M0-28l5 18 20-12-12 19 25 7-24 5 11 23-19-14-6 26-6-25-20 14 11-21-25-5 24-7-13-19 20 11z" fill="#fff" opacity=".25"/><circle r="12" fill="#0b0506"/><circle r="12" fill="none" stroke="#cfc4b4" stroke-width="3"/></g>`).join('')}</svg>`;

/* ---------- a mesa ---------- */
function gdLugares() { // eu embaixo (fora da mesa); os outros em arco, na ordem de verdade
  const s = S.st, l = S.gdOrdem || s.order, k = l.indexOf(s.me), o = k < 0 ? l : [...l.slice(k + 1), ...l.slice(0, k)], n = o.length, m = {};
  // na TV ninguém está "embaixo": a mesa inteira em volta, sem ninguém no alto nem no pé do meio, onde ficam a carta e o monte
  if (S.tv !== null && n > 9) { // mesa cheia na TV: uma fileira em cima e outra embaixo, no sentido da roda
    const alto = Math.ceil(n / 2), baixo = n - alto;
    o.forEach((i, j) => { m[i] = j < alto ? [2 + ((j + 0.5) * 94) / alto, 17] : [96 - ((j - alto + 0.5) * 94) / baixo, 83]; }); return m;
  }
  if (S.tv !== null) { o.forEach((i, j) => { const a = Math.PI / 2 + ((j + 0.5) * 2 * Math.PI) / n; const c = Math.cos(a), v = Math.sin(a); m[i] = [50 + 43 * Math.sign(c) * Math.abs(c) ** 0.7, 50 + 35 * Math.sign(v) * Math.abs(v) ** 0.55]; }); return m; }
  const largo = n > 7; // mesa cheia: o arco desce mais pelos lados
  const A = Array.from({ length: 181 }, (_, q) => { const a = ((largo ? 142 : 158) + ((largo ? 256 : 224) * q) / 180) * Math.PI / 180; return [50 + 41 * Math.cos(a), largo ? 52 + 43 * Math.sin(a) : 57 + 40 * Math.sin(a)]; }), d = [0]; for (let q = 1; q < 181; q++) d.push(d[q - 1] + Math.hypot((A[q][0] - A[q - 1][0]) * 1.27, A[q][1] - A[q - 1][1]));
  o.forEach((i, j) => { const alvo = n === 1 ? d[180] / 2 : (d[180] * j) / (n - 1); m[i] = A[Math.max(0, d.findIndex((v) => v >= alvo - 0.001))]; }); // mesma distância entre vizinhos
  if (k >= 0) m[s.me] = [50, 106]; return m;
}
function gdSala() {
  const s = S.st, L = gdLugares(), n = Object.keys(L).length, j = s.jog, alvos = S.gdA && s.pode ? s.pode[S.gdA].alvos : [], fim = s.phase === 'g_fim';
  const lugar = (i) => {
    const p = P(i), [x, y] = L[i], morto = !gdVida(i), al = alvos.includes(i), espera = s.espera?.includes(i) && !['vez', 'cartas', 'familia'].includes(s.et);
    return `<button class="gd-l ${s.vez === i && !fim ? 'vez' : ''} ${morto ? 'morto' : ''} ${al ? 'alvo' : S.gdA ? 'apaga' : ''} ${S.gdT === i ? 'mira' : ''} ${j?.alvo === i && !morto ? 'visado' : ''} ${p.on ? '' : 'off'}" data-key="gl${i}" data-gp="${i}" data-a="${al ? 'gdAlvo' : 'toss'}" data-id="${i}" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%" aria-label="${esc(p.name)}, ${s.moedas[i]} moedas">
      <span class="gd-av">${orn(p)}${s.fam && s.lado[i] !== undefined ? gdEmblema(s.lado[i]) : ''}${morto ? '<svg class="gd-rosa" viewBox="0 0 60 40" aria-hidden="true"><path d="M4 34q20-4 30-16" fill="none" stroke="#2d6b3c" stroke-width="4" stroke-linecap="round"/><path d="M18 30q6-8 12-4-4 8-12 4z" fill="#2d6b3c"/><circle cx="42" cy="14" r="11" fill="#c2182f" stroke="#120b0c" stroke-width="2.500"/><path d="M36 14q2-7 8-5 4 4-1 7t-6-2" fill="none" stroke="#120b0c" stroke-width="2"/></svg>' : ''}</span>
      <span class="gd-mini">${s.cartas[i].map((k) => gdCarta(k.up ? k.c : null, { cls: 'mi' + (k.up ? ' caida' : ''), abre: k.up, key: 'k' + k.id })).join('')}</span>
      <span class="gd-nome">${esc(p.name)}</span>${morto ? '' : `<span class="gd-din" data-key="d${s.moedas[i]}">${gdMoeda}${s.moedas[i]}</span>`}${espera ? '<span class="gd-pensa"><i></i><i></i><i></i></span>' : ''}</button>`;
  };
  const baixa = n < 8 && s.eu && (s.et === 'vez' || s.et === 'reage' && j.alvo === s.me && s.barram?.length);
  return `<div class="gd-sala ${baixa ? 'baixa' : ''} ${n > 7 ? 'cheia' : ''} ${S.gdA ? 'mirando' : ''}" data-key="sala" style="--n:${n}"><div class="gd-luz"></div><div class="gd-fumo"></div><div class="gd-fumo b"></div><div class="gd-tampo"></div>${gdLinha(L)}
    ${Object.keys(L).filter((i) => i !== s.me).map(lugar).join('')}<div class="gd-centro" data-key="centro">${gdPalco()}</div></div>`;
}
function gdLinha(L) { // de quem para quem
  const s = S.st, j = s.jog; if (!j?.alvo || j.alvo === j.by || s.phase === 'g_fim' || !L[j.by] || !L[j.alvo]) return '';
  const [a, b] = L[j.by], [c, d] = L[j.alvo];
  return `<svg class="gd-linha ${ACAO_RUIM.includes(j.a) ? 'ruim' : ''}" data-key="ln${j.a}${j.by}${j.alvo}${s.evn && j.paga}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path pathLength="100" d="M${a} ${b}Q${((a + c) / 2 + (50 - (a + c) / 2) * 0.5).toFixed(1)} ${((b + d) / 2 + (56 - (b + d) / 2) * 0.5).toFixed(1)} ${c} ${d}" vector-effect="non-scaling-stroke"/></svg>`;
}
const ACAO_RUIM = ['golpe', 'matar', 'extorquir', 'espiar', 'baderna'];
function gdFrase() { // o que está acontecendo, em uma frase
  const s = S.st, j = s.jog, A = j && GD_ACAO[j.a], Q = j && gdQuem(j.by), t = j?.alvo && gdVoce(j.alvo);
  if (!j) return '';
  switch (j.a) {
    case 'renda': return `${Q} fez um bico: +1`;
    case 'ajuda': return `${Q} quer 2 do contrabando`;
    case 'golpe': return `${Q} deu o golpe em ${t}`;
    case 'vira': return j.alvo === j.by ? `${Q} virou a casaca` : `${Q} fez ${t} mudar de família`;
    case 'desviar': return `${Q} jura que não tem ${gdDe(s.chefe)} e quer o cofre`;
    case 'taxa': return 'Quer 3 de proteção'; case 'aposta': return 'Quer dobrar o dinheiro'; case 'partilha': return `Quer 3 e dá 1 para ${t}`;
    case 'matar': return `Encomendou ${t}`; case 'extorquir': return `Quer 2 moedas de ${t}`; case 'troca': case 'troca1': return 'Quer trocar cartas'; case 'espiar': return `Quer interrogar ${t}`; case 'baderna': return `Quer embaralhar com ${t}`;
  }
  return A?.n || '';
}
function gdPalco() { // o centro da mesa: a carta anunciada, a prova, o tiro
  const s = S.st, j = s.jog, x = (k, h) => `<div class="gd-pal" data-key="p${k}">${h}</div>`, tit = (t, c = '') => `<h1 class="gd-t ${c}" style="font-size:${fit(t.replace(/<[^>]*>/g, ''), 190, 27)}px">${t}</h1>`;
  if (s.phase === 'g_fim') return '';
  if (s.et === 'familia') return x('fam', `<div class="gd-duas">${gdEmblema(0)}${gdEmblema(1)}</div>${tit(s.vez === s.me ? 'Escolha a família' : `${esc(P(s.vez).name)} escolhe a família`)}`);
  if (s.et === 'cartas') return x('ini', `${tit('As cartas estão na mesa')}<p>Decore as suas duas.</p>`);
  if (s.et === 'vez') return x('vez' + s.vez + s.k, `<small>vez de</small>${tit(s.vez === s.me ? 'Você' : esc(P(s.vez).name), 'g')}${s.moedas[s.vez] >= 10 ? '<p>Tem 10 ou mais: é obrigado a dar o golpe</p>' : ''}`);
  if (s.et === 'prova') { const p = s.prova, c = p.anti ? null : p.c;
    return x('pr' + s.k, `<div class="gd-prova ${p.ok ? 'ok' : 'nao'}">${p.anti ? (p.ok ? p.mostra.map((m) => gdCarta(m, { cls: 'suspe' })).join('') : gdCarta(p.c, { cls: 'suspe' })) : `<div class="gd-c suspe ${p.ok ? '' : 'falsa'}"><span class="gd-vira"><span class="gd-frente ${p.ok ? 'gd-art-' + c : 'gd-blefe'}">${p.ok ? `<b>${GD_CARTAS[c].n}</b>` : '<b>Blefe</b>'}</span><span class="gd-verso gd-art-verso"></span></span></div>`}</div><h1 class="gd-t gd-tarde" style="font-size:${p.ok ? 25 : 27}px">${p.anti ? (p.ok ? 'Falou a verdade!' : `Tinha ${gdDe(p.c)}!`) : p.ok ? 'Era verdade!' : 'Era mentira!'}</h1>`); }
  if (s.et === 'queda') { const q = s.caida; return x('qd' + s.k, `${gdCarta(q.c, { cls: 'morre', abre: true, furos: true })}${tit(q.fora ? `${gdQuem(q.i)} está fora` : `${gdQuem(q.i)} perdeu ${gdDe(q.c)}`)}`); }
  if (s.et === 'perde') return x('pe' + s.k, `${tit(`${gdQuem(s.quem)} perde uma carta`)}<p>${s.por === 'duvida' ? 'Duvidou da verdade.' : s.por === 'mentira' ? 'Foi pego mentindo.' : s.por === 'golpe' ? 'Levou o golpe.' : 'A encomenda chegou.'}</p>`);
  if (['mostra', 'examina'].includes(s.et)) return x('in', `${gdCarta('informante', { cls: 'fala', abre: true })}${tit('Interrogatório')}<p>${s.et === 'mostra' ? `${gdQuem(j.alvo)} escolhe a carta` : `${gdQuem(j.by)} decide o que fazer`}</p>`);
  if (['troca', 'baderna'].includes(s.et)) return x('tr', `<div class="gd-leque">${[0, 1, 2].map((i) => gdCarta(null, { cls: 'gira', st: `--i:${i}` })).join('')}</div>${tit(`${gdQuem(s.quem)} escolhe as cartas`)}`);
  if (s.et === 'dbloq' || (s.bloq && s.et === 'efeito')) { const b = s.bloq; return x('bq' + b.by + b.c, `${gdCarta(b.c, { cls: 'fala bloq', abre: true })}${s.et === 'efeito' ? tit('Bloqueado!') : `<p class="gd-fr"><b>${gdQuem(b.by)} diz ser ${gdDe(b.c)}</b><br>e bloqueia</p>`}`); }
  if (j?.c) return x('ac' + j.by + j.a + (j.alvo || ''), `${gdCarta(j.c, { cls: 'fala', abre: true })}<p class="gd-fr"><b>${gdQuem(j.by)} diz ser ${gdDe(j.c)}</b><br>${gdFrase()}</p>`);
  return x('ge' + j?.by + j?.a, tit(gdFrase()));
}

/* ---------- as minhas cartas e o que eu posso fazer ---------- */
const gdMonte = () => `<div class="gd-pilhas"><span class="gd-banco" data-gp="banco" aria-label="Monte com ${S.st.monte} cartas"><i class="gd-art-verso"></i><b>${S.st.monte}</b></span>${S.st.fam ? `<span class="gd-cofre" data-gp="cofre" aria-label="Cofre com ${S.st.cofre} moedas"><svg viewBox="0 0 40 40" aria-hidden="true"><rect x="3" y="4" width="34" height="30" rx="4" fill="#59616c" stroke="#f3d58a" stroke-width="2.500"/><circle cx="20" cy="19" r="8" fill="#e3b866" stroke="#120b0c" stroke-width="2"/><path d="M20 13v12M14 19h12" stroke="#120b0c" stroke-width="2"/></svg><b data-key="cx${S.st.cofre}">${S.st.cofre}</b></span>` : ''}</div>`;
function gdMao(escolhe) { // escolhe: { a, sel } para tocar em uma carta
  const s = S.st, l = s.cartas[s.me]; if (!l) return `<div class="gd-eu" data-key="eu">${gdMonte()}</div>`;
  const ve = S.gdVe === s.k || S.hold, vivas = l.filter((k) => !k.up), nova = vivas.map((k) => k.id).join();
  return `<div class="gd-eu ${s.vez === s.me ? 'vez' : ''}" data-key="eu" data-gp="${s.me}"><div class="gd-grana"><span class="gd-din g" data-key="d${s.moedas[s.me]}">${gdMoeda}${s.moedas[s.me]}</span>${s.fam && s.lado[s.me] !== undefined ? `<span class="gd-lado">${gdEmblema(s.lado[s.me])}${GD_FAM[s.lado[s.me]][0]}</span>` : ''}<button class="gd-cola" data-a="gdCola">Quem faz o quê</button></div>${gdMonte()}
    <div class="gd-cartas ${ve ? 've' : ''}" ${escolhe || !vivas.length ? '' : 'data-hold role="button" tabindex="0" aria-label="Segure para ver as suas cartas"'} data-n="${nova}">${l.map((k, i) => gdCarta(ve || k.up ? k.c : null, { cls: 'mao' + (k.up ? ' caida' : ''), abre: ve || k.up, furos: k.up, key: 'm' + k.id, st: `--i:${i}`, ...(escolhe && !k.up && ve ? { a: escolhe, v: k.id, sel: S.gdP === k.id } : {}) })).join('')}</div>
    ${vivas.length && !escolhe ? `<small class="gd-dica">${ve ? 'Solte para esconder' : 'Segure para ver'}</small>` : ''}</div>`;
}
const gdBtn = (a, t, c = '', x = '') => `<button class="gd-b ${c}" data-a="${a}" ${x}>${t}</button>`;
const gdSoma = (n) => `${n} moeda${n === 1 ? '' : 's'}`;
function gdAcoes() {
  const s = S.st, pd = s.pode, a = S.gdA;
  if (a) { const A = GD_ACAO[a], t = S.gdT, cu = a === 'vira' ? (t === s.me ? 1 : 2) : a === 'golpe' ? 7 : a === 'matar' ? 3 : 0;
    return `<div class="gd-mira" data-key="mira"><p>${t ? `<b>${A.n}</b> em ${gdVoce(t)}${cu ? `. Custa ${gdSoma(cu)}.` : '.'}` : `<b>${A.n}:</b> toque em alguém da mesa.`}</p>${a === 'vira' && !t ? gdBtn('gdAlvo', 'Eu mesmo (1 moeda)', '', `data-id="${s.me}"`) : ''}${t ? gdBtn('gdVai', a === 'golpe' ? 'Dar o golpe' : 'Confirmar', 'p') : ''}${gdBtn('gdSel', 'Voltar', 'l', 'data-v=""')}</div>`; }
  const um = (k) => { const A = GD_ACAO[k], o = pd[k]; return `<button class="gd-a ${A.c ? 'c' : ''} ${k === 'golpe' ? 'gg' : ''}" data-key="a${k}" data-a="gdSel" data-v="${k}" ${o.nao ? 'disabled' : ''}>${A.c ? `<i class="gd-art-${A.c}"></i>` : ''}<span><b>${A.n}</b><small>${o.nao || (A.c ? `${GD_CARTAS[A.c].n}: ${A.q}` : A.q)}</small></span></button>`; };
  return `<div class="gd-grade" data-key="gr">${Object.keys(GD_ACAO).filter((k) => pd[k]).map(um).join('')}</div>`;
}
function gdPainel() {
  const s = S.st, j = s.jog, ve = S.gdVe === s.k, abre = gdBtn('gdVirar', 'Virar as minhas cartas', 'p'), esc_ = '<p class="gd-seg">Esconda a tela. Só você pode ver.</p>';
  if (s.fora) return '<p class="gd-esp">Você entra na próxima partida. Enquanto isso, assista.</p>';
  if (s.et === 'familia') return s.eu ? `<div class="gd-dupla">${GD_FAM.map(([n], i) => gdBtn('gdLado', `${gdEmblema(i)}${n}`, 'f' + i, `data-v="${i}"`)).join('')}</div><p class="gd-esp">Os outros alternam. Ninguém ataca a própria família.</p>` : '<p class="gd-esp">As famílias se alternam em volta da mesa. Ninguém ataca a própria.</p>';
  if (s.et === 'cartas') return s.eu ? gdBtn('gdVi', S.gdViu ? 'Já decorei' : 'Segure as cartas para ver', 'p', S.gdViu ? '' : 'disabled') : `<p class="gd-esp">${missing()}</p>`;
  if (!gdVida(s.me)) return '<p class="gd-esp">Você está fora desta partida. Assista e não conte o que viu.</p>';
  if (s.et === 'vez') return s.eu ? gdAcoes() : `<p class="gd-esp">Pense no que ${esc(P(s.vez).name)} pode ter na mão.</p>`;
  if (s.eu && s.et === 'reage') { const meu = j.alvo === s.me && s.barram?.length;
    return `<div class="gd-reage"><button class="gd-b d" data-a="gdDuvida"><b>Duvido!</b><small>${j.anti ? `Tem ${gdDe(s.chefe)}, sim` : `Não é ${gdDe(j.c)}`}</small></button>${meu ? s.barram.map((c) => `<button class="gd-b k" data-a="gdBloq" data-v="${c}"><i class="gd-art-${c}"></i><b>Bloquear</b><small>Digo que sou ${gdDe(c)}</small></button>`).join('') : ''}${gdBtn('gdPassa', meu ? 'Aceitar' : 'Deixar passar', 'l')}</div>`; }
  if (s.eu && s.et === 'bloqueia') return `<div class="gd-reage">${s.barram.map((c) => `<button class="gd-b k" data-a="gdBloq" data-v="${c}"><i class="gd-art-${c}"></i><b>Bloquear</b><small>Digo que sou ${gdDe(c)}</small></button>`).join('')}${gdBtn('gdPassa', 'Deixar passar', 'l')}</div>`;
  if (s.eu && s.et === 'dbloq') return `<div class="gd-reage"><button class="gd-b d" data-a="gdDuvida"><b>Duvido!</b><small>Não é ${gdDe(s.bloq.c)}</small></button>${gdBtn('gdPassa', 'Aceitar o bloqueio', 'l')}</div>`;
  if (s.eu && ['perde', 'mostra'].includes(s.et)) return ve ? `${esc_}${gdBtn(s.et === 'perde' ? 'gdPerde' : 'gdMostra', S.gdP ? (s.et === 'perde' ? 'Entregar esta carta' : `Mostrar só para ${esc(P(j.by).name)}`) : 'Toque em uma carta', 'p', S.gdP ? '' : 'disabled')}` : abre;
  if (s.eu && s.et === 'examina') return ve ? `${esc_}<div class="gd-exa">${gdCarta(s.vista.c, { cls: 'mao', abre: true })}<div><p>A carta de <b>${esc(P(j.alvo).name)}</b></p>${gdBtn('gdExamina', 'Devolver', '', 'data-v="0"')}${gdBtn('gdExamina', 'Obrigar a trocar', 'p', 'data-v="1"')}</div></div>` : gdBtn('gdVirar', `Ver a carta de ${esc(P(j.alvo).name)}`, 'p');
  if (s.eu && ['troca', 'baderna'].includes(s.et)) { if (!ve) return gdBtn('gdVirar', 'Ver as cartas', 'p');
    const minhas = s.cartas[s.me].filter((k) => !k.up), l = [...minhas, ...s.pux], n = minhas.length, sel = S.gdL || [], bad = s.et === 'baderna', falta = bad ? 2 - sel.length : n - sel.length;
    const txt = bad ? (sel.length === 0 ? `Qual vai para ${esc(P(j.alvo).name)}?` : sel.length === 1 ? 'E qual volta ao monte?' : 'Pronto.') : `Escolha ${n === 1 ? 'a carta que fica' : 'as 2 que ficam'} com você`;
    return `${esc_}<p class="gd-esp f">${txt}</p><div class="gd-esc">${l.map((k) => gdCarta(k.c, { cls: 'mao', abre: true, a: 'gdPega', v: k.id, sel: sel.includes(k.id), key: 'e' + k.id, x: bad && sel.includes(k.id) ? `<em>${sel[0] === k.id ? esc(P(j.alvo).name) : 'monte'}</em>` : '' })).join('')}</div>${gdBtn('gdTroca', falta > 0 ? `Falta${falta > 1 ? 'm' : ''} ${falta}` : 'Confirmar', 'p', falta > 0 ? 'disabled' : '')}`; }
  if (s.et === 'examina' && j.alvo === s.me && s.vista) return `<p class="gd-esp">${esc(P(j.by).name)} está vendo a sua carta.</p>`;
  const esp = (s.espera || []).filter((i) => i !== s.me);
  if (s.resp?.startsWith('b:')) return '<p class="gd-esp">Bloqueio pronto. Primeiro, a mesa decide se duvida.</p>';
  return `<p class="gd-esp">${['reage', 'bloqueia', 'dbloq'].includes(s.et) ? (esp.length ? `Esperando ${esp.length > 2 ? `${esp.length} pessoas` : esp.map((i) => esc(P(i).name)).join(' e ')}` : '') : ''}</p>`;
}
function gdTela() {
  const s = S.st;
  const passo = `${s.game}.${s.k}`;
  if (S.gdK !== passo) {
    if (S.gdK && s.eu && s.et === 'vez') som('vez'); // quem acabou de abrir a página não ouve
    S.gdK = passo; S.gdA = S.gdT = S.gdP = null; S.gdL = []; if (s.eu && !calm.matches) buzz(s.et === 'vez' ? [60, 60, 120] : 50);
  }
  if (S.hold && s.et === 'cartas') S.gdViu = true;
  gdNovos();
  const ms = restaMs(), pr = (ms / (s.tempo * 1000)).toFixed(3), mostraT = !['prova', 'queda', 'efeito'].includes(s.et);
  const col = s.eu && ['troca', 'baderna'].includes(s.et) && S.gdVe === s.k; // na escolha, as cartas aparecem uma vez só
  return main('golpe', `gd${s.game}.${s.round}.${s.notice?.id || ''}`, `<div class="gd-pavio ${mostraT ? '' : 'some'} ${ms < 8000 ? 'fim' : ''}" data-key="pavio" role="timer" aria-label="${Math.ceil(ms / 1000)} segundos"><i style="transform:scaleX(${pr})"></i><u style="left:${(pr * 100).toFixed(1)}%"></u></div>${gdSala()}${col ? '' : gdMao(s.eu && ['perde', 'mostra'].includes(s.et) ? 'gdCar' : null)}<div class="gd-painel" data-key="pn${s.et}${s.eu ? s.k : ''}${S.gdA || ''}">${gdPainel()}</div>${isHost() && mostraT && !s.eu ? `<div class="gd-pula" data-key="pl">${force('Seguir sem esperar')}</div>` : ''}${S.gdCola ? gdColinha() : ''}`, '', 'gd');
}
function gdColinha() {
  const s = S.st, l = [s.chefe, 'sicario', 'capanga', 'viuva', s.trocaC];
  return `<div class="gd-folha" data-key="cola"><button class="gd-b l" data-a="gdCola">Fechar</button><h2>Quem faz o quê</h2><ul>${l.map((c) => `<li>${gdCarta(c, { cls: 'fic', abre: true })}<p><b>${GD_CARTAS[c].n}</b>${GD_CARTAS[c].faz}.${GD_CARTAS[c].barra ? `<i>${GD_CARTAS[c].barra}.</i>` : ''}</p></li>`).join('')}</ul><p>São ${s.cop} de cada. <b>Bico:</b> +1. <b>Contrabando:</b> +2, e ${gdDe(s.chefe)} bloqueia. <b>Golpe de Estado:</b> 7 moedas, sem defesa. Com 10, o golpe é obrigatório.</p>${s.fam ? `<p><b>Virar casaca:</b> 1 moeda para você, 2 para outra pessoa; vai para o cofre. <b>Limpar o cofre:</b> só quem não tem ${gdDe(s.chefe)}.</p>` : ''}<p>Dá para mentir sempre. Quem for pego perde uma carta. Quem duvidar da verdade também.</p></div>`;
}
/* ---------- fim: a manchete ---------- */
const gdJornal = (mancha, sub, foto) => `<div class="gd-jornal"><header>A Gazeta da Noite</header><hr><h1 style="font-size:${fit(mancha, 285, 44)}px">${mancha}</h1><div class="gd-foto">${foto}</div><p>${sub}</p><div class="gd-col"><i></i><i></i></div></div>`;
function gdFim() {
  const s = S.st, w = s.win; gdNovos();
  return main('golpe', `gdf${s.game}.${s.round}`, `<div class="gd-luz"></div>${gdJornal(w === s.me ? 'Você manda na cidade!' : `${esc(P(w).name)} manda na cidade!`, 'Todos os rivais caíram. A polícia diz que não viu nada.', orn(P(w)))}
    <h2>Quem era quem</h2><ul class="gd-quem">${[...s.order].sort((a, b) => (b === w) - (a === w) || s.mortos.indexOf(b) - s.mortos.indexOf(a)).map((i, n) => `<li data-key="q${i}" style="--i:${n}">${orn(P(i))}<span>${gdQuem(i)}</span><div>${s.cartas[i].map((k) => gdCarta(k.c, { cls: 'mi' + (k.up ? ' caida' : ''), abre: true })).join('')}</div></li>`).join('')}</ul>${prendaCard()}${s.rounds > 1 ? `<h2>Placar</h2>${scores()}` : ''}`, onward(), 'gd result');
}

/* ---------- animações: cada lance novo (s.ev) vira um efeito por cima da tela ---------- */
const gdFxEl = document.createElement('div'); gdFxEl.id = 'gdfx'; gdFxEl.setAttribute('aria-hidden', 'true');
document.addEventListener('DOMContentLoaded', () => document.body.append(gdFxEl)); if (document.body) document.body.append(gdFxEl);
function gdNovos() {
  const s = S.st, jogo = `${s.code}.${s.game}.${s.round}.${s.notice?.id || ''}`;
  if (S.gdJ !== jogo) { S.gdJ = jogo; S.gdN = s.evn; S.gdViu = false; S.gdVe = null; S.gdCola = false; return; }
  const l = s.ev.filter((e) => e.n > S.gdN); if (!l.length) return; S.gdN = s.evn;
  if (document.hidden) return;
  l.forEach(gdSom);
  if (calm.matches) return; const antes = Object.fromEntries([...document.querySelectorAll('main:not(.bye) [data-gp]')].map((el) => [el.dataset.gp, el.getBoundingClientRect()]));
  requestAnimationFrame(() => l.forEach((e) => { try { gdFx[e.k]?.(e, antes); } catch { /* enfeite não pode parar o jogo */ } }));
}
// os lances são públicos: o som não conta nada que a mesa já não veja
const GD_SOM = { duvida: 'duvido', bloq: 'bloqueio', moeda: 'moeda' };
function gdSom(e) {
  const nome = e.k === 'caiu' ? ['morte', 'golpe'].includes(e.por) && 'tiro' : GD_SOM[e.k];
  if (nome) som(nome);
}
const gdOnde = (i) => { const el = document.querySelector(`main:not(.bye) [data-gp="${i ?? 'banco'}"]`), alvo = el?.querySelector('.gd-din') || el, r = alvo?.getBoundingClientRect(); return r ? [r.left + r.width / 2, r.top + r.height / 2] : [innerWidth / 2, innerHeight / 3]; };
function gdPoe(html, ms, cls = '') { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; gdFxEl.append(d); setTimeout(() => d.remove(), ms); return d; }
function gdVoa(de, para, html, cls, { q = 1, gap = 85, ms = 620, arco = 70, atraso = 0 } = {}) {
  const [a, b] = gdOnde(de), [c, d] = gdOnde(para);
  for (let i = 0; i < q; i++) { const e = gdPoe(html, atraso + ms + i * gap + 120, 'gd-voa ' + cls), dx = (Math.random() - 0.5) * 16;
    e.animate([{ transform: `translate(${a}px,${b}px) rotate(0) scale(.5)`, opacity: 0 }, { opacity: 1, offset: 0.12 }, { transform: `translate(${(a + c) / 2 + dx}px,${Math.min(b, d) - arco}px) rotate(${200 + i * 40}deg) scale(1.25)`, offset: 0.5 }, { transform: `translate(${c}px,${d}px) rotate(360deg) scale(.8)`, opacity: 1 }], { duration: ms, delay: atraso + i * gap, easing: 'cubic-bezier(.4,.1,.3,1)', fill: 'both' }); }
  setTimeout(() => { const el = document.querySelector(`main:not(.bye) [data-gp="${para ?? 'banco'}"] .gd-din`); el?.animate([{ scale: 1 }, { scale: 1.45 }, { scale: 1 }], { duration: 320 }); }, atraso + ms + (q - 1) * gap);
}
const gdTreme = (f = 8) => document.querySelector('main.gd:not(.bye) .body')?.animate(Array.from({ length: 9 }, (_, i) => ({ transform: `translate(${(i % 2 ? 1 : -1) * f * (1 - i / 8)}px,${(i % 3 - 1) * f * 0.5 * (1 - i / 8)}px)` })), { duration: 420 });
const gdCarimbo = (t, sub, cls) => gdPoe(`<b style="font-size:${t.length > 9 ? 38 : 54}px">${t}</b>${sub ? `<small>${sub}</small>` : ''}`, 1700, 'gd-carimbo ' + cls);
const gdCosta = '<i class="gd-art-verso"></i>';
const gdFx = {
  acao(e) { if (e.paga) gdVoa(e.by, e.a === 'vira' ? 'cofre' : null, gdMoeda, 'm', { q: Math.min(e.paga, 7), gap: 60 });
    if (e.a !== 'golpe') return; buzz([80, 60, 80, 60, 400]);
    gdPoe(`<div class="gd-apaga"></div><div class="gd-foco"></div>${gdJornal('Golpe de Estado!', `${esc(P(e.by).name)} derruba o poder de ${esc(P(e.alvo).name)}. Ninguém viu nada.`, orn(P(e.by)) + orn(P(e.alvo)))}`, 4300, 'gd-golpe'); setTimeout(() => gdTreme(14), 700); },
  moeda(e) { gdVoa(e.de, e.para, gdMoeda, 'm', { q: Math.min(e.q, 8), atraso: 150 }); },
  bloq(e) { buzz(80); gdCarimbo('Bloqueio!', `${gdQuem(e.by)} entrou na frente`, 'azul'); },
  barrou() { gdTreme(5); },
  duvida(e) { buzz([120, 50, 200]); gdCarimbo('Duvido!', `${gdQuem(e.por)} desafia ${gdVoce(e.q)}`, 'verm'); setTimeout(() => gdTreme(10), 180); },
  caiu(e) { const tiro = ['morte', 'golpe'].includes(e.por); buzz(tiro ? [200, 60, 120, 60, 120] : 160);
    const n = tiro ? 3 : 1; for (let i = 0; i < n; i++) setTimeout(() => { gdPoe('', 260, 'gd-clarao'); gdTreme(9); }, 250 + i * 190); },
  fora(e) { setTimeout(() => S.st?.phase === 'g_jogo' && gdPoe(`<div>${orn(P(e.i))}</div><b>${gdQuem(e.i)}</b><small>1 lugar vago na mesa</small>`, 2400, 'gd-adeus'), 900); },
  puxou(e) { gdVoa(null, e.i, gdCosta, 'c', { q: e.q, gap: 160, ms: 700 }); },
  trocou(e) { gdVoa(e.i, null, gdCosta, 'c', { ms: 560 }); gdVoa(null, e.i, gdCosta, 'c', { ms: 560, atraso: 520 }); },
  pegou(e) { gdVoa(e.de, e.i, gdCosta, 'c', { ms: 700 }); gdVoa(null, e.i, gdCosta, 'c', { ms: 700, atraso: 160 }); },
  mostrou(e) { gdVoa(e.de, e.i, gdCosta, 'c', { ms: 800 }); }, examinou(e) { if (e.troca) this.trocou(e); },
  virou(e) { const el = document.querySelector(`main:not(.bye) [data-gp="${e.i}"] .gd-fam`); el?.animate([{ transform: 'rotateY(0) scale(1)' }, { transform: 'rotateY(540deg) scale(2.2)', offset: 0.6 }, { transform: 'rotateY(720deg) scale(1)' }], { duration: 1100 }); },
  entrou(e) { buzz(40); gdCarimbo('Gente nova', `${gdQuem(e.i)} sentou à mesa`, 'azul'); },
};

Object.assign(NEW_SCREENS, { g_jogo: gdTela, g_fim: gdFim });
const gdTell = (o) => tell({ ...o, k: S.st.k });
Object.assign(NEW_ACTS, {
  gdLado(d) { tell({ t: 'gLado', v: Number(d.v) }); }, gdVi() { tell({ t: 'gVi' }); }, gdCola() { S.gdCola = !S.gdCola; }, gdVirar() { S.gdVe = S.st.k; buzz(15); },
  gdSel(d) { S.gdT = null; if (!d.v) { S.gdA = null; return; } const o = S.st.pode?.[d.v]; if (!o || o.nao) return; buzz(12); if (o.alvos.length || d.v === 'vira') { S.gdA = d.v; if (o.alvos.length === 1) S.gdT = o.alvos[0]; } else gdTell({ t: 'gJoga', a: d.v }); },
  gdAlvo(d) { if (S.st.pode?.[S.gdA]?.alvos.includes(d.id)) { S.gdT = d.id; buzz(15); } }, gdVai() { gdTell({ t: 'gJoga', a: S.gdA, alvo: S.gdT }); },
  gdPassa() { gdTell({ t: 'gPassa' }); }, gdDuvida() { gdTell({ t: 'gDuvida' }); }, gdBloq(d) { gdTell({ t: 'gBloq', c: d.v }); },
  gdCar(d) { S.gdP = Number(d.v); buzz(12); }, gdPerde() { tell({ t: 'gPerde', id: S.gdP }); }, gdMostra() { tell({ t: 'gMostra', id: S.gdP }); }, gdExamina(d) { tell({ t: 'gExamina', v: Number(d.v) }); },
  gdPega(d) { const v = Number(d.v), l = S.gdL ||= [], i = l.indexOf(v), max = S.st.et === 'baderna' ? 2 : gdVida(S.st.me); buzz(10); if (i >= 0) l.splice(i, 1); else { if (l.length >= max) l.shift(); l.push(v); } },
  gdTroca() { const l = S.gdL; S.st.et === 'baderna' ? tell({ t: 'gBaderna', a: l[0], m: l[1] }) : tell({ t: 'gTroca', l }); },
  gdModo(d) { const m = { classico: { gFam: false, gChefe: 'dom', gTroca: 'falsario' }, familias: { gFam: true, gChefe: 'dom', gTroca: 'informante' }, tudo: { gFam: true, gChefe: 'agiota', gTroca: 'trapaceiro' } }[d.k]; tell({ t: 'cfg', cfg: m }); },
});
function golpeOptions() {
  const c = S.st.cfg, off = isHost() ? '' : 'disabled', M = { classico: ['Clássico', !c.gFam && c.gChefe === 'dom' && c.gTroca === 'falsario'], familias: ['Famílias', c.gFam && c.gChefe === 'dom' && c.gTroca === 'informante'], tudo: ['Caos', c.gFam && c.gChefe === 'agiota' && c.gTroca === 'trapaceiro'] };
  const esc3 = (k, l) => `<div class="gd-op">${l.map((v) => `<button data-a="opta" data-k="${k}" data-v="${v}" aria-pressed="${c[k] === v}" ${off}>${gdCarta(v, { cls: 'fic', abre: true })}<small>${GD_CARTAS[v].faz}</small></button>`).join('')}</div>`;
  return `<h2>Modo</h2><div class="modes chips">${Object.entries(M).map(([k, [n, on]]) => `<button data-a="gdModo" data-k="${k}" aria-pressed="${!!on}" ${off}>${n}</button>`).join('')}</div><p class="note">Clássico é o jogo base. Nos outros entram as expansões. Na primeira vez, comecem pelo Clássico.</p>
    <ul class="cfg">${stepper('gPartidas', 'Partidas', 1, 9)}<li><span>Famílias e cofre</span>${isHost() ? `<button class="sw" role="switch" data-a="flip" data-k="gFam" aria-checked="${!!c.gFam}" aria-label="Famílias e cofre"><i></i></button>` : `<b>${c.gFam ? 'Sim' : 'Não'}</b>`}</li></ul><p class="note">Com famílias, ninguém ataca a própria, dá para virar a casaca e existe um cofre para limpar.</p>
    <h2>Quem cuida do dinheiro</h2>${esc3('gChefe', ['dom', 'agiota', 'banqueira'])}<h2>Quem mexe nas cartas</h2>${esc3('gTroca', ['falsario', 'informante', 'trapaceiro'])}`;
}
T_MIN.golpe = 2; T_NOPACK.push('golpe'); NEW_PAYS.golpe = 'quem sair primeiro da mesa.';
Object.assign(NEW_GAMES, {
  golpe: {
    name: 'Golpe de Estado', line: 'Minta, cobre, elimine. Só um manda na cidade.', art: '<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke="#0c2e25" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><g transform="rotate(-10 20 34)"><rect x="5" y="14" width="29" height="42" rx="4" fill="#8c1626"/><path d="M19.500 24l8 11-8 11-8-11z" fill="#e3b866"/></g><g transform="rotate(9 44 34)"><rect x="29" y="12" width="30" height="44" rx="4" fill="#1a0f11"/><path d="M36 28q-1-10 5-11l3 2 3-2q6 1 5 11z" fill="#e3b866"/><path d="M31 29q13-5 26 0-13 6-26 0z" fill="#e3b866"/><path d="M36 38q8 3 16 0-1 6-5 6l-3-3-3 3q-4 0-5-6z" fill="#e3b866"/></g></g></svg>',
    how: ['Cada um tem duas cartas escondidas e 2 moedas. Cada carta é um personagem da máfia. Perdeu as duas, saiu. O último na mesa vence.', 'Na sua vez, faça uma coisa só: pegar dinheiro, usar um personagem ou, com 7 moedas, dar o golpe em alguém. O golpe derruba uma carta e não tem defesa. Com 10 moedas, ele é obrigatório.', 'Dá para usar qualquer personagem, mesmo sem ter a carta. É só mentir bem.', 'Qualquer um pode duvidar. Se era mentira, quem mentiu perde uma carta. Se era verdade, perde quem duvidou, e a carta mostrada é trocada por outra do monte.', 'Bloquear também é dizer que tem um personagem, e também pode ser mentira. Primeiro a mesa decide se duvida; depois vem o bloqueio.', 'O sicário custa 3, e a Viúva protege. Se o bloqueio funcionar, as 3 moedas não voltam. Se ele for pego mentindo, voltam.', 'Famílias: Rubi e Esmeralda. Ninguém ataca nem bloqueia o contrabando da própria família, até sobrar uma só. Mudar de família custa 1; mudar a de outro, 2. Esse dinheiro vai para o cofre. Para limpar o cofre, você jura que não tem quem cuida do dinheiro.', 'Outros personagens: o Informante, o Trapaceiro, o Agiota e a Banqueira entram no lugar de outros. Agiota pego mentindo perde também o dinheiro para quem duvidou.', 'Quem chega na primeira volta pode entrar com a partida andando.'],
    pts: 'Vence quem for o último com carta. Cada partida vencida vale 1 ponto.',
  },
});
/* cenas do tutorial */
const tGd = (c, x, y, w, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${w / 200})">${c === 'verso' ? gdVerso.replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/id="(\w)"/g, 'id="v$1"').replace(/url\(#(\w)\)/g, 'url(#v$1)') : gdMoldura(GD_CARTAS[c].cor, GD_RETRATO[c]()).replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/id="(\w)"/g, `id="${c}$1"`).replace(/url\(#(\w)\)/g, `url(#${c}$1)`)}</g>`, tGm = (x, y, w) => gdMoeda.replace('class="gd-m"', `x="${x}" y="${y}" width="${w}" height="${w}"`);
NEW_TUT.golpe = (c) => [
  ['night', 'Você tem duas cartas escondidas. Perdeu as duas, saiu.', `${tPop(200, tGd('dom', 46, 24, 104, -6))}${tPop(500, tGd('viuva', 172, 14, 104, 6))}${tRow(c)}`],
  ['yellow', 'Diga que é alguém. Pode ser mentira.', `${tDoll(c[0], 14, 120, 130)}${tPop(400, tSay(150, 6, 240, 'Eu sou o Dom!', 80))}${tPop(900, tGd('verso', 176, 92, 100, 5))}${tPop(1400, tPts(176, 250, '+3'))}`],
  ['red', 'Alguém pode duvidar. Quem errar perde uma carta.', `${tDoll(c[1], 186, 120, 126)}${tPop(400, tSay(200, 6, 180, 'Duvido!', 240))}${tG('tflip', 1000, tGd('capanga', 44, 74, 116, -5))}`],
  ['sky', 'Atacaram você? Diga que tem quem bloqueia.', `${tPop(200, tGd('sicario', 20, 40, 112, -5))}${tG('tpress', 900, tGd('viuva', 176, 40, 112, 5))}${tPop(1500, tCard(160, 236, 190, 'Bloqueado!'))}`],
  ['green', 'Com 7 moedas, dê o golpe. Ninguém defende.', `${Array.from({ length: 7 }, (_, i) => tPop(150 + i * 130, tGm(16 + i * 41, 12, 40))).join('')}${tG('thop', 1200, tDoll(c[0], 20, 90, 140))}${tPop(1500, tGd('falsario', 194, 80, 100, 8))}`],
];
