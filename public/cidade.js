// Cidade Dorme / Lobisomem: telas. As regras ficam em cidade.js, na raiz. Só usa o app.js dentro das funções.
// Papel: categoria, nomes nos dois cenários [homem, mulher] e o que faz.
const ROLES = {
  lobo: { set: 'O bando', cidade: ['Assassino', 'Assassina'], lobo: ['Lobisomem', 'Lobisomem'], tip: 'Toda noite, o bando escolhe uma vítima.' },
  traidor: { set: 'O bando', cidade: ['Traidor', 'Traidora'], lobo: ['Traidor', 'Traidora'], tip: 'Torce pelo bando em segredo. Nem o bando sabe quem é.', from: 7 },
  vidente: { set: 'Quem tem poder', cidade: ['Detetive', 'Detetive'], lobo: ['Vidente', 'Vidente'], tip: 'Toda noite, descobre se alguém é do bando.' },
  medico: { set: 'Quem tem poder', cidade: ['Anjo', 'Anjo'], lobo: ['Curandeiro', 'Curandeira'], tip: 'Toda noite, protege uma pessoa. Nunca a mesma duas vezes seguidas.' },
  bruxa: { set: 'Quem tem poder', cidade: ['Bruxo', 'Bruxa'], lobo: ['Bruxo', 'Bruxa'], tip: 'Tem um veneno, para usar uma vez no jogo.', from: 5 },
  cacador: { set: 'Quem tem poder', cidade: ['Vingador', 'Vingadora'], lobo: ['Caçador', 'Caçadora'], tip: 'Se morrer, leva alguém junto.' },
  prefeito: { set: 'A cidade', cidade: ['Prefeito', 'Prefeita'], lobo: ['Prefeito', 'Prefeita'], tip: 'Seu voto vale por dois, em segredo.', from: 5 },
  irmao: { set: 'A cidade', cidade: ['Irmão', 'Irmã'], lobo: ['Irmão', 'Irmã'], tip: 'São dois, e um sabe quem é o outro.', from: 7 },
  aldeao: { set: 'A cidade', cidade: ['Cidadão', 'Cidadã'], lobo: ['Aldeão', 'Aldeã'], tip: 'Sem poder: observe, converse e vote bem.' },
  bobo: { set: 'Sozinho contra todos', cidade: ['Bobo da corte', 'Boba da corte'], lobo: ['Bobo da corte', 'Boba da corte'], tip: 'Vence sozinho se a mesa votar para ele sair.', from: 5 },
};
const LEVELS = { Ideal: null, Clássico: ['vidente', 'medico', 'bobo', 'cacador', 'bruxa'], Completo: Object.keys(ROLES).filter((k) => k !== 'lobo' && k !== 'aldeao') };
const roleName = (k, id) => ROLES[k][S.st.cfg.scene][id && P(id).g === 'f' ? 1 : 0];
const PACK = () => S.st.cfg.scene === 'lobo' ? ['lobisomem', 'lobisomens'] : ['assassino', 'assassinos'];
const names = (l) => l.map((i) => i === S.st.me ? 'você' : P(i).name).join(', ').replace(/, ([^,]*)$/, ' e $1');
const Cap = (t) => t[0].toUpperCase() + t.slice(1);
const upNow = (i = S.st.me) => S.st.alive?.includes(i);
const cityPhase = (p) => ['night', 'shot', 'day', 'trial', 'defense', 'judge', 'verdict'].includes(p);

/* pistas da noite: todo mundo acorda com algo para contar (ou para inventar) */
const clueText = (c) => { const n = c.id === S.st.me ? 'você' : P(c.id).name; return { vigia: `Pista: ${n} ${c.out ? 'SAIU de casa à noite.' : 'não saiu de casa.'}`, medico: `Você protegeu ${n}.${c.hit ? ' E salvou essa vida!' : ''}`, vidente: `${n} ${c.lobo ? 'É do bando!' : 'não é do bando.'}`, falsa: `Para disfarçar, diga que vigiou ${n} e que não saiu de casa.` }[c.k]; };
const diaryText = (c) => { const n = c.id === S.st.me ? 'você' : P(c.id).name; return { vigia: `“Vigiei ${n}: ${c.out ? 'saiu de casa!' : 'não saiu de casa.'}”`, medico: `“Protegi ${n} esta noite.”`, vidente: `“Investiguei ${n}: ${c.lobo ? 'é do bando!' : 'não é do bando.'}”` }[c.k] || ''; };
const TALKS = [['Quem viu alguém sair de casa?', 'Se viram você sair, explique o motivo.', 'Duas pessoas vigiaram a mesma casa?'], ['A história de ontem ainda faz sentido?', 'Quem votou para salvar quem saiu?', 'Quem ainda não contou nada?'], ['Quem está vivo e fala pouco?', 'Que pista se contradiz?', 'Quem o bando está poupando?']];

/* papel secreto */
function citySecret() {
  const s = S.st, k = s.role;
  if (!ROLES[k]) return null;
  const c = s.clue ? clueText(s.clue) : s.phase === 'day' && k !== 'vidente' && upNow() ? 'Sem pista: você não escolheu ninguém à noite.' : '';
  if (c && s.clue?.k !== 'vidente') return ['Você é', roleName(k, s.me), c];
  const seen = (s.notes || []).slice(-3).reverse().map((n) => `${P(n.id).name}: ${n.lobo ? 'É do bando!' : 'não é do bando'}`).join(' · ');
  const mates = s.mates?.length ? (k === 'lobo' ? `Seu bando: ${names(s.mates)}.` : `Sua dupla: ${names(s.mates)}.`) : '';
  return ['Você é', roleName(k, s.me), seen || mates || ROLES[k].tip];
}

