'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { sozinho, ajuda } = require('./jogo');
const { abre } = require('./mesa');
const { AGENTES } = require('../cultura');
const { FAMILIAS, ADULTAS, parentes, contida, recusa, maisVotado, PISTA, PRIMEIRA, CHUTE, VIRA, ASSUME } = require('../jogos/codigo');

const outro = (t) => t === 'a' ? 'b' : 'a';
const novo = (n = 4, cfg = {}) => sozinho('codigo', n, cfg);
const time = (j, t) => j.r.r.ids.filter((i) => j.r.players.find((p) => p.id === i)?.tm === t);
const lado = (j, i) => j.r.players.find((p) => p.id === i).tm;
const LETRAS = 'bcdfghjklm';
let serie = 0;
const tres = () => [0, 1, 2].map(() => 'zz' + [...String(++serie)].map((d) => LETRAS[d]).join('')); // pistas que nunca repetem nem batem com palavra
const dita = (j, t, l = tres()) => j.faz(j.r.r.autor[t], 'cod_pista', { n: j.r.r.n, l });
const pistas = (j) => { dita(j, 'a'); dita(j, 'b'); assert.equal(j.r.phase, 'cod_chute'); };
const errado = (c) => [c[1], c[0], c[2]];
// joga a rodada: meu e deles dizem se cada time acerta o próprio código e o do rival
function rodada(j, { a = [true, false], b = [true, false] } = {}) {
  const x = j.r.r, n = x.n; pistas(j);
  const plano = { a, b };
  for (const t of ['a', 'b']) for (const i of time(j, t)) {
    if (i !== x.autor[t]) j.faz(i, 'cod_chute', { n, alvo: 'meu', l: plano[t][0] ? x.cod[t] : errado(x.cod[t]) });
    if (n > 1) j.faz(i, 'cod_chute', { n, alvo: 'deles', l: plano[t][1] ? x.cod[outro(t)] : errado(x.cod[outro(t)]) });
  }
  assert.equal(j.r.phase, 'cod_vira');
}
const segue = (j) => j.passa();
const tira = (j, i) => { j.r.players = j.r.players.filter((p) => p.id !== i); const ok = j.m.leave(j.r, i); if (ok) j.m.auto(j.r); return ok; };
const some = (j, i) => { j.r.players.find((p) => p.id === i).away = 1; j.m.auto(j.r); }; // o celular apagou: o servidor avisa o jogo
const adivinham = (j, t) => time(j, t).filter((i) => i !== j.r.r.autor[t]);
const falta = (j) => Math.round((j.r.r.end - Date.now()) / 1000);
const chega = (j, id, extra = {}) => { j.r.players.push({ id, name: id, score: 0, away: 0, ...extra }); return j.m.entra(j.r, id); };

test('as 4 palavras e o código não vão para o time rival nem para quem está de fora', () => {
  const j = novo(8);
  for (let k = 0; k < 3; k++) {
    const x = j.r.r;
    const confere = () => {
      for (const i of [...j.ids, 'fora']) {
        const v = j.ve(i), txt = JSON.stringify(v), t = i === 'fora' ? null : lado(j, i);
        for (const s of ['a', 'b']) for (const w of x.w[s]) assert.equal(txt.includes(`"${w}"`), s === t, `${j.r.phase}: ${w} para ${i}`);
        assert.equal('cod' in v, j.r.phase === 'cod_pista' && x.autor[t] === i, 'o código é só de quem escreve');
        if ('cod' in v) assert.deepEqual(v.cod, x.cod[t]);
        assert.equal(v.hist.a.length, x.hist.a.length);
      }
    };
    confere();
    // a pista de um time não aparece antes da do outro
    const l = tres(); dita(j, 'a', l);
    for (const i of [...j.ids, 'fora']) if (i !== x.autor.a) assert.ok(!JSON.stringify(j.ve(i)).includes(l[0]), 'pista adiantada');
    dita(j, 'b'); confere();
    for (const i of [...j.ids, 'fora']) assert.deepEqual(j.ve(i).pistas, x.pistas);
    j.passa(); confere(); segue(j);
  }
});

test('o rascunho da pista só volta para quem escreveu', () => {
  const j = novo(6), x = j.r.r, i = x.autor.a;
  assert.equal(j.faz(i, 'cod_rasc', { n: 1, l: ['quentinho', '', ''] }), j.m.QUIETO);
  assert.deepEqual(j.ve(i).rasc, ['quentinho', '', '']);
  for (const k of j.ids) if (k !== i) assert.ok(!JSON.stringify(j.ve(k)).includes('quentinho'));
});

test('o chute de um time não aparece para o outro', () => {
  const j = novo(8); rodada(j); segue(j); pistas(j);
  const x = j.r.r, [q] = time(j, 'a').filter((i) => i !== x.autor.a);
  j.faz(q, 'cod_chute', { n: 2, alvo: 'meu', l: [4, 3, 2] }); j.faz(q, 'cod_chute', { n: 2, alvo: 'deles', l: [1, 3, 2] });
  for (const i of time(j, 'a')) { const v = j.ve(i); assert.deepEqual(v.votos.meu[q], [4, 3, 2]); assert.deepEqual(v.chute, { meu: [4, 3, 2], deles: [1, 3, 2] }); }
  for (const i of [...time(j, 'b'), 'fora']) { const v = j.ve(i); assert.ok(!v.votos?.meu[q] && !v.votos?.deles[q]); assert.ok(!v.chute?.meu && !v.chute?.deles); }
});

