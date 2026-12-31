'use strict';
/* Stop!: a estante de categorias e as telas. Regras em jogos/stop.js. */

/* ---------- desenhos ---------- */
const stoPlaca = (cls = '', miolo = '') => `<svg class="stoplaca ${cls}" viewBox="0 0 120 120" aria-hidden="true"><path d="M38 6h44l32 32v44l-32 32H38L6 82V38z" fill="#d3222a" ${cs(5)}/><path d="M42 15h36l27 27v36l-27 27H42L15 78V42z" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>${miolo}</svg>`;
const stoNaPlaca = (t, y = 74, size = 40) => `<text x="60" y="${y}" text-anchor="middle" font-size="${size}" fill="#fff">${t}</text>`;
const stoI = (g) => `<svg viewBox="0 0 32 32" aria-hidden="true"><g ${cs(2.5)}>${g}</g></svg>`;
// cada grupo tem cor e desenho, na aba e na ficha
const STO_G = {
  classicas: ['Clássicas', '#ffc83d', stoI('<path d="M6 26l2-7L22 5l5 5-14 14z" fill="#fff"/><path d="M19 8l5 5" fill="none"/>')],
  comida: ['Comida', '#ff9a52', stoI('<path d="M4 8q12-7 24 0L16 29z" fill="#ffe09a"/><circle cx="13" cy="13" r="2.500" fill="#d3222a"/><circle cx="19" cy="15" r="2.500" fill="#d3222a"/>')],
  casa: ['Casa e rua', '#8fd0f0', stoI('<path d="M7 15v13h18V15" fill="#fff"/><path d="M3 16L16 4l13 12z" fill="#ff5a4d"/><path d="M13 28v-7h6v7z" fill="#ffc83d"/>')],
  mundo: ['Mundo', '#7ed3a8', stoI('<circle cx="16" cy="16" r="12" fill="#b5dff5"/><path d="M6 11q6-1 7 4t-6 6M19 4q-3 6 3 8t6 1M17 28q0-7 8-7" fill="none"/>')],
  cultura: ['Cultura', '#ff9dba', stoI('<path d="M4 9h24v15H4z" fill="#fff"/><path d="M11 3l5 6 5-6" fill="none"/><path d="M13 13l7 3.500-7 3.500z" fill="#ffc83d"/>')],
  zoeira: ['Zoeira', '#c3a8f5', stoI('<circle cx="16" cy="16" r="12" fill="#ffc83d"/><path d="M9 18h14q-2 7-7 7t-7-7z" fill="#d3222a"/><path d="M9 13l4-2M23 13l-4-2" fill="none"/>')],
  mesa: ['Da nossa mesa', '#ff8f86', stoI('<path d="M4 22q0-9 6-9t6 9M16 22q0-9 6-9t6 9" fill="#fff"/><circle cx="10" cy="8" r="4" fill="#fff"/><circle cx="22" cy="8" r="4" fill="#fff"/><rect x="2" y="20" width="28" height="7" rx="3" fill="#ffc83d"/>')],
  adultas: ['Adultas', '#e2606b', stoI('<path d="M16 29q-10-1-10-10 0-6 5-9 0 4 3 5 0-7 6-11-1 6 3 9t3 7q0 8-10 9z" fill="#ffc83d"/>')],
};
const STO_LUPA = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.500" fill="none" stroke="currentColor" stroke-width="3"/><path d="M15 15l6 6" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>`;
const STO_CERTO = '<svg class="stocerto" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 5" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const STO_DADO = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" fill="#fff" stroke="${CI}" stroke-width="2.500"/><g fill="${CI}"><circle cx="8" cy="8" r="1.800"/><circle cx="16" cy="8" r="1.800"/><circle cx="12" cy="12" r="1.800"/><circle cx="8" cy="16" r="1.800"/><circle cx="16" cy="16" r="1.800"/></g></svg>`;