/* missão: animação curta e as três respostas que importam (o que fazer, quando, quantas vezes) */
const MISSION = {
  lobo: ['De noite, toque em quem o bando vai atacar. O nome do seu parceiro aparece embaixo de quem ele quer: toquem na mesma pessoa.', 'Toda noite', 'Uma vítima por noite'],
  traidor: ['Finja que é da cidade e ajude o bando nas conversas e nos votos. De noite, vigie alguém, como um cidadão.', 'De dia', 'Sempre'],
  vidente: ['De noite, toque em quem quer investigar. De manhã, segure “ver papel” para ver se é do bando.', 'Toda noite', 'Uma pessoa por noite'],
  medico: ['De noite, toque em quem quer proteger. Se o bando atacar essa pessoa, ela sobrevive.', 'Toda noite', 'Uma pessoa por noite, sem repetir a anterior'],
  bruxa: ['De noite, toque em alguém para envenenar, ou em “Guardar o veneno”.', 'Na noite que quiser', 'Uma única vez no jogo'],
  cacador: ['Se você morrer, seu celular pede um alvo: toque em quem vai junto. De noite, vigie alguém, como todo cidadão.', 'Quando morrer', 'Um tiro só'],
  prefeito: ['Vote normalmente: seu voto conta por dois, e ninguém sabe. De noite, vigie alguém.', 'Em toda votação', 'Sempre'],
  irmao: ['Você sabe quem é a sua dupla, e ela é da cidade: confiem um no outro. De noite, vigie alguém.', 'De dia', 'Sempre'],
  aldeao: ['De noite, toque em alguém para vigiar. De manhã você descobre se essa pessoa saiu de casa: conte para a mesa e vote.', 'Toda noite', 'Uma pessoa por noite'],
  bobo: ['Pareça culpado de dia. Se a mesa votar para você sair, você vence sozinho.', 'De dia', 'Basta uma votação'],
};
const M_FLASK = '<path d="M-7-22h14v14l12 24c3 6 0 12-7 12h-24c-7 0-10-6-7-12l12-24z" fill="#8bd450" stroke="#0c2e25" stroke-width="4" stroke-linejoin="round"/>';
const M_SHIELD = '<path d="M0-34L32-22c0 30-8 48-32 60-24-12-32-30-32-60z" fill="#8fd0f0" stroke="#0c2e25" stroke-width="4" stroke-linejoin="round"/><path d="M-13 0L-3 11 14-10" fill="none" stroke="#0c2e25" stroke-width="6" stroke-linecap="round"/>';
const M_LENS = '<path d="M16 16l24 24" stroke="#0c2e25" stroke-width="11" stroke-linecap="round"/><circle r="22" fill="#fff" fill-opacity=".6" stroke="#0c2e25" stroke-width="6"/>';
const M_AIM = '<g fill="none" stroke="#d3222a" stroke-width="5"><circle r="26"/><path d="M0-38V-14M0 14V38M-38 0H-14M14 0H38"/></g>';
const mAt = (x, y, body) => `<g transform="translate(${x} ${y})">${body}</g>`;
function missionArt(k) {
  const s = S.st, me = P(s.me), o = s.order.filter((i) => i !== s.me && !s.mates?.includes(i)).slice(0, 3).map(P), mate = s.mates?.length ? P(s.mates[0]) : null, [a, b, c] = o;
  const doll = (p, x, y = 92, w = 92) => tDoll(p, x - w / 2, y, w);
  return {
    lobo: () => mate ? `${doll(me, 58)}${doll(mate, 262)}${doll(a, 160)}${tFly(500, -60, 0, mAt(108, 84, '<g transform="rotate(125)">' + tArrow(0, 0, 0) + '</g>'))}${tFly(1100, 60, 0, mAt(212, 84, '<g transform="rotate(235)">' + tArrow(0, 0, 0) + '</g>'))}${tPop(1900, tCard(160, 8, 176, 'Combinado!', '#d3222a', '#fff'))}` : `${doll(me, 80)}${doll(a, 240)}${tFly(700, -90, 0, tArrow(160, 140, 90))}${tPop(1600, tCard(240, 36, 128, 'Ataque!', '#d3222a', '#fff'))}`,
    traidor: () => `${doll(me, 80)}${doll(a, 240)}${tPop(500, tSay(104, 22, 196, 'Sou inocente!', 80))}${tPop(1700, tSay(262, 22, 96, 'Hum…', 240))}`,
    vidente: () => `${doll(me, 70)}${doll(a, 240)}${tFly(600, -160, 30, mAt(236, 128, M_LENS))}${tPop(1700, tCard(226, 26, 178, 'É do bando?', '#ffc83d'))}`,
    medico: () => `${doll(me, 70)}${doll(a, 240)}${tFly(500, -150, 20, mAt(240, 146, M_SHIELD))}${tPop(1500, tCard(230, 26, 160, 'Protegido!', '#4fbf86'))}`,
    bruxa: () => `${doll(me, 70)}${doll(a, 240)}${tFly(600, -150, 60, mAt(176, 110, '<g transform="rotate(100)">' + M_FLASK + '</g>'))}${tPop(1500, tCard(230, 26, 168, 'Só 1 vez!', '#8bd450'))}`,
    cacador: () => `<g transform="rotate(-80 70 150)">${doll(me, 70)}</g>${doll(a, 240)}${tFly(700, -150, -20, mAt(240, 130, M_AIM))}${tPop(1700, tSay(240, 20, 90, 'PÁ!', 240, '#ffc83d'))}`,
    prefeito: () => `${doll(me, 80)}${tFly(600, -80, 0, tBox(170, 60, 60, 76, '#fff') + tText('1', 200, 112, 44))}${tFly(1200, -80, 0, tBox(242, 60, 60, 76, '#ffc83d') + tText('2', 272, 112, 44))}${tPop(1800, tCard(236, 160, 140, 'Vale 2!', '#ffc83d'))}`,
    irmao: () => `${doll(me, 80)}${doll(mate || a, 240)}${tPop(700, mAt(160, 130, '<path d="M0 26C-40 0-26-30 0-10 26-30 40 0 0 26z" fill="#ff5a4d" stroke="#0c2e25" stroke-width="4"/>'))}${tPop(1400, tCard(160, 26, 200, 'Dá para confiar'))}`,
    aldeao: () => `${doll(me, 70)}${doll(a, 170, 104, 78)}${tFly(500, -120, 20, mAt(176, 134, M_LENS))}${tFly(1300, -60, 0, `<g>${doll(b, 268, 104, 78)}</g>`)}${tPop(1900, tCard(222, 26, 186, 'Saiu de casa!', '#ffc83d'))}`,
    bobo: () => `${doll(me, 160, 84, 100)}${tFly(500, -60, 0, tArrow(76, 150, 90))}${tFly(900, 60, 0, tArrow(244, 150, 270))}${tPop(1600, tCard(160, 22, 210, 'Votem em mim!', '#ffc83d'))}`,
  }[k]();
}
let mLoop = 0; // a animação se repete enquanto está na tela
setInterval(() => { if (S.st?.kind === 'cidade' && !document.hidden && document.querySelector('.mission')) { mLoop++; render(); } }, 5500);
function mission() {
  const s = S.st, k = s.role, [todo, when, times] = MISSION[k];
  return `<div class="mission"><div class="mart" data-key="mart${mLoop}"><svg viewBox="0 0 320 210" aria-hidden="true">${missionArt(k)}</svg></div>
    <h2>${roleName(k, s.me)}: o que você faz</h2><p>${todo}</p>
    <ul><li><small>Quando</small><b>${when}</b></li><li><small>Quantas vezes</small><b>${times}</b></li></ul></div>`;
}
const canBrief = () => !!ROLES[S.st?.role] && upNow() && ['night', 'day', 'trial', 'defense', 'judge', 'verdict'].includes(S.st.phase);
const briefBtn = () => '<button class="link" data-key="brief" data-a="brief">O que eu faço?</button>';
const briefSheet = () => `<div class="sheet ${S.brief ? 'open' : ''}" data-key="briefs" ${S.brief ? '' : 'inert'}><button class="shade" data-a="brief" aria-label="Fechar"></button><section role="dialog" aria-label="O que eu faço"><div class="back" data-key="back"><button data-a="brief">Voltar</button></div>${S.brief && canBrief() ? `${mission()}<button class="btn" data-a="brief">Entendi</button>` : ''}</section></div>`;
// onde estamos no ciclo, igual em todas as telas
const cycle = () => { const at = { night: 0, day: 1, trial: 2, shot: 2, defense: 3, judge: 3, verdict: S.st.judged ? 3 : 2 }[S.st.phase], all = ['Noite', 'Conversa', 'Votação', ...(S.st.cfg.court ? ['Defesa'] : [])]; return `<ol class="cycle" data-key="cycle" aria-label="Etapas" style="--n:${all.length}">${all.map((t, i) => `<li class="${i === at ? 'on' : ''}">${t}</li>`).join('')}</ol>`; };

