/* Dublagem: uma cena muda com três momentos, e a mesa faz o som deles com a boca. As cenas desenhadas ficam em public/jogos/dublagem.js.
   O som de cada um vive só aqui, em GUARDA, fora do estado da sala: por isso nunca vai para o arquivo de salas, a cópia dos celulares ou a retrospectiva. */
const { randomBytes } = require('crypto');
const GRAVA = 120, GRAVA_DUPLA = 100, HERDA = 40, ESPERA = 30, VOLTA = 3, VOTA = 40; // segundos. HERDA: o que resta, no mínimo, a quem recebe um momento de última hora
const ENTRADA = 2.4, MOMENTOS = [1, 4.4, 7.8], CENA = 11.2, FOLGA = 7; // o cartão com os nomes, a cena e o tempo de rir. Entre um momento e outro cabem os 3 s de um som
const VERSOES = 8, PRONTOS = 12;

// cada som é um WAV de um tipo só: mu-law, um canal, 16 kHz, até 3 s. Dá 48 KB, e a sala cheia (8 versões de 3) ocupa 1,1 MB
const TAXA = 16000, CAB = 44, MAIOR = CAB + TAXA * 3, TETO = 48 * 1024 * 1024; // TETO: todas as salas juntas
const RITMO = 20000, NO_RITMO = 8, NA_RODADA = 45, VIAGENS = 4; // quantas gravações cada um manda, e quantas vezes o mesmo som vai para o mesmo celular
const GUARDA = new Map(); // sala -> { x: a rodada, sons: id -> { b, de }, vez: pessoa -> horários, foi: pessoa + id -> viagens }
const COM_SOM = ['dub_grava', 'dub_passa', 'dub_vota'];

const peso = () => { let n = 0; for (const g of GUARDA.values()) for (const s of g.sons.values()) n += s.b.length; return n; };
// joga fora os sons da rodada que acabou e da sala que fechou. O servidor chama a cada mudança
function faxina(viva) { for (const [r, g] of GUARDA) if (!viva(r) || r.r !== g.x || !COM_SOM.includes(r.phase)) GUARDA.delete(r); }

// confere os bytes, não o nome: só passa o cabeçalho exato, do tamanho certo
function abreSom(tipo, d) {
  if (typeof d !== 'string' || tipo !== 'audio/wav') return null;
  if (d.length > Math.ceil(MAIOR / 3) * 4) return 'comprido';
  const b = Buffer.from(d, 'base64'), n = b.length - CAB;
  if (n < TAXA / 20 || b.toString('base64') !== d) return null;
  const ok = b.toString('latin1', 0, 4) === 'RIFF' && b.readUInt32LE(4) === 36 + n && b.toString('latin1', 8, 16) === 'WAVEfmt ' && b.readUInt32LE(16) === 16 && b.readUInt16LE(20) === 7 && b.readUInt16LE(22) === 1
    && b.readUInt32LE(24) === TAXA && b.readUInt32LE(28) === TAXA && b.readUInt16LE(32) === 1 && b.readUInt16LE(34) === 8 && b.toString('latin1', 36, 40) === 'data' && b.readUInt32LE(40) === n;
  return ok ? b : null;
}

// [cena, o som pronto que combina com cada momento]: é o que toca quando ninguém gravou
const CENAS = [
  ['O bolo da festa', [0, 1, 2]], ['Visita de outro planeta', [9, 3, 11]], ['Rádio explosivo', [5, 2, 9]], ['Fantasma gripado', [9, 4, 6]],
  ['Serenata da cebola', [1, 11, 9]], ['Foguete de garagem', [8, 11, 2]], ['Passeio do peixe', [7, 4, 2]], ['Jantar do jacaré', [8, 10, 4]],
  ['Soneca do robô', [8, 7, 6]], ['O beijo do sapo', [1, 10, 3]], ['Ventania no escritório', [8, 9, 2]], ['Surpresa no ovo', [6, 1, 5]],
];

