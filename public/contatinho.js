'use strict';
/* Contatinho: telas, pretendentes e animações. Regras em contatinho.js (raiz). */
NEW_RESULTS.push('ct_match');
const CT_PELE = ['#f7cfae', '#e8b48a', '#c98a5b', '#9a623a', '#6b4128'], CT_CAB = ['#2b1a14', '#5b3420', '#a8643a', '#e3b04b', '#b03a2e', '#6d5bd0'], CT_ROUPA = ['#d3202a', '#3f8fd6', '#2f9a4f', '#ff9f2e', '#e58ad0', '#5b4bb7', '#fff'];
function pretG(p, h = '') { // cada pretendente nasce de um número: pele, cabelo, roupa e acessório; h = '' | 'pisca' | 'susto' | 'amor'
  const d = (n, k) => Math.floor(p.s / k) % n, pele = CT_PELE[d(5, 1)], cab = CT_CAB[d(6, 5)], roupa = CT_ROUPA[d(7, 30)], st = d(5, 210), ac = d(6, 1050), f = p.g === 'f';
  const tras = f ? ['<path d="M28 58Q24 18 60 16t32 42l6 44q-20 12-34 4H56q-16 8-34-4z"', '<path d="M30 56Q26 20 60 18t30 38l4 24q-10 8-18 2H44q-8 6-18-2z"', '<circle cx="24" cy="52" r="18"/><circle cx="96" cy="52" r="18"', '<path d="M84 26q34 4 24 58-10 8-14-4 4-30-14-40z"', '<path d="M22 62q-8-50 38-50t38 50q6 24-8 30H30q-14-6-8-30z"'][st] : ['', '', '<path d="M30 60q-6-44 30-44t30 44l2 22q-8 4-12-2H40q-4 6-12 2z"', '', '<circle cx="60" cy="14" r="13"'][st];
  const topo = f ? '<path d="M32 56Q30 20 60 20t28 36Q80 38 64 36 48 52 32 56z"' : ['<path d="M31 52q-4-34 29-34t29 34q-6-12-14-14-20 4-32-2-8 6-12 16z"', '<path d="M30 48q2-14-4-20 12 2 14-10 8 8 20-4 6 8 18 2 0 12 14 14-6 8-3 18-8-14-30-14T30 48z"', '<path d="M31 54Q28 18 60 18t29 36q-10-18-29-18T31 54z"', '<path d="M34 38q26-12 52 0l-2 8q-24-10-48 0z"', '<path d="M31 50q0-30 29-30t29 30q-14-12-29-12T31 50z"'][st];
  const c = (path) => path ? `${path} fill="${cab}" ${cs()}/>` : '', ol = h === 'susto' ? 4.6 : 3.8;
  const olho = (x) => h === 'amor' ? `<path d="M${x} 66q-9-7-5-12 4-3 5 2 1-5 5-2 4 5-5 12z" fill="#d3202a" ${cs(2)}/>` : h === 'pisca' && x > 60 ? `<path d="M${x - 6} 60q6 6 12 0" fill="none" ${cs(3.5)}/>` : `<ellipse class="polho" cx="${x}" cy="59" rx="${ol}" ry="${ol + 1.4}" fill="${CI}"/>${f ? `<path d="M${x + (x > 60 ? 4 : -4)} 55l${x > 60 ? 5 : -5}-4" ${cs(3)}/>` : ''}`;
  const boca = h === 'susto' ? `<ellipse cx="60" cy="79" rx="7" ry="8" fill="${CI}"/>` : h === 'amor' ? `<path d="M48 74q12 16 24 0z" fill="#d3202a" ${cs(3)}/>` : `<path d="M50 75q10 9 20 0" fill="none" ${cs(3.5)}/>`;
  const barba = !f && d(3, 6300) === 0 ? `<path d="M34 66q4 34 26 34t26-34q-6 8-12 4-14-6-28 0-6 4-12-4z" fill="${cab}" ${cs(3)}/>` : !f && d(3, 6300) === 1 ? `<path d="M60 70q-8-6-17 2 9 5 17 1 8 4 17-1-9-8-17-2z" fill="${cab}" ${cs(2.5)}/>` : '';
  const acc = [`<g fill="none" ${cs(3.5)}><circle cx="48" cy="59" r="10"/><circle cx="72" cy="59" r="10"/><path d="M58 59h4"/></g>`, `<path d="M36 50h22l-2 16q-14 4-18-4zM62 50h22l-2 12q-6 8-18 4z" fill="${CI}" ${cs(3)}/>`, `<path d="M34 34l4-20 12 10L60 8l10 16 12-10 4 20z" fill="#ffc83d" ${cs()}/>`, `<path d="M32 38q0-24 28-24t28 24z" fill="${roupa === '#fff' ? '#3f8fd6' : roupa}" ${cs()}/><path d="M60 38h44" ${cs(7)}/>`, `<g fill="#d3202a" ${cs(2.5)}><circle cx="88" cy="36" r="6"/><circle cx="96" cy="30" r="6"/><circle cx="98" cy="40" r="6"/></g><circle cx="94" cy="35" r="4" fill="#ffc83d"/>`, ''][ac];
  return `<g class="pcorpo">${c(tras)}<path d="M14 132q2-34 34-34h24q32 0 34 34z" fill="${roupa}" ${cs()}/>${d(2, 18900) ? '<path d="M50 98l10 14 10-14" fill="#fff" ' + cs(3) + '/>' : `<path d="M60 104v24" ${cs(3)}/>`}<path d="M50 86h20v14q-10 8-20 0z" fill="${pele}" ${cs(3.5)}/><circle cx="31" cy="62" r="6" fill="${pele}" ${cs(3.5)}/><circle cx="89" cy="62" r="6" fill="${pele}" ${cs(3.5)}/><path d="M32 52q0-26 28-26t28 26v12q0 28-28 28T32 64z" fill="${pele}" ${cs()}/><circle cx="42" cy="72" r="5" fill="#ff7d8a" opacity=".5"/><circle cx="78" cy="72" r="5" fill="#ff7d8a" opacity=".5"/>${barba}${c(topo)}${ac === 1 && h ? '' : ''}${ac === 1 && h !== 'amor' ? '' : ''}${olho(48)}${olho(72)}${ac === 1 && h ? '' : acc}${boca}</g>`;
}
const pret = (p, h = '', cls = '') => `<svg class="pret ${h} ${cls}" viewBox="0 -4 120 138" aria-hidden="true">${pretG(p, h)}</svg>`;
const ctCora = (cls = '', st = '') => `<svg class="cora ${cls}" style="${st}" viewBox="0 0 60 56" aria-hidden="true"><path d="M30 50Q4 32 6 17 9 4 20 5q8 1 10 10 2-9 10-10 11-1 14 12 2 15-24 33z" fill="#d3202a" ${cs(4.500)}/><path d="M15 17q1-5 6-5" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>`;
const ctBand = (cls = '') => `<svg class="bandv ${cls}" viewBox="0 0 60 64" aria-hidden="true"><path d="M12 6v54" ${cs(8)}/><path d="M12 6v54" stroke="#e6dcc3" stroke-width="3" stroke-linecap="round"/><path class="pano" d="M14 8q11-7 21 0t19 0v25q-9 7-19 0t-21 0z" fill="#d3202a" ${cs(4)}/></svg>`;
const ctCupido = `<svg class="cupi" viewBox="0 0 120 110" aria-hidden="true"><g class="asa"><path d="M36 58Q2 50 6 26q16 0 34 20zM84 58q34-8 30-32-16 0-34 20z" fill="#fff" ${cs()}/></g><circle cx="60" cy="42" r="26" fill="#f7cfae" ${cs()}/><path d="M34 36q0-28 26-26t26 26q-8-8-14-4-6-8-14 0-8-6-12 2-6-4-12 2z" fill="#e3b04b" ${cs()}/><circle cx="51" cy="44" r="3.500" fill="${CI}"/><path d="M64 45q5-5 10 0M52 54q8 7 16 0" fill="none" ${cs(3.500)}/><path d="M42 66h36l4 34H38z" fill="#ff9dba" ${cs()}/><path d="M92 60q18 20 0 42M92 60v42" fill="none" ${cs()}/><path d="M70 81h40l-7-6m7 6l-7 6" fill="none" ${cs(4)}/></svg>`;
const ela = (i) => P(i).g === 'f' ? 'ela' : 'ele', solt = (i) => P(i).g === 'f' ? 'solteira' : 'solteiro';

