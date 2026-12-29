'use strict';
/* Contatinho: telas, pretendentes e animações. Regras em contatinho.js (raiz). */
NEW_RESULTS.push('ct_match', 'dz_fim');
const CT_PELE = ['#f7cfae', '#e8b48a', '#c98a5b', '#9a623a', '#6b4128'], CT_CAB = ['#2b1a14', '#5b3420', '#a8643a', '#e3b04b', '#b03a2e', '#6d5bd0'], CT_ROUPA = ['#d3202a', '#3f8fd6', '#2f9a4f', '#ff9f2e', '#e58ad0', '#5b4bb7', '#fff'];
const ctAnos = (n) => String(n).replace(/(\d)(\d{3})$/, '$1.$2');
/* seres raríssimos: p = pele, c = cabelo, r = roupa, t = atrás do corpo, d = por cima do rosto (no lugar do acessório) */
const CT_SER = {
  vampiro: { p: '#e4e6ee', c: '#1c1620', r: '#fff', t: () => `<path d="M10 134Q8 96 20 72l24 22h32l24-22q12 24 10 62z" fill="#1c1620" ${cs()}/><path d="M24 80l20 18h32l20-18-10 44H34z" fill="#d3202a" ${cs(3)}/>`, d: () => `<path d="M51 80l3 8 3-7M63 81l3 7 3-8" fill="#fff" ${cs(2)}/><path d="M60 26l-8 0 8 12 8-12z" fill="#1c1620"/>` },
  fantasma: { p: '#eef6ff', c: '#cfe0f2', r: '#eef6ff', v: '.82', d: () => `<path d="M14 132q6-12 12 0 6-12 12 0 6-12 12 0 6-12 12 0 6-12 12 0 6-12 12 0 6-12 12 0 5-10 8 0" fill="none" stroke="#9fc3e6" stroke-width="4"/><ellipse cx="60" cy="8" rx="20" ry="5" fill="none" stroke="#ffc83d" stroke-width="5"/>` },
  mumia: { p: '#efe3c2', c: '#efe3c2', r: '#e2d3a8', d: () => `<g fill="none" ${cs(2.6)}><path d="M33 38q26 8 54-2M31 48q24-6 58 2M33 70q12 4 20 0M68 70q10 4 19 0M38 80q6 4 10 3M22 108q36 10 76-2M18 120q40-10 84 4"/></g><path d="M86 34q18 4 14 22l-8-2q2-10-8-12z" fill="#efe3c2" ${cs(3)}/>` },
  lobisomem: { p: '#a8713f', c: '#5b3420', r: '#3f8fd6', t: () => `<path d="M34 34L28 0l24 18zM86 34l6-34-24 18z" fill="#5b3420" ${cs()}/>`, d: () => `<path d="M31 62l-7 6 8 2-5 8 9 0-2 9 10-4M89 62l7 6-8 2 5 8-9 0 2 9-10-4" fill="#5b3420" ${cs(3)}/><path d="M54 66h12l-6 7z" fill="${CI}"/><path d="M50 79l3 6 3-5M64 80l3 5 3-6" fill="#fff" ${cs(2)}/>` },
  et: { p: '#9ddb6e', c: '#9ddb6e', r: '#5b4bb7', calvo: 1, t: () => `<path d="M46 32L36 4M74 32L84 4" fill="none" ${cs(5)}/><circle cx="36" cy="3" r="7" fill="#ffc83d" ${cs(3)}/><circle cx="84" cy="3" r="7" fill="#ffc83d" ${cs(3)}/>`, d: () => `<circle cx="60" cy="42" r="8" fill="#fff" ${cs(3)}/><circle class="polho" cx="60" cy="42" r="3.500" fill="${CI}"/>` },
  sereia: { p: '#e8b48a', c: '#2fb7a8', r: '#7b5bd0', d: () => `<path d="M30 58l-14-8 3 12-8 4 12 6zM90 58l14-8-3 12 8 4-12 6z" fill="#8fd3f5" ${cs(3)}/><path d="M60 14l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#ff9f2e" ${cs(3)}/><path d="M34 112q8 10 16 0 8 10 16 0 8 10 16 0" fill="none" ${cs(3)}/>` },
  bruxa: { p: '#b9d99a', c: '#4b2a63', r: '#2b1a3a', d: () => `<path d="M14 36q46-14 92 0-46 14-92 0z" fill="#4b2a63" ${cs()}/><path d="M34 32L62-2l12 6-5 5 15 23q-25 8-50 0z" fill="#4b2a63" ${cs()}/><path d="M37 29q23 7 45 0l2 5q-25 7-50 0z" fill="#ffc83d" ${cs(2.5)}/><circle cx="69" cy="69" r="3" fill="#5f8f3f"/>` },
  caverna: { p: '#c98a5b', c: '#3a2418', r: '#ffb43d', d: () => `<g fill="#7a4a1c"><circle cx="34" cy="116" r="5"/><circle cx="52" cy="124" r="4"/><circle cx="74" cy="118" r="6"/><circle cx="92" cy="126" r="4"/></g><path d="M40 50q18-8 40 0" fill="none" ${cs(6)}/><path d="M42 14l36 14M42 24l36-8" ${cs(9)}/><path d="M42 14l36 14M42 24l36-8" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` },
};
function pretG(p, h = '') { // cada pretendente nasce de um número: pele, cabelo, roupa e acessório; h = '' | 'pisca' | 'susto' | 'amor'
  const d = (n, k) => Math.floor(p.s / k) % n, z = CT_SER[p.ser], velho = !z && p.idade > 55, pele = z ? z.p : CT_PELE[d(5, 1)], cab = z ? z.c : velho ? ['#f4f4f0', '#cfd6d8', '#b9c0d8'][d(3, 5)] : CT_CAB[d(6, 5)], roupa = z ? z.r : CT_ROUPA[d(7, 30)], st = d(5, 210), f = p.g === 'f', ac0 = z ? 5 : d(6, 1050), ac = !f && ac0 === 4 ? 5 : ac0; // flor no cabelo só nas mulheres
  const tras = f ? ['<path d="M28 58Q24 18 60 16t32 42l6 44q-20 12-34 4H56q-16 8-34-4z"', '<path d="M30 56Q26 20 60 18t30 38l4 24q-10 8-18 2H44q-8 6-18-2z"', '<path d="M42 52a18 18 0 1 1-36 0 18 18 0 1 1 36 0zM114 52a18 18 0 1 1-36 0 18 18 0 1 1 36 0z"', '<path d="M84 26q34 4 24 58-10 8-14-4 4-30-14-40z"', '<path d="M22 62q-8-50 38-50t38 50q6 24-8 30H30q-14-6-8-30z"'][st] : ['', '', '<path d="M30 60q-6-44 30-44t30 44l2 22q-8 4-12-2H40q-4 6-12 2z"', '', ''][st];
  const topo = f ? '<path d="M32 56Q30 20 60 20t28 36Q80 38 64 36 48 52 32 56z"' : ['<path d="M31 52q-4-34 29-34t29 34q-6-12-14-14-20 4-32-2-8 6-12 16z"', '<path d="M30 48q2-14-4-20 12 2 14-10 8 8 20-4 6 8 18 2 0 12 14 14-6 8-3 18-8-14-30-14T30 48z"', '<path d="M31 54Q28 18 60 18t29 36q-10-18-29-18T31 54z"', '<path d="M34 38q26-12 52 0l-2 8q-24-10-48 0z"', '<path d="M31 50q0-30 29-30t29 30q-14-12-29-12T31 50z"'][st];
  const c = (path) => path ? `${path} fill="${cab}" ${cs()}/>` : '', ol = h === 'susto' ? 4.6 : 3.8;
  const olho = (x) => h === 'amor' ? `<path d="M${x} 66q-9-7-5-12 4-3 5 2 1-5 5-2 4 5-5 12z" fill="#d3202a" ${cs(2)}/>` : h === 'pisca' && x > 60 ? `<path d="M${x - 6} 60q6 6 12 0" fill="none" ${cs(3.5)}/>` : `<ellipse class="polho" cx="${x}" cy="59" rx="${ol}" ry="${ol + 1.4}" fill="${CI}"/>${f ? `<path d="M${x + (x > 60 ? 4 : -4)} 55l${x > 60 ? 5 : -5}-4" ${cs(3)}/>` : ''}`;
  const boca = h === 'susto' ? `<ellipse cx="60" cy="79" rx="7" ry="8" fill="${CI}"/>` : h === 'amor' ? `<path d="M48 74q12 16 24 0z" fill="#d3202a" ${cs(3)}/>` : `<path d="M50 75q10 9 20 0" fill="none" ${cs(3.5)}/>`;
  const diz = !f && [...(p.boas || []), ...(p.flag || [])].some((t) => /^Tem barba|na barba|^Coça a barba/.test(t)), tipo = diz ? 0 : d(3, 6300); // a carta fala da barba: o desenho mostra
  const barba = !f && tipo === 0 ? `<path d="M34 66q4 34 26 34t26-34q-6 8-12 4-14-6-28 0-6 4-12-4z" fill="${cab}" ${cs(3)}/>` : !f && tipo === 1 ? `<path d="M60 70q-8-6-17 2 9 5 17 1 8 4 17-1-9-8-17-2z" fill="${cab}" ${cs(2.5)}/>` : '';
  const acc = [`<g fill="none" ${cs(3.5)}><circle cx="48" cy="59" r="10"/><circle cx="72" cy="59" r="10"/><path d="M58 59h4"/></g>`, `<path d="M36 50h22l-2 16q-14 4-18-4zM62 50h22l-2 12q-6 8-18 4z" fill="${CI}" ${cs(3)}/>`, `<path d="M34 34l4-20 12 10L60 8l10 16 12-10 4 20z" fill="#ffc83d" ${cs()}/>`, `<path d="M32 38q0-24 28-24t28 24z" fill="${roupa === '#fff' ? '#3f8fd6' : roupa}" ${cs()}/><path d="M60 38h44" ${cs(7)}/>`, `<g fill="#d3202a" ${cs(2.5)}><circle cx="88" cy="36" r="6"/><circle cx="96" cy="30" r="6"/><circle cx="98" cy="40" r="6"/></g><circle cx="94" cy="35" r="4" fill="#ffc83d"/>`, ''][ac];
  return `<g class="pcorpo"${z?.v ? ` opacity="${z.v}"` : ''}>${z?.t ? z.t() : ''}${z?.calvo ? '' : c(tras)}<path d="M14 132q2-34 34-34h24q32 0 34 34z" fill="${roupa}" ${cs()}/>${d(2, 18900) ? '<path d="M50 98l10 14 10-14" fill="#fff" ' + cs(3) + '/>' : `<path d="M60 104v24" ${cs(3)}/>`}<path d="M50 86h20v14q-10 8-20 0z" fill="${pele}" ${cs(3.5)}/><circle cx="31" cy="62" r="6" fill="${pele}" ${cs(3.5)}/><circle cx="89" cy="62" r="6" fill="${pele}" ${cs(3.5)}/><path d="M32 52q0-26 28-26t28 26v12q0 28-28 28T32 64z" fill="${pele}" ${cs()}/><circle cx="42" cy="72" r="5" fill="#ff7d8a" opacity=".5"/><circle cx="78" cy="72" r="5" fill="#ff7d8a" opacity=".5"/>${velho ? `<path d="M46 40q14-4 28 0M49 46q11-3 22 0M36 62l-3-3M36 66l-4 1M84 62l3-3M84 66l4 1M44 78q-2 4 1 8M76 78q2 4-1 8" fill="none" ${cs(2)} opacity=".55"/>` : ''}${z ? '' : barba}${z?.calvo ? '' : c(topo)}${ac === 1 && h ? '' : ''}${ac === 1 && h !== 'amor' ? '' : ''}${olho(48)}${olho(72)}${ac === 1 && h ? '' : acc}${boca}${z ? z.d() : ''}</g>`;
}
const pret = (p, h = '', cls = '') => `<svg class="pret ${h} ${cls}" viewBox="0 -4 120 138" aria-hidden="true">${pretG(p, h)}</svg>`;
const ctCora = (cls = '', st = '') => `<svg class="cora ${cls}" style="${st}" viewBox="0 0 60 56" aria-hidden="true"><path d="M30 50Q4 32 6 17 9 4 20 5q8 1 10 10 2-9 10-10 11-1 14 12 2 15-24 33z" fill="#d3202a" ${cs(4.500)}/><path d="M15 17q1-5 6-5" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`;
const ctBand = (cls = '') => `<svg class="bandv ${cls}" viewBox="0 0 60 64" aria-hidden="true"><path d="M12 6v54" ${cs(8)}/><path d="M12 6v54" stroke="#e6dcc3" stroke-width="3" stroke-linecap="round"/><path class="pano" d="M14 8q11-7 21 0t19 0v25q-9 7-19 0t-21 0z" fill="#d3202a" ${cs(4)}/></svg>`;
const ctCupido = `<svg class="cupi" viewBox="0 0 120 110" aria-hidden="true"><g class="asa"><path d="M36 58Q2 50 6 26q16 0 34 20zM84 58q34-8 30-32-16 0-34 20z" fill="#fff" ${cs()}/></g><circle cx="60" cy="42" r="26" fill="#f7cfae" ${cs()}/><path d="M34 36q0-28 26-26t26 26q-8-8-14-4-6-8-14 0-8-6-12 2-6-4-12 2z" fill="#e3b04b" ${cs()}/><circle cx="51" cy="44" r="3.500" fill="${CI}"/><path d="M64 45q5-5 10 0M52 54q8 7 16 0" fill="none" ${cs(3.500)}/><path d="M42 66h36l4 34H38z" fill="#ff9dba" ${cs()}/><path d="M92 60q18 20 0 42M92 60v42" fill="none" ${cs()}/><path d="M70 81h40l-7-6m7 6l-7 6" fill="none" ${cs(4)}/></svg>`;
const ela = (i) => P(i).g === 'f' ? 'ela' : 'ele', solt = (i) => P(i).g === 'f' ? 'solteira' : 'solteiro';

