'use strict';
/* Maria Vai com as Outras, Só Nós Dois, Dica Queimada, Traço Falso, Foi Alguém da Mesa e Festa Surpresa: telas, desenhos e tutoriais. Regras em turma.js (raiz). */
const TU_KINDS = ['maria', 'dupla', 'queimada', 'traco', 'crime', 'surpresa'];
NEW_RESULTS.push('mar_fim', 'dup_fim', 'quei_fim', 'tra_fim', 'cri_fim', 'sur_fim');
Object.assign(T_MIN, { maria: 4, dupla: 4, traco: 4, crime: 4, surpresa: 6 });
const TU_ESPIA = ['tra_vez', 'tra_voto', 'cri_pista', 'cri_voto', 'sur_conversa', 'sur_troca']; // fases em que dá para rever o papel
const TU_SUSP = ['mar_fim', 'dup_fim', 'tra_fim', 'cri_fim', 'sur_fim'];
const vc = (i) => i === S.st.me ? 'você' : esc(P(i).name);
const lista = (l) => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} e ${l.at(-1)}`;
const primeira = (t) => t[0].toUpperCase() + t.slice(1);

/* desenhos */
const oveG = `<g ${cs()}><path d="M34 88v22M50 92v20M76 92v20M90 88v22" stroke-width="9"/><path d="M26 74q-14-6-8-20 2-10 14-10 4-14 20-12 10-10 24 0 16-4 20 10 14 4 10 18 4 14-12 18-6 14-22 8-12 8-24 0-16 4-22-12z" fill="#3b3f46"/><path d="M84 34q18-8 28 6 6 18-8 28-14 4-20-8z" fill="#20242a"/><path d="M84 40q-14-4-18 6 8 8 20 4z" fill="#20242a"/></g><circle cx="98" cy="46" r="5" fill="#fff"/><circle cx="99" cy="47" r="2.500" fill="${CI}"/><path d="M98 60q6 3 10-2" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
const ovelha = (cls = '') => `<svg class="ovelha ${cls}" viewBox="0 0 124 118" aria-hidden="true">${oveG}</svg>`;
const fogoG = `<path d="M30 58Q6 54 8 34 10 24 18 18q0 8 6 10Q22 12 36 3q-2 12 8 20 10 9 8 20-3 13-22 15z" fill="#ff7a2f" ${cs(4)}/><path d="M30 55q-12-3-10-13 2-7 9-12 0 8 7 11 5 12-6 14z" fill="#ffc83d"/>`;
const fogo = (cls = '') => `<svg class="fogo ${cls}" viewBox="0 0 60 62" aria-hidden="true">${fogoG}</svg>`;
const rotulo = (t, sub, bg) => `<div class="papelao" style="--c:${bg}"><b style="font-size:${fit(t, 290, 64)}px">${t}</b><p>${sub}</p></div>`;

/* o papel secreto (secret() do app.js chama aqui); a cor e o desenho são iguais para todos */
const SUR = {
  aniv: ['Aniversariante', 's', 'Termine longe do Linguarudo.'], lingua: ['Linguarudo', 'f', 'Termine no mesmo cômodo do Aniversariante.'],
  amigo: ['Time Surpresa', 's', 'Mantenha o Aniversariante longe do Linguarudo.'], fofoca: ['Time Fofoca', 'f', 'Junte o Linguarudo e o Aniversariante.'], penetra: ['Penetra', 'n', 'Você não tem time. Aposte em quem vai vencer. Dá para mudar até o fim.'],
};
const timeSur = (k) => ({ s: 'Time Surpresa', f: 'Time Fofoca' })[k] || 'Penetra';
const comodo = (c) => c === 's' ? 'Sala' : 'Cozinha', noComodo = (c) => c === 's' ? 'na sala' : 'na cozinha', aoComodo = (c) => c === 's' ? 'para a sala' : 'para a cozinha';
function turmaSecret() {
  const s = S.st;
  if (s.fora) return null;
  if (s.kind === 'traco') return s.falsa ? ['Você é o falso! Só sabe isto:', s.cat, 'Finja que sabe o que é.'] : s.w ? ['É para desenhar', s.w, 'Não entregue fácil.'] : null;
  if (s.kind === 'crime' && s.phase !== 'cri_ficha') return s.culpa ? ['Foi você!', 'Culpado', 'Disfarce até o fim.'] : ['Fique de boa:', 'Inocente', 'Descubra quem foi.'];
  if (s.kind === 'surpresa' && s.papel) { const [n, t, d] = SUR[s.papel]; return [t === 'n' || ['amigo', 'fofoca'].includes(s.papel) ? 'Você é do' : `Você é do ${timeSur(t)}:`, n, d].map((x, i) => i || s.papel !== 'penetra' ? x : 'Você é o'); }
  return null;
}
const verPapel = (t) => `<button class="btn alt hold vernum" data-key="vp" data-hold>${t}</button>`;
const presente = (key, title, sub, cta) => { const eu = P(S.st.me).done, visto = S.peeked === key; return main('green', key, `${gift(eu ? 'Guarde segredo' : title, eu ? missing() : sub, eu)}`, eu ? force('Seguir sem esperar') : btn('tuPronto', cta, visto ? '' : 'disabled') + (visto ? '' : '<p class="waiting">Segure o presente para ver.</p>'), 'reveal'); };

/* ---------- escrever e juntar as iguais (Maria e Só Nós Dois) ---------- */
const campos = (n, max, hint, label) => `<form data-f="tuDiz" class="form" id="tf">${Array.from({ length: n }, (_, i) => `<label for="tt${i}">${n > 1 ? `${label} ${i + 1}` : label}</label><input id="tt${i}" maxlength="${max}" autocomplete="off" autocapitalize="sentences" enterkeyhint="${i + 1 < n ? 'next' : 'done'}" placeholder="${hint[i] || ''}">`).join('')}</form>`;
const minhas = (l) => `<ul class="tuminhas">${l.map((t, i) => `<li style="--i:${i}">${esc(t)}</li>`).join('')}</ul>`;
const naoVale = (s) => s.nao ? `<p class="tunao" data-key="nv">Não vale: ${s.nao.map((t) => `<s>${esc(t)}</s>`).join(' ')}</p>${s.dobro > 1 ? '<p class="note"><b>Esta rodada vale o dobro!</b></p>' : ''}` : '';