test('pista não pode ser uma das 4 palavras nem repetir uma pista antiga do time', () => {
  const w = ['Praia', 'Pão', 'Raio-X', 'Sol'];
  for (const t of ['praia', 'PRÁIA', 'Praias', 'casa de praia', 'praiano', 'pães', 'pao', 'raio x', 'Raios X', 'raio', 'sóis e sol', 'p r a i a']) assert.match(recusa(w, [], [t, 'um', 'dois']), /não vale/, t);
  for (const t of ['solteiro', 'consolo', 'padaria', 'areia', 'férias', 'x']) assert.equal(recusa(w, [], [t, 'hum', 'dos']), '', t); // palavra curta só conta inteira
  assert.match(recusa(w, ['Areia'], ['areias', 'hum', 'dos']), /já usou/);
  assert.match(recusa(w, [], ['verão', 'Verão', 'dos']), /duas vezes/);
  assert.match(recusa(w, [], ['hum', '', 'dos']), /três pistas/);
  assert.match(recusa(w, [], ['hum', '3', 'dos']), /número/);

  const j = novo(4), x = j.r.r, l = tres();
  assert.match(dita(j, 'a', [x.w.a[2].toUpperCase(), l[1], l[2]]), /não vale/); assert.equal(x.pistas.a, null);
  assert.equal(dita(j, 'a', [x.w.b[0], l[1], l[2]]), undefined); // a palavra do rival passa: recusar contaria qual é
  dita(j, 'b'); j.passa(); segue(j);
  assert.match(dita(j, 'a', [l[1], ...tres().slice(1)]), /já usou/);
  assert.equal(dita(j, 'b', [l[2], ...tres().slice(1)]), undefined); // a do outro time não conta
});

test('tabela de pistas: o que passa e o que não passa', () => {
  const nao = { Praia: 'práia praias prainha praiano praião', Pão: 'pãozinho pães pãezinhos', Flor: 'flores florzinha florzinhas', Sol: 'solzinho sóis', Gato: 'gatinho gatinhos g.a.t.o', Vaca: 'vaquinha', Fogo: 'foguinho fogos', Carro: 'carrinho carros', Anel: 'anéis anelzinho aneizinhos', Farol: 'faróis', Jornal: 'jornais jornalista', Fóssil: 'fósseis', Hotel: 'hotéis hotelaria', Barril: 'barris', Ouro: 'ouros', Arco: 'arcos', Dente: 'dentes dentinho', Vela: 'velas velinha', Pena: 'penas peninha', Rei: 'reis', Cachorro: 'cachorrinho supercachorro', Trovão: 'trovões', Férias: 'feria', Tesoura: 'tesourinha' };
  const sim = { Ouro: 'louro touro', Arco: 'barco', Dente: 'presidente', Vela: 'novela revelação', Pena: 'apenas', Cama: 'caminho', Sol: 'solteiro consolo', Lã: 'linha', Porta: 'importante', Rei: 'areia', Novela: 'vela', Tesouro: 'ouro', Pão: 'padeiro', Lobo: 'três_porquinhos', Mão: 'irmão', Trem: 'extremo', Mar: 'martelo', Relógio: 'segundo', Cachorro: '101_dálmatas', Vaca: '4_patas' };
  for (const [m, tab] of [[true, nao], [false, sim]]) for (const [w, l] of Object.entries(tab)) for (const t of l.split(' ').map((q) => q.replace('_', ' '))) {
    const r = recusa([w, 'Ximbica'], [], [t, 'hhh', 'jjj']); if (m) assert.match(r, /não vale/, `${t} deveria ser recusada com ${w}`); else assert.equal(r, '', `${t} deveria valer com ${w}`);
  }
  for (const t of ['3', 'três', 'n3', 'nº 3', 'número três', 'o 2', '③', '３', '3️⃣', '333', 't r ê s', 'pista 4', 'III', 'um']) assert.match(recusa(['Praia'], [], [t, 'hhh', 'jjj']), /número/, t);
  for (const t of ['🐱', '!!!', '🔥🔥']) assert.match(recusa(['Praia'], [], [t, 'hhh', 'jjj']), /[Uu]se letras/, t);
  assert.match(recusa(['Praia'], ['anel'], ['anéis', 'hhh', 'jjj']), /já usou/);
  assert.match(recusa(['Praia'], [], ['anel', 'anéis', 'jjj']), /duas vezes/);
});

test('na primeira rodada ninguém intercepta', () => {
  const j = novo(4), x = j.r.r; pistas(j);
  const [g] = time(j, 'a').filter((i) => i !== x.autor.a);
  j.faz(g, 'cod_chute', { n: 1, alvo: 'deles', l: x.cod.b }); assert.deepEqual(x.votos.b, {});
  assert.ok(j.m.done(j.r, x.autor.a)); // quem escreveu não tem o que chutar
  j.passa(); assert.deepEqual(x.inter, { a: 0, b: 0 });
});