/* ---------- a estante: nos Ajustes de quem comanda e na escolha de cada um ---------- */
const STO_PRONTAS = {
  classico: ['Clássico', ['Nome de pessoa', 'Animal', 'Cidade', 'Cor', 'Fruta', 'Objeto', 'Profissão', 'Comida']],
  zoeira: ['Zoeira', ['Desculpa para faltar', 'Motivo de briga', 'Coisa que fede', 'Presente ruim', 'Nome de cachorro', 'Coisa que some em casa', 'Superpoder inútil', 'Nome de grupo de zap']],
  familia: ['Família', ['Nome de pessoa', 'Animal', 'Comida de festa', 'Coisa da cozinha', 'Brinquedo', 'Personagem de desenho', 'Parente ou vizinho', 'Mania de alguém da mesa']],
};
const stoChato = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const stoNaSala = () => S.st.phase === 'lobby';
const stoTodas = () => (S.st.estante || []).flatMap((g) => g.l);
function stoPed() { // o que esta pessoa separou na escolha; volta se a página recarregar
  const k = S.st.code + rkey('E');
  if (S.stoP?.k !== k) { const g = store.get('stoPed'); S.stoP = g?.k === k ? g : { k, l: [], nova: '' }; }
  return S.stoP;
}
const stoMarcadas = () => { if (stoNaSala()) { const c = S.st.cfg; return [...c.stopCats, ...c.stopNossas]; } const p = stoPed(); return [...(p.nova ? [p.nova] : []), ...p.l]; };
const stoMax = () => stoNaSala() ? 12 : S.st.cota;
function stoCfg(c) { S.st.cfg = { ...S.st.cfg, ...c }; tell({ t: 'cfg', cfg: S.st.cfg }); }
function stoGuarda(l) { // l: a lista marcada, na ordem
  const lib = new Set(stoTodas()), cats = l.filter((t) => lib.has(t)), nossas = l.filter((t) => !lib.has(t));
  if (stoNaSala()) return stoCfg({ stopCats: cats, stopNossas: nossas });
  Object.assign(stoPed(), { l: cats, nova: nossas.at(-1) || '' }); store.set('stoPed', S.stoP);
}
const stoFicha = (t, k, on, i) => `<li style="--c:${STO_G[k]?.[1] || '#fff'};--i:${i}"><button data-a="stoMarca" data-v="${esc(t)}" aria-pressed="${on}"><span>${esc(t)}</span>${on ? STO_CERTO : ''}</button></li>`;
function stoEstante() {
  const l = stoMarcadas(), max = stoMax(), E = S.st.estante || [], q = stoChato(S.stoQ || ''), cur = E.find((g) => g.k === S.stoAba) || E[0];
  const conta = (g) => g.l.filter((t) => l.includes(t)).length;
  const quantas = `<b class="stoconta ${l.length >= max ? 'cheio' : ''}" data-key="ct${l.length}">${l.length} de ${max}</b>`;
  let prat;
  if (q) {
    const acha = E.flatMap((g) => g.l.filter((t) => stoChato(t).includes(q)).map((t) => [t, g.k])), igual = acha.some(([t]) => stoChato(t) === q);
    const minhas = l.filter((t) => !stoTodas().includes(t) && stoChato(t).includes(q));
    prat = `<div data-key="busca" class="stoprat">${igual || minhas.some((t) => stoChato(t) === q) ? '' : `<button class="stoinventa" data-key="inv" data-a="stoInventa"><i>+</i><span>Inventar <b>“${esc(primeira(S.stoQ.trim()))}”</b></span></button>`}
      <ul class="stofichas" data-key="r">${[...minhas.map((t) => [t, '']), ...acha].map(([t, k], i) => stoFicha(t, k, l.includes(t), i)).join('')}</ul>${acha.length || minhas.length ? '' : '<p class="note">Essa ainda não existe. Invente!</p>'}</div>`;
  } else {
    const nossas = stoNaSala() ? l.filter((t) => !stoTodas().includes(t)) : [], prox = E[(E.indexOf(cur) + 1) % E.length];
    prat = `<div data-key="g${cur.k}" class="stoprat">${nossas.length ? `<ul class="stofichas nossas" data-key="n">${nossas.map((t, i) => stoFicha(t, '', true, i)).join('')}</ul>` : ''}<ul class="stofichas" data-key="r">${cur.l.map((t, i) => stoFicha(t, cur.k, l.includes(t), i)).join('')}</ul>
      <button class="stoprox" data-a="stoAba" data-k="${prox.k}" style="--c:${STO_G[prox.k][1]}">${STO_G[prox.k][2]}<span>Próxima prateleira: <b>${esc(prox.nome)}</b></span></button></div>`;
  }
  return `<section class="stoest" data-key="est" aria-label="Estante de categorias"><div class="stotopo" data-key="topo"><div class="stobusca"><label for="stoq">${STO_LUPA}</label><input id="stoq" maxlength="28" autocomplete="off" autocapitalize="sentences" enterkeyhint="done" placeholder="Procurar ou inventar" aria-label="Procurar ou inventar uma categoria" value="${esc(S.stoQ || '')}"><button data-a="stoLimpa" aria-label="Limpar a busca" ${S.stoQ ? '' : 'hidden'}>×</button>${stoNaSala() ? '' : quantas}</div>
    <div class="stolinha">${stoNaSala() ? quantas : ''}<div class="stoabas" role="tablist" data-key="abas">${E.map((g) => `<button role="tab" data-key="a${g.k}" data-a="stoAba" data-k="${g.k}" aria-selected="${!q && g === cur}" style="--c:${STO_G[g.k][1]}">${STO_G[g.k][2]}${esc(g.nome)}${conta(g) ? `<em>${conta(g)}</em>` : ''}</button>`).join('')}</div></div></div>${prat}</section>`;
}
function stoEscolhe() {
  const s = S.st, key = rkey('oE');
  if (s.fora) return outside(key);
  if (s.meu) return main('sky', key + 'ok', `<h1 class="big q">Pedido na mesa!</h1><p class="lead">Entram as mais pedidas. ${missing()}</p><ul class="stopapel">${s.meu.map((t, i) => `<li style="--i:${i}">${esc(t)}</li>`).join('')}</ul>${crowd(inPlay())}`, force('Seguir sem esperar'));
  const l = stoMarcadas(), falta = s.cota - l.length;
  return main('sky', key, `<h1 class="big q">Escolha ${s.cota} categorias</h1><p class="lead">Cada pessoa pede as suas. As mais pedidas entram na partida.</p>${stoEstante()}`,
    `<ul class="stovagas" data-key="vg">${Array.from({ length: s.cota }, (_, i) => l[i] ? `<li data-key="v${esc(l[i])}"><button data-a="stoMarca" data-v="${esc(l[i])}" aria-label="Tirar ${esc(l[i])}"><span>${esc(l[i])}</span><i>×</i></button></li>` : `<li class="vaga" data-key="v${i}">vaga ${i + 1}</li>`).join('')}</ul><div class="stopronto">${falta > 0 ? `<button class="btn alt" data-key="so" data-a="stoSorteia" aria-label="Sortear as que faltam">${STO_DADO}Sortear</button>` : ''}${btn('stoPronto', falta > 0 ? `${falta > 1 ? 'Faltam' : 'Falta'} ${falta}` : 'Pronto', `data-key="ok" ${falta > 0 ? 'disabled' : ''}`)}</div>${force('Seguir sem esperar')}`, 'stoescolhe');
}
function stoLista() {
  const s = S.st, key = rkey('oL');
  return main('green', key, `<h1 class="big q">As categorias da mesa</h1><ol class="stofolha">${s.cats.map((c, i) => `<li style="--i:${i}"><b>${esc(c.t)}</b>${c.by.length ? `<span role="img" aria-label="Pedida por ${lista(c.by.map(vc))}">${c.by.slice(0, 4).map((j) => orn(P(j), '', true)).join('')}${c.by.length > 4 ? `<em>+${c.by.length - 4}</em>` : ''}</span>` : ''}</li>`).join('')}</ol>`, force('Seguir sem esperar'));
}

