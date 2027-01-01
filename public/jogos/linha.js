'use strict';
/* Linha do Tempo: folhinhas de calendário penduradas num varal de luzes. Regras em jogos/linha.js. */

/* ---------- desenhos ---------- */
const linI = (g) => `<svg viewBox="0 0 32 32" aria-hidden="true"><g ${cs(2.5)}>${g}</g></svg>`;
// cada tema tem cor e desenho, na carta e nos ajustes
const LIN_T = {
  historia: ['História', '#e9b98c', linI('<path d="M4 12L16 4l12 8z" fill="#fff"/><path d="M7 13v12M13 13v12M19 13v12M25 13v12" fill="none"/><path d="M4 25h24v3H4z" fill="#fff"/>')],
  brasil: ['Brasil', '#7ed3a8', linI('<path d="M3 7h26v18H3z" fill="#2f9e6b"/><path d="M16 9l10 7-10 7-10-7z" fill="#ffc83d"/><circle cx="16" cy="16" r="3.500" fill="#3b7dd8"/>')],
  invencoes: ['Invenções', '#ffe27a', linI('<path d="M11 22q0-3-2.500-5.500a9 9 0 1 1 15 0Q21 19 21 22z" fill="#fff"/><path d="M11 25h10M13 29h6" fill="none"/>')],
  tela: ['TV e cinema', '#8fd0f0', linI('<path d="M3 10h26v17H3z" fill="#fff"/><path d="M10 3l6 7 6-7" fill="none"/><path d="M13 14l7 4.500-7 4.500z" fill="#ff5a4d"/>')],
  esporte: ['Futebol e esporte', '#ffb27a', linI('<path d="M9 4h14v9a7 7 0 0 1-14 0z" fill="#ffc83d"/><path d="M9 7H4q0 7 6 7M23 7h5q0 7-6 7M16 20v5M10 28h12" fill="none"/>')],
  musica: ['Música', '#ff9dba', linI('<path d="M11 24V7l15-3v17" fill="none"/><ellipse cx="7.500" cy="24" rx="4" ry="3.500" fill="#fff"/><ellipse cx="22.500" cy="21" rx="4" ry="3.500" fill="#fff"/>')],
  games: ['Brinquedos e games', '#c3a8f5', linI('<path d="M9 9h14q6 0 6 9t-4 8q-2 0-5-5h-8q-3 5-5 5-4 1-4-8t6-9z" fill="#fff"/><path d="M8 15h6M11 12v6" fill="none"/><circle cx="21" cy="15" r="1.500" fill="#d3222a"/>')],
  comida: ['Comidas e marcas', '#ff8f86', linI('<path d="M4 14q0-9 12-9t12 9z" fill="#ffc83d"/><path d="M4 18h24" fill="none"/><path d="M4 22h24q0 6-5 6H9q-5 0-5-6z" fill="#ffe09a"/>')],
};
const LIN_X = '<svg class="linx" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round"/></svg>';
const LIN_V = '<svg class="linx" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 5" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const LIN_PINO = '<svg class="linpino" viewBox="0 0 20 34" aria-hidden="true"><path d="M5 2h10l2 28q-7 4-14 0z" fill="#d79a5b" stroke="#0c2e25" stroke-width="3" stroke-linejoin="round"/><path d="M4 13h12" stroke="#0c2e25" stroke-width="3"/></svg>';