test('duas interceptações vencem; duas falhas perdem; se os dois chegam juntos, decide o saldo', () => {
  const casos = [
    [[{ a: [true, true] }, { a: [true, true] }], 'a', 'inter'],
    [[{ b: [false, false] }, { b: [false, false] }], 'a', 'falha'],
    // os dois chegaram juntos: decide o saldo, interceptações menos falhas
    [[{ a: [true, true], b: [false, true] }, { a: [true, true], b: [true, true] }], 'a', 'saldo'],
    [[{ a: [false, true], b: [false, false] }, { a: [false, true], b: [false, false] }], 'a', 'saldo'],
  ];
  for (const [l, win, por] of casos) {
    const j = novo(6); rodada(j); segue(j);
    for (const p of l) { assert.equal(j.r.phase, 'cod_pista'); rodada(j, p); segue(j); }
    assert.equal(j.r.phase, 'cod_fim'); const v = j.ve('fora'); assert.equal(v.win, win); assert.equal(v.por, por);
    for (const i of j.ids) assert.equal(j.r.players.find((p) => p.id === i).score, lado(j, i) === win ? 3 : 0);
    assert.deepEqual(j.r.tp, { a: win === 'a' ? 1 : 0, b: win === 'b' ? 1 : 0 });
    const pagam = j.m.PAYS.codigo(j.r.r); assert.deepEqual(pagam.sort(), win ? time(j, outro(win)).sort() : []);
  }
});

test('em 8 rodadas acaba, e vence quem tem mais interceptações menos falhas', () => {
  for (const [p, win] of [[{ a: [true, true] }, 'a'], [{ a: [false, false] }, 'b'], [{ b: [true, true] }, 'b']]) {
    const j = novo(4); rodada(j); segue(j); rodada(j, p); segue(j);
    for (let k = 3; k <= 8; k++) { assert.equal(j.r.r.n, k); assert.equal(j.ve('fora').extra, 0); rodada(j); assert.equal(j.ve('fora').ultima, k === 8); segue(j); }
    assert.equal(j.r.phase, 'cod_fim'); assert.equal(j.r.r.win, win); assert.equal(j.r.r.por, 'limite');
    assert.deepEqual(Object.values(j.ve('fora').w).flat().length, 8); // no fim, todo mundo vê tudo
  }
});

test('saldo igual: rodada extra, no máximo duas, e ganha quem for melhor nela', () => {
  const ateOito = (p) => { const j = novo(4); rodada(j); segue(j); rodada(j, p); segue(j); for (let k = 3; k <= 8; k++) { rodada(j); if (k < 8) segue(j); } return j; };
  const extra = (j, n) => { assert.equal(j.ve('fora').ultima, false); assert.equal(j.ve('fora').vem, true); segue(j); assert.equal(j.r.phase, 'cod_pista'); assert.equal(j.ve('fora').extra, n); };
  for (const p of [{}, { a: [false, true] }]) { const j = ateOito(p); extra(j, 1); rodada(j, { b: [true, true] }); assert.equal(j.ve('fora').ultima, true); segue(j); assert.equal(j.r.r.win, 'b'); assert.equal(j.r.r.por, 'extra'); assert.deepEqual(j.r.tp, { a: 0, b: 1 }); }
  const j = ateOito({}); extra(j, 1); rodada(j, { a: [true, true], b: [true, true] }); extra(j, 2); rodada(j, { a: [false, false] }); segue(j); assert.equal(j.r.r.win, 'b');
  const k = ateOito({}); extra(k, 1); rodada(k); extra(k, 2); rodada(k, { a: [false, false], b: [false, false] }); segue(k);
  assert.equal(k.r.phase, 'cod_fim'); assert.equal(k.r.r.win, null); assert.equal(k.r.r.por, 'extra'); assert.deepEqual(k.r.tp, { a: 0, b: 0 }); assert.deepEqual(k.m.PAYS.codigo(k.r.r), []);
  // os dois interceptaram duas vezes na mesma rodada, com saldo igual: também vai para a extra
  const q = novo(6); rodada(q); segue(q); for (let c = 0; c < 2; c++) { rodada(q, { a: [true, true], b: [true, true] }); if (!c) segue(q); }
  extra(q, 1); rodada(q, { a: [true, true] }); segue(q); assert.equal(q.r.r.win, 'a'); assert.deepEqual(q.r.r.inter, { a: 3, b: 2 });
});

test('a primeira rodada é de aquecimento: errar nela não conta falha', () => {
  const j = novo(4); rodada(j, { a: [false, false] }); assert.deepEqual(j.r.r.falha, { a: 0, b: 0 }); assert.equal(j.r.r.hist.a[0].errou, true); assert.equal(j.r.r.hist.b[0].errou, false); segue(j);
  rodada(j, { a: [false, false] }); assert.deepEqual(j.r.r.falha, { a: 1, b: 0 }); assert.equal(j.r.r.hist.a[1].errou, true);
});

test('o mesmo código não sai duas vezes para o mesmo time', () => {
  const j = novo(4);
  for (let k = 1; k <= 8; k++) { for (const t of ['a', 'b']) { const c = j.r.r.cod[t]; assert.equal(new Set(c).size, 3); assert.ok(c.every((n) => n >= 1 && n <= 4)); } rodada(j); segue(j); }
  for (const t of ['a', 'b']) assert.equal(new Set(j.r.r.hist[t].map((h) => h.cod.join(''))).size, 8);
});