/* cartela do Só Nós Dois: o que está sendo escrito fica em S.ct e no aparelho, para a tela poder mudar sem perder nada */
const NOVE = [0, 1, 2, 3, 4, 5, 6, 7, 8], MARCA = { e: ['estrela', '<svg viewBox="-20 -20 40 40" aria-hidden="true"><path d="M0-17l5 11 12 1.500-9 8 2.500 12L0 9.500l-10.500 6L-8 3.500l-9-8L-5-6z"/></svg>'], p: ['um ponto', '<svg viewBox="-20 -20 40 40" aria-hidden="true"><circle r="11"/></svg>'], r: ['riscada', ''] };
function ctNow() {
  const s = S.st, k = s.code + s.me + rkey('ct');
  if (S.ct?.k !== k) { const g = store.get('cartela'); S.ct = g?.k === k ? g : { k, t: {}, on: NOVE.find((i) => !s.cart[i]) }; }
  return S.ct;
}
const escritas = (c) => NOVE.filter((i) => (c.t[i] || '').trim());
function cartela(casa, cls = '') { // casa(i) devolve [conteúdo, classe, atributos do botão, ou nada se não toca]
  return `<div class="tucart ${cls}">${NOVE.map((i) => { const [t, c = '', at] = casa(i); return at === undefined ? `<div data-key="c${i}" class="tucasinha ${c}">${t}</div>` : `<button type="button" data-key="c${i}" class="tucasinha ${c}" data-a="ctCasa" data-v="${i}" ${at}>${t}</button>`; }).join('')}</div>`;
}
const casaFeita = (o, extra = '') => [`<span>${esc(o.t)}</span>${MARCA[o.c][1]}<i class="so-leitor">, ${MARCA[o.c][0]}</i>`, `${o.c} ${extra}`];
function ctEscreve(key) {
  const s = S.st, c = ctNow(), n = escritas(c).length, falta = 3 - n;
  const q = `<h1 class="big q">${esc(s.q)}</h1>`;
  if (s.said) return main('pink', key + 'ok', `${q}${cartela((i) => s.cart[i] ? casaFeita(s.cart[i]) : s.casa.includes(i) ? [`<span>${esc(s.said[s.casa.indexOf(i)])}</span>`, 'nova'] : [''])}<p class="lead mid">${missing()} Não conte o que escreveu.</p>${crowd(inPlay())}`, force('Seguir sem esperar'));
  return main('pink', key, `${q}<p class="lead">Escreva 3 coisas e escolha a casa de cada uma.</p>${cartela((i) => s.cart[i] ? casaFeita(s.cart[i]) : [`<span>${esc(c.t[i] || '')}</span>`, c.t[i] ? 'nova' : 'livre', `aria-pressed="${c.on === i}" aria-label="Casa ${i + 1}${c.t[i] ? `, ${esc(c.t[i])}` : ', vazia'}"`])}
    <form data-f="ctProx" class="form" id="cf" data-key="cf"><label for="ci">${falta > 1 ? `Faltam ${falta}` : falta ? 'Falta 1' : 'Para mudar de lugar, toque em uma vazia.'}</label><input id="ci" maxlength="28" autocomplete="off" autocapitalize="sentences" enterkeyhint="${falta > 1 || (falta === 1 && !c.t[c.on]) ? 'next' : 'done'}" value="${esc(c.t[c.on] || '')}" placeholder="Escreva aqui"></form>`, btn('ctManda', 'Guardar') + force('Seguir sem esperar'), 'ctela');
}
function tuEscreve() {
  const s = S.st, m = s.kind === 'maria', key = rkey('uE');
  if (s.fora) return outside(key);
  if (s.cart) return ctEscreve(key);
  const neg = m && s.ovelha === s.me ? `<div class="tuove" data-key="ov">${ovelha()}<p><b>Você está com a ovelha negra.</b> Acertar a maioria vale só 1 ponto.</p></div>` : '';
  if (s.said) return main(m ? 'sky' : 'pink', key + 'ok', `<h1 class="big q">${esc(s.q)}</h1>${minhas(s.said)}<p class="lead mid">${missing()} Não conte o que escreveu.</p>${crowd(inPlay())}`, force('Seguir sem esperar'));
  return main(m ? 'sky' : 'pink', key, `<h1 class="big q">${esc(s.q)}</h1>${naoVale(s)}<p class="lead">${m ? 'Escreva o que você acha que a maioria vai escrever.' : 'Escreva 3 coisas. Vale mais quando só uma pessoa pensa igual a você.'}</p>${neg}${campos(m ? 1 : 3, 28, [], m ? 'Sua resposta' : 'Coisa')}`, `<button class="btn" form="tf">Guardar</button>${force('Seguir sem esperar')}`);
}
function tuMesa() {
  const s = S.st, key = rkey('uM'), h = isHost(), sel = s.g.some((g) => g.k === S.jun) ? S.jun : null;
  if (sel !== S.jun) S.jun = null;
  return main('yellow', key, `<h1 class="big q">Tem resposta igual?</h1><p class="lead">${h ? sel ? 'Agora toque na que quer dizer a mesma coisa.' : 'Se duas querem dizer a mesma coisa, toque nas duas para juntar.' : `Leiam em voz alta. ${esc(P(s.host).name)} junta as que querem dizer a mesma coisa.`}</p><div class="tujunta">${s.g.map((g) => `<button data-key="g${esc(g.k)}" data-a="tuJunta" data-v="${esc(g.k)}" aria-pressed="${sel === g.k}" ${h ? '' : 'disabled'}>${esc(g.t)}${g.n > 1 ? `<em data-key="n${g.n}">${g.n}</em>` : ''}</button>`).join('')}</div>`,
    h ? btn('tuConta', 'Contar os pontos') + (s.mexeu ? '<button class="link" data-a="tuSepara">Desfazer o que juntei</button>' : '') : `<p class="waiting">Esperando ${esc(P(s.host).name)} contar os pontos</p>`);
}
const grupos = (l, cls = () => '') => `<ul class="tugrupos">${l.map((g, i) => `<li class="${cls(g, i)}" style="--i:${i}"><p><b>${esc(g.t)}</b><small>${g.by.map(you).join(', ')}</small></p><div>${g.by.slice(0, 5).map((j) => orn(P(j))).join('')}</div></li>`).join('')}</ul>`;
function marFim() {
  const s = S.st, key = rkey('uF'), top = s.top.map((i) => s.g[i]);
  if (S.suspense) return main('sky', key + 's', suspense(inPlay().map((p) => p.id), 'A maioria disse…'));
  const eu = s.delta[s.me], t = s.todos ? 'Todo mundo igual!' : !top.length ? 'Cada um na sua!' : top.length > 1 ? 'Deu empate!' : top[0].t;
  return main(eu ? 'green' : 'sky', key, `<div class="stage tight"><h1 class="big pop" style="font-size:${fit(t, 330, 58)}px">${esc(t)}</h1><p class="lead">${s.todos ? `Todos disseram “${esc(top[0].t)}”. Um ponto para cada, e a próxima rodada vale o dobro.` : !top.length ? 'Ninguém respondeu igual. Zero ponto para todo mundo.' : top.length > 1 ? `Cada pessoa dos grupos empatados ganha ${s.dobro} ponto${s.dobro > 1 ? 's' : ''}.` : `${top[0].by.length} pessoas pensaram igual e ganham ${2 * s.dobro} pontos.`}</p></div>
    ${s.nova ? `<div class="tuove entra" data-key="ov">${ovelha()}<p><b>${nomeF(s.nova)} ficou só</b> e leva a ovelha negra: acertar vale 1 a menos até outra pessoa ficar sozinha.</p></div>` : s.ovelha ? `<div class="tuove" data-key="ov">${ovelha()}<p>A ovelha negra continua com <b>${vc(s.ovelha)}</b>.</p></div>` : ''}
    <p class="note">${esc(s.q)}</p>${grupos(s.g, (g, i) => s.top.includes(i) ? 'ok' : '')}${prendaCard()}<h2>Placar</h2>${scores()}`, onward(), 'result');
}
function dupFim() {
  const s = S.st, key = rkey('uF');
  if (S.suspense) return main('pink', key + 's', suspense(inPlay().map((p) => p.id), 'Quem pensa igual?'));
  const car = s.carts, pt = car ? 2 : 3;
  const d = s.g.filter((g) => g.by.length === 2), m = s.g.filter((g) => g.by.length > 2), so = s.g.filter((g) => g.by.length === 1), par = s.pares[0];
  return main(s.delta[s.me] ? 'green' : 'pink', key, `<div class="stage tight">${s.pares.length === 1 ? `<div class="tupar"><i>${orn(P(par[0]))}</i>${ctCora('bate2')}<i>${orn(P(par[1]))}</i></div>` : ''}<h1 class="big pop">${s.pares.length === 1 ? 'Mesma cabeça!' : d.length ? 'Deu dupla!' : 'Nenhuma dupla'}</h1><p class="lead">${s.pares.length === 1 ? `${primeira(lista(par.map(vc)))} ${s.npar > 1 ? `pensaram igual ${s.npar} vezes` : 'pensaram igual'}.` : esc(s.q)}</p></div>
    ${car ? minhaCartela() : ''}${d.length ? `<h2>Só duas pessoas: +${pt}</h2>${grupos(d, () => 'ok')}` : ''}${m.length ? `<h2>Mais de duas: +1</h2>${grupos(m)}` : ''}${so.length ? `<h2>Ninguém mais disse</h2><p class="note">${so.map((g) => `${esc(g.t)} (${vc(g.by[0])})`).join(', ')}.</p>` : ''}
    ${car ? cartelas() : ''}${prendaCard()}<h2>Placar</h2>${scores()}`, onward(), 'result');
}
const FILEIRAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8]];
const naCheia = (id, i) => FILEIRAS.some((l) => l.includes(i) && l.every((k) => 'ep'.includes(S.st.carts[id][k] || '-'))) ? 'cheia' : ''; // as que fecharam antes continuam verdes
function minhaCartela() {
  const s = S.st, n = s.cheias[s.me]?.length || 0;
  if (!s.cart) return '';
  return `<h2>Sua cartela</h2>${cartela((i) => s.cart[i] ? casaFeita(s.cart[i], naCheia(s.me, i)) : [''])}${n ? `<p class="lead mid"><b>${`Fechou ${n} fileira${n > 1 ? 's' : ''}`} sem risco: +${n * 2}</b></p>` : ''}`;
}
function cartelas() { // as marcas de todo mundo, sem o texto
  const s = S.st, l = inPlay().filter((p) => p.id !== s.me && s.carts[p.id]);
  return l.length ? `<h2>As outras cartelas</h2><ul class="tucarts">${l.map((p) => `<li data-key="k${p.id}">${cartela((i) => { const c = s.carts[p.id][i]; return c ? [`${MARCA[c][1]}<i class="so-leitor">${MARCA[c][0]}</i>`, `${c} ${naCheia(p.id, i)}`] : ['']; }, 'mini')}<p>${esc(p.name)}${s.cheias[p.id] ? ` <b>+${s.cheias[p.id].length * 2}</b>` : ''}</p></li>`).join('')}</ul>` : '';
}