/* ---------- peças ---------- */
const linCor = (k) => `--c:${LIN_T[k][1]}`;
const linFolha = (ano) => `<span class="linano"><b>${ano}</b></span>`;
const linTira = (o, cls = '', key = '') => `<li class="lintira ${cls}" data-key="${key || 'f' + o.ano + esc(o.t)}" style="${linCor(o.tema)}">${linFolha(o.ano)}<p>${esc(o.t)}</p></li>`;
// o vão "at" em palavras
function linOnde(l, at) {
  const a = l[at - 1]?.ano, b = l[at]?.ano;
  return a === undefined ? `antes de ${b}` : b === undefined ? `depois de ${a}` : a === b ? `junto de ${a}` : `entre ${a} e ${b}`;
}
const linCarta = (miolo, cls = '') => { const { t, tema } = S.st.carta; return `<div class="lincarta ${cls}" data-key="carta" style="${linCor(tema)}">${LIN_PINO}<div class="lintema">${LIN_T[tema][2]}<span>${LIN_T[tema][0]}</span><em>Carta ${S.st.n} de ${S.st.nc}</em></div><h1>${esc(t)}</h1>${miolo}</div>`; };
// quantas cartas cada um tem na linha; quem está na frente vem primeiro
function linMesa(virou) {
  const s = S.st, l = inPlay().filter((p) => s.tam[p.id]).sort((a, b) => s.tam[b.id] - s.tam[a.id]);
  return `<ul class="linmesa ${virou ? 'linvirou' : ''}" data-key="mesa" aria-label="Cartas na linha de cada um">${l.map((p) => { const ok = s.certo?.[p.id]; return `<li data-key="m${p.id}" class="${virou ? ok ? 'ok' : 'nao' : ''}" aria-label="${you(p.id)}: ${s.tam[p.id]} de ${s.alvo}${virou ? ok ? ', acertou' : ', não acertou' : ''}"><i>${orn(p, '', true)}${virou ? ok ? LIN_V : LIN_X : ''}</i><span>${you(p.id)}</span><b>${s.tam[p.id]}</b></li>`; }).join('')}</ul>`;
}

/* ---------- escolher o vão ---------- */
// a mesma carta é a mesma tela, mesmo que saia um aviso no meio: a rolagem e a escolha não se perdem
const linChave = (k) => `${k}${S.st.code}${S.st.game}.${S.st.n}.${esc(S.st.carta.t)}`;
function linEsc() { // volta se a página recarregar
  const k = linChave('');
  if (S.linE?.k !== k) { const g = store.get('linE'); S.linE = g?.k === k && g.at <= S.st.linha.length ? g : { k, at: null }; }
  return S.linE;
}
function linPoe() {
  const s = S.st, key = linChave('nP');
  if (s.fora) return main('sky', key + 'f', `${linCarta(cron())}<p class="lead">${isHost() ? 'Você ainda não está na partida. Toque em “Pôr na mesa” para entrar agora.' : `Peça para ${esc(P(s.host).name)} pôr você na mesa: dá para entrar agora, sem parar o jogo.`}</p><h2>As linhas até agora</h2>${linMesa()}`, force('Virar sem esperar'));
  if (s.meu !== null) {
    const nova = `<li class="lintira nova" data-key="nova" style="${linCor(s.carta.tema)}">${linFolha('?')}<p>${esc(s.carta.t)}</p></li>`;
    return main('sky', key + 'ok', `<h1 class="big q">Pendurada!</h1><ul class="linvaral curto">${s.linha[s.meu - 1] ? linTira(s.linha[s.meu - 1]) : ''}${nova}${s.linha[s.meu] ? linTira(s.linha[s.meu]) : ''}</ul>${cron()}<p class="lead">${missing()}</p>${crowd(inPlay())}`, force('Virar sem esperar'));
  }
  const l = s.linha, { at } = linEsc();
  const vao = (i) => `<li class="linvao" data-key="v${i}"><button data-a="linVao" data-v="${i}" aria-pressed="${at === i}" aria-label="Aqui, ${linOnde(l, i)}"><i></i><span>${at === i ? 'Vai aqui' : i === 0 || i === l.length ? `Aqui, ${linOnde(l, i)}` : 'Aqui'}</span></button></li>`;
  return main('yellow', key, `<div class="linfixa" data-key="fixa">${linCarta(cron())}</div>
    <ol class="linvaral" data-key="varal" style="${linCor(s.carta.tema)}">${vao(0)}${l.map((o, i) => linTira(o) + vao(i + 1)).join('')}</ol>
    <h2>As linhas da mesa</h2><p class="note linnota">Quem chegar a ${s.alvo} cartas encerra a partida.</p>${linMesa()}`,
  btn('linPoe', at === null ? 'Toque num lugar da linha' : `Pôr ${linOnde(l, at)}`, `data-key="ok" ${at === null ? 'disabled' : ''}`) + force('Virar sem esperar'), 'linpoe');
}

