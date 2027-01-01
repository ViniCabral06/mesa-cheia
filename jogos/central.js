/* Central de Comando: a ceia está pegando fogo. Cada celular tem 4 controles e uma ordem para gritar, quase sempre de um controle de outra pessoa.
   A sala fica em cen_joga até a última cozinha acabar. O descanso entre os níveis é de cada cozinha: só quem está nela vê a tela cen_nivel. */
const { CONTROLES } = require('../acervo/central');

const VIDA = 6, NIVEIS = 8, PAINEL = 4, RODA = 5, POR_PESSOA = 3;
const FOLGA = 5, ESPERA = 1; // segundos: o descanso entre os níveis, e de quanto em quanto tempo se procura ordem para quem ficou sem
const SUMIU = 5000; // sem conexão por isto, a pessoa não recebe ordem e os controles dela não são pedidos
const prazo = (nivel) => 13 - nivel; // segundos: de 12 no primeiro a 5 no último

const jogo = (f) => {
  const LENTO = Number(process.env.TEMPO_X) || 1; // só para testes: os prazos das ordens esticam junto com o relógio da base
  const daqui = (s) => Date.now() + s * 1000 * LENTO;
  const viva = (z) => !z.caiu && !z.salva, minha = (x, i) => x.cozinhas.find((z) => z.ids.includes(i));
  const ligada = (r, i) => { const p = f.get(r, i); return !!p && f.online(p); };
  const aqui = (r, i) => { const p = f.get(r, i); return !!p && (f.online(p) || Date.now() - p.away < SUMIU); };
  const dono = (z, c) => z.ids.find((i) => z.paineis[i].some((o) => o.id === c));

  /* ---------- painéis e ordens ---------- */
  // nenhum nome aparece duas vezes na sala, nem em cozinhas diferentes; os que ainda não saíram na rodada vêm primeiro
  function monta(r, z) {
    const x = r.r; z.paineis = {};
    const usados = new Set(x.cozinhas.flatMap((o) => Object.values(o.paineis || {}).flat().map((c) => c.nome)));
    const livres = f.shuffle(CONTROLES.filter((c) => !usados.has(c.nome))).sort((a, b) => x.ja.includes(a.nome) - x.ja.includes(b.nome));
    const tira = (tipo) => { const k = livres.findIndex((c) => c.tipo === tipo); return livres.splice(Math.max(0, k), 1)[0]; };
    for (const i of z.ids) z.paineis[i] = f.shuffle(['chave', 'chave', 'botao', 'roda']).map((tipo) => {
      const c = tira(tipo);
      if (!x.ja.includes(c.nome)) x.ja.push(c.nome);
      return { ...c, id: ++x.nc, v: c.tipo === 'chave' ? f.rnd(2) : c.tipo === 'roda' ? f.rnd(RODA + 1) : 0 };
    });
  }
  // 4 em 5 vezes é de outra pessoa. Entre dois controles sorteados, fica o de quem tem menos gente gritando com ela
  function ordena(r, z, i, por, folga = 0) {
    const x = r.r, antes = z.ordens[i]?.c; delete z.ordens[i];
    if (!aqui(r, i)) return;
    const pedidos = Object.values(z.ordens).map((o) => o.c), fila = (o) => z.paineis[o.i].filter((c) => pedidos.includes(c.id)).length;
    const livres = z.ids.filter((j) => aqui(r, j)).flatMap((j) => z.paineis[j].filter((c) => !pedidos.includes(c.id)).map((c) => ({ i: j, c })));
    const outros = livres.filter((o) => o.i !== i), meus = livres.filter((o) => o.i === i), quer = f.rnd(5) ? outros : meus;
    let l = quer.length ? quer : livres;
    if (l.some((o) => o.c.id !== antes)) l = l.filter((o) => o.c.id !== antes);
    if (!l.length) return;
    const { c } = [f.pick(l), f.pick(l)].reduce((a, b) => fila(b) < fila(a) ? b : a);
    const v = c.tipo === 'chave' ? 1 - c.v : c.tipo === 'botao' ? 1 : (c.v + 1 + f.rnd(RODA)) % (RODA + 1), t = prazo(z.nivel) + folga;
    z.ordens[i] = { n: ++x.no, c: c.id, v, t: t * 1000 * LENTO, fim: daqui(t), por };
  }
  function comeca(r, z) {
    z.folga = 0;
    f.shuffle(z.ids).forEach((i, k) => ordena(r, z, i, 'nova', k * 0.7)); // as primeiras não vencem todas juntas
  }
  // troca as ordens que ninguém tem como cumprir e dá uma a quem está sem
  function arruma(r) {
    for (const z of r.r.cozinhas) if (viva(z) && !z.folga) for (const i of z.ids) {
      const o = z.ordens[i], d = o && dono(z, o.c);
      if (!aqui(r, i)) delete z.ordens[i];
      else if (!o || !d || !aqui(r, d)) ordena(r, z, i, o ? 'troca' : 'nova');
    }
  }
  // o servidor voltou depois do prazo (a base empurrou o relógio): ninguém tinha como cumprir, então a ordem é trocada sem castigo
  function perdoa(r) {
    const x = r.r;
    for (const z of x.cozinhas) if (viva(z) && !z.folga) for (const i of z.ids) if (z.ordens[i] && z.ordens[i].fim < x.end - 100) ordena(r, z, i, 'troca');
  }

  /* ---------- o relógio: um só, sempre no que vence primeiro ---------- */
  function marca(r) {
    const vivas = r.r.cozinhas.filter(viva), sem = vivas.some((z) => !z.folga && z.ids.some((i) => !z.ordens[i] && aqui(r, i)));
    const l = vivas.flatMap((z) => z.folga ? [z.folga] : Object.values(z.ordens).map((o) => o.fim));
    if (sem || !l.length) l.push(daqui(ESPERA));
    f.due(r, Math.max(50, Math.min(...l) - Date.now()) / 1000 / LENTO);
  }
  function segue(r) { // depois de qualquer mudança: acabou, ou o relógio vai para o próximo prazo
    if (!r.r.cozinhas.some(viva)) return fim(r);
    arruma(r); marca(r);
  }

  /* ---------- níveis, queda e fim ---------- */
  const meta = (z) => z.ids.length * POR_PESSOA;
  function descansa(r, z) { z.feitos = 0; z.ordens = {}; monta(r, z); z.folga = daqui(FOLGA); }
  function passou(r, z) {
    if (z.feitos < meta(z)) return;
    if (z.nivel === NIVEIS) { z.salva = true; z.ordens = {}; return; }
    z.nivel++; z.vida = Math.min(VIDA, z.vida + 1); descansa(r, z);
  }
  // quem foi mais longe: o nível e, no empate, quanto dele já tinha feito
  const longe = (z) => (z.salva ? 1000 : 0) + z.nivel + Math.min(0.99, z.feitos / Math.max(1, meta(z)));
  const melhores = (x) => { const l = x.cozinhas.filter((z) => z.ids.length), m = Math.max(...l.map(longe)); return l.filter((z) => longe(z) === m); };
  function fim(r) {
    const x = r.r, m = x.cozinhas.length > 1 ? melhores(x) : [];
    for (const z of x.cozinhas) for (const i of z.ids) x.delta[i] = z.nivel + (m.includes(z) ? 3 : 0);
    f.pay(r); r.phase = 'cen_fim';
  }

  return {
    kind: 'central', nome: 'Central de Comando', min: 3, tut: 4,
    timed: ['cen_joga'], results: ['cen_fim'], auto: ['cen_pronto'],
    calado: ['cen_joga'],
    start(r, list, ids) {
      const n = ids.length, k = n <= 8 ? 1 : n <= 16 ? 2 : 3, roda = f.rotate(f.tableOrder(r, ids), f.rnd(n)); // vizinhos de mesa ficam na mesma cozinha
      const x = r.r = { ids, delta: {}, ok: {}, toque: {}, fez: {}, queima: {}, ja: [], nc: 0, no: 0, cozinhas: [] };
      for (let q = 0; q < k; q++) x.cozinhas.push({ ids: roda.slice(Math.round(q * n / k), Math.round((q + 1) * n / k)), vida: VIDA, nivel: 1, feitos: 0, folga: 0, caiu: false, salva: false, paineis: {}, ordens: {} });
      for (const z of x.cozinhas) monta(r, z);
      r.phase = 'cen_pronto';
    },
    close: {
      cen_pronto(r) {
        r.phase = 'cen_joga';
        for (const z of r.r.cozinhas) z.folga = daqui(FOLGA);
        marca(r);
      },
      // O fim do relógio é o fim de uma ordem ou de um descanso, não o da fase. Antes da hora, é quem comanda encerrando a rodada: vale o nível em que cada cozinha está
      cen_joga(r) {
        const x = r.r;
        if (x.end - Date.now() > 50) return fim(r);
        if (!x.ids.some((i) => ligada(r, i))) return; // ninguém com a tela ligada: a cozinha espera, e o relógio religa quando alguém voltar
        perdoa(r);
        const agora = Date.now() + 5;
        for (const z of x.cozinhas) {
          if (!viva(z)) continue;
          if (z.folga) { if (z.folga <= agora) comeca(r, z); continue; }
          for (const i of z.ids) {
            const o = z.ordens[i];
            if (!o || o.fim > agora) continue;
            const d = dono(z, o.c), justo = ligada(r, i) && ligada(r, d); // um dos dois caiu: não foi culpa da cozinha
            if (justo) { z.vida--; x.queima[d] = (x.queima[d] || 0) + 1; }
            if (z.vida <= 0) { z.vida = 0; z.caiu = true; z.ordens = {}; break; }
            ordena(r, z, i, justo ? 'venceu' : 'troca');
          }
        }
        segue(r);
      },
    },
    done: (r, i) => r.phase === 'cen_pronto' && !!r.r.ok[i],
    leave(r, pid) {
      const x = r.r, z = minha(x, pid), fica = f.tira(r, pid);
      if (!z) return fica;
      z.ids = z.ids.filter((i) => i !== pid); delete z.paineis[pid]; delete z.ordens[pid];
      if (!fica || r.phase !== 'cen_joga') return fica;
      if (!z.ids.length) { z.caiu = true; z.vida = 0; } else if (viva(z) && !z.folga) passou(r, z); // a meta encolheu
      segue(r);
      return true;
    },
    pays(x) { // quem mais deixou queimar o que pediram; se ninguém deixou, a pior cozinha
      const q = x.ids.map((i) => x.queima[i] || 0), m = Math.max(...q), l = x.ids.filter((i) => (x.queima[i] || 0) === m);
      if (m && l.length < x.ids.length) return l;
      const p = Math.min(...x.ids.map((i) => x.delta[i])), t = x.ids.filter((i) => x.delta[i] === p);
      return t.length < x.ids.length ? t : [];
    },
    acts: {
      cen_ok(r, p) { if (r.phase === 'cen_pronto') r.r.ok[p.id] = true; },
      cen_mexe(r, p, m) {
        const x = r.r, z = minha(x, p.id), c = z?.paineis[p.id].find((o) => o.id === m.c);
        if (r.phase !== 'cen_joga' || !c || !viva(z) || z.folga) return;
        if (!Number.isInteger(m.v) || m.v < 0 || m.v > (c.tipo === 'roda' ? RODA : 1) || (c.tipo === 'botao' && !m.v)) return;
        if (Number.isSafeInteger(m.q)) x.toque[p.id] = m.q; // o celular só larga o que mostrou na hora quando vê este número voltar
        if (c.tipo !== 'botao') c.v = m.v; // o botão tem mola: volta sozinho
        const i = z.ids.find((j) => z.ordens[j]?.c === c.id && z.ordens[j].v === m.v);
        if (!i) return;
        z.feitos++; x.fez[p.id] = (x.fez[p.id] || 0) + 1;
        ordena(r, z, i, 'fez');
        passou(r, z); segue(r);
      },
    },
    view(r, me) {
      const x = r.r, z = minha(x, me.id), base = { ms: undefined, tempo: undefined }; // o relógio da sala não é o de ninguém em especial
      const mapa = x.cozinhas.map((o) => ({ vida: o.vida, nivel: o.nivel, caiu: o.caiu, salva: o.salva, ids: o.ids }));
      if (r.phase === 'cen_fim') return { cozinhas: mapa.map((o, k) => ({ ...o, feitos: x.cozinhas[k].feitos, meta: meta(x.cozinhas[k]) })), melhor: melhores(x).map((o) => x.cozinhas.indexOf(o)), vidas: VIDA, niveis: NIVEIS, fez: x.fez, queima: x.queima };
      const v = { ...base, cozinhas: mapa, vidas: VIDA, niveis: NIVEIS, coz: z ? x.cozinhas.indexOf(z) : null };
      if (!z) return v;
      const painel = z.paineis[me.id].map(({ id, nome, art, tipo, verbos, v: q }) => ({ id, nome, art, tipo, verbos, v: q }));
      if (r.phase === 'cen_pronto') return { ...v, painel };
      Object.assign(v, { feitos: z.feitos, meta: meta(z), fez: x.fez[me.id] || 0, toque: x.toque[me.id] || 0 });
      if (!viva(z)) return v;
      const falta = (fim) => Math.max(0, Math.max(fim, x.end || 0) - Date.now()); // religado: o prazo é o do relógio novo
      if (z.folga) return { ...v, phase: 'cen_nivel', painel, prazo: prazo(z.nivel), ms: falta(z.folga), tempo: FOLGA * LENTO };
      const o = z.ordens[me.id], c = o && z.ids.flatMap((i) => z.paineis[i]).find((q) => q.id === o.c);
      if (!c) return { ...v, painel, ordem: null };
      const [antes, depois] = c.tipo === 'roda' ? c.verbos[0].split(/ (?=em #)/) : [c.verbos[c.tipo === 'chave' && !o.v ? 1 : 0]];
      return { ...v, painel, ordem: { n: o.n, antes: `${antes} ${c.art}`, nome: c.nome, depois: depois?.replace('#', o.v) || '', por: o.por, t: o.t, ms: falta(o.fim) } };
    },
    bot(r, b, acts) {
      const x = r.r;
      if (r.phase === 'cen_pronto') return acts.cen_ok(r, b, {});
      const z = minha(x, b.id), o = z && viva(z) && Object.values(z.ordens).find((q) => z.paineis[b.id].some((c) => c.id === q.c));
      if (o && !f.rnd(4)) acts.cen_mexe(r, b, { c: o.c, v: o.v }); // demora uns 4 segundos para achar, como gente
    },
  };
};

module.exports = Object.assign(jogo, { prazo, VIDA, NIVEIS, POR_PESSOA });