/* ---------- Dica Queimada ---------- */
const palavra = (w) => `<div class="tupal" data-key="pal"><small>A palavra é</small><b style="font-size:${fit(w, 280, 54)}px">${esc(w)}</b></div>`;
function queiDica() {
  const s = S.st, key = rkey('qD'), eu = s.alvo === s.me;
  if (s.fora) return outside(key);
  if (eu) return main('night', key + 'a', `<div class="stage tuadv">${orn(P(s.me))}<h1 class="big">Você adivinha!</h1><p class="lead">Os outros veem a palavra e escrevem dicas. Não olhe a tela deles. ${missing()}</p></div>`, force('Seguir sem esperar'));
  if (s.said) return main('yellow', key + 'ok', `<h1 class="big q">Dica guardada</h1>${minhas(s.said)}<p class="lead mid">${missing()} Não conte a ninguém.</p>${crowd(inPlay())}`, force('Seguir sem esperar'));
  return main('yellow', key, `${palavra(s.w)}<p class="lead">Dê ${s.cada > 1 ? 'duas dicas de uma palavra' : 'uma dica de uma palavra só'} para ${vc(s.alvo)}. Dica repetida queima! Não fale nada em voz alta.</p>${campos(s.cada, 22, [], s.cada > 1 ? 'Dica' : 'Sua dica')}`, `<button class="btn" form="tf">Guardar</button>${force('Seguir sem esperar')}`);
}
const cartoes = (l, toca) => `<ul class="tudicas">${l.map((o, i) => `<li data-key="d${i}${esc(o.t)}" class="${o.off ? 'queima' : ''}" style="--i:${i}"><button data-a="queiRisca" data-v="${i}" ${toca && !o.igual ? '' : 'disabled'}><b>${esc(o.t)}</b>${o.by.length ? `<small>${o.igual ? 'repetida: ' : ''}${o.by.map(you).join(', ')}</small>` : ''}${o.off ? fogo() : ''}</button></li>`).join('')}</ul>`;
function queiVer() {
  const s = S.st, key = rkey('qV');
  if (s.fora) return outside(key);
  if (s.alvo === s.me) return main('night', key + 'a', `<div class="stage">${fogo('grande')}<h1 class="big">Não olhe!</h1><p class="lead">A mesa está queimando as dicas repetidas.</p></div>`, force('Seguir sem esperar'));
  return main('red', key, `<h1 class="big q">Alguma queimou?</h1><p class="lead">As iguais queimam sozinhas. Se duas são quase iguais, como “voo” e “voar”, toque para queimar as duas. Falem baixo, sem dizer a palavra nem as dicas.</p>${palavra(s.w)}${cartoes(s.l, true)}`, s.conf === s.me ? btn('queiMostra', `Mostrar para ${vc(s.alvo)}`) : `<p class="waiting">${esc(P(s.conf).name)} mostra as dicas quando a mesa terminar</p>`);
}
function queiChute() {
  const s = S.st, key = rkey('qC');
  if (s.fora) return outside(key);
  if (s.alvo !== s.me) return main('sky', key + 'e', `<h1 class="big q">${nomeF(s.alvo)} está pensando…</h1><p class="lead">Ninguém fala nada!</p>${s.w ? palavra(s.w) : ''}${cartoes(s.l)}`, force('Passar sem esperar'));
  return main('yellow', key, `<h1 class="big q">Qual é a palavra?</h1>${s.l.length ? cartoes(s.l) : '<p class="lead">Todas as dicas queimaram! Chute mesmo assim.</p>'}${s.nq && s.l.length ? `<p class="note mid">${s.nq === 1 ? '1 dica queimou' : `${s.nq} dicas queimaram`}.</p>` : ''}<form data-f="tuChute" class="form" id="cf"><label for="ct">Seu chute</label><input id="ct" maxlength="30" autocomplete="off" autocapitalize="sentences" enterkeyhint="done"></form>`, '<button class="btn" form="cf">Chutar</button><button class="link" data-a="tuPassa">Não faço ideia: passar</button>');
}
function tuJulga() { // o chute não bateu letra por letra: alguém da mesa decide
  const s = S.st, q = s.kind === 'queimada', key = rkey('uJ'), quem = q ? s.alvo : s.falso;
  if (s.conf === s.me) return main('yellow', key, `<h1 class="big q">Valeu?</h1><p class="lead">${nomeF(quem)} chutou:</p><blockquote class="fala">${esc(s.chute)}</blockquote>${s.w ? palavra(s.w) : ''}`, `<div class="two2"><button class="btn" data-a="tuJulga" data-v="1">Valeu</button><button class="btn alt" data-a="tuJulga" data-v="">Não valeu</button></div>`);
  return main('yellow', key + 'e', `<h1 class="big q">${quem === s.me ? 'Você chutou' : `${nomeF(quem)} chutou`}</h1><blockquote class="fala">${esc(s.chute)}</blockquote><p class="lead mid">${esc(P(s.conf).name)} está conferindo.</p>`, force('Não valeu, seguir'));
}
function queiFim() {
  const s = S.st, key = rkey('qF');
  return main(s.ok ? 'green' : 'red', key, `<div class="stage tight">${s.ok ? RAYS : ''}<h1 class="big pop">${s.ok ? 'Acertou!' : s.chute ? 'Não foi dessa vez' : 'Passou!'}</h1>${s.chute && !s.ok ? `<p class="lead">${nomeF(s.alvo)} chutou “${esc(s.chute)}”.</p>` : ''}</div>${palavra(s.w)}${cartoes(s.l)}<p class="note mid">${s.ok ? `${nomeF(s.alvo)} ganha 2, e cada dica que sobrou ganha 1.` : 'Ninguém pontua.'} A mesa acertou ${s.acertos[0]} de ${s.acertos[1]}.</p>${prendaCard()}<h2>Placar</h2>${scores()}`, onward(), 'result');
}

/* ---------- Traço Falso ---------- */
const lerT = (d) => { const p = []; for (let i = 0; i < d.length; i += 2) p.push(parseInt(d.slice(i, i + 2), 16)); return p; };
const tracoEl = (p, c, cls = '') => `<path class="${cls}" d="${trace(p)}" stroke="${c}" stroke-width="7"/>`;
const quadroT = (s, extra = '') => `<svg class="folha" viewBox="0 0 256 256" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round">${s.tr.map((t, i) => tracoEl(lerT(t.d), s.cor[t.by] || '#888', i === s.tr.length - 1 && !extra ? 'ultimo' : '')).join('')}${extra}</g></svg>`;
const legenda = (s) => `<ul class="tucor">${inPlay().filter((p) => s.cor[p.id]).map((p) => `<li class="${s.phase === 'tra_vez' && s.vez === p.id ? 'vez' : ''}" style="--c:${s.cor[p.id]}"><i></i>${you(p.id)}</li>`).join('')}</ul>`;
const riscoNow = () => { const k = `${S.st.game}.${S.st.round}.${S.st.at}`; if (S.risco?.k !== k) S.risco = { k, p: null }; return S.risco; };
const traVer = () => S.st.fora ? outside(rkey('tV')) : presente(rkey('tV'), 'Segure o presente', 'Todos veem a mesma coisa, menos um.', 'Já vi');
function traVez() {
  const s = S.st, key = rkey('tR'), eu = s.vez === s.me, n = `Traço ${s.at + 1} de ${s.nt}`;
  if (!eu) return main('sky', key, `${cron()}<h1 class="big q">Vez de ${vc(s.vez)}</h1><p class="note">${n}. Categoria: ${esc(s.cat)}.${s.prox === s.me ? ' <b>Depois é você!</b>' : ''}</p><div class="quadro" data-key="qd">${quadroT(s)}</div>${legenda(s)}`, (s.fora ? '' : peekBtn('Segure para rever o que é')) + force('Pular a vez'));
  const r = riscoNow();
  return main('yellow', key + 'eu' + s.at, `${cron()}<h1 class="big q">Sua vez: um traço só</h1><p class="note">${n}. Categoria: ${esc(s.cat)}. Tirou o dedo, acabou.</p><div class="pad" data-risco data-key="ri">${quadroT(s, r.p ? tracoEl(r.p, s.cor[s.me]) : '<path d=""/>')}</div>`, btn('traManda', 'Pronto', r.p ? '' : 'disabled') + (r.p ? '<button class="link" data-a="traRefaz">Refazer o traço</button>' : peekBtn('Segure para rever o que é')), 'desenha');
}
const voto = (s, key, tom, title, cima, list, espia) => s.my
  ? main(tom, key + 'ok', `<h1 class="big q">Seu voto: ${esc(P(s.my).name)}</h1>${cima}<p class="lead mid">${missing('Falta 1 voto.', 'Faltam # votos.')}</p>${crowd(inPlay())}`, force('Revelar sem esperar'))
  : main(tom, key, `<h1 class="big q">${title}</h1>${cima}${ballot(list)}`, btn('tuVota', S.pick ? `Foi ${esc(P(S.pick).name)}` : 'Escolha alguém', S.pick ? '' : 'disabled') + espia + force('Revelar sem esperar'));