/* ---------- ajustes ---------- */
const stoChips = (k, ops) => `<div class="modes chips">${ops.map(([v, t]) => `<button data-a="stoAjusta" data-k="${k}" data-v="${v}" aria-pressed="${S.st.cfg[k] === v}">${t}</button>`).join('')}</div>`;
NEW_OPTIONS.stop = (R) => {
  const c = S.st.cfg, n = Math.max(3, S.st.players.length), host = c.stopQuem === 'host', cota = Math.max(2, Math.ceil(c.stopN / n)), minha = [...c.stopCats, ...c.stopNossas];
  const R2 = R.replaceAll('Rodadas', 'Letras (uma por rodada)').replace(/(Diminuir|Aumentar) Letras \(uma por rodada\)/g, '$1 letras');
  if (!isHost()) return `<ul class="cfg">${R2}<li><span>Tempo por letra</span><b>${c.stopTempo || 'Livre'}</b></li></ul><p class="note">${host ? `${esc(P(S.st.host).name)} escolhe as categorias${minha.length ? `: ${minha.map(esc).join(', ')}` : ''}.` : `Cada pessoa escolhe ${cota} categorias no próprio celular quando a partida começar. Entram as ${c.stopN} mais pedidas.`}</p>`;
  const quem = (v, t, sub) => `<button data-a="stoAjusta" data-k="stopQuem" data-v="${v}" aria-pressed="${c.stopQuem === v}"><b>${t}</b>${sub}</button>`;
  return `<h2>Quem escolhe as categorias?</h2><div class="source" role="group" aria-label="Quem escolhe as categorias?">${quem('mesa', 'Cada um escolhe', 'Todo mundo pede as suas no próprio celular')}${quem('host', 'Eu escolho', 'Monto a lista aqui, antes de começar')}</div>
    ${host ? `<div class="modes chips stoprontas" data-key="pt">${Object.entries(STO_PRONTAS).map(([k, [t, l]]) => `<button data-a="stoConjunto" data-k="${k}" aria-pressed="${minha.length === l.length && l.every((o) => minha.includes(o))}">${t}</button>`).join('')}<button data-a="stoSorteia">${STO_DADO}Sortear</button></div>${S.st.estante ? stoEstante() : ''}<p class="note">${minha.length < 4 ? 'Marque pelo menos 4. O que faltar vem do Clássico.' : 'Toque numa marcada para tirar. Cabem até 12.'} Este celular guarda a sua lista para a próxima vez.</p>` : `<ul class="cfg">${stepper('stopN', 'Categorias na partida', 4, 12)}</ul><p class="note">Com ${n} pessoas, cada uma escolhe ${cota}. Entram as mais pedidas.</p>`}
    <h2>Letras e tempo</h2><ul class="cfg">${R2}</ul>${stoChips('stopLetras', [['faceis', 'Letras fáceis'], ['todas', 'Também H, Q, U, X e Z']])}<div class="stotempo">${stoChips('stopTempo', [[60, '60 s'], [90, '90 s'], [120, '2 min'], [0, 'Sem relógio']])}</div>`;
};
// a lista de quem comanda volta na próxima noite. Só entra se ninguém mexeu nesta sala ainda
const STO_CFG = ['stopQuem', 'stopCats', 'stopNossas', 'stopN', 'stopLetras', 'stopTempo'];
NEW_SALA.stop = () => {
  const s = S.st; if (!isHost() || !s.estante) return;
  const agora = JSON.stringify(STO_CFG.map((k) => s.cfg[k]));
  if (S.stoVeio !== s.code) {
    S.stoVeio = s.code; S.stoSalvo = agora;
    const g = store.get('stop'); if (s.stoNovo && g) { stoCfg(g); S.stoSalvo = JSON.stringify(STO_CFG.map((k) => s.cfg[k])); }
  } else if (S.stoSalvo !== agora) { S.stoSalvo = agora; store.set('stop', Object.fromEntries(STO_CFG.map((k) => [k, s.cfg[k]]))); }
};

