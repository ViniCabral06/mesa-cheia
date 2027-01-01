/* Stop! (a Adedonha): a mesa escolhe as categorias, sai uma letra e todos escrevem ao mesmo tempo. */
const { GRUPOS, TODAS, PRONTAS } = require('../acervo/stop');

const { juntas } = require('./iguais');

const MAX = 12, MINIMO = 4, TAM = 28, RESP = 30;
const FACEIS = [...'ABCDEFGIJLMNOPRSTV'], TODAS_AS_LETRAS = [...FACEIS, ...'HQUXZ']; // K, W e Y nunca
const LISTA = 20, SORTEIO = 4, ENTREGA = 3; // segundos

const lisa = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/^[^\p{L}\p{N}]+/u, '');
const ARTIGO = /^(O|A|OS|AS|UM|UMA)\s+(?=\S)/;
const CRASE = /^[^\p{L}\p{N}]*a\u0300s?\s/iu; // "À vista" e "Às vezes" são A: crase não é artigo
const comeca = (t, letra) => (CRASE.test(String(t).normalize('NFD')) ? lisa(t) : lisa(t).replace(ARTIGO, ''))[0] === letra; // "A banana" vale para B, não para A

const jogo = (f) => {
  const { clean, norm, shuffle, clamp, rnd, pick } = f;
  const porNome = new Map([...TODAS.keys()].map((t) => [norm(t), t]));
  const kids = (packs) => f.valid(packs).includes('criancas');
  const pode = (t, crianca) => !(crianca && TODAS.get(t)?.adult);
  const unicas = (l) => { const ja = new Set(); return l.filter((t) => { const k = norm(t) || t; return !ja.has(k) && ja.add(k); }); };
  // inventada igual a uma da biblioteca vira a da biblioteca, com a grafia de lá
  const inventa = (t) => { const c = typeof t === 'string' ? clean(t, TAM) : ''; return porNome.get(norm(c)) || (norm(c) ? c[0].toUpperCase() + c.slice(1) : ''); };
  const daEstante = (l, crianca) => unicas((Array.isArray(l) ? l : []).filter((t) => typeof t === 'string' && TODAS.has(t) && pode(t, crianca)));
  const estante = (crianca) => GRUPOS.map((g) => ({ k: g.k, nome: g.nome, l: g.l.map((o) => o.t).filter((t) => pode(t, crianca)) })).filter((g) => g.l.length);
  // o que faltar vem do conjunto Clássico e, se ainda faltar, das outras clássicas
  const completa = (l, n) => unicas([...l, ...shuffle(PRONTAS.classico), ...shuffle(GRUPOS[0].l.map((o) => o.t))]).slice(0, Math.max(n, l.length));

  const cota = (r) => Math.max(2, Math.ceil(r.cfg.stopN / r.r.ids.length));
  function lista(r) { r.phase = 'sto_lista'; f.due(r, LISTA); }
  const emFila = (r) => r.players.some((p) => p.dono); // um celular para mais de uma pessoa: cada um escreve na sua vez, com o seu tempo, e ninguém grita
  const escreve = (r) => { r.phase = 'sto_escreve'; f.due(r, r.cfg.stopTempo); };
  function letra(r) {
    const todas = r.cfg.stopLetras === 'todas' ? TODAS_AS_LETRAS : FACEIS;
    let livres = todas.filter((l) => !r.stopJa.includes(l));
    if (!livres.length) { livres = todas.filter((l) => l !== r.stopJa.at(-1)); r.stopJa = []; }
    r.r.letra = pick(livres); r.stopJa.push(r.r.letra);
    if (emFila(r)) return escreve(r); // a letra aparece na vez de cada um
    r.phase = 'sto_letra'; f.due(r, SORTEIO);
  }
  function trava(r, quem) { r.r.trava = true; r.r.gritou = quem; f.due(r, ENTREGA); }
  const limpaL = (r, l) => r.stopVale.map((_, c) => typeof l[c] === 'string' ? clean(l[c], RESP) : '');
  const vazios = (r) => Math.floor(r.stopVale.length / 4);
  const feitas = (l) => (l || []).filter(Boolean).length;

  // quem junta as iguais e passa de categoria: quem comanda ou, se não está na rodada, a primeira pessoa com a tela ligada
  function conf(r) {
    const { ids } = r.r, b = f.boss(r);
    return ids.includes(b) ? b : ids.find((i) => { const p = f.get(r, i); return p && f.online(p); }) || ids[0];
  }
  // as respostas de uma categoria, já juntas, com os riscos da mesa e quanto vale cada uma
  function avalia(r, c) {
    const x = r.r, dada = (i) => x.resp[i]?.[c] || '', deu = x.ids.filter(dada), nega = x.nega[c] || {}, une = x.junta[c] || {}, grupos = [];
    const raizDe = (k) => { while (une[k]) k = une[k]; return k; };
    for (const g of juntas(deu.filter((i) => comeca(dada(i), x.letra)).map((i) => [dada(i), i]))) {
      const eu = '$' + g.k, k = raizDe(eu), ja = grupos.find((o) => o.k === k); // o $ evita nomes que todo objeto já tem
      if (ja) { ja.ks.push(eu); ja.ts.push(g.t); ja.by.push(...g.by); } else grupos.push({ k, ks: [eu], ts: [g.t], by: [...g.by] });
    }
    for (const g of grupos) {
      g.nega = [...new Set(g.ks.flatMap((k) => nega[k] || []))].filter((i) => !g.by.includes(i));
      const outros = x.ids.length - g.by.length, pede = Math.max(2, Math.floor(outros / 2) + 1); // mais da metade dos outros, e nunca uma pessoa sozinha
      g.cai = g.nega.length >= pede; g.pede = pede > outros ? 0 : pede; // 0: não há gente para riscar
    }
    const vale = grupos.filter((g) => !g.cai), gente = vale.reduce((n, g) => n + g.by.length, 0);
    for (const g of grupos) g.p = g.cai ? 0 : g.by.length > 1 ? 5 : gente === 1 ? 15 : 10;
    return { grupos, erradas: deu.filter((i) => !comeca(dada(i), x.letra)).map((i) => ({ i, t: dada(i) })), vazias: x.ids.filter((i) => !dada(i)) };
  }
  function fim(r) {
    const x = r.r; x.fichas = {}; x.castigo = false;
    for (const i of x.ids) { x.delta[i] = 0; x.fichas[i] = []; }
    r.stopVale.forEach((_, c) => {
      const { grupos } = avalia(r, c);
      for (const i of x.ids) {
        const g = grupos.find((o) => o.by.includes(i)), p = g?.p || 0;
        x.fichas[i].push({ t: x.resp[i]?.[c] || '', p }); x.delta[i] += p;
        if (g?.cai && i === x.gritou) x.castigo = true;
      }
    });
    if (x.castigo) x.delta[x.gritou] -= 5;
    const so = x.ids.flatMap((i) => x.fichas[i].map((o, c) => ({ i, c, ...o }))).filter((o) => o.p >= 10); // só uma pessoa deu
    x.rara = so.length ? pick(so) : null;
    f.pay(r); r.phase = 'sto_fim';
  }

  function proxima(r) { if (++r.r.c >= r.stopVale.length) fim(r); }

  const padrao = { stopQuem: 'mesa', stopCats: PRONTAS.classico, stopNossas: [], stopN: 8, stopLetras: 'faceis', stopTempo: 90 };
  return {
    kind: 'stop', nome: 'Stop!', min: 3, tut: 4,
    timed: ['sto_lista', 'sto_letra', 'sto_escreve'], results: ['sto_fim'], tv: ['sto_fim'], auto: ['sto_escolhe', 'sto_lista', 'sto_escreve'],
    cfgPadrao: padrao,
    cfg(atual, c) {
      const um = (k, l) => l.includes(c[k]) ? c[k] : atual[k], crianca = kids(c.packs === undefined ? atual.packs : c.packs);
      const ditas = unicas((Array.isArray(c.stopNossas) ? c.stopNossas : atual.stopNossas).slice(0, 40).map(inventa).filter(Boolean));
      const nossas = ditas.filter((t) => !TODAS.has(t)).slice(0, MAX);
      const cats = daEstante([...(Array.isArray(c.stopCats) ? c.stopCats : atual.stopCats), ...ditas], crianca).slice(0, MAX - nossas.length);
      return { stopQuem: um('stopQuem', ['mesa', 'host']), stopCats: cats, stopNossas: nossas, stopN: typeof c.stopN === 'number' ? clamp(c.stopN, MINIMO, MAX, atual.stopN) : atual.stopN, stopLetras: um('stopLetras', ['faceis', 'todas']), stopTempo: um('stopTempo', [60, 90, 120, 0]),
        stopVez: Number.isSafeInteger(c.stopVez) ? c.stopVez : atual.stopVez || 0 }; // número do envio: diz ao celular de quem comanda qual toque já chegou
    },
    // o que quem comanda precisa na sala, antes de começar
    sala: (r, me) => me.id === f.boss(r) ? { estante: estante(kids(r.cfg.packs)), stoNovo: Object.keys(padrao).every((k) => JSON.stringify(r.cfg[k] ?? padrao[k]) === JSON.stringify(padrao[k])) } : {},
    start(r, list, ids) {
      const antes = r.r; // vazio só quando a partida começa; rodada refeita não pede as categorias de novo
      if (!antes) { r.stopVale = null; r.stopJa = []; }
      r.r = { ids, delta: {}, marcas: {}, pronto: {}, letra: '', resp: {}, fim: {}, trava: false, gritou: null, c: 0, nega: {}, junta: {}, antes: {} };
      if (r.stopVale) return letra(r);
      if (r.cfg.stopQuem === 'host') {
        const crianca = kids(r.cfg.packs);
        r.stopVale = completa([...daEstante(r.cfg.stopCats, crianca), ...r.cfg.stopNossas], MINIMO);
        return lista(r);
      }
      for (const i of ids) if (antes?.marcas?.[i]) r.r.marcas[i] = antes.marcas[i]; // chegou alguém no meio da escolha: o pedido dos outros continua
      r.phase = 'sto_escolhe';
    },
    close: {
      sto_escolhe(r) {
        const votos = new Map();
        for (const i of r.r.ids) for (const t of r.r.marcas[i] || []) { const k = norm(t) || t; votos.set(k, { t: votos.get(k)?.t || t, n: (votos.get(k)?.n || 0) + 1 }); }
        r.stopVale = completa(shuffle([...votos.values()]).sort((a, b) => b.n - a.n).slice(0, r.cfg.stopN).map((o) => o.t), r.cfg.stopN);
        lista(r);
      },
      sto_lista: letra,
      sto_letra: escreve,
      sto_escreve(r) { // o tempo acabou ou seguiram sem esperar: trava e ainda recebe o que cada celular tem
        if (!r.r.trava && !emFila(r)) return trava(r, null);
        r.phase = 'sto_confere'; f.due(r, 0);
      },
      sto_confere: proxima,
    },
    done(r, i) {
      const x = r.r;
      return r.phase === 'sto_escolhe' ? !!x.marcas[i] : r.phase === 'sto_lista' ? !!x.pronto[i] : r.phase === 'sto_escreve' && !!x.fim[i];
    },
    leave(r, pid) {
      for (const n of [...Object.values(r.r.nega), ...Object.values(r.r.antes || {})]) for (const k in n) n[k] = n[k].filter((i) => i !== pid);
      return f.tira(r, pid);
    },
    acts: {
      sto_marca(r, p, m) {
        const x = r.r;
        if (r.phase !== 'sto_escolhe' || x.marcas[p.id]) return;
        const crianca = kids(r.cfg.packs), nova = inventa(m.nova);
        const l = unicas([...(nova && pode(nova, crianca) ? [nova] : []), ...daEstante(m.l, crianca)]).slice(0, cota(r));
        if (!l.length) return 'Escolha pelo menos uma categoria.';
        x.marcas[p.id] = l;
      },
      sto_bora(r, p) { if (r.phase === 'sto_lista') r.r.pronto[p.id] = true; },
      sto_rasc(r, p, m) {
        const x = r.r;
        if (r.phase !== 'sto_escreve' || x.fim[p.id] || !Array.isArray(m.l) || (m.le && m.le !== x.letra)) return f.QUIETO;
        const antes = feitas(x.resp[p.id]);
        x.resp[p.id] = limpaL(r, m.l);
        if (feitas(x.resp[p.id]) === antes) return f.QUIETO; // os outros só veem quantas já foram
      },
      sto_grita(r, p, m) { // antes de travar, é o grito; depois, é a entrega final de cada celular
        const x = r.r;
        if (r.phase !== 'sto_escreve' || x.fim[p.id] || (m.le && m.le !== x.letra)) return;
        if (Array.isArray(m.l)) x.resp[p.id] = limpaL(r, m.l);
        if (!x.trava && !emFila(r)) {
          const l = x.resp[p.id] || [], ruim = l.find((t) => t && !comeca(t, x.letra)), falta = r.stopVale.length - vazios(r) - feitas(l);
          if (ruim) return lisa(ruim)[0] === x.letra ? `“${ruim}” não vale para ${x.letra}: o artigo não conta.` : `“${ruim}” não começa com ${x.letra}.`;
          if (falta > 0) return `Preencha mais ${falta} para gritar Stop.`;
          trava(r, p.id);
        }
        x.fim[p.id] = true;
      },
      sto_nega(r, p, m) {
        const x = r.r;
        if (r.phase !== 'sto_confere' || m.c !== x.c) return;
        const g = avalia(r, x.c).grupos.find((o) => o.by.includes(m.i));
        if (!g || g.by.includes(p.id)) return;
        const n = x.nega[x.c] ||= {}, ja = g.nega.includes(p.id);
        for (const k of g.ks) if (n[k]) n[k] = n[k].filter((i) => i !== p.id);
        if (!ja) (n[g.k] ||= []).push(p.id);
      },
      sto_junta(r, p, m) {
        const x = r.r;
        if (r.phase !== 'sto_confere' || p.id !== conf(r) || m.a === m.b) return;
        const l = avalia(r, x.c).grupos.filter((g) => g.k === m.a || g.k === m.b);
        if (l.length < 2) return;
        const antes = (x.antes ||= {})[x.c] ||= {}; // os votos de cada resposta, para o desfazer
        for (const k of l.flatMap((g) => g.ks)) antes[k] ||= [...(x.nega[x.c]?.[k] || [])];
        (x.junta[x.c] ||= {})[m.b] = m.a;
      },
      sto_separa(r, p) {
        const x = r.r;
        if (r.phase !== 'sto_confere' || p.id !== conf(r) || !x.junta[x.c]) return;
        delete x.junta[x.c]; Object.assign(x.nega[x.c] ||= {}, x.antes?.[x.c]); if (x.antes) delete x.antes[x.c];
      },
      sto_segue(r, p, m) { if (r.phase === 'sto_confere' && p.id === conf(r) && m.c === r.r.c) proxima(r); },
    },
    view(r, me) {
      const x = r.r;
      if (r.phase === 'sto_escolhe') return { estante: estante(kids(r.cfg.packs)), cota: cota(r), meu: x.marcas[me.id] || null };
      if (r.phase === 'sto_lista') return { cats: r.stopVale.map((t) => ({ t, by: x.ids.filter((i) => x.marcas[i]?.some((o) => norm(o) === norm(t))) })) };
      const v = { letra: x.letra, cats: r.stopVale };
      if (r.phase === 'sto_escreve') return { ...v, meu: x.resp[me.id] || limpaL(r, []), vazios: vazios(r), trava: x.trava, gritou: x.gritou, feitas: Object.fromEntries(x.ids.map((i) => [i, feitas(x.resp[i])])) };
      if (r.phase === 'sto_confere') {
        const { grupos, erradas, vazias } = avalia(r, x.c);
        return { ...v, c: x.c, nc: r.stopVale.length, conf: conf(r), gritou: x.gritou, juntou: !!x.junta[x.c], erradas, vazias, grupos: grupos.map((g) => ({ k: g.k, t: g.ts[0], ts: g.ts, by: g.by, nao: g.nega.length, pede: g.pede, eu: g.nega.includes(me.id), cai: g.cai, p: g.p })) };
      }
      return r.phase === 'sto_fim' ? { ...v, fichas: x.fichas, rara: x.rara, gritou: x.gritou, castigo: x.castigo } : v;
    },
    bot(r, b, acts) {
      if (r.phase === 'sto_escolhe') return acts.sto_marca(r, b, { l: shuffle([...TODAS.keys()].filter((t) => !TODAS.get(t).adult)).slice(0, cota(r)) });
      if (r.phase === 'sto_lista') return acts.sto_bora(r, b, {});
      const x = r.r;
      if (r.phase === 'sto_escreve') {
        if (x.fim[b.id] || (!x.trava && x.resp[b.id] && rnd(12))) return;
        const l = r.stopVale.map(() => x.letra + pick(['abana', 'orró', 'ito', 'elé', 'umbuca', 'aranga']));
        return x.trava || x.resp[b.id] ? acts.sto_grita(r, b, {}) : acts.sto_rasc(r, b, { l });
      }
      if (r.phase === 'sto_confere' && conf(r) === b.id) acts.sto_segue(r, b, { c: x.c });
    },
  };
};

module.exports = Object.assign(jogo, { comeca });