function traVoto() {
  const s = S.st, key = rkey('tU');
  if (s.fora) return outside(key);
  return voto(s, key, 'red', 'Quem não sabia o que era?', `<div class="quadro medio" data-key="qd">${quadroT(s)}</div>${legenda(s)}${s.my ? '' : '<p class="note">Discutam em voz alta e votem. O falso também vota, para disfarçar.</p>'}`, inPlay().filter((p) => p.id !== s.me), peekBtn('Segure para rever o que é'));
}
function traChute() {
  const s = S.st, key = rkey('tC'), q = `<div class="quadro medio" data-key="qd">${quadroT(s)}</div>`;
  if (s.falso === s.me) return main('red', key, `<h1 class="big q">Pegaram você!</h1><p class="lead">Última chance: o que era? Categoria: ${esc(s.cat)}.</p>${q}<form data-f="tuChute" class="form" id="cf"><label for="ct">Seu chute</label><input id="ct" maxlength="30" autocomplete="off" autocapitalize="sentences" enterkeyhint="done"></form>`, '<button class="btn" form="cf">Chutar</button><button class="link" data-a="tuPassa">Não faço ideia</button>');
  return main('green', key + 'e', `<div class="stage tight"><div class="unmask"><i style="--i:0">${orn(P(s.falso))}</i></div><h1 class="big">Pegamos ${vc(s.falso)}!</h1><p class="lead">Se acertar o que era, ainda ganha pontos. Ninguém ajuda!</p></div>${q}`, force('Seguir sem esperar'));
}
const votosL = (s, alvo) => `<h2>Os votos</h2><ul class="votes">${Object.keys(s.votes).filter((i) => i !== alvo).map((i) => `<li data-key="o${i}"><span>${you(i)}</span><b class="${s.votes[i] === alvo ? 'hit' : ''}">${you(s.votes[i])}</b></li>`).join('')}</ul>`;
function traFim() {
  const s = S.st, key = rkey('tF');
  if (S.suspense) return main('sky', key + 's', suspense(inPlay().map((p) => p.id), 'O falso era…'));
  const t = s.falso === s.me ? 'Você!' : P(s.falso).name;
  return main(s.pego && !s.ok ? 'green' : 'red', key, `<div class="stage tight">${RAYS}<div class="unmask"><i style="--i:0">${orn(P(s.falso))}</i></div><h1 class="big pop" style="font-size:${fit(t, 330, 60)}px">${esc(t)}</h1><p class="lead">${!s.pego ? 'Enganou a mesa e ganhou 3 pontos.' : s.ok ? `Foi pego, mas acertou${s.chute ? ` com “${esc(s.chute)}”` : ''}: 1 ponto.` : `Foi pego${s.chute ? `, chutou “${esc(s.chute)}”` : ''} e ficou sem nada.`}</p></div>${palavra(s.w)}<div class="quadro" data-key="qd">${quadroT(s)}</div>${legenda(s)}${prendaCard()}${votosL(s, s.falso)}<h2>Placar</h2>${scores()}`, onward(), 'result');
}
let risca = null; // um traço por vez: começou outro, troca o que ainda não foi entregue
document.addEventListener('pointerdown', (e) => {
  const el = e.target.closest?.('main:not(.bye) [data-risco]'); if (!el || !e.isPrimary || e.button || risca) return;
  e.preventDefault(); el.setPointerCapture(e.pointerId); const r = el.firstElementChild.getBoundingClientRect(), o = riscoNow(); o.p = penAt(e, r); risca = { id: e.pointerId, el, r, o }; render();
});
document.addEventListener('pointermove', (e) => {
  if (!risca || e.pointerId !== risca.id) return;
  const p = risca.o.p; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const [x, y] = penAt(q, risca.r); if (Math.hypot(x - p.at(-2), y - p.at(-1)) >= 4 && p.length < 500) p.push(x, y); }
  risca.el.querySelector('g')?.lastElementChild?.setAttribute('d', trace(p));
});
const hexT = (p) => p.map(hex2).join('');
for (const ev of ['pointerup', 'pointercancel']) document.addEventListener(ev, (e) => { if (!risca || e.pointerId !== risca.id) return; const p = risca.o.p; risca = null; if (S.st?.phase === 'tra_vez' && S.st.vez === S.st.me) { tell({ t: 'tra_rasc', at: S.st.at, d: hexT(p) }); render(); } });

/* ---------- Foi Alguém da Mesa ---------- */
const cena = (s) => `<div class="tucrime" data-key="cr"><small>O crime</small><b>Alguém da mesa ${esc(s.crime)}.</b></div>`;
function criFicha() {
  const s = S.st, key = rkey('cF');
  if (s.fora) return outside(key);
  if (s.said) return main('yellow', key + 'ok', `<h1 class="big q">Ficha entregue</h1>${cena(s)}<p class="lead">Uma pessoa vai ser sorteada como culpada, e as respostas dela viram pistas. ${missing()}</p>${crowd(inPlay())}`, force('Seguir sem esperar'));
  if (S.fi?.k !== key) S.fi = { k: key, v: [] };
  const n = S.fi.v.length, q = s.qs[n];
  if (!q) return main('yellow', key + 'f', `<h1 class="big q">Está certo?</h1>${minhas(s.qs.map((o, i) => o.ops[S.fi.v[i]]))}`, `${btn('criManda', 'Entregar a ficha')}<button class="link" data-a="criVolta">Voltar uma pergunta</button>`);
  return main('yellow', key + n, `${n ? '' : cena(s)}<p class="note">Sua ficha, ${n + 1} de ${s.qs.length}. Responda a verdade e em segredo.</p><h1 class="big q">${esc(q.t)}</h1><div class="opcoes">${q.ops.map((o, i) => `<button data-a="criResp" data-v="${i}">${esc(o)}</button>`).join('')}</div>`, n ? '<button class="link" data-a="criVolta">Voltar uma pergunta</button>' : '');
}
const pistas = (s) => `<ol class="tupistas">${s.pistas.map((p, i) => `<li data-key="p${i}" style="--i:0"><small>Pista ${i + 1}</small><b>Quem fez isso ${esc(p.t)}.</b><p>${p.n === 1 ? 'Só 1 pessoa respondeu isso' : `${p.n} de ${s.ns} pessoas responderam isso`}.${p.minha ? ` Você respondeu: “${esc(p.minha)}”.` : ''}</p></li>`).join('')}</ol>`;
function criPista() {
  const s = S.st, key = rkey('cP'), eu = P(s.me).done;
  if (s.fora) return outside(key);
  return main('night', key, `${cron()}${cena(s)}${pistas(s)}<p class="note mid" data-key="nt${s.n}">${eu ? missing() : 'Falem em voz alta: quem aqui é assim? Vale mentir.'}</p>`, (eu ? '' : btn('criMais', s.n < s.np ? 'Pronto para a próxima pista' : 'Pronto para votar')) + peekBtn('Segure para ver se foi você') + force(s.n < s.np ? 'Próxima pista' : 'Ir para o voto'));
}
function criVoto() {
  const s = S.st, key = rkey('cV');
  if (s.fora) return outside(key);
  return voto(s, key, 'red', 'Quem foi?', s.my ? cena(s) : `${pistas(s)}`, S.st.players.filter((p) => s.susp.includes(p.id) && p.id !== s.me), peekBtn('Segure para ver se foi você'));
}
function criFim() {
  const s = S.st, key = rkey('cX');
  if (S.suspense) return main('night', key + 's', suspense(s.susp, 'Quem fez isso foi…'));
  const t = s.culpado === s.me ? 'Você!' : P(s.culpado).name, ac = Object.keys(s.votes).filter((i) => i !== s.culpado && s.votes[i] === s.culpado);
  return main(s.pego ? 'green' : 'red', key, `<div class="stage tight">${RAYS}<div class="unmask"><i style="--i:0">${orn(P(s.culpado))}</i></div><h1 class="big pop" style="font-size:${fit(t, 330, 60)}px">${esc(t)}</h1><p class="lead">${s.pego ? 'A mesa descobriu!' : 'Escapou e ganhou 3 pontos.'} ${ac.length ? `${primeira(lista(ac.map(vc)))} ${ac.length > 1 ? 'acertaram' : 'acertou'}: +2.` : 'Ninguém acertou.'}</p></div>${cena(s)}${prendaCard()}
    <h2>As fichas abertas</h2><div class="tufichas">${s.fichas.map((q) => `<section><h3>${esc(q.t)}</h3>${q.ops.map((o) => `<p class="${o.by.includes(s.culpado) ? 'ok' : ''}"><b>${esc(o.t)}</b><small>${o.by.map(you).join(', ')}</small></p>`).join('')}</section>`).join('')}</div>${votosL(s, s.culpado)}<h2>Placar</h2>${scores()}`, onward(), 'result');
}

