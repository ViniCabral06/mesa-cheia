'use strict';
/* Código Secreto: quatro palavras, três números e um time inteiro de ouvido na porta. Regras em jogos/codigo.js. */
const COD_MAX = 20; // letras por pista, igual ao servidor
const COD_TECLA = ['', '#ffc83d', '#ff9dba', '#8fd0f0', '#a4d649'];
const codKey = (k) => `${k}${S.st.code}${S.st.game}.${S.st.notice?.id || ''}.${S.st.n}`;
const codRival = () => outroT(meuT());
const codTom = () => S.st.fora ? 'night' : toneT(meuT()); // o fundo é a cor do time da pessoa
const codTecla = (n, cls = '') => `<i class="codtecla ${cls}" style="--k:${COD_TECLA[n] || '#fff'}">${n || '?'}</i>`;
const codCodigo = (l, cls = '') => `<span class="codcodigo ${cls}" aria-label="${l.join(', ')}">${l.map((n) => codTecla(n)).join('')}</span>`;
const codLimpa = (t) => t.trim();

/* ---------- peças ---------- */
function codPlacar() {
  const s = S.st, casas = (n, cls) => `<u class="${cls}">${Array.from({ length: Math.max(2, n) }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</u>`;
  return `<div class="codplacar" data-key="placar">${['a', 'b'].map((t) => `<div style="${corT(t)}"><b>${nomeT(t)}</b><p aria-label="${s.inter[t]} de 2 interceptações, ${s.falha[t]} de 2 falhas"><span>pegou${casas(s.inter[t], 'pegou')}</span><span>falhou${casas(s.falha[t], 'falhou')}</span></p></div>`).join('')}</div>`;
}
const codEsconde = () => S.codO ??= !!store.get('codO');
const codPalavra = (w) => w === undefined ? '' : `<b>${codEsconde() ? '•••••' : esc(w)}</b>`;
const codOlho = () => S.st.minhas ? `<button class="codolho" data-key="olho" data-a="codOlho" aria-pressed="${codEsconde()}">${codEsconde() ? 'Mostrar palavras' : 'Esconder palavras'}</button>` : '';
// as pistas que já saíram, juntas por número. As do rival vêm sem palavra: é o que há para juntar
function codCaderno(t, titulo, palavras = t === (S.st.fora ? '' : meuT()) ? S.st.minhas : null) {
  const s = S.st, ditas = (n) => s.hist[t].flatMap((h) => h.cod.flatMap((c, i) => c === n && h.pistas?.[i] ? [h.pistas[i]] : []));
  return `<section class="codcaderno" data-key="cad${t}" style="${corT(t)}"><h2>${titulo}${palavras && palavras === s.minhas ? codOlho() : ''}</h2><ol>${[1, 2, 3, 4].map((n) => { const l = ditas(n); return `<li data-key="n${n}">${codTecla(n)}<p>${palavras ? codPalavra(palavras[n - 1]) + ' ' : ''}${l.length ? l.map((p) => `<span>${esc(p)}</span>`).join('') : palavras ? '' : '<em>nada ainda</em>'}</p></li>`; }).join('')}</ol></section>`;
}
const codCad = { nosso: () => codCaderno(meuT(), 'Nossas palavras'), deles: () => codCaderno(codRival(), `O que o ${nomeT(codRival())} já disse`) };