/* sala */
function cityOptions() {
  const s = S.st, c = s.cfg, n = s.players.filter((p) => !p.cafe).length, boss = isHost(), cast = s.cast || [], sets = [...new Set(Object.values(ROLES).map((r) => r.set))];
  const count = cast.reduce((o, k) => ({ ...o, [k]: (o[k] || 0) + 1 }), {});
  const scene = (k, t, sub) => `<button data-a="scene" data-k="${k}" aria-pressed="${c.scene === k}" ${boss ? '' : 'disabled'}><b>${t}</b>${sub}</button>`;
  const fixed = (k) => k === 'lobo' || k === 'aldeao';
  return `<h2>Qual história?</h2><div class="source" role="group" aria-label="Qual história?">${scene('cidade', 'Cidade Dorme', 'Assassinos, detetive e anjo')}${scene('lobo', 'Lobisomem', 'Lobisomens, vidente e curandeiro')}</div>
    <h2>Papéis</h2>${boss ? `<div class="modes levels">${Object.entries(LEVELS).map(([t, l]) => `<button data-a="level" data-k="${t}" aria-pressed="${l ? !c.auto && !c.bad && l.length === c.roles.length && l.every((k) => c.roles.includes(k)) : !!c.auto}">${t}</button>`).join('')}</div>` : ''}<p>${n < 4 ? 'Com 4 pessoas' : `Com ${n} pessoas`} entram: <b>${Object.entries(count).map(([k, q]) => `${q > 1 ? q + 'x ' : ''}${roleName(k).toLowerCase()}`).join(', ')}</b>.</p>
    <p class="note">${c.auto ? 'O Ideal escolhe os papéis pelo número de pessoas, para os dois lados terem chance parecida. Use − e + para mudar do seu jeito.' : cast.filter((k) => !fixed(k)).length > s.most ? `<b>Muitos papéis especiais para ${n} pessoas: até ${s.most} fica mais fácil de entender.</b> Toque em Ideal para o jogo escolher.` : 'Escolhido por você. Use − e + para mudar, ou toque em Ideal para o jogo escolher.'}</p>
    ${sets.map((t) => `<div class="roleset" data-key="rs${t}"><h3>${t}</h3><ul>${Object.entries(ROLES).filter(([, r]) => r.set === t).map(([k, r]) => {
    const now = count[k] || 0, want = c.auto || fixed(k) ? now : c.roles.filter((q) => q === k).length, full = k === 'lobo' ? now >= s.maxBad : !count.aldeao || now >= 4;
    const dec = k === 'irmao' && now === 2 ? 0 : now - 1, inc = k === 'irmao' && !now ? 2 : now + 1;
    return `<li data-key="r${k}" class="${now ? '' : 'no'}"><span><b>${roleName(k)}</b>${r.tip}${want > now ? '<em>Não coube: falta lugar na mesa.</em>' : ''}</span>${k === 'aldeao' || !boss ? `<strong>${now}</strong>` : `<div class="step"><button data-a="roleN" data-k="${k}" data-v="${dec}" ${now <= (k === 'lobo' ? 1 : 0) ? 'disabled' : ''} aria-label="Menos ${roleName(k)}">−</button><b data-key="${k}${now}">${now}</b><button data-a="roleN" data-k="${k}" data-v="${inc}" ${full || (k === 'irmao' && !now && (count.aldeao || 0) < 2) ? 'disabled' : ''} aria-label="Mais ${roleName(k)}">+</button></div>`}</li>`;
  }).join('')}</ul></div>`).join('')}
    <ul class="cfg">${stepper('mins', 'Minutos de conversa por dia', 1, 10)}<li><span>Mostrar o papel de quem morre</span>${boss ? `<button class="sw" role="switch" data-a="flip" data-k="show" aria-checked="${c.show}" aria-label="Mostrar o papel de quem morre"><i></i></button>` : `<b>${c.show ? 'Sim' : 'Não'}</b>`}</li><li><span>Defesa e julgamento antes de alguém sair</span>${boss ? `<button class="sw" role="switch" data-a="flip" data-k="court" aria-checked="${c.court}" aria-label="Defesa e julgamento"><i></i></button>` : `<b>${c.court ? 'Sim' : 'Não'}</b>`}</li></ul>
    ${boss && !S.cafeOpen && !s.players.some((p) => p.cafe) ? '<button class="link left" data-a="cafeOpen">Alguém vai só assistir? Café com leite</button>' : !boss && !s.players.some((p) => p.cafe) ? '' : `<h2>Café com leite</h2><p>${boss ? 'Toque em quem vai só assistir. A pessoa vê os papéis de todos e aprende como é a partida.' : s.players.some((p) => p.cafe) ? `Só assistem: ${esc(names(s.players.filter((p) => p.cafe).map((p) => p.id)))}.` : 'Quem comanda pode deixar alguém só assistindo.'}</p>
    ${boss ? `<div class="modes chips cafe" role="group" aria-label="Café com leite">${s.players.map((p) => `<button data-key="cf${p.id}" data-a="cafe" data-id="${p.id}" aria-pressed="${p.cafe}">${you(p.id)}</button>`).join('')}</div>` : ''}`}
    <p class="note">Bom a partir de 6 pessoas. Ninguém precisa narrar nem fechar os olhos: à noite, cada um olha só para o próprio celular.</p>`;
}