/* ---------- Festa Surpresa ---------- */
const placaS = (c) => `<div class="tuplaca com-${c}" data-key="pl${c}"><small>Você está</small><b>${primeira(noComodo(c))}</b></div>`;
const surVai = () => S.st.fora ? outside(rkey('sV')) : presente(rkey('sV'), `Vá ${aoComodo(S.st.sala)}`, 'Chegando lá, segure o presente para ver o seu papel.', `Já vi e estou ${noComodo(S.st.sala)}`);
function surConversa() {
  const s = S.st, key = rkey('sC') + s.volta, lid = s.lider === s.me, [n, t] = SUR[s.papel] || [];
  if (s.fora) return outside(key);
  if (S.mostra) return main({ s: 'sky', f: 'red', n: 'yellow' }[t], key + 'm', `<div class="stage">${rotulo(S.mostra === 'time' ? timeSur(t) : n, S.mostra === 'time' ? 'Mostrei só o meu time.' : 'Este é o meu papel de verdade.', '#fff')}</div>`, btn('surMostra', 'Esconder', 'data-v=""'));
  const conta = (i) => Object.values(s.quer).filter((v) => v === i).length;
  return main('green', key, `${cron()}${placaS(s.sala)}<p class="note">Volta ${s.volta + 1} de ${s.voltas}. ${s.virou ? `<b>${lid ? 'O cômodo escolheu você!' : `${esc(P(s.lider).name)} tomou a liderança!`}</b> ` : ''}${lid ? `<b>Você lidera.</b> Escolha ${s.troca === 1 ? 'quem vai' : `${s.troca} pessoas para ir`} para o outro cômodo.` : `${esc(P(s.lider).name)} lidera e escolhe quem sai. Não gostou? Toque em quem deveria liderar.`}</p>
    <ul class="tusala">${s.gente.map((i) => { const l = i === s.lider, on = lid ? s.ref.includes(i) : s.quer[s.me] === i; return `<li data-key="g${i}"><button data-a="${lid ? 'surRefem' : 'surLider'}" data-id="${i}" aria-pressed="${on}" ${lid ? l ? 'disabled' : '' : l ? 'disabled' : ''}>${orn(P(i))}<b>${you(i)}</b><small>${l ? 'lidera' : s.ref.includes(i) ? 'vai sair' : conta(i) ? `${conta(i)} ${conta(i) > 1 ? 'querem' : 'quer'} na liderança` : ''}</small></button></li>`; }).join('')}</ul>
    ${s.papel === 'penetra' ? `<h2>Sua aposta: quem vence?</h2><div class="modes chips">${[['s', 'Surpresa'], ['f', 'Fofoca']].map(([v, l]) => `<button data-a="surAposta" data-v="${v}" aria-pressed="${s.aposta === v}">${l}</button>`).join('')}</div>` : ''}
    <h2>Mostrar para alguém</h2><div class="modes chips"><button data-a="surMostra" data-v="time">Só o meu time</button><button data-a="surMostra" data-v="papel">Meu papel inteiro</button></div>`, (P(s.me).done ? `<p class="wait">${missing()} A conversa acaba quando todos estiverem prontos.</p>` : btn('tuPronto', lid && s.ref.length < s.troca ? 'Já conversamos (sorteia quem sai)' : 'Já conversamos')) + peekBtn('Segure para rever seu papel') + force('Acabar a conversa'));
}
function surTroca() {
  const s = S.st, key = rkey('sT') + s.volta, eu = s.vao.includes(s.me), feito = P(s.me).done;
  if (s.fora) return outside(key);
  if (eu && !feito) return main('red', key, `<div class="stage"><h1 class="big">Você vai ${aoComodo(s.sala)}!</h1><p class="lead">Levante e vá agora. Não conte nada no caminho.</p></div>`, btn('tuPronto', `Cheguei ${noComodo(s.sala)}`) + force('Seguir sem esperar'));
  return main('yellow', key + 'e', `<h1 class="big q">Troca de cômodo!</h1><p class="lead">${lista(s.vao.map(vc)).replace(/^v/, 'V')} estão trocando de lado. ${s.volta < s.voltas ? 'A conversa volta quando chegarem.' : 'Quando chegarem, a festa acaba.'}</p>${crowd(inPlay().filter((p) => s.vao.includes(p.id)))}`, force('Seguir sem esperar'));
}
function surFim() {
  const s = S.st, key = rkey('sF'), quem = (k) => Object.keys(s.papeis).find((i) => s.papeis[i] === k);
  if (S.suspense) return main('night', key + 's', `<div class="stage"><h1 class="big">Três, dois, um… parabéns!</h1><p class="lead">Todo mundo volta para o mesmo cômodo.</p></div>`);
  const col = (c) => `<div class="tuplaca com-${c}"><b>${comodo(c)}</b>${Object.keys(s.salas).filter((i) => s.salas[i] === c).map((i) => `<p class="${['aniv', 'lingua'].includes(s.papeis[i]) ? 'chave' : ''}">${orn(P(i))}<span>${you(i)}<small>${SUR[s.papeis[i]][0]}</small></span></p>`).join('')}</div>`;
  return main(s.juntos ? 'red' : 'green', key, `<div class="stage tight"><h1 class="big pop">${s.juntos ? 'Estragaram a surpresa!' : 'Surpresa!'}</h1><p class="lead">${nomeF(quem('lingua'))} (Linguarudo) e ${vc(quem('aniv'))} (Aniversariante) terminaram ${s.juntos ? `os dois ${noComodo(s.salas[quem('aniv')])}` : 'separados'}. Vence o ${timeSur(s.vence)}.</p></div><div class="tucasa">${col('s')}${col('c')}</div>${quem('penetra') ? `<p class="note mid">${nomeF(quem('penetra'))} era Penetra e ${s.apostou ? `apostou ${s.apostou === s.vence ? 'certo: +3' : 'errado'}` : 'não apostou'}.</p>` : ''}${prendaCard()}<h2>Placar</h2>${scores()}`, onward(), 'result');
}

