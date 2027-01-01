'use strict';
/* Joguinhos da sala de espera. Ninguém perde o começo, não há vez nem eliminação, e nada soma no placar.
   O estado fica aqui, por código de sala, fora de "r": não vai para o disco, para a cópia nem para push().

   Um jogo é uma entrada em JOGOS (e outra de mesmo nome em public/espera.js):
     nasce(mesa)        cria o estado quando a primeira pessoa entra
     entra(x, id)       alguém sentou
     sai(x, id)         alguém saiu (já fora de mesa.gente()); o último a sair apaga o jogo e os relógios
     joga(x, id, m)     toque de quem está no jogo; m vem do celular, confira tudo
     visao(x, id)       o que esta pessoa pode ver
   joga() e mesa.depois() devolvem true para todos receberem a visão nova, um objeto para mandar
   só aquela novidade a todos, ou falso quando nada mudou. */
const crypto = require('crypto');

const salas = new Map(); // código da sala -> { r, manda, jogos, recordes, visto }
const rnd = (n) => crypto.randomInt(n);
const pick = (a) => a[rnd(a.length)];

// no lobby, todo mundo; com partida andando, quem chegou depois e quem o jogo deixou de folga (r.r.folga)
const pode = (r, id) => !r.rew && r.players.some((p) => p.id === id)
  && (r.phase === 'lobby' || (r.phase !== 'final' && !!r.r?.ids && (!r.r.ids.includes(id) || !!r.r.folga?.includes(id))));

/* ---------- Não Deixa Cair: a mesa contra o chão ---------- */
const FOLGA = 300; // o que a rede pode atrasar um toque dado na hora
const TEMPO = 2500, MINIMO = 900, PASSO = 100, RECOMECO = 2000;

// uma bexiga para até 3 pessoas, duas até 12, três acima: com muita gente, ninguém fica só olhando
const quantas = (x) => { const n = x.mesa.gente().length; return n > 12 ? 3 : n > 3 ? 2 : 1; };
// de 4 a 6 sobra pouca gente livre para as duas: cada uma cai mais devagar
const CALMA = 600, folgado = (x) => (x.mesa.gente().length <= 6 && quantas(x) === 2 ? CALMA : 0);
// quem não está com nenhuma e não acabou de tocar; em mesa pequena, quem der
function escolhe(x, fora) {
  const gente = x.mesa.gente(), ocupados = new Set(x.baloes.map((b) => b.com));
  const vagos = gente.filter((i) => !ocupados.has(i)), outros = vagos.filter((i) => i !== fora);
  return pick(outros.length ? outros : vagos.length ? vagos : gente);
}
function lanca(x, b, com) {
  x.mesa.cancela(b.queda);
  b.com = com; b.n = ++x.n;
  b.dur = Math.max(MINIMO, TEMPO - x.toques * PASSO) + folgado(x);
  b.queda = x.mesa.depois(b.dur + FOLGA, () => cai(x, b));
}
// põe no ar as que faltam, a primeira para "prefere" se estiver de mãos vazias
function enche(x, prefere) {
  while (x.baloes.length < quantas(x)) {
    const b = { com: null };
    const com = x.baloes.some((o) => o.com === prefere) || !prefere ? escolhe(x) : prefere;
    x.baloes.push(b);
    lanca(x, b, com);
  }
}
const recolhe = (x, b) => { x.mesa.cancela(b.queda); x.baloes.splice(x.baloes.indexOf(b), 1); };
function comeca(x) { x.caiu = null; x.toques = 0; x.antes = x.mesa.recorde; }
// caiu uma, acabou a rodada para todas
function cai(x, b) {
  x.caiu = { quem: b.com, toques: x.toques, bateu: x.toques > x.antes, n: ++x.n };
  for (const o of [...x.baloes]) recolhe(x, o);
  x.mesa.depois(RECOMECO, () => { comeca(x); enche(x); return true; });
  return true;
}
const bola = {
  nasce(mesa) { const x = { mesa, baloes: [], n: 0 }; comeca(x); return x; },
  entra(x, id) { if (!x.caiu) enche(x, id); },
  sai(x, id) {
    const b = x.baloes.find((o) => o.com === id);
    if (!b || !x.mesa.gente().length) return;
    if (x.baloes.length > quantas(x)) return recolhe(x, b);
    b.com = null;
    lanca(x, b, escolhe(x, id));
  },
  joga(x, id, m) {
    // "n" é o número do lançamento: toque atrasado não vale no seguinte
    const b = x.baloes.find((o) => o.com === id && o.n === m.n);
    if (!b) return;
    x.toques++;
    if (x.toques > x.mesa.recorde) x.mesa.recorde = x.toques;
    if (x.baloes.length > quantas(x)) recolhe(x, b); // a mesa esvaziou: esta vai embora
    else { b.com = null; lanca(x, b, escolhe(x, id)); }
    return true;
  },
  visao: (x) => ({ baloes: x.baloes.map(({ com, n, dur }) => ({ com, n, dur })), toques: x.toques, caiu: x.caiu, recorde: x.mesa.recorde }),
};