test('quem escreve a pista passa por todo mundo do time e não chuta o próprio código', () => {
  const j = novo(8), foi = { a: [], b: [] };
  for (let k = 0; k < 4; k++) {
    const x = j.r.r; for (const t of ['a', 'b']) foi[t].push(x.autor[t]);
    pistas(j); j.faz(x.autor.a, 'cod_chute', { n: x.n, alvo: 'meu', l: x.cod.a }); assert.ok(!(x.autor.a in x.votos.a));
    if (k) { j.faz(x.autor.a, 'cod_chute', { n: x.n, alvo: 'deles', l: errado(x.cod.b) }); assert.ok(x.autor.a in x.votos.b); } // mas ajuda com o do rival
    for (const t of ['a', 'b']) for (const i of time(j, t)) j.faz(i, 'cod_chute', { n: x.n, alvo: 'meu', l: x.cod[t] });
    if (j.r.phase === 'cod_chute') j.passa(); segue(j);
  }
  for (const t of ['a', 'b']) assert.deepEqual([...foi[t]].sort(), time(j, t).sort());
  // time maior do que a partida: quem ficou sem escrever começa na frente na próxima
  const g = novo(20), ja = new Set();
  for (let p = 0; p < 2; p++) { if (p) g.m.start.codigo(g.r, g.r.players, g.ids); for (let k = 0; k < 5; k++) { ja.add(g.r.r.autor.a); rodada(g); if (k < 4) segue(g); } }
  assert.equal(ja.size, 10);
});

test('o chute do time é o mais votado; no empate, o mais parecido com os outros, e depois o que chegou primeiro', () => {
  const v = (...l) => l.map((s, o) => ({ l: [...s].map(Number), o }));
  assert.equal(maisVotado(v()), null);
  assert.deepEqual(maisVotado(v('123', '421', '421')), [4, 2, 1]);
  assert.deepEqual(maisVotado(v('123', '321')), [1, 2, 3]);
  assert.deepEqual(maisVotado(v('412', '123', '124')), [1, 2, 3]);
});

test('um toque errado não estraga: dá para mudar até o último votar', () => {
  const j = novo(8), x = j.r.r; pistas(j);
  const [p, q, s] = time(j, 'a').filter((i) => i !== x.autor.a), certo = x.cod.a;
  j.faz(p, 'cod_chute', { n: 1, alvo: 'meu', l: errado(certo) }); j.faz(q, 'cod_chute', { n: 1, alvo: 'meu', l: certo });
  j.faz(s, 'cod_chute', { n: 1, alvo: 'meu', l: certo }); assert.equal(j.r.phase, 'cod_chute'); assert.deepEqual(j.ve(p).chute.meu, certo);
  j.faz(p, 'cod_chute', { n: 1, alvo: 'meu', l: certo }); j.passa(); assert.equal(x.falha.a, 0);
  for (const l of [[1, 1, 2], [0, 1, 2], [1, 2], [1, 2, 5], '123', null, [1, 2, '3']]) { const k = novo(4); pistas(k); const [g] = time(k, 'a').filter((i) => i !== k.r.r.autor.a); k.faz(g, 'cod_chute', { n: 1, alvo: 'meu', l }); assert.deepEqual(k.r.r.votos.a, {}); }
});

test('toque atrasado da rodada anterior não vale na seguinte', () => {
  const j = novo(4); rodada(j); segue(j); const x = j.r.r;
  assert.equal(j.faz(x.autor.a, 'cod_pista', { n: 1, l: tres() }), undefined); assert.equal(x.pistas.a, null);
  j.faz(x.autor.a, 'cod_rasc', { n: 1, l: ['velho', '', ''] }); assert.deepEqual(x.rasc, {});
  pistas(j); const [g] = time(j, 'a').filter((i) => i !== x.autor.a);
  j.faz(g, 'cod_chute', { n: 1, alvo: 'meu', l: x.cod.a }); assert.deepEqual(x.votos.a, {});
});

test('acabou o tempo: vale o que estava escrito, e sem nada é falha', () => {
  const j = novo(4), x = j.r.r; rodada(j); segue(j);
  j.faz(x.autor.a, 'cod_rasc', { n: 2, l: ['mola', x.w.a[0], ''] }); j.vence();
  assert.equal(j.r.phase, 'cod_chute'); assert.deepEqual(x.pistas.a, ['mola', '', '']); assert.equal(x.pistas.b, null); assert.equal(j.ve('fora').pistas.b, null);
  j.vence(); assert.deepEqual(x.falha, { a: 1, b: 1 }); // um não chutou, o outro não deu pista
  const k = novo(4); rodada(k); segue(k); k.vence(); assert.equal(k.r.phase, 'cod_vira'); assert.deepEqual(k.r.r.falha, { a: 1, b: 1 });
});