function tuOptions(R) {
  const k = S.st.kind, n = S.st.players.length;
  const car = k === 'dupla' && S.st.cfg.dupModo === 'cartela';
  const modo = k === 'dupla' ? `<h2>Como vai ser?</h2><div class="modes chips" role="group">${[['lista', 'Lista'], ['cartela', 'Cartela']].map(([v, t]) => `<button data-key="dm${v}" data-a="opta" data-k="dupModo" data-v="${v}" aria-pressed="${(S.st.cfg.dupModo || 'lista') === v}" ${isHost() ? '' : 'disabled'}>${t}</button>`).join('')}</div>` : '';
  const nota = { maria: 'Fica melhor com 5 pessoas ou mais.', dupla: car ? 'São 3 temas e uma cartela de 9 casas para cada pessoa. Linha ou coluna sem risco vale mais. Fica melhor com 5 pessoas ou mais.' : 'Fica melhor com 5 pessoas ou mais.', queimada: `Com ${n} rodadas, todo mundo adivinha uma vez.`, traco: 'Fica melhor com 5 a 10 pessoas. Cada uma desenha com a sua cor.', crime: 'Funciona melhor com quem já se conhece. As fichas aparecem no final.', surpresa: 'Precisa de dois cômodos e de gente disposta a levantar. Uma partida leva uns 10 minutos.' }[k];
  return `${modo}${k === 'surpresa' || car ? '' : `<ul class="cfg">${R}</ul>`}<p class="note">${nota}</p>`;
}
Object.assign(NEW_SCREENS, {
  mar_escreve: tuEscreve, dup_escreve: tuEscreve, mar_mesa: tuMesa, dup_mesa: tuMesa, mar_fim: marFim, dup_fim: dupFim, quei_dica: queiDica, quei_ver: queiVer, quei_chute: queiChute, quei_julga: tuJulga, quei_fim: queiFim,
  tra_ver: traVer, tra_vez: traVez, tra_voto: traVoto, tra_chute: traChute, tra_julga: tuJulga, tra_fim: traFim, cri_ficha: criFicha, cri_pista: criPista, cri_voto: criVoto, cri_fim: criFim, sur_vai: surVai, sur_conversa: surConversa, sur_troca: surTroca, sur_fim: surFim,
});
Object.assign(NEW_ACTS, {
  tuJunta(d) { buzz(12); if (!S.jun) S.jun = d.v; else { if (S.jun !== d.v) tell({ t: 'tu_junta', a: S.jun, b: d.v }); S.jun = null; } },
  tuSepara() { buzz(12); S.jun = null; tell({ t: 'tu_separa' }); },
  tuConta() { buzz(20); S.jun = null; tell({ t: 'tu_conta' }); },
  tuPronto() { buzz(16); tell({ t: 'tu_pronto' }); },
  criMais() { buzz(12); tell({ t: 'tu_pronto', at: S.st.n }); },
  tuVota() { buzz([20, 40, 20]); if (S.pick) tell({ t: 'tu_vota', id: S.pick }); },
  tuPassa() { buzz(16); tell({ t: 'tu_chuta', passa: true }); },
  tuJulga(d) { buzz(20); tell({ t: 'tu_julga', ok: !!d.v }); },
  ctCasa(d) {
    const c = ctNow(), i = Number(d.v), era = c.on; buzz(10);
    if (!c.t[i]?.trim() && escritas(c).length > 2) { if (!c.t[era]?.trim()) return toast('As 3 já estão escritas. Toque em uma para mudar.'); c.t[i] = c.t[era]; delete c.t[era]; } // as três prontas: a que está aberta muda de casa
    ctAbre(i);
  },
  ctManda() {
    const c = ctNow(), l = escritas(c);
    if (l.length < 3) { if (c.t[c.on]?.trim()) ctAbre(NOVE.find((i) => !S.st.cart[i] && !c.t[i]?.trim())); return need('main:not(.bye) #ci', l.length === 2 ? 'Falta escrever 1.' : `Falta escrever ${3 - l.length}.`); }
    buzz(20); $('main:not(.bye) #ci')?.blur(); tell({ t: 'tu_diz', l: l.map((i) => c.t[i].trim()), c: l });
  },
  queiRisca(d) { buzz([20, 30, 20]); tell({ t: 'quei_risca', i: Number(d.v) }); },
  queiMostra() { buzz(20); tell({ t: 'quei_mostra' }); },
  traManda() { const o = riscoNow(); if (!o.p) return; buzz(20); tell({ t: 'tra_risca', at: S.st.at, d: hexT(o.p) }); },
  traRefaz() { buzz(12); riscoNow().p = null; tell({ t: 'tra_rasc', at: S.st.at, d: '' }); },
  criResp(d) { buzz(12); S.fi.v.push(Number(d.v)); },
  criVolta() { buzz(10); S.fi.v.pop(); },
  criManda() { buzz(20); tell({ t: 'cri_resp', v: S.fi.v }); },
  surRefem(d) { buzz(16); tell({ t: 'sur_refem', id: d.id }); },
  surLider(d) { buzz(16); tell({ t: 'sur_lider', id: d.id }); },
  surAposta(d) { buzz(16); tell({ t: 'sur_aposta', v: d.v }); },
  surMostra(d) { buzz(20); S.mostra = d.v || null; },
});
// abre uma casa para escrever; o campo é sempre o mesmo, para o teclado não fechar e abrir
function ctAbre(i) {
  const c = ctNow(); c.on = i; store.set('cartela', c); render();
  const el = $('main:not(.bye) #ci'); if (!el) return;
  el.value = c.t[i] || ''; el.focus({ preventScroll: el.getBoundingClientRect().bottom < innerHeight }); el.setSelectionRange(el.value.length, el.value.length);
}
document.addEventListener('input', (e) => { if (e.target.id !== 'ci') return; const c = ctNow(); if (e.target.value) c.t[c.on] = e.target.value; else delete c.t[c.on]; store.set('cartela', c); render(); });
document.addEventListener('mousedown', (e) => { if (document.activeElement?.id === 'ci' && e.target.closest('[data-a=ctCasa]')) e.preventDefault(); });
NEW_FORMS.ctProx = (f) => { // Enter: guarda na casa e abre a próxima vazia, ou fecha o teclado quando as três estão prontas
  const c = ctNow(), el = $('#ci', f);
  if (!c.t[c.on]?.trim()) return need(el, 'Escreva alguma coisa.');
  if (escritas(c).length > 2) return el.blur();
  const livre = (i) => !S.st.cart[i] && !c.t[i]?.trim(); ctAbre(NOVE.find((i) => i > c.on && livre(i)) ?? NOVE.find(livre));
};
NEW_FORMS.tuDiz = (f) => {
  const els = [...f.querySelectorAll('input')], vazio = els.find((e) => !e.value.trim());
  if (vazio) { if (document.activeElement !== vazio && document.activeElement?.value) return vazio.focus(); return need(vazio, 'Falta escrever aqui.'); }
  els.at(-1).blur(); tell({ t: 'tu_diz', l: els.map((e) => e.value.trim()) });
};
NEW_FORMS.tuChute = (f) => { const el = $('#ct', f), text = el.value.trim(); if (!text) return need(el, 'Escreva o seu chute.'); el.blur(); tell({ t: 'tu_chuta', text }); };