/* a ficha do pretendente, com cara de aplicativo */
function ctFicha(p, o = {}) {
  return `<article class="ctfi ${o.cls || ''}" data-key="fi${p.f}${o.k || ''}"><div class="fcapa" style="--c:${['#ffc83d', '#8fd3f5', '#a9dd7c', '#ff9dba', '#c7a8ee'][p.s % 5]}">${pret(p, o.h || '')}<div class="fnome"><b>${esc(p.nome)}, ${p.idade}</b><small>a ${p.km} km de você. ${esc(p.bio)}</small></div></div>
    <ul class="fboas">${p.boas.map((t, i) => `<li style="--i:${i}"><i>${ctCora()}</i>${esc(t)}</li>`).join('')}</ul>${p.flag ? `<div class="fflag" data-key="ff${p.f}">${ctBand()}<b>${esc(p.flag)}</b></div>` : ''}</article>`;
}
const ctMini = (p, a, d = '') => `<button class="fmini ${d}" data-key="m${p.f}" data-a="${a}" data-v="${p.f}" ${/fora/.test(d) ? 'disabled' : ''}>${pret(p, d.includes('sim') ? 'amor' : '')}<span><b>${esc(p.nome)}</b><small class="b">${p.boas.map(esc).join('. ')}.</small><small class="r">${ctBand()}${esc(p.flag)}</small></span></button>`;
const ctQuer = () => S.st.quer ? `<p class="ctquer" data-key="qr">${ctCora()}<span>Hoje ${S.st.sol === S.st.me ? 'você' : nomeF(S.st.sol)} quer: <b>${esc(S.st.quer.toLowerCase())}</b></span></p>` : '';