const jogo = (f) => {
  const passo = (r) => { r.r.n = r.dubN = (r.dubN || 0) + 1; }; // nunca se repete na sala: um toque atrasado não vale para a tela seguinte
  const meus = (v, i) => [0, 1, 2].filter((k) => v.q[k] === i);
  const minha = (x, i) => x.versoes.find((v) => v.q.includes(i));
  const falta = (x, i) => { const v = minha(x, i); return !!v && meus(v, i).some((k) => !v.s[k]); };
  const cofre = (r) => { let g = GUARDA.get(r); if (g?.x !== r.r) GUARDA.set(r, g = { x: r.r, sons: new Map(), vez: {}, foi: {} }); return g; };
  const larga = (r, s) => { if (s?.id) GUARDA.get(r)?.sons.delete(s.id); };
  const nova = (x, q) => { x.versoes.push({ id: 'v' + x.seq++, q, s: [null, null, null] }); };

  function fim(r) {
    const x = r.r, n = (v) => Object.values(x.votos).filter((i) => i === v.id).length, topo = Math.max(0, ...x.versoes.map(n));
    x.venceu = x.versoes.filter((v) => x.versoes.length === 1 || (topo && n(v) === topo)).map((v) => v.id);
    for (const v of x.versoes) for (const i of new Set(v.q)) x.delta[i] += n(v) + (x.venceu.includes(v.id) ? 2 : 0);
    x.nada = !x.versoes.length;
    f.pay(r); r.phase = 'dub_fim'; passo(r); GUARDA.delete(r);
  }
  function toca(r) { const x = r.r; x.ini = Date.now() + ENTRADA * 1000; passo(r); f.due(r, ENTRADA + CENA + FOLGA); }
  // a cena x.v vai ao ar; acabaram todas, a mesa vota
  function segue(r) {
    const x = r.r;
    if (x.v < x.versoes.length) return toca(r);
    if (x.versoes.length < 2) return fim(r);
    r.phase = 'dub_vota'; passo(r); f.due(r, VOTA);
  }

  return {
    kind: 'dublagem', nome: 'Dublagem', min: 3, tut: 4,
    timed: COM_SOM, results: ['dub_fim'], auto: ['dub_grava', 'dub_vota'],
    cfgPadrao: { dubRodadas: 2 }, cfg: (atual, c) => ({ dubRodadas: f.clamp(c.dubRodadas, 1, 3, atual.dubRodadas) }),
    rodadas: (r) => r.cfg.dubRodadas,
    faxina, audios,
    start(r, list, ids) {
      const nomes = CENAS.map((c) => c[0]), nome = f.pick(f.unheard(r, nomes)), n = ids.length, l = f.shuffle(ids);
      const x = r.r = { ids, delta: Object.fromEntries(ids.map((i) => [i, 0])), cena: nomes.indexOf(nome), versoes: [], seq: 0, ok: {}, votos: {}, tarde: {}, v: 0, ini: null, venceu: [] };
      f.played(r, nome);
      const de = n > VERSOES ? Math.min(VERSOES, Math.ceil(n / 2)) : n; // mais de 8 pessoas: duplas, e trios quando passa de 16
      for (let k = 0; k < de; k++) { const [a, b = a, c = a] = l.filter((_, i) => i % de === k); nova(x, [a, b, c]); }
      r.phase = 'dub_grava'; passo(r); f.due(r, x.versoes.some((v) => new Set(v.q).size === 1) ? GRAVA : GRAVA_DUPLA);
    },
    close: {
      dub_grava(r) {
        const x = r.r;
        x.versoes = f.shuffle(x.versoes.filter((v) => v.s.some(Boolean))); // quem não fez nada não vai ao palco
        for (const v of x.versoes) v.s = v.s.map((s, k) => s || { p: CENAS[x.cena][1][k] });
        if (!x.versoes.length) return fim(r);
        r.phase = 'dub_passa'; passo(r); f.due(r, ESPERA); // espera o play de quem comanda: sem um toque, o navegador não solta o som
      },
      // sem quem comanda não há som: a versão volta para o começo e espera a pessoa voltar, ou o comando passar. Aí pede o play de novo
      dub_passa(r, mao) {
        const x = r.r;
        if (!mao) {
          const dono = f.get(r, f.boss(r));
          if (!dono || !f.online(dono)) { if (x.ini !== null) { x.ini = null; passo(r); } x.caiu = true; return f.due(r, VOLTA); }
          if (x.caiu) { x.caiu = false; return f.due(r, ESPERA); }
        }
        x.caiu = false; if (x.ini !== null) x.v++;
        segue(r);
      },
      dub_vota: fim,
    },
    done: (r, i) => r.phase === 'dub_grava' ? !!r.r.ok[i] || !minha(r.r, i) : r.phase === 'dub_vota' && i in r.r.votos,
    leave(r, pid) {
      const x = r.r, v = minha(x, pid), g = GUARDA.get(r);
      if (g) for (const [id, s] of g.sons) if (s.de === pid) g.sons.delete(id);
      if (!f.tira(r, pid)) return false;
      if (!v) return true;
      const fica = [...new Set(v.q)].filter((i) => i !== pid), grava = r.phase === 'dub_grava';
      if (fica.length) {
        for (const k of meus(v, pid)) {
          const i = v.q[k] = [...fica].sort((a, b) => meus(v, a).length - meus(v, b).length)[0];
          if (grava) { v.s[k] = null; delete x.ok[i]; } else v.s[k] = { p: CENAS[x.cena][1][k] }; // o som vai embora com a pessoa; a cena não fica muda
        }
        if (grava && x.end - Date.now() < HERDA * 1000) f.due(r, HERDA);
        return true;
      }
      const at = x.versoes.indexOf(v); x.versoes.splice(at, 1);
      for (const i in x.votos) if (x.votos[i] === v.id) delete x.votos[i];
      if (r.phase === 'dub_passa') { if (at < x.v) x.v--; else if (at === x.v && (x.ini !== null || !x.versoes.length)) segue(r); }
      if (r.phase === 'dub_vota' && x.versoes.length < 2) fim(r); // não há mais o que escolher
      return true;
    },
    // chegou no meio: com lugar, ganha uma versão só sua; com a mesa cheia ou a gravação encerrada, vota
    entra(r, pid) {
      const x = r.r; x.delta[pid] = 0;
      if (r.phase === 'dub_grava' && x.versoes.length < VERSOES) { nova(x, [pid, pid, pid]); if (x.end - Date.now() < HERDA * 1000) f.due(r, HERDA); } else x.tarde[pid] = true;
    },
    pays(x) {
      const ids = x.versoes.length < 2 ? [] : x.ids.filter((i) => minha(x, i)), // só quem subiu ao palco
        m = Math.min(...ids.map((i) => x.delta[i])), l = ids.filter((i) => x.delta[i] === m);
      return l.length < ids.length ? l : [];
    },
    acts: {
      dub_som(r, p, { k, tipo, d, pronto, n }) {
        const x = r.r, v = minha(x, p.id);
        if (r.phase !== 'dub_grava' || n !== x.n || x.ok[p.id] || !v || ![0, 1, 2].includes(k) || v.q[k] !== p.id) return;
        if (d === undefined && Number.isInteger(pronto) && pronto >= 0 && pronto < PRONTOS) { larga(r, v.s[k]); v.s[k] = { p: pronto }; return; }
        const g = cofre(r), agora = Date.now(), vez = g.vez[p.id] ||= [];
        if (vez.length >= NA_RODADA || vez.filter((t) => agora - t < RITMO).length >= NO_RITMO) return 'Calma! Espere uns segundos para gravar de novo.';
        const b = abreSom(tipo, d);
        if (b === 'comprido') return 'Esse som ficou comprido demais. Grave de novo.';
        if (!b) return 'Esse som não deu certo. Grave de novo ou use um som pronto.';
        if (peso() - (g.sons.get(v.s[k]?.id)?.b.length || 0) + b.length > TETO) return 'O servidor está cheio de sons agora. Use um som pronto.';
        vez.push(agora); larga(r, v.s[k]); const id = randomBytes(6).toString('hex');
        g.sons.set(id, { b, de: p.id }); v.s[k] = { id };
      },
      dub_pronto(r, p, { n }) {
        const x = r.r; if (r.phase !== 'dub_grava' || n !== x.n || x.ok[p.id]) return;
        if (falta(x, p.id)) return 'Falta som em algum momento.';
        x.ok[p.id] = true; f.clock(r, p);
      },
      dub_muda(r, p, { n }) { if (r.phase === 'dub_grava' && n === r.r.n) delete r.r.ok[p.id]; },
      dub_vota(r, p, { id, n }) {
        const x = r.r, v = x.versoes.find((o) => o.id === id);
        if (r.phase !== 'dub_vota' || n !== x.n || !v) return;
        if (v.q.includes(p.id)) return 'Essa é a sua. Vote em outra.';
        if (!(p.id in x.votos)) f.clock(r, p);
        x.votos[p.id] = id;
      },
    },
    view(r, me) {
      const x = r.r, v = { cena: x.cena, n: x.n }, acha = minha(x, me.id);
      if (r.phase === 'dub_grava') return { ...v, momentos: acha ? meus(acha, me.id) : [], quem: acha?.q || null, sons: [0, 1, 2].map((k) => acha?.q[k] === me.id ? acha.s[k] : null) };
      // a versão da vez e a seguinte, para o som já estar no celular quando ela começar. ms vai vazio: o tique dos últimos segundos tocaria por cima da cena
      if (r.phase === 'dub_passa') return { ...v, ms: undefined, tempo: undefined, qual: x.v, quantas: x.versoes.length, ja: x.ini === null ? null : Date.now() - x.ini, versoes: x.versoes.slice(x.v, x.v + 2) };
      if (r.phase === 'dub_vota') return { ...v, versoes: x.versoes, meu: x.votos[me.id] || null };
      return { ...v, versoes: x.versoes.map(({ id, q }) => ({ id, q })), venceu: x.venceu, nada: !!x.nada };
    },
    bot(r, b, acts) {
      const x = r.r, n = x.n;
      if (r.phase === 'dub_grava' && !x.ok[b.id]) { const v = minha(x, b.id); if (!v) return; for (const k of meus(v, b.id)) if (!v.s[k]) acts.dub_som(r, b, { k, pronto: f.rnd(PRONTOS), n }); return acts.dub_pronto(r, b, { n }); }
      if (r.phase === 'dub_vota' && !(b.id in x.votos)) { const l = x.versoes.filter((v) => !v.q.includes(b.id)); if (l.length) acts.dub_vota(r, b, { id: f.pick(l).id, n }); }
    },
  };

  // { id: som } do que esta pessoa já pode ouvir: gravando, só o que é dela; depois, o que está na tela
  function audios(r, me, ids) {
    const g = GUARDA.get(r), x = r.r, sai = {};
    if (!g || g.x !== x || !Array.isArray(ids)) return sai;
    const pode = new Set((r.phase === 'dub_passa' ? x.versoes.slice(0, x.v + 2) : r.phase === 'dub_vota' ? x.versoes : []).flatMap((v) => v.s.map((s) => s.id)));
    let soma = 0;
    for (const id of ids.slice(0, VERSOES * 3)) {
      const s = typeof id === 'string' && g.sons.get(id), c = me.id + ':' + id;
      if (!s || !(pode.has(id) || s.de === me.id) || (g.foi[c] || 0) >= VIAGENS || (soma += s.b.length) > 400000) continue;
      g.foi[c] = (g.foi[c] || 0) + 1; sai[id] = s.b.toString('base64');
    }
    return sai;
  }
};

module.exports = Object.assign(jogo, { CENAS, MOMENTOS, CENA, ENTRADA, TETO, peso, faxina });
