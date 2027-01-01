'use strict';
/* Modo TV: a tela que a mesa toda vê. Aqui não se esconde nada de uma visão pronta: a da TV começa vazia
   e só copia o que está nestas listas. Jogo ou fase que ninguém listou manda só o básico, então um jogo
   novo não vaza nada por esquecimento: para aparecer na TV, tem que entrar em RESULTADOS ou, se for um jogo de
   jogos/, dizer na própria definição as fases que a TV pode abrir (tv: ['fase'], ver jogos/base.js). */

// as fases em que tudo o que quem está de fora vê já é público; todo jogo listado também mostra o pódio ("final")
const RESULTADOS = {
  impostor: ['result'], nota: ['rated'], quemsou: [], provavel: ['tally'], nunca: ['chosen'], isso: ['chosen'], cidade: ['ended'],
  disse: ['quoted', 'owned'], ordem: ['sorted'], desenho: ['arted'],
  agentes: ['espiado'], proibida: [], tempos: [], infiltrado: ['exposto'], chave: ['campeao'],
  vaca: ['tossiu'], mentira: ['verdade'], duvido: ['provou'], bomba: ['bum'], tribunal: ['sentenca'], querendo: ['perola'],
  detetive: ['det_fim'], palestra: ['pal_fim'], especialista: ['esp_fim'], perolas: ['per_fim'], mimica: ['mim_fim'], contatinho: ['ct_match', 'dz_fim'],
  maria: ['mar_fim'], dupla: ['dup_fim'], queimada: ['quei_fim'], traco: ['tra_fim'], crime: ['cri_fim'], surpresa: ['sur_fim'], golpe: ['g_fim'],
};
const SEMPRE = ['t', 'code', 'kind', 'phase', 'round', 'rounds', 'game', 'notice', 'url', 'host', 'cfg', 'players', 'rew', 'sides'];
const PESSOA = ['id', 'name', 'g', 'av', 'skin', 'lk', 'nohat', 'cafe', 'score', 'wins', 'on', 'done', 'playing', 'tm'];
// o Golpe é jogado na TV: a mesa como a vê quem está de fora, com as cartas fechadas sem nome
const GOLPE = ['et', 'k', 'vez', 'order', 'cartas', 'moedas', 'fam', 'lado', 'cofre', 'monte', 'chefe', 'trocaC', 'cop', 'ev', 'evn', 'mortos', 'volta1', 'jog', 'bloq', 'caida', 'por', 'ms', 'tempo', 'espera', 'quem', 'prova', 'barram'];
const FORA_DA_RODADA = ['lobby', 'writing', 'tutorial'];
// de quem é a vez, nas fases em que a mesa inteira olha para uma pessoa
const daRoda = (x) => x.order[x.turn % x.order.length];
const VEZ = { 'impostor talk': daRoda, 'nota ask': daRoda, 'quemsou play': daRoda, 'golpe g_jogo': (x) => x.vez };

const copia = (de, chaves) => Object.fromEntries(chaves.filter((k) => de[k] !== undefined).map((k) => [k, de[k]]));

/* base(conhecido): o que é da sala. visao(): o que vê quem está de fora, pedido só quando vai ser usado.
   fases: o que um jogo de jogos/ declarou, { fase: 'resultado' ou 'vivo' } */
function visaoTv(r, { base, visao, fases }) {
  const antigo = Object.hasOwn(RESULTADOS, r.kind), conhece = antigo || !!fases, b = base(conhece);
  const v = { ...copia(b, SEMPRE), tv: true, me: '', caixa: true };
  // "já terminou" vem de cada jogo: num que ninguém listou, isso pode entregar um papel
  v.players = b.players.map((p) => ({ ...copia(p, PESSOA), ...(!conhece && { done: false }) }));
  if (r.phase === 'lobby' && r.sorteio) v.sorteio = r.sorteio;
  if (!conhece || FORA_DA_RODADA.includes(r.phase)) return v;
  try {
    const abre = r.phase === 'final' || (antigo && RESULTADOS[r.kind].includes(r.phase)) ? 'resultado' : !antigo && Object.hasOwn(fases, r.phase) && fases[r.phase];
    if (abre) return { ...visao(), ...v, [abre]: true }; // a tela da TV sabe que pode abrir a do celular
    const de = visao();
    // o tempo da bomba é segredo
    if (r.phase !== 'pavio') Object.assign(v, copia(de, ['ms', 'tempo']));
    if (r.kind === 'golpe' && r.phase === 'g_jogo') Object.assign(v, copia(de, GOLPE));
    const vez = VEZ[`${r.kind} ${r.phase}`]?.(r.r);
    if (vez) v.vezDe = vez;
  } catch (e) { console.error(e); } // a TV nunca pode parar a sala
  return v;
}

module.exports = visaoTv;