/* ---------- escrever: o que está neste celular vale mais do que o servidor já recebeu ---------- */
function codMeu() {
  const s = S.st, k = codKey('p') + s.me;
  if (S.codL?.k !== k) { const g = store.get('codRasc'); S.codL = g?.k === k ? g : { k, l: [0, 1, 2].map((i) => s.rasc?.[i] || '') }; }
  return S.codL;
}
let codT = 0;
function codGuarda() {
  const o = codMeu(), n = S.st.n; store.set('codRasc', o);
  clearTimeout(codT); codT = setTimeout(() => { if (S.st?.phase === 'cod_pista' && S.st.n === n && S.st.cod) tell({ t: 'cod_rasc', n, l: o.l }); }, 400);
}
function codPista() {
  const s = S.st, key = codKey('codP');
  if (s.fora) return codFora(key);
  const t = meuT(), eu = s.autor[t] === s.me, quem = P(s.autor[t]);
  if (eu && !s.mandei) {
    const { l } = codMeu(), falta = l.filter((p) => !codLimpa(p)).length;
    return main(codTom(), key + 'e', `<div class="codtopo" data-key="topo"><h1 class="big q">Uma pista para cada número</h1>${cron()}</div>
      <ol class="codfolha" data-key="folha">${s.cod.map((n, i) => `<li data-key="f${i}">${codTecla(n)}<label for="cod${i}">${codPalavra(s.minhas[n - 1])}</label><input id="cod${i}" data-cod="${i}" maxlength="${COD_MAX}" autocomplete="off" autocapitalize="sentences" enterkeyhint="${i < 2 ? 'next' : 'done'}" placeholder="Pista para o ${n}" value="${esc(l[i])}"></li>`).join('')}</ol>
      <p class="note codnota" data-key="nota">${s.n === 1 ? `Seu time precisa entender. Mas o ${nomeT(codRival())} também lê e guarda: óbvia demais hoje, ela entrega a palavra amanhã. Aquecimento: erro nesta rodada não conta falha.` : `O ${nomeT(codRival())} já leu as pistas abaixo. Mude de assunto sem perder o seu time.`}</p>${codCad.nosso()}`,
    `<button class="btn" data-key="ok" data-a="codManda" ${falta ? 'disabled' : ''}>${falta ? falta === 3 ? 'Escreva as três pistas' : wait(falta, 'Falta 1 pista', 'Faltam # pistas') : 'Mandar as pistas'}</button>${force('Seguir sem esperar')}`, 'cod codescreve');
  }
  const foi = s.pronto[t], nome = esc(quem.name), h = eu ? 'Pistas guardadas!' : foi ? 'Pistas prontas!' : `${nome} está escrevendo`;
  const sub = foi ? `Esperando o ${nomeT(codRival())}. As pistas dos dois times aparecem juntas.` : s.n === 1 ? `Saiu um código de três números, e só ${nome} viu. Cada pista vai apontar para uma palavra daqui.` : `Enquanto isso, estudem o que o ${nomeT(codRival())} já disse.${s.extra ? ' Rodada extra: ganha quem for melhor nela.' : ''}`;
  return main(codTom(), key, `<div class="codquem" data-key="quem">${orn(quem)}<div><h1 style="font-size:${Math.min(30, Math.floor((innerWidth - 130) / ([...h].length > 20 ? [...h].length * 0.3 : [...h].length * 0.56)))}px">${h}</h1><p>${sub}</p></div></div>${cron()}${codPlacar()}${codCad.nosso()}${s.n > 1 ? codCad.deles() : `<p class="note" data-key="reg"><b>Aquecimento:</b> errar nesta rodada não conta falha. Decorem o número de cada palavra e não mostrem a tela para o ${nomeT(codRival())}.</p>`}${s.folga ? jgFaixa() : ''}`, force('Seguir sem esperar'), 'cod');
}

