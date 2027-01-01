/* Junta as definições dos jogos novos num módulo com a mesma forma de turma.js, que é o que server.js sabe usar.

   Uma definição: {
     kind, nome, min, max,                       // max é opcional
     tut,                                        // número de cenas do tutorial
     skip: ['fase'],                             // fases em que "Essa já saiu? Pular" vale
     timed: ['fase'], results: ['fase'],
     tv: ['fase'],                               // Modo TV: as fases em que tudo o que a view dá a quem está de fora já é público. Sem esta linha, a TV não mostra nem o pódio; na dúvida, não liste
     auto: ['fase'],                             // fecha sozinha quando todos terminaram
     calado: ['fase'],                           // tempo real: o celular só recebe a visão quando ela muda (ms não conta como mudança)
     zera: ['campo'],                            // campos de cada pessoa que voltam a 0 quando a partida começa
     cfgPadrao: {}, cfg(atual, c),               // cfg devolve só as chaves deste jogo, já validadas
     rodadas(r),                                 // o normal é r.cfg.rounds
     start(r, list, ids),
     close: { fase: (r, mao) => {} },            // o fim do relógio e o "seguir sem esperar" (neste, mao é true). Um texto devolvido é a recusa; fase com relógio não pode recusar
     done(r, i), leave(r, pid), note(r, tried, count), pays(x), volta(r),
     acts: { nome(r, p, m) {} }, view(r, me), bot(r, b, acts),
     entra(r, pid),                              // opcional: alguém chegou no meio e joga já, sem a rodada recomeçar. pid já está em x.ids; aqui o jogo dá o que falta a essa pessoa (cartas, papel). Vale em qualquer fase menos nas de results, e respeita max. Também é usado quando alguém sai e quem esperava fica com o lugar
     faxina(viva), audios(r, me, ids),           // opcionais: um jogo que guarda som fora do estado da sala. faxina roda a cada mudança, para soltar o que não serve mais; audios devolve { id: base64 } do que esta pessoa já pode ouvir
     sala(r, me),                                // o que esse celular recebe na sala, com este jogo escolhido e antes de começar
   }
   São obrigatórios: kind, nome, min, tut, results, start, close, done, acts, view e bot.
   As ações só chegam ao jogo certo, vindas de quem está na rodada; a fase é o jogo que confere.
   Fases e ações levam o prefixo do jogo (sto_, lin_), para não repetir nome em outro módulo.

   Além do que turma.js recebe, cada definição ganha em f:
     due(r, segundos)  liga o relógio da fase atual: chame depois de mudar r.phase. Com 0, a fase fica sem relógio
     tira(r, pid)      a saída padrão, para quem escreve o próprio leave
     QUIETO            devolvido por uma ação que só guarda (um rascunho): ninguém recebe a tela de novo */

const QUIETO = Symbol('quieto');
const RELIGA = 2000; // o servidor voltou e o tempo já tinha acabado: a mesa ainda tem um instante para ver a tela

// quem saiu some de x.ids e de todo objeto ou lista de x indexado por ela. Voto dado a ela, vez e papel secreto são assunto do leave de cada jogo
function limpa(x, pid) {
  for (const k in x) {
    const o = x[k];
    if (Array.isArray(o)) x[k] = o.filter((i) => i !== pid);
    else if (o && typeof o === 'object') delete o[pid];
  }
}
// a prenda padrão: quem fez menos pontos na rodada
const menores = (x) => { const m = Math.min(...x.ids.map((i) => x.delta[i] || 0)), l = x.ids.filter((i) => (x.delta[i] || 0) === m); return l.length < x.ids.length ? l : []; };