/* a ficha do pretendente, com cara de aplicativo */
function ctFicha(p, o = {}) {
  return `<article class="ctfi ${p.flag ? 'cheia' : ''} ${o.cls || ''}" data-key="fi${p.f}${o.k || ''}">${p.raro ? `<span class="ctraro">${esc(p.raro)}</span>` : ''}<div class="fcapa" style="--c:${['#ffc83d', '#8fd3f5', '#a9dd7c', '#ff9dba', '#c7a8ee'][p.s % 5]}">${pret(p, o.h || '')}<div class="fnome"><b>${esc(p.nome)}, ${ctAnos(p.idade)}</b><small>a ${p.km} km de você. ${esc(p.bio)}</small></div></div>
    ${p.flag ? `<p class="fresumo">${ctCora()}<span>${p.boas.map(esc).join(". ")}.</span></p>` : `<ul class="fboas">${p.boas.map((t, i) => `<li style="--i:${i}"><i>${ctCora()}</i>${esc(t)}</li>`).join('')}</ul>`}${p.flag ? `<div class="fflag" data-key="ff${p.f}">${p.flag.map((t, i) => `<p style="--i:${i}">${ctBand()}<b>${esc(t)}</b></p>`).join('')}</div>` : ''}</article>`;
}
const ctMini = (p, a, d = '') => `<button class="fmini ${d}" data-key="m${p.f}" data-a="${a}" data-v="${p.f}" ${/fora/.test(d) ? 'disabled' : ''}>${pret(p, d.includes('sim') ? 'amor' : '')}<span><b>${esc(p.nome)}, ${ctAnos(p.idade)}${p.f === S.st.me ? ' (o seu)' : ''}</b><small class="b">${p.boas.map(esc).join('. ')}.</small>${p.flag.map((t) => `<small class="r">${ctBand()}${esc(t)}</small>`).join('')}</span></button>`;
const ctQuer = () => S.st.quer ? `<p class="ctquer" data-key="qr">${ctCora()}<span>Hoje ${S.st.sol === S.st.me ? 'você' : nomeF(S.st.sol)} quer: <b>${esc(S.st.quer.toLowerCase())}</b></span></p>` : '';