test('um time sem pista não para a rodada: o outro joga, e quem ficou sem nada para votar já está pronto', () => {
  const j = novo(4), x = j.r.r; dita(j, 'a'); j.vence(); assert.equal(j.r.phase, 'cod_chute');
  for (const i of time(j, 'b')) assert.ok(j.m.done(j.r, i));
  j.faz(adivinham(j, 'a')[0], 'cod_chute', { n: 1, alvo: 'meu', l: x.cod.a }); assert.equal(j.r.phase, 'cod_vira');
  segue(j); dita(j, 'b'); j.passa(); assert.equal(j.r.phase, 'cod_chute'); assert.deepEqual(j.ve(time(j, 'a')[0]).pode, { meu: false, deles: true });
  j.vence(); assert.deepEqual(x.falha, { a: 0, b: 1 }); // quem comanda seguiu sem a pista de A: só B, que não chutou, leva falha
});

test('o time inteiro já viu o código, porque quem podia chutar saiu: não espera nem leva falha', () => {
  const j = novo(6), x = j.r.r; rodada(j); segue(j); dita(j, 'b'); const um = x.autor.a; j.r.players.find((p) => p.id === um).away = 1; j.vence(); const dois = x.autor.a;
  tira(j, time(j, 'a').find((i) => i !== um && i !== dois)); dita(j, 'a'); assert.equal(j.r.phase, 'cod_chute');
  for (const i of x.ids.filter((o) => o !== um)) { j.faz(i, 'cod_chute', { n: 2, alvo: 'meu', l: x.cod[lado(j, i)] }); j.faz(i, 'cod_chute', { n: 2, alvo: 'deles', l: errado(x.cod[outro(lado(j, i))]) }); }
  assert.equal(j.r.phase, 'cod_vira'); assert.deepEqual(x.falha, { a: 0, b: 0 });
});

test('do rascunho só vale o que passaria na regra: pista repetida fica uma vez', () => {
  const j = novo(4), x = j.r.r; rodada(j); segue(j); const [velha] = x.hist.a[0].pistas;
  j.faz(x.autor.a, 'cod_rasc', { n: 2, l: ['mola', 'Molas', velha] }); j.faz(x.autor.b, 'cod_rasc', { n: 2, l: ['🐱', '③', x.w.b[1]] }); j.vence();
  assert.deepEqual(x.pistas.a, ['mola', '', '']); assert.equal(x.pistas.b, null);
});

test('cada fase tem o seu relógio, e a primeira rodada dá mais tempo para ler', () => {
  assert.ok(PRIMEIRA > PISTA); const j = novo(4), perto = (n) => assert.ok(Math.abs(falta(j) - n) <= 1, `${j.r.phase}: ${falta(j)} em vez de ${n}`);
  perto(PRIMEIRA); pistas(j); perto(CHUTE); j.passa(); perto(VIRA); segue(j); perto(PISTA);
  j.r.players.find((p) => p.id === j.r.r.autor.a).away = 1; const k = novo(6); k.r.players.find((p) => p.id === k.r.r.autor.a).away = 1; k.vence();
  assert.equal(k.r.phase, 'cod_pista'); assert.ok(Math.abs(falta(k) - ASSUME) <= 1);
});

test('pista tem no máximo 20 letras', () => {
  const j = novo(4), x = j.r.r, g = 'zz' + 'bcdfghjklm'.repeat(4);
  j.faz(x.autor.a, 'cod_rasc', { n: 1, l: [g, '', ''] }); assert.equal(x.rasc[x.autor.a][0].length, 20);
  dita(j, 'a', [g, ...tres().slice(1)]); assert.equal(x.pistas.a[0].length, 20);
});

test('seguir sem esperar não castiga ninguém', () => {
  const j = novo(4); j.passa(); assert.equal(j.r.phase, 'cod_vira'); assert.deepEqual(j.r.r.falha, { a: 0, b: 0 }); segue(j);
  pistas(j); j.passa(); assert.deepEqual(j.r.r.falha, { a: 0, b: 0 });
});

test('quem escreve caiu: no fim do tempo a pista passa para outra pessoa do time', () => {
  const caiu = new Set(), j = sozinho('codigo', 6, {}, [(f) => require('../jogos/codigo')({ ...f, online: (p) => !caiu.has(p.id) })]);
  const x = j.r.r, antes = x.autor.a; caiu.add(antes); dita(j, 'b'); j.vence();
  assert.equal(j.r.phase, 'cod_pista'); assert.notEqual(x.autor.a, antes); assert.equal(lado(j, x.autor.a), 'a'); assert.deepEqual(x.falha, { a: 0, b: 0 });
  assert.ok(!('cod' in j.ve(antes))); dita(j, 'a'); assert.equal(j.r.phase, 'cod_chute');
  // quem já viu o código e voltou também não pode chutar
  j.faz(antes, 'cod_chute', { n: 1, alvo: 'meu', l: x.cod.a }); assert.ok(!(antes in x.votos.a)); assert.ok(j.m.done(j.r, antes));
  // e ninguém espera por quem está com a tela apagada
  const k = sozinho('codigo', 6, {}, [(f) => require('../jogos/codigo')({ ...f, online: (p) => !caiu.has(p.id) })]), y = k.r.r; caiu.clear(); pistas(k);
  const quem = ['a', 'b'].flatMap((t) => time(k, t).filter((i) => i !== y.autor[t])); caiu.add(quem[0]);
  for (const i of quem.slice(1)) k.faz(i, 'cod_chute', { n: 1, alvo: 'meu', l: y.cod[lado(k, i)] }); assert.equal(k.r.phase, 'cod_vira');
});