const icoT = (g) => `<svg viewBox="0 0 64 64" aria-hidden="true">${g}</svg>`;
Object.assign(NEW_GAMES, {
  maria: { name: 'Maria Vai com as Outras', line: 'Responda igual à maioria. Quem ficar só leva a ovelha negra.', art: icoT(`<g transform="translate(1 6) scale(.5)">${oveG}</g>`),
    how: ['Aparece uma pergunta, como “O melhor doce de festa”. Cada um escreve, em segredo, o que acha que a maioria vai escrever. As respostas óbvias demais não valem.', 'Quem comanda a sala junta as respostas que querem dizer a mesma coisa.', 'Quem estiver no maior grupo pontua. Se só uma pessoa ficou sozinha, ela leva a ovelha negra e passa a ganhar 1 ponto a menos, até outra pessoa ficar sozinha.'], pts: 'O maior grupo ganha 2 pontos. Se houver empate, cada grupo empatado ganha 1. Com a ovelha negra, 1 a menos. Se todo mundo responder igual, cada um ganha só 1 e a próxima rodada vale o dobro.' },
  dupla: { name: 'Só Nós Dois', line: 'Pense igual a uma pessoa. Só uma!', art: icoT(`<g stroke="${CI}" stroke-width="3"><circle cx="22" cy="32" r="18" fill="#ffc83d"/><circle cx="42" cy="32" r="18" fill="#8fd3f5" fill-opacity=".85"/></g><path d="M32 40q-9-7-6-12 4-4 6 1 2-5 6-1 3 5-6 12z" fill="#d3202a" ${cs(2.5)}/>`),
    how: ['Aparece um tema, como “Coisas que tem na gaveta da cozinha”. Cada um escreve 3 coisas em segredo.', 'Quem comanda a sala junta as que querem dizer a mesma coisa.', 'Vale muito quando exatamente duas pessoas escreveram o mesmo. Nem óbvio demais, nem estranho demais.', 'Nos ajustes dá para jogar com cartela: são 3 temas, e cada um escolhe em quais das 9 casas escreve. Quem pensou sozinho risca a casa.'], pts: 'Igual a uma pessoa só: 3 pontos para cada. Igual a duas ou mais: 1 ponto. Ninguém mais disse: nada. Na cartela, igual a uma só vale 2, igual a mais gente vale 1, e cada linha ou coluna cheia e sem risco vale mais 2.' },
  queimada: { name: 'Dica Queimada', line: 'Dê uma dica de uma palavra. Se alguém repetir, ela queima.', art: icoT(`<g transform="translate(6 4) scale(.88)">${fogoG}</g>`),
    how: ['Uma pessoa adivinha. O resto da mesa vê a palavra secreta.', 'Cada um escreve uma dica de uma palavra só. Dicas iguais queimam e somem!', 'A mesa pode queimar também as quase iguais, como “voo” e “voar”.', 'Quem adivinha só vê as dicas que sobraram. Dá para chutar ou passar.'], pts: 'Acertou: 2 pontos para quem adivinhou e 1 para cada pessoa com dica que sobrou. Com 3 jogadores, cada um dá 2 dicas.' },
  traco: { name: 'Traço Falso', line: 'Um desenho só, um traço de cada. E alguém não sabe o que é.', art: icoT(`<rect x="5" y="7" width="54" height="50" rx="7" fill="#fff" ${cs(3)}/><g fill="none" stroke-width="5" stroke-linecap="round"><path d="M14 44q8-24 18-8" stroke="#2d62c4"/><path d="M32 36q8-22 17-3" stroke="#1f8a4c"/><path d="M16 20q14-8 28 0" stroke="#d3222a" stroke-dasharray="2 8"/></g>`),
    how: ['Todos recebem a mesma coisa para desenhar, menos uma pessoa: o falso só sabe a categoria.', 'Um por vez, cada um faz um traço só no mesmo desenho, com a sua cor. Tirou o dedo da tela, acabou.', 'Desenhe o bastante para mostrar que sabe, mas não tanto que o falso descubra.', 'Depois a mesa conversa e vota. Se o falso for pego, ainda pode tentar adivinhar o que era.'], pts: 'Falso escapou: 3 pontos para ele. Foi pego, mas acertou: 1. Votar certo vale 1, e todos os outros ganham mais 1 se ele for pego e errar.' },
  crime: { name: 'Foi Alguém da Mesa', line: 'As manias de vocês viram pistas de um crime ridículo.', art: icoT(`<circle cx="27" cy="27" r="19" fill="#fff" ${cs(4)}/><path d="M41 41l16 16" ${cs(10)}/><g fill="none" stroke="#d3222a" stroke-width="3" stroke-linecap="round"><path d="M17 33q-2-16 10-16t10 14"/><path d="M22 36q-1-13 5-13t5 14"/><path d="M27 29v9"/></g>`),
    how: ['Cada um preenche em segredo uma ficha com 5 perguntas sobre as próprias manias. Responda a verdade!', 'O jogo sorteia uma pessoa culpada de um crime ridículo. Só ela sabe.', 'As respostas dela viram pistas, uma por vez, da mais comum para a mais rara. A mesa discute quem é assim.', 'No fim, todos votam e as fichas se abrem.'], pts: 'Voto certo vale 2. Se a pessoa culpada não for a mais votada, ganha 3.' },
  surpresa: { name: 'Festa Surpresa', line: 'Dois cômodos, dois times e um segredo para levantar todo mundo.', art: icoT(`<path d="M8 34h48v24H8z" fill="#ff9dba" ${cs(3)}/><path d="M8 40q6 8 12 0t12 0 12 0 12 0" fill="none" stroke="#fff" stroke-width="4"/><path d="M8 34h48" ${cs(3)}/><g ${cs(3)}><path d="M20 34V20M32 34V18M44 34V20" stroke-width="6"/></g><g fill="#ffc83d" ${cs(2)}><path d="M20 18q-5-5 0-11 5 6 0 11zM32 16q-5-5 0-11 5 6 0 11zM44 18q-5-5 0-11 5 6 0 11z"/></g>`),
    how: ['A mesa se divide em dois cômodos de verdade, como sala e cozinha. Cada um recebe um papel secreto.', 'O Time Surpresa tem o Aniversariante. O Time Fofoca tem o Linguarudo, que quer encontrá-lo.', 'São 3 voltas de conversa: 3, 2 e 1 minuto. Dá para mentir ou mostrar a tela para alguém. No fim de cada volta, quem lidera o cômodo manda gente para o outro.', 'Se o Linguarudo terminar no mesmo cômodo do Aniversariante, o Time Fofoca vence. Senão, vence o Time Surpresa. Com número ímpar, um Penetra sem time aposta em quem vence.'], pts: 'Cada pessoa do time vencedor ganha 2, e o Aniversariante ou o Linguarudo ganha 3. O Penetra ganha 3 se apostar certo.' },
});
Object.assign(NEW_PAYS, { maria: 'quem ficou só, ou alguém que não pontuou.', dupla: 'quem fez menos pontos na rodada.', queimada: 'quem ia adivinhar e não adivinhou.', traco: 'o falso, se for pego e errar. Senão, alguém que votou errado.', crime: 'a pessoa culpada, se for pega. Senão, alguém que votou errado.', surpresa: 'alguém do time que perdeu.' });

