/* Palavra do Prefeito: a mesa pergunta em voz alta, e o prefeito só responde pelos botões. Alguém que também sabe a palavra atrapalha em segredo. */
const { QUEIMADA } = require('../acervo/turma');

const TEMPO = 240, MAX = 36; // segundos e respostas
const CONTAM = ['sim', 'nao', 'talvez'], FOLEGO = 0.05; // parte do tempo que sobra, no mínimo, para quem desfaz

const jogo = (f) => {
  const vez = (r, i, k) => f.get(r, i)?.[k] || 0;
  const conta = (r, i, k, n) => { const p = f.get(r, i); if (p) p[k] = Math.max(0, (p[k] || 0) + n); };
  function prefeito(r, ids) { // na ordem da mesa, a partir de quem foi por último
    const mesa = f.tableOrder(r, ids), at = mesa.indexOf(r.preUlt), fila = f.rotate(mesa, at < 0 ? f.rnd(mesa.length) : (at + 1) % mesa.length);
    const m = Math.min(...fila.map((i) => vez(r, i, 'prePref')));
    return r.preUlt = fila.find((i) => vez(r, i, 'prePref') === m);
  }
  // quem sabotou menos sai mais, mas nunca é certeza: senão a mesa descobria por eliminação
  function sabotador(r, ids) {
    const m = Math.min(...ids.map((i) => vez(r, i, 'preSab')));
    return f.pick(ids.flatMap((i) => { const n = vez(r, i, 'preSab') - m; return n > 1 ? [] : n ? [i] : [i, i, i]; }));
  }
  function perguntar(r, parte) {
    r.phase = 'pre_pergunta'; f.due(r, TEMPO);
    if (parte < 1) { const { sec } = r.r; f.due(r, TEMPO * parte); r.r.sec = sec; } // a barra continua de onde estava
  }
  function votar(r, porque) {
    const x = r.r;
    x.porque = porque; x.sobra = Math.max(FOLEGO, (x.end - Date.now()) / 1000 / x.sec); x.votes = {};
    r.phase = 'pre_voto'; f.due(r, 0);
  }
  const feitas = (x) => x.falas.filter((v) => CONTAM.includes(v)).length;

  return {
    kind: 'prefeito', nome: 'Palavra do Prefeito', min: 4, tut: 4,
    skip: ['pre_papel'], timed: ['pre_pergunta'], results: ['pre_fim'], tv: ['pre_fim'], auto: ['pre_papel', 'pre_voto'], zera: ['prePref', 'preSab'],
    start(r, list, ids) {
      if (r.r?.pref && r.phase !== 'pre_fim') { conta(r, r.r.pref, 'prePref', -1); conta(r, r.r.sab, 'preSab', -1); } // rodada refeita: ninguém perde a vez
      const crianca = f.valid(r.cfg.packs).includes('criancas'), aqui = ids.filter((i) => f.online(f.get(r, i))), l = aqui.length > 1 ? aqui : ids;
      const w = f.pick(f.unheard(r, QUEIMADA.filter((o) => !(crianca && o.adult)), (o) => o.t)).t; f.played(r, w);
      const pref = prefeito(r, l), sab = sabotador(r, l.filter((i) => i !== pref));
      conta(r, pref, 'prePref', 1); conta(r, sab, 'preSab', 1);
      r.r = { ids, pref, sab, w, viu: {}, falas: [], votes: {}, delta: {} };
      r.phase = 'pre_papel';
    },
    close: {
      pre_papel: (r) => perguntar(r, 1),
      pre_pergunta: (r) => votar(r, r.r.end - Date.now() > 250 ? 'mesa' : 'tempo'), // com tempo sobrando, foi a mesa que quis votar
      pre_voto(r) {
        const x = r.r, n = {};
        for (const t of Object.values(x.votes)) n[t] = (n[t] || 0) + 1;
        x.achou = x.porque === 'achou';
        x.pego = !!n[x.sab] && x.ids.every((i) => i === x.sab || (n[i] || 0) < n[x.sab]); // o mais votado, sem empate
        for (const i of x.ids) x.delta[i] = i === x.sab ? (x.pego ? 0 : x.achou ? 2 : 3) : (x.achou ? 1 : 0) + (x.pego ? 1 : 0) + (x.votes[i] === x.sab ? 1 : 0);
        f.pay(r); r.phase = 'pre_fim';
      },
    },
    done: (r, i) => r.phase === 'pre_papel' ? !!r.r.viu[i] : r.phase === 'pre_voto' && !!r.r.votes[i],
    entra() {}, // quem chega no meio é morador: papel, voto e resposta só existem para quem tem
    leave(r, pid) {
      const x = r.r;
      for (const i in x.votes) if (x.votes[i] === pid) delete x.votes[i];
      return f.tira(r, pid) && pid !== x.pref && pid !== x.sab;
    },
    note(r, tried) { const x = r.r; for (const i in x.votes) if (i !== x.sab) tried(i, x.votes[i] === x.sab); },
    pays: (x) => x.pego ? [x.sab] : x.ids.filter((i) => i !== x.sab && x.votes[i] && x.votes[i] !== x.sab),
    acts: {
      pre_vi(r, p) { if (r.phase === 'pre_papel') r.r.viu[p.id] = true; },
      pre_diz(r, p, m) {
        const x = r.r;
        if (r.phase !== 'pre_pergunta' || p.id !== x.pref) return;
        if (m.v === 'achou') return votar(r, 'achou');
        if (m.v !== 'quente' && !CONTAM.includes(m.v)) return;
        x.falas.push(m.v);
        if (m.v !== 'quente' && feitas(x) >= MAX) votar(r, 'respostas');
      },
      pre_desfaz(r, p, m) { // { n } apaga a resposta de número n, só se ainda for a última; { volta } sai da votação
        const x = r.r;
        if (p.id !== x.pref) return;
        if (r.phase === 'pre_pergunta') { if (m.n === x.falas.length) x.falas.pop(); return; }
        if (!m.volta || r.phase !== 'pre_voto' || x.porque === 'tempo') return;
        if (x.porque === 'respostas') x.falas.pop();
        x.votes = {}; perguntar(r, x.sobra);
      },
      pre_vota(r, p, m) {
        const x = r.r;
        if (r.phase !== 'pre_voto' || x.votes[p.id] || m.id === p.id || m.id === x.pref || !x.ids.includes(m.id)) return;
        x.votes[p.id] = m.id; f.clock(r, p);
      },
    },
    view(r, me) {
      const x = r.r, papel = !x.ids.includes(me.id) ? null : me.id === x.pref ? 'prefeito' : me.id === x.sab ? 'sabotador' : 'morador';
      const v = { pref: x.pref, papel, falas: x.falas, max: MAX, ...(papel && papel !== 'morador' && { w: x.w }) };
      if (r.phase === 'pre_voto') return { ...v, achou: x.porque === 'achou', porque: x.porque, meu: x.votes[me.id] || null, volta: papel === 'prefeito' && x.porque !== 'tempo' };
      return r.phase === 'pre_fim' ? { ...v, w: x.w, sab: x.sab, votes: x.votes, achou: x.achou, pego: x.pego } : v;
    },
    bot(r, b, acts) {
      const x = r.r;
      if (r.phase === 'pre_papel') return acts.pre_vi(r, b, {});
      if (r.phase === 'pre_pergunta') { if (b.id === x.pref) acts.pre_diz(r, b, { v: f.rnd(14) ? f.pick(['sim', 'nao', 'nao', 'talvez', 'quente']) : 'achou' }); return; }
      if (!x.votes[b.id]) acts.pre_vota(r, b, { id: f.pick(x.ids.filter((i) => i !== b.id && i !== x.pref)) });
    },
  };
};

module.exports = jogo;
