'use strict';
/* Golpe de Estado: blefe na máfia. As regras são as do Coup e da expansão Reformation, com nomes, textos e desenhos próprios.
   Uma fase só (g_jogo); quem manda é x.et, a etapa: familia > cartas > vez > reage (duvidar ou bloquear) > prova > perde/queda > bloqueia > dbloq > efeito > troca/mostra/examina/baderna > vez...
   Duvidar vem sempre antes de bloquear. x.dep diz o que acontece depois que alguém perde uma carta. x.ev guarda os últimos lances, para as animações. */
const CHEFES = ['dom', 'agiota', 'banqueira'], TROCAS = ['falsario', 'informante', 'trapaceiro'];
const T = { familia: 25, cartas: 25, vez: 75, reage: 25, bloqueia: 25, dbloq: 25, prova: 5.5, perde: 30, queda: 3.6, efeito: 2.4, golpe: 4.6, troca: 45, mostra: 30, examina: 30, baderna: 45 };
/* c: personagem que a pessoa diz ter ('chefe' e 'troca' dependem do elenco); hostil: não vale contra a própria família; barra: quem pode bloquear */
const ACOES = {
  renda: {}, ajuda: { barraTodos: true }, golpe: { alvo: true, hostil: true, custa: 7 },
  taxa: { c: 'dom' }, aposta: { c: 'agiota' }, partilha: { c: 'banqueira', alvo: true },
  matar: { c: 'sicario', alvo: true, hostil: true, custa: 3, barra: ['viuva'] }, extorquir: { c: 'capanga', alvo: true, hostil: true, barra: ['capanga', 'troca'] },
  troca: { c: 'falsario' }, troca1: { c: 'informante' }, espiar: { c: 'informante', alvo: true, hostil: true }, baderna: { c: 'trapaceiro', alvo: true, hostil: true, barra: ['trapaceiro'] },
  vira: { alvo: true, fam: true }, desviar: { fam: true, anti: true },
};
module.exports = ({ pick, shuffle, rnd, get, online, later, tableOrder, pay, clock }) => {
  const KINDS = ['golpe'], RESULTS = ['g_fim'], TIMED = ['g_jogo'];
  const X = () => Number(process.env.TEMPO_X) || 1;
  const cfg = (r) => ({ fam: !!r.cfg.gFam, chefe: CHEFES.includes(r.cfg.gChefe) ? r.cfg.gChefe : 'dom', troca: TROCAS.includes(r.cfg.gTroca) ? r.cfg.gTroca : 'falsario' });
  const elenco = (x) => [x.chefe, 'sicario', 'capanga', 'viuva', x.troca];
  const copias = (n) => n <= 6 ? 3 : n <= 8 ? 4 : n <= 10 ? 5 : Math.ceil(n / 2);
  const de = (x, i) => (x.mao[i] || []).filter((c) => !c.up), vivo = (x, i) => de(x, i).length > 0, vivos = (x) => x.order.filter((i) => vivo(x, i));
  const tem = (x, i, c) => de(x, i).some((k) => k.c === c);
  const irmaos = (x, a, b) => x.fam && x.lado[a] === x.lado[b] && new Set(vivos(x).map((i) => x.lado[i])).size > 1; // todos na mesma família: vale tudo
  const nova = (x, c) => ({ id: ++x.seq, c }), puxa = (x) => nova(x, x.monte.pop());
  const volta = (x, ...cs) => { x.monte = shuffle([...x.monte, ...cs]); };
  const ev = (x, k, o = {}) => { x.ev.push({ n: ++x.evn, k, ...o }); if (x.ev.length > 40) x.ev.shift(); };

  function arm(r) { const x = r.r, k = x.k; later(r, x.end - Date.now() + 250, () => { if (r.r === x && r.phase === 'g_jogo' && x.k === k && x.end <= Date.now() + 50) { if (r.players.some(online)) fecha(r); else { x.end = Date.now() + 20000; arm(r); } } }); }
  function et(r, e, seg = T[e]) { const x = r.r; x.et = e; x.k = (x.k || 0) + 1; x.resp = {}; x.tempo = seg * X(); x.end = Date.now() + x.tempo * 1000; arm(r); }

  /* ---------- começo ---------- */
  function golpe(r, list, ids) {
    const o = cfg(r), order = [...tableOrder(r, ids)], x = r.r = { ids: [...ids], order, ...o, mao: {}, moedas: {}, lado: {}, caixa: 0, seq: 0, ev: [], evn: 0, mortos: [], jogou: [], volta1: true, delta: {}, jog: null, bloq: null, dep: null, quem: null };
    const n = ids.length; x.cop = copias(n); x.monte = shuffle(elenco(x).flatMap((c) => Array(x.cop).fill(c)));
    x.vez = r.gUlt && ids.includes(r.gUlt) ? r.gUlt : pick(order); // quem ganhou a última começa
    for (const i of ids) { x.mao[i] = [puxa(x), puxa(x)]; x.moedas[i] = n === 2 && i === x.vez ? 1 : 2; }
    r.phase = 'g_jogo'; if (x.fam) et(r, 'familia'); else et(r, 'cartas');
  }
  function escolheLado(r, v) { const x = r.r, k = x.order.indexOf(x.vez), n = x.order.length; for (let j = 0; j < n; j++) x.lado[x.order[(k + j) % n]] = (v + j) % 2; ev(x, 'lados'); et(r, 'cartas'); }

  /* ---------- vez ---------- */
  function abreVez(r) { const x = r.r; x.jog = x.bloq = x.prova = x.pux = x.vista = x.dep = x.quem = null; et(r, 'vez'); }
  function passaVez(r) {
    const x = r.r, v = vivos(x); if (v.length < 2) return fim(r, v[0]);
    if (!x.jogou.includes(x.vez)) x.jogou.push(x.vez);
    let k = x.order.indexOf(x.vez); if (k < 0) k = (x.saiuEm ?? 0) - 1; x.saiuEm = null;
    for (let j = 1; j <= x.order.length; j++) { const i = x.order[(k + j + x.order.length) % x.order.length]; if (vivo(x, i)) { x.vez = i; break; } }
    if (x.jogou.includes(x.vez)) x.volta1 = false;
    abreVez(r);
  }
  function fim(r, win) { const x = r.r; x.win = win || null; x.end = 0; x.jog = null; for (const i of x.ids) x.delta[i] = i === win ? 1 : 0; r.gUlt = win; pay(r); r.phase = 'g_fim'; }
  const existe = (x, a) => { const A = ACOES[a]; return !!A && (!A.fam || x.fam) && (!A.c || elenco(x).includes(A.c)); };
  function alvos(x, by, a) { const A = ACOES[a]; if (!A.alvo) return []; return vivos(x).filter((i) => (i !== by || a === 'vira') && !(A.hostil && irmaos(x, by, i)) && !(a === 'extorquir' && !x.moedas[i])); }
  const custo = (a, by, alvo) => a === 'vira' ? (alvo === by ? 1 : 2) : ACOES[a].custa || 0;
  function pode(x, by) { // o que a pessoa pode fazer agora; o que não pode vem com o motivo
    const o = {}, m = x.moedas[by], forca = m >= 10;
    for (const a in ACOES) {
      if (!existe(x, a)) continue; const al = alvos(x, by, a), min = a === 'vira' ? 1 : ACOES[a].custa || 0;
      const nao = forca && a !== 'golpe' ? 'Com 10 ou mais, é golpe!' : m < min ? `Custa ${min}` : ACOES[a].alvo && !al.length ? 'Sem alvo' : a === 'desviar' && !x.caixa ? 'Cofre vazio' : a === 'aposta' && !m ? 'Sem dinheiro' : '';
      o[a] = { nao, alvos: a === 'vira' && m < 2 ? al.filter((i) => i === by) : al };
    }
    return o;
  }
  function joga(r, by, a, alvo) {
    const x = r.r, p = pode(x, by)[a]; if (!p) return; if (p.nao) return p.nao + '.';
    const A = ACOES[a]; if (A.alvo && !p.alvos.includes(alvo)) return 'Escolha outra pessoa.';
    const paga = custo(a, by, alvo); x.moedas[by] -= paga;
    x.jog = { by, a, alvo: A.alvo ? alvo : null, c: A.c || null, anti: !!A.anti, paga };
    ev(x, 'acao', { ...x.jog });
    if (a === 'vira') { x.caixa += paga; x.lado[alvo] = 1 - x.lado[alvo]; ev(x, 'virou', { i: alvo }); return efeito(r, 'fim'); }
    if (a === 'renda') { x.moedas[by]++; ev(x, 'moeda', { de: null, para: by, q: 1 }); return efeito(r, 'fim'); }
    if (a === 'golpe') { x.dep = 'golpe'; return et(r, 'efeito', T.golpe); }
    if (A.barraTodos) return abreBloq(r, vivos(x).filter((i) => i !== by && !irmaos(x, i, by)));
    et(r, 'reage');
  }
  const efeito = (r, dep) => { r.r.dep = dep; et(r, 'efeito'); };

  /* ---------- reações ---------- */
  const barram = (x) => { const A = ACOES[x.jog.a]; return A.barraTodos ? [x.chefe] : (A.barra || []).map((c) => c === 'troca' ? x.troca : c); };
  const espera = (x) => x.et === 'reage' ? vivos(x).filter((i) => i !== x.jog.by) : x.et === 'dbloq' ? vivos(x).filter((i) => i !== x.bloq.by) : x.et === 'bloqueia' ? x.quem : x.et === 'cartas' ? x.order : ['perde', 'troca', 'mostra', 'examina', 'baderna'].includes(x.et) ? [x.quem] : ['vez', 'familia'].includes(x.et) ? [x.vez] : [];
  function abreBloq(r, l) { r.r.quem = l; if (!l.length) return resolve(r); et(r, 'bloqueia'); }
  function declaraBloq(r, by, c) { const x = r.r; x.bloq = { by, c }; ev(x, 'bloq', { by, c, a: x.jog.a, de: x.jog.by }); et(r, 'dbloq'); }
  function todos(r) { // todo mundo que podia já respondeu?
    const x = r.r, l = espera(x); if (!l.every((i) => x.resp[i])) return;
    if (x.et === 'cartas') return abreVez(r);
    if (x.et === 'reage') { const b = x.resp[x.jog.alvo]; return b?.startsWith('b:') ? declaraBloq(r, x.jog.alvo, b.slice(2)) : resolve(r); }
    if (x.et === 'bloqueia') return resolve(r);
    if (x.et === 'dbloq') { ev(x, 'barrou', { by: x.bloq.by, de: x.jog.by, c: x.bloq.c }); return efeito(r, 'fim'); }
  }
  function duvida(r, por) {
    const x = r.r, b = x.et === 'dbloq', q = b ? x.bloq.by : x.jog.by, anti = !b && x.jog.anti, c = b ? x.bloq.c : anti ? x.chefe : x.jog.c;
    const ok = anti ? !tem(x, q, c) : tem(x, q, c);
    x.prova = { por, q, c, ok, anti, b, mostra: anti && ok ? de(x, q).map((k) => k.c) : [] };
    ev(x, 'duvida', { por, q, c, anti }); et(r, 'prova');
  }
  function fechaProva(r) {
    const x = r.r, { por, q, c, ok, anti, b } = x.prova;
    if (ok) { // mostrou: a carta volta ao monte e vem outra; quem duvidou perde uma
      for (const k of anti ? de(x, q) : [de(x, q).find((o) => o.c === c)]) { volta(x, k.c); x.mao[q][x.mao[q].indexOf(k)] = puxa(x); }
      ev(x, 'trocou', { i: q }); return perde(r, por, 'duvida', b ? 'barrado' : 'posDuvida');
    }
    if (b) return perde(r, q, 'mentira', 'resolve');
    if (x.jog.paga) { x.moedas[q] += x.jog.paga; ev(x, 'moeda', { de: null, para: q, q: x.jog.paga }); } // a ação inteira é desfeita, e o dinheiro volta
    if (x.jog.a === 'aposta' && x.moedas[q]) { ev(x, 'moeda', { de: q, para: por, q: x.moedas[q] }); x.moedas[por] += x.moedas[q]; x.moedas[q] = 0; } // agiota pego blefando perde tudo para quem duvidou
    perde(r, q, 'mentira', 'fim');
  }
  function perde(r, q, por, dep) {
    const x = r.r, l = de(x, q); x.dep = dep; x.quem = q; x.por = por;
    if (!l.length) return segue(r);
    if (l.length === 1) return cai(r, q, l[0]);
    et(r, 'perde');
  }
  function cai(r, q, k) {
    const x = r.r; k.up = true; ev(x, 'caiu', { i: q, c: k.c, id: k.id, por: x.por });
    if (!vivo(x, q)) { x.moedas[q] = 0; x.mortos.push(q); ev(x, 'fora', { i: q }); }
    x.caida = { i: q, c: k.c, id: k.id, por: x.por, fora: !vivo(x, q) }; et(r, 'queda');
  }
  function segue(r) {
    const x = r.r, d = x.dep, j = x.jog; x.dep = null; x.caida = null;
    if (vivos(x).length < 2) return fim(r, vivos(x)[0]);
    if (d === 'golpe') return perde(r, j.alvo, 'golpe', 'fim');
    if (d === 'resolve') return resolve(r);
    if (d === 'barrado') { ev(x, 'barrou', { by: x.bloq.by, de: j.by, c: x.bloq.c }); return efeito(r, 'fim'); }
    if (d === 'posDuvida') { x.prova = null; return j.alvo && ACOES[j.a].barra && vivo(x, j.alvo) ? abreBloq(r, [j.alvo]) : resolve(r); }
    passaVez(r);
  }
  function resolve(r) {
    const x = r.r, { by, a, alvo } = x.jog, da = (de_, para, q) => { if (q > 0) { if (de_) x.moedas[de_] -= q; if (para) x.moedas[para] += q; ev(x, 'moeda', { de: de_, para, q }); } };
    x.bloq = x.prova = null;
    if (a === 'ajuda') da(null, by, 2); if (a === 'taxa') da(null, by, 3); if (a === 'aposta') da(null, by, Math.min(5, x.moedas[by]));
    if (a === 'partilha') { da(null, by, 3); if (vivo(x, alvo)) da(by, alvo, 1); }
    if (a === 'extorquir') da(alvo, by, Math.min(2, x.moedas[alvo]));
    if (a === 'desviar') { const q = x.caixa; x.caixa = 0; x.moedas[by] += q; ev(x, 'moeda', { de: 'cofre', para: by, q }); }
    if (a === 'matar') return perde(r, alvo, 'morte', 'fim');
    if (a === 'troca' || a === 'troca1') { x.pux = Array.from({ length: Math.min(a === 'troca' ? 2 : 1, x.monte.length) }, () => puxa(x)); x.quem = by; ev(x, 'puxou', { i: by, q: x.pux.length }); return et(r, 'troca'); }
    if (a === 'espiar' && vivo(x, alvo)) { x.quem = alvo; const l = de(x, alvo); if (l.length === 1) return mostra(r, l[0]); return et(r, 'mostra'); }
    if (a === 'baderna' && vivo(x, alvo) && x.monte.length) { const k = pick(de(x, alvo)); x.mao[alvo] = x.mao[alvo].filter((o) => o !== k); x.falta = alvo; x.pux = [puxa(x), nova(x, k.c)]; x.quem = by; ev(x, 'pegou', { de: alvo, i: by }); return et(r, 'baderna'); }
    efeito(r, 'fim');
  }
  function mostra(r, k) { const x = r.r; x.vista = { id: k.id, c: k.c }; x.quem = x.jog.by; ev(x, 'mostrou', { de: x.jog.alvo, i: x.jog.by }); et(r, 'examina'); }
  function examina(r, troca) { const x = r.r, q = x.jog.alvo, k = x.mao[q].findIndex((o) => o.id === x.vista.id); if (troca && k >= 0) { volta(x, x.vista.c); x.mao[q][k] = puxa(x); } ev(x, 'examinou', { i: q, troca }); x.vista = null; efeito(r, 'fim'); }
  function fechaTroca(r, fica) { // fica: ids das cartas que a pessoa guarda
    const x = r.r, q = x.quem, tudo = [...de(x, q), ...x.pux], n = de(x, q).length, g = tudo.filter((k) => fica.includes(k.id)).slice(0, n);
    x.mao[q] = [...g.map((k) => nova(x, k.c)), ...x.mao[q].filter((k) => k.up)]; volta(x, ...tudo.filter((k) => !g.includes(k)).map((k) => k.c)); // ids novos: ninguém descobre qual ficou
    ev(x, 'trocou', { i: q }); x.pux = null; efeito(r, 'fim');
  }
  function fechaBaderna(r, paraAlvo, paraMonte) {
    const x = r.r, q = x.quem, tudo = [...de(x, q), ...x.pux], a = tudo.find((k) => k.id === paraAlvo), m = tudo.find((k) => k.id === paraMonte);
    x.mao[q] = [...tudo.filter((k) => k !== a && k !== m).map((k) => nova(x, k.c)), ...x.mao[q].filter((k) => k.up)];
    x.mao[x.falta] = shuffle([...de(x, x.falta), nova(x, a.c)]).concat(x.mao[x.falta].filter((k) => k.up)); volta(x, m.c); x.falta = x.pux = null; ev(x, 'trocou', { i: q }); ev(x, 'trocou', { i: x.jog.alvo }); efeito(r, 'fim');
  }

  /* ---------- acabou o tempo (ou quem comanda seguiu) ---------- */
  function fecha(r) {
    const x = r.r, q = x.quem;
    switch (x.et) {
      case 'familia': return escolheLado(r, rnd(2));
      case 'cartas': return abreVez(r);
      case 'vez': { const p = pode(x, x.vez); if (x.moedas[x.vez] >= 10) return joga(r, x.vez, 'golpe', pick(p.golpe.alvos)); return joga(r, x.vez, 'renda'); }
      case 'reage': case 'bloqueia': case 'dbloq': for (const i of espera(x)) x.resp[i] ||= 'passa'; return todos(r);
      case 'prova': return fechaProva(r);
      case 'perde': return cai(r, q, pick(de(x, q)));
      case 'queda': case 'efeito': return segue(r);
      case 'troca': return fechaTroca(r, de(x, q).map((k) => k.id));
      case 'mostra': return mostra(r, pick(de(x, q)));
      case 'examina': return examina(r, false);
      case 'baderna': return fechaBaderna(r, x.pux[1].id, x.pux[0].id);
    }
  }
  const mine = (r, p, ...e) => r.kind === 'golpe' && r.phase === 'g_jogo' && r.r.ids.includes(p.id) && e.includes(r.r.et);

  /* ---------- gente chegando, saindo e trocando de lugar ---------- */
  const senta = (r) => { const x = r.r; if (x?.order) x.order = [...tableOrder(r, r.players.map((p) => p.id))].filter((i) => x.ids.includes(i)); };
  const cabe = (r) => r.phase === 'g_jogo' && !!r.r.volta1; // enquanto a primeira volta não acabou, dá para entrar sem recomeçar
  function entra(r, pid) {
    const x = r.r; if (!cabe(r) || x.ids.includes(pid)) return;
    const c = copias(x.ids.length + 1); if (c > x.cop) { volta(x, ...elenco(x).flatMap((k) => Array(c - x.cop).fill(k))); x.cop = c; }
    x.ids.push(pid); x.mao[pid] = [puxa(x), puxa(x)]; x.moedas[pid] = 2; senta(r);
    if (x.fam) { const n = x.order.length, k = x.order.indexOf(pid); x.lado[pid] = 1 - (x.lado[x.order[(k - 1 + n) % n]] ?? 0); }
    if (['reage', 'dbloq'].includes(x.et)) x.resp[pid] = 'passa'; // o lance que está na mesa é de antes
    ev(x, 'entrou', { i: pid }); return true;
  }
  return {
    KINDS, RESULTS, TIMED, has: (k) => k === 'golpe', start: { golpe }, settle() {}, next: () => false, arm, few: () => '', senta, cabe, entra, auto(r) { if (r.phase === 'g_jogo') todosSeguro(r); }, force(r) { if (r.phase === 'g_jogo') fecha(r); },
    done: (r, i) => r.phase !== 'g_jogo' || !espera(r.r).includes(i) || !!r.r.resp[i],
    leave(r, pid) {
      const x = r.r, j = x.jog, dentro = x.vez === pid || j?.alvo === pid || x.bloq?.by === pid || x.prova?.por === pid || x.quem === pid; // o lance dependia dessa pessoa
      x.saiuEm = x.order.indexOf(pid); if (x.et !== 'baderna' || x.quem !== pid) volta(x, ...de(x, pid).map((k) => k.c)); else { const [a, b] = x.pux; volta(x, ...de(x, pid).map((k) => k.c), a.c); x.mao[x.falta].unshift(b); }
      if (x.et === 'baderna' && x.falta === pid) volta(x, ...x.pux.map((k) => k.c)); if (x.et === 'troca' && x.quem === pid) volta(x, ...x.pux.map((k) => k.c));
      x.ids = x.ids.filter((i) => i !== pid); x.order = x.order.filter((i) => i !== pid); x.mortos = x.mortos.filter((i) => i !== pid); for (const o of [x.mao, x.moedas, x.lado, x.resp, x.delta]) delete o[pid];
      if (Array.isArray(x.quem)) x.quem = x.quem.filter((i) => i !== pid);
      if (!x.ids.length) return false; if (vivos(x).length < 2) { fim(r, vivos(x)[0] || x.mortos.at(-1)); return true; } // o último vivo saiu durante a queda do rival: vence quem caiu por último
      if (x.et === 'familia') { if (x.vez === pid) x.vez = x.order[0]; return true; }
      if (x.et === 'cartas') { if (x.vez === pid) x.vez = x.order[x.saiuEm % x.order.length]; return true; }
      if (dentro) { if (j && j.by !== pid && j.paga && x.et !== 'queda') x.moedas[j.by] += j.a === 'vira' ? 0 : j.paga; x.saiuEm = x.vez === pid ? x.saiuEm : null; passaVez(r); } else x.saiuEm = null;
      return true;
    },
    note(r, tried, count) { const x = r.r; if (x.win) count(r, x.win, 'golpes'); },
    PAYS: { golpe: (x) => x.mortos.filter((i) => i !== x.win).slice(0, 1) }, // quem venceu depois de cair não paga
    acts: {
      gLado(r, p, m) { if (mine(r, p, 'familia') && p.id === r.r.vez && [0, 1].includes(m.v)) escolheLado(r, m.v); },
      gVi(r, p) { if (mine(r, p, 'cartas')) { r.r.resp[p.id] = 'ok'; todos(r); } },
      gJoga(r, p, m) { const x = r.r; if (!mine(r, p, 'vez') || x.vez !== p.id || m.k !== x.k || !Object.prototype.hasOwnProperty.call(ACOES, m.a)) return; clock(r, p); return joga(r, p.id, m.a, m.alvo); },
      gPassa(r, p, m) { const x = r.r; if (!mine(r, p, 'reage', 'bloqueia', 'dbloq') || m.k !== x.k || !espera(x).includes(p.id) || x.resp[p.id]) return; x.resp[p.id] = 'passa'; todos(r); },
      gDuvida(r, p, m) { const x = r.r; if (!mine(r, p, 'reage', 'dbloq') || m.k !== x.k || !espera(x).includes(p.id)) return; clock(r, p); duvida(r, p.id); },
      gBloq(r, p, m) {
        const x = r.r; if (!mine(r, p, 'reage', 'bloqueia') || m.k !== x.k || !espera(x).includes(p.id) || !barram(x).includes(m.c)) return;
        if (x.et === 'reage') { if (x.jog.alvo !== p.id) return; x.resp[p.id] = 'b:' + m.c; return todos(r); } // só vale depois que a mesa desistir de duvidar
        declaraBloq(r, p.id, m.c);
      },
      gPerde(r, p, m) { const x = r.r, k = de(x, p.id).find((o) => o.id === m.id); if (mine(r, p, 'perde') && x.quem === p.id && k) cai(r, p.id, k); },
      gTroca(r, p, m) { const x = r.r; if (!mine(r, p, 'troca') || x.quem !== p.id) return; const l = [...new Set(Array.isArray(m.l) ? m.l : [])].filter((i) => [...de(x, p.id), ...x.pux].some((k) => k.id === i)); if (l.length === de(x, p.id).length) fechaTroca(r, l); },
      gMostra(r, p, m) { const x = r.r, k = de(x, p.id).find((o) => o.id === m.id); if (mine(r, p, 'mostra') && x.quem === p.id && k) mostra(r, k); },
      gExamina(r, p, m) { if (mine(r, p, 'examina') && r.r.quem === p.id) examina(r, m.v === 1); },
      gBaderna(r, p, m) { const x = r.r; if (!mine(r, p, 'baderna') || x.quem !== p.id || m.a === m.m) return; const t = [...de(x, p.id), ...x.pux].map((k) => k.id); if (t.includes(m.a) && t.includes(m.m)) fechaBaderna(r, m.a, m.m); },
    },
    view(r, me) {
      const x = r.r, eu = me.id, fimJogo = r.phase === 'g_fim', dentro = x.ids.includes(eu);
      const cartas = Object.fromEntries(x.order.map((i) => [i, x.mao[i].map((k) => ({ id: k.id, up: !!k.up, c: k.up || i === eu || fimJogo ? k.c : null }))]));
      const v = { et: x.et, k: x.k, vez: x.vez, order: x.order, cartas, moedas: x.moedas, fam: x.fam, lado: x.lado, cofre: x.caixa, monte: x.monte.length, chefe: x.chefe, trocaC: x.troca, cop: x.cop, ev: x.ev.slice(-16), evn: x.evn, mortos: x.mortos, volta1: x.volta1, jog: x.jog, bloq: x.bloq, caida: x.caida || null, por: x.por || null };
      if (fimJogo) return { ...v, win: x.win, delta: x.delta };
      Object.assign(v, { ms: Math.max(0, x.end - Date.now()), tempo: x.tempo, espera: espera(x).filter((i) => !x.resp[i]), eu: dentro && espera(x).includes(eu) && !x.resp[eu], resp: x.resp[eu] || null, quem: Array.isArray(x.quem) ? null : x.quem });
      if (x.prova) v.prova = x.prova;
      if (x.jog && ['reage', 'bloqueia'].includes(x.et)) v.barram = barram(x);
      if (x.et === 'vez' && x.vez === eu) v.pode = pode(x, eu);
      if (['troca', 'baderna'].includes(x.et) && x.quem === eu) v.pux = x.pux.map((k) => ({ id: k.id, c: k.c }));
      if (x.et === 'examina' && [x.jog.alvo, x.jog.by].includes(eu)) v.vista = x.vista;
      return v;
    },
  };
  function todosSeguro(r) { if (['reage', 'bloqueia', 'dbloq', 'cartas'].includes(r.r.et)) todos(r); }
};