function ctMonta() {
  const s = S.st, key = rkey('kM'), sol = s.sol === s.me;
  if (s.fora) return outside(key);
  if (sol) {
    if (s.quer && s.par) return main('pink', key + 'e', `${cron()}<h1 class="big q">Os cupidos estão trabalhando</h1><div class="cvoo">${ctCupido}${[0, 1, 2, 3].map((i) => ctCora('sobe', `--i:${i}`)).join('')}</div>${ctQuer()}<p class="lead mid">${missing()}</p>`, force('Seguir sem esperar'));
    return main('pink', key, `${cron()}<h1 class="big q">Hoje você está ${solt(s.me)}!</h1><h2>O que você quer?</h2><div class="modes chips ctl">${s.climaS.map((t) => `<button data-a="ctQuero" data-k="quer" data-v="${esc(t)}" aria-pressed="${s.quer === t}">${esc(t)}</button>`).join('')}</div><h2>Quem você quer conhecer?</h2><div class="modes chips">${[['m', 'Homens'], ['f', 'Mulheres'], ['mix', 'Tanto faz']].map(([v, t]) => `<button data-a="ctQuero" data-k="par" data-v="${v}" aria-pressed="${s.par === v}">${t}</button>`).join('')}</div>`, `<p class="waiting">${s.quer ? 'Agora escolha quem quer conhecer' : 'Escolha para os cupidos saberem'}</p>`);
  }
  if (!s.mao || s.escolhi) return main('yellow', key + 'ok', `${cron()}<h1 class="big q">${s.mao ? 'Par enviado!' : 'Você vai sabotar!'}</h1><div class="cvoo">${ctCupido}${[0, 1, 2].map((i) => ctCora('sobe', `--i:${i}`)).join('')}</div><p class="lead mid">${s.mao ? missing() : 'Espere os pares ficarem prontos. Aí você escolhe um defeito terrível.'}</p>${ctQuer()}`, force('Seguir sem esperar'));
  if (S.ctK !== key + s.trocou) { S.ctK = key + s.trocou; S.ctP = []; }
  const n = S.ctP.length;
  return main('yellow', key, `${cron()}<h1 class="big q">Monte o par de ${nomeF(s.sol)}</h1>${ctQuer()}<p class="note" data-key="nt">Escolha 2 qualidades.</p><div class="ctmao">${s.mao.map((t, i) => `<button data-key="c${esc(t)}" data-a="ctPega" data-v="${i}" aria-pressed="${S.ctP.includes(t)}" style="--i:${i}">${ctCora()}<b>${esc(t)}</b></button>`).join('')}</div>`, btn('ctMonta', n < 2 ? `Escolha mais ${2 - n}` : 'Mandar o par', n < 2 ? 'disabled' : '') + (s.trocou ? '' : '<button class="link" data-key="tr" data-a="ctTroca">Trocar as cartas (só uma vez)</button>'));
}
function ctSabota() {
  const s = S.st, key = rkey('kS'), p = s.meus?.[0];
  if (s.fora) return outside(key);
  if (!p) return main('red', key + 'ok', `${cron()}<h1 class="big q">${s.meu ? 'Conheça o seu par' : 'Tem sabotagem no ar…'}</h1>${s.meu ? ctFicha(s.meu, { cls: 'baixa' }) + '<p class="lead mid">Daqui a pouco você vende este partidão. Mas alguém está escolhendo um defeito…</p>' : `<div class="cvoo">${ctBand('grande')}</div><p class="lead mid">${s.sol === s.me ? 'Não olhe o celular das outras pessoas!' : missing()}</p>`}`, force('Seguir sem esperar'));
  return main('red', key + p.f, `${cron()}<h1 class="big q">Estrague este par!</h1><div class="ctalvo" data-key="al">${pret(p)}<p><b>${esc(p.nome)}</b>, o par de ${nomeF(p.f)}.<small>${p.boas.map(esc).join('. ')}.</small></p></div><div class="ctmao ruim">${p.ruins.map((t, i) => `<button data-key="r${esc(t)}" data-a="ctSabota" data-f="${p.f}" data-v="${i}" style="--i:${i}">${ctBand()}<b>${esc(t)}</b></button>`).join('')}</div>`, force('Seguir sem esperar'));
}
function ctDesfile() {
  const s = S.st, eu = s.on === s.me, sol = s.sol === s.me, key = rkey('kD') + s.di, p = s.ficha, q = Object.values(s.reac), am = q.filter((v) => v === 'a').length, fl = q.length - am, meu = s.reac[s.me];
  const t = !s.passo ? eu ? 'Venda o seu par!' : `${nomeF(s.on)} apresenta` : eu ? 'Explique isso!' : 'Eita! E agora?';
  const cta = eu ? btn('ctAnda', s.passo ? s.di + 1 < s.total ? 'Próximo par' : 'Terminar' : 'Pronto, revelar o defeito') : s.fora ? '' : `<div class="ctreac" data-key="rc"><button data-a="ctReac" data-v="a" aria-pressed="${meu === 'a'}">${ctCora()}<b data-key="a${am}">${am || ''}</b></button><button data-a="ctReac" data-v="f" aria-pressed="${meu === 'f'}">${ctBand()}<b data-key="f${fl}">${fl || ''}</b></button></div>`;
  return main(s.passo ? 'red' : 'pink', key, `${cron()}<h1 class="big q" data-key="t${s.passo}${eu}">${t}</h1>${ctFicha(p, { h: s.passo ? 'susto' : 'pisca', cls: s.passo ? 'abala' : 'entra', k: s.passo })}<p class="lead mid" data-key="dz${s.passo}">${eu ? s.passo ? 'Em voz alta: por que isso não é tão ruim assim?' : 'Em voz alta: exagere, invente, faça propaganda!' : `Par ${s.di + 1} de ${s.total}. ${sol ? 'Você decide no final.' : 'Ouçam e reajam.'}`}</p>`, cta + (eu ? '' : force(s.passo ? 'Próximo par' : 'Revelar o defeito')), 'gogo');
}
function ctEscolhe() {
  const s = S.st, key = rkey('kE'), sol = s.sol === s.me;
  if (s.fora) return outside(key);
  if (!sol && s.aposta) return main('sky', key + 'ok', `${cron()}<h1 class="big q">${nomeF(s.sol)} está pensando…</h1><div class="cvoo">${orn(P(s.sol))}${[0, 1, 2, 3].map((i) => ctCora('sobe', `--i:${i}`)).join('')}</div><p class="lead mid">Você acha que vai dar ${esc(s.fichas.find((f) => f.f === s.aposta).nome)}.</p>`, force('Revelar sem esperar'));
  const t = !sol ? `Quem ${nomeF(s.sol)} vai escolher?` : s.match ? 'Agora bloqueie um!' : 'Quem leva o seu coração?';
  return main(sol && s.match ? 'red' : 'pink', key + (s.match ? 'b' : ''), `${cron()}<h1 class="big q">${t}</h1>${sol ? '' : '<p class="note">Acertar vale 1. Não vale apostar no seu.</p>'}<div class="ctlista">${s.fichas.map((p) => ctMini(p, 'ctEscolhe', s.match === p.f ? 'sim fora' : !sol && p.f === s.me ? 'fora' : '')).join('')}</div>`, sol ? '' : force('Revelar sem esperar'));
}
function ctMatch() {
  const s = S.st, key = rkey('kX'), p = s.fichas.find((f) => f.f === s.match), b = s.fichas.find((f) => f.f === s.bloq), certos = Object.keys(s.apostas).filter((i) => s.apostas[i] === s.match);
  if (S.suspense) return main('night', key + 's', `<div class="ctgira"><h1 class="big">Será que…</h1><div class="roleta" style="--n:${s.fichas.length}">${s.fichas.map((f, i) => `<i style="--i:${i}">${pret(f, 'pisca')}</i>`).join('')}</div>${ctCora('bate2')}</div>`);
  const chuva = Array.from({ length: 12 }, (_, i) => ctCora('cai', `--i:${i};left:${(i * 37) % 96}%;width:${18 + (i * 7) % 20}px`)).join('');
  return main('pink', key, `<div class="ctchuva" aria-hidden="true">${chuva}</div><div class="stage tight"><h1 class="big pop ctdeu">Deu match!</h1><div class="ctcasal"><i class="cte">${orn(P(s.sol))}</i>${ctCora('bate2')}<i class="ctd">${pret(p, 'amor')}</i></div><p class="lead"><b>${nomeF(s.sol)} e ${esc(p.nome)}</b>, mesmo sabendo: “${esc(p.flag)}”.</p><p class="note mid">${nomeF(s.match)} é o cupido da rodada: +3.</p></div>
    <div class="ctdepois" data-key="dp"><small>Um mês depois…</small><b>${esc(s.depois)}</b></div>
    ${b ? `<div class="ctbloq" data-key="bq">${pret(b, 'susto')}<p><b>${esc(b.nome)} levou block!</b> A culpa é de ${nomeF(b.sab)}: +2 pela sabotagem.</p></div>` : ''}${certos.length ? `<p class="note mid">Acertaram a escolha: ${certos.map(you).join(', ')}.</p>` : ''}${prendaCard()}<h2>Placar</h2>${scores()}`, onward(), 'result');
}
function ctOptions(R) { return `<ul class="cfg">${R}</ul><p class="note">Fica melhor com 4 pessoas ou mais. Cada rodada tem uma pessoa solteira diferente, e é ela quem escolhe se quer conhecer homens, mulheres ou tanto faz.</p>`; }