/* ---------- Pega a Cara: os bonecos da sala saem dos buracos ---------- */
const FUROS = 9, SURGE = 600, FICA = 1500, RODADA = 45000;
const PENETRAS = ['x1', 'x2', 'x3']; // completam o elenco em sala pequena; o desenho deles é do celular

function solta(x) {
  const sala = x.mesa.sala(), no = new Set(x.furos.map((f) => f?.id));
  const elenco = [...sala, ...PENETRAS.slice(0, Math.max(0, 4 - sala.length))].filter((i) => !no.has(i));
  const vagos = x.furos.map((f, i) => (f ? -1 : i)).filter((i) => i >= 0);
  if (!elenco.length || FUROS - vagos.length >= (sala.length > 2 ? 3 : 2)) return false;
  const i = pick(vagos), f = x.furos[i] = { id: pick(elenco), n: ++x.n };
  x.mesa.depois(FICA, () => {
    if (x.furos[i] !== f) return;
    f.sumiu = true; // some da tela, mas um toque que estava a caminho ainda vale
    x.mesa.depois(FOLGA, () => { if (x.furos[i] === f) x.furos[i] = null; });
    return true;
  });
  return true;
}
function gira(x) { x.mesa.depois(SURGE, () => { const saiu = solta(x); gira(x); return saiu; }); }
function fecha45(x) {
  x.fim = Date.now() + RODADA;
  x.mesa.depois(RODADA, () => {
    const na = new Set(x.mesa.sala()); // quem saiu da sala não aparece no resultado
    const top = Object.entries(x.placar).map(([id, pts]) => ({ id, pts })).filter((p) => p.pts > 0 && na.has(p.id)).sort((a, b) => b.pts - a.pts).slice(0, 3);
    x.ultima = { n: ++x.n, top };
    if (top[0]?.pts > x.mesa.recorde) x.mesa.recorde = top[0].pts;
    x.placar = {};
    fecha45(x);
    return true;
  });
}
const cara = {
  nasce(mesa) {
    const x = { mesa, furos: Array(FUROS).fill(null), n: 0, placar: {}, golpe: null, ultima: null, fim: 0 };
    solta(x); gira(x); fecha45(x);
    return x;
  },
  entra() {},
  sai() {}, // o placar de quem saiu fica até o fim da rodada: apagar a tela não zera os pontos
  joga(x, id, m) {
    if (!Number.isInteger(m.i) || m.i < 0 || m.i >= FUROS) return;
    const f = x.furos[m.i];
    if (!f || f.n !== m.n) return;
    const meu = f.id === id;
    if (meu && f.tocou) return;
    const pts = meu ? -1 : 1;
    x.placar[id] = (x.placar[id] || 0) + pts;
    // o próprio boneco continua lá: tocar nele não pode roubar o ponto dos outros
    if (meu) f.tocou = true; else x.furos[m.i] = null;
    x.golpe = { i: m.i, n: f.n, id: f.id, por: id, pts };
    return true;
  },
  visao: (x) => ({
    furos: x.furos.map((f) => (f && !f.sumiu ? { id: f.id, n: f.n } : null)),
    placar: x.mesa.gente().map((id) => ({ id, pts: x.placar[id] || 0 })),
    golpe: x.golpe, ultima: x.ultima && { ...x.ultima, top: x.ultima.top.filter((p) => x.mesa.sala().includes(p.id)) }, resta: Math.max(0, x.fim - Date.now()), recorde: x.mesa.recorde,
  }),
};