/* ---------- ligações com o app ---------- */
Object.assign(NEW_SCREENS, { sto_escolhe: stoEscolhe, sto_lista: stoLista });
function stoLimpa() { S.stoQ = ''; const el = $('main:not(.bye) #stoq'); if (el) el.value = ''; }
Object.assign(NEW_ACTS, {
  stoAba(d) {
    stoLimpa(); S.stoAba = d.k; buzz(8); render();
    const est = $('main:not(.bye) .stoest'), aba = est && $(`[data-k="${d.k}"]`, est);
    if (!est) return;
    const topo = est.getBoundingClientRect().top - (stoNaSala() ? 4 : 0); if (topo < 0) scrollTo(0, scrollY + topo);
    const f = aba.parentNode; f.scrollTo({ left: aba.offsetLeft - (f.clientWidth - aba.offsetWidth) / 2, behavior: calm.matches ? 'auto' : 'smooth' });
  },
  stoMarca(d) {
    const l = stoMarcadas();
    if (l.includes(d.v)) { buzz(8); return stoGuarda(l.filter((t) => t !== d.v)); }
    if (l.length >= stoMax()) { shake($('main:not(.bye) .stoconta')); return toast(`Já são ${l.length}. Tire uma para trocar.`); }
    buzz(14); stoGuarda([...l, d.v]); if (S.stoQ) stoLimpa();
  },
  stoInventa() {
    const l = stoMarcadas(), t = primeira((S.stoQ || '').replace(/\s+/g, ' ').trim()); if (!t) return;
    const troca = !stoNaSala() && stoPed().nova; // na escolha, cada um inventa uma: a nova fica no lugar da outra
    if (!troca && l.length >= stoMax()) { shake($('main:not(.bye) .stoconta')); return toast(`Já são ${l.length}. Tire uma para trocar.`); }
    buzz([14, 40, 14]); stoGuarda([...l.filter((o) => o !== troca), t]); stoLimpa(); document.activeElement?.blur();
  },
  stoLimpa() { stoLimpa(); },
  stoSorteia() {
    const adulto = S.st.cfg.packs.includes('adultos'), max = stoNaSala() ? 8 : stoMax(), l = stoNaSala() ? [] : stoMarcadas();
    const livres = S.st.estante.filter((g) => adulto || g.k !== 'adultas').flatMap((g) => g.l).filter((t) => !l.includes(t));
    while (l.length < max && livres.length) l.push(livres.splice(Math.floor(Math.random() * livres.length), 1)[0]);
    buzz([10, 30, 10, 30, 20]); stoLimpa(); stoGuarda(l);
  },
  stoConjunto(d) { buzz(12); stoLimpa(); stoGuarda(STO_PRONTAS[d.k][1]); },
  stoAjusta(d) { buzz(8); stoCfg({ [d.k]: d.k === 'stopTempo' ? Number(d.v) : d.v }); },
  stoPronto() { const p = stoPed(); buzz(20); tell({ t: 'sto_marca', l: p.l, nova: p.nova || undefined }); },
});
document.addEventListener('input', (e) => { if (e.target.id === 'stoq') { S.stoQ = e.target.value; render(); } });
document.addEventListener('keydown', (e) => { if (e.target.id === 'stoq' && e.key === 'Enter') { e.preventDefault(); e.target.blur(); } });