/* peças */
const MOON = '<svg class="moon" viewBox="0 0 320 90" aria-hidden="true"><g fill="#fff"><circle cx="30" cy="30" r="2.500"/><circle cx="84" cy="58" r="2"/><circle cx="120" cy="18" r="3"/><circle cx="214" cy="26" r="2.500"/><circle cx="196" cy="66" r="2"/><circle cx="300" cy="64" r="2.500"/></g><path d="M262 8a34 34 0 1 0 24 58 30 30 0 0 1-24-58z" fill="#ffc83d" stroke="#0c2e25" stroke-width="4" stroke-linejoin="round"/></svg>';
const HOW = { noite: 'não acordou', veneno: 'foi envenenado', tiro: 'levou um tiro', voto: 'saiu pelo voto', saiu: 'foi embora' };
const how = (d) => d.how === 'veneno' && P(d.id).g === 'f' ? 'foi envenenada' : HOW[d.how];
const news = (l) => l.length ? `<ul class="fallen">${l.map((d, i) => `<li data-key="f${d.id}" style="--i:${i}">${orn(P(d.id))}<div><h2>${d.id === S.st.me ? 'Você' : esc(P(d.id).name)} ${how(d)}</h2>${d.role ? `<p>Era ${roleName(d.role, d.id).toLowerCase()}.</p>` : ''}${d.diary ? `<p class="diary"><small>No diário</small>${esc(diaryText(d.diary))}</p>` : ''}</div></li>`).join('')}</ul>` : '';
function castLine() { // que papéis estão no jogo, para todos lembrarem
  const c = S.st.cast.reduce((o, k) => ({ ...o, [k]: (o[k] || 0) + 1 }), {});
  return `<p class="note">Nesta partida: ${Object.entries(c).map(([k, q]) => `${q > 1 ? q + 'x ' : ''}${roleName(k).toLowerCase()}`).join(', ')}.</p>`;
}
function graves() {
  const l = S.st.deaths;
  return l.length ? `<h2>Fora do jogo</h2><ul class="votes">${l.map((d) => `<li data-key="g${d.id}"><span>${esc(P(d.id).name)}</span><b>${d.role ? roleName(d.role, d.id) : how(d)}</b></li>`).join('')}</ul>` : '';
}
const living = () => S.st.alive.map(P);
const myKey = (t) => `${t}${S.st.game}.${S.st.round}.${S.st.day}`;
function ghost(key, tone) { // morreu ou chegou depois: fantasma ativo (aposta no lobo e manda arrepio à noite!) ou café com leite
  const s = S.st;
  if (s.role === 'fora' && !s.cafe) return outside(key);
  const what = { reveal: 'Cada um está vendo o próprio papel.', night: 'A cidade está dormindo.', shot: 'Alguém tem direito a um último tiro.', day: 'A mesa está conversando.', trial: 'A mesa está votando.', defense: `${esc(P(s.accused).name)} está se defendendo.`, judge: `A mesa está julgando ${esc(P(s.accused).name)}.`, verdict: 'Saiu a decisão da mesa.' }[s.phase];
  if (s.cafe) {
    return main(tone, key + 'x', `<h1 class="big">Café com leite</h1><p class="lead">${what} Não conte nada: agora você vê tudo.</p>
      ${s.phase === 'verdict' || s.phase === 'day' ? news(s.news) : ''}
      ${s.roles ? `<h2>Quem é quem</h2><ul class="votes">${s.order.map((i) => `<li data-key="w${i}"><span>${esc(P(i).name)}${upNow(i) ? '' : ' (fora)'}</span><b class="${s.roles[i] === 'lobo' ? 'hit' : ''}">${roleName(s.roles[i], i)}</b></li>`).join('')}</ul>` : ''}
      <h2>Ainda no jogo</h2>${crowd(living(), s.phase === 'trial' || s.phase === 'judge')}`, cityForce());
  }
  const nightNow = s.phase === 'night', picked = nightNow ? s.haunt : s.ghostBet;
  if (!nightNow && ['lobo', 'traidor'].includes(s.role)) return main(tone, key + 'xb', `<h1 class="big">Você virou fantasma</h1><p class="lead">${what} De noite você ainda pode assombrar alguém.</p>${s.phase === 'verdict' || s.phase === 'day' ? news(s.news) : ''}<h2>Ainda no jogo</h2>${crowd(living())}`, cityForce());
  return main(tone, key + 'x', `<h1 class="big">Você virou fantasma</h1><p class="lead">${what}</p>
    ${s.phase === 'verdict' || s.phase === 'day' ? news(s.news) : ''}
    <div class="tag" data-key="gf${nightNow ? 1 : 0}"><p>${nightNow ? 'Arrepio da madrugada' : 'Aposta fantasma (+1 ponto)'}</p>
    <strong>${nightNow ? 'Toque em quem você quer assombrar hoje' : 'Quem você acha que é do bando?'}</strong>
    <p>${nightNow ? 'De manhã, a mesa sente um arrepio anônimo em direção ao mais assombrado!' : 'Acerte até o fim da partida e ganhe +1 ponto extra.'}</p></div>
    <ul class="crowd vote sleep ${picked ? 'has' : ''}" data-key="gpick">${living().map((p, i) => `<li data-key="gp${p.id}" style="--i:${i}"><button data-a="gact" data-k="${nightNow ? 'haunt' : 'bet'}" data-id="${p.id}" aria-pressed="${picked === p.id}">${orn(p)}<span>${esc(p.name)}</span><small>${picked === p.id ? (nightNow ? 'assombrado' : 'sua aposta') : '&nbsp;'}</small></button></li>`).join('')}</ul>`, cityForce());
}
const cityForce = () => force({ reveal: 'Seguir sem esperar', night: 'Amanhecer sem esperar', shot: 'Seguir sem o tiro', day: 'Abrir a votação', trial: 'Encerrar a votação', defense: 'Ir para o julgamento', judge: 'Encerrar o julgamento', verdict: 'Anoitecer' }[S.st.phase]);
const peekRole = () => peekBtn('Segure: ver papel');

