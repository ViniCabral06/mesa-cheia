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
const roleName = (k, id) => ROLES[k][S.st.cfg.scene][id && P(id).g === 'f' ? 1 : 0];
const PACK = () => S.st.cfg.scene === 'lobo' ? ['lobisomem', 'lobisomens'] : ['assassino', 'assassinos'];
const names = (l) => l.map((i) => i === S.st.me ? 'você' : P(i).name).join(', ').replace(/, ([^,]*)$/, ' e $1');
const Cap = (t) => t[0].toUpperCase() + t.slice(1);
const upNow = (i = S.st.me) => S.st.alive?.includes(i);
const cityPhase = (p) => ['night', 'shot', 'day', 'trial', 'verdict'].includes(p);

/* papel secreto */
function citySecret() {
  const s = S.st, k = s.role;
  if (!ROLES[k]) return null;
  const seen = (s.notes || []).slice(-3).reverse().map((n) => `${P(n.id).name}: ${n.lobo ? 'É do bando!' : 'não é do bando'}`).join(' · ');
  const mates = s.mates?.length ? (k === 'lobo' ? `Seu bando: ${names(s.mates)}.` : `Sua dupla: ${names(s.mates)}.`) : '';
  return ['Você é', roleName(k, s.me), seen || mates || ROLES[k].tip];
}

/* sala */
function cityOptions() {
  const s = S.st, c = s.cfg, n = s.players.filter((p) => !p.cafe).length, boss = isHost(), cast = s.cast || [], sets = [...new Set(Object.values(ROLES).map((r) => r.set))];
  const count = cast.reduce((o, k) => ({ ...o, [k]: (o[k] || 0) + 1 }), {});
  const scene = (k, t, sub) => `<button data-a="scene" data-k="${k}" aria-pressed="${c.scene === k}" ${boss ? '' : 'disabled'}><b>${t}</b>${sub}</button>`;
  const fixed = (k) => k === 'lobo' || k === 'aldeao';
  return `<h2>Qual história?</h2><div class="source" role="group" aria-label="Qual história?">${scene('cidade', 'Cidade Dorme', 'Assassinos, detetive e anjo')}${scene('lobo', 'Lobisomem', 'Lobisomens, vidente e curandeiro')}</div>
    <h2>Café com leite</h2><p>${boss ? 'Toque em quem vai só assistir. A pessoa vê os papéis de todos e aprende como é a partida.' : s.players.some((p) => p.cafe) ? `Só assistem: ${esc(names(s.players.filter((p) => p.cafe).map((p) => p.id)))}.` : 'Quem comanda pode deixar alguém só assistindo.'}</p>
    ${boss ? `<div class="modes chips cafe" role="group" aria-label="Café com leite">${s.players.map((p) => `<button data-key="cf${p.id}" data-a="cafe" data-id="${p.id}" aria-pressed="${p.cafe}">${you(p.id)}</button>`).join('')}</div>` : ''}
    <h2>Papéis</h2><p>${n < 4 ? 'Com 4 pessoas' : `Com ${n} pessoas`} entram: <b>${Object.entries(count).map(([k, q]) => `${q > 1 ? q + 'x ' : ''}${roleName(k).toLowerCase()}`).join(', ')}</b>.</p>
    ${sets.map((t) => `<div class="roleset" data-key="rs${t}"><h3>${t}</h3><ul>${Object.entries(ROLES).filter(([, r]) => r.set === t).map(([k, r]) => {
    const on = fixed(k) || c.roles.includes(k), out = on && !fixed(k) && !count[k];
    return `<li data-key="r${k}" class="${on ? '' : 'no'}"><span><b>${roleName(k)}</b>${r.tip}${out ? `<em>${n < (r.from || 0) ? `Entra com ${r.from} pessoas ou mais.` : 'Não coube. Desligue outro papel ou chame mais gente.'}</em>` : ''}</span>${fixed(k) ? '<small>sempre</small>' : boss ? `<button class="sw" role="switch" data-a="role" data-k="${k}" aria-checked="${on}" aria-label="${roleName(k)}"><i></i></button>` : `<small>${on ? 'sim' : 'não'}</small>`}</li>`;
  }).join('')}</ul></div>`).join('')}
    <ul class="cfg">${stepper('mins', 'Minutos de conversa por dia', 1, 10)}<li><span>Mostrar o papel de quem morre</span>${boss ? `<button class="sw" role="switch" data-a="flip" data-k="show" aria-checked="${c.show}" aria-label="Mostrar o papel de quem morre"><i></i></button>` : `<b>${c.show ? 'Sim' : 'Não'}</b>`}</li></ul>
    <p class="note">Bom a partir de 6 pessoas. Ninguém precisa narrar: o jogo conduz as noites e os dias.</p>`;
}