/* ---------- o chute: cada um vota, e todos do time veem os votos ---------- */
function codVoto() {
  const s = S.st, k = codKey('v') + s.me;
  if (S.codV?.k !== k) S.codV = { k, aba: s.pode.meu || !s.pode.deles ? 'meu' : 'deles', meu: [...(s.votos.meu[s.me] || [0, 0, 0])], deles: [...(s.votos.deles[s.me] || [0, 0, 0])] };
  return S.codV;
}
const codIgual = (a, b) => !!a && !!b && a.join() === b.join();
function codUrna(aba) { // os votos do time, juntos; tocar em um é concordar com ele
  const s = S.st, v = codVoto(), g = {}, t = meuT();
  if (inPlay().filter((p) => p.tm === t && !(aba === 'meu' && p.id === s.autor[t])).length < 2) return ''; // vota sozinho: não há o que comparar
  for (const [i, l] of Object.entries(s.votos[aba])) (g[l.join('')] ||= []).push(i);
  const l = Object.entries(g).sort((a, b) => b[1].length - a[1].length || (codIgual([...a[0]], s.chute[aba]) ? -1 : 0));
  return `<div class="codurna" data-key="urna${aba}"><small>${l.length ? 'Votos do time:' : 'Ninguém votou ainda. Vale o chute mais votado do time.'}</small>${l.slice(0, 3).map(([c, quem]) => `<button data-key="u${c}" data-a="codCopia" data-l="${c}" class="${codIgual([...c], s.chute[aba]) ? 'vale' : ''}" aria-pressed="${codIgual([...c], v[aba])}" ${s.pode[aba] ? '' : 'disabled'} aria-label="${[...c].join(', ')}: ${wait(quem.length, '1 voto', '# votos')}"><b>${[...c].join(' ')}</b>${orn(P(quem[0]), '', true)}${quem.length > 1 ? `<u>${quem.length}</u>` : ''}</button>`).join('')}${l.length > 3 ? `<small>e mais ${l.length - 3}</small>` : ''}</div>`;
}
// palavra comprida ao lado dos números: parte em duas linhas, perto do meio e depois de uma vogal, em vez de encolher até não dar para ler
const codQuebra = (p, aperta) => !aperta ? p : p.split(' ').map((w) => {
  if (w.length < 15) return w;
  const m = w.length / 2, l = [...w.matchAll(/[aeiouáéíóúâêôãõ](?=[^aeiouáéíóúâêôãõ][aeiouáéíóúâêôãõ])/gi)].map((x) => x.index + 1).sort((a, b) => Math.abs(a - m) - Math.abs(b - m)), c = l[0] > 4 && l[0] < w.length - 4 ? l[0] : Math.ceil(m);
  return w.slice(0, c) + '\u00ad' + w.slice(c);
}).join(' ');
function codChute() {
  const s = S.st, key = codKey('codC');
  if (s.fora) return codFora(key);
  const v = codVoto(), t = meuT(), o = codRival(), aba = s.n === 1 ? 'meu' : v.aba, de = aba === 'meu' ? t : o, pistas = s.pistas[de], pode = s.pode[aba], sel = v[aba], votei = s.votos[aba][s.me], outra = aba === 'meu' ? 'deles' : 'meu';
  const abas = s.n === 1 ? `<div class="codtopo" data-key="perg"><h1 class="big q">${pode ? 'Qual é o nosso código?' : 'Seu time está pensando'}</h1>${cron()}</div>` : `<div class="codabas" data-key="abas" role="tablist">${[['meu', t, 'Nosso código'], ['deles', o, `Código do ${nomeT(o)}`]].map(([k, c, nome]) => `<button role="tab" data-a="codAba" data-v="${k}" aria-selected="${aba === k}" style="${corT(c)}">${nome}${s.votos[k][s.me] ? '<i aria-label="votado">✓</i>' : ''}</button>`).join('')}</div>`;
  const linhas = !pistas ? `<p class="lead" data-key="sem${de}">${de === t ? 'Seu time não mandou pista a tempo.' : `O ${nomeT(de)} não mandou pista a tempo: nada para interceptar.`}</p>`
    : `<ul class="codlinhas ${pode ? '' : 'solta'}" data-key="lin${de}">${pistas.map((p, i) => `<li data-key="p${i}"><b style="font-size:${Math.max(14, Math.min(20, Math.floor((pode ? 142 : 290) / (Math.max(...(p ? codQuebra(p, pode) : 'sem pista').split(/[ \u00ad]/).map((x) => x.length)) * 0.6))))}px">${p ? esc(codQuebra(p, pode)) : 'sem pista'}</b>${pode ? `<span role="group" aria-label="Número da pista ${i + 1}">${[1, 2, 3, 4].map((n) => `<button data-key="k${n}" data-a="codNum" data-i="${i}" data-v="${n}" aria-pressed="${sel[i] === n}" style="--k:${COD_TECLA[n]}">${n}</button>`).join('')}</span>` : ''}</li>`).join('')}</ul>`;
  const dica = !pistas ? '' : !pode ? 'Você escreveu estas pistas: cara de paisagem, sem ajudar.' : aba === 'deles' ? s.n === 2 ? `Com que número do ${nomeT(o)} cada pista combina? Acertar os três intercepta.` : '' : s.n === 1 ? 'Cada pista é de uma palavra: toque no número. É aquecimento, errar não conta.' : '';
  const cheio = sel.every(Boolean), falta = sel.filter((n) => !n).length, resta = s.n > 1 && s.pode[outra] && !s.votos[outra][s.me];
  const pe = !pode ? resta ? btn('codAba', `Ir para o código do ${nomeT(o)}`, `data-key="ok" data-v="${outra}"`) : `<p class="waiting">${missing('Falta 1 voto.', 'Falta gente votar: #.')}</p>`
    : !cheio ? btn('codVota', wait(falta, 'Falta 1 número', 'Faltam # números'), 'data-key="ok" disabled')
      : !codIgual(sel, votei) ? btn('codVota', `${votei ? 'Mudar para' : 'Votar'} ${sel.join(' ')}`, 'data-key="ok"')
        : resta ? btn('codAba', outra === 'deles' ? `Ir para o código do ${nomeT(o)}` : 'Ir para o nosso código', `data-key="ok" data-v="${outra}"`) : `<p class="waiting">Votado. ${missing('Falta 1 pessoa.', 'Faltam # pessoas.')} Ainda dá para mudar.</p>`;
  return main(codTom(), key, `${s.n === 1 ? '' : cron()}${abas}${dica ? `<p class="coddica" data-key="dica${aba}">${dica}</p>` : ''}${linhas}${pistas ? codUrna(aba) : ''}
    ${aba === 'meu' ? codCad.nosso() : codCad.deles()}${s.n === 1 && s.pistas[o] ? `<p class="note codouvi" data-key="ouvi"><b>O ${nomeT(o)} disse:</b> ${s.pistas[o].filter(Boolean).map(esc).join(', ')}. Hoje é só escutar e guardar.</p>` : ''}`, pe + force('Fechar os votos'), 'cod codchuta');
}