/* ---------- virar ---------- */
// os números rodam até parar no ano, um de cada vez
const linRoda = (ano) => `<div class="linroda" role="img" aria-label="${ano}">${[...String(ano)].map((d, i) => { const fita = [...'5820461793'.slice(i), ...'5820461793'.slice(0, 6 + i), d]; return `<div><ul style="--n:${fita.length - 1};--i:${i}">${fita.map((c) => `<li>${c}</li>`).join('')}</ul></div>`; }).join('')}</div>`;
function linVira() {
  const s = S.st, key = linChave('nV'), ok = s.certo[s.me], ultima = s.acaba ? 'Ver as linhas' : 'Próxima carta';
  if (S.linV?.k !== key) { // o resultado espera os números pararem
    S.linV = { k: key, viu: calm.matches };
    if (!S.linV.viu) setTimeout(() => { if (S.linV.k !== key || S.st?.phase !== 'lin_vira') return; S.linV.viu = true; render(); buzz(S.st.certo[S.st.me] ? [40, 40, 160] : 60); if (S.st.certo[S.st.me]) sparks(innerWidth / 2, innerHeight * 0.4); }, 1700);
  }
  if (!S.linV.viu) return main('sky', key, `<p class="linsusp" data-key="t0">Foi em…</p>${linCarta(linRoda(s.ano))}`, '', 'linvira');
  const l = s.linha, foto = { ...s.carta, ano: s.ano };
  let meio = '';
  if (!s.fora) {
    const a = l[s.onde - 1], b = l[ok ? s.onde + 1 : s.onde], nova = ok ? linTira(foto, 'nova', 'nova') : `<li class="lintira era" data-key="nova" style="${linCor(foto.tema)}">${linFolha(foto.ano)}<p><small>Era aqui</small>${esc(foto.t)}</p></li>`;
    meio = `<div class="linonde" data-key="onde">${ok ? '' : `<p>${s.meu === null ? 'A carta foi embora sem você escolher.' : `Você pôs ${linOnde(l, s.meu)}.`}</p>`}<ul class="linvaral curto">${a ? linTira(a) : ''}${nova}${b ? linTira(b) : ''}</ul></div>`;
  }
  const eu = P(s.me).done;
  return main(s.fora ? 'sky' : ok ? 'green' : 'pink', key, `<p class="linsusp viu" data-key="t1" role="status">${s.fora ? `Foi em ${s.ano}!` : ok ? 'Acertou!' : s.meu !== null ? 'Errou!' : s.cedo ? 'Viraram antes!' : 'Acabou o tempo!'}</p>${linCarta(linRoda(s.ano), s.fora || ok ? '' : 'cai')}${meio}<h2 class="linacertou" data-key="h2">Quem acertou</h2>${linMesa(true)}`,
    (s.junto ? btn('linVai', ultima) : s.fora ? '' : eu ? `<p class="waiting">${missing()}</p>` : btn('linVai', ultima, 'data-key="vai"')) + (s.junto ? '' : force('Seguir sem esperar')), 'linvira');
}