/* ---------- Dedo Rápido: vermelho, verde, quem toca primeiro ---------- */
const VERDE = [2000, 5000], JANELA = 3000 + FOLGA, MOSTRA = 3000, HUMANO = 80, LERDO = 3000;

function corre(x) {
  x.n++; x.fase = 'espera'; x.top = null; x.bateu = false; x.subiu = [];
  x.dentro = new Set(x.mesa.gente()); x.tempos = new Map(); // tempo de cada um; null é quem queimou
  // o verde só é avisado na hora: nada que o celular receba antes diz quando ele vem
  x.relogio = x.mesa.depois(VERDE[0] + rnd(VERDE[1] - VERDE[0] + 1), () => { x.fase = 'ja'; x.relogio = x.mesa.depois(JANELA, () => chega(x)); return true; });
}
function chega(x) {
  x.mesa.cancela(x.relogio);
  x.fase = 'fim';
  const na = new Set(x.mesa.sala());
  for (const [id, ms] of x.tempos) {
    if (!ms) continue;
    const antes = x.mesa.melhor(id);
    if (antes && ms < antes) x.subiu.push(id);
    if (!antes || ms < antes) x.mesa.melhor(id, ms);
  }
  x.top = [...x.tempos].filter(([id, ms]) => ms && na.has(id)).map(([id, ms]) => ({ id, ms })).sort((a, b) => a.ms - b.ms).slice(0, 3);
  const melhor = x.top[0]?.ms;
  x.bateu = !!melhor && (!x.mesa.recorde || melhor < x.mesa.recorde);
  if (x.bateu) x.mesa.recorde = melhor;
  x.mesa.depois(MOSTRA, () => { corre(x); return true; });
  return true;
}
// todos os da rodada já responderam: não precisa esperar o prazo
const todos = (x) => x.fase !== 'fim' && [...x.dentro].every((id) => x.tempos.has(id)) && chega(x);
const dedo = {
  nasce(mesa) { const x = { mesa, n: 0 }; corre(x); return x; },
  entra(x, id) { if (x.fase === 'espera') x.dentro.add(id); }, // no vermelho ainda dá tempo; depois, é na próxima
  sai(x, id) { if (x.dentro.delete(id) && x.mesa.gente().length) todos(x); },
  joga(x, id, m) {
    if (x.fase === 'fim' || m.n !== x.n || !x.dentro.has(id) || x.tempos.has(id)) return;
    if (m.cedo !== true && typeof m.ms !== 'number') return;
    const vale = m.cedo !== true && x.fase === 'ja' && m.ms >= HUMANO && m.ms <= LERDO;
    x.tempos.set(id, vale ? Math.round(m.ms) : null);
    todos(x);
    return true;
  },
  visao: (x, id) => ({
    n: x.n, fase: x.fase, dentro: x.dentro.has(id), meu: x.tempos.has(id) ? x.tempos.get(id) ?? 'queimou' : null,
    top: x.top && x.top.filter((p) => x.mesa.sala().includes(p.id)), bateu: x.bateu, subiu: x.subiu.filter((i) => x.mesa.sala().includes(i)), recorde: x.mesa.recorde,
  }),
};

/* ---------- Pares da Mesa: memória sem vez, cada um com o seu par de viradas ---------- */
const DESENHOS = 10, ERRADO = 1000, LARGADA = 8000, DE_NOVO = 4000;