const CT_GOSTA = [['m', 'Homens'], ['f', 'Mulheres'], ['mix', 'Homens e mulheres']];
const ctMuda = () => `<div class="ctmuda" data-key="mu"><button class="link" data-a="ctMuda" aria-expanded="${!!S.ctM}">Quer conhecer: ${CT_GOSTA.find(([v]) => v === S.st.par)?.[1].toLowerCase() || ''}. Mudar</button>${S.ctM ? `<div class="modes chips">${CT_GOSTA.map(([v, t]) => `<button data-a="ctPar" data-v="${v}" aria-pressed="${S.st.par === v}">${t}</button>`).join('')}</div>` : ''}</div>`;
function ctIdade() {
  const s = S.st, key = rkey('kI');
  if (s.fora) return outside(key);
  if (s.sem) return main('pink', key + 's', '<h1 class="big q">Falta gente grande!</h1><p class="lead">Só quem tem 18 anos ou mais pode ficar solteiro neste jogo. Escolham outro jogo na lista.</p>');
  if (s.idade === 's' && !s.gosta) return main('pink', key + 'g', `${cron()}<h1 class="big q">Quem você quer conhecer?</h1><p class="lead mid">Quando for a sua vez de ficar ${solt(s.me)}, os pares vão ser assim. Dá para mudar depois.</p>`, `${CT_GOSTA.map(([v, t]) => `<button class="btn" data-a="ctGosta" data-v="${v}">${t}</button>`).join('')}${force('Seguir sem esperar')}`);
  if (s.idade) return main('pink', key + 'ok', `${cron()}<h1 class="big q">Anotado!</h1><div class="cvoo">${ctCupido}${[0, 1, 2].map((i) => ctCora('sobe', `--i:${i}`)).join('')}</div><p class="lead mid">${missing()}</p>`, force('Seguir sem esperar'));
  return main('pink', key, `${cron()}<h1 class="big q">Você tem 18 anos ou mais?</h1><div class="cvoo">${ctCupido}</div><p class="lead mid">São duas perguntas, só na primeira vez. A mesa não vê as respostas.</p>`, `<button class="btn" data-a="ctIdade" data-v="s">Tenho 18 ou mais</button><button class="btn alt" data-a="ctIdade" data-v="n">Sou menor de 18</button>${force('Seguir sem esperar')}`);
}
const ctRaro = (o) => o ? `<p class="ctavisa" data-key="rr"><b>${o.ser ? esc(o.ser) : 'Par raro'}: ${ctAnos(o.anos)} anos!</b> Você ganhou qualidades especiais.</p>` : '';
const CT_QUER = 4, CT_SUJA = 2, DZ_QUER = 4; // iguais aos de contatinho.js
function ctMonta() {
  const s = S.st, key = rkey('kM'), sol = s.sol === s.me;
  if (s.fora) return outside(key);
  if (sol) {
    if (s.quer) return main('pink', key + 'e', `${cron()}<h1 class="big q">Os cupidos estão trabalhando</h1><div class="cvoo">${ctCupido}${[0, 1, 2, 3].map((i) => ctCora('sobe', `--i:${i}`)).join('')}</div>${ctQuer()}<p class="lead mid">${missing()}</p>`, force('Seguir sem esperar'));
    return main('pink', key, `${cron()}<h1 class="big q">Hoje você está ${solt(s.me)}!</h1><h2>O que você quer?</h2><div class="modes chips ctl">${s.climaS.map((t) => `<button data-a="ctQuero" data-k="quer" data-v="${esc(t)}" aria-pressed="${s.quer === t}">${esc(t)}</button>`).join('')}</div>${ctMuda()}`, `<p class="waiting">Escolha para os cupidos saberem</p>`);
  }
  if (!s.mao || s.escolhi) return main('yellow', key + 'ok', `${cron()}<h1 class="big q">${s.mao ? 'Par enviado!' : 'Você vai sabotar!'}</h1><div class="cvoo">${ctCupido}${[0, 1, 2].map((i) => ctCora('sobe', `--i:${i}`)).join('')}</div><p class="lead mid">${s.mao ? missing() : 'Espere os pares ficarem prontos. Aí você escolhe dois defeitos terríveis.'}</p>${ctQuer()}`, force('Seguir sem esperar'));
  if (S.ctK !== key + s.trocou) { S.ctK = key + s.trocou; S.ctP = []; }
  const n = S.ctP.length, F = CT_QUER - n;
  return main('yellow', key, `${cron()}<h1 class="big q">Monte ${s.gen === 'f' ? 'a mulher' : s.gen === 'm' ? 'o homem' : 'o par'} dos sonhos de ${nomeF(s.sol)}</h1>${ctQuer()}${ctRaro(s.raro)}<p class="note" data-key="nt">Escolha ${CT_QUER} qualidades.</p><div class="ctmao">${s.mao.map((t, i) => `<button data-key="c${esc(t)}" data-a="ctPega" data-v="${i}" aria-pressed="${S.ctP.includes(t)}" style="--i:${i}">${ctCora()}<b>${esc(t)}</b></button>`).join('')}</div>`, btn('ctMonta', F > 0 ? `Escolha mais ${F}` : 'Mandar o par', F > 0 ? 'disabled' : '') + (s.trocou ? '' : '<button class="link" data-key="tr" data-a="ctTroca">Trocar as cartas (só uma vez)</button>'));
}
function ctSabota() {
  const s = S.st, key = rkey('kS'), p = s.meus?.[0];
  if (s.fora) return outside(key);
  if (!p) return main('red', key + 'ok', `${cron()}<h1 class="big q">${s.meu ? 'Conheça o seu par' : 'Tem sabotagem no ar…'}</h1>${s.meu ? ctFicha(s.meu, { cls: 'baixa' }) + '<p class="lead mid">Daqui a pouco você vende este partidão. Mas alguém está escolhendo os defeitos…</p>' : `<div class="cvoo">${ctBand('grande')}</div><p class="lead mid">${s.sol === s.me ? 'Não olhe o celular das outras pessoas!' : missing()}</p>`}`, force('Seguir sem esperar'));
  if (S.ctRK !== key + p.f) { S.ctRK = key + p.f; S.ctR = []; S.ctX = 0; }
  const X = S.ctX, F = CT_SUJA + X - S.ctR.length, pt = (n) => `${n} ponto${n > 1 ? 's' : ''}`;
  const doa = X ? `<div class="ctdoa paga" data-key="dx"><b>Você vai perder ${pt(X)}!</b><p>${pt(X)} por ${X > 1 ? `${X} defeitos` : '1 defeito'} a mais. ${s.pts >= X ? `Você tem ${s.pts} e fica com ${s.pts - X}.` : `Você fica devendo ${pt(X - s.pts)}: sai do próximo ponto que ganhar.`}</p><button class="link" data-a="ctDoa" data-v="-1">${X > 1 ? 'Tirar um extra' : 'Desistir e não perder nada'}</button></div>` : '';
  const mais = X < s.pode ? `<button class="ctdoa" data-key="dm" data-a="ctDoa" data-v="1"><b>+1 defeito</b><span>Você perde 1 ponto</span></button>` : '';
  return main('red', key + p.f, `${cron()}<h1 class="big q">Estrague este par!</h1><div class="ctalvo" data-key="al">${pret(p)}<p><b>${esc(p.nome)}</b>, o par de ${nomeF(p.f)}.<small>${p.boas.map(esc).join('. ')}.</small></p></div><p class="note" data-key="nr">Escolha ${CT_SUJA + X} defeitos.</p><div class="ctmao ruim">${p.ruins.map((t, i) => `<button data-key="r${esc(t)}" data-a="ctSuja" data-v="${i}" aria-pressed="${S.ctR.includes(t)}" style="--i:${i}">${ctBand()}<b>${esc(t)}</b></button>`).join('')}</div>${doa}${mais}`, btn('ctSabota', F > 0 ? `Escolha mais ${F}` : X ? `Colar ${CT_SUJA + X} e perder ${pt(X)}` : 'Colar os defeitos', F > 0 ? 'disabled' : '') + force('Seguir sem esperar'));
}
function ctDesfile() {
  const s = S.st, eu = s.on === s.me, sol = s.sol === s.me, key = rkey('kD') + s.di, p = s.ficha, q = Object.values(s.reac), am = q.filter((v) => v === 'a').length, fl = q.length - am, meu = s.reac[s.me];
  const t = !s.passo ? eu ? 'Venda o seu par!' : `${nomeF(s.on)} apresenta` : eu ? 'Explique tudo isso!' : 'Eita! E agora?';
  const cta = eu ? btn('ctAnda', s.passo ? s.di + 1 < s.total ? 'Próximo par' : 'Terminar' : 'Pronto, revelar os defeitos') : s.fora ? '' : `<div class="ctreac" data-key="rc"><button data-a="ctReac" data-v="a" aria-pressed="${meu === 'a'}">${ctCora()}<b data-key="a${am}">${am || ''}</b></button><button data-a="ctReac" data-v="f" aria-pressed="${meu === 'f'}">${ctBand()}<b data-key="f${fl}">${fl || ''}</b></button></div>`;
  return main(s.passo ? 'red' : 'pink', key, `${cron()}<h1 class="big q" data-key="t${s.passo}${eu}">${t}</h1>${ctFicha(p, { h: s.passo ? 'susto' : 'pisca', cls: s.passo ? 'abala' : 'entra', k: s.passo })}<p class="lead mid" data-key="dz${s.passo}">${eu ? s.passo ? 'Em voz alta: por que isso não é tão ruim assim?' : 'Em voz alta: exagere, invente, faça propaganda!' : `Par ${s.di + 1} de ${s.total}. ${sol ? 'Você decide no final.' : 'Ouçam e reajam.'}`}</p>`, cta + (eu ? '' : force(s.passo ? 'Próximo par' : 'Revelar os defeitos')), 'gogo');
}
function ctEscolhe() {
  const s = S.st, key = rkey('kE'), sol = s.sol === s.me;
  if (s.fora) return outside(key);
  if (sol && s.bloq) return main('green', key + 'fim', `${cron()}<h1 class="big q">Match e block feitos!</h1><div class="cvoo">${pret(s.fichas.find((f) => f.f === s.match), 'amor')}${[0, 1, 2, 3].map((i) => ctCora('sobe', `--i:${i}`)).join('')}</div><p class="lead mid">Faça mistério. A mesa está terminando de apostar.</p>`, force('Revelar agora'));
  if (!sol && s.apostaB) return main('sky', key + 'ok', `${cron()}<h1 class="big q">${nomeF(s.sol)} está pensando…</h1><div class="cvoo">${orn(P(s.sol))}${[0, 1, 2, 3].map((i) => ctCora('sobe', `--i:${i}`)).join('')}</div><p class="lead mid">Seu palpite: match com <b>${esc(s.fichas.find((f) => f.f === s.aposta).nome)}</b> e block em <b>${esc(s.fichas.find((f) => f.f === s.apostaB).nome)}</b>.</p>`, force('Revelar sem esperar'));
  const m1 = sol ? s.match : s.aposta, t = !sol ? m1 ? 'E quem leva block?' : `Quem ${nomeF(s.sol)} vai escolher?` : s.match ? 'Agora bloqueie um!' : 'Quem leva o seu coração?';
  return main(m1 ? 'red' : 'pink', key + (m1 ? 'b' : ''), `${cron()}<h1 class="big q">${t}</h1>${sol ? '' : '<p class="note">Acertar vale 1. Pode apostar no seu.</p>'}<div class="ctlista">${s.fichas.map((p) => ctMini(p, 'ctEscolhe', m1 === p.f ? 'sim fora' : '')).join('')}</div>`, sol ? '' : force('Revelar sem esperar'));
}
function ctMatch() {
  const s = S.st, key = rkey('kX'), p = s.fichas.find((f) => f.f === s.match), b = s.fichas.find((f) => f.f === s.bloq), certos = Object.keys(s.apostas).filter((i) => s.apostas[i] === s.match), certosB = Object.keys(s.apostasB).filter((i) => s.apostasB[i] === s.bloq);
  if (S.suspense) return main('night', key + 's', `<div class="ctgira"><h1 class="big">Será que…</h1><div class="roleta" style="--n:${s.fichas.length}">${s.fichas.map((f, i) => `<i style="--i:${i}">${pret(f, 'pisca')}</i>`).join('')}</div>${ctCora('bate2')}</div>`);
  const chuva = Array.from({ length: 12 }, (_, i) => ctCora('cai', `--i:${i};left:${(i * 37) % 96}%;width:${18 + (i * 7) % 20}px`)).join('');
  return main('pink', key, `<div class="ctchuva" aria-hidden="true">${chuva}</div><div class="stage tight"><h1 class="big pop ctdeu">Deu match!</h1><div class="ctcasal"><i class="cte">${orn(P(s.sol))}</i>${ctCora('bate2')}<i class="ctd">${pret(p, 'amor')}</i></div><p class="lead"><b>${nomeF(s.sol)} e ${esc(p.nome)}</b>, mesmo sabendo de tudo isto:</p><ul class="ctsabia">${p.flag.map((t) => `<li>${ctBand()}${esc(t)}</li>`).join('')}</ul><p class="note mid">${nomeF(s.match)} é o cupido da rodada: +3.</p></div>
    <div class="ctdepois" data-key="dp"><small>Um mês depois…</small><b>${esc(s.depois)}</b></div>
    ${b ? `<div class="ctbloq" data-key="bq">${pret(b, 'susto')}<p><b>${esc(b.nome)} levou block!</b> A culpa é de ${nomeF(b.sab)}: +2 pela sabotagem.</p></div>` : ''}${Object.keys(s.pago).length ? `<p class="note mid">${Object.entries(s.pago).map(([i, n]) => `${you(i)} doou ${n} ponto${n > 1 ? 's' : ''} por ${n > 1 ? 'defeitos' : 'defeito'} a mais: −${n}.`).join(' ')}</p>` : ''}${Object.keys(s.deve).length ? `<p class="note mid">${Object.entries(s.deve).map(([i, n]) => `${you(i)} está devendo ${n} ponto${n > 1 ? 's' : ''}.`).join(' ')}</p>` : ''}${certos.length ? `<p class="note mid">Acertaram o match (+1): ${certos.map(you).join(', ')}.</p>` : ''}${certosB.length ? `<p class="note mid">Acertaram o block (+1): ${certosB.map(you).join(', ')}.</p>` : ''}${prendaCard()}<h2>Placar</h2>${scores()}`, onward(), 'result');
}
function ctOptions(R) {
  const dez = S.st.cfg.ctModo === 'dez'; if (dez) R = '';
  return `<h2>Como vai ser?</h2><div class="modes chips" role="group">${[['cupido', 'Cupidos'], ['dez', 'É um 10, mas…']].map(([v, t]) => `<button data-key="cm${v}" data-a="opta" data-k="ctModo" data-v="${v}" aria-pressed="${(S.st.cfg.ctModo || 'cupido') === v}" ${isHost() ? '' : 'disabled'}>${t}</button>`).join('')}</div><ul class="cfg">${R}</ul><p class="note">${dez ? `Uma pessoa monta o crush perfeito. O resto escreve em segredo um “mas…”, e ela diz qual destrói mais. São ${S.st.players.length} rodadas, uma para cada pessoa.` : 'Fica melhor com 4 pessoas ou mais. Cada rodada tem uma pessoa solteira diferente, e é ela quem escolhe se quer conhecer homens, mulheres ou tanto faz.'}</p>`;
}