test('a troca de quem escreve acontece uma vez por rodada, e não quando já há rascunho', () => {
  const j = novo(8), x = j.r.r, apaga = (i) => { j.r.players.find((p) => p.id === i).away = 1; }; dita(j, 'b');
  apaga(x.autor.a); j.vence(); assert.equal(j.r.phase, 'cod_pista'); apaga(x.autor.a); j.vence(); assert.equal(j.r.phase, 'cod_chute'); assert.equal(x.pistas.a, null);
  const k = novo(8), y = k.r.r, quem = y.autor.a; dita(k, 'b'); k.faz(quem, 'cod_rasc', { n: 1, l: ['mola', '', ''] }); k.r.players.find((p) => p.id === quem).away = 1; k.vence();
  assert.equal(k.r.phase, 'cod_chute'); assert.equal(y.autor.a, quem); assert.deepEqual(y.pistas.a, ['mola', '', '']);
});

test('na vez de escrever, quem está com a tela acesa passa na frente', () => {
  for (let c = 0; c < 15; c++) { const j = novo(8), x = j.r.r, dorme = time(j, 'a').filter((i) => i !== x.autor.a).slice(0, 2); for (const i of dorme) j.r.players.find((p) => p.id === i).away = 1; j.passa(); segue(j); assert.ok(!dorme.includes(x.autor.a)); }
});

test('celular que apaga na votação não vira falha na hora: só fecha antes do tempo com chute dos dois times', () => {
  const j = novo(4), x = j.r.r; rodada(j); segue(j); pistas(j);
  const [ga] = adivinham(j, 'a'), [gb] = adivinham(j, 'b'); some(j, ga); // era a única que podia chutar o código do time
  for (const i of [x.autor.a, gb, x.autor.b]) { j.faz(i, 'cod_chute', { n: 2, alvo: 'meu', l: x.cod[lado(j, i)] }); j.faz(i, 'cod_chute', { n: 2, alvo: 'deles', l: errado(x.cod[outro(lado(j, i))]) }); }
  assert.equal(j.r.phase, 'cod_chute'); assert.equal(x.falha.a, 0);
  j.r.players.find((p) => p.id === ga).away = 0; j.faz(ga, 'cod_chute', { n: 2, alvo: 'deles', l: errado(x.cod.b) }); j.faz(ga, 'cod_chute', { n: 2, alvo: 'meu', l: x.cod.a }); // voltou a tempo
  assert.equal(j.r.phase, 'cod_vira'); assert.equal(x.falha.a, 0);
});

test('alguém cai depois que os outros já votaram: a rodada fecha na hora', () => {
  const j = novo(8), x = j.r.r; pistas(j); const quem = ['a', 'b'].flatMap((t) => adivinham(j, t));
  for (const i of quem.slice(1)) j.faz(i, 'cod_chute', { n: 1, alvo: 'meu', l: x.cod[lado(j, i)] });
  assert.equal(j.r.phase, 'cod_chute'); some(j, quem[0]); assert.equal(j.r.phase, 'cod_vira');
});

test('quem viu o código, saiu e voltou com outro id não vota nele', () => {
  const j = novo(8), x = j.r.r; rodada(j); segue(j); const foi = x.autor.a, nome = j.r.players.find((p) => p.id === foi).name; pistas(j);
  assert.equal(tira(j, foi), true); chega(j, 'volta', { name: nome }); assert.equal(lado(j, 'volta'), 'a');
  assert.deepEqual(j.ve('volta').pode, { meu: false, deles: true });
  j.faz('volta', 'cod_chute', { n: 2, alvo: 'meu', l: x.cod.a }); assert.deepEqual(x.votos.a, {});
  j.passa(); segue(j); pistas(j); if (x.autor.a !== 'volta') assert.equal(j.ve('volta').pode.meu, true); // na rodada seguinte volta ao normal
});

test('o voto de quem saiu não conta', () => {
  const j = novo(8), x = j.r.r; rodada(j); segue(j); pistas(j); const [p] = adivinham(j, 'a');
  j.faz(p, 'cod_chute', { n: 2, alvo: 'meu', l: errado(x.cod.a) }); j.faz(p, 'cod_chute', { n: 2, alvo: 'deles', l: errado(x.cod.b) });
  tira(j, p); assert.deepEqual(x.votos, { a: {}, b: {} });
});

test('quem chega entra na fila de escrever sem furar nem ficar devendo', () => {
  const j = novo(8), x = j.r.r; for (let k = 0; k < 5; k++) { rodada(j); segue(j); }
  tira(j, adivinham(j, 'a')[0]); const menos = Math.min(...time(j, 'a').map((i) => x.vez[i])); assert.ok(menos >= 1);
  chega(j, 'nova'); assert.equal(lado(j, 'nova'), 'a'); assert.equal(x.vez.nova, menos);
});

test('enquanto a primeira pista é escrita, os joguinhos da espera ficam livres para os outros', () => {
  const j = novo(6), x = j.r.r, livres = () => j.ids.filter((i) => j.ve(i).folga);
  assert.deepEqual(livres(), j.ids.filter((i) => i !== x.autor.a && i !== x.autor.b)); assert.ok(!j.ve('fora').folga);
  const antes = x.autor.a; tira(j, antes); assert.ok(!j.ve(x.autor.a).folga);
  pistas(j); assert.deepEqual(livres(), []); j.passa(); segue(j); assert.deepEqual(livres(), []);
});