/* peças */
const MOON = '<svg class="moon" viewBox="0 0 320 90" aria-hidden="true"><g fill="#fff"><circle cx="30" cy="30" r="2.500"/><circle cx="84" cy="58" r="2"/><circle cx="120" cy="18" r="3"/><circle cx="214" cy="26" r="2.500"/><circle cx="196" cy="66" r="2"/><circle cx="300" cy="64" r="2.500"/></g><path d="M262 8a34 34 0 1 0 24 58 30 30 0 0 1-24-58z" fill="#ffc83d" stroke="#0c2e25" stroke-width="4" stroke-linejoin="round"/></svg>';
const HOW = { noite: 'não acordou', veneno: 'foi envenenado', tiro: 'levou um tiro', voto: 'saiu pelo voto', saiu: 'foi embora' };
const how = (d) => d.how === 'veneno' && P(d.id).g === 'f' ? 'foi envenenada' : HOW[d.how];
const news = (l) => l.length ? `<ul class="fallen">${l.map((d, i) => `<li data-key="f${d.id}" style="--i:${i}">${orn(P(d.id))}<div><h2>${d.id === S.st.me ? 'Você' : esc(P(d.id).name)} ${how(d)}</h2>${d.role ? `<p>Era ${roleName(d.role, d.id).toLowerCase()}.</p>` : ''}</div></li>`).join('')}</ul>` : '';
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
function ghost(key, tone) { // morreu ou chegou depois: assiste
  const s = S.st;
  if (s.role === 'fora' && !s.cafe) return outside(key);
  const what = { reveal: 'Cada um está vendo o próprio papel.', night: 'A cidade está dormindo.', shot: 'Alguém tem direito a um último tiro.', day: 'A mesa está conversando.', trial: 'A mesa está votando.', verdict: 'Saiu a decisão da mesa.' }[s.phase];
  return main(tone, key + 'x', `<h1 class="big">${s.cafe ? 'Café com leite' : 'Você está fora do jogo'}</h1><p class="lead">${what} Não conte nada: agora você vê tudo.</p>
    ${s.phase === 'verdict' || s.phase === 'day' ? news(s.news) : ''}
    ${s.roles ? `<h2>Quem é quem</h2><ul class="votes">${s.order.map((i) => `<li data-key="w${i}"><span>${esc(P(i).name)}${upNow(i) ? '' : ' (fora)'}</span><b class="${s.roles[i] === 'lobo' ? 'hit' : ''}">${roleName(s.roles[i], i)}</b></li>`).join('')}</ul>` : ''}
    <h2>Ainda no jogo</h2>${crowd(living(), s.phase === 'night' || s.phase === 'trial')}`, cityForce());
}
const cityForce = () => force({ reveal: 'Seguir sem esperar', night: 'Amanhecer sem esperar', shot: 'Seguir sem o tiro', day: 'Abrir a votação', trial: 'Encerrar a votação', verdict: 'Anoitecer' }[S.st.phase]);
const peekRole = () => peekBtn('Segure para rever seu papel');

