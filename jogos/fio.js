/* Corte o Fio: a mesa inteira contra a bomba. Cada um vê só os próprios fios, em ordem; para cortar, é preciso achar o par na mão de outra pessoa.
   Um fio é { v: o valor (com meio, é vermelho), c: cortado, m: mostrado à mesa }, e só a posição dele sai daqui: a visão nunca traz um fio fechado de outra pessoa. */
const DICA = 60, VEZ = 60, SUSPENSE = 2.2, MOSTRA = 3.2, CERTO = 1.8, BUM = 4; // segundos
const COPIAS = 4, MESA = 'mesa'; // MESA: os fios abertos de quem foi embora
const NIVEIS = [null, [6, 0], [8, 1], [9, 1], [10, 2], [12, 2], [12, 3]]; // [números, vermelhos]
const EXPLODE = 4, SUSTO = 2, FOLGA = 3; // o nível em que o vermelho passa a explodir na hora. Nos níveis 2 e 3 ele gasta SUSTO erros, e o detonador aguenta FOLGA em qualquer mesa
const PONTOS = 3, AJUDAS = 2; // AJUDAS: vezes em que cada um pode mostrar um fio em lugar de cortar. Sem isso, a mesa era obrigada a apontar no escuro, e o vermelho decidia quase toda partida

const DUVIDA = 0.25; // distância do palpite a partir da qual o robô prefere mostrar um fio

const azul = (o) => Number.isInteger(o.v);
const fechado = (o) => !o.c && azul(o); // o que ainda dá para cortar
const todos = (x) => Object.values(x.fios).flat();
const faltam = (x, v) => COPIAS - todos(x).filter((o) => o.v === v && o.c).length;
const meus = (x, i, v) => x.fios[i].filter((o) => o.v === v && !o.c);
const publico = (o) => o.c || o.m ? [azul(o) ? o.v : 0, o.c ? 2 : 1] : 0; // 0 no lugar do número é vermelho

// o palpite de quem joga razoavelmente, só com o que está na visão: o fio fechado deve valer algo entre os vizinhos já conhecidos
function palpite(v, eu) {
  const conta = (n) => COPIAS - Object.values(v.fios).flat().filter((o) => o && o[0] === n && o[1] === 2).length;
  const tenho = {}; let melhor = null;
  for (const [n, est] of v.meus) if (n && est !== 2) tenho[n] = (tenho[n] || 0) + 1;
  const nums = Object.keys(tenho).map(Number), so = nums.find((n) => tenho[n] === conta(n));
  if (so) return { meu: so };
  for (const id in v.fios) {
    if (id === eu) continue;
    const l = v.fios[id];
    l.forEach((o, at) => {
      if (o) { if (o[1] === 1 && tenho[o[0]]) melhor = { d: -1, meu: o[0], id, at }; return; }
      let a = at, b = at;
      while (a >= 0 && !(l[a] && l[a][0])) a--;
      while (b < l.length && !(l[b] && l[b][0])) b++;
      const de = a < 0 ? 0.5 : l[a][0], ate = b >= l.length ? v.ate + 0.5 : l[b][0], acho = de + (ate - de) * (at - a) / (b - a);
      for (const n of nums) {
        if (n < de || n > ate) continue;
        const d = Math.abs(acho - n) + Math.random() * 0.3;
        if (!melhor || d < melhor.d) melhor = { d, meu: n, id, at };
      }
    });
  }
  if (melhor) return melhor;
  for (const id in v.fios) if (id !== eu) { const at = v.fios[id].indexOf(0); if (at >= 0) return { meu: nums[0], id, at }; } // nada combina: arrisca em qualquer um
  return null;
}