/* ---------- a conferência ---------- */
function codPainel(t, i) {
  const s = S.st, h = s.hist[t].at(-1), o = outroT(t), minhas = !s.fora && t === meuT() ? s.minhas : null;
  const chute = (quem, l, ok, sim, nao) => `<p class="codchute ${ok ? 'certo' : ''}"><span>${nomeT(quem)}</span>${l ? codCodigo(l) : '<span>não chutou</span>'}<em>${ok ? sim : nao}</em></p>`;
  return `<section class="codpainel" data-key="pn${t}" style="${corT(t)};--i:${i}"><h2>${h.pistas ? `Código do ${nomeT(t)}` : `O ${nomeT(t)} não mandou pista`}${h.pistas ? '' : codCodigo(h.cod)}</h2>
    ${h.pistas ? `<ol>${h.cod.map((n, k) => `<li>${codTecla(n)}<span>${h.pistas[k] ? esc(h.pistas[k]) : 'sem pista'}</span>${minhas ? codPalavra(minhas[n - 1]) : ''}</li>`).join('')}</ol>${chute(t, h.meu, !h.errou && !!h.meu, 'entendeu', h.falha ? 'falhou' : h.errou ? 'não contou' : 'passou')}${s.n > 1 ? chute(o, h.deles, h.inter, 'interceptou!', 'não pegou') : ''}` : ''}</section>`;
}
function codVira() {
  const s = S.st, key = codKey('codV'), t = s.fora ? null : meuT(), o = t && codRival(), eu = t && s.hist[t].at(-1), ele = t && s.hist[o].at(-1);
  const titulo = !t ? 'Os códigos eram estes' : ele.inter && eu.inter ? 'Os dois interceptaram!' : ele.inter ? 'Interceptamos!' : eu.inter ? 'Fomos interceptados!' : eu.falha ? 'Seu time falhou!' : eu.errou ? 'Errou, mas não conta!' : ele.falha ? `O ${nomeT(o)} falhou!` : 'Seu time entendeu!';
  if (S.codB !== key) { S.codB = key; if (t) buzz(ele.inter ? [40, 40, 200] : eu.inter || eu.falha ? [160, 60, 160] : 30); if (ele?.inter) confetti(50); }
  const k = s.hist[o || 'a'].at(-1), i = k.pistas?.findIndex(Boolean);
  const nota = s.ultima ? 'E com isso a partida acabou!' : s.vem ? '' : s.n === 1 && k.pistas ? `Guardem: “${esc(k.pistas[i])}” é do número ${k.cod[i]} do ${nomeT(o || 'a')}. Agora vale interceptar: pista parecida, mesmo número.` : '';
  return main(codTom(), key, `<div class="codtopo" data-key="topo"><h1 class="big q" style="font-size:${Math.min(30, Math.floor((Math.min(innerWidth, 480) - 172) / (Math.max(...titulo.split(' ').map((w) => w.length)) * 0.58)))}px">${titulo}</h1>${cron()}</div>${s.vem ? `<p class="coddica" data-key="vem"><b>Tudo igual!</b> Vem ${s.extra ? 'a última' : 'uma'} rodada extra: ganha quem for melhor nela.</p>` : ''}
    ${(t ? [t, o] : ['a', 'b']).map(codPainel).join('')}${codPlacar()}${nota ? `<p class="note codnota" data-key="nota">${nota}</p>` : ''}`, force(s.ultima ? 'Ver quem ganhou' : s.vem ? 'Ir para a rodada extra' : 'Próxima rodada') || `<p class="waiting">${s.ultima ? 'O resultado já vem' : s.vem ? 'A rodada extra já vem' : 'A próxima rodada já vem'}</p>`, 'cod');
}