/* noite */
function night() {
  const s = S.st, key = myKey('n');
  if (!upNow()) return ghost(key, 'night');
  if (s.acted) {
    const left = living().filter((p) => !p.done).length;
    return main('night', key + 'ok', `${MOON}<h1 class="big">Durma bem</h1><p class="lead">${wait(left, 'Falta 1 pessoa escolher.', 'Faltam # pessoas escolher.')} O que você sabe está guardado no seu papel, aqui embaixo.</p>${crowd(living())}`, peekRole() + cityForce());
  }
  const pack = Object.entries(s.pack || {}).map(([i, t]) => `${esc(P(i).name)} quer ${esc(P(t).name)}`).join('. ');
  const [ask, go] = {
    lobo: [`Quem vai ser a vítima?${pack ? ` ${pack}.` : s.mates?.length ? ` Combine com ${esc(names(s.mates))}: vale o mais votado do bando.` : ''}`, 'Atacar'],
    calma: ['Nesta primeira noite ninguém morre. Toque em qualquer pessoa para disfarçar.', 'Escolher'],
    vidente: ['Quem você quer investigar? A resposta aparece no seu papel.', 'Investigar'],
    medico: [`Quem você protege hoje? Pode ser você.${s.last ? ` ${s.last === s.me ? 'Você' : esc(P(s.last).name)} não pode de novo.` : ''}`, 'Proteger'],
    bruxa: ['Quer usar seu único veneno? Escolha alguém ou guarde para depois.', 'Envenenar'],
    palpite: ['Quem você acha que é do bando? O nome mais citado aparece de manhã.', 'Suspeitar de'],
  }[s.power];
  const t = S.pick && P(S.pick);
  return main('night', key, `${MOON}<h1 class="big">Noite ${s.day}</h1><p class="lead">${ask}</p><p class="note">Esconda a tela. Todo mundo escolhe alguém, com ou sem poder.</p>${ballot(living().filter((p) => s.can.includes(p.id)))}`,
    btn('night', t ? `${go} ${t.id === s.me ? 'você' : esc(t.name)}` : 'Escolha alguém', t ? '' : 'disabled') + (s.power === 'bruxa' ? '<button class="link" data-a="keep">Guardar o veneno</button>' : '') + peekRole() + cityForce());
}
function shot() {
  const s = S.st, key = myKey('h') + s.shooter, mine = s.shooter === s.me, t = S.pick && P(S.pick);
  if (s.cafe) return ghost(key, 'red');
  if (!mine) return main('red', key, `<div class="stage tight">${RAYS}<div class="unmask"><i>${orn(P(s.shooter))}</i></div><h1 class="big">Último tiro!</h1><p class="lead">${esc(P(s.shooter).name)} era ${roleName('cacador', s.shooter).toLowerCase()} e vai levar alguém junto.</p></div>${crowd(living(), false)}`, cityForce());
  return main('red', key + 'me', `<h1 class="big">Leve alguém com você</h1><p class="lead">Você saiu do jogo, mas tem direito a um último tiro.</p>${ballot(living())}`, btn('shoot', t ? `Atirar em ${esc(t.name)}` : 'Escolha alguém', t ? '' : 'disabled') + cityForce());
}