/* ---------- o fim ---------- */
function linFim() {
  const s = S.st, key = rkey('nF');
  if (S.suspense) return main('sky', key + 's', suspense(inPlay().map((p) => p.id), 'Medindo as linhas…'));
  const gente = inPlay().filter((p) => s.linhas[p.id]).sort((a, b) => (b.id === s.me) - (a.id === s.me) || s.linhas[b.id].length - s.linhas[a.id].length), m = s.maior;
  const de = s.linhas[S.linDe] ? S.linDe : s.linhas[s.me] ? s.me : gente[0].id, topo = Math.max(...gente.map((p) => s.linhas[p.id].length));
  const t = !m.length ? 'Ninguém acertou nenhuma' : m.length > 1 ? 'Empate no varal!' : m[0] === s.me ? 'A maior linha é sua!' : `A maior linha é de ${P(m[0]).name}!`;
  return main(m.includes(s.me) ? 'green' : 'sky', key, `<div class="stage tight"><h1 class="big pop" style="font-size:${fit(t, 330, 46)}px">${esc(t)}</h1><p class="lead">${m.length ? `${topo} cartas na ordem certa. ${m.length > 4 ? `${m.length} pessoas ganham` : m.length > 1 ? `${primeira(lista(m.map(vc)))} ganham` : 'Vale'} mais 3 pontos.` : 'O tempo venceu a mesa.'}</p></div>
    ${prendaCard()}<h2>As linhas</h2><div class="linquem" role="tablist" aria-label="Ver a linha de">${gente.map((p) => `<button role="tab" data-key="q${p.id}" data-a="linDe" data-id="${p.id}" aria-selected="${p.id === de}">${orn(p, '', true)}<span>${you(p.id)}</span><b>${s.linhas[p.id].length}</b></button>`).join('')}</div>
    <h3 class="linde" data-key="de">${de === s.me ? 'Sua linha' : `Linha de ${esc(P(de).name)}`}</h3><ol class="linvaral fim" data-key="l${de}">${s.linhas[de].map((o) => linTira(o)).join('')}</ol>
    <h2>Placar</h2>${scores()}`, onward(), 'result');
}

/* ---------- ajustes ---------- */
function linCfg(c) { S.st.cfg = { ...S.st.cfg, ...c }; tell({ t: 'cfg', cfg: S.st.cfg }); }
T_NOPACK.push('linha'); // os fatos servem para qualquer grupo
NEW_OPTIONS.linha = () => {
  const c = S.st.cfg, on = c.linTemas;
  if (!isHost()) return `<ul class="cfg"><li><span>Cartas para encerrar</span><b>${c.linAlvo}</b></li></ul><p class="note">Temas: ${on.length ? on.map((k) => LIN_T[k][0]).join(', ') : 'todos'}.</p>`;
  return `<h2>Tamanho da linha</h2><div class="modes chips" role="group" aria-label="Tamanho da linha">${[[5, '5 cartas'], [7, '7 cartas'], [10, '10 cartas']].map(([v, t]) => `<button data-a="linAlvo" data-v="${v}" aria-pressed="${c.linAlvo === v}">${t}</button>`).join('')}</div><p class="note">A partida acaba quando alguém chega lá, ou depois de sair a 15ª carta. Com 5 é rápida; com 10, longa.</p>
    <h2>Temas dos fatos</h2><div class="modes chips lintemas" role="group" aria-label="Temas dos fatos"><button data-a="linTema" data-k="" aria-pressed="${!on.length}">Todos</button>${Object.entries(LIN_T).map(([k, [t, cor, art]]) => `<button data-key="t${k}" data-a="linTema" data-k="${k}" aria-pressed="${on.includes(k)}" style="--c:${cor}">${art}${t}</button>`).join('')}</div><p class="note">Marque quantos quiser.</p>`;
};

/* ---------- ligações com o app ---------- */
NEW_RESULTS.push('lin_fim'); NEW_SUSP.push('lin_fim');
Object.assign(NEW_SCREENS, { lin_poe: linPoe, lin_vira: linVira, lin_fim: linFim });
Object.assign(NEW_ACTS, {
  linVao(d) { const e = linEsc(), v = Number(d.v); e.at = e.at === v ? null : v; store.set('linE', e); buzz(14); render(); },
  linPoe() { const { at } = linEsc(); if (at === null) return; buzz([20, 40, 40]); tell({ t: 'lin_poe', n: S.st.n, at }); },
  linVai() { buzz(14); tell({ t: 'lin_vai', n: S.st.n }); },
  linDe(d) { buzz(8); S.linDe = d.id; render(); },
  linAlvo(d) { buzz(8); linCfg({ linAlvo: Number(d.v) }); },
  linTema(d) { const l = S.st.cfg.linTemas; buzz(8); linCfg({ linTemas: !d.k ? [] : l.includes(d.k) ? l.filter((k) => k !== d.k) : [...l, d.k] }); },
});

