// Maria Vai com as Outras, Só Nós Dois, Dica Queimada, Traço Falso, Foi Alguém da Mesa e Festa Surpresa: as regras.
// Mesma forma de zoeira.js; as telas ficam em public/turma.js e o conteúdo em acervo/turma.txt.
const { MARIA, DUPLA, QUEIMADA, TRACO, FICHA, CRIMES } = require('./acervo/turma');
const { raiz, juntas } = require('./jogos/iguais');

module.exports = ({ pick, shuffle, rnd, clean, same, get, valid, online, tableOrder, rotate, unheard, played, pay, clock, boss, later }) => {
  const KINDS = ['maria', 'dupla', 'queimada', 'traco', 'crime', 'surpresa'];
  const RESULTS = ['mar_fim', 'dup_fim', 'quei_fim', 'tra_fim', 'cri_fim', 'sur_fim'];
  const MIN = { maria: 4, dupla: 4, traco: 4, crime: 4, surpresa: 6 }, NO = { maria: 'Maria Vai com as Outras', dupla: 'Só Nós Dois', traco: 'Traço Falso', crime: 'Foi Alguém da Mesa', surpresa: 'Festa Surpresa' };
  const TIMED = ['tra_vez', 'cri_pista', 'sur_conversa'];
  const LENTO = Number(process.env.TEMPO_X) || 1; // só para testes: estica os relógios
  const RISCO = 30 * LENTO, PISTA = 75 * LENTO, PAPO = [180, 120, 60].map((s) => s * LENTO), PISTAS = 3, NFICHA = 5;
  const TINTA = ['#d3222a', '#2d62c4', '#1f8a4c', '#ff7a2f', '#7b4fa3', '#0c2e25', '#ff6fa5', '#2ec4d6', '#7a4a2b', '#b08900', '#8bd450', '#7b848b']; // a cor de cada pessoa no Traço Falso
  const kids = (r) => valid(r.cfg.packs).includes('criancas');
  const ok4 = (r, l) => l.filter((x) => !(x.adult && kids(r)));
  const fresh = (r, l) => { const got = pick(unheard(r, ok4(r, l), (x) => x.t)); played(r, got.t); return got; };
  const someone = (r, ids) => { const here = ids.filter((i) => online(get(r, i))); return pick(here.length ? here : ids); };
  const least = (r, ids, k) => { const m = Math.min(...ids.map((i) => get(r, i)[k] || 0)), i = someone(r, ids.filter((j) => (get(r, j)[k] || 0) === m)); get(r, i)[k] = m + 1; return i; }; // o papel passa por todo mundo
  function due(r, sec) { const x = r.r; x.end = Date.now() + sec * 1000; x.sec = sec; x.k = (x.k || 0) + 1; arm(r); }
  function arm(r) { // relógio que sobrevive a um reinício do servidor
    const x = r.r, k = x.k;
    if (x.end - Date.now() < 2000) x.end = Date.now() + 2000;
    later(r, x.end - Date.now(), () => { if (r.r === x && x.k === k && TIMED.includes(r.phase)) close[r.phase](r); });
  }

  /* ---------- respostas iguais: Maria, Só Nós Dois e Dica Queimada ---------- */
  const todas = (x) => shuffle(x.ids).flatMap((i) => [].concat(x.says[i] || []).map((t) => [t, i]));
  function mesa(r, ph) { const x = r.r; x.g = juntas(todas(x)).sort((a, b) => b.by.length - a.by.length); if (!x.g.length) return 'Ninguém respondeu ainda.'; r.phase = ph; }

  function maria(r, list, ids) {
    if (r.round === 1 || !ids.includes(r.ovelha)) r.ovelha = null;
    const q = fresh(r, MARIA); r.r = { ids, q: q.t, nao: q.nao, dobro: r.round > 1 && r.juntinhos ? 2 : 1, says: {}, g: [], era: r.ovelha, delta: {} }; r.phase = 'mar_escreve';
  }
  function closeMaria(r) {
    const x = r.r, max = Math.max(...x.g.map((g) => g.by.length)), top = max > 1 ? x.g.filter((g) => g.by.length === max) : [], so = x.g.filter((g) => g.by.length === 1);
    for (const i of x.ids) x.delta[i] = 0;
    for (const g of top) for (const i of g.by) x.delta[i] = Math.max(0, (top.length > 1 ? 1 : 2) * x.dobro - (i === x.era ? 1 : 0)); // empate vale 1; a ovelha negra tira 1
    x.todos = max === x.ids.length; if (x.todos) for (const i of x.ids) x.delta[i] = 1 - (i === x.era ? 1 : 0); // unanimidade: 1 ponto para cada e a próxima vale o dobro
    r.juntinhos = x.todos;
    x.top = top.map((g) => x.g.indexOf(g));
    x.nova = so.length === 1 && max > 1 ? so[0].by[0] : null; if (x.nova) r.ovelha = x.nova;
    x.ovelha = r.ovelha; pay(r); r.phase = 'mar_fim';
  }

  function dupla(r, list, ids) {
    r.r = { ids, q: fresh(r, DUPLA).t, says: {}, g: [], delta: {} }; r.phase = 'dup_escreve';
    if (r.cfg.dupModo === 'cartela') { if (r.round === 1) r.cart = {}; r.r.casa = {}; } // casa: onde cada um escreveu nesta rodada
  }
  function closeDupla(r) {
    const x = r.r, par = {};
    for (const i of x.ids) x.delta[i] = 0;
    for (const g of x.g) { const n = g.by.length; if (n > 1) for (const i of g.by) x.delta[i] += n === 2 ? 3 : 1; if (n === 2) { const k = [...g.by].sort().join(); par[k] = (par[k] || 0) + 1; } }
    if (x.casa) marca(r);
    const best = Math.max(0, ...Object.values(par)); x.pares = Object.keys(par).filter((k) => par[k] === best).map((k) => k.split(',')); x.npar = best;
    pay(r); r.phase = 'dup_fim';
  }

  /* cartela do Só Nós Dois: 3 temas, 9 casas para cada pessoa. Casa: { t, c }, com c = 'e' (estrela), 'p' (ponto) ou 'r' (riscada) */
  const LINHAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8]], VALE = { e: 2, p: 1, r: 0 };
  const casas = (r, i) => (r.cart ||= {})[i] || Array(9).fill(null);
  function marca(r) { // passa a rodada para as cartelas e refaz a conta dos pontos
    const x = r.r; x.cheias = {};
    for (const i of x.ids) {
      x.delta[i] = 0; if (!x.says[i]) continue;
      const l = casas(r, i), foi = new Set();
      x.says[i].forEach((t, k) => {
        const g = x.g.find((o) => (o.ks || [o.k]).includes(raiz(t))), n = g && !foi.has(g) ? g.by.length : 1; foi.add(g); // a mesma coisa duas vezes vale uma
        const c = n === 2 ? 'e' : n > 2 ? 'p' : 'r'; l[x.casa[i][k]] = { t, c }; x.delta[i] += VALE[c];
      });
      r.cart[i] = l;
      const fechou = LINHAS.filter((o) => o.every((k) => l[k] && l[k].c !== 'r') && o.some((k) => x.casa[i].includes(k))); // casa escrita não muda mais: o bônus sai na rodada em que a linha enche
      if (fechou.length) { x.cheias[i] = fechou; x.delta[i] += 2 * fechou.length; }
    }
  }

  /* ---------- Dica Queimada ---------- */
  const confere = (r, not) => { const l = r.r.ids.filter((i) => i !== not); return l.find((i) => online(get(r, i))) || l[0]; };
  function queimada(r, list, ids) {
    if (r.round === 1) r.acertos = [0, 0];
    const alvo = least(r, ids, 'adivinha');
    r.r = { ids, alvo, papel: 'adivinha', w: fresh(r, QUEIMADA).t, cada: ids.length === 3 ? 2 : 1, says: {}, l: [], delta: {} }; r.phase = 'quei_dica';
  }
  function toCheck(r) {
    const x = r.r; if (!Object.keys(x.says).length) return 'Esperem pelo menos uma dica.';
    x.l = shuffle(juntas(todas(x))).map((g) => ({ t: g.t, by: g.by, igual: g.by.length > 1, off: g.by.length > 1 })); r.phase = 'quei_ver';
  }
  function closeWord(r, ok) {
    const x = r.r; x.ok = ok; r.acertos ||= [0, 0]; r.acertos[1]++; if (ok) r.acertos[0]++;
    for (const i of x.ids) x.delta[i] = !ok ? 0 : i === x.alvo ? 2 : x.l.some((o) => !o.off && o.by.includes(i)) ? 1 : 0;
    x.acertos = [...r.acertos]; pay(r); r.phase = 'quei_fim';
  }
  function parecida(w, t) { // a dica não pode ser a palavra nem um pedaço dela
    const c = raiz(t); return w.split(/\s+/).filter((p) => p.length > 2).map(raiz).some((p) => c === p || (p.length > 3 && c.includes(p)) || (c.length > 3 && p.includes(c)) || (p.length > 5 && c.slice(0, 5) === p.slice(0, 5)));
  }

  /* ---------- Traço Falso ---------- */
  function traco(r, list, ids) {
    const falso = someone(r, ids), n = ids.length, voltas = n < 5 ? 3 : n < 9 ? 2 : 1, c = fresh(r, TRACO);
    let o = rotate(tableOrder(r, ids), rnd(n)); if (o[0] === falso) o = rotate(o, 1 + rnd(n - 1)); // o falso nunca abre o desenho
    const cor = Object.fromEntries(tableOrder(r, ids).map((i, k) => [i, TINTA[k % TINTA.length]]));
    r.r = { ids, falso, w: c.t, cat: c.cat, cor, fila: Array.from({ length: voltas }, () => o).flat(), at: 0, tr: [], ready: [], votes: {}, delta: {} }; r.phase = 'tra_ver';
  }
  const toDraw = (r) => { r.phase = 'tra_vez'; due(r, RISCO); };
  function nextLine(r) { // o tempo acabou com um traço na tela, sem entregar: vale o que está lá
    const x = r.r; if (x.rasc?.at === x.at) x.tr.push({ by: x.fila[x.at], d: x.rasc.d }); x.rasc = null; x.at++; if (x.at >= x.fila.length) { x.votes = {}; r.phase = 'tra_voto'; } else due(r, RISCO); }
  const unico = (x, alvo) => { const n = {}; for (const t of Object.values(x.votes)) n[t] = (n[t] || 0) + 1; return !!n[alvo] && x.ids.every((i) => i === alvo || (n[i] || 0) < n[alvo]); }; // pego: mais votado, sem empate
  function closeTraco(r) { const x = r.r; x.pego = unico(x, x.falso); if (x.pego) r.phase = 'tra_chute'; else endTraco(r, false); }
  function endTraco(r, ok) {
    const x = r.r; x.ok = ok;
    for (const i of x.ids) x.delta[i] = i === x.falso ? (!x.pego ? 3 : ok ? 1 : 0) : (x.votes[i] === x.falso ? 1 : 0) + (x.pego && !ok ? 1 : 0);
    pay(r); r.phase = 'tra_fim';
  }

  /* ---------- Foi Alguém da Mesa ---------- */
  function crime(r, list, ids) {
    const c = fresh(r, CRIMES).t, qs = shuffle(unheard(r, ok4(r, FICHA), (x) => x.t, NFICHA)).slice(0, NFICHA); for (const q of qs) played(r, q.t);
    r.r = { ids, crime: c, qs: qs.map((q) => ({ t: q.t, ops: q.ops })), says: {}, n: 0, ready: [], votes: {}, delta: {} }; r.phase = 'cri_ficha';
  }
  function toClues(r) {
    const x = r.r, s = x.ids.filter((i) => x.says[i]); if (s.length < 3) return 'Esperem pelo menos 3 fichas.';
    x.susp = s; x.culpado = least(r, s, 'culpa'); x.papel = 'culpa'; x.alvo = x.culpado;
    const conta = (k) => s.filter((i) => x.says[i][k] === x.says[x.culpado][k]).length, l = shuffle(x.qs.map((_, k) => k)).sort((a, b) => conta(b) - conta(a));
    const util = l.filter((k) => conta(k) <= s.length * 2 / 3), cl = util.length >= PISTAS ? util : l.slice(-PISTAS), vai = [cl[0], cl[cl.length >> 1], cl[cl.length - 1]]; // pista que serve para quase todos não elimina ninguém
    x.pistas = vai.map((k) => ({ k, q: x.qs[k].t, t: x.qs[k].ops[x.says[x.culpado][k]].pista, n: conta(k) })); // da mais comum para a mais rara
    x.n = 1; x.ready = []; r.phase = 'cri_pista'; due(r, PISTA);
  }
  function nextClue(r) { const x = r.r; x.ready = []; if (x.n >= PISTAS) { x.votes = {}; r.phase = 'cri_voto'; } else { x.n++; due(r, PISTA); } }
  function closeCrime(r) {
    const x = r.r; x.pego = unico(x, x.culpado);
    for (const i of x.ids) x.delta[i] = i === x.culpado ? (x.pego ? 0 : 3) : x.votes[i] === x.culpado ? 2 : 0;
    pay(r); r.phase = 'cri_fim';
  }

  /* ---------- Festa Surpresa ---------- */
  // Sala e cozinha. Time Surpresa: o aniversariante termina longe do linguarudo. Time Fofoca: os dois terminam juntos. Com número ímpar entra o penetra, que só aposta.
  function surpresa(r, list, ids) {
    const l = shuffle(ids), n = l.length, papel = { [l[0]]: 'aniv', [l[1]]: 'lingua' }; let k = 2; if (n % 2) papel[l[k++]] = 'penetra';
    for (let j = 0; k < n; k++, j++) papel[l[k]] = j % 2 ? 'fofoca' : 'amigo';
    const sala = Object.fromEntries(shuffle(ids).map((i, j) => [i, j < Math.ceil(n / 2) ? 's' : 'c'])), de = (c) => ids.filter((i) => sala[i] === c);
    r.r = { ids, papel, sala, lider: { s: someone(r, de('s')), c: someone(r, de('c')) }, ref: { s: [], c: [] }, quer: {}, vao: [], troca: n < 11 ? 1 : n < 16 ? 2 : 3, volta: 0, ready: [], aposta: null, delta: {} }; r.phase = 'sur_vai';
  }
  const room = (x, c) => x.ids.filter((i) => x.sala[i] === c);
  function toTalk(r) { const x = r.r; if (x.volta >= PAPO.length) return closeParty(r); x.ready = []; x.vao = []; x.ref = { s: [], c: [] }; x.quer = {}; x.virou = {}; r.phase = 'sur_conversa'; due(r, PAPO[x.volta]); }
  function swap(r) {
    const x = r.r, vai = {};
    for (const c of ['s', 'c']) { vai[c] = [...x.ref[c]]; for (const i of shuffle(room(x, c).filter((j) => j !== x.lider[c] && !vai[c].includes(j)))) if (vai[c].length < x.troca) vai[c].push(i); } // quem lidera não escolheu a tempo: o jogo sorteia
    for (const i of vai.s) x.sala[i] = 'c'; for (const i of vai.c) x.sala[i] = 's';
    x.vao = [...vai.s, ...vai.c]; x.volta++; x.ready = []; r.phase = 'sur_troca';
  }
  function closeParty(r) {
    const x = r.r, quem = (p) => x.ids.find((i) => x.papel[i] === p); x.juntos = x.sala[quem('aniv')] === x.sala[quem('lingua')]; x.vence = x.juntos ? 'f' : 's';
    for (const i of x.ids) x.delta[i] = x.papel[i] === 'penetra' ? (x.aposta === x.vence ? 3 : 0) : lado(x.papel[i]) === x.vence ? (['aniv', 'lingua'].includes(x.papel[i]) ? 3 : 2) : 0;
    pay(r); r.phase = 'sur_fim';
  }
  const lado = (p) => ['aniv', 'amigo'].includes(p) ? 's' : p === 'penetra' ? null : 'f';

  /* ---------- o que o servidor chama ---------- */
  const close = {
    mar_escreve: (r) => mesa(r, 'mar_mesa'), mar_mesa: closeMaria, dup_escreve: (r) => mesa(r, 'dup_mesa'), dup_mesa: closeDupla,
    quei_dica: toCheck, quei_ver: (r) => { r.phase = 'quei_chute'; }, quei_chute: (r) => closeWord(r, false), quei_julga: (r) => closeWord(r, false),
    tra_ver: toDraw, tra_vez: nextLine, tra_voto: closeTraco, tra_chute: (r) => endTraco(r, false), tra_julga: (r) => endTraco(r, false),
    cri_ficha: toClues, cri_pista: nextClue, cri_voto: closeCrime,
    sur_vai: toTalk, sur_conversa: swap, sur_troca: toTalk,
  };
  function isDone(r, i) {
    const x = r.r;
    switch (r.phase) {
      case 'mar_escreve': case 'dup_escreve': case 'cri_ficha': return !!x.says[i];
      case 'quei_dica': return i === x.alvo || !!x.says[i];
      case 'mar_mesa': case 'dup_mesa': return i !== boss(r);
      case 'quei_ver': return i !== confere(r, x.alvo);
      case 'quei_chute': return i !== x.alvo;
      case 'quei_julga': return i !== confere(r, x.alvo);
      case 'tra_ver': case 'cri_pista': case 'sur_vai': case 'sur_conversa': return x.ready.includes(i);
      case 'sur_troca': return !x.vao.includes(i) || x.ready.includes(i);
      case 'tra_vez': return i !== x.fila[x.at];
      case 'tra_voto': case 'cri_voto': return !!x.votes[i];
      case 'tra_chute': return i !== x.falso;
      case 'tra_julga': return i !== confere(r, x.falso);
    }
    return false;
  }
  const AUTO = ['mar_escreve', 'dup_escreve', 'quei_dica', 'tra_ver', 'tra_voto', 'cri_ficha', 'cri_pista', 'cri_voto', 'sur_vai', 'sur_conversa', 'sur_troca'];
  const done = (r) => { if (AUTO.includes(r.phase) && r.r.ids.every((i) => isDone(r, i))) close[r.phase](r); };
  const mine = (r, p, ...ph) => KINDS.includes(r.kind) && ph.includes(r.phase) && r.r?.ids.includes(p.id);
  const low = (x) => { const m = Math.min(...x.ids.map((i) => x.delta[i])), l = x.ids.filter((i) => x.delta[i] === m); return l.length < x.ids.length ? l : []; };
  return {
    KINDS, RESULTS, MIN, TIMED, has: (k) => KINDS.includes(k), start: { maria, dupla, queimada, traco, crime, surpresa }, settle() {}, done: isDone, next: () => false, arm, auto: done,
    few: (r, n) => MIN[r.kind] && n < MIN[r.kind] ? `${NO[r.kind]} precisa de pelo menos ${MIN[r.kind]} pessoas.` : '',
    force: (r) => close[r.phase]?.(r),
    volta(r) { const x = r.r, p = x.papel === 'adivinha' && get(r, x.alvo); if (p?.adivinha) p.adivinha--; }, // rodada pulada: a vez de quem ia adivinhar não se perde
    leave(r, pid) { // devolve false quando a rodada precisa recomeçar
      const x = r.r;
      if (r.kind === 'surpresa' || [x.alvo, x.falso, x.culpado].includes(pid) || x.ids.length <= (MIN[r.kind] || 3)) return false;
      const vez = r.phase === 'tra_vez' && x.fila[x.at] === pid;
      x.ids = x.ids.filter((i) => i !== pid); if (x.susp) x.susp = x.susp.filter((i) => i !== pid); if (x.ready) x.ready = x.ready.filter((i) => i !== pid);
      if (x.fila) x.fila = x.fila.filter((i, k) => k < x.at || i !== pid);
      if (x.votes) for (const i in x.votes) if (i === pid || x.votes[i] === pid) delete x.votes[i];
      for (const o of [x.says, x.delta]) if (o) delete o[pid];
      for (const l of [x.g, x.l]) if (l) for (const o of l) o.by = o.by.filter((i) => i !== pid);
      if (x.g) x.g = x.g.filter((o) => o.by.length); if (x.l) x.l = x.l.filter((o) => o.by.length);
      if ((r.phase === 'mar_mesa' || r.phase === 'dup_mesa') && !x.g.length) return false;
      if (vez) { x.rasc = null; x.at--; nextLine(r); }
      return true;
    },
    note(r, tried, count) {
      const x = r.r;
      if (r.kind === 'maria') for (const i of x.ids) if (x.says[i]) count(r, i, x.top.some((k) => x.g[k]?.by.includes(i)) ? 'maioria' : 'minoria');
      if (r.kind === 'queimada') tried(x.alvo, x.ok);
      if (r.kind === 'traco' || r.kind === 'crime') { const f = x.falso || x.culpado; for (const i in x.votes) if (i !== f) tried(i, x.votes[i] === f); count(r, f, x.pego ? 'pego' : 'escapou'); }
    },
    PAYS: {
      maria: (x) => x.nova ? [x.nova] : low(x), dupla: low, queimada: (x) => x.ok ? [] : [x.alvo], traco: (x) => x.pego && !x.ok ? [x.falso] : x.ids.filter((i) => i !== x.falso && x.votes[i] !== x.falso),
      crime: (x) => x.pego ? [x.culpado] : x.ids.filter((i) => i !== x.culpado && x.votes[i] !== x.culpado), surpresa: (x) => x.ids.filter((i) => !x.delta[i]),
    },
    acts: {
      tu_diz(r, p, m) { // Maria (1 resposta), Só Nós Dois (3) e Dica Queimada (1 ou 2 dicas)
        const x = r.r; if (!mine(r, p, 'mar_escreve', 'dup_escreve', 'quei_dica') || x.says[p.id] || p.id === x.alvo) return;
        const n = r.kind === 'dupla' ? 3 : x.cada || 1, l = [];
        for (const raw of (Array.isArray(m.l) ? m.l : []).slice(0, n)) {
          const t = clean(raw, 28).replace(/[\s.!?,]+$/, ''); if (!t) continue;
          if (r.kind === 'queimada') { if (/\s/.test(t)) return 'A dica é uma palavra só.'; if (parecida(x.w, t)) return `“${t}” entrega a palavra. Tente outra dica.`; }
          if (x.nao?.some((o) => raiz(o) === raiz(t))) return `“${t}” não vale nesta. Pense na segunda mais óbvia.`;
          if (l.some((o) => raiz(o) === raiz(t))) return `“${t}” está repetida.`;
          l.push(t);
        }
        if (l.length < n) return n === 1 ? 'Escreva alguma coisa.' : `Escreva ${n} respostas diferentes.`;
        if (x.casa) {
          const c = Array.isArray(m.c) ? m.c : [], tem = casas(r, p.id);
          if (c.length !== n || new Set(c).size !== n || !c.every((k) => Number.isInteger(k) && k >= 0 && k < 9 && !tem[k])) return 'Escolha 3 casas vazias.';
          x.casa[p.id] = c.slice();
        }
        x.says[p.id] = l; clock(r, p); done(r);
      },
      tu_junta(r, p, m) { // quem comanda junta duas respostas iguais escritas de outro jeito
        const x = r.r; if (!KINDS.includes(r.kind) || !['mar_mesa', 'dup_mesa'].includes(r.phase) || boss(r) !== p.id) return;
        const a = x.g.find((g) => g.k === m.a), b = x.g.find((g) => g.k === m.b); if (!a || !b || a === b) return;
        const [fica, sai] = b.by.length > a.by.length ? [b, a] : [a, b];
        fica.ks = [...(fica.ks || [fica.k]), ...(sai.ks || [sai.k])]; fica.by = [...new Set([...fica.by, ...sai.by])]; x.g = x.g.filter((g) => g !== sai).sort((c, d) => d.by.length - c.by.length); x.mexeu = true;
      },
      tu_separa(r, p) { const x = r.r; if (KINDS.includes(r.kind) && ['mar_mesa', 'dup_mesa'].includes(r.phase) && boss(r) === p.id) { x.g = juntas(todas(x)).sort((a, b) => b.by.length - a.by.length); x.mexeu = false; } },
      tu_conta(r, p) { if (KINDS.includes(r.kind) && ['mar_mesa', 'dup_mesa'].includes(r.phase) && boss(r) === p.id) close[r.phase](r); },
      tu_pronto(r, p, m) { const x = r.r; if (!mine(r, p, 'tra_ver', 'cri_pista', 'sur_vai', 'sur_conversa', 'sur_troca') || x.ready.includes(p.id) || (r.phase === 'cri_pista' && m.at !== x.n)) return; x.ready.push(p.id); done(r); },
      tu_vota(r, p, m) { const x = r.r; if (!mine(r, p, 'tra_voto', 'cri_voto') || x.votes[p.id] || m.id === p.id || !(x.susp || x.ids).includes(m.id)) return; x.votes[p.id] = m.id; clock(r, p); done(r); },
      quei_risca(r, p, m) { const x = r.r, o = x?.l?.[m.i]; if (mine(r, p, 'quei_ver') && p.id !== x.alvo && o && !o.igual) o.off = !o.off; },
      quei_mostra(r, p) { if (mine(r, p, 'quei_ver') && p.id === confere(r, r.r.alvo)) close.quei_ver(r); },
      tu_chuta(r, p, m) { // Dica Queimada e o falso pego do Traço Falso
        const x = r.r, q = r.phase === 'quei_chute'; if (!mine(r, p, 'quei_chute', 'tra_chute') || p.id !== (q ? x.alvo : x.falso)) return;
        const t = clean(m.text, 30), fim = q ? closeWord : endTraco;
        if (m.passa) return fim(r, false);
        if (!t) return 'Escreva o seu chute.';
        x.chute = t; clock(r, p); if (same(t, x.w) || raiz(t) === raiz(x.w)) fim(r, true); else r.phase = q ? 'quei_julga' : 'tra_julga';
      },
      tu_julga(r, p, m) { const x = r.r, q = r.phase === 'quei_julga'; if (mine(r, p, 'quei_julga', 'tra_julga') && p.id === confere(r, q ? x.alvo : x.falso)) (q ? closeWord : endTraco)(r, m.ok === true); },
      tra_risca(r, p, m) { const x = r.r; if (!mine(r, p, 'tra_vez') || x.fila[x.at] !== p.id || m.at !== x.at || !/^(?:[0-9a-f]{4}){1,260}$/.test(m.d)) return; x.rasc = { at: x.at, d: m.d }; clock(r, p); nextLine(r); },
      tra_rasc(r, p, m) { const x = r.r; if (mine(r, p, 'tra_vez') && x.fila[x.at] === p.id && m.at === x.at) x.rasc = /^(?:[0-9a-f]{4}){1,260}$/.test(m.d) ? { at: x.at, d: m.d } : null; },
      cri_resp(r, p, m) { const x = r.r; if (!mine(r, p, 'cri_ficha') || x.says[p.id] || !Array.isArray(m.v) || m.v.length !== x.qs.length || !m.v.every((v, k) => Number.isInteger(v) && x.qs[k].ops[v])) return; x.says[p.id] = m.v.slice(); clock(r, p); done(r); },
      sur_refem(r, p, m) { // quem lidera marca quem vai para o outro cômodo
        const x = r.r, c = x?.sala?.[p.id]; if (!mine(r, p, 'sur_conversa') || x.lider[c] !== p.id || m.id === p.id || x.sala[m.id] !== c) return;
        const l = x.ref[c]; if (l.includes(m.id)) x.ref[c] = l.filter((i) => i !== m.id); else x.ref[c] = [...l, m.id].slice(-x.troca);
      },
      sur_lider(r, p, m) { // mais da metade do cômodo quer outra pessoa: troca a liderança
        const x = r.r, c = x?.sala?.[p.id]; if (!mine(r, p, 'sur_conversa') || x.sala[m.id] !== c) return;
        if (x.quer[p.id] === m.id) delete x.quer[p.id]; else x.quer[p.id] = m.id;
        const g = room(x, c); if (m.id !== x.lider[c] && g.filter((i) => x.quer[i] === m.id).length * 2 > g.length) { x.lider[c] = m.id; x.virou = { ...x.virou, [c]: true }; x.ready = x.ready.filter((i) => !g.includes(i)); x.ref[c] = []; for (const i of g) delete x.quer[i]; }
      },
      sur_aposta(r, p, m) { const x = r.r; if (mine(r, p, 'sur_conversa') && x.papel[p.id] === 'penetra' && ['s', 'f'].includes(m.v)) x.aposta = m.v; },
    },
    view(r, me) {
      const x = r.r, ph = r.phase, end = RESULTS.includes(ph), eu = me.id, dentro = x.ids.includes(eu), v = { delta: end ? x.delta : undefined };
      if (TIMED.includes(ph)) Object.assign(v, { ms: Math.max(0, x.end - Date.now()), tempo: x.sec });
      if (r.kind === 'maria' || r.kind === 'dupla') {
        Object.assign(v, { q: x.q, said: x.says[eu] || null, mexeu: !!x.mexeu });
        if (ph === 'mar_mesa' || ph === 'dup_mesa') v.g = x.g.map((g) => ({ k: g.k, t: g.t, n: g.by.length })); // sem dono até contar os pontos
        if (end) v.g = x.g.map((g) => ({ t: g.t, by: g.by }));
        if (r.kind === 'maria') { v.nao = x.nao; v.dobro = x.dobro; if (end) v.todos = x.todos; v.ovelha = end ? x.ovelha : x.era; if (end) Object.assign(v, { top: x.top, nova: x.nova }); }
        else if (end) Object.assign(v, { pares: x.pares, npar: x.npar });
        if (x.casa) Object.assign(v, { cart: dentro ? casas(r, eu) : null, casa: x.casa[eu] || null }, end && { cheias: x.cheias, carts: Object.fromEntries(x.ids.map((i) => [i, casas(r, i).map((c) => c && c.c)])) }); // dos outros, só as marcas, e só depois da conta
      } else if (r.kind === 'queimada') {
        const sabe = dentro && eu !== x.alvo;
        Object.assign(v, { alvo: x.alvo, cada: x.cada, said: x.says[eu] || null, conf: confere(r, x.alvo), w: sabe || end ? x.w : null });
        if (end || (sabe && ph !== 'quei_dica')) v.l = x.l; else if (ph === 'quei_chute' || ph === 'quei_julga') { v.l = x.l.filter((o) => !o.off).map((o) => ({ t: o.t, by: [] })); v.nq = x.l.filter((o) => o.off).length; }
        if (ph === 'quei_julga' || end) v.chute = x.chute || null;
        if (end) Object.assign(v, { ok: x.ok, acertos: x.acertos });
      } else if (r.kind === 'traco') {
        Object.assign(v, { cat: x.cat, cor: x.cor, tr: x.tr, w: end || (dentro && eu !== x.falso) || (dentro && ph === 'tra_julga') ? x.w : null, falsa: dentro && eu === x.falso, vez: x.fila[x.at] || null, at: x.at, nt: x.fila.length, prox: x.fila[x.at + 1] || null, my: x.votes[eu] || null });
        if (ph === 'tra_julga' && eu === x.falso) v.w = null;
        if (['tra_chute', 'tra_julga'].includes(ph) || end) Object.assign(v, { falso: x.falso, chute: x.chute || null, conf: confere(r, x.falso) });
        if (end) Object.assign(v, { pego: x.pego, ok: x.ok, votes: x.votes });
      } else if (r.kind === 'crime') {
        v.crime = x.crime; v.my = x.votes[eu] || null;
        if (ph === 'cri_ficha') Object.assign(v, { qs: x.qs.map((q) => ({ t: q.t, ops: q.ops.map((o) => o.op) })), said: !!x.says[eu] });
        else {
          Object.assign(v, { n: x.n, np: PISTAS, ns: x.susp.length, susp: x.susp, culpa: dentro && eu === x.culpado, pistas: x.pistas.slice(0, x.n).map((q) => ({ q: q.q, t: q.t, n: q.n, minha: x.says[eu] ? x.qs[q.k].ops[x.says[eu][q.k]].op : null })) });
          if (end) Object.assign(v, { culpado: x.culpado, pego: x.pego, votes: x.votes, fichas: x.qs.map((q, k) => ({ t: q.t, ops: q.ops.map((o, j) => ({ t: o.op, by: x.susp.filter((i) => x.says[i][k] === j) })).filter((o) => o.by.length) })) });
        }
      } else {
        const c = x.sala[eu];
        Object.assign(v, { papel: x.papel[eu] || null, sala: c || null, volta: x.volta, voltas: PAPO.length, virou: !!x.virou?.[c], troca: x.troca, vao: ph === 'sur_troca' ? x.vao : [], aposta: x.papel[eu] === 'penetra' ? x.aposta : null, temPenetra: x.ids.length % 2 === 1 });
        if (c && !end) Object.assign(v, { gente: room(x, c), lider: x.lider[c], ref: x.ref[c], quer: Object.fromEntries(room(x, c).filter((i) => x.quer[i]).map((i) => [i, x.quer[i]])) }); // só o próprio cômodo
        if (end) Object.assign(v, { papeis: x.papel, salas: x.sala, juntos: x.juntos, vence: x.vence, apostou: x.aposta });
      }
      return v;
    },
  };
};
