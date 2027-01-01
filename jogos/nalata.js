/* Na Lata: celulares no centro da mesa. Dois símbolos iguais, e cada um grita algo da categoria do outro. Quem está fora do duelo diz quem falou primeiro. */
const { GRUPOS } = require('../acervo/stop');
const ARRUMA = 8, VIRA = 4, DUELO = 12, SAIU = 2.6; // segundos
const NOTA = 3; // o tempo que a mesa tem para notar sozinha. Menor que VIRA: a demora não conta para ninguém que há duelo
const ALVO = 5, CHEIA = 10, LIMITE = 8 * 60;
const SIMBOLOS = 15, SOBRA = 3; // símbolos desenhados na tela, e quantos a mais do que pessoas
const CHANCE = 0.45; // de duelo a cada virada
const TETOS = [2, 3, 4, 5]; // quantas viradas seguidas podem passar sem duelo: sorteado a cada vez, para ninguém contar e saber que o próximo é certo
const alvoDe = (n) => n >= CHEIA ? ALVO - 1 : ALVO; // em mesa cheia os pontos se espalham, e o relógio decidia mais da metade das partidas
const NINGUEM = 'ninguem';

// categorias do Stop que pedem invenção, uma frase inteira, ou que demoram e dão discussão: aqui a resposta tem que sair num grito
const FORA = new Set(['Minha sogra é', 'Palavra de 4 letras', 'Comida que divide opinião', 'Coisa de condomínio', 'Rua ou bairro daqui', 'Personagem de novela', 'Personagem histórico', 'Palavra de sertanejo',
  'Desculpa para faltar', 'Coisa que a vó fala', 'Banda inventada', 'Motivo de demissão', 'Novela inventada', 'Golpe de internet', 'Coisa que vira meme', 'Palavra que ninguém usa', 'Superpoder inútil', 'Nome de grupo de zap', 'Jeito de acordar alguém', 'Promessa de Ano-Novo', 'Coisa que todo mundo finge', 'Lugar ruim para dormir', 'Coisa de ônibus lotado',
  'Nome de motel inventado', 'Cantada ruim', 'Desculpa para não transar', 'Frase de bêbado', 'Coisa de primeiro encontro', 'Coisa de solteiro',
  'Livro', 'Novela', 'Programa de TV', 'Raça de cachorro', 'Língua ou povo', 'Personagem de conto de fadas', 'Famoso da internet', 'Coisa de tiozão', 'Música', 'Coisa de rico', 'Presente ruim', 'Coisa que some em casa', 'Lugar da cidade', 'Apelido de namorado', 'Nome de ex']);
const CATS = GRUPOS.filter((g) => g.k !== 'mesa').flatMap((g) => g.l).filter((o) => !FORA.has(o.t));

