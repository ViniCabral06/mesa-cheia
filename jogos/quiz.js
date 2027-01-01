/* Quiz do Casarão: quem erra a pergunta vai para uma prova; quem cai na prova vira fantasma e continua jogando; no fim, todos correm até a porta. A partida é uma rodada só. */
const { PERGUNTAS, CORREDOR } = require('../acervo/quiz');

const NQ = 8, PORTA = 11, VOLTAS = 12, VIVO = 2, FANTASMA = 0; // perguntas, casas do corredor, rodadas dele e onde cada um larga
const PAREDE = 1; // casas a mais para o fantasma que acerta os 3: sem isso, em partidas simuladas, o vivo vencia 97 de cada 100 em que havia dos dois
const ESCAPA = 10; // mais do que as 8 perguntas somadas: quem passa pela porta é sempre quem ganha a partida
const T = { pergunta: 20, certa: 7, prova: 14, prova_fim: 7, largada: 10, corredor: 15, corre: 6 }; // segundos
const RETRATOS = 20, MOSTRA = 7; // a prova dos retratos é mais longa: segundos no total e com os retratos à vista: 5 para decorar e 2 para a tela entrar
const TORCIDA = 1; // casas a mais na largada para quem mais acertou por quem torceu (empatou, todos levam). Com isso e a vez no empate, em partidas simuladas com 20 pessoas fortes, o fantasma passou de 1 para 9 vitórias em 100
const PROVAS = ['tacas', 'sombras', 'retratos'], ROSTOS = ['ketchup', 'maionese', 'picles', 'cebola', 'queijo', 'sal']; // os de public/elenco.js
const lugares = (n) => Math.min(20, Math.max(5, Math.ceil(n * 1.6))); // esconderijos: com 5 para muita gente, quase todos cairiam