function embaralha(x) {
  x.n++; x.fim = false; x.maos = new Map(); // de cada um: as cartas que está virando e o relógio que as devolve
  x.cartas = Array.from({ length: DESENHOS * 2 }, (_, i) => ({ d: i >> 1 }));
  for (let i = x.cartas.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [x.cartas[i], x.cartas[j]] = [x.cartas[j], x.cartas[i]];
  }
}
function devolve(x, id) {
  const mao = x.maos.get(id);
  if (!mao) return false;
  x.mesa.cancela(mao.relogio);
  for (const c of mao.cartas) c.vez = null;
  x.maos.delete(id);
  return true;
}
const pares = {
  nasce(mesa) { const x = { mesa, n: 0 }; embaralha(x); return x; },
  entra() {},
  sai(x, id) { devolve(x, id); },
  joga(x, id, m) {
    const c = m.n === x.n && Number.isInteger(m.i) ? x.cartas[m.i] : null;
    const mao = x.maos.get(id) || { cartas: [] };
    if (!c || c.dono || c.vez || mao.cartas.length > 1) return;
    x.mesa.cancela(mao.relogio);
    c.vez = id; mao.cartas.push(c); x.maos.set(id, mao);
    const [a, b] = mao.cartas;
    if (b && a.d === b.d) {
      devolve(x, id);
      a.dono = b.dono = id;
      if (x.cartas.every((o) => o.dono)) {
        x.fim = true;
        x.mesa.depois(DE_NOVO, () => { embaralha(x); return true; });
      }
    } else mao.relogio = x.mesa.depois(b ? ERRADO : LARGADA, () => devolve(x, id)); // quem largou uma virada devolve sozinho
    return true;
  },
  visao(x) {
    const sala = x.mesa.sala(), achou = (id) => x.cartas.filter((c) => c.dono === id).length / 2;
    return {
      n: x.n, fim: x.fim,
      // carta fechada viaja como "null": o celular não tem como saber o que há embaixo
      cartas: x.cartas.map((c) => (c.dono ? { d: c.d, dono: sala.includes(c.dono) ? c.dono : '' } : c.vez ? { d: c.d, vez: c.vez } : null)),
      placar: sala.map((id) => ({ id, pares: achou(id) })).filter((p) => p.pares || x.mesa.gente().includes(p.id)),
    };
  },
};

/* ---------- Rabisco da Mesa: uma folha só, todos desenham juntos ---------- */
const TRACOS = 400, NO_TRACO = 600, NA_FOLHA = 12000, TRECHOS = 8, NUMEROS = 240, CORES = 8;

const IDEIAS = ['Um bicho que não existe', 'O café da manhã de um dragão', 'Uma casa em cima de uma árvore', 'O sapato de um gigante',
  'Um carro movido a melancia', 'Um peixe de óculos', 'O pior penteado do mundo', 'Um monstro com medo de cócegas', 'A festa das formigas',
  'Um gato astronauta', 'O sanduíche mais alto do mundo', 'Uma nuvem de mau humor', 'Um robô aprendendo a dançar', 'As férias de um pinguim',
  'Uma bicicleta para um polvo', 'Uma cidade no fundo do mar', 'Um cacto querendo um abraço', 'O bolo que deu muito errado',
  'Uma galinha com superpoderes', 'Um elefante brincando de esconder', 'A máquina de fazer preguiça', 'Um vulcão de sorvete',
  'O jacaré no dentista', 'Alguém da mesa virando bicho'];

// a primeira tinta de cor que ninguém está usando; sem cor livre, a repetida muda de traço (número acima de CORES)
function tinta(x, id) {
  const usadas = [...x.tintas.values()], vagas = Array.from({ length: CORES * 3 }, (_, i) => i).filter((i) => !usadas.includes(i));
  const novas = vagas.filter((i) => !usadas.some((u) => u % CORES === i % CORES)), de = novas.length ? novas : vagas;
  const t = de.includes(x.lembra.get(id)) ? x.lembra.get(id) : de[0];
  x.tintas.set(id, t); x.lembra.set(id, t);
}
const tintas = (x) => Object.fromEntries(x.tintas);