/* ---------- quem está de fora ---------- */
function codFora(key) {
  const s = S.st, ch = s.phase === 'cod_chute';
  return main('night', key + 'f', `<h1 class="big q">${ch ? 'Os times estão votando' : 'Os times estão escrevendo'}</h1>${cron()}${codPlacar()}<p class="note" data-key="fn">Você está assistindo, sem ver as palavras. Dá para tentar descobrir as dos dois times.</p>
    ${['a', 'b'].map((t) => `${ch ? `<p class="note codouvi" data-key="ag${t}"><b>${nomeT(t)} agora:</b> ${s.pistas[t] ? s.pistas[t].filter(Boolean).map(esc).join(', ') : 'não mandou pista'}</p>` : ''}${codCaderno(t, `O que o ${nomeT(t)} já disse`)}`).join('')}`, force(ch ? 'Fechar os votos' : 'Seguir sem esperar'), 'cod');
}

/* ---------- o fim ---------- */
function codFim() {
  const s = S.st, key = rkey('codF'), t = s.win, o = t && outroT(t), titulo = t ? `${nomeT(t)} venceu!` : 'Empate!';
  const saldo = (q) => String(s.inter[q] - s.falha[q]).replace('-', '−'), conta = t && `${saldo(t)} a ${saldo(o)} no saldo de interceptações menos falhas.`;
  const porque = s.por === 'inter' ? `Interceptou o ${nomeT(o)} duas vezes.` : s.por === 'falha' ? `O ${nomeT(o)} errou o próprio código duas vezes.` : !t ? 'Nem duas rodadas extras separaram os times.' : s.por === 'extra' ? 'Estava tudo igual, e ele foi melhor na rodada extra.' : s.por === 'saldo' ? `Os dois chegaram juntos ao fim: ${conta}` : `Acabaram as ${s.de} rodadas: ${conta}`;
  return main(t ? toneT(t) : 'pink', key, `<h1 class="big pop" style="font-size:${umaLinha(titulo, 330, 56)}px">${titulo}</h1><p class="lead">${porque}</p>${codPlacar()}${prendaCard()}
    ${['a', 'b'].map((q) => codCaderno(q, `As palavras do ${nomeT(q)}`, s.w[q])).join('')}`, onward(), 'result cod');
}