Object.assign(NEW_SCREENS, { ct_monta: ctMonta, ct_sabota: ctSabota, ct_desfile: ctDesfile, ct_escolhe: ctEscolhe, ct_match: ctMatch });
Object.assign(NEW_ACTS, {
  ctQuero(d) { buzz(12); tell({ t: 'ctQuero', [d.k]: d.v }); },
  ctPega(d) { buzz(10); const t = S.st.mao[d.v], l = S.ctP ||= [], i = l.indexOf(t); if (i >= 0) l.splice(i, 1); else { if (l.length > 1) l.shift(); l.push(t); } },
  ctMonta() { buzz(20); tell({ t: 'ctMonta', l: S.ctP }); },
  ctTroca() { buzz(14); tell({ t: 'ctTroca' }); },
  ctSabota(d) { buzz([30, 30, 60]); const p = S.st.meus.find((o) => o.f === d.f); if (p) tell({ t: 'ctSabota', f: d.f, c: p.ruins[d.v] }); },
  ctAnda() { buzz(16); tell({ t: 'ctAnda', at: S.st.di * 2 + S.st.passo }); },
  ctReac(d) { buzz(d.v === 'a' ? 12 : [10, 30, 10]); tell({ t: 'ctReac', v: d.v }); },
  ctEscolhe(d) { buzz([20, 40, 20]); tell({ t: 'ctEscolhe', f: d.v }); },
});
Object.assign(NEW_GAMES, {
  contatinho: {
    name: 'Contatinho', line: 'Arrume um par para a sua amiga. E estrague o das outras.', art: `<svg viewBox="0 0 64 64" aria-hidden="true"><g transform="translate(2 6) scale(.52)">${pretG({ s: 34 + 210 * 2, g: 'f' }, 'amor')}</g><g transform="translate(34 30) scale(.5)"><path d="M12 6v54" ${cs(8)}/><path d="M14 8q11-7 21 0t19 0v25q-9 7-19 0t-21 0z" fill="#d3202a" ${cs(5)}/></g></svg>`,
    how: ['A cada rodada, uma pessoa está solteira e diz o que quer hoje. O resto da mesa vira cupido.', 'Cada cupido escolhe 2 qualidades para montar o par dos sonhos dela. Depois, outra pessoa cola uma bandeira vermelha nesse par: um defeito terrível.', 'No desfile, cada cupido vende o seu par em voz alta. Aí o defeito aparece, e é preciso explicar na hora.', 'A pessoa solteira escolhe um match e bloqueia outro. No fim, descubra o que aconteceu um mês depois. Com 7 pessoas ou mais, alguns só sabotam.'],
    pts: 'O cupido do match ganha 3. Quem colou o defeito no par bloqueado ganha 2. Quem adivinhou a escolha ganha 1.',
  },
});
NEW_PAYS.contatinho = 'o cupido do par que levou block.';
const tPret = (s, g, x, y, w, h) => `<svg x="${x}" y="${y}" width="${w}" height="${w * 1.15}" viewBox="0 -4 120 138">${pretG({ s, g }, h)}</svg>`, tCor = (x, y, w) => `<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 0 60 56">${ctCora().replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`, tBan = (x, y, w) => `<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 0 60 64">${ctBand().replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
NEW_TUT.contatinho = (c) => [
  ['pink', 'Alguém está solteiro. Os outros são cupidos.', `${tDoll(c[0], 95, 6, 130)}${tPop(500, tCor(212, 0, 60))}${tPop(800, tCor(48, 24, 46))}${tRow(c)}`],
  ['yellow', 'Escolha 2 qualidades para o par dos sonhos.', `${tPret(1241, 'm', 104, 0, 112, 'pisca')}${['Cozinha bem', 'Tem barquinho'].map((t, i) => tPop(500 + i * 400, tBox(30, 142 + i * 66, 260, 54, '#fff', 14) + tCor(42, 152 + i * 66, 34) + tText(t, 180, 178 + i * 66, 25))).join('')}`],
  ['red', 'Outra pessoa cola um defeito terrível nele.', `${tPret(1241, 'm', 104, 0, 112, 'susto')}${tPop(700, tBox(20, 150, 280, 84, '#fff', 14) + tBan(30, 162, 56) + tText('Mora com', 190, 184, 27) + tText('três ex', 190, 218, 27))}`],
  ['green', 'Defenda o seu par. O match vale 3!', `${tG('thop', 400, tDoll(c[1], 6, 110, 124))}${tPop(300, tSay(160, 8, 300, 'Os três são legais!', 70).replace('font-size="28"', 'font-size="26"'))}${tPret(1241, 'm', 176, 120, 110, 'amor')}${tPop(1300, tPts(150, 260, '+3'))}`],
];