const jogo = (f) => {
  const ligados = (r, ids) => { const l = ids.filter((i) => { const p = f.get(r, i); return p && f.online(p); }); return l.length ? l : ids; };
  const juizes = (x) => x.ids.filter((i) => !x.duelo.includes(i));
  const pede = (r) => Math.min(2, ligados(r, juizes(r.r)).length);

  function livre(r) { // um símbolo que não está em nenhum celular
    const x = r.r, usados = Object.values(x.mesa).map((o) => o.s);
    return f.pick(x.simbolos.filter((s) => !usados.includes(s)));
  }
  function carta(r, pid, s) {
    const x = r.r, crianca = f.valid(r.cfg.packs).includes('criancas'), naMesa = new Set(Object.values(x.mesa).map((o) => o.c));
    const c = f.pick(f.unheard(r, CATS.filter((o) => !naMesa.has(o.t) && !(crianca && o.adult)), (o) => o.t)).t;
    f.played(r, c); x.mesa[pid] = { s, c, v: ++x.v };
  }
  const espera = (r, segundos) => { r.phase = 'lat_vira'; f.due(r, segundos); };
  function vira(r) {
    const x = r.r, l = ligados(r, x.ids).sort((a, b) => x.mesa[a].v - x.mesa[b].v), i = x.v - x.mesa[l[0]].v > l.length * 3 ? l[0] : f.pick(l.slice(0, Math.min(3, Math.ceil(l.length / 3)))); // troca uma das cartas mais velhas; passou demais do ponto, é ela
    const outros = f.shuffle(ligados(r, x.ids.filter((j) => j !== i))).sort((a, b) => x.lutas[a] - x.lutas[b] || (l.length > 5 ? x.mesa[a].v - x.mesa[b].v : 0)); // e duela quem duelou menos; em mesa grande, com a carta mais velha
    const bate = x.n++ > 0 && (x.secas >= x.teto || Math.random() < CHANCE);
    carta(r, i, bate ? x.mesa[outros[0]].s : livre(r));
    if (!bate) { x.secas++; return espera(r, VIRA); }
    x.secas = 0; x.teto = f.pick(TETOS); x.duelo = [i, outros[0]]; x.nd++; x.votos = {}; x.saiu = null;
    for (const j of x.duelo) x.lutas[j]++;
    espera(r, NOTA);
  }
  function decide(r, quem) {
    const x = r.r; x.saiu = quem;
    if (quem !== NINGUEM) x.pontos[quem]++;
    f.due(r, SAIU);
  }
  function confere(r) {
    const x = r.r, conta = {};
    if (r.phase !== 'lat_duelo' || x.saiu) return;
    const na = ligados(r, juizes(x)), todos = Object.keys(x.votos).sort((a, b) => na.includes(b) - na.includes(a)); // se um juiz caiu depois de votar, a palavra de quem ficou vem antes
    for (const i of todos) { const v = x.votos[i]; if ((conta[v] = (conta[v] || 0) + 1) >= pede(r)) return decide(r, v); }
  }
  function segue(r) { // as cartas do duelo saem da mesa
    const x = r.r;
    for (const i of x.duelo) carta(r, i, livre(r));
    x.duelo = null; x.saiu = null;
    if (Date.now() >= x.limite || Object.values(x.pontos).some((p) => p >= x.alvo)) return fim(r);
    espera(r, VIRA);
  }
  function fim(r) { const x = r.r; x.duelo = null; x.delta = { ...x.pontos }; f.pay(r); r.phase = 'lat_fim'; }

  return {
    kind: 'nalata', nome: 'Na Lata', min: 3, max: 12, tut: 4,
    timed: ['lat_vira', 'lat_duelo'], results: ['lat_fim'], tv: ['lat_fim'], calado: ['lat_vira', 'lat_duelo'],
    rodadas: () => 1,
    start(r, list, ids) {
      const zero = () => Object.fromEntries(ids.map((i) => [i, 0]));
      const x = r.r = { ids, delta: {}, simbolos: f.shuffle(Array.from({ length: SIMBOLOS }, (_, i) => i)).slice(0, ids.length + SOBRA), mesa: {}, v: 0, n: 0, nd: 0, secas: 0, teto: f.pick(TETOS), duelo: null, votos: {}, saiu: null, pontos: zero(), lutas: zero(), alvo: alvoDe(ids.length), limite: Date.now() + (ARRUMA + LIMITE) * 1000, tarde: {} };
      for (const i of f.shuffle(ids)) carta(r, i, livre(r));
      espera(r, ARRUMA);
    },
    close: {
      lat_vira(r, mao) {
        const x = r.r;
        if (mao) return fim(r);
        if (x.duelo) { r.phase = 'lat_duelo'; return f.due(r, DUELO); }
        if (Date.now() >= x.limite) return fim(r);
        vira(r);
      },
      lat_duelo(r, mao) {
        if (r.r.saiu) return segue(r);
        if (!mao) confere(r); // um juiz pode ter caído no caminho, e o voto do outro já bastava
        if (!r.r.saiu) decide(r, NINGUEM);
      },
    },
    done: (r, i) => r.phase === 'lat_duelo' && i in r.r.votos,
    leave(r, pid) {
      const x = r.r, duelava = x.duelo?.includes(pid), fica = f.tira(r, pid);
      if (!fica) return fica;
      if (!duelava) { if (x.duelo) confere(r); return fica; } // eram precisos dois juízes, e pode ter sobrado um
      if (r.phase === 'lat_duelo') segue(r); else x.duelo = null;
      return fica;
    },
    entra(r, pid) {
      const x = r.r, novos = Array.from({ length: SIMBOLOS }, (_, i) => i).filter((s) => !x.simbolos.includes(s));
      if (novos.length && x.simbolos.length < x.ids.length + SOBRA) x.simbolos.push(f.pick(novos));
      x.pontos[pid] = x.lutas[pid] = 0; x.tarde[pid] = true; carta(r, pid, livre(r));
    },
    pays(x) {
      const ids = x.ids.filter((i) => !x.tarde[i]), m = Math.min(...ids.map((i) => x.pontos[i])), l = ids.filter((i) => x.pontos[i] === m);
      return l.length < ids.length ? l : [];
    },
    acts: {
      lat_ponto(r, p, { id, n }) { // dá para mudar de ideia até o ponto sair
        const x = r.r;
        if (r.phase !== 'lat_duelo' || n !== x.nd || x.saiu || x.duelo.includes(p.id) || (id !== NINGUEM && !x.duelo.includes(id))) return;
        x.votos[p.id] = id; confere(r);
      },
    },
    view(r, me) {
      const x = r.r;
      if (r.phase === 'lat_fim') return { pontos: x.pontos, alvo: x.alvo, duelos: x.nd };
      const v = { mesa: x.mesa, pontos: x.pontos, alvo: x.alvo, comeca: x.n === 0 };
      if (r.phase === 'lat_vira') return { ...v, ms: Math.max(0, x.limite - Date.now()), tempo: LIMITE }; // o relógio da virada entregaria o duelo: aqui vai só o da partida
      return { ...v, duelo: x.duelo, nd: x.nd, votos: x.votos, pede: pede(r), saiu: x.saiu };
    },
    bot(r, b, acts) {
      const x = r.r;
      if (r.phase === 'lat_duelo' && !x.duelo.includes(b.id) && !(b.id in x.votos)) acts.lat_ponto(r, b, { n: x.nd, id: x.duelo[f.rnd(5) ? 0 : 1] });
    },
  };
};

module.exports = Object.assign(jogo, { CATS, FORA, SIMBOLOS, VIRA, NOTA, ALVO, TETOS });