/* ---------- ligações com o app ---------- */
NEW_RESULTS.push('cod_fim'); T_MIN.codigo = 4;
Object.assign(NEW_SCREENS, { cod_pista: codPista, cod_chute: codChute, cod_vira: codVira, cod_fim: codFim });
const codCampo = (i) => $(`main:not(.bye) [data-cod="${i}"]`);
Object.assign(NEW_ACTS, {
  codOlho() { S.codO = !codEsconde(); store.set('codO', S.codO); buzz(10); render(); },
  codManda() { const { l } = codMeu(); if (!l.every(codLimpa)) return; clearTimeout(codT); document.activeElement?.blur(); buzz([20, 40, 40]); tell({ t: 'cod_pista', n: S.st.n, l }); },
  codAba(d) { codVoto().aba = d.v; buzz(10); render(); },
  codNum(d) { // número já usado em outra pista troca de lugar com o desta
    const v = codVoto(), l = v[S.st.n === 1 ? 'meu' : v.aba], i = Number(d.i), n = Number(d.v), j = l.indexOf(n);
    if (j === i) l[i] = 0; else { if (j >= 0) l[j] = l[i]; l[i] = n; }
    buzz(12); render();
  },
  codCopia(d) { const v = codVoto(), aba = S.st.n === 1 ? 'meu' : v.aba; v[aba] = [...d.l].map(Number); buzz(12); render(); },
  codVota() {
    const v = codVoto(), aba = S.st.n === 1 ? 'meu' : v.aba; if (S.st.phase !== 'cod_chute' || !v[aba].every(Boolean)) return;
    buzz([20, 30, 50]); tell({ t: 'cod_chute', n: S.st.n, alvo: aba, l: v[aba] });
  },
});
document.addEventListener('input', (e) => { if (!e.target.dataset?.cod) return; codMeu().l[Number(e.target.dataset.cod)] = e.target.value; codGuarda(); render(); });
document.addEventListener('focusin', (e) => { // depois que o teclado subiu, o campo fica no meio do que sobrou da tela
  if (e.target.dataset?.cod) setTimeout(() => { if (document.activeElement === e.target) e.target.scrollIntoView({ block: 'center' }); }, 320);
});
document.addEventListener('keydown', (e) => { // o Enter vai para a pista seguinte
  if (e.key !== 'Enter' || e.isComposing || !e.target.dataset?.cod) return;
  e.preventDefault(); const nx = codCampo(Number(e.target.dataset.cod) + 1); if (nx) nx.focus(); else e.target.blur();
});
NEW_OPTIONS.codigo = () => '<p class="note">Uns 10 minutos. Vence quem interceptar o código do outro time duas vezes, e perde quem errar o próprio duas vezes. Em 8 rodadas acaba; se estiver tudo igual, tem rodada extra.</p><p class="note">Sentem por time, se der: as palavras ficam na tela de cada um.</p>';