const tOve = (x, y, w) => `<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 0 124 118">${oveG}</svg>`, tFogo = (x, y, w) => `<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 0 60 62">${fogoG}</svg>`;
const tRis = (d, c, at) => tPop(at, `<path d="${d}" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`);
const tCart = (t, at) => NOVE.map((i) => { const x = 10 + (i % 3) * 102, y = 72 + Math.floor(i / 3) * 74, cx = x + 48; return tBox(x, y, 96, 66, t[i] ? '#ffc83d' : '#fff', 14) + (t[i] ? tPop(at + Object.keys(t).indexOf(String(i)) * 400, tText(t[i], cx, y + 42, 22)) : ''); }).join('');
const tPar = (c, l) => l.map(([i, t, cor], k) => tDoll(c[i], 14, k * 100, 84) + tPop(500 + k * 500, tCard(184, 28 + k * 100, 150, t, cor || '#fff'))).join('');
Object.assign(NEW_TUT, {
  maria: (c) => [
    ['sky', 'Escreva o que a maioria vai escrever.', `${tBox(4, 8, 312, 104, '#fff', 18)}${tText('O melhor doce de festa', 160, 48, 26)}${tText('Não vale brigadeiro!', 160, 90, 26, '#d3222a')}${c.map((p, i) => tPop(700 + i * 300, tCard(TX[i], 140, 44, '?'))).join('')}${tRow(c)}`],
    ['green', 'O maior grupo ganha 2 pontos.', `${tPar(c, [[0, 'Cajuzinho', '#ffc83d'], [1, 'Cajuzinho', '#ffc83d'], [2, 'Beijinho']])}${tPop(1900, tPts(292, 50, '+2'))}${tPop(2100, tPts(292, 150, '+2'))}`],
    ['red', 'Ficou só? A ovelha negra tira 1 ponto.', `${tG('thop', 400, tDoll(c[2], 20, 110, 130))}${tPop(900, tOve(158, 100, 150))}${tPop(300, tSay(130, 20, 200, 'Beijinho…', 86))}`],
  ],
  dupla: (c, cfg) => cfg.dupModo === 'cartela' ? [
    ['pink', 'Escreva 3 coisas, cada uma em uma casa.', `${tBox(4, 4, 312, 56, '#ffc83d', 18)}${tText('Coisas da cozinha', 160, 42, 28)}${tCart({ 0: 'Peneira', 4: 'Abridor', 5: 'Garfo' }, 500)}`],
    ['green', 'Igual a uma pessoa só: estrela, 2 pontos.', `${tDoll(c[0], 20, 100, 110)}${tDoll(c[1], 190, 100, 110)}${tPop(500, tCard(78, 40, 146, 'Peneira', '#ffc83d'))}${tPop(900, tCard(242, 40, 146, 'Peneira', '#ffc83d'))}${tPop(1500, tPts(160, 160, '+2'))}${tPop(2100, tText('Mais gente? 1 ponto.', 160, 268, 28))}`],
    ['sky', 'Sozinho risca. Linha sem risco: mais 2.', `${tCart({ 0: 'Peneira', 1: 'Colher', 2: 'Pia', 4: 'Abridor' }, 200)}${tPop(1900, '<path d="M116 208L204 152" stroke="#d3222a" stroke-width="9" stroke-linecap="round"/>')}${tPop(2400, tPts(270, 50, '+2'))}`],
  ] : [
    ['pink', 'Escreva 3 coisas sobre o tema.', `${tBox(4, 4, 312, 60, '#ffc83d', 18)}${tText('Coisas da cozinha', 160, 44, 28)}${['Peneira', 'Abridor', 'Garfo'].map((t, i) => tPop(600 + i * 400, tCard(210, 84 + i * 62, 180, t))).join('')}${tDoll(c[0], 8, 120, 96)}`],
    ['green', 'Só mais uma pessoa pensou igual? 3 pontos!', `${tDoll(c[0], 20, 100, 110)}${tDoll(c[1], 190, 100, 110)}${tPop(500, tCard(78, 40, 146, 'Peneira', '#ffc83d'))}${tPop(900, tCard(242, 40, 146, 'Peneira', '#ffc83d'))}${tPop(1500, tPts(160, 160, '+3'))}`],
    ['red', 'Muita gente pensou igual? Só 1 ponto.', `${c.map((p, i) => tPop(400 + i * 250, tCard(TX[i], 120, 74, 'Garfo').replace('font-size="28"', 'font-size="22"'))).join('')}${tRow(c)}${tPop(1700, tPts(160, 60, '+1'))}`],
  ],
  queimada: (c) => [
    ['yellow', 'Uma pessoa adivinha. O resto vê a palavra.', `${tPop(300, tBox(50, 6, 220, 70, '#fff', 16) + tText('Praia', 160, 54, 40))}${tDoll(c[0], 112, 92, 96)}${tText('?', 226, 150, 54)}${c.slice(1).map((p, i) => tDoll(p, 32 + i * 96, 212, 70)).join('')}`],
    ['sky', 'Cada um dá uma dica de uma palavra.', tPar(c.slice(1), [[0, 'Areia'], [1, 'Mar'], [2, 'Areia']])],
    ['red', 'Dicas iguais queimam e somem!', `${tCard(90, 60, 150, 'Areia')}${tCard(230, 60, 150, 'Areia')}${tPop(700, tFogo(50, 30, 90))}${tPop(900, tFogo(186, 30, 90))}${tPop(1500, tCard(160, 190, 150, 'Mar', '#a9dd7c'))}`],
    ['green', 'Ela vê só as que sobraram e chuta.', `${tCard(160, 4, 150, 'Mar', '#a9dd7c')}${tG('thop', 500, tDoll(c[0], 100, 130, 120))}${tPop(900, tSay(160, 70, 170, 'Praia!'))}${tPop(1500, tPts(270, 190, '+2'))}`],
  ],
  traco: (c) => [
    ['green', 'Todos sabem o que desenhar, menos um.', `${c.map((p, i) => tDoll(p, TQ[i][0] - 38, TQ[i][1] + 62, 76) + tPop(400 + i * 300, tCard(TQ[i][0], TQ[i][1] + 10, 124, i === 2 ? 'Bicho' : 'Gato', i === 2 ? '#ff9dba' : '#fff'))).join('')}`],
    ['yellow', 'Cada um faz um traço, com a sua cor.', `${tBox(40, 4, 240, 210, '#fff', 16)}${tRis('M100 110q0-50 60-50t60 50q0 56-60 56t-60-56z', '#2d62c4', 400)}${tRis('M106 84L104 34l34 28', '#1f8a4c', 1100)}${tRis('M184 62l34-28-4 52', '#d3222a', 1800)}${tRow(c)}`],
    ['red', 'Quem não sabia? Votem!', `${tDoll(c[2], 90, 0, 140)}${tPop(600, tText('?', 260, 90, 70))}${[0, 1, 3].map((k, i) => tDoll(c[k], 32 + i * 96, 220, 70) + tFly(900 + i * 250, 40 - i * 40, 60, tVote(66 + i * 96, 180))).join('')}`],
    ['sky', 'Pego, o falso ainda pode adivinhar.', `${tG('thop', 400, tDoll(c[2], 90, 130, 140))}${tPop(800, tSay(160, 40, 200, 'Era um gato!'))}${tPop(1500, tPts(270, 200, '+2'))}`],
  ],
  crime: (c) => [
    ['yellow', 'Responda a verdade sobre as suas manias.', `${tBox(4, 6, 312, 60, '#fff', 16)}${tText('Você chega atrasado?', 160, 46, 27)}${tG('tpress', 900, tBox(24, 84, 272, 50, '#ffc83d', 16) + tText('Sempre', 160, 118, 28))}${tBox(24, 144, 272, 50, '#ff9dba', 16)}${tText('Nunca na vida', 160, 178, 28)}${tRow(c)}`],
    ['red', 'O jogo sorteia quem fez um crime ridículo.', `${tBox(4, 6, 312, 92, '#fff', 16)}${tText('Alguém comeu', 160, 44, 28)}${tText('o último pastel!', 160, 80, 28)}${tG('thop', 700, tDoll(c[1], 95, 120, 130))}${tPop(1100, tText('!', 246, 200, 64))}`],
    ['night', 'As respostas da pessoa viram pistas.', `${tPop(400, tBox(10, 20, 300, 60, '#fff', 16) + tText('Vive atrasada', 160, 60, 28))}${tPop(1200, tBox(10, 96, 300, 60, '#fff', 16) + tText('Ronca no sofá', 160, 136, 28))}${tRow(c)}`],
    ['green', 'Quem é assim? Acertar vale 2.', `${tDoll(c[1], 90, 0, 130)}${[0, 2, 3].map((k, i) => tDoll(c[k], 32 + i * 96, 220, 70) + tFly(700 + i * 250, 40 - i * 40, 50, tVote(66 + i * 96, 180))).join('')}${tPop(1700, tPts(266, 70, '+2'))}`],
  ],
  surpresa: (c) => [
    ['green', 'A mesa se divide em dois cômodos.', `${tBox(2, 10, 152, 280, '#ffc83d', 18)}${tBox(166, 10, 152, 280, '#8fd3f5', 18)}${tText('Sala', 78, 50, 32)}${tText('Cozinha', 242, 50, 32)}${[0, 1].map((k) => tG('thop', 500 + k * 200, tDoll(c[k], 34, 70 + k * 106, 86))).join('')}${[2, 3].map((k) => tG('thop', 700 + k * 200, tDoll(c[k], 198, 70 + (k - 2) * 106, 86))).join('')}`],
    ['red', 'O Linguarudo quer achar o Aniversariante.', `${tDoll(c[0], 24, 90, 110)}${tDoll(c[2], 190, 90, 110)}${tPop(500, tCard(80, 30, 156, 'Linguarudo', '#ff9dba').replace('font-size="28"', 'font-size="25"'))}${tPop(900, tCard(242, 230, 156, 'Aniversário', '#ffc83d').replace('font-size="28"', 'font-size="25"'))}${tPop(1500, tArrow(162, 150, 90))}`],
    ['yellow', 'Quem lidera manda alguém para o outro lado.', `${tBox(2, 10, 152, 280, '#ffc83d', 18)}${tBox(166, 10, 152, 280, '#8fd3f5', 18)}${tDoll(c[0], 34, 176, 86)}${tDoll(c[2], 198, 176, 86)}${tFly(900, 160, 0, tDoll(c[1], 34, 50, 86))}`],
    ['sky', 'Terminaram separados? A surpresa deu certo!', `${tG('thop', 400, tDoll(c[2], 90, 100, 140))}${tPop(700, tSay(160, 20, 200, 'Surpresa!'))}${tPop(1300, tPts(270, 170, '+3'))}`],
  ],
});