// pares de 0 a 1; o que não é número cai fora, o que passa da folha fica na beirada
function pontos(p, cabem) {
  const q = [];
  for (let i = 0; i + 1 < p.length && q.length < cabem; i += 2) {
    const par = [p[i], p[i + 1]];
    if (par.every(Number.isFinite)) q.push(...par.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 1000) / 1000));
  }
  return q;
}
const rabisco = {
  nasce: () => ({ f: 0, tracos: [], total: 0, tintas: new Map(), lembra: new Map(), ideia: rnd(IDEIAS.length) }),
  entra: tinta,
  sai(x, id) { x.tintas.delete(id); },
  gente: (x) => ({ tintas: tintas(x) }), // a folha é pesada: quem já está só precisa saber quem chegou ou saiu
  joga(x, id, m) {
    if (m.f !== x.f) return; // "f" é o número da folha: o que era da velha não vai para a nova
    if (m.limpa === true) { x.f++; x.tracos = []; x.total = 0; return true; }
    if (!Array.isArray(m.l)) return;
    const c = x.tintas.get(id), mais = [];
    let sobram = NUMEROS;
    for (const trecho of m.l.slice(0, TRECHOS)) {
      const [s, p] = Array.isArray(trecho) ? trecho : [];
      if (!Number.isSafeInteger(s) || s < 0 || !Array.isArray(p)) continue;
      let t = x.tracos.findLast((o) => o.s === s && o.de === id);
      const q = pontos(p, Math.min(sobram, NO_TRACO * 2 - (t?.p.length || 0)));
      if (!q.length) continue;
      if (!t) x.tracos.push(t = { de: id, s, c, p: [] });
      t.p.push(...q);
      x.total += q.length / 2; sobram -= q.length;
      mais.push({ de: id, s, c: t.c, p: q });
    }
    if (!mais.length) return;
    let sai = 0;
    while (x.tracos.length > TRACOS || x.total > NA_FOLHA) { x.total -= x.tracos.shift().p.length / 2; sai++; }
    return { f: x.f, mais, sai }; // só a novidade: a folha inteira vai uma vez, para quem entra
  },
  visao: (x) => ({ f: x.f, tracos: x.tracos, tintas: tintas(x), ideia: IDEIAS[(x.ideia + x.f) % IDEIAS.length] }),
};

const JOGOS = { bola, cara, dedo, pares, rabisco };

/* ---------- quem está em cada um ---------- */
function sala(r, manda) {
  let s = salas.get(r.code);
  if (!s) salas.set(r.code, s = { jogos: new Map(), recordes: {}, melhores: new Map(), visto: new Map() });
  s.r = r; s.manda = manda;
  return s;
}
function conta(s, k, novidade) {
  const j = s.jogos.get(k);
  if (!j || !novidade) return;
  for (const id of j.ids) s.manda(id, { t: 'esp', k, ...(novidade === true ? JOGOS[k].visao(j.x, id) : novidade) });
}
function abre(s, k) {
  const j = { ids: new Set(), relogios: new Set() };
  const mesa = {
    depois(ms, fn) {
      const t = setTimeout(() => {
        j.relogios.delete(t);
        if (s.jogos.get(k) !== j) return;
        try { conta(s, k, fn()); } catch (e) { console.error(e); } // um joguinho com defeito não derruba o servidor
      }, ms).unref();
      j.relogios.add(t);
      return t;
    },
    cancela(t) { clearTimeout(t); j.relogios.delete(t); },
    gente: () => [...j.ids],
    sala: () => s.r.players.map((p) => p.id),
    get recorde() { return s.recordes[k] || 0; },
    set recorde(v) { s.recordes[k] = v; },
    // o melhor de cada pessoa neste joguinho, guardado como o recorde
    melhor(id, v) { if (v !== undefined) s.melhores.set(`${k} ${id}`, v); return s.melhores.get(`${k} ${id}`); },
  };
  s.jogos.set(k, j);
  j.x = JOGOS[k].nasce(mesa);
  return j;
}
const para = (j) => { for (const t of j.relogios) clearTimeout(t); j.relogios.clear(); };
function tira(s, k, id) {
  const j = s.jogos.get(k);
  if (!j?.ids.delete(id)) return;
  JOGOS[k].sai(j.x, id);
  if (!j.ids.size) { para(j); s.jogos.delete(k); } else conta(s, k, JOGOS[k].gente?.(j.x) || true);
}
// os rostos de quem está em cada joguinho: só para quem pode jogar, e só quando muda
function avisa(s) {
  const gente = Object.fromEntries([...s.jogos].map(([k, j]) => [k, [...j.ids]])), agora = JSON.stringify(gente);
  for (const p of s.r.players) {
    if (!pode(s.r, p.id)) { s.visto.delete(p.id); continue; }
    if ((s.visto.get(p.id) ?? '{}') === agora) continue;
    s.visto.set(p.id, agora);
    s.manda(p.id, { t: 'esp', gente });
  }
}