test('saiu quem escrevia: outra pessoa do time assume, com o tempo todo', () => {
  const j = novo(6), x = j.r.r, antes = x.autor.a; j.faz(antes, 'cod_rasc', { n: 1, l: ['mola', '', ''] }); x.end = Date.now() + 1000;
  assert.equal(tira(j, antes), true); assert.notEqual(x.autor.a, antes); assert.equal(lado(j, x.autor.a), 'a'); assert.ok(x.end > Date.now() + 60000);
  assert.ok(!JSON.stringify(j.ve(x.autor.a)).includes('mola')); assert.equal(x.w.a.length, 4); assert.equal(x.w.b.length, 4);
});

test('saiu quem faltava chutar: a rodada fecha sozinha', () => {
  const j = novo(8), x = j.r.r; pistas(j);
  const quem = ['a', 'b'].flatMap((t) => time(j, t).filter((i) => i !== x.autor[t])); for (const i of quem.slice(1)) j.faz(i, 'cod_chute', { n: 1, alvo: 'meu', l: x.cod[lado(j, i)] });
  assert.equal(j.r.phase, 'cod_chute'); assert.equal(tira(j, quem[0]), true); assert.equal(j.r.phase, 'cod_vira');
});

test('time de uma pessoa só não joga: a partida recomeça com os times acertados', () => {
  const j = novo(5), menor = time(j, 'b').length === 2 ? 'b' : 'a', [um] = time(j, menor); assert.equal(tira(j, um), false);
  j.m.start.codigo(j.r, j.r.players, j.r.players.map((p) => p.id)); assert.equal(time(j, 'a').length, 2); assert.equal(time(j, 'b').length, 2); assert.equal(j.r.r.n, 1);
  assert.equal(j.m.few(j.r, 3), 'Código Secreto precisa de pelo menos 4 pessoas.'); assert.equal(j.m.few(j.r, 20), '');
});

test('times ímpares e times arrumados pela mesa ficam como estão; só falta de gente muda alguém', () => {
  const monta = (lados) => { const j = novo(lados.length); j.r.players.forEach((p, i) => { p.tm = lados[i]; }); j.m.start.codigo(j.r, j.r.players, j.ids); return [time(j, 'a').length, time(j, 'b').length]; };
  assert.deepEqual(monta('aaaaabb'), [5, 2]); assert.deepEqual(monta('aaaaab'), [4, 2]); assert.deepEqual(monta('bbbb'), [2, 2]);
  const j = novo(7); assert.deepEqual([time(j, 'a').length, time(j, 'b').length], [4, 3]);
});

test('quem chega no meio entra no time menor, sabe as palavras dele, e não paga prenda', () => {
  const j = novo(5), x = j.r.r, menor = time(j, 'a').length < time(j, 'b').length ? 'a' : 'b'; rodada(j); segue(j);
  assert.equal(chega(j, 'nova', { tm: outro(menor) }), true); assert.equal(lado(j, 'nova'), menor); assert.deepEqual(j.ve('nova').minhas, x.w[menor]);
  const ganha = outro(menor); for (let k = 0; k < 2; k++) { rodada(j, { [ganha]: [true, true] }); segue(j); }
  assert.equal(x.win, ganha); assert.ok(!j.m.PAYS.codigo(x).includes('nova')); assert.ok(j.m.PAYS.codigo(x).length);
});

test('quem saiu e voltou fica no time de antes: já conhece as palavras', () => {
  const j = novo(8), x = j.r.r, [vai] = time(j, 'a').filter((i) => i !== x.autor.a), nome = j.r.players.find((p) => p.id === vai).name;
  assert.equal(tira(j, vai), true); assert.ok(time(j, 'a').length < time(j, 'b').length); tira(j, time(j, 'b').find((i) => i !== x.autor.b)); tira(j, time(j, 'b').find((i) => i !== x.autor.b));
  assert.ok(time(j, 'b').length < time(j, 'a').length); chega(j, 'volta', { name: nome }); assert.equal(lado(j, 'volta'), 'a');
});

test('as 4 palavras de um time não são parentes, e nenhuma se repete entre os times', () => {
  for (const f of Object.values(FAMILIAS)) for (const w of f) assert.ok(AGENTES.includes(w), `${w} não está em AGENTES`);
  for (const w of ADULTAS) assert.ok(AGENTES.includes(w), w);
  assert.ok(parentes('Praia', 'Mar')); assert.ok(parentes('Vaca', 'Cavalo')); assert.ok(!parentes('Praia', 'Violão')); assert.ok(parentes('Chave', 'Martelo'));
  for (const [p, q] of [['Pólvora', 'Polvo'], ['Foca', 'Fofoca'], ['Panela', 'Anel']]) assert.ok(contida(p, q), p); assert.ok(!contida('Praia', 'Mar'));
  for (let k = 0; k < 300; k++) {
    const j = novo(4, { packs: k % 2 ? ['criancas'] : ['geral'] }), { w } = j.r.r; assert.equal(new Set([...w.a, ...w.b]).size, 8);
    for (const t of ['a', 'b']) for (const p of w[t]) { for (const q of w[t]) assert.ok(p === q || !parentes(p, q) && !contida(p, q), `${p} e ${q}`); if (k % 2) assert.ok(!ADULTAS.includes(p), p); }
  }
});

