'use strict';
/* Um celular só: quem está sem aparelho mora no celular de outra pessoa (p.dono), que passa de mão em mão.
   Aqui fica só a regra: que jogos servem, em que fases o celular passa e de quem é a vez. Nas outras fases
   a mesa olha junto, com a visão de quem está de fora. Jogo novo só entra com a partida inteira em testes/passa.test.js. */
const JOGOS = {
  impostor: ['reveal', 'more', 'vote', 'guess'], provavel: ['likely'], nunca: ['choose'], isso: ['choose'],
  disse: ['quote', 'confess', 'whose'], mentira: ['inventa', 'escolhe'], querendo: ['completa', 'prefere'],
  maria: ['mar_escreve'], dupla: ['dup_escreve'], queimada: ['quei_dica', 'quei_ver', 'quei_chute', 'quei_julga'],
};
const serve = (kind) => Object.hasOwn(JOGOS, kind);
const gente = (r, p) => r.players.filter((q) => q === p || q.dono === p.id); // todos os deste aparelho, na ordem da mesa

// de quem é a vez com o aparelho; null quando a mesa olha junto
function vez(r, lista, feito) {
  if (r.phase === 'writing') return lista.find((p) => !p.words) || null;
  const x = r.r;
  if (!x || !JOGOS[r.kind]?.includes(r.phase)) return null;
  return lista.find((p) => x.ids.includes(p.id) && (r.phase === 'guess' ? x.caught.includes(p.id) && !x.guesses[p.id] : !feito(p))) || null;
}
// quem assina o que se toca com a mesa olhando: no chute do impostor, tem que ser alguém que sabe a palavra
const mesa = (r, lista, dono) => r.phase === 'guess' && r.r.imps.includes(dono.id) ? lista.find((p) => r.r.ids.includes(p.id) && !r.r.imps.includes(p.id)) || dono : dono;

module.exports = { JOGOS, serve, gente, vez, mesa };