const codT1 = (n, x, y, w = 44) => `<rect x="${x}" y="${y}" width="${w}" height="${w}" rx="${w / 4}" fill="${COD_TECLA[n]}" stroke="#0c2e25" stroke-width="4"/><text x="${x + w / 2}" y="${y + w * 0.74}" text-anchor="middle" font-size="${w * 0.66}" fill="#0c2e25">${n}</text>`;
Object.assign(NEW_GAMES, {
  codigo: { name: 'Código Secreto', line: 'Dê pistas para o seu time com o outro ouvindo.',
    art: '<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M38 54V36a22 22 0 0 1 44 0v18" fill="none" stroke="#0c2e25" stroke-width="18"/><path d="M38 54V36a22 22 0 0 1 44 0v18" fill="none" stroke="#fff" stroke-width="8"/><rect x="18" y="48" width="84" height="64" rx="14" fill="#ff5a4d" stroke="#0c2e25" stroke-width="5"/><g fill="#ffc83d" stroke="#0c2e25" stroke-width="4"><rect x="27" y="64" width="20" height="32" rx="6"/><rect x="50" y="64" width="20" height="32" rx="6" fill="#8fd0f0"/><rect x="73" y="64" width="20" height="32" rx="6" fill="#a4d649"/></g><path d="M33 76l5-4v18M55 74q5-5 9 0 1 4-4 6 5 2 4 6-4 5-9 0M85 90V72l-7 12h10" fill="none" stroke="#0c2e25" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    how: ['São dois times. Cada um tem 4 palavras secretas, numeradas de 1 a 4, que o outro time não vê.', 'A cada rodada, uma pessoa de cada time recebe um código, como 3-1-4, e escreve uma pista para a palavra de cada número. Não vale usar a própria palavra nem repetir pista.', 'As pistas dos dois times aparecem para todos. Seu time vota na ordem dos números. Errou? É uma falha. Na primeira rodada não conta: é aquecimento.', 'Da segunda rodada em diante, vocês também tentam o código do rival. As pistas antigas ficam guardadas por número: se “areia” era 2 e agora saiu “onda”, deve ser 2 de novo. Acertou os três? Interceptou!', 'Por isso a pista não pode ser óbvia, porque o rival junta tudo, nem difícil demais, porque aí seu time erra.'],
    pts: 'Duas interceptações vencem, e duas falhas perdem. Se os dois times chegarem juntos ou se passarem 8 rodadas, vence o melhor saldo: interceptações menos falhas. Se ainda der igual, rodada extra, no máximo 2: ganha quem for melhor nela.' },
});
NEW_PAYS.codigo = 'alguém do time que perdeu.';

const tCodP = (n, t, y, x = 20, w = 280) => `${tBox(x, y, w, 50, '#fff', 14)}${codT1(n, x + 6, y + 5, 40)}<text x="${x + 60}" y="${y + 35}" font-size="28" fill="#0c2e25">${t}</text>`;
Object.assign(NEW_TUT, {
  codigo: (c) => [
    ['sky', 'Seu time tem 4 palavras secretas, com número.', `${['Violão', 'Praia', 'Vaca', 'Lua'].map((w, i) => tPop(200 + i * 300, tCodP(i + 1, w, i * 54, 54, 212))).join('')}${c.slice(0, 3).map((p, i) => tDoll(p, 58 + i * 74, 236, 58)).join('')}`],
    ['yellow', 'Uma pessoa vê o código e dá 3 pistas, que os dois times leem.', `${[[3, 'Leite'], [2, 'Areia'], [4, 'Noite']].map(([n, w], i) => tPop(300 + i * 500, tCodP(n, w, 2 + i * 54, 120, 196))).join('')}${tDoll(c[0], 4, 34, 104)}${tPop(2100, tSay(130, 176, 190, '3, 2, 4!', 204))}${tDoll(c[1], 214, 206, 84)}`],
    ['red', 'Pista óbvia? Da 2ª rodada em diante, o rival intercepta!', `${tPop(200, tCard(74, 6, 134, 'Areia'))}${tPop(700, tCard(74, 58, 134, 'Onda'))}${tPop(1200, tCard(74, 110, 134, 'Sol'))}${tPop(1700, tArrow(184, 78, 90))}${tPop(2100, codT1(2, 236, 50, 58))}${tDoll(c[2], 30, 196, 88)}${tDoll(c[3], 196, 196, 88)}${tPop(2500, tSay(232, 126, 130, 'É o 2!', 240, '#ffc83d'))}`],
    ['green', 'Mas se for difícil demais, seu time erra.', `${tPop(200, tSay(160, 2, 290, '“Madeira” é qual?', 160))}${tDoll(c[0], 114, 66, 92)}${tDoll(c[1], 8, 90, 78)}${tDoll(c[2], 234, 90, 78)}${tPop(1100, tBox(8, 186, 304, 48, '#ffc83d', 14) + tText('2 interceptações: vence', 160, 219, 26))}${tPop(1700, tBox(8, 244, 304, 48, '#ff9dba', 14) + tText('2 falhas: perde', 160, 277, 26))}`],
  ],
});