/* noite */
function night() {
  const s = S.st, key = myKey('n');
  if (!upNow()) return ghost(key, 'night');
  s.until ||= Date.now() + s.left;
  S.pick ||= s.mine;
  const on = S.pick, pack = s.pack || {}, want = Object.values(pack), wish = {};
  for (const i in pack) (wish[pack[i]] ||= []).push(P(i).name);
  const deal = s.power === 'lobo' && s.mates?.some(upNow) ? !want.length ? `Quando ${esc(names(s.mates.filter(upNow)))} tocar em alguém, aparece aqui.`
    : on && want.length === s.mates.filter(upNow).length && want.every((t) => t === on) ? `Combinado: ${esc(P(on).name)}.` : 'Toquem na mesma pessoa para combinar.' : '';
  const ask = {
    lobo: `Quem o bando ataca? ${deal}`,
    calma: 'Nesta primeira noite ninguém morre. Toque em qualquer pessoa para disfarçar.',
    vidente: 'Quem você quer investigar? A resposta aparece no seu papel quando amanhecer.',
    medico: `Quem você protege hoje? Pode ser você.${s.last ? ` ${s.last === s.me ? 'Você' : esc(P(s.last).name)} não pode de novo.` : ''}`,
    bruxa: 'Quer usar seu único veneno? Toque em alguém ou guarde para depois.',
    vigia: 'Quem você quer vigiar? De manhã você descobre se essa pessoa saiu de casa.',
  }[s.power];
  // a mesma tela para todos: sem botão de confirmar e sem mostrar quem já escolheu
  return main('night', key, `${cycle()}${MOON}<h1 class="big">Noite ${s.day}</h1><p class="lead" data-key="ask">${ask}</p>
    <ul class="crowd vote sleep ${on ? 'has' : ''}" data-key="beds">${living().filter((p) => s.can.includes(p.id)).map((p, i) => `<li data-key="v${p.id}" style="--i:${i}"><button data-a="dream" data-id="${p.id}" aria-pressed="${on === p.id}">${orn(p)}<span>${you(p.id)}</span><small>${wish[p.id] ? `${esc(wish[p.id].join(' e '))} quer` : '&nbsp;'}</small></button></li>`).join('')}</ul>
    ${s.power === 'bruxa' ? `<button class="link" data-key="keep" data-a="keep">${on === 'none' ? 'Veneno guardado' : 'Guardar o veneno'}</button>` : ''}`,
    `<p class="dawnin">Amanhece em <b data-until="${s.until}">${clockText(s.until - Date.now())}</b></p><p class="note mid">Dá para mudar até amanhecer.</p>` + `<div class="pair" data-key="pair">${peekRole()}${briefBtn()}</div>` + cityForce());
}
function shot() {
  const s = S.st, key = myKey('h') + s.shooter, mine = s.shooter === s.me, t = S.pick && P(S.pick);
  if (s.cafe) return ghost(key, 'red');
  if (!mine) return main('red', key, `<div class="stage tight">${RAYS}<div class="unmask"><i>${orn(P(s.shooter))}</i></div><h1 class="big">Último tiro!</h1><p class="lead">${esc(P(s.shooter).name)} era ${roleName('cacador', s.shooter).toLowerCase()} e vai levar alguém junto.</p></div>${crowd(living(), false)}`, cityForce());
  return main('red', key + 'me', `<h1 class="big">Leve alguém com você</h1><p class="lead">Você saiu do jogo, mas tem direito a um último tiro.</p>${ballot(living())}`, btn('shoot', t ? `Atirar em ${esc(t.name)}` : 'Escolha alguém', t ? '' : 'disabled') + cityForce());
}