const jogo = (f) => {
  // cada tela tem um número: toque que chega atrasado traz o da tela anterior e não vale
  function abre(r, fase, s = T[fase]) { const x = r.r; x.passo++; x.vai = {}; r.phase = `qui_${fase}`; f.due(r, s); }
  function sorteia(r, lista, txt) {
    const x = r.r, crianca = f.valid(r.cfg.packs).includes('criancas');
    const o = f.pick(f.unheard(r, lista.filter((o) => !x.saiu.includes(txt(o)) && !(crianca && o.adult)), txt));
    x.saiu.push(txt(o)); f.played(r, txt(o));
    return o;
  }
  function pergunta(r) {
    const x = r.r, { q, v, m } = sorteia(r, PERGUNTAS, (o) => o.q), ops = f.shuffle([v, ...m]);
    x.num++; x.q = { txt: q, ops, certa: ops.indexOf(v) }; x.resp = {}; x.reus = [];
    abre(r, 'pergunta');
  }
  function prova(r) {
    const x = r.r;
    if (!x.saco.length) { x.saco = f.shuffle(PROVAS); if (x.saco.at(-1) === x.prova.tipo) x.saco.reverse(); }
    const tipo = x.saco.pop();
    x.prova = { tipo, ruins: f.shuffle([0, 1, 2, 3]).slice(0, 1), luz: 1 + f.rnd(5), casas: lugares(x.reus.length), ordem: f.shuffle(ROSTOS).slice(0, 5) };
    x.prova.cartas = f.shuffle(x.prova.ordem); x.faz = {}; x.torce = {}; x.caiu = [];
    abre(r, 'prova', tipo === 'retratos' ? RETRATOS : T.prova);
    x.mostra = x.end - x.sec * 1000 * (1 - MOSTRA / RETRATOS);
  }
  function largada(r) {
    const x = r.r;
    const m = Math.max(...x.ids.map((i) => x.palpites[i]));
    x.volta = 0; x.frente = x.ids.filter((i) => m && x.palpites[i] === m);
    x.pos = Object.fromEntries(x.ids.map((i) => [i, (x.alma[i] ? FANTASMA : VIVO) + (x.frente.includes(i) ? TORCIDA : 0)]));
    abre(r, 'largada');
  }
  const segue = (r) => r.r.num < NQ ? pergunta(r) : largada(r);
  const vem = (x) => x.num < NQ ? 'pergunta' : 'largada';
  function corredor(r) {
    const x = r.r, o = sorteia(r, CORREDOR, (o) => o.tema);
    x.volta++; x.tema = { txt: o.tema, itens: f.shuffle(o.itens).slice(0, 3) }; x.marca = {}; x.em = {};
    abre(r, 'corredor');
  }
  function salvo(x, i) {
    const { tipo, ruins, luz, ordem } = x.prova, v = x.faz[i];
    if (v === undefined) return false;
    if (tipo === 'tacas') return !ruins.includes(v);
    if (tipo === 'retratos') return v.every((k, n) => k === ordem[n]);
    return x.reus.length === 1 ? v !== luz : !x.reus.some((o) => o !== i && x.faz[o] === v);
  }
  // quem passou pela porta nesta rodada; na última, quem está mais longe. Empate: fantasma passa depois, menos o que torceu melhor; entre iguais, quem respondeu antes
  function venceu(x) {
    const m = Math.max(...x.ids.map((i) => x.pos[i]));
    const l = x.ids.filter((i) => m >= PORTA ? x.pos[i] >= PORTA : x.volta >= VOLTAS && x.pos[i] === m), t = (i) => x.em[i] ?? Infinity, depois = (i) => !!x.alma[i] && !x.frente.includes(i);
    return l.sort((a, b) => depois(a) - depois(b) || (t(a) < t(b) ? -1 : t(a) > t(b) ? 1 : 0))[0] || null;
  }
  const almas = (x) => x.ids.filter((i) => x.alma[i]);
  const pronta = (l) => !!l && l.every((v) => v !== null);

  return {
    kind: 'quiz', nome: 'Quiz do Casarão', min: 3, tut: 4,
    timed: Object.keys(T).map((k) => `qui_${k}`), results: ['qui_fim'], tv: ['qui_fim'],
    auto: Object.keys(T).filter((k) => k !== 'corre').map((k) => `qui_${k}`), // a corrida dura o tempo de os bonecos andarem
    rodadas: () => 1,
    start(r, list, ids) {
      r.r = { ids, delta: {}, passo: 0, num: 0, saiu: [], saco: f.shuffle(PROVAS), alma: {}, tarde: {}, certas: Object.fromEntries(ids.map((i) => [i, 0])), palpites: Object.fromEntries(ids.map((i) => [i, 0])), chutes: Object.fromEntries(ids.map((i) => [i, []])) };
      pergunta(r);
    },
    close: {
      qui_pergunta(r) {
        const x = r.r;
        for (const i of x.ids) {
          const ok = x.resp[i] === x.q.certa;
          if (i in x.resp) x.chutes[i].push(ok);
          if (ok) x.certas[i]++; else if (!x.alma[i]) x.reus.push(i);
        }
        abre(r, 'certa');
      },
      qui_certa: (r) => r.r.reus.length ? prova(r) : segue(r),
      qui_prova(r) {
        const x = r.r;
        if (!x.reus.length) return segue(r); // quem estava na prova saiu da sala
        x.caiu = x.reus.filter((i) => !salvo(x, i));
        for (const i of x.caiu) x.alma[i] = true;
        for (const i in x.torce) if (!x.caiu.includes(x.torce[i])) x.palpites[i]++;
        // onde a lanterna bateu: fica guardado, porque alguém pode sair da sala com o resultado na tela
        if (x.prova.tipo === 'sombras') x.prova.acesos = x.reus.length === 1 ? [x.prova.luz] : [...new Set(x.caiu.map((i) => x.faz[i]).filter((v) => v !== undefined))];
        abre(r, 'prova_fim');
      },
      qui_prova_fim: segue,
      qui_largada: corredor,
      qui_corredor(r) {
        const x = r.r;
        x.anda = {};
        for (const i of x.ids) {
          const n = x.tema.itens.filter((t, k) => x.marca[i]?.[k] === t.ok).length;
          x.anda[i] = n + (n === 3 && x.alma[i] ? PAREDE : 0); x.pos[i] = Math.min(PORTA, x.pos[i] + x.anda[i]);
        }
        x.venceu = venceu(x);
        abre(r, 'corre');
      },
      qui_corre(r) {
        const x = r.r;
        if (!x.venceu) return corredor(r);
        for (const i of x.ids) x.delta[i] = x.certas[i] + (i === x.venceu ? ESCAPA : 0);
        f.pay(r); x.passo++; r.phase = 'qui_fim';
      },
    },
    // na 1ª pergunta ninguém perdeu nada: entra vivo. Depois, entra como fantasma: não passou pelas provas dos outros, então larga atrás
    entra(r, pid) {
      const x = r.r;
      x.certas[pid] = 0; x.palpites[pid] = 0; x.chutes[pid] = []; x.tarde[pid] = true; x.vai[pid] = true;
      if (x.num > 1 || r.phase !== 'qui_pergunta') x.alma[pid] = true;
      if (x.pos) x.pos[pid] = FANTASMA;
      if (r.phase === 'qui_corre') x.anda[pid] = 0;
    },
    leave(r, pid) {
      const x = r.r;
      for (const i in x.torce) if (x.torce[i] === pid) delete x.torce[i];
      const segueJogo = f.tira(r, pid);
      if (r.phase === 'qui_corre' && x.venceu === pid && x.ids.length) x.venceu = venceu(x);
      return segueJogo;
    },
    done(r, i) {
      const x = r.r;
      if (r.phase === 'qui_pergunta') return x.resp[i] !== undefined;
      if (r.phase === 'qui_prova') return x.reus.includes(i) ? x.faz[i] !== undefined : !x.reus.length || !!x.torce[i] || !!x.vai[i]; // espera a torcida, que vale; quem acabou de chegar não segura ninguém
      return r.phase === 'qui_corredor' ? pronta(x.marca[i]) : !!x.vai[i];
    },
    pays(x) {
      const ids = x.ids.filter((i) => !x.tarde[i]), m = Math.min(...ids.map((i) => x.pos[i])), l = ids.filter((i) => x.pos[i] === m); // quem entrou tarde largou atrás
      return l.length < ids.length ? l : [];
    },
    note(r, tried) { for (const i of r.r.ids) for (const ok of r.r.chutes[i]) tried(i, ok); },
    acts: {
      qui_resp(r, p, m) { // dá para trocar enquanto a pergunta estiver na tela
        const x = r.r;
        if (r.phase !== 'qui_pergunta' || m.n !== x.passo || !Number.isInteger(m.v) || m.v < 0 || m.v > 3) return;
        if (x.resp[p.id] === undefined) f.clock(r, p);
        x.resp[p.id] = m.v;
      },
      qui_prova(r, p, m) {
        const x = r.r, { tipo, casas, ordem } = x.prova || {}, { v } = m;
        if (r.phase !== 'qui_prova' || m.n !== x.passo || !x.reus.includes(p.id) || x.faz[p.id] !== undefined) return;
        if (tipo === 'retratos' ? !Array.isArray(v) || v.length !== 5 || !ordem.every((k) => v.includes(k)) : !Number.isInteger(v) || v < (tipo === 'tacas' ? 0 : 1) || v > (tipo === 'tacas' ? 3 : casas)) return;
        x.faz[p.id] = tipo === 'retratos' ? [...v] : v;
      },
      qui_torce(r, p, m) { const x = r.r; if (r.phase === 'qui_prova' && m.n === x.passo && !x.reus.includes(p.id) && x.reus.includes(m.id)) x.torce[p.id] = m.id; },
      qui_marca(r, p, m) { // { l } com true, false ou null: o que foi marcado até a hora vale
        const x = r.r, { l } = m;
        if (r.phase !== 'qui_corredor' || m.n !== x.passo || !Array.isArray(l) || l.length !== 3 || !l.every((v) => v === null || typeof v === 'boolean')) return;
        const antes = pronta(x.marca[p.id]);
        x.marca[p.id] = [...l]; x.em[p.id] = Date.now();
        if (!pronta(l)) return f.QUIETO;
        if (!antes) f.clock(r, p);
      },
      qui_vai(r, p, m) { if (m.n === r.r.passo && ['qui_certa', 'qui_prova_fim', 'qui_largada'].includes(r.phase)) r.r.vai[p.id] = true; },
    },
    view(r, me) {
      const x = r.r, v = { passo: x.passo, num: x.num, nq: NQ, alma: almas(x), certas: x.certas };
      const corrida = { porta: PORTA, pos: x.pos, volta: x.volta, voltas: VOLTAS };
      const pv = x.prova && { tipo: x.prova.tipo, reus: x.reus, casas: x.prova.casas, torce: x.torce };
      switch (r.phase) {
        case 'qui_pergunta': return { ...v, q: { txt: x.q.txt, ops: x.q.ops }, meu: x.resp[me.id] ?? null };
        case 'qui_certa': return { ...v, q: { txt: x.q.txt, ops: x.q.ops }, certa: x.q.certa, resp: x.resp, reus: x.reus, vem: x.reus.length ? 'prova' : vem(x) };
        case 'qui_prova': {
          const ver = Math.max(0, x.mostra - Date.now());
          return { ...v, ...pv, so: x.reus.length === 1, meu: x.faz[me.id] ?? null, ...(pv.tipo === 'retratos' && { cartas: x.prova.cartas, ver, ...(ver && { ordem: x.prova.ordem }) }) };
        }
        case 'qui_prova_fim': return { ...v, ...pv, faz: x.faz, caiu: x.caiu, palpites: x.palpites, vem: vem(x), ...(pv.tipo === 'tacas' ? { ruins: x.prova.ruins } : pv.tipo === 'retratos' ? { ordem: x.prova.ordem } : { acesos: x.prova.acesos }) };
        case 'qui_largada': return { ...v, ...corrida, frente: x.frente };
        case 'qui_corredor': return { ...v, ...corrida, tema: x.tema.txt, itens: x.tema.itens.map((t) => t.txt), meu: x.marca[me.id] || null };
        case 'qui_corre': return { ...v, ...corrida, tema: x.tema.txt, itens: x.tema.itens, meu: x.marca[me.id] || null, anda: x.anda, venceu: x.venceu };
        default: return { ...v, ...corrida, venceu: x.venceu };
      }
    },
    bot(r, b, acts) {
      const x = r.r, n = x.passo, ph = r.phase;
      if (ph === 'qui_pergunta') { if (x.resp[b.id] === undefined) acts.qui_resp(r, b, { n, v: f.rnd(2) ? x.q.certa : f.rnd(4) }); return; }
      if (ph === 'qui_prova') {
        const { tipo, casas, ordem } = x.prova;
        if (!x.reus.includes(b.id)) { if (!x.torce[b.id]) acts.qui_torce(r, b, { n, id: f.pick(x.reus) }); return; }
        if (x.faz[b.id] !== undefined) return;
        return acts.qui_prova(r, b, { n, v: tipo === 'tacas' ? f.rnd(4) : tipo === 'sombras' ? 1 + f.rnd(casas) : f.rnd(4) ? [...ordem] : f.shuffle(ordem) });
      }
      if (ph === 'qui_corredor') { if (!pronta(x.marca[b.id])) acts.qui_marca(r, b, { n, l: x.tema.itens.map((t) => f.rnd(10) < 7 ? t.ok : !t.ok) }); return; }
      if (!x.vai[b.id]) acts.qui_vai(r, b, { n });
    },
  };
};

module.exports = Object.assign(jogo, { NQ, PORTA, VOLTAS, VIVO, ESCAPA });