// chamada a cada mudança da sala: fecha o joguinho de quem entrou na partida, saiu da sala ou está fora da espera
function confere(r) {
  const s = salas.get(r.code);
  if (!s) return;
  s.r = r;
  for (const [k, j] of s.jogos) for (const id of [...j.ids]) if (!pode(r, id)) tira(s, k, id);
  avisa(s);
}
function fecha(r, ids) {
  const s = salas.get(r.code);
  if (!s) return;
  for (const [k, j] of s.jogos) for (const id of ids || [...j.ids]) tira(s, k, id);
  avisa(s);
}
const sai = (r, id) => fecha(r, [id]);
// o celular voltou (ou é outro aparelho): a folha dele está fechada, e ele precisa saber de novo quem joga
function volta(r, id) {
  sai(r, id);
  salas.get(r.code)?.visto.delete(id); // depois do sai, que avisa antes do hello, e o celular zera a lista no hello
}
function apaga(code) {
  for (const j of salas.get(code)?.jogos.values() || []) para(j);
  salas.delete(code);
}

function trata(r, p, m, manda) {
  const { k } = m;
  if (typeof k !== 'string' || !Object.hasOwn(JOGOS, k)) return;
  if (m.do === 'entra') {
    if (!pode(r, p.id)) return;
    const s = sala(r, manda);
    for (const outro of [...s.jogos.keys()]) if (outro !== k) tira(s, outro, p.id); // um joguinho por vez
    const j = s.jogos.get(k) || abre(s, k), novo = !j.ids.has(p.id);
    j.ids.add(p.id);
    if (novo) JOGOS[k].entra(j.x, p.id);
    if (novo && !JOGOS[k].gente) conta(s, k, true);
    else {
      s.manda(p.id, { t: 'esp', k, ...JOGOS[k].visao(j.x, p.id) });
      if (novo) for (const i of j.ids) if (i !== p.id) s.manda(i, { t: 'esp', k, ...JOGOS[k].gente(j.x) });
    }
    return avisa(s);
  }
  const s = salas.get(r.code);
  if (!s?.jogos.get(k)?.ids.has(p.id)) return;
  s.r = r;
  if (m.do === 'sai') { tira(s, k, p.id); avisa(s); } else if (m.do === 'joga' && pode(r, p.id)) conta(s, k, JOGOS[k].joga(s.jogos.get(k).x, p.id, m));
}

// no máximo 12 mensagens por segundo por conexão; sair sempre passa, para ninguém ficar preso no joguinho
const POR_SEGUNDO = 12, RAJADA = 36;
function freio(ws, m) {
  if (m.do === 'sai') return true;
  const agora = Date.now();
  // lotes de desenho presos na rede chegam juntos, e o que fosse barrado viraria buraco no traço:
  // guarda até 3 s de folga, com a média ainda em 12 por segundo
  if (m.do === 'joga' && m.k === 'rabisco') {
    const b = ws.tinta ||= { n: RAJADA, t: agora };
    b.n = Math.min(RAJADA, b.n + ((agora - b.t) * POR_SEGUNDO) / 1000); b.t = agora;
    if (b.n < 1) return false;
    b.n--;
    return true;
  }
  ws.esp = (ws.esp || []).filter((t) => agora - t < 1000);
  if (ws.esp.length >= POR_SEGUNDO) return false;
  ws.esp.push(agora);
  return true;
}

const relogios = () => [...salas.values()].reduce((n, s) => n + [...s.jogos.values()].reduce((q, j) => q + j.relogios.size, 0), 0);

module.exports = { trata, freio, confere, sai, volta, fecha, apaga, relogios, JOGOS };