/* dia */
const clockText = (ms) => ms <= 0 ? '0:00' : `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
setInterval(() => { const el = document.querySelector('main:not(.bye) [data-until]'); if (el) el.textContent = clockText(el.dataset.until - Date.now()); }, 500);
function readyBtn(label) {
  const s = S.st, need = Math.floor(s.alive.length / 2) + 1, mine = P(s.me).done;
  return mine ? `<p class="waiting">Quer seguir: ${s.nReady} de ${need}</p>` : btn('ready', `${label} (${s.nReady} de ${need})`);
}
function day() {
  const s = S.st, key = myKey('d');
  if (!upNow()) return ghost(key, 'sky');
  s.until ||= Date.now() + s.left;
  const quiet = !s.news.length, talkers = living().filter((p) => p.id !== s.me).slice(0, 2);
  return main('sky', key, `${cycle()}<h1 class="big pop">Conversem agora!</h1>
    <h2>O que houve à noite</h2>
    ${quiet ? `<p class="lead">${s.saved ? 'O bando atacou, mas alguém foi protegido a tempo.' : 'Ninguém morreu esta noite.'}</p>` : news(s.news)}
    <div class="talkers" aria-hidden="true">${talkers.map((p, i) => `<i style="--i:${i}">${orn(p)}<b>${['Foi você!', 'Eu não!'][i]}</b></i>`).join('')}</div>
    ${s.arrepio ? `<div class="pena" data-key="arr"><small>Arrepio da madrugada</small><b>Os fantasmas estão de olho em ${esc(P(s.arrepio).name)}…</b></div>` : ''}
    <button class="btn alt hold clue" data-key="clue" data-hold>Segure para ver sua pista</button>
    <ol class="steps"><li><b>Veja a sua pista,</b> sem mostrar a tela.</li><li><b>Conte em voz alta o que viu.</b> Alguém vai mentir.</li><li><b>Toque em “Quero votar”</b> quando estiver pronto.</li></ol>
    ${S.ideiasC !== key ? '<button class="link" data-key="idb" data-a="ideiasC">Não sei o que falar</button>' : `<div class="tag ideas"><p>Para puxar assunto</p>${TALKS[Math.min(2, s.day - 1)].map((t) => `<b>${t}</b>`).join('')}<p>Saem de casa: ${['lobo', 'medico', 'vidente', 'bruxa'].filter((k) => s.cast.includes(k)).map((k) => k === 'lobo' ? 'o bando' : roleName(k).toLowerCase()).join(', ')}. Sair não prova culpa!</p></div>`}
    <div class="tag clock"><p>Tempo sugerido</p><strong data-until="${s.until}">${clockText(s.until - Date.now())}</strong></div>
    <h2>Ainda no jogo</h2>${crowd(living(), false)}${graves()}${castLine()}`, readyBtn('Quero votar') + `<div class="pair" data-key="pair">${peekRole()}${briefBtn()}</div>` + cityForce());
}
function trial() {
  const s = S.st, key = myKey('v');
  if (!upNow()) return ghost(key, 'red');
  if (s.myVote) {
    const left = living().filter((p) => !p.done).length;
    return main('red', key + 'ok', `<h1 class="big">Voto guardado</h1><p class="lead">${s.myVote === 'none' ? 'Você votou para ninguém sair.' : `Você votou em ${esc(P(s.myVote).name)}.`} ${wait(left, 'Falta 1 voto.', 'Faltam # votos.')}</p>${crowd(living())}`, peekRole() + cityForce());
  }
  const t = S.pick && P(S.pick);
  return main('red', key, `${cycle()}<h1 class="big">${s.cfg.court ? 'Quem vai se explicar?' : 'Quem sai do jogo?'}</h1><p class="lead">${s.cfg.court ? 'O mais votado vai se defender antes de a mesa decidir.' : 'O mais votado sai.'} Se empatar, ninguém sai. Os votos aparecem depois.</p>${ballot(living().filter((p) => p.id !== s.me))}`,
    btn('accuse', t ? `Votar em ${esc(t.name)}` : 'Escolha alguém', t ? '' : 'disabled') + '<button class="link" data-a="nobody">Votar para ninguém sair</button>' + peekRole() + cityForce());
}
function defense() {
  const s = S.st, key = myKey('q'), mine = s.accused === s.me, p = P(s.accused);
  if (!upNow()) return ghost(key, 'yellow');
  s.until ||= Date.now() + s.left;
  return main('yellow', key, `${cycle()}<div class="stage tight dock2">${RAYS}<div class="unmask"><i>${orn(p)}</i></div><h1 class="big pop" style="font-size:${fit(mine ? 'Defenda-se!' : p.name, 330, 60)}px">${mine ? 'Defenda-se!' : esc(p.name)}</h1>
    <p class="lead">${mine ? 'Convença a mesa em voz alta: por que você é inocente?' : 'Silêncio na mesa: agora só essa pessoa fala.'}</p></div>
    <div class="tag clock"><p>Tempo de defesa</p><strong data-until="${s.until}">${clockText(s.until - Date.now())}</strong></div>${tallyNote()}`,
  (mine ? btn('ready', 'Terminei minha defesa') : readyBtn('Julgar')) + `<div class="pair" data-key="pair">${peekRole()}${briefBtn()}</div>` + cityForce());
}
const tallyNote = () => '<p class="note mid">Depois, cada um vota: culpado, inocente ou sem opinião.</p>';
const SENT = { sim: 'Culpado', nao: 'Inocente', abs: 'Sem opinião' };
function judge() {
  const s = S.st, key = myKey('u'), mine = s.accused === s.me, p = P(s.accused);
  if (!upNow()) return ghost(key, 'red');
  if (mine || s.myVote) {
    const left = living().filter((q) => !q.done).length;
    return main('red', key + 'ok', `${cycle()}<h1 class="big">${mine ? 'A mesa está decidindo' : 'Voto guardado'}</h1><p class="lead">${mine ? 'Agora é só esperar.' : `Você votou: ${SENT[s.myVote].toLowerCase()}.`} ${wait(left, 'Falta 1 voto.', 'Faltam # votos.')}</p>${crowd(living())}`, peekRole() + cityForce());
  }
  return main('red', key, `${cycle()}<div class="stage tight dock2"><div class="unmask"><i>${orn(p)}</i></div><h1 class="big" style="font-size:${roomy(p.name + ' é do bando?', 320, 90, 42)}px">${esc(p.name)} é do bando?</h1><p class="lead">Sai do jogo se houver mais “culpado” do que “inocente”.</p></div>
    <div class="sides duel court"><button data-a="sentence" data-v="sim">Culpado</button><button data-a="sentence" data-v="nao">Inocente</button></div><button class="link" data-a="sentence" data-v="abs">Sem opinião</button>`, peekRole() + cityForce());
}
const tallyList = () => { const t = S.st.tally, l = Object.keys(t); return l.length ? `<h2>${S.st.judged ? `O julgamento de ${esc(P(S.st.judged).name)}` : 'Quem votou em quem'}</h2><ul class="votes">${l.map((i) => `<li data-key="o${i}"><span>${esc(P(i).name)}</span><b class="${t[i] === S.st.out || (t[i] === 'sim' && S.st.out) ? 'hit' : ''}">${SENT[t[i]] ? SENT[t[i]].toLowerCase() : t[i] === 'none' ? 'ninguém' : esc(P(t[i]).name)}</b></li>`).join('')}</ul>` : ''; };
function verdict() {
  const s = S.st, key = myKey('j');
  if (!upNow()) return ghost(key, 'pink');
  return main('pink', key, `${cycle()}<h1 class="big pop">${s.out ? 'A mesa decidiu' : s.judged ? 'Absolvição!' : 'Ninguém saiu'}</h1>${s.out ? news(s.news) : `<p class="lead">${s.judged ? `${s.judged === s.me ? 'Você convenceu' : `${esc(P(s.judged).name)} convenceu`} a mesa e continua no jogo.` : 'A votação empatou ou a mesa preferiu esperar.'}</p>${news(s.news)}`}${tallyList()}
    <h2>Ainda no jogo</h2>${crowd(living(), false)}${graves()}`, readyBtn('Anoitecer') + peekRole() + cityForce());
}
function ended() {
  const s = S.st, key = `e${s.game}.${s.round}`, bando = s.order.filter((i) => s.roles[i] === 'lobo');
  const [tone, title, lead] = s.win === 'cidade' ? ['green', 'A cidade venceu!', `${Cap(names(bando) || 'O bando')} ${bando.length > 1 ? 'eram do bando' : 'era do bando'}, e a mesa acabou com ele.`]
    : s.win === 'lobo' ? ['red', `${bando.length > 1 ? `Os ${PACK()[1]} venceram!` : `O ${PACK()[0]} venceu!`}`, `${Cap(names(bando))} ${bando.length > 1 ? 'enganaram' : 'enganou'} a cidade inteira.`]
      : ['yellow', s.out === s.me ? 'Você venceu!' : `${P(s.out).name} venceu!`, `Era ${roleName('bobo', s.out).toLowerCase()} e queria mesmo ser votad${P(s.out).g === 'f' ? 'a' : 'o'}.`];
  const show = s.win === 'bobo' ? [s.out] : s.order.filter((i) => s.delta[i] > 0 && (s.win === 'cidade' ? upNow(i) : s.roles[i] === 'lobo')).slice(0, 4);
  return main(tone, key, `<div class="stage tight">${RAYS}<div class="unmask">${show.map((i, k) => `<i style="--i:${k}">${orn(P(i))}</i>`).join('')}</div><h1 class="big pop" style="font-size:${roomy(title, 330, 130, 60)}px">${esc(title)}</h1><p class="lead">${esc(lead)}</p></div>
    ${prendaCard()}
    <h2>Quem era quem</h2><ul class="votes">${s.order.map((i) => { const d = s.deaths.find((q) => q.id === i); return `<li data-key="w${i}"><span>${you(i)}<small>${d ? `${how(d)}, ${d.how === 'voto' ? 'dia' : 'noite'} ${d.day}` : 'chegou até o fim'}${s.ghostHits?.includes(i) ? ' · acertou como fantasma (+1)' : ''}</small></span><b class="${s.roles[i] === 'lobo' ? 'hit' : ''}">${roleName(s.roles[i], i)}</b></li>`; }).join('')}</ul>
    ${tallyList()}<h2>Placar</h2>${scores()}`,
  isHost() ? btn('next', 'Jogar mais uma') + '<button class="link" data-a="finish">' + (S.arm === 'finish' ? 'Toque de novo para confirmar' : 'Encerrar e ver o pódio') + '</button>' : `<p class="waiting">Esperando ${esc(P(s.host).name)} seguir</p>`, 'result');
}
const CITY_SCREENS = { night, shot, day, trial, defense, judge, verdict, ended };
const CITY_ACTS = {
  cafeOpen() { S.cafeOpen = !S.cafeOpen; },
  level(d) { S.st.cfg = { ...S.st.cfg, auto: !LEVELS[d.k], bad: 0, ...(LEVELS[d.k] ? { roles: LEVELS[d.k] } : {}) }; tell({ t: 'cfg', cfg: S.st.cfg }); },
  brief() { S.brief = !S.brief; if (S.brief) mLoop++; },
  learnt() { S.brief = false; tell({ t: 'seen' }); },
  opened() { S.told = $('main:not(.bye)').dataset.key; mLoop++; },
  scene(d) { S.st.cfg = { ...S.st.cfg, scene: d.k }; tell({ t: 'cfg', cfg: S.st.cfg }); },
roleN(d) { // mexeu em qualquer número: vira escolha sua, a partir do que estava na tela
    const c = S.st.cfg, cast = S.st.cast, n = Number(d.v), rest = cast.filter((k) => k !== 'lobo' && k !== 'aldeao');
    const bad = d.k === 'lobo' ? n : cast.filter((k) => k === 'lobo').length, roles = d.k === 'lobo' ? rest : [...rest.filter((k) => k !== d.k), ...Array(n).fill(d.k)];
    S.st.cfg = { ...c, auto: false, bad, roles }; tell({ t: 'cfg', cfg: S.st.cfg });
  },
  cafe(d) { const p = P(d.id); p.cafe = !p.cafe; tell({ t: 'cafe', id: d.id }); },
  dream(d) { S.pick = d.id; buzz(10); tell({ t: 'night', target: d.id }); }, // já vale; dá para mudar até amanhecer
  gact(d) { buzz(12); tell({ t: 'ghost', kind: d.k, target: d.id }); },
  keep() { S.pick = 'none'; buzz(10); tell({ t: 'night', target: 'none' }); },
  shoot() { if (S.pick) tell({ t: 'shoot', target: S.pick }); },
  ready() { tell({ t: 'ready' }); },
  accuse() { if (S.pick) tell({ t: 'accuse', target: S.pick }); },
  sentence(d) { buzz(12); tell({ t: 'verdict', v: d.v }); },
  nobody() { tell({ t: 'accuse', target: 'none' }); },
};