test('a memória da mesa: palavra que já saiu demora a voltar', () => {
  const j = novo(4), vistas = new Set(Object.values(j.r.r.w).flat());
  for (let k = 0; k < 30; k++) { j.m.start.codigo(j.r, j.r.players, j.ids); for (const w of Object.values(j.r.r.w).flat()) { assert.ok(!vistas.has(w), w); vistas.add(w); } }
});

test('bots levam a partida até o fim', () => {
  for (const n of [4, 7, 20]) {
    const j = novo(n), acts = Object.fromEntries(Object.entries(j.m.acts)); let k = 0;
    while (j.r.phase !== 'cod_fim' && k++ < 60) { for (const p of j.r.players) j.m.bot(j.r, p, acts); if (j.r.phase === 'cod_vira') j.passa(); }
    assert.equal(j.r.phase, 'cod_fim', `${n} pessoas`);
  }
});

test('Agentes, Palavra Proibida e Três Tempos continuam com times', () => {
  const t = require('../times')({ ...ajuda(), id: () => 'x', toFinal() {} });
  for (const kind of ['agentes', 'proibida', 'tempos', 'codigo']) { assert.ok(t.isTeamed({ kind, cfg: {} }), kind); assert.ok(t.WHOLE.includes(kind)); assert.ok(t.TEAMS.includes(kind)); }
  assert.ok(!t.isTeamed({ kind: 'infiltrado', cfg: {} })); assert.ok(t.isTeamed({ kind: 'infiltrado', cfg: { times2: true } }));
  assert.ok(!t.has('codigo')); assert.equal(t.minimo({ cfg: {} }, 'codigo'), undefined); // as regras moram em jogos/
});

test('pelo servidor: os times da sala valem na partida, com as cores, e o pódio é do time', async () => {
  const m = await abre(), a = await m.entra('Ana'), b = await m.entra('Bia', a.code), c = await m.entra('Caio', a.code), d = await m.entra('Duda', a.code), todos = [a, b, c, d];
  await a.espera((z) => z.st.players.length === 4); a.manda({ t: 'kind', kind: 'codigo' }); await a.espera((z) => z.st.kind === 'codigo' && z.st.sides);
  const de = (z, s) => s.players.find((p) => p.id === z.st.me).tm;
  a.manda({ t: 'cor', tm: de(a, a.st), c: 'rosa' }); await a.espera((z) => z.st.sides[de(a, z.st)].cor === 'rosa');
  const antes = Object.fromEntries(a.st.players.map((p) => [p.id, p.tm]));
  a.manda({ t: 'start' }); await Promise.all(todos.map((z) => z.espera((y) => y.st.phase === 'cod_pista')));
  assert.deepEqual(Object.fromEntries(a.st.players.map((p) => [p.id, p.tm])), antes); assert.ok(a.st.whole);
  const grupos = new Set(todos.map((z) => z.st.minhas.join())); assert.equal(grupos.size, 2);
  assert.equal(todos.filter((z) => z.st.cod).length, 2);
  a.manda({ t: 'lobby' }); await a.espera((z) => z.st.phase === 'lobby'); await Promise.all(todos.map((z) => z.sai()));
});

test('pelo servidor: quem cai por último na votação não segura a mesa, e o joguinho da espera abre na primeira pista', async () => {
  const m = await abre(), a = await m.entra('Ana'), todos = [a]; for (const n of ['Bia', 'Caio', 'Duda', 'Edu', 'Fabi']) todos.push(await m.entra(n, a.code));
  await a.espera((z) => z.st.players.length === 6); a.manda({ t: 'kind', kind: 'codigo' }); await a.espera((z) => z.st.kind === 'codigo'); a.manda({ t: 'start' });
  await Promise.all(todos.map((z) => z.espera((y) => y.st.phase === 'cod_pista'))); const escreve = todos.filter((z) => z.st.cod), resto = todos.filter((z) => !z.st.cod);
  assert.ok(resto.every((z) => z.st.folga) && escreve.every((z) => !z.st.folga));
  resto[0].manda({ t: 'esp', do: 'entra', k: 'bola' }); await resto[0].espera((z) => z.msgs.some((x) => x.t === 'esp' && x.k === 'bola'));
  escreve[0].manda({ t: 'esp', do: 'entra', k: 'bola' });
  for (const z of escreve) z.manda({ t: 'cod_pista', n: 1, l: tres() }); await Promise.all(todos.map((z) => z.espera((y) => y.st.phase === 'cod_chute')));
  assert.ok(!escreve[0].msgs.some((x) => x.t === 'esp' && x.k === 'bola')); assert.ok(resto.every((z) => !z.st.folga));
  const cai = resto.find((z) => z !== a); for (const z of resto) if (z !== cai) z.manda({ t: 'cod_chute', n: 1, alvo: 'meu', l: [1, 2, 3] });
  const vivo = resto.find((z) => z !== cai); await vivo.espera((z) => Object.values(z.st.votos?.meu || {}).length);
  await cai.sai(); await vivo.espera((z) => z.st.phase === 'cod_vira'); await Promise.all(todos.filter((z) => z !== cai).map((z) => z.sai()));
});