Object.assign(NEW_GAMES, {
  stop: { name: 'Stop!', line: 'Uma letra, muitas categorias e alguém gritando.', art: `<svg viewBox="0 0 120 120" aria-hidden="true">${stoPlaca('', stoNaPlaca('STOP')).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`,
    how: ['É a Adedonha. A mesa escolhe as categorias: cada um pede as suas no próprio celular, ou quem comanda monta a lista em Ajustes.', 'Sai uma letra, e todos escrevem ao mesmo tempo uma resposta para cada categoria. “A banana” vale para B: o artigo não conta.', 'Terminou? Grite STOP! no botão. Todo mundo para na hora. Dá para gritar com 1 campo vazio a cada 4 categorias.', 'Depois a mesa confere uma categoria por vez. Toque em “Não vale” no que não convence: se mais da metade dos outros concordar, cai.'], pts: 'Só você respondeu: 15. Ninguém repetiu a sua: 10. Repetiu: 5. Riscada ou vazia: 0. Quem gritou Stop e teve resposta riscada perde 5.' },
});
NEW_PAYS.stop = 'quem fez menos pontos na letra.';

Object.assign(NEW_TUT, {
  stop: (c) => [
    ['sky', 'Cada um escolhe categorias para a mesa.', `${[['Animal', '#ffc83d', 82, 14], ['Doce', '#ff9a52', 238, 14], ['Novela', '#ff9dba', 82, 86], ['Mico', '#c3a8f5', 238, 86]].map(([t, cor, x, y], i) => tPop(300 + i * 350, tCard(x, y, 144, t, cor))).join('')}${tBox(2, 62, 316, 12, '#c98a4b', 4)}${tBox(2, 134, 316, 12, '#c98a4b', 4)}${tRow(c)}`],
    ['yellow', 'Sai uma letra. Todos escrevem juntos.', `${tPop(300, `<g transform="translate(100 0)">${stoPlaca('', stoNaPlaca('C', 84, 68)).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`)}${tPop(1200, tCard(82, 146, 156, 'Cobra'))}${tPop(1700, tCard(240, 146, 144, 'Cocada'))}${tRow(c, 216)}`],
    ['red', 'Terminou? Grite Stop! Todo mundo para.', `${tG('thop', 500, tDoll(c[0], 95, 130, 130))}${tPop(700, tSay(160, 30, 180, 'STOP!', 160, '#ffc83d'))}${tDoll(c[1], 4, 214, 72)}${tDoll(c[2], 244, 214, 72)}`],
    ['green', 'Resposta só sua vale mais. Repetida, menos.', `${tDoll(c[0], 14, 0, 84)}${tDoll(c[1], 14, 100, 84)}${tDoll(c[2], 14, 200, 84)}${tCard(182, 20, 136, 'Cutia', '#ffc83d')}${tCard(182, 120, 136, 'Cobra')}${tCard(182, 220, 136, 'Cobra')}${tPop(900, tPts(286, 42, '10'))}${tPop(1400, tPts(286, 142, '5'))}${tPop(1600, tPts(286, 242, '5'))}`],
  ],
});
