// Contatinho: as amigas viram cupidos. Regras aqui, cartas em acervo/contatinho.txt e telas em public/contatinho.js.
// Dois modos (cfg.ctModo): 'cupido' e 'dez' ("É um 10, mas…": uma pessoa monta o crush perfeito e os outros tentam destruir).
// Fases do dez: dz_monta (três qualidades) > dz_mas (cada um escreve um defeito) > dz_vota (qual destrói mais, e a nota que sobrou) > dz_fim
// Fases: ct_monta (duas qualidades) > ct_sabota (uma bandeira vermelha no par de outra) > ct_desfile (vender, depois defender) > ct_escolhe > ct_match
const { BOAS, BANDEIRAS, BOASG, BANDEIRASG, BOAS55, BANDEIRAS55, DEPOIS, BIOS, NOMES } = require('./acervo/contatinho'), SERES = require('./acervo/seres');
const ANGULOS = ['a família', 'a higiene', 'o celular e a internet', 'o dinheiro', 'a comida', 'o ex-amor', 'o sono', 'as roupas', 'a mentira', 'as manias em público', 'o trabalho', 'o ciúme', 'os amigos', 'a casa onde mora', 'os gostos', 'os bichos', 'as festas', 'o jeito de falar', 'o passado', 'um hobby estranho']; // cada um ataca por um lado, para a mesa não repetir o mesmo defeito
const CLIMA = ['Casar amanhã cedo', 'Só um beijo e tchau', 'Dividir o aluguel', 'Fazer ciúme em alguém', 'Companhia para o casamento da prima', 'Alguém que a minha mãe aprove', 'Uma história para contar', 'Viajar no feriado', 'Um colo e um brigadeiro', 'Dançar até o chão', 'Sossego e rede', 'Uma confusão das boas'];
const GOSTA = ['m', 'f', 'mix'];
module.exports = ({ pick, shuffle, rnd, clean, get, valid, online, unheard, played, pay, clock, later }) => {
  const KINDS = ['contatinho'], RESULTS = ['ct_match', 'dz_fim'], TIMED = ['ct_idade', 'ct_monta', 'ct_sabota', 'ct_desfile', 'ct_escolhe', 'dz_monta', 'dz_mas', 'dz_vota'], MAX = 5, QUER = 4, MAO = 8, SUJA = 2, EXTRA = 2, MAO_R = 7, QUER10 = 4; // cada par leva QUER qualidades (de MAO cartas) e SUJA defeitos (de MAO_R); até EXTRA defeitos a mais custam 1 ponto cada para quem sabota
  const fala = (r, t) => t.replace(/\{([^|}]*)\|([^}]*)\}/g, (_, m, f) => get(r, r.r.sol)?.g === 'm' ? m : f);
  const T = { ct_idade: 60, ct_monta: 80, ct_sabota: 60, ct_desfile: 45, ct_escolhe: 75, dz_monta: 70, dz_mas: 90, dz_vota: 90 };
  const mine = (r, p, ...ph) => r.kind === 'contatinho' && ph.includes(r.phase) && r.r.ids.includes(p.id);
  function arm(r) {
    const x = r.r, k = x.k; if (x.end - Date.now() < 2000) x.end = Date.now() + 2000;
    later(r, x.end - Date.now(), () => { if (r.r === x && x.k === k && TIMED.includes(r.phase)) close[r.phase](r); });
  }
  function due(r) { const x = r.r; x.end = Date.now() + T[r.phase] * 1000 * (Number(process.env.TEMPO_X) || 1); x.k = (x.k || 0) + 1; arm(r); }
  function cartas(r, list, n, not = []) { // o que a mesa já viu volta por último
    const ok = list.filter((c) => !(c.adult && (valid(r.cfg.packs).includes('criancas') || !r.r.ids?.every(maior(r))))).map((c) => ({ t: fala(r, c.t) })), out = [];
    while (out.length < n) { const c = pick(unheard(r, ok.filter((o) => !out.includes(o.t) && !not.includes(o.t)), (o) => o.t)).t; out.push(c); }
    for (const c of out) played(r, c); return out;
  }
  const respondeu = (p) => p?.ctMaior === 'n' || (p?.ctMaior === 's' && !!p.ctPar); // menor de 18 nunca fica solteiro, então nem é perguntado sobre quem quer conhecer
  const maior = (r) => (i) => get(r, i)?.ctMaior === 's';
  function contatinho(r, list, ids) { // primeiro cada um diz se tem 18 anos e quem quer conhecer; a mesa não vê a resposta
    if (ids.every((i) => respondeu(get(r, i)))) return comeca(r, ids);
    r.r = { ids, faz: [], sab: {}, delta: {} }; r.phase = 'ct_idade'; due(r);
  }
  function fechaIdade(r) { const x = r.r; if (x.ids.some(maior(r))) return comeca(r, x.ids); x.sem = true; x.k = (x.k || 0) + 1; x.end = 0; }
  function comeca(r, ids, de) { // de: a pessoa solteira mudou quem quer conhecer, e as cartas saem de novo
    const podem = ids.filter(maior(r)); // só quem tem 18 ou mais fica na berlinda; os outros são cupidos
    if (!podem.length) { r.r = { ids, faz: [], sab: {}, delta: {}, sem: true, end: 0 }; r.phase = 'ct_idade'; return; }
    r.r = { ids }; // as cartas consultam quem está na mesa
    const vez = (i) => get(r, i).solta || 0, m = Math.min(...podem.map(vez)), sol = de || pick(podem.filter((i) => vez(i) === m)); if (!de) get(r, sol).solta = vez(sol) + 1;
    if (r.cfg.ctModo === 'dez') return dez(r, ids, sol);
    const cup = shuffle(ids.filter((i) => i !== sol)), faz = cup.slice(0, MAX), resto = cup.slice(MAX); // mesa grande: quem não monta um par sabota
    const usa = []; r.r = {
      ids, sol, faz, sab: {}, clima: shuffle(CLIMA).slice(0, 4), quer: null, par: get(r, sol).ctPar || 'mix', g: {}, mao: {}, escolha: {}, trocou: {}, ruins: {}, flag: {}, cand: {}, ordem: shuffle(faz), di: 0, passo: 0, reac: {}, aposta: {}, apostaB: {}, delta: {},
    };
    // cada par é sabotado por exatamente uma pessoa, que nunca é a dona dele
    const x = r.r; faz.forEach((f, k) => { x.sab[f] = resto[k] || faz[(k + 1) % faz.length]; });
    if (resto.length && resto.length < faz.length) { const sobra = faz.slice(resto.length); if (sobra.length > 1) sobra.forEach((f, k) => { x.sab[f] = sobra[(k + 1) % sobra.length]; }); else x.sab[sobra[0]] = faz[0]; }
    const alterna = shuffle(['m', 'f']); faz.forEach((f, k) => { x.g[f] = x.par === 'mix' ? alterna[k % 2] : x.par; }); // homem ou mulher já sai aqui, porque cada um tem o seu baralho
    x.anos = {}; x.ser = {}; for (const f of faz) { const o = sorteia(Object.values(x.ser), Object.values(x.anos)); x.anos[f] = o.anos; x.ser[f] = o.ser; } // já sai no começo, porque muda as cartas
    for (const f of faz) { x.mao[f] = mistura(r, MAO, 4, BOAS, boasDe(x.ser[f], x.anos[f]), usa, BOASG[x.g[f]]); usa.push(...x.mao[f]); }
    r.phase = 'ct_monta'; due(r);
  }
  // idade: metade de 20 a 32, um terço de 33 a 55 e o resto de 56 a 100, que libera cartas especiais
  const RARO = Number(process.env.CT_RARO) || 0.15;
  function idade() { const s = rnd(1000) / 1000; return s < RARO ? 56 + rnd(45) : s < RARO + 0.33 ? 33 + rnd(23) : 20 + rnd(13); }
  const raro = (n) => n > 55;
  // seres raríssimos (vampiro, múmia...), sempre adultos, com cartas próprias; numa rodada, cada ser sai no máximo uma vez
  const SER = Number(process.env.CT_SER) || 0.09;
  function sorteia(usados = [], anos = []) { // ninguém com a mesma idade na mesma rodada
    const l = Object.keys(SERES).filter((k) => !usados.includes(k)); if (!l.length || rnd(1000) / 1000 >= SER) { let n = idade(); for (let k = 0; k < 20 && anos.includes(n); k++) n = idade(); return { ser: null, anos: n }; }
    const ser = pick(l), [a, b] = SERES[ser].anos; return { ser, anos: a + rnd(b - a + 1) };
  }
  const T0 = (l) => l.map((t) => ({ t }));
  const boasDe = (ser, anos) => ser ? T0(SERES[ser].boas) : raro(anos) ? BOAS55 : [], ruinsDe = (ser, anos) => ser ? T0(SERES[ser].ruins) : raro(anos) ? BANDEIRAS55 : [];
  const mistura = (r, n, k, comuns, raras, not, doG = []) => { // k cartas raras, se ainda houver tantas sem uso; do resto, a maior parte é do baralho de homem ou de mulher
    k = Math.min(k, raras.filter((c) => !not.includes(fala(r, c.t))).length);
    const g = Math.min(Math.ceil((n - k) * 0.6), doG.filter((c) => !c.adult && !not.includes(fala(r, c.t))).length);
    return shuffle([...(k ? cartas(r, raras, k, not) : []), ...(g ? cartas(r, doG, g, not) : []), ...cartas(r, comuns, n - k - g, not)]);
  };
  const nomeSer = (ser, g) => (g === 'f' && SERES[ser].nomeF) || SERES[ser].nome;
  const aviso = (ser, anos, g) => ser ? { anos, ser: nomeSer(ser, g) } : raro(anos) ? { anos } : null;
  function pessoa(r, g, anos, ser, usados = []) { // nome só repete quando a lista acabar
    const nome = pick(unheard(r, (ser ? SERES[ser][g] : NOMES[g]).filter((n) => !usados.includes(n)), (n) => n)); played(r, nome);
    return { nome, g, idade: anos, ser, raro: ser ? nomeSer(ser, g) : raro(anos) ? 'Raro' : '', km: 1 + rnd(40), bio: fala(r, pick(BIOS)), s: rnd(1e6) };
  }
  function pressa(r) { const x = r.r; if (x.end - Date.now() > 15000) { x.end = Date.now() + 15000; x.k++; arm(r); } } // quem decide já decidiu: quem falta apostar tem 15 segundos
  function fechaMonta(r) {
    const x = r.r, us = []; x.quer ||= pick(x.clima);
    for (const f of x.faz) {
      x.escolha[f] ||= shuffle(x.mao[f]).slice(0, QUER);
      const g = x.g?.[f] || pick(['m', 'f']), c = pessoa(r, g, x.anos[f], x.ser[f], us); us.push(c.nome); x.cand[f] = c;
      x.ruins[f] = mistura(r, MAO_R, 3, BANDEIRAS, ruinsDe(x.ser[f], x.anos[f]), Object.values(x.ruins).flat(), BANDEIRASG[g]);
    }
    r.phase = 'ct_sabota'; due(r);
  }
  const deve = (r, i) => { const d = get(r, i)?.ctDeve; return d && d.g === r.game ? d.n : 0; }; // quem doa sem ter ponto fica devendo, só nesta partida
  const saldo = (r, i) => (get(r, i)?.score || 0) - deve(r, i) - (r.r.pago?.[i] || 0);
  function fechaSabota(r) { const x = r.r; for (const f of x.faz) x.flag[f] ||= shuffle(x.ruins[f]).slice(0, SUJA); x.di = 0; x.passo = 0; r.phase = 'ct_desfile'; due(r); }
  function anda(r) { // vender o par, depois explicar a bandeira vermelha
    const x = r.r;
    if (!x.passo) x.passo = 1; else { x.passo = 0; x.di++; }
    if (x.di >= x.ordem.length) { r.phase = 'ct_escolhe'; } due(r);
  }
  function fim(r) {
    const x = r.r; x.match ||= pick(x.faz); x.bloq ||= pick(x.faz.filter((f) => f !== x.match)); x.end = 0;
    for (const i of x.ids) x.delta[i] = (i === x.match ? 3 : 0) + (x.sab[x.bloq] === i ? 2 : 0) + (x.aposta[i] === x.match ? 1 : 0) + (i !== x.sol && x.apostaB?.[i] === x.bloq ? 1 : 0) - (x.pago?.[i] || 0);
    x.deve = {};
    for (const i of x.ids) { // o placar não desce de zero: o que faltar vira dívida e sai do próximo ganho
      const p = get(r, i); if (!p) continue; const t = p.score - deve(r, i) + x.delta[i], n = Math.max(0, -t);
      x.delta[i] = t + n - p.score; p.ctDeve = n ? { g: r.game, n } : null; if (n) x.deve[i] = n;
    }
    x.depois = cartas(r, DEPOIS, 1)[0]; pay(r); r.phase = 'ct_match';
  }
  /* ---------- É um 10, mas… ---------- */
  function dez(r, ids, sol) {
    const { anos, ser } = sorteia(), par = get(r, sol).ctPar || 'mix', g = par === 'mix' ? pick(['m', 'f']) : par; r.r = { ids, sol }; r.r = { dez: true, ids, sol, anos, ser, par, g, oito: mistura(r, 10, 5, BOAS, boasDe(ser, anos), [], BOASG[g]), boas: null, says: {}, minhas: {}, lado: {}, opts: [], aposta: {}, pior: null, nota: null, delta: {} };
    r.phase = 'dz_monta'; due(r);
  }
  function dzMonta(r) {
    const x = r.r, usa = []; x.g ||= pick(['m', 'f']); x.boas ||= shuffle(x.oito).slice(0, QUER10);
    x.crush = pessoa(r, x.g, x.anos, x.ser);
    const lados = shuffle(ANGULOS); x.ids.forEach((i, k) => { x.lado[i] = lados[k % lados.length]; });
    for (const i of x.ids) if (i !== x.sol) { x.minhas[i] = mistura(r, 5, 1, BANDEIRAS, ruinsDe(x.ser, x.anos), usa, BANDEIRASG[x.g]); usa.push(...x.minhas[i]); } // para quem travar
    r.phase = 'dz_mas'; due(r);
  }
  function dzMas(r) {
    const x = r.r; for (const i of shuffle(x.ids)) if (i !== x.sol && !x.says[i] && Object.keys(x.says).length < 2) x.says[i] = [{ t: x.minhas[i][0], lado: null }]; // precisa de pelo menos dois para escolher
    x.opts = shuffle(Object.keys(x.says).flatMap((i) => [].concat(x.says[i]).map((o) => ({ ...(o.t ? o : { t: o, lado: null }), by: i })))); r.phase = 'dz_vota'; due(r);
  }
  function dzFim(r) {
    const x = r.r; x.pior ??= rnd(x.opts.length); x.nota ??= rnd(6); x.end = 0; const dono = x.opts[x.pior].by;
    for (const i of x.ids) x.delta[i] = (i === dono ? 3 : 0) + (i !== x.sol && x.aposta[i] === x.pior ? 1 : 0);
    if (x.ids.some((i) => i !== x.sol && x.aposta[i] === x.pior)) x.delta[x.sol] = 1; // alguém conhece bem quem montou
    pay(r); r.phase = 'dz_fim';
  }
  const cabe = (x) => x.ids.length <= 6 ? 2 : 1; // mesa grande: um defeito por pessoa, senão a votação não acaba
  const pronto = (x, i) => !!x.says[i] && (x.says[i].length >= cabe(x) || !!x.basta?.[i]);
  const dzDone = (x, ph, i) => ph === 'dz_monta' ? i !== x.sol || !!x.boas : ph === 'dz_mas' ? i === x.sol || pronto(x, i) : i === x.sol ? x.pior !== null && x.nota !== null : x.aposta[i] !== undefined;

  const close = { ct_idade: fechaIdade, dz_monta: dzMonta, dz_mas: dzMas, dz_vota: dzFim, ct_monta: fechaMonta, ct_sabota: fechaSabota, ct_desfile: anda, ct_escolhe: fim };
  function isDone(r, i) {
    const x = r.r; if (!x || !x.ids.includes(i)) return true;
    if (x.dez) return r.phase === 'dz_fim' ? false : dzDone(x, r.phase, i);
    if (r.phase === 'ct_idade') return !x.sem && respondeu(get(r, i));
    if (r.phase === 'ct_monta') return i === x.sol ? !!x.quer : !x.faz.includes(i) || !!x.escolha[i];
    if (r.phase === 'ct_sabota') return x.faz.every((f) => x.sab[f] !== i || x.flag[f]);
    if (r.phase === 'ct_desfile') return i !== x.ordem[x.di];
    if (r.phase === 'ct_escolhe') return i === x.sol ? !!x.match && !!x.bloq : !!x.aposta[i] && (!x.apostaB || !!x.apostaB[i]);
    return false;
  }
  function done(r) { if (['ct_idade', 'ct_monta', 'ct_sabota', 'ct_escolhe', 'dz_monta', 'dz_mas', 'dz_vota'].includes(r.phase) && r.r.ids.every((i) => isDone(r, i))) close[r.phase](r); }
  return {
    KINDS, RESULTS, TIMED, has: (k) => k === 'contatinho', start: { contatinho }, settle() {}, done: isDone, next: () => false, arm, auto: done, few: () => '',
    force: (r) => close[r.phase]?.(r),
    leave(r, pid) {
      const x = r.r; if (x.dez) { if (pid === x.sol || x.ids.length <= 3 || x.opts.some((o) => o.by === pid)) return false; x.ids = x.ids.filter((i) => i !== pid); delete x.says[pid]; delete x.aposta[pid]; return true; }
      if (r.phase === 'ct_idade') { if (x.ids.length <= 3) return false; x.ids = x.ids.filter((i) => i !== pid); return true; }
      if (pid === x.sol || x.faz.includes(pid) || x.ids.length <= 3) return false;
      x.ids = x.ids.filter((i) => i !== pid); for (const f of x.faz) if (x.sab[f] === pid) x.sab[f] = pick(x.faz.filter((o) => o !== f)); delete x.aposta[pid]; delete x.apostaB?.[pid]; return true;
    },
    note(r, tried) { const x = r.r; for (const i in x.aposta) tried(i, x.aposta[i] === (x.dez ? x.pior : x.match)); },
    PAYS: { contatinho: (x) => x.dez ? x.ids.filter((i) => i !== x.sol && !x.delta[i]) : [x.bloq] },
    acts: {
      dzMonta(r, p, m) {
        const x = r.r; if (!mine(r, p, 'dz_monta') || p.id !== x.sol || x.boas) return;
        const l = [...new Set(Array.isArray(m.l) ? m.l : [])].filter((c) => x.oito.includes(c)); if (l.length !== QUER10) return `Escolha ${QUER10} qualidades.`;
        x.boas = l; clock(r, p); done(r);
      },
      dzMas(r, p, m) {
        const x = r.r; if (!mine(r, p, 'dz_mas') || p.id === x.sol || pronto(x, p.id)) return;
        if (m.fim) { if (x.says[p.id]) { (x.basta ||= {})[p.id] = true; done(r); } return; }
        const t = m.v !== undefined ? x.minhas[p.id]?.[m.v] : clean(m.text, 90).replace(/^(é um 10,? )?mas[ ,.…]+/i, '').replace(/[\s.]+$/, ''); if (!t) return 'Escreva o defeito.';
        const l = x.says[p.id] ||= [], d = t[0].toUpperCase() + t.slice(1); // tudo com maiúscula, senão a letra entrega quem escreveu
        if (l.some((o) => o.t === d)) return 'Esse você já mandou.';
        l.push({ t: d, lado: m.v !== undefined || l.length ? null : x.lado[p.id] }); clock(r, p); done(r);
      },
      dzVota(r, p, m) { // a dona do crush diz o que destrói mais e a nota que sobrou; os outros tentam adivinhar
        const x = r.r; if (!mine(r, p, 'dz_vota')) return;
        if (p.id === x.sol) { if (x.pior === null && x.opts[m.v]) x.pior = m.v; else if (x.pior !== null && Number.isInteger(m.nota) && m.nota >= 0 && m.nota <= 9) { x.nota = m.nota; pressa(r); } else return; }
        else { if (!x.opts[m.v] || x.opts[m.v].by === p.id || x.aposta[p.id] !== undefined) return; x.aposta[p.id] = m.v; clock(r, p); }
        done(r);
      },
      ctIdade(r, p, m) {
        const x = r.r; if (!mine(r, p, 'ct_idade')) return;
        if (GOSTA.includes(m.par)) { if (p.ctMaior === 's') p.ctPar = m.par; } else if (['s', 'n'].includes(m.v)) p.ctMaior = m.v; else return; if (x.sem && respondeu(p) && p.ctMaior === 's') { x.sem = false; return comeca(r, x.ids); } done(r);
      },
      ctQuero(r, p, m) { const x = r.r; if (!mine(r, p, 'ct_monta') || p.id !== x.sol) return; if (x.clima.includes(m.quer)) x.quer = m.quer; done(r); },
      ctPar(r, p, m) { // mudou de ideia: se ninguém escolheu carta ainda, o jogo dá cartas novas; senão vale na próxima vez
        const x = r.r; if (!mine(r, p, 'ct_monta', 'dz_monta') || p.id !== x.sol || !GOSTA.includes(m.par) || m.par === p.ctPar) return;
        p.ctPar = m.par; if (x.dez ? x.boas : Object.keys(x.escolha).length) return 'Já tem cupido trabalhando. Vale na próxima vez.';
        const quer = x.quer, clima = x.clima; comeca(r, x.ids, p.id); if (!r.r.dez) Object.assign(r.r, { quer, clima });
      },
      ctMonta(r, p, m) {
        const x = r.r, l = [...new Set(Array.isArray(m.l) ? m.l : [])].filter((c) => x.mao?.[p.id]?.includes(c));
        if (!mine(r, p, 'ct_monta') || !x.faz.includes(p.id) || x.escolha[p.id] || l.length !== QUER) return; x.escolha[p.id] = l; clock(r, p); done(r);
      },
      ctTroca(r, p) { const x = r.r; if (!mine(r, p, 'ct_monta') || !x.mao[p.id] || x.escolha[p.id] || x.trocou[p.id]) return; x.trocou[p.id] = true; x.mao[p.id] = mistura(r, MAO, 4, BOAS, boasDe(x.ser[p.id], x.anos[p.id]), Object.values(x.mao).flat(), BOASG[x.g[p.id]]); },
      ctSabota(r, p, m) { const x = r.r, f = m.f; if (!mine(r, p, 'ct_sabota') || x.sab[f] !== p.id || x.flag[f]) return;
        const l = [...new Set(Array.isArray(m.l) ? m.l : [])].filter((c) => x.ruins[f].includes(c)); const custa = l.length - SUJA; if (custa < 0 || custa > EXTRA) return;
        if (custa !== (Number(m.paga) || 0)) return; // só cobra o que a pessoa viu e confirmou
        if (custa) { (x.pago ||= {})[p.id] = (x.pago[p.id] || 0) + custa; } x.flag[f] = l; clock(r, p); done(r); },
      ctAnda(r, p, m) { const x = r.r; if (mine(r, p, 'ct_desfile') && x.ordem[x.di] === p.id && m.at === x.di * 2 + x.passo) anda(r); },
      ctReac(r, p, m) { const x = r.r, c = x.ordem?.[x.di]; if (!mine(r, p, 'ct_desfile') || c === p.id || !['a', 'f'].includes(m.v)) return; (x.reac[c] ||= {})[p.id] = m.v; },
      ctEscolhe(r, p, m) {
        const x = r.r; if (!mine(r, p, 'ct_escolhe') || !x.faz.includes(m.f)) return;
        if (p.id !== x.sol) { // cada cupido aposta no match e no block, e pode apostar no próprio par
          const b = x.apostaB ||= {}; if (!x.aposta[p.id]) { x.aposta[p.id] = m.f; if (x.faz.length === 2) b[p.id] = x.faz.find((f) => f !== m.f); } else if (!b[p.id] && m.f !== x.aposta[p.id]) { b[p.id] = m.f; clock(r, p); }
          done(r); return;
        }
        if (!x.match) { x.match = m.f; if (x.faz.length === 2) x.bloq = x.faz.find((f) => f !== m.f); } else if (!x.bloq && m.f !== x.match) x.bloq = m.f;
        if (x.bloq) pressa(r);
        done(r);
      },
    },
    view(r, me) {
      if (r.phase === 'ct_idade') return { sol: null, faz: [], idade: me.ctMaior || null, gosta: me.ctPar || null, sem: !!r.r.sem, ...(r.r.sem ? {} : { ms: Math.max(0, r.r.end - Date.now()), tempo: T.ct_idade }) };
      if (r.r.dez) {
        const x = r.r, ph = r.phase, eu = me.id, v = { dez: true, sol: x.sol, boas: ph === 'dz_monta' ? null : x.boas, crush: x.crush || null };
        if (TIMED.includes(ph)) Object.assign(v, { ms: Math.max(0, x.end - Date.now()), tempo: T[ph] * (Number(process.env.TEMPO_X) || 1) });
        if (ph === 'dz_monta' && eu === x.sol) Object.assign(v, { oito: x.oito, par: me.ctPar || x.par, gen: x.g, raro: aviso(x.ser, x.anos, x.g) });
        if (ph === 'dz_mas') Object.assign(v, { said: x.says[eu] ? [].concat(x.says[eu]).map((o) => o.t || o) : null, mais: !!x.says[eu] && !pronto(x, eu), minhas: (x.minhas[eu] || []), lado: x.lado[eu] || null });
        if (ph === 'dz_vota') Object.assign(v, { opts: x.opts.map((o) => ({ t: o.t, lado: o.lado, own: o.by === eu })), my: x.aposta[eu] ?? null, pior: eu === x.sol ? x.pior : null, nota: eu === x.sol ? x.nota : null }); // sem dono até o fim
        if (ph === 'dz_fim') Object.assign(v, { opts: x.opts, pior: x.pior, nota: x.nota, apostas: x.aposta, delta: x.delta });
        return v;
      }
      const x = r.r, ph = r.phase, eu = me.id, v = { sol: x.sol, faz: x.faz, quer: x.quer, climaS: x.clima, par: eu === x.sol ? me.ctPar || x.par : null };
      if (TIMED.includes(ph)) Object.assign(v, { ms: Math.max(0, x.end - Date.now()), tempo: T[ph] * (Number(process.env.TEMPO_X) || 1) });
      if (ph === 'ct_monta') Object.assign(v, { mao: x.mao[eu] || null, escolhi: x.escolha[eu] || null, trocou: !!x.trocou[eu], gen: x.g?.[eu] || null, raro: aviso(x.ser[eu], x.anos[eu], x.g?.[eu]) });
      const ficha = (f, flag) => ({ f, ...x.cand[f], boas: x.escolha[f], flag: flag ? [].concat(x.flag[f]) : null, sab: flag ? x.sab[f] : null });
      if (ph === 'ct_sabota') { v.meus = x.faz.filter((f) => x.sab[f] === eu && !x.flag[f]).map((f) => ({ ...ficha(f), ruins: x.ruins[f] })); v.meu = x.faz.includes(eu) ? ficha(eu) : null; v.pode = EXTRA; v.pts = saldo(r, eu); }
      if (ph === 'ct_desfile') { const f = x.ordem[x.di]; Object.assign(v, { on: f, di: x.di, passo: x.passo, total: x.ordem.length, ficha: ficha(f, !!x.passo), reac: x.reac[f] || {} }); }
      if (ph === 'ct_escolhe' || ph === 'ct_match') v.fichas = x.ordem.map((f) => ficha(f, true));
      if (ph === 'ct_escolhe') Object.assign(v, { aposta: x.aposta[eu] || null, apostaB: x.apostaB?.[eu] || null, match: eu === x.sol ? x.match || null : null, bloq: eu === x.sol ? x.bloq || null : null });
      if (ph === 'ct_match') Object.assign(v, { match: x.match, bloq: x.bloq, apostas: x.aposta, apostasB: x.apostaB || {}, pago: x.pago || {}, deve: x.deve || {}, depois: x.depois, delta: x.delta });
      return v;
    },
  };
};