/* dia */
const clockText = (ms) => ms <= 0 ? 'Tempo!' : `${Math.floor(ms / 60000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
setInterval(() => { const el = document.querySelector('main:not(.bye) [data-until]'); if (el) el.textContent = clockText(el.dataset.until - Date.now()); }, 500);
function readyBtn(label) {
  const s = S.st, need = Math.floor(s.alive.length / 2) + 1, mine = P(s.me).done;
  return mine ? `<p class="waiting">Quer seguir: ${s.nReady} de ${need}</p>` : btn('ready', `${label} (${s.nReady} de ${need})`);
}
function day() {
  const s = S.st, key = myKey('d');
  if (!upNow()) return ghost(key, 'sky');
  s.until ||= Date.now() + s.left;
  const quiet = !s.news.length;
  return main('sky', key, `<h1 class="big pop">${quiet ? 'Todos acordaram!' : s.news.length > 1 ? 'Que noite terrível' : 'Amanheceu'}</h1>
    ${quiet ? `<p class="lead">${s.saved ? 'O bando atacou, mas alguém foi protegido a tempo.' : 'Ninguém morreu esta noite.'}</p>` : news(s.news)}
    <div class="tag clock"><p>Conversem: quem é do bando?</p><strong data-until="${s.until}">${clockText(s.until - Date.now())}</strong>${s.dream ? `<p>Nos sonhos da cidade, o nome mais citado foi <b>${s.dream === s.me ? 'o seu' : esc(P(s.dream).name)}</b>.</p>` : ''}</div>
    <h2>Ainda no jogo</h2>${crowd(living(), false)}${graves()}${castLine()}`, readyBtn('Ir para a votação') + peekRole() + cityForce());
}
function trial() {
  const s = S.st, key = myKey('v');
  if (!upNow()) return ghost(key, 'red');
  if (s.myVote) {
    const left = living().filter((p) => !p.done).length;
    return main('red', key + 'ok', `<h1 class="big">Voto guardado</h1><p class="lead">${s.myVote === 'none' ? 'Você votou para ninguém sair.' : `Você votou em ${esc(P(s.myVote).name)}.`} ${wait(left, 'Falta 1 voto.', 'Faltam # votos.')}</p>${crowd(living())}`, peekRole() + cityForce());
  }
  const t = S.pick && P(S.pick);
  return main('red', key, `<h1 class="big">Quem sai do jogo?</h1><p class="lead">O mais votado sai. Se empatar, ninguém sai. Os votos aparecem depois.</p>${ballot(living().filter((p) => p.id !== s.me))}`,
    btn('accuse', t ? `Votar em ${esc(t.name)}` : 'Escolha alguém', t ? '' : 'disabled') + '<button class="link" data-a="nobody">Votar para ninguém sair</button>' + peekRole() + cityForce());
}
const tallyList = () => { const t = S.st.tally, l = Object.keys(t); return l.length ? `<h2>Quem votou em quem</h2><ul class="votes">${l.map((i) => `<li data-key="o${i}"><span>${esc(P(i).name)}</span><b class="${t[i] === S.st.out ? 'hit' : ''}">${t[i] === 'none' ? 'ninguém' : esc(P(t[i]).name)}</b></li>`).join('')}</ul>` : ''; };
function verdict() {
  const s = S.st, key = myKey('j');
  if (!upNow()) return ghost(key, 'pink');
  return main('pink', key, `<h1 class="big pop">${s.out ? 'A mesa decidiu' : 'Ninguém saiu'}</h1>${s.out ? news(s.news) : `<p class="lead">A votação empatou ou a mesa preferiu esperar.</p>${news(s.news)}`}${tallyList()}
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
    <h2>Quem era quem</h2><ul class="votes">${s.order.map((i) => { const d = s.deaths.find((q) => q.id === i); return `<li data-key="w${i}"><span>${you(i)}<small>${d ? `${how(d)}, ${d.how === 'voto' ? 'dia' : 'noite'} ${d.day}` : 'chegou até o fim'}</small></span><b class="${s.roles[i] === 'lobo' ? 'hit' : ''}">${roleName(s.roles[i], i)}</b></li>`; }).join('')}</ul>
    ${tallyList()}<h2>Placar</h2>${scores()}`,
  isHost() ? btn('next', 'Jogar mais uma') + '<button class="link" data-a="finish">' + (S.arm === 'finish' ? 'Toque de novo para confirmar' : 'Encerrar e ver o pódio') + '</button>' : `<p class="waiting">Esperando ${esc(P(s.host).name)} seguir</p>`, 'result');
}
const CITY_SCREENS = { night, shot, day, trial, verdict, ended };
const CITY_ACTS = {
  scene(d) { S.st.cfg = { ...S.st.cfg, scene: d.k }; tell({ t: 'cfg', cfg: S.st.cfg }); },
  role(d) { const l = S.st.cfg.roles; S.st.cfg = { ...S.st.cfg, roles: l.includes(d.k) ? l.filter((k) => k !== d.k) : [...l, d.k] }; tell({ t: 'cfg', cfg: S.st.cfg }); },
  cafe(d) { const p = P(d.id); p.cafe = !p.cafe; tell({ t: 'cafe', id: d.id }); },
  night() { if (S.pick) tell({ t: 'night', target: S.pick }); },
  keep() { tell({ t: 'night', target: 'none' }); },
  shoot() { if (S.pick) tell({ t: 'shoot', target: S.pick }); },
  ready() { tell({ t: 'ready' }); },
  accuse() { if (S.pick) tell({ t: 'accuse', target: S.pick }); },
  nobody() { tell({ t: 'accuse', target: 'none' }); },
};