function monta(lista, ajuda) {
  const LENTO = Number(process.env.TEMPO_X) || 1; // só para testes: estica os relógios
  const f = { ...ajuda, due, tira, QUIETO };
  const defs = lista.map((d) => d(f)), por = new Map(defs.map((d) => [d.kind, d]));
  const junta = (k) => defs.flatMap((d) => d[k] || []), mapa = (fn) => Object.fromEntries(defs.map((d) => [d.kind, fn(d)]));
  const RESULTS = junta('results'), TIMED = junta('timed');

  function due(r, segundos) {
    const x = r.r;
    x.k = (x.k || 0) + 1;
    if (!(segundos > 0)) { delete x.relogio; delete x.end; delete x.sec; return; }
    x.sec = segundos * LENTO; x.end = Date.now() + x.sec * 1000; x.relogio = r.phase;
    arm(r);
  }
  // x.relogio é a fase que marcou o tempo: a seguinte pode ser "sem relógio" e não herda o que sobrou
  const correndo = (r) => TIMED.includes(r.phase) && r.r.relogio === r.phase;
  function arm(r, religa) {
    const x = r.r, k = x.k;
    if (!correndo(r)) return;
    if (religa) x.end = Math.max(x.end, Date.now() + RELIGA);
    f.later(r, Math.max(0, x.end - Date.now()), () => { if (r.r === x && x.k === k && correndo(r)) fecha(r); });
  }
  const fecha = (r, mao = false) => por.get(r.kind).close[r.phase]?.(r, mao);
  const done = (r, i) => !RESULTS.includes(r.phase) && r.r.ids.includes(i) && !!por.get(r.kind).done(r, i);
  function auto(r) { if (por.get(r.kind).auto?.includes(r.phase) && r.r.ids.every((i) => done(r, i))) fecha(r); }
  // dá para alguém entrar agora sem recomeçar? Só nos jogos com o gancho entra, e enquanto couber gente
  function vivo(r) { const d = por.get(r.kind); return !!d?.entra && !RESULTS.includes(r.phase) && !(r.r.ids.length >= d.max); }
  function entra(r, pid) {
    if (!vivo(r) || r.r.ids.includes(pid)) return false;
    r.r.ids.push(pid); por.get(r.kind).entra(r, pid);
    return true;
  }
  function tira(r, pid) { limpa(r.r, pid); return r.r.ids.length >= por.get(r.kind).min; }

  const acao = (d, fn) => (r, p, m) => {
    if (r.kind !== d.kind || !r.r?.ids.includes(p.id)) return;
    const recusa = fn(r, p, m);
    if (recusa) return recusa;
    auto(r);
  };

  return {
    QUIETO, KINDS: defs.map((d) => d.kind), NOMES: mapa((d) => d.nome), RESULTS, TIMED, MIN: mapa((d) => d.min), MAX: mapa((d) => d.max), SKIP: mapa((d) => d.skip || []), TUT: mapa((d) => d.tut),
    TV: mapa((d) => d.tv && Object.fromEntries(d.tv.map((k) => [k, d.results.includes(k) ? 'resultado' : 'vivo']))), // kind -> { fase: que tela a TV abre }
    DEF: Object.assign({}, ...defs.map((d) => d.cfgPadrao)), PAYS: mapa((d) => d.pays || menores), zera: junta('zera'),
    has: (k) => por.has(k), calado: (r) => !!por.get(r.kind)?.calado?.includes(r.phase), start: mapa((d) => d.start), settle() {}, next: () => false,
    done, auto, arm, vence: (r) => fecha(r), force: (r) => fecha(r, true), vivo, entra, // vence: o que o relógio faz; force: alguém tocou em seguir
    few(r, n) {
      const d = por.get(r.kind); if (!d) return '';
      return n < d.min ? `${d.nome} precisa de pelo menos ${d.min} pessoas.` : n > d.max ? `${d.nome} vai até ${d.max} pessoas.` : '';
    },
    leave: (r, pid) => (por.get(r.kind).leave || tira)(r, pid), // devolve false quando a rodada precisa recomeçar
    note: (r, tried, count) => por.get(r.kind).note?.(r, tried, count),
    sala: (r, me) => por.get(r.kind)?.sala?.(r, me),
    faxina: (viva) => { for (const d of defs) d.faxina?.(viva); }, audios: (r, me, ids) => por.get(r.kind)?.audios?.(r, me, ids) || {},
    volta: (r) => por.get(r.kind).volta?.(r),
    rodadas: (r) => por.get(r.kind).rodadas?.(r) ?? r.cfg.rounds,
    setCfg: (atual, c) => Object.assign({}, ...defs.map((d) => d.cfg?.({ ...d.cfgPadrao, ...atual }, c))),
    acts: Object.assign({}, ...defs.map((d) => Object.fromEntries(Object.entries(d.acts).map(([k, fn]) => [k, acao(d, fn)])))),
    view(r, me) {
      const x = r.r, v = { delta: RESULTS.includes(r.phase) ? x.delta : undefined };
      if (correndo(r)) Object.assign(v, { ms: Math.max(0, x.end - Date.now()), tempo: x.sec });
      return { ...v, ...por.get(r.kind).view(r, me) };
    },
    bot(r, b, acts) { const d = por.get(r.kind); if (d.close[r.phase]) d.bot(r, b, acts); },
  };
}

module.exports = { monta };