const linArte = (() => { // três folhinhas no varal
  const fl = (x, y, g, c, t) => `<g transform="translate(${x} ${y}) rotate(${g})"><path d="M0 0h30v34H0z" fill="#fff" ${cs(3)}/><path d="M0 0h30v10H0z" fill="${c}" ${cs(3)}/><text x="15" y="28" text-anchor="middle" font-size="16" fill="${CI}">${t}</text></g>`;
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M2 26q58 34 116 0" fill="none" ${cs(4)}/>${fl(6, 38, 6, '#8fd0f0', '?')}${fl(45, 46, 0, '#ffc83d', '69')}${fl(84, 40, -6, '#ff9dba', '94')}<circle cx="32" cy="34" r="5" fill="#ff5a4d" ${cs(3)}/><circle cx="88" cy="34" r="5" fill="#ffc83d" ${cs(3)}/></svg>`;
})();
Object.assign(NEW_GAMES, {
  linha: { name: 'Linha do Tempo', line: 'O que veio antes? Pendure cada fato no lugar certo.', art: linArte,
    how: ['Cada pessoa começa com um fato na própria linha, com o ano à vista.', 'A cada carta, a mesa toda recebe o mesmo fato, sem o ano. Você tem 45 segundos para escolher onde ele entra: antes, depois ou entre os que já estão na linha.', 'A carta vira e mostra o ano. Acertou, ela fica com você. Errou, ela cai. Dois fatos do mesmo ano podem ficar em qualquer ordem.', 'Acaba quando alguém chega ao tamanho escolhido nos Ajustes, ou depois de 15 cartas.'], pts: 'Cada carta certa vale 1 ponto. A maior linha ganha mais 3, e no empate todos ganham.' },
});
NEW_PAYS.linha = 'quem terminar com a menor linha.';

const tFolha = (x, y, ano, t, c = '#ffc83d') => `${tBox(x, y, 86, 58, '#fff', 8)}<path d="M${x} ${y + 14}v-6q0-8 8-8h70q8 0 8 8v6z" fill="${c}" stroke="${INK}" stroke-width="4"/>${tText(ano, x + 43, y + 46, 30)}${tBox(x + 96, y + 6, 178, 46, '#fff', 10)}${tText(t, x + 185, y + 37, 22)}`;
Object.assign(NEW_TUT, {
  linha: (c) => [
    ['sky', 'Em que ano foi isso?', `${tPop(300, `${tBox(20, 14, 280, 126, '#fff', 18)}<path d="M20 44V32q0-18 18-18h244q18 0 18 18v12z" fill="#ffc83d" stroke="${INK}" stroke-width="4"/>${tText('O homem pisa na Lua', 160, 82, 25)}${tText('? ? ? ?', 160, 124, 36, '#d3222a')}`)}${tRow(c, 200)}`],
    ['yellow', 'Pendure no lugar certo.', `<path d="M66 0v300" stroke="${INK}" stroke-width="5"/>${tFolha(23, 14, '1889', 'Torre Eiffel', '#8fd0f0')}${tFolha(23, 226, '1994', 'O tetra', '#7ed3a8')}${tBox(23, 112, 274, 66, 'none', 14).replace('stroke-width="4"', 'stroke-width="4" stroke-dasharray="9 8"')}${tFly(900, 0, -110, tFolha(23, 116, '?', 'O homem na Lua'))}`],
    ['green', 'Acertou, a carta é sua. A maior linha ganha!', `${tDoll(c[0], 6, 0, 92)}${tDoll(c[1], 6, 178, 92)}${[['1889', '#8fd0f0'], ['1969', '#ffc83d'], ['1994', '#7ed3a8']].map(([a, cor], i) => tPop(300 + i * 350, `${tBox(108 + i * 70, 26, 64, 56, '#fff', 8)}<path d="M${108 + i * 70} 40v-6q0-8 8-8h48q8 0 8 8v6z" fill="${cor}" stroke="${INK}" stroke-width="4"/>${tText(a, 140 + i * 70, 72, 25)}`)).join('')}${tPop(1500, tPts(280, 122, '+3'))}${tBox(108, 204, 64, 56, '#fff', 8)}<path d="M108 218v-6q0-8 8-8h48q8 0 8 8v6z" fill="#ff9dba" stroke="${INK}" stroke-width="4"/>${tText('1958', 140, 250, 25)}`],
  ],
});
