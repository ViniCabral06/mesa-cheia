'use strict';
/* Um celular só: quem está sem aparelho mora no celular de outra pessoa (p.dono), que passa de mão em mão.
   Aqui fica só a regra: que jogos servem, em que fases o celular passa e de quem é a vez. Nas outras fases
   a mesa olha junto, com a visão de quem está de fora. Jogo novo só entra com a partida inteira em testes/passa.test.js.
   todos: cada um tem a sua parte secreta, e a fase fica sem relógio (um tempo só para dez pessoas em fila não daria);
   um: uma pessoa com o celular na mão, e o relógio só corre depois da cortina;
   fila: um por um como em todos, mas cada pessoa ganha o tempo inteiro, contado do toque dela;
   aberto: a pessoa da vez sem cortina, porque ali não há segredo ou porque a pressa é o jogo;
   roda: como aberto, e sem relógio. */
const T = 'todos', U = 'um', F = 'fila', A = 'aberto', R = 'roda';
const JOGOS = {
  impostor: { reveal: T, more: T, vote: T, guess: T }, provavel: { likely: T }, nunca: { choose: T }, isso: { choose: T },
  disse: { quote: T, confess: T, whose: T }, mentira: { inventa: T, escolhe: T }, querendo: { completa: T, prefere: T },
  maria: { mar_escreve: T }, dupla: { dup_escreve: T }, queimada: { quei_dica: T, quei_ver: U, quei_chute: U, quei_julga: U },
  nota: { ask: A, rate: T }, ordem: { hint: T, sort: T }, quemsou: { play: U }, chave: { veto: T, aposta: T, repesca: T, duelo: T, desempate: T, minerva: U },
  agentes: { dica: U, aponta: A }, prefeito: { pre_papel: T, pre_pergunta: U, pre_voto: T }, linha: { lin_poe: T },
  proibida: { vai: U, fala: U }, tempos: { vai: U, fala: U }, bomba: { acende: A, pavio: A },
  mimica: { mim_cena: U, mim_passa: U, mim_atua: U, mim_chute: T, mim_vota: T }, palestra: { pal_prep: T, pal_show: A, pal_vota: T },
  especialista: { esp_arm: T, esp_live: U, esp_check: T, esp_pesca: U }, perolas: { per_resp: T, per_duelo: T, per_ouro_vota: T },
  traco: { tra_ver: T, tra_vez: U, tra_voto: T, tra_chute: U, tra_julga: U },
  vaca: { lance: A, sera: T }, duvido: { lance: A, palco: T, prova: U }, tribunal: { denuncia: A, combina: T, promotor: U, advogado: U, juri: T },
  stop: { sto_escolhe: T, sto_escreve: F }, verdades: { ver_escreve: T, ver_vota: T }, desenho: { phrase: F, draw: F, tell: F, art: T },
  crime: { cri_ficha: T, cri_pista: T, cri_voto: T }, boi: { boi_escolhe: T }, maisuma: { mais_escolhe: R }, corrida: { cor_aposta: T },
  codigo: { cod_pista: T, cod_chute: T }, fio: { fio_ve: T, fio_vez: U },
  contatinho: { ct_idade: T, ct_monta: T, ct_sabota: T, ct_desfile: A, ct_escolhe: T, dz_monta: T, dz_mas: T, dz_vota: T }, dublagem: { dub_grava: T, dub_vota: T },
};
const serve = (kind) => Object.hasOwn(JOGOS, kind);
const gente = (r, p) => r.players.filter((q) => q === p || q.dono === p.id); // todos os deste aparelho, na ordem da mesa
const daOrdem = (x) => x.order[x.turn % x.order.length];

// fases em que "ainda não terminou" não basta para saber de quem é a vez; devolve o id, ou null para a mesa olhar junto
const QUEM = {
  guess: (x, l) => l.find((i) => x.caught.includes(i) && !x.guesses[i]),
  rate: (x, l) => l.find((i) => x.order.includes(i) && !x.rates[i]),
  ask: daOrdem, play: daOrdem, fala: (x) => x.who, dica: (x) => x.chief[x.t], pre_pergunta: (x) => x.pref, pal_show: (x) => x.speaker, esp_live: (x) => x.hostE,
  palco: (x, l) => l.find((i) => ![x.who, x.by, x.juiz].includes(i) && !x.bets[i]) || l.find((i) => i === x.who), prova: (x) => x.juiz, // primeiro os palpites, depois quem prometeu aceita
  cod_chute: (x, l, r, falta) => l.find((i) => falta(i) && !Object.values(x.autor).includes(i)) || l.find(falta), // quem viu o código não chuta pelo time
  aponta: (x, l, r) => l.find((i) => i !== x.chief[x.t] && r.players.find((p) => p.id === i).tm === x.t),
};
// quem precisa decorar um segredo antes de a fase andar: no próprio celular bastaria olhar quando quisesse
const ESPIA = { ask: (x) => x.giver, esp_live: (x) => x.spec };

// na Ordem Secreta com a fila da mesa e depois da primeira pista do crime, não há o que esconder: a mesa olha junto
const modoDe = (r) => (r.phase === 'sort' && r.r.modo === 'juntos') || (r.phase === 'cri_pista' && r.r.n > 1) ? null : JOGOS[r.kind]?.[r.phase];
// de quem é a vez com o aparelho: { p, modo, espia, testa }; null quando a mesa olha junto
function vez(r, lista, feito) {
  if (r.phase === 'writing') { const p = lista.find((q) => !q.words); return p ? { p, modo: T } : null; }
  const x = r.r, modo = x && modoDe(r);
  if (!modo) return null;
  const l = lista.filter((p) => x.ids.includes(p.id)), acha = (i) => l.find((p) => p.id === i);
  if (ESPIA[r.phase] && !x.viu) { const p = acha(ESPIA[r.phase](x)); if (p) return { p, modo: U, espia: true }; }
  const p = QUEM[r.phase] ? acha(QUEM[r.phase](x, l.map((q) => q.id), r, (i) => !feito(acha(i)))) : l.find((q) => !feito(q));
  if (!p) return null;
  // Quem Sou Eu?: o celular vai para a testa de quem pergunta, e a tela é de quem está de frente
  return r.phase === 'play' ? { p, modo, testa: l.find((q) => q !== p) } : { p, modo };
}
// quem assina o que se toca com a mesa olhando: no chute do impostor, tem que ser alguém que sabe a palavra
const mesa = (r, lista, dono) => r.phase === 'guess' && r.r.imps.includes(dono.id) ? lista.find((p) => r.r.ids.includes(p.id) && !r.r.imps.includes(p.id)) || dono : dono;
// a visão de quem está de fora: na tela da mesa, só onde ela não tem o que tocar
const OLHAM = ['lin_vira', 'boi_mesa', 'mais_vira', 'cor_corre', 'cor_paga', 'cod_vira', 'fio_corta', 'sto_lista', 'sto_letra', 'ver_revela'];
const fora = (r) => OLHAM.includes(r.phase) || (!!modoDe(r) && r.phase !== 'guess');
// o que a mesa decide junta vale por todos do aparelho que podem decidir
const JUNTOS = ['aponta', 'lin_vai', 'queimou', 'cor_vai', 'sto_nega', 'cod_chute'];
const junta = (t, q) => JUNTOS.includes(t) || (t === 'tu_pronto' && !q);
const semRelogio = (r) => [T, F, R].includes(modoDe(r));
const fila = (r) => modoDe(r) === F;

module.exports = { JOGOS, serve, gente, vez, mesa, fora, junta, semRelogio, fila };