/* ---------- É um 10, mas… ---------- */
const primeiraL = (t) => t ? t[0].toUpperCase() + t.slice(1) : '';
const dzMin = (t) => /^\p{Lu}(?!\p{Lu})/u.test(t) ? t[0].toLowerCase() + t.slice(1) : t; // “mas mora com três ex”
const dzNota = (n, cls = '') => `<b class="dznota ${cls}" data-key="n${n}">${n}</b>`;
const dzFicha = (s, o = {}) => `<div class="dzfi" data-key="dzf">${dzNota(o.nota ?? 10, o.nota === undefined ? '' : 'caiu')}${ctFicha({ f: 'dz', ...s.crush, boas: s.boas }, { h: o.h || 'pisca', cls: o.cls || 'baixa', k: o.k || '' })}</div>`;
function dzMonta() {
  const s = S.st, key = rkey('zM');
  if (s.fora) return outside(key);
  if (s.sol !== s.me) return main('yellow', key + 'e', `${cron()}<h1 class="big q">${nomeF(s.sol)} está montando o crush perfeito</h1><div class="cvoo">${orn(P(s.sol))}${[0, 1, 2, 3].map((i) => ctCora('sobe', `--i:${i}`)).join('')}</div><p class="lead mid">Vai ser um 10. Já pense no que acaba com tudo.</p>`, force('Seguir sem esperar'));
  if (S.dzK !== key) { S.dzK = key; S.dzP = []; }
  const n = S.dzP.length;
  return main('pink', key, `${cron()}<h1 class="big q">Monte ${s.gen === 'f' ? 'a sua mulher 10' : s.gen === 'm' ? 'o seu homem 10' : 'o seu 10'}</h1>${ctRaro(s.raro)}${ctMuda()}<p class="note">Escolha ${DZ_QUER} qualidades.</p><div class="ctmao">${s.oito.map((t, i) => `<button data-key="c${esc(t)}" data-a="dzPega" data-v="${i}" aria-pressed="${S.dzP.includes(t)}" style="--i:${i}">${ctCora()}<b>${esc(t)}</b></button>`).join('')}</div>`, btn('dzMonta', n < DZ_QUER ? `Escolha mais ${DZ_QUER - n}` : 'Este é o meu 10', n < DZ_QUER ? 'disabled' : ''));
}
function dzMas() {
  const s = S.st, key = rkey('zS');
  if (s.fora) return outside(key);
  if (s.sol === s.me) return main('pink', key + 'd', `${cron()}<h1 class="big q">O seu 10 está pronto</h1>${dzFicha(s, { h: 'amor' })}<p class="lead mid">Estão tentando destruir. ${missing()}</p>`, force('Seguir sem esperar'));
  const prontos = `<div class="ctmao ruim">${s.minhas.map((t, i) => s.said?.includes(t) ? '' : `<button data-key="r${esc(t)}" data-a="dzPronto" data-v="${i}" style="--i:${i}">${ctBand()}<b>${esc(t)}</b></button>`).join('')}</div>`;
  if (s.mais) return main('red', key + 'm', `${cron()}<h1 class="big q">Quer mandar mais um?</h1><blockquote class="fala">${esc(s.said[0])}</blockquote><form data-f="dzMas" class="form" id="zf"><label for="zt">E ainda por cima…</label><input id="zt" maxlength="90" autocomplete="off" autocapitalize="none" enterkeyhint="done" placeholder="ronca em inglês"></form><h2>Ou use um pronto</h2>${prontos}`, `<button class="btn" form="zf">Mandar mais um</button>${btn('dzBasta', 'Só esse já destrói').replace('class="btn', 'class="btn alt')}`);
  if (s.said) return main('red', key + 'ok', `${cron()}<h1 class="big q">É um 10, mas…</h1>${s.said.map((t) => `<blockquote class="fala">${esc(t)}</blockquote>`).join('')}<p class="lead">${missing()} Não entregue que é seu.</p>${crowd(inPlay())}`, force('Seguir sem esperar'));
  return main('red', key, `${cron()}<h1 class="big q">O 10 de ${nomeF(s.sol)}, mas…</h1>${dzFicha(s)}<form data-f="dzMas" class="form" id="zf">${s.lado ? `<div class="dzlado" data-key="ld"><small>O seu assunto é</small><b>${esc(s.lado)}</b><p>Cada pessoa recebeu um diferente. Descubra o que irrita ${nomeF(s.sol)} por aí.</p></div>` : ''}<label for="zt">O que destrói para ${nomeF(s.sol)}?</label><input id="zt" maxlength="90" autocomplete="off" autocapitalize="none" enterkeyhint="done" placeholder="mora com três ex"></form><h2>Travou? Use um pronto</h2>${prontos}`, `<button class="btn" form="zf">Destruir</button>${force('Seguir sem esperar')}`);
}
function dzVota() {
  const s = S.st, key = rkey('zV'), sol = s.sol === s.me;
  if (s.fora) return outside(key);
  if (sol && s.nota !== null && s.nota !== undefined) return main('green', key + 'fim', `${cron()}<h1 class="big q">Nota dada!</h1>${dzFicha(s, { nota: s.nota, h: 'susto' })}<p class="lead mid">Faça mistério. A mesa está terminando de apostar.</p>`, force('Revelar agora'));
  if (sol && s.pior !== null) return main('red', key + 'n', `${cron()}<h1 class="big q">Era um 10. Virou quanto?</h1><blockquote class="fala">Mas ${esc(dzMin(s.opts[s.pior].t))}</blockquote><div class="quantos onze dez">${Array.from({ length: 10 }, (_, i) => `<button data-a="dzNota" data-v="${i}">${i}</button>`).join('')}</div>`);
  if (!sol && s.my !== null) return main('sky', key + 'ok', `${cron()}<h1 class="big q">Seu palpite</h1><blockquote class="fala">${esc(s.opts[s.my].t)}</blockquote><p class="lead">${nomeF(s.sol)} está decidindo o que destrói mais.</p>${crowd(inPlay())}`, force('Revelar sem esperar'));
  return main(sol ? 'red' : 'sky', key, `${cron()}<h1 class="big q">${sol ? 'O que destrói mais?' : `O que destrói mais para ${nomeF(s.sol)}?`}</h1><p class="note">${sol ? 'Leia todos em voz alta, com “é um 10, mas…”. Não conte qual você escolheu: a mesa está apostando.' : 'Acertou, 1 ponto. No seu não vale.'}</p><div class="ctmao ruim">${s.opts.map((o, i) => `<button data-key="o${i}" data-a="dzVota" data-v="${i}" style="--i:${i}" ${o.own ? 'disabled' : ''}>${ctBand()}<b>${o.lado ? `<small>${esc(primeiraL(o.lado))}</small>` : ''}${esc(o.t)}${o.own ? ' (o seu)' : ''}</b></button>`).join('')}</div>`, force('Revelar sem esperar'));
}
function dzFim() {
  const s = S.st, key = rkey('zF'), o = s.opts[s.pior], certos = Object.keys(s.apostas).filter((i) => s.apostas[i] === s.pior);
  if (S.suspense) return main('night', key + 's', `<div class="stage">${dzNota(10, 'treme')}<h1 class="big">É um 10, mas…</h1></div>`);
  return main('red', key, `<h1 class="big q">Mas ${esc(dzMin(o.t))}</h1>${dzFicha(s, { nota: s.nota, h: 'susto', cls: 'abala' })}<p class="lead mid">Para ${nomeF(s.sol).replace('Você', 'você')}, caiu de 10 para ${s.nota}. Quem destruiu: <b>${nomeF(o.by)}</b>, +3.</p>${certos.length ? `<p class="note mid">${certos.map(you).join(', ')} ${certos.length > 1 ? 'sabiam' : 'sabia'} que era esse: +1. ${nomeF(s.sol)} também ganha 1, por ser fácil de ler.</p>` : '<p class="note mid">Ninguém adivinhou.</p>'}
    ${prendaCard()}<h2>Os outros “mas…”</h2><ul class="lorotas">${s.opts.map((q, i) => i === s.pior ? '' : `<li style="--i:${i}"><b>${esc(q.t)}</b><p>De ${q.by === s.me ? 'você' : esc(P(q.by).name)}.</p></li>`).join('')}</ul><h2>Placar</h2>${scores()}`, onward(), 'result');
}
NEW_FORMS.dzMas = (f) => { const el = $('#zt', f), text = el.value.trim(); if (!text) return need(el, 'Escreva o defeito.'); el.blur(); tell({ t: 'dzMas', text }); };