const jogo = (f) => {
  const podeJogar = (x, i) => x.fios[i].some(fechado);
  const ganhou = (x) => !todos(x).some(fechado);
  // número que só existe entre os fios abertos à mesa não tem mais quem corte: sai sozinho
  function sobras(x) {
    for (const o of x.fios[MESA] || []) if (fechado(o) && !x.ids.some((i) => meus(x, i, o.v).length)) o.c = true;
  }
  function vez(r) { const x = r.r; x.n++; x.lance = null; x.mira = null; r.phase = 'fio_vez'; f.due(r, VEZ); }
  function proximo(r) {
    const x = r.r;
    sobras(x);
    if (ganhou(x)) return fim(r, true);
    do x.vez = x.ordem[(x.ordem.indexOf(x.vez) + 1) % x.ordem.length]; while (!podeJogar(x, x.vez)); // só com vermelho, ou sem fio: passa
    vez(r);
  }
  function fim(r, venceu) {
    const x = r.r;
    x.venceu = venceu; x.lance = null; x.mira = null;
    for (const i of x.ids) x.delta[i] = venceu ? PONTOS : 0;
    if (venceu) r.cfg.fioNivel = Math.min(NIVEIS.length - 1, x.nivel + 1); // a próxima partida já começa no nível seguinte
    f.pay(r); r.phase = 'fio_fim';
  }
  const erra = (x, n = 1) => (x.erros += n) > x.aguenta;
  // entre fios iguais, sorteia um que a mesa ainda não viu: pegar sempre o da esquerda contava onde estão os outros
  const sorteia = (x, i, v) => { const m = meus(x, i, v), l = m.filter((o) => !o.m); return f.pick(l.length ? l : m); };
  function lance(r, l) { // com suspense, o resultado só existe depois dele
    const x = r.r, o = l.alvo && x.fios[l.alvo][l.at];
    x.parados = 0; x.lance = l; x.mira = null; r.phase = 'fio_corta';
    if (o && !o.m) return f.due(r, SUSPENSE);
    resolve(r);
  }
  function resolve(r) {
    const x = r.r, l = x.lance, o = l.alvo && x.fios[l.alvo][l.at], certo = !o || o.m;
    if (!o) { const m = meus(x, l.de, l.v); l.qt = m.length; for (const u of m) u.c = true; l.res = 'cortou'; }
    else if (o.v === l.v) {
      const u = sorteia(x, l.de, l.v); // o mostrado fica: é a próxima certeza da mesa
      o.c = u.c = true; l.res = 'cortou'; l.meu = x.fios[l.de].indexOf(u);
      for (const i of [l.de, l.alvo]) if (x.disse[i]) x.disse[i] = x.disse[i].filter((n) => n !== l.v);
    } else {
      o.m = true;
      if (azul(o)) { l.res = 'errou'; l.saiu = o.v; l.bum = erra(x); } else { l.res = 'vermelho'; l.bum = x.nivel >= EXPLODE || erra(x, SUSTO); }
      x.disse[l.de] = [...new Set([...(x.disse[l.de] || []), l.v])];
      if (l.bum) x.boom = { id: l.alvo, at: l.at };
    }
    sobras(x);
    f.due(r, l.bum ? BUM : certo ? CERTO : MOSTRA);
  }
  function demora(r) { // acabou o tempo: o detonador anda. De quem está com o celular apagado a vez só passa, a não ser que a mesa inteira tenha parado
    const x = r.r, p = f.get(r, x.vez), ligado = !!p && f.online(p), l = { de: x.vez, res: 'passou' };
    if (ligado || ++x.parados >= x.ids.length) { x.parados = 0; l.res = 'tempo'; l.bum = erra(x); }
    x.lance = l; x.mira = null; r.phase = 'fio_corta';
    f.due(r, l.bum ? BUM : MOSTRA);
  }

  return {
    kind: 'fio', nome: 'Corte o Fio', min: 3, max: 6, tut: 5,
    timed: ['fio_ve', 'fio_vez', 'fio_corta'], results: ['fio_fim'], tv: ['fio_fim'], auto: ['fio_ve'],
    cfgPadrao: { fioNivel: 1 },
    cfg: (atual, c) => ({ fioNivel: f.clamp(c.fioNivel, 1, NIVEIS.length - 1, atual.fioNivel) }),
    rodadas: (r) => r.round + 1, // sempre cabe mais uma: quem comanda decide a hora do pódio
    start(r, list, ids) {
      const nivel = r.cfg.fioNivel || 1, [ate, verm] = NIVEIS[nivel], fios = Object.fromEntries(ids.map((i) => [i, []]));
      const monte = Array.from({ length: ate * COPIAS }, (_, k) => 1 + k % ate).concat(f.shuffle(Array.from({ length: ate - 1 }, (_, k) => k + 1.5)).slice(0, verm));
      const roda = f.rotate(f.tableOrder(r, ids), f.rnd(ids.length));
      f.shuffle(monte).forEach((v, k) => fios[roda[k % roda.length]].push({ v, c: false, m: false }));
      for (const i of ids) fios[i].sort((a, b) => a.v - b.v);
      r.r = { ids, delta: {}, nivel, ate, verm, fios, ordem: roda, vez: roda.at(-1), n: 0, erros: 0, aguenta: nivel === 1 ? ids.length : nivel < EXPLODE ? FOLGA : ids.length - 1, parados: 0, dei: {}, ajudas: Object.fromEntries(ids.map((i) => [i, AJUDAS])), disse: {}, mira: null, lance: null, nomes: Object.fromEntries(list.map((p) => [p.id, p.name])), foi: {} };
      r.phase = 'fio_ve'; f.due(r, DICA);
    },
    close: {
      fio_ve(r) {
        const x = r.r;
        for (const i of x.ids) if (!x.dei[i] && podeJogar(x, i)) f.pick(x.fios[i].filter(fechado)).m = true;
        proximo(r);
      },
      fio_vez: demora,
      fio_corta(r) { const l = r.r.lance; if (!l.res) resolve(r); else if (l.bum) fim(r, false); else proximo(r); },
    },
    done: (r, i) => r.phase === 'fio_ve' ? !!r.r.dei[i] || !podeJogar(r.r, i) : r.phase !== 'fio_vez' || i !== r.r.vez,
    // os fios de quem sai ficam abertos à mesa: ninguém perde uma posição que já conhecia, e nada trava
    leave(r, pid) {
      const x = r.r, l = x.lance, era = x.vez === pid, nome = x.nomes[pid];
      x.fios[MESA] = [...(x.fios[MESA] || []), ...x.fios[pid].map((o) => ({ ...o, m: true }))].sort((a, b) => a.v - b.v);
      if (era) x.vez = x.ordem.at(x.ordem.indexOf(pid) - 1); // a vez segue de onde estava
      if (!f.tira(r, pid)) return false;
      x.foi[pid] = nome;
      if (x.mira?.id === pid) x.mira = null;
      sobras(x);
      if (r.phase === 'fio_vez' && (era || ganhou(x))) proximo(r);
      else if (r.phase === 'fio_corta' && !l.res) { if (l.de === pid) proximo(r); else if (l.alvo === pid) { if (ganhou(x)) proximo(r); else vez(r); } } // quem apontava escolhe de novo
      return true;
    },
    pays: (x) => x.venceu ? [] : [...x.ids], // explodiu: sai no sorteio entre todos, porque aqui não há culpado
    acts: {
      fio_vi(r, p, { at }) { // mostra um fio seu à mesa, antes da primeira vez
        const x = r.r, o = x.fios[p.id][at];
        if (r.phase !== 'fio_ve' || x.dei[p.id] || !Number.isInteger(at) || !o) return;
        if (!azul(o)) return 'O vermelho fica em segredo. Mostre um fio com número.';
        sorteia(x, p.id, o.v).m = true; x.dei[p.id] = true;
      },
      fio_ajuda(r, p, { n, at }) { // em lugar de cortar, abre um fio seu
        const x = r.r, o = Number.isInteger(at) && x.fios[p.id][at];
        if (r.phase !== 'fio_vez' || p.id !== x.vez || n !== x.n || !o || o.c || o.m || !(x.ajudas[p.id] > 0)) return;
        if (!azul(o)) return 'O vermelho fica em segredo. Mostre um fio com número.';
        const u = sorteia(x, p.id, o.v);
        x.ajudas[p.id]--; u.m = true; x.parados = 0; x.mira = null;
        x.lance = { de: p.id, res: 'ajuda', saiu: o.v, at: x.fios[p.id].indexOf(u) }; r.phase = 'fio_corta'; f.due(r, MOSTRA);
      },
      fio_mira(r, p, { n, id, at }) { // o que a pessoa da vez está apontando, ao vivo. O número que ela pensa em usar não sai do celular dela
        const x = r.r, o = id !== p.id && Object.hasOwn(x.fios, id) && Number.isInteger(at) && x.fios[id][at];
        if (r.phase !== 'fio_vez' || p.id !== x.vez || n !== x.n) return f.QUIETO;
        const nova = o && !o.c ? { id, at } : null;
        if (nova?.id === x.mira?.id && nova?.at === x.mira?.at) return f.QUIETO;
        x.mira = nova;
      },
      fio_aponta(r, p, { n, meu, id, at }) {
        const x = r.r;
        if (r.phase !== 'fio_vez' || p.id !== x.vez || n !== x.n || id === p.id || !Object.hasOwn(x.fios, id) || !Number.isInteger(at)) return;
        const o = x.fios[id][at], tenho = Number.isInteger(meu) ? meus(x, p.id, meu).length : 0;
        if (!o || o.c || !tenho) return;
        if (o.m && o.v !== meu) return azul(o) ? `Esse fio é um ${o.v}.` : 'Esse é vermelho!'; // já está à vista: errar aqui seria só um toque torto
        if (tenho === faltam(x, meu)) return `Todos os ${meu} que faltam estão com você. Corte sozinho!`;
        lance(r, { de: p.id, v: meu, alvo: id, at });
      },
      fio_ultimos(r, p, { n, meu }) {
        const x = r.r;
        if (r.phase !== 'fio_vez' || p.id !== x.vez || n !== x.n || !Number.isInteger(meu)) return;
        const tenho = meus(x, p.id, meu).length;
        if (!tenho) return;
        if (tenho !== faltam(x, meu)) return `Ainda há ${meu} com outra pessoa.`;
        lance(r, { de: p.id, v: meu });
      },
    },
    view(r, me) {
      const x = r.r, fim = r.phase === 'fio_fim';
      const v = { nivel: x.nivel, ate: x.ate, verm: x.verm, erros: x.erros, aguenta: x.aguenta, explode: x.nivel >= EXPLODE, foi: x.foi, fios: Object.fromEntries(Object.entries(x.fios).map(([i, l]) => [i, l.map((o) => publico(fim ? { ...o, m: true } : o))])) };
      if (fim) return { ...v, venceu: x.venceu, prox: r.cfg.fioNivel, boom: x.boom };
      if (x.fios[me.id] && me.id !== MESA) v.meus = x.fios[me.id].map((o) => [azul(o) ? o.v : 0, o.c ? 2 : o.m ? 1 : 0]);
      if (r.phase === 'fio_ve') return { ...v, dei: !!x.dei[me.id] };
      return { ...v, n: x.n, ajudas: x.ajudas[me.id], daVez: x.vez, ordem: x.ordem, disse: x.disse, mira: x.mira, lance: x.lance };
    },
    bot(r, b, acts) {
      const x = r.r;
      if (r.phase === 'fio_ve' && !x.dei[b.id]) { const l = x.fios[b.id].flatMap((o, k) => azul(o) ? [k] : []); if (l.length) acts.fio_vi(r, b, { at: f.pick(l) }); }
      if (r.phase !== 'fio_vez' || x.vez !== b.id) return;
      const p = palpite(this.view(r, b), b.id);
      if (!p) return;
      const abre = p.d > DUVIDA && x.ajudas[b.id] ? x.fios[b.id].flatMap((o, k) => fechado(o) && !o.m ? [k] : []) : [];
      if (abre.length) return acts.fio_ajuda(r, b, { n: x.n, at: f.pick(abre) });
      if (p.id) acts.fio_aponta(r, b, { n: x.n, meu: p.meu, id: p.id, at: p.at }); else acts.fio_ultimos(r, b, { n: x.n, meu: p.meu });
    },
  };
};

module.exports = Object.assign(jogo, { NIVEIS, COPIAS, MESA, AJUDAS, EXPLODE, palpite });
