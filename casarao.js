// Quem Matou o Mostarda?: um caso no Casarão. Todos jogam ao mesmo tempo: rolam os dados, andam pelo tabuleiro, perguntam e mostram cartas.
// Fases: cas_anda (dados, andar, perguntar) > cas_mostra (quem tem mais de uma carta escolhe) > cas_pista (o que cada um descobriu) > ... > cas_final > det_fim
const TAB = require('./public/tabuleiro');
const S = ['ketchup', 'maionese', 'picles', 'cebola', 'queijo', 'sal'], A = ['frigideira', 'rolo', 'ralador', 'garfo', 'canudo', 'peixe'], C = Object.keys(TAB.salas);
const VOLTAS = 6, VOZ = [1, 3, 5]; // depois destas rodadas tem interrogatório
const INTERROGA = [ // {s} é o suspeito; a pessoa sorteada responde em voz alta, no papel dele
  'Por que tem mostarda na sua roupa?', 'Onde você estava quando a luz apagou?', 'Por que você riu no velório?', 'O que tinha na mala que você jogou no lago?', 'Quem é a pessoa da foto no seu bolso?', 'Por que você comprou duas passagens só de ida?',
  'Você devia dinheiro para o Mostarda?', 'Por que o seu relógio parou na hora do crime?', 'O que você cochichou para a vítima no jantar?', 'Por que você já estava de luto ontem?', 'De quem é este bilhete de amor?', 'Por que você tentou ir embora pela janela?',
  'Que barulho foi aquele no seu quarto?', 'Por que o testamento tem o seu nome escrito a lápis?', 'O que você estava enterrando na horta?', 'Por que o cachorro da casa late só para você?',
];
module.exports = ({ pick, shuffle, rnd, due, done, mine, pay, clock = () => {} }) => {
  const vazias = (x) => TAB.corredor.filter((c) => !x.lupas.includes(c) && !Object.values(x.pos).includes(c) && !Object.values(TAB.salas).some((s) => s.portas.includes(c)));
  function comeca(r, list, ids) {
    const crime = { s: pick(S), c: pick(C), a: pick(A) }, n = ids.length;
    let deck = shuffle([...S, ...C, ...A].filter((c) => !Object.values(crime).includes(c)));
    const abertas = deck.splice(0, n === 5 ? 5 : 3); // cartas inocentes que todos veem
    while (deck.length < n * 2) deck = [...deck, ...shuffle(deck)]; // mesa grande: algumas cartas têm duas cópias
    if (n > 6) deck = deck.slice(0, Math.max(n * 2, 12));
    const hands = Object.fromEntries(ids.map((i) => [i, []]));
    for (const c of deck) { const q = ids.filter((i) => !hands[i].includes(c)), m = Math.min(...q.map((i) => hands[i].length)); hands[pick(q.filter((i) => hands[i].length === m))].push(c); }
    const salas = shuffle(C), nova = shuffle(C);
    r.r = {
      ids, order: shuffle(ids), crime, abertas, hands, vez: 0, delta: {}, lacre: {}, casca: {}, usouCasca: {}, lupas: [], log: [], qs: [], ready: [], trilha: {}, seq: 0, tombos: {},
      seen: Object.fromEntries(ids.map((i) => [i, Object.fromEntries([...abertas.map((c) => [c, 'saiu']), ...hands[i].map((c) => [c, 'eu'])])])),
      pos: Object.fromEntries(ids.map((i, k) => [i, salas[k % 6]])), npc: Object.fromEntries(S.map((s, k) => [s, nova[k]])), rasc: {}, faro: {}, vozes: [], perguntas: shuffle(INTERROGA),
    };
    rodada(r);
  }
  function rodada(r) {
    const x = r.r; x.vez++; x.dado = {}; x.foi = {}; x.perg = {}; x.qs = []; x.ready = []; x.trilha = {}; x.tombos = {}; x.achou = {};
    const lupas = x.ids.length > 6 ? 4 : 3;
    while (x.lupas.length < lupas) x.lupas.push(pick(vazias(x)));
    r.phase = 'cas_anda'; due(r, x.vez === 1 ? 75 : 50);
  }
  const roda = (x, i) => { const k = x.order.indexOf(i); return [...x.order.slice(k + 1), ...x.order.slice(0, k)]; };
  const pistaNova = (x, i) => { const n = x.ids.filter((o) => o !== i).flatMap((o) => x.hands[o].map((c) => [c, o])).filter(([c]) => !x.seen[i][c]); return n.length ? pick(n) : null; };
  function fechaAnda(r) {
    const x = r.r;
    if (x.qs.some((q) => q.opts && !q.card)) { r.phase = 'cas_mostra'; due(r, 20); } else pista(r);
  }
  function pista(r) {
    const x = r.r;
    for (const q of x.qs) {
      if (q.opts && !q.card) q.card = pick(q.opts); // demorou: o jogo mostra uma
      if (q.card) x.seen[q.by][q.card] ||= q.who;
      x.log.unshift({ v: x.vez, by: q.by, s: q.s, c: q.c, a: q.a, who: q.who || null, pulou: q.pulou });
    }
    r.phase = 'cas_pista'; due(r, 30);
  }
  function fechaPista(r) {
    const x = r.r, n = Object.keys(x.lacre).length;
    if (VOZ.includes(x.vez) && x.vozV !== x.vez && n * 2 < x.ids.length) return interroga(r);
    if (x.vez >= VOLTAS || n * 2 >= x.ids.length) { if (n >= x.ids.length) return fim(r); r.phase = 'cas_final'; due(r, 60); return; }
    rodada(r);
  }
  function interroga(r) { // alguém vira o suspeito mais citado da rodada e se defende; se a mesa acreditar, espia uma carta
    const x = r.r, conta = (s) => x.qs.filter((q) => q.s === s).length, m = Math.max(...S.map(conta)), antes = x.ids.filter((i) => !x.vozes.includes(i));
    const by = pick(antes.length ? antes : x.ids); x.vozes.push(by); x.vozV = x.vez;
    x.voz = { by, s: pick(S.filter((s) => conta(s) === m)), p: x.perguntas.pop() || INTERROGA[0], v: {} }; r.phase = 'cas_voz'; due(r, 45);
  }
  function fechaVoz(r) {
    const x = r.r, l = Object.values(x.voz.v), sim = l.filter((v) => v === 's').length;
    if (sim > 0 && sim * 2 >= l.length) { const n = pistaNova(x, x.voz.by); if (n) x.seen[x.voz.by][n[0]] = n[1]; x.voz.card = n ? n[0] : null; x.voz.ok = true; }
    if (sim * 2 !== l.length) for (const i in x.voz.v) if ((x.voz.v[i] === 's') === (sim * 2 > l.length)) x.faro[i] = (x.faro[i] || 0) + 1; // votou com a maioria
    r.phase = 'cas_vozr'; due(r, 7);
  }
  function fim(r) {
    const x = r.r, ok = {}; x.end = 0;
    for (const i of x.ids) if (!x.lacre[i] && x.rasc[i]) x.lacre[i] = { ...x.rasc[i], v: 99, n: 99 }; // escolheu e não lacrou a tempo: vale o que marcou
    for (const i of x.ids) ok[i] = ['s', 'c', 'a'].filter((k) => x.lacre[i]?.[k] === x.crime[k]).length;
    const certos = x.ids.filter((i) => ok[i] === 3).sort((a, b) => x.lacre[a].n - x.lacre[b].n);
    for (const i of x.ids) x.delta[i] = ok[i] * 2 + (ok[i] === 3 ? 3 : 0) + (i === certos[0] && x.lacre[i].n < 99 ? 2 : 0) + (x.faro[i] || 0); // o primeiro a lacrar certo ganha mais 2
    x.ok = ok; x.win = certos[0] || null; pay(r); r.phase = 'det_fim';
  }
  const lacra = (r, p, m) => {
    const x = r.r;
    if (!mine(r, p, 'cas_anda', 'cas_mostra', 'cas_pista', 'cas_final') || x.lacre[p.id] || !S.includes(m.s) || !C.includes(m.c) || !A.includes(m.a)) return;
    x.lacre[p.id] = { s: m.s, c: m.c, a: m.a, v: x.vez, n: Object.keys(x.lacre).length + 1 }; clock(r, p); done(r);
  };
  return {
    comeca, close: { cas_anda: fechaAnda, cas_mostra: pista, cas_pista: fechaPista, cas_voz: fechaVoz, cas_vozr: fechaPista, cas_final: fim }, fases: ['cas_anda', 'cas_mostra', 'cas_pista', 'cas_voz', 'cas_vozr', 'cas_final'],
    pronto(x, ph, i) {
      if (ph === 'cas_anda') return !!x.perg[i] || !!x.lacre[i];
      if (ph === 'cas_mostra') return !x.qs.some((q) => q.who === i && !q.card);
      if (ph === 'cas_pista') return x.ready.includes(i);
      if (ph === 'cas_voz') return i === x.voz.by ? x.ids.every((o) => o === i || x.voz.v[o]) : !!x.voz.v[i];
      if (ph === 'cas_vozr') return false;
      return !!x.lacre[i];
    },
    sai(r, pid) { // as cartas de quem saiu viram cartas abertas
      const x = r.r;
      for (const q of x.qs) if (q.who === pid && !q.card) q.card = pick(q.opts);
      for (const i of x.ids) if (i !== pid) for (const c of x.hands[pid] || []) x.seen[i][c] ||= 'saiu';
      x.ids = x.ids.filter((i) => i !== pid); x.order = x.order.filter((i) => i !== pid); x.qs = x.qs.filter((q) => q.by !== pid);
      for (const c in x.casca) if (x.casca[c] === pid) delete x.casca[c];
      if (x.voz?.by === pid && r.phase === 'cas_voz') { x.voz.v = {}; fechaVoz(r); }
      if (x.voz) delete x.voz.v[pid];
      for (const o of [x.rasc, x.faro, x.pos, x.hands, x.lacre, x.perg, x.foi, x.dado, x.trilha]) delete o[pid];
      return x.ids.length >= 3;
    },
    acts: {
      casDado(r, p) {
        const x = r.r; if (!mine(r, p, 'cas_anda') || x.dado[p.id]) return;
        x.dado[p.id] = 4 + rnd(3); // de 4 a 6: sempre dá para chegar a outro cômodo, mas nunca a todos
      },
      casVai(r, p, m) {
        const x = r.r, d = x.dado?.[p.id], to = String(m.to || '');
        if (!mine(r, p, 'cas_anda') || !d || x.foi[p.id]) return;
        const c = TAB.alcance(x.pos[p.id], d)[to], sala = !!TAB.salas[to], lupa = x.lupas.includes(to);
        if (!c) return;
        if (c.length < 2) return 'Vá para outro lugar da casa!';
        if (!sala && !lupa) return TAB.corredor.includes(to) && !m.lupa ? undefined : 'Alguém pegou a lupa antes!';
        x.pos[p.id] = to; x.foi[p.id] = true; x.trilha[p.id] = { c, n: ++x.seq };
        if (lupa) {
          x.lupas = x.lupas.filter((l) => l !== to); const n = pistaNova(x, p.id);
          if (n) x.seen[p.id][n[0]] = n[1];
          x.achou[p.id] = n ? n[0] : 'nada'; x.perg[p.id] = true; done(r); return;
        }
        const dono = x.casca[to];
        if (dono && dono !== p.id && c.length > 1 && x.ids.includes(dono)) { // escorregou: quem armou a casca vê uma carta
          const v = x.hands[p.id].filter((o) => !x.seen[dono][o]), card = pick(v.length ? v : x.hands[p.id]);
          x.seen[dono][card] ||= p.id; x.tombos[p.id] = { dono, card, sala: to }; delete x.casca[to];
        }
      },
      casPerg(r, p, m) {
        const x = r.r; if (!mine(r, p, 'cas_anda') || !x.foi[p.id] || x.perg[p.id] || !S.includes(m.s) || !A.includes(m.a)) return;
        const c = x.pos[p.id]; if (!TAB.salas[c]) return;
        const q = { by: p.id, s: m.s, c, a: m.a, who: null, pulou: [] };
        for (const i of roda(x, p.id)) { const o = x.hands[i].filter((k) => [m.s, c, m.a].includes(k)); if (o.length) { q.who = i; q.opts = o; if (o.length === 1) q.card = o[0]; break; } q.pulou.push(i); }
        x.qs.push(q); x.perg[p.id] = true; x.npc[m.s] = c; clock(r, p); done(r);
      },
      casCasca(r, p) {
        const x = r.r, c = x.pos[p.id]; if (!mine(r, p, 'cas_anda') || !x.foi[p.id] || x.usouCasca[p.id] || !TAB.salas[c]) return;
        if (x.casca[c]) return 'Já tem uma casca aqui. Cuidado!';
        x.casca[c] = p.id; x.usouCasca[p.id] = true;
      },
      casMostra(r, p, m) { const q = r.r?.qs?.find((o) => o.by === m.by && o.who === p.id && !o.card); if (!mine(r, p, 'cas_mostra') || !q || !q.opts.includes(m.card)) return; q.card = m.card; clock(r, p); done(r); },
      casPronto(r, p) { const x = r.r; if (mine(r, p, 'cas_pista') && !x.ready.includes(p.id)) { x.ready.push(p.id); done(r); } },
      casLacra: lacra,
      casRasc(r, p, m) { const x = r.r; if (mine(r, p, 'cas_anda', 'cas_pista', 'cas_final') && !x.lacre[p.id]) x.rasc[p.id] = { s: S.includes(m.s) ? m.s : null, c: C.includes(m.c) ? m.c : null, a: A.includes(m.a) ? m.a : null }; },
      casVoz(r, p, m) { const x = r.r; if (!mine(r, p, 'cas_voz') || p.id === x.voz.by || !['s', 'n'].includes(m.v)) return; x.voz.v[p.id] = m.v; done(r); },
    },
    view(r, me, v) {
      const x = r.r, ph = r.phase, eu = me.id, minha = x.qs.find((q) => q.by === eu);
      const viu = ph === 'cas_pista' || ph === 'cas_final';
      Object.assign(v, {
        vez: x.vez, voltas: VOLTAS, pos: x.pos, npc: x.npc, lupas: x.lupas, trilha: x.trilha, dado: x.dado[eu] || null, foi: !!x.foi[eu], perg: !!x.perg[eu], seen: x.seen[eu] || {}, hand: x.hands[eu] || [], log: x.log.slice(0, 40),
        casca: Object.keys(x.casca).filter((c) => x.casca[c] === eu), temCasca: !x.usouCasca[eu] && x.ids.includes(eu), tombo: x.tombos[eu] || null, pegos: Object.entries(x.tombos).filter(([, t]) => t.dono === eu).map(([i, t]) => ({ i, card: t.card, sala: t.sala })), caidos: Object.keys(x.tombos),
        achou: x.achou[eu] || null, lacres: Object.fromEntries(Object.entries(x.lacre).map(([i, l]) => [i, l.v])), lacre: x.lacre[eu] || null, andando: x.ids.filter((i) => !x.foi[i]),
        minha: minha ? { s: minha.s, c: minha.c, a: minha.a, who: minha.who, pulou: minha.pulou, card: viu ? minha.card || null : null } : null,
        pede: ph === 'cas_mostra' ? x.qs.filter((q) => q.who === eu && !q.card).map((q) => ({ by: q.by, s: q.s, c: q.c, a: q.a, opts: q.opts })) : [],
      });
      if (viu) { // quem está no mesmo cômodo escuta se a carta mostrada era suspeito, lugar ou arma
        v.escuta = x.qs.filter((q) => q.by !== eu && q.who !== eu && q.card && x.pos[q.by] === x.pos[eu]).map((q) => ({ by: q.by, who: q.who, tipo: q.card === q.s ? 's' : q.card === q.c ? 'c' : 'a', s: q.s, c: q.c, a: q.a }));
        v.mostrei = x.qs.filter((q) => q.who === eu).map((q) => ({ by: q.by, card: q.card }));
        v.qs = x.qs.map((q) => ({ by: q.by, s: q.s, c: q.c, a: q.a, who: q.who }));
      }
      if (ph === 'cas_voz' || ph === 'cas_vozr') v.voz = { by: x.voz.by, s: x.voz.s, p: x.voz.p, meu: x.voz.v[eu] || null, n: Object.keys(x.voz.v).length, ok: !!x.voz.ok, card: eu === x.voz.by ? x.voz.card || null : null };
      if (ph === 'det_fim') Object.assign(v, { crime: x.crime, win: x.win, palpites: x.lacre, ok: x.ok });
    },
  };
};
module.exports.CARTAS = { S, C, A };