Object.assign(NEW_SCREENS, { ct_idade: ctIdade, ct_monta: ctMonta, ct_sabota: ctSabota, ct_desfile: ctDesfile, ct_escolhe: ctEscolhe, ct_match: ctMatch, dz_monta: dzMonta, dz_mas: dzMas, dz_vota: dzVota, dz_fim: dzFim });
Object.assign(NEW_ACTS, {
  ctGosta(d) { buzz(14); tell({ t: 'ctIdade', par: d.v }); },
  ctMuda() { S.ctM = !S.ctM; },
  ctPar(d) { buzz(14); S.ctM = false; S.dzP = []; S.ctP = []; tell({ t: 'ctPar', par: d.v }); },
  ctIdade(d) { buzz(14); tell({ t: 'ctIdade', v: d.v }); },
  ctQuero(d) { buzz(12); tell({ t: 'ctQuero', [d.k]: d.v }); },
  ctPega(d) { buzz(10); const t = S.st.mao[d.v], l = S.ctP ||= [], i = l.indexOf(t); if (i >= 0) l.splice(i, 1); else { if (l.length >= CT_QUER) l.shift(); l.push(t); } },
  ctDoa(d) { buzz(20); S.ctX = Math.max(0, Math.min(S.st.pode, S.ctX + Number(d.v))); S.ctR.length = Math.min(S.ctR.length, CT_SUJA + S.ctX); },
  ctSuja(d) { buzz(10); const t = S.st.meus?.[0]?.ruins[d.v], l = S.ctR ||= [], i = l.indexOf(t); if (!t) return; if (i >= 0) l.splice(i, 1); else { if (l.length >= CT_SUJA + S.ctX) l.shift(); l.push(t); } },
  dzBasta() { buzz(14); tell({ t: 'dzMas', fim: 1 }); },
  ctMonta() { buzz(20); tell({ t: 'ctMonta', l: S.ctP }); },
  ctTroca() { buzz(14); tell({ t: 'ctTroca' }); },
  ctSabota(d) { buzz([30, 30, 60]); const p = S.st.meus?.[0]; if (p) tell({ t: 'ctSabota', f: p.f, l: S.ctR, paga: S.ctX }); },
  dzPega(d) { buzz(10); const t = S.st.oito[d.v], l = S.dzP, i = l.indexOf(t); if (i >= 0) l.splice(i, 1); else { if (l.length >= DZ_QUER) l.shift(); l.push(t); } },
  dzMonta() { buzz(20); tell({ t: 'dzMonta', l: S.dzP.filter((t) => S.st.oito.includes(t)) }); },
  dzPronto(d) { buzz([30, 30, 60]); tell({ t: 'dzMas', v: Number(d.v) }); },
  dzVota(d) { buzz([20, 40, 20]); tell({ t: 'dzVota', v: Number(d.v) }); },
  dzNota(d) { buzz([30, 30, 60]); tell({ t: 'dzVota', nota: Number(d.v) }); },
  ctAnda() { buzz(16); tell({ t: 'ctAnda', at: S.st.di * 2 + S.st.passo }); },
  ctReac(d) { buzz(d.v === 'a' ? 12 : [10, 30, 10]); tell({ t: 'ctReac', v: d.v }); },
  ctEscolhe(d) { buzz([20, 40, 20]); tell({ t: 'ctEscolhe', f: d.v }); },
});
Object.assign(NEW_GAMES, {
  contatinho: {
    name: 'Contatinho', line: 'Arrume um par para a sua amiga. E estrague o das outras.', art: `<svg viewBox="0 0 64 64" aria-hidden="true"><g transform="translate(2 6) scale(.52)">${pretG({ s: 34 + 210 * 2, g: 'f' }, 'amor')}</g><g transform="translate(34 30) scale(.5)"><path d="M12 6v54" ${cs(8)}/><path d="M14 8q11-7 21 0t19 0v25q-9 7-19 0t-21 0z" fill="#d3202a" ${cs(5)}/></g></svg>`,
    how: ['No começo, cada um diz se tem 18 anos ou mais e quem quer conhecer: homens, mulheres ou os dois. Só quem tem 18 fica solteiro; os outros são cupidos.', 'Homens e mulheres jogam juntos. Quando a pessoa solteira quer conhecer mulheres, só saem mulheres, com qualidades e defeitos de mulher. Com homens é igual.', 'A cada rodada, uma pessoa está solteira e diz o que quer hoje. O resto da mesa vira cupido.', 'Cada cupido escolhe 4 qualidades para montar o par dos sonhos dela. Depois, outra pessoa cola duas bandeiras vermelhas nesse par: defeitos terríveis. Dá para colar até 2 a mais, mas cada um custa 1 ponto. Quem está com zero fica devendo, e sai do próximo ganho.', 'No desfile, cada cupido vende o seu par em voz alta. Aí os defeitos aparecem, e é preciso explicar na hora.', 'A pessoa solteira escolhe um match e bloqueia outro. Os cupidos apostam nos dois, e podem apostar no próprio par. No fim, descubra o que aconteceu um mês depois. Com 7 pessoas ou mais, alguns só sabotam.', 'De vez em quando sai um par raro: alguém com mais de 55 anos, um vampiro, uma múmia... Ele tem qualidades e defeitos que ninguém mais tem.', 'No modo “É um 10, mas…”, uma pessoa monta o crush perfeito e cada um escreve em segredo até dois defeitos (um só, com mais de 6 pessoas). Ela diz qual destrói mais, e a mesa tenta adivinhar.'],
    pts: 'O cupido do match ganha 3. Quem colou os defeitos no par bloqueado ganha 2. Quem adivinha o match ganha 1, e quem adivinha o block ganha mais 1. Cada defeito a mais custa 1 ponto de quem colou. No “É um 10, mas…”, o pior defeito vale 3 e o palpite certo vale 1. Se alguém acertar o palpite, quem montou o crush também ganha 1.',
  },
});
NEW_PAYS.contatinho = 'o cupido do par que levou block. No “É um 10, mas…”, alguém que não pontuou.';
const tPret = (s, g, x, y, w, h) => `<svg x="${x}" y="${y}" width="${w}" height="${w * 1.15}" viewBox="0 -4 120 138">${pretG({ s, g }, h)}</svg>`, tCor = (x, y, w) => `<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 0 60 56">${ctCora().replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`, tBan = (x, y, w) => `<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 0 60 64">${ctBand().replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
NEW_TUT.contatinho = (c, cfg) => cfg.ctModo === 'dez' ? [
  ['pink', 'Uma pessoa monta o crush perfeito: um 10!', `${tPret(1241, 'm', 92, 0, 136, 'pisca')}${tPop(500, tPts(252, 40, '10'))}${['Cozinha bem', 'Tem barquinho'].map((t, i) => tPop(800 + i * 400, tBox(30, 168 + i * 62, 260, 52, '#fff', 14) + tCor(42, 177 + i * 62, 34) + tText(t, 180, 203 + i * 62, 25))).join('')}`],
  ['red', 'Os outros escrevem: “mas…”', `${tPret(1241, 'm', 112, 0, 96, 'susto')}${tPop(500, tCard(160, 116, 270, 'Fala com planta'))}${tPop(900, tCard(160, 170, 270, 'Mora com três ex'))}${tRow(c.slice(1).concat(c[0]))}`],
  ['yellow', 'Ela diz qual destrói mais. A mesa adivinha.', `${tDoll(c[0], 100, 0, 120)}${tG('tpress', 900, tBox(24, 142, 272, 50, '#ffc83d', 14) + tText('Mora com três ex', 160, 176, 26))}${[1, 2, 3].map((k, i) => tDoll(c[k], 22 + i * 102, 220, 70) + tPop(1400 + i * 200, tCard(60 + i * 102, 200, 40, '?'))).join('')}`],
  ['green', 'O pior defeito vale 3. Palpite certo, 1.', `${tG('thop', 400, tDoll(c[1], 30, 90, 130))}${tPop(900, tPts(166, 90, '+3'))}${tDoll(c[2], 200, 130, 96)}${tPop(1400, tPts(292, 130, '+1'))}`],
] : [
  ['pink', 'Alguém está solteiro. Os outros são cupidos.', `${tDoll(c[0], 95, 6, 130)}${tPop(500, tCor(212, 0, 60))}${tPop(800, tCor(48, 24, 46))}${tRow(c)}`],
  ['yellow', 'Escolha 4 qualidades para o par dos sonhos.', `${tPret(1241, 'm', 104, 0, 112, 'pisca')}${['Cozinha bem', 'Tem barquinho'].map((t, i) => tPop(500 + i * 400, tBox(30, 142 + i * 66, 260, 54, '#fff', 14) + tCor(42, 152 + i * 66, 34) + tText(t, 180, 178 + i * 66, 25))).join('')}`],
  ['red', 'Outra pessoa cola 2 defeitos terríveis nele.', `${tPret(1241, 'm', 104, 0, 112, 'susto')}${tPop(700, tBox(20, 150, 280, 84, '#fff', 14) + tBan(30, 162, 56) + tText('Mora com', 190, 184, 27) + tText('três ex', 190, 218, 27))}`],
  ['green', 'Defenda o seu par. O match vale 3!', `${tG('thop', 400, tDoll(c[1], 6, 110, 124))}${tPop(300, tSay(160, 8, 300, 'Os três são legais!', 70).replace('font-size="28"', 'font-size="26"'))}${tPret(1241, 'm', 176, 120, 110, 'amor')}${tPop(1300, tPts(150, 260, '+3'))}`],
];
