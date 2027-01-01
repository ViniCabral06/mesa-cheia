'use strict';
/* Joguinhos da sala de espera: entrar e sair no meio, quem pode jogar, e nada disso mexe na partida. */
const fs = require('fs');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./mesa');

const dorme = (ms) => new Promise((ok) => setTimeout(ok, ms));
const espera = () => require('../espera.js');

// mesa com n celulares; o primeiro comanda. "nomeia" o que interessa nos testes
async function mesa(n) {
  const m = await abre(), a = await m.entra('Ana'), todos = [a];
  for (let i = 1; i < n; i++) todos.push(await m.entra('Pessoa ' + i, a.code));
  await a.espera((c) => c.st.players.length === n);
  return { a, todos, m, sai: () => Promise.all(todos.map((c) => c.sai())) };
}
const eu = (c) => c.st.me;
const ultimo = (c, k) => c.msgs.findLast((x) => x.t === 'esp' && x.k === k);
const gente = (c) => c.msgs.findLast((x) => x.t === 'esp' && x.gente)?.gente;
const ids = (c, k) => [...(gente(c)?.[k] || [])].sort();
const de = (...cs) => cs.map(eu).sort();
const manda = (c, k, o = {}) => c.manda({ t: 'esp', do: 'joga', k, ...o });
const bex = (c) => ultimo(c, 'bola').baloes[0] || {}; // sem bexiga enquanto a rodada acabou

// entra e espera a primeira visão chegar
async function entra(c, k) {
  const desde = c.msgs.length;
  c.manda({ t: 'esp', do: 'entra', k });
  await c.espera(() => c.msgs.slice(desde).some((x) => x.t === 'esp' && x.k === k));
}
// garante que o servidor já leu tudo o que este celular mandou
async function passou(c) {
  const desde = c.msgs.length;
  c.manda({ t: 'ping' });
  await c.espera(() => c.msgs.slice(desde).some((x) => x.t === 'pong'));
}
async function fase(c, msg, pronto) {
  c.manda(msg);
  await c.espera(() => pronto(c.st));
}
// o celular que está com a bola, depois de todos receberem a mesma visão
async function com(cs) {
  await cs[0].espera(() => cs.every((c) => ultimo(c, 'bola') && bex(c).n === bex(cs[0]).n) && bex(cs[0]).com);
  return cs.find((c) => eu(c) === bex(c).com);
}
// Mais Provável em andamento, sem ninguém precisar escrever
async function partida(a) {
  await fase(a, { t: 'cfg', cfg: { write: false } }, (s) => !s.cfg.write);
  await fase(a, { t: 'kind', kind: 'provavel' }, (s) => s.kind === 'provavel');
  await fase(a, { t: 'start' }, (s) => s.phase === 'likely');
}

test('entrar no meio: joga na hora, e quem já estava não perde nada', async () => {
  const { a, todos, sai } = await mesa(3), [, b, c] = todos;
  await entra(a, 'bola');
  manda(a, 'bola', { n: bex(a).n }); // sozinho: a bola volta
  await a.espera(() => ultimo(a, 'bola').toques === 1);
  await entra(b, 'bola');
  assert.equal(ultimo(b, 'bola').toques, 1);
  assert.equal(bex(b).com, eu(a), 'a bola não muda de mão porque alguém chegou');
  await a.espera(() => ids(a, 'bola').length === 2);
  await c.espera(() => ids(c, 'bola').length === 2); // quem só olha vê quem está jogando
  assert.deepEqual(ids(c, 'bola'), de(a, b));
  assert.equal(ultimo(c, 'bola'), undefined, 'o estado só vai para quem está no joguinho');
  manda(a, 'bola', { n: bex(a).n });
  await b.espera(() => bex(b).com === eu(b));
  assert.equal(ultimo(b, 'bola').toques, 2);
  await sai();
});

test('sair ou perder a conexão não trava: a bola passa para outro', async () => {
  const { a, todos, sai } = await mesa(3), [, b, c] = todos;
  for (const q of todos) await entra(q, 'bola');
  assert.equal((await com(todos)), a);
  a.manda({ t: 'esp', do: 'sai', k: 'bola' });
  const resta = [b, c];
  await b.espera(() => [eu(b), eu(c)].includes(bex(b).com));
  const dono = await com(resta), outro = resta.find((q) => q !== dono);
  assert.equal(ultimo(outro, 'bola').caiu, null);
  await dono.sai(); // caiu a conexão
  await outro.espera(() => bex(outro).com === eu(outro), 1000);
  await outro.espera(() => ids(outro, 'bola').length === 1);
  await sai();
});

test('quem reconecta volta fora do joguinho e vê quem está jogando', async () => {
  const { a, todos, m, sai } = await mesa(2), b = todos[1];
  await entra(a, 'bola');
  await entra(b, 'bola');
  await b.espera(() => ids(b, 'bola').length === 2);
  const id = eu(b);
  await b.sai();
  await a.espera(() => ids(a, 'bola').length === 1);
  const volta = await m.entra('Pessoa 1', a.code);
  await passou(volta);
  assert.equal(eu(volta), id);
  // o celular zera a lista no hello: só vale o que chega depois dele
  const ola = volta.msgs.findLastIndex((x) => x.t === 'hello');
  assert.ok(volta.msgs.slice(ola).some((x) => x.t === 'esp' && x.gente));
  assert.deepEqual(ids(volta, 'bola'), de(a));
  await volta.sai();
  await sai();
});

test('sozinho funciona: a bola volta, cai e recomeça', async () => {
  const { a, sai } = await mesa(1);
  await entra(a, 'bola');
  const primeira = bex(a);
  assert.equal(primeira.com, eu(a));
  assert.equal(primeira.dur, 2500);
  manda(a, 'bola', { n: primeira.n });
  await a.espera(() => bex(a).n > primeira.n);
  assert.equal(bex(a).com, eu(a));
  assert.ok(bex(a).dur < 2500, 'cada toque encurta o tempo');
  await a.espera(() => ultimo(a, 'bola').caiu, 4000);
  assert.partialDeepStrictEqual(ultimo(a, 'bola').caiu, { quem: eu(a), toques: 1 });
  assert.equal(ultimo(a, 'bola').recorde, 1);
  await a.espera(() => !ultimo(a, 'bola').caiu && bex(a).com === eu(a), 4000);
  assert.equal(ultimo(a, 'bola').toques, 0);
  assert.equal(ultimo(a, 'bola').recorde, 1);
  await sai();
});

test('o tempo da bola para em 0,9 s, e o servidor dá uma folga de rede', async () => {
  const { a, sai } = await mesa(1);
  await entra(a, 'bola');
  for (let i = 0; i < 18; i++) {
    const { n } = bex(a);
    manda(a, 'bola', { n });
    await a.espera(() => bex(a).n > n);
    if (i % 8 === 7) await dorme(1000); // o freio é de 12 por segundo
  }
  const { n, dur } = bex(a);
  assert.equal(dur, 900);
  await dorme(1050); // já passou o tempo da tela, ainda não o da folga
  manda(a, 'bola', { n });
  await a.espera(() => bex(a).n > n);
  assert.equal(ultimo(a, 'bola').caiu, null);
  await sai();
});

test('na partida, só quem chegou depois pode jogar', async () => {
  const { a, todos, m, sai } = await mesa(3), [, b] = todos;
  await partida(a);
  const d = await m.entra('Depois', a.code);
  await entra(d, 'bola');
  a.manda({ t: 'esp', do: 'entra', k: 'bola' });
  b.manda({ t: 'esp', do: 'entra', k: 'cara' });
  await passou(a);
  await passou(b);
  assert.equal(ultimo(a, 'bola'), undefined);
  assert.equal(ultimo(b, 'cara'), undefined);
  assert.deepEqual(ids(d, 'bola'), de(d));
  assert.equal(gente(a), undefined, 'quem está jogando a partida nem fica sabendo');
  // a rodada seguinte puxa quem esperava: o joguinho dela fecha
  await fase(a, { t: 'force' }, (s) => s.phase === 'tally');
  await fase(a, { t: 'next' }, (s) => s.phase === 'likely');
  assert.equal(espera().relogios(), 0);
  await d.sai();
  await sai();
});

test('a partida começa: o joguinho fecha para quem entrou nela e continua para quem ficou de fora', async () => {
  const { a, todos, sai } = await mesa(5), [, b, , , cafe] = todos;
  await fase(a, { t: 'kind', kind: 'cidade' }, (s) => s.kind === 'cidade');
  await fase(a, { t: 'cafe', id: eu(cafe) }, (s) => s.players.some((p) => p.cafe));
  for (const q of [a, b, cafe]) await entra(q, 'bola');
  await cafe.espera(() => ids(cafe, 'bola').length === 3);
  await fase(a, { t: 'start' }, (s) => s.phase === 'reveal');
  await cafe.espera(() => ids(cafe, 'bola').length === 1 && bex(cafe).com === eu(cafe));
  assert.deepEqual(ids(cafe, 'bola'), de(cafe));
  const { n } = bex(cafe), antes = a.msgs.filter((x) => x.t === 'esp').length;
  manda(cafe, 'bola', { n });
  await cafe.espera(() => bex(cafe).n > n);
  manda(a, 'bola', { n: bex(cafe).n });
  await passou(a);
  assert.equal(a.msgs.filter((x) => x.t === 'esp').length, antes);
  await sai();
});

test('posto na partida andando (Quem Sou Eu?): o joguinho fecha, e de volta ao lobby pode de novo', async () => {
  const { a, m, sai } = await mesa(3);
  await fase(a, { t: 'cfg', cfg: { write: false } }, (s) => !s.cfg.write);
  await fase(a, { t: 'kind', kind: 'quemsou' }, (s) => s.kind === 'quemsou');
  await fase(a, { t: 'start' }, (s) => s.phase === 'play');
  const d = await m.entra('Depois', a.code);
  await entra(d, 'bola');
  await a.espera((c) => c.st.entra?.ids.includes(eu(d)));
  a.manda({ t: 'poe', id: eu(d), modo: a.st.entra.modo });
  await d.espera(() => d.st.players.find((p) => p.id === eu(d)).playing);
  await passou(d);
  assert.equal(espera().relogios(), 0);
  await fase(a, { t: 'lobby' }, (s) => s.phase === 'lobby');
  await entra(d, 'bola');
  await a.espera(() => ids(a, 'bola').length === 1);
  await d.sai();
  await sai();
});

test('dois joguinhos abertos ao mesmo tempo não se misturam, e cada pessoa fica em um só', async () => {
  const { a, todos, sai } = await mesa(3), [, b, c] = todos;
  await entra(a, 'bola');
  await entra(b, 'cara');
  await c.espera(() => ids(c, 'bola').length === 1 && ids(c, 'cara').length === 1);
  assert.equal(ultimo(a, 'cara'), undefined);
  assert.equal(ultimo(b, 'bola'), undefined);
  await entra(a, 'cara'); // trocou de joguinho
  await c.espera(() => ids(c, 'cara').length === 2);
  assert.deepEqual(ids(c, 'bola'), []);
  await sai();
});

test('nada muda no placar, na retrospectiva nem na cópia da sala', async () => {
  const { a, todos, sai } = await mesa(3), [, b] = todos;
  await dorme(1300); // a cópia da sala e o salvamento da entrada já saíram
  const conta = () => todos.map((c) => c.msgs.filter((x) => x.t === 'state' || x.t === 'save').length);
  const antes = conta(), disco = () => [fs.readFileSync(process.env.DATA_FILE, 'utf8'), fs.statSync(process.env.DATA_FILE).mtimeMs], salvo = disco();
  await entra(a, 'bola');
  await entra(b, 'bola');
  manda(a, 'bola', { n: bex(a).n });
  await b.espera(() => ultimo(b, 'bola').toques === 1);
  a.manda({ t: 'esp', do: 'sai', k: 'bola' });
  b.manda({ t: 'esp', do: 'sai', k: 'bola' });
  await dorme(1300);
  assert.deepEqual(conta(), antes);
  assert.deepEqual(disco(), salvo);
  await sai();
});

test('último sai: nenhum relógio fica rodando, e o recorde fica na sala', async () => {
  const { a, todos, sai } = await mesa(2), b = todos[1];
  await entra(a, 'bola');
  manda(a, 'bola', { n: bex(a).n });
  await a.espera(() => ultimo(a, 'bola').toques === 1);
  await entra(b, 'cara');
  assert.ok(espera().relogios() > 0);
  a.manda({ t: 'esp', do: 'sai', k: 'bola' });
  await passou(a);
  await b.sai();
  await dorme(50);
  assert.equal(espera().relogios(), 0);
  await entra(a, 'bola');
  assert.deepEqual([ultimo(a, 'bola').recorde, ultimo(a, 'bola').toques], [1, 0]);
  a.manda({ t: 'leave' }); // a sala acaba com o joguinho aberto
  await a.espera(() => a.msgs.some((x) => x.t === 'gone'));
  assert.equal(espera().relogios(), 0);
  await sai();
});

// o boneco de fora da mesa serve a qualquer um: é o que os dois disputam
async function furo(c, serve) {
  await c.espera(() => ultimo(c, 'cara')?.furos.some((f) => f && serve(f)), 8000);
  const furos = ultimo(c, 'cara').furos, i = furos.findIndex((f) => f && serve(f));
  return { i, ...furos[i] };
}
const pontos = (c, q) => ultimo(c, 'cara').placar.find((x) => x.id === eu(q)).pts;

test('Pega a Cara: dois tocam no mesmo boneco, só o primeiro ganha', async () => {
  const { a, todos, sai } = await mesa(2), b = todos[1];
  await entra(a, 'cara');
  await entra(b, 'cara');
  assert.equal(ultimo(a, 'cara').furos.length, 9);
  const f = await furo(b, (f) => f.id !== eu(a) && f.id !== eu(b));
  await a.espera(() => ultimo(a, 'cara').furos[f.i]?.n === f.n);
  manda(a, 'cara', { i: f.i, n: f.n });
  manda(b, 'cara', { i: f.i, n: f.n });
  await a.espera(() => ultimo(a, 'cara').golpe?.n === f.n);
  await passou(b);
  await passou(a);
  assert.equal(pontos(a, a) + pontos(a, b), 1);
  assert.equal(ultimo(a, 'cara').furos[f.i], null);
  assert.equal(ultimo(a, 'cara').golpe.pts, 1);
  await sai();
});

test('Pega a Cara: tocar no próprio boneco tira 1, uma vez só, e sozinho também dá para jogar', async (t) => {
  const { a, sai } = await mesa(1);
  t.mock.method(require('crypto'), 'randomInt', () => 0); // sorteio viciado: o próprio boneco sai primeiro, no buraco 0
  await entra(a, 'cara');
  const meu = await furo(a, (f) => f.id === eu(a));
  manda(a, 'cara', { i: meu.i, n: meu.n });
  manda(a, 'cara', { i: meu.i, n: meu.n });
  await a.espera(() => ultimo(a, 'cara').golpe?.n === meu.n);
  await passou(a);
  assert.equal(pontos(a, a), -1);
  const outro = await furo(a, (f) => f.id !== eu(a));
  manda(a, 'cara', { i: outro.i, n: outro.n });
  await a.espera(() => pontos(a, a) === 0);
  await sai();
});

test('mensagem estranha ou em excesso é ignorada sem derrubar a sala', async () => {
  const { a, sai } = await mesa(1);
  for (const k of ['__proto__', 'constructor', 'toString', 'nada', 3, null, undefined, ['bola'], { a: 1 }, 'x'.repeat(5000)]) {
    for (const oque of ['entra', 'sai', 'joga', '__proto__', 7]) a.manda({ t: 'esp', do: oque, k });
  }
  await passou(a);
  await dorme(1100);
  assert.equal(a.msgs.some((x) => x.t === 'error' || x.t === 'esp'), false);
  await entra(a, 'bola');
  await entra(a, 'cara');
  await entra(a, 'bola');
  const { n } = bex(a);
  for (const v of [NaN, -1, 1e99, '1', [n], { n }, 'x'.repeat(9000), undefined]) manda(a, 'bola', { n: v, id: 'outro', __proto__: { n } });
  await dorme(1100);
  await entra(a, 'cara');
  for (const i of [-1, 9, 1.5, '0', '__proto__', 'length', null]) manda(a, 'cara', { i, n: 'n' });
  await passou(a);
  await dorme(1100);
  const desde = a.msgs.length;
  for (let i = 0; i < 80; i++) a.manda({ t: 'esp', do: 'entra', k: 'cara' });
  await passou(a);
  const respostas = a.msgs.slice(desde).filter((x) => x.t === 'esp' && x.furos && x.golpe === null).length;
  assert.ok(respostas >= 1 && respostas <= 16, `${respostas} respostas a 80 pedidos num segundo`);
  assert.equal(a.msgs.some((x) => x.t === 'error'), false);
  assert.equal(a.st.players[0].score, 0);
  await sai();
});

/* ---------- sem servidor: a sala é de mentira e o relógio anda à mão ---------- */
let salas = 0;
function bancada(t, n) {
  t.mock.timers.enable({ apis: ['setTimeout', 'Date'] });
  const r = { code: 'T' + ++salas, phase: 'lobby', players: Array.from({ length: n }, (_, i) => ({ id: 'p' + i })) };
  const caixa = {}, envia = (id, msg) => { if (msg.k) (caixa[id] ||= []).push(msg); };
  const fala = (id, k, o) => espera().trata(r, { id }, { k, ...o }, envia);
  t.after(() => espera().apaga(r.code));
  return {
    r, caixa,
    anda: (ms) => { for (let i = 0; i < ms; i += 100) t.mock.timers.tick(100); }, // aos poucos, para os relógios se encadearem
    entra: (k, ...quem) => quem.forEach((id) => fala(id, k, { do: 'entra' })),
    todos: (k) => r.players.forEach((p) => fala(p.id, k, { do: 'entra' })),
    joga: (id, k, o) => fala(id, k, { do: 'joga', ...o }),
    sai: (id, k) => fala(id, k, { do: 'sai' }),
    ve: (id) => caixa[id]?.at(-1),
  };
}
const donos = (v) => v.baloes.map((b) => b.com);

test('tocar na bexiga que não está com você não vale', (t) => {
  const m = bancada(t, 2);
  m.todos('bola');
  const [b] = m.ve('p0').baloes;
  m.joga('p1', 'bola', { n: b.n });
  assert.equal(m.ve('p0').toques, 0);
  assert.deepEqual(m.ve('p0').baloes, [b]);
});

test('toque atrasado não vale no lançamento seguinte', (t) => {
  const m = bancada(t, 1);
  m.todos('bola');
  const { n } = m.ve('p0').baloes[0];
  m.joga('p0', 'bola', { n });
  m.joga('p0', 'bola', { n });
  assert.equal(m.ve('p0').toques, 1);
});

test('toque em boneco antigo não acerta o novo do mesmo buraco', (t) => {
  const m = bancada(t, 1);
  t.mock.method(require('crypto'), 'randomInt', () => 0);
  m.todos('cara');
  const velho = m.ve('p0').furos[0];
  m.anda(1500 + 300 + 600 * 2); // o primeiro some e outro sai do mesmo buraco
  const novo = m.ve('p0').furos[0];
  assert.ok(novo && novo.n !== velho.n);
  m.joga('p0', 'cara', { i: 0, n: velho.n });
  assert.equal(m.ve('p0').golpe, null);
  assert.equal(m.ve('p0').placar[0].pts, 0);
});

test('a sala acaba: os relógios dos joguinhos param', (t) => {
  const m = bancada(t, 2);
  m.entra('bola', 'p0');
  m.entra('cara', 'p1');
  const antes = m.caixa.p0.length + m.caixa.p1.length;
  espera().apaga(m.r.code);
  m.anda(60000);
  assert.equal(m.caixa.p0.length + m.caixa.p1.length, antes);
});

test('com a retrospectiva na tela, ninguém joga', (t) => {
  const m = bancada(t, 2);
  m.entra('bola', 'p0');
  m.r.rew = { i: 0 };
  espera().confere(m.r);
  const antes = m.caixa.p0.length;
  m.anda(60000);
  assert.equal(m.caixa.p0.length, antes, 'o joguinho fechou');
  m.entra('bola', 'p1');
  assert.equal(m.ve('p1'), undefined);
});

test('mesa grande: uma bexiga até 3 pessoas, duas até 12, três acima, cada uma com alguém diferente', (t) => {
  const m = bancada(t, 13), ids = m.r.players.map((p) => p.id);
  for (let i = 0; i < 13; i++) {
    m.entra('bola', ids[i]);
    const v = m.ve('p0'), quantas = i + 1 > 12 ? 3 : i + 1 > 3 ? 2 : 1;
    assert.equal(v.baloes.length, quantas, `${i + 1} pessoas`);
    assert.equal(new Set(donos(v)).size, quantas);
  }
  for (let i = 0; i < 40; i++) { // quem já está com uma não recebe outra
    const [b] = m.ve('p0').baloes;
    m.joga(b.com, 'bola', { n: b.n });
    assert.equal(new Set(donos(m.ve('p0'))).size, 3);
    assert.ok(!donos(m.ve('p0')).includes(b.com), 'não volta para quem tocou');
  }
});

test('mesa grande: se uma bexiga cai, a rodada acaba e as outras somem', (t) => {
  const m = bancada(t, 7);
  m.todos('bola');
  assert.equal(m.ve('p0').baloes.length, 2);
  m.anda(2500 + 300);
  assert.deepEqual(m.ve('p0').baloes, []);
  assert.ok(m.ve('p0').caiu);
  m.anda(2000);
  assert.equal(m.ve('p0').caiu, null);
  assert.equal(m.ve('p0').baloes.length, 2);
});

test('mesa grande que esvazia volta a ter uma bexiga só', (t) => {
  const m = bancada(t, 7);
  m.todos('bola');
  for (const id of ['p6', 'p5', 'p4', 'p3']) m.sai(id, 'bola');
  for (const b of m.ve('p0').baloes) m.joga(b.com, 'bola', { n: b.n });
  assert.equal(m.ve('p0').baloes.length, 1);
});

test('"Recorde da sala!" só quando bate, não quando empata', (t) => {
  const m = bancada(t, 1);
  m.todos('bola');
  const rodada = (toques) => {
    for (let i = 0; i < toques; i++) m.joga('p0', 'bola', { n: m.ve('p0').baloes[0].n });
    m.anda(2500 + 300);
    const { caiu } = m.ve('p0');
    m.anda(2000);
    return caiu.bateu;
  };
  assert.equal(rodada(2), true);
  assert.equal(rodada(2), false);
  assert.equal(rodada(3), true);
  assert.equal(rodada(0), false);
});

test('Pega a Cara: quem saiu da sala não aparece no resultado', (t) => {
  const m = bancada(t, 2);
  t.mock.method(require('crypto'), 'randomInt', () => 0);
  m.todos('cara');
  const pega = (id) => { // o primeiro boneco na tela que não é o dele
    const furos = m.ve('p0').furos, i = furos.findIndex((f) => f && f.id !== id);
    m.joga(id, 'cara', { i, n: furos[i].n });
  };
  m.anda(600); // um boneco de cada na tela
  pega('p1');
  pega('p0');
  m.r.players.splice(1, 1);
  espera().confere(m.r);
  m.anda(45000);
  assert.deepEqual(m.ve('p0').ultima.top, [{ id: 'p0', pts: 1 }]);
});

/* ---------- Dedo Rápido ---------- */
// sorteio no mínimo: o verde sai aos 2 s
function corrida(t, n) {
  const m = bancada(t, n);
  t.mock.method(require('crypto'), 'randomInt', () => 0);
  return m;
}
const responde = (m, id, o) => m.joga(id, 'dedo', { n: m.ve(id).n, ...o });

test('Dedo Rápido: o aviso de verde só sai na hora, e a visão não conta quando será', (t) => {
  const m = corrida(t, 2);
  m.todos('dedo');
  assert.equal(m.ve('p0').fase, 'espera');
  assert.deepEqual(Object.keys(m.ve('p0')).sort(), ['bateu', 'dentro', 'fase', 'k', 'meu', 'n', 'recorde', 'subiu', 't', 'top']);
  const antes = m.caixa.p0.length;
  m.anda(1900);
  assert.equal(m.caixa.p0.length, antes);
  m.anda(100);
  assert.equal(m.ve('p0').fase, 'ja');
});

test('Dedo Rápido: tocar antes queima, e tempo impossível não vale', (t) => {
  const m = corrida(t, 4);
  m.todos('dedo');
  responde(m, 'p0', { cedo: true });
  assert.equal(m.ve('p0').meu, 'queimou');
  responde(m, 'p1', { ms: 250 }); // o verde ainda nem saiu
  assert.equal(m.ve('p1').meu, 'queimou');
  m.anda(2000);
  responde(m, 'p0', { ms: 200 }); // uma vez por rodada
  responde(m, 'p2', { ms: 79 });
  responde(m, 'p3', { ms: 3001 });
  assert.equal(m.ve('p0').fase, 'fim', 'todos responderam: não espera o prazo');
  assert.deepEqual(m.ve('p0').top, []);
  assert.deepEqual(['p2', 'p3'].map((id) => m.ve(id).meu), ['queimou', 'queimou']);
});

test('Dedo Rápido: mensagem de outra rodada, sem tempo ou com tempo que não é número não gasta a vez', (t) => {
  const m = corrida(t, 2);
  m.todos('dedo');
  m.anda(2000);
  for (const o of [{}, { ms: '200' }, { ms: null }, { ms: 200, n: 99 }]) m.joga('p0', 'dedo', { n: m.ve('p0').n, ...o });
  assert.equal(m.ve('p0').meu, null);
  responde(m, 'p0', { ms: 200 });
  assert.equal(m.ve('p0').meu, 200);
});

test('Dedo Rápido: quem entra no meio pega a rodada seguinte', (t) => {
  const m = corrida(t, 2);
  m.entra('dedo', 'p0');
  m.anda(2000);
  m.entra('dedo', 'p1');
  assert.equal(m.ve('p1').dentro, false);
  responde(m, 'p1', { ms: 100 });
  assert.equal(m.ve('p1').meu, null);
  responde(m, 'p0', { ms: 300 });
  m.anda(3000);
  assert.deepEqual([m.ve('p1').fase, m.ve('p1').dentro], ['espera', true]);
});

test('Dedo Rápido: quem chega no vermelho já joga esta rodada', (t) => {
  const m = corrida(t, 2);
  m.entra('dedo', 'p0');
  m.anda(500);
  m.entra('dedo', 'p1');
  assert.equal(m.ve('p1').dentro, true);
});

test('Dedo Rápido: mostra os três mais rápidos por 3 s; recorde só quando bate; quem saiu da sala some', (t) => {
  const m = corrida(t, 4);
  m.todos('dedo');
  const rodada = (tempos) => {
    m.anda(2000);
    tempos.forEach((ms, i) => responde(m, 'p' + i, { ms }));
    return m.ve('p0');
  };
  let v = rodada([400, 200, 300, 500]);
  assert.deepEqual(v.top, [{ id: 'p1', ms: 200 }, { id: 'p2', ms: 300 }, { id: 'p0', ms: 400 }]);
  assert.deepEqual([v.bateu, v.recorde], [true, 200]);
  m.anda(3000);
  assert.equal(m.ve('p0').fase, 'espera');
  assert.equal(m.ve('p0').top, null);
  v = rodada([200, 900, 900, 900]);
  assert.deepEqual([v.bateu, v.recorde], [false, 200]);
  m.r.players.splice(0 + 1, 1);
  espera().confere(m.r);
  assert.ok(m.ve('p0').top.every((x) => x.id !== 'p1'));
});

test('Dedo Rápido: sair não trava a rodada, e ninguém tocando ela acaba sozinha', (t) => {
  const m = corrida(t, 3);
  m.todos('dedo');
  m.anda(2000);
  responde(m, 'p0', { ms: 300 });
  responde(m, 'p1', { ms: 310 });
  assert.equal(m.ve('p0').fase, 'ja');
  m.sai('p2', 'dedo');
  assert.equal(m.ve('p0').fase, 'fim');
  m.anda(3000 + 2000 + 3300);
  assert.equal(m.ve('p0').fase, 'fim', 'rodada sem ninguém tocar também fecha');
});

/* ---------- Pares da Mesa ---------- */
const vira = (m, id, i) => m.joga(id, 'pares', { n: m.ve(id).n, i });
const carta = (m, i) => m.ve('p0').cartas[i];
// vira de duas em duas até saber o que há embaixo de cada uma
function decora(m) {
  const baralho = [];
  for (let i = 0; i < 20; i += 2) {
    for (const k of [i, i + 1]) { vira(m, 'p0', k); baralho[k] = carta(m, k).d; }
    m.anda(1000);
  }
  return baralho;
}

test('Pares: a carta fechada chega ao celular sem dizer qual é', (t) => {
  const m = bancada(t, 2);
  m.todos('pares');
  assert.deepEqual(m.ve('p0').cartas, Array(20).fill(null));
  vira(m, 'p0', 3);
  const v = m.ve('p1');
  assert.deepEqual(v.cartas.map((c, i) => (c ? i : null)).filter((i) => i !== null), [3]);
  assert.equal(v.cartas[3].vez, 'p0');
  assert.deepEqual(Object.keys(v).sort(), ['cartas', 'fim', 'k', 'n', 'placar', 't'], 'nada além do que está virado para cima');
});

test('Pares: são dez desenhos, dois de cada', (t) => {
  const m = bancada(t, 1);
  m.todos('pares');
  const baralho = decora(m);
  assert.deepEqual(baralho.slice().sort((a, b) => a - b), Array.from({ length: 20 }, (_, i) => i >> 1));
});

test('Pares: carta que outro está virando não muda de dono', (t) => {
  const m = bancada(t, 2);
  m.todos('pares');
  vira(m, 'p0', 0);
  vira(m, 'p1', 0);
  assert.equal(carta(m, 0).vez, 'p0');
  vira(m, 'p1', 1);
  assert.equal(carta(m, 1).vez, 'p1', 'cada um com o seu par de viradas');
});

test('Pares: par certo fica com quem achou; par errado volta, e até lá ninguém vira a terceira', (t) => {
  const m = bancada(t, 2);
  m.todos('pares');
  const baralho = decora(m), livres = () => m.ve('p0').cartas.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0);
  const [i] = livres(), par = livres().find((j) => j !== i && baralho[j] === baralho[i]), outra = livres().find((j) => baralho[j] !== baralho[i]);
  vira(m, 'p1', i);
  vira(m, 'p1', outra);
  vira(m, 'p1', par);
  assert.equal(carta(m, par), null);
  m.anda(1000);
  assert.deepEqual([carta(m, i), carta(m, outra)], [null, null]);
  vira(m, 'p1', i);
  vira(m, 'p1', par);
  assert.deepEqual([carta(m, i).dono, carta(m, par).dono], ['p1', 'p1']);
  vira(m, 'p0', i);
  assert.equal(carta(m, i).vez, undefined, 'carta achada não vira de novo');
});

test('Pares: quem sai com uma carta virada solta a carta, e carta largada também volta', (t) => {
  const m = bancada(t, 3);
  m.todos('pares');
  vira(m, 'p1', 4);
  vira(m, 'p2', 5);
  m.sai('p1', 'pares');
  assert.equal(carta(m, 4), null);
  assert.equal(carta(m, 5).vez, 'p2');
  m.anda(8000);
  assert.equal(carta(m, 5), null);
});

test('Pares: acabou, mostra quem achou mais e embaralha de novo em 4 s; toque do jogo anterior não vale', (t) => {
  const m = bancada(t, 2);
  m.todos('pares');
  const baralho = decora(m), n = m.ve('p0').n;
  for (let i = 0; i < 20; i++) {
    if (carta(m, i)) continue;
    const par = baralho.findIndex((d, j) => j !== i && d === baralho[i]);
    vira(m, 'p1', i);
    vira(m, 'p1', par);
  }
  assert.equal(m.ve('p0').fim, true);
  assert.equal(m.ve('p0').placar.reduce((s, p) => s + p.pares, 0), 10);
  m.anda(4000);
  assert.deepEqual([m.ve('p0').fim, m.ve('p0').n, m.ve('p0').cartas.filter(Boolean).length], [false, n + 1, 0]);
  m.joga('p0', 'pares', { n, i: 0 });
  assert.equal(carta(m, 0), null);
});

/* ---------- Rabisco da Mesa ---------- */
const risca = (m, id, s, p, o = {}) => m.joga(id, 'rabisco', { f: 0, c: 1, l: [[s, p]], ...o });
const folha = (m, id) => m.caixa[id].findLast((x) => x.tracos).tracos;

test('Rabisco: os outros veem o traço enquanto ele é feito, e quem entra vê o que já foi desenhado', (t) => {
  const m = bancada(t, 3);
  m.entra('rabisco', 'p0', 'p1');
  risca(m, 'p0', 7, [0.1, 0.2, 0.3, 0.4]);
  assert.deepEqual(m.ve('p1').mais, [{ de: 'p0', s: 7, c: 0, p: [0.1, 0.2, 0.3, 0.4] }]);
  risca(m, 'p0', 7, [0.5, 0.6]); // o resto do mesmo traço
  assert.deepEqual(m.ve('p1').mais[0].p, [0.5, 0.6]);
  m.entra('rabisco', 'p2');
  assert.deepEqual(folha(m, 'p2'), [{ de: 'p0', s: 7, c: 0, p: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6] }]);
});

test('Rabisco: traço gigante ou fora da folha é cortado', (t) => {
  const m = bancada(t, 2);
  m.entra('rabisco', 'p0');
  const le = () => { m.sai('p1', 'rabisco'); m.entra('rabisco', 'p1'); return folha(m, 'p1'); };
  risca(m, 'p0', 1, [-5, 0.5, 2, 1e99, NaN, 0.5, 0.5, null, '0.1', 0.1, Infinity, 0, 0.123456, 0.5, 0.9]);
  assert.deepEqual(le()[0].p, [0, 0.5, 1, 1, 0.123, 0.5]);
  for (const l of [null, 'x', 7, [[1]], [['a', [0, 0]]], [[-1, [0, 0]]], [[2, 'aaaa']], [null]]) m.joga('p0', 'rabisco', { f: 0, c: 1, l });
  assert.equal(le().length, 1);
  risca(m, 'p0', 3, Array(100000).fill(0.5));
  assert.ok(le()[1].p.length <= 240, 'uma mensagem não traz um traço sem fim');
  for (let i = 0; i < 20; i++) risca(m, 'p0', 3, Array(240).fill(0.5));
  assert.equal(le()[1].p.length, 1200, 'um traço para de crescer');
  risca(m, 'p0', 4, [0, 0], { c: 99 });
  assert.equal(le()[2].c, 0, 'a cor quem dá é o servidor');
});

test('Rabisco: no máximo 400 traços e um teto de pontos, saindo os mais antigos', (t) => {
  const m = bancada(t, 1);
  m.entra('rabisco', 'p0');
  for (let s = 0; s < 400; s++) risca(m, 'p0', s, [0, 0]);
  assert.equal(m.ve('p0').sai, 0);
  risca(m, 'p0', 400, [0, 0]);
  assert.equal(m.ve('p0').sai, 1, 'o celular sabe quantos tirar');
  m.sai('p0', 'rabisco');
  m.entra('rabisco', 'p0');
  assert.equal(m.ve('p0').tracos.length, 0, 'o último sai: a folha vai junto');
  for (let s = 0; s < 30; s++) for (let i = 0; i < 5; i++) risca(m, 'p0', s, Array(240).fill(0.5), { f: 0 });
  m.entra('rabisco', 'p0');
  const total = m.ve('p0').tracos.reduce((n, q) => n + q.p.length / 2, 0);
  assert.ok(total <= 12000 && m.ve('p0').tracos[0].s > 0, String(total));
});

test('Rabisco: folha nova apaga para todos, e traço da folha velha não volta', (t) => {
  const m = bancada(t, 2);
  m.todos('rabisco');
  risca(m, 'p0', 1, [0.5, 0.5]);
  m.joga('p1', 'rabisco', { f: 0, limpa: true });
  assert.deepEqual([m.ve('p0').f, m.ve('p0').tracos], [1, []]);
  risca(m, 'p0', 1, [0.5, 0.5]); // ainda ia a caminho
  m.joga('p0', 'rabisco', { f: 0, limpa: true });
  assert.deepEqual([m.ve('p0').f, m.ve('p0').tracos], [1, []]);
});

test('Rabisco: cada pessoa tem a sua tinta, sem repetir enquanto houver cor livre', (t) => {
  const m = bancada(t, 20), ids = m.r.players.map((p) => p.id);
  m.todos('rabisco');
  const tintas = () => { m.sai('p19', 'rabisco'); m.entra('rabisco', 'p19'); return m.ve('p19').tintas; };
  let de = tintas();
  assert.equal(new Set(ids.slice(0, 8).map((i) => de[i] % 8)).size, 8, 'oito cores diferentes antes de repetir');
  assert.ok(ids.slice(0, 8).every((i) => de[i] < 8), 'as oito primeiras com traço cheio');
  assert.equal(new Set(Object.values(de)).size, 20, 'quem repete a cor muda o traço');
  risca(m, 'p3', 1, [0, 0], { c: de.p0 });
  assert.equal(m.ve('p0').mais[0].c, de.p3, 'ninguém desenha com a tinta de outro');
  m.sai('p2', 'rabisco');
  assert.equal(m.ve('p0').tintas.p2, undefined, 'saiu: sai da lista');
  m.entra('rabisco', 'p2');
  assert.equal(m.ve('p0').tintas.p2, de.p2, 'quem volta pega a mesma, se ainda estiver livre');
});

test('Rabisco: a folha inteira vai só para quem entra; os outros recebem a lista de gente', (t) => {
  const m = bancada(t, 3);
  m.entra('rabisco', 'p0');
  risca(m, 'p0', 1, [0.5, 0.5]);
  m.entra('rabisco', 'p1');
  assert.deepEqual(Object.keys(m.ve('p0')).sort(), ['k', 't', 'tintas']);
  assert.deepEqual(Object.keys(m.ve('p0').tintas), ['p0', 'p1']);
  assert.equal(m.ve('p1').tracos.length, 1);
  m.sai('p1', 'rabisco');
  assert.deepEqual(Object.keys(m.ve('p0')).sort(), ['k', 't', 'tintas']);
  assert.deepEqual(Object.keys(m.ve('p0').tintas), ['p0']);
});

test('Rabisco: uma ideia no alto da folha, outra a cada folha nova', (t) => {
  const m = bancada(t, 1);
  m.entra('rabisco', 'p0');
  const vistas = new Set();
  for (let f = 0; f < 24; f++) {
    const { ideia } = m.ve('p0');
    assert.ok(ideia.length > 5 && ideia.length <= 40, ideia);
    vistas.add(ideia);
    m.joga('p0', 'rabisco', { f, limpa: true });
  }
  assert.equal(vistas.size, 24);
});

test('Rabisco: ninguém mexe no traço de outra pessoa com o mesmo número', (t) => {
  const m = bancada(t, 2);
  m.todos('rabisco');
  risca(m, 'p0', 5, [0.1, 0.1]);
  risca(m, 'p1', 5, [0.9, 0.9]);
  m.sai('p1', 'rabisco');
  m.entra('rabisco', 'p1');
  assert.deepEqual(m.ve('p1').tracos.map((q) => [q.de, q.s, q.p]), [['p0', 5, [0.1, 0.1]], ['p1', 5, [0.9, 0.9]]]);
});

test('Rabisco: lotes que a rede atrasou passam juntos, mas a média continua em 12 por segundo', (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const ws = {}, lote = { do: 'joga', k: 'rabisco' };
  const passam = (n) => Array.from({ length: n }, () => espera().freio(ws, lote)).filter(Boolean).length;
  assert.equal(passam(30), 30, 'quase 4 segundos de lotes presos');
  assert.ok(passam(200) <= 6);
  let total = 0;
  for (let i = 0; i < 100; i++) { t.mock.timers.tick(100); total += passam(5); }
  assert.ok(total >= 115 && total <= 121, String(total));
  t.mock.timers.tick(3600e3);
  assert.equal(passam(200), 36, 'a folga não acumula sem fim');
});

/* ---------- o lado do celular ---------- */
// roda public/espera.js fora do navegador, só para as contas que não dependem de tela
function celular(nomes, mais) {
  const solto = { addEventListener() {}, append() {}, setAttribute() {} };
  const ctx = require('vm').createContext({
    document: { createElement: () => ({ ...solto }), body: solto, addEventListener() {} }, calm: { matches: true },
    HAIR: Array(8).fill(''), HUES: Array(6).fill(''), ...mais,
  });
  return require('vm').runInContext(`${fs.readFileSync(require.resolve('../public/espera.js'), 'utf8')}\n;({ ${nomes} })`, ctx);
}

test('Pega a Cara: Penetra nunca tem a roupa nem o cabelo de quem está na sala, nem o verde do campo', () => {
  const { jgPenetras } = celular('jgPenetras');
  for (let n = 1; n <= 3; n++) for (let t = 0; t < 200; t++) {
    const sorte = (m) => Math.floor(Math.random() * m);
    const sala = Array.from({ length: n }, () => [sorte(6), sorte(8), sorte(4), sorte(6)]);
    const penetras = jgPenetras(sala).slice(0, 4 - n).map((lk) => [...lk].map(Number));
    assert.equal(penetras.length, 4 - n);
    for (const [, cabelo, , roupa] of penetras) {
      assert.ok(cabelo < 8 && roupa < 6 && roupa !== 5, `${cabelo} ${roupa}`);
      assert.ok(sala.every((v) => v[1] !== cabelo && v[3] !== roupa), JSON.stringify({ sala, penetras }));
    }
  }
});

test('Não Deixa Cair: de 4 a 6, duas bexigas que caem mais devagar, e dá para jogar', (t) => {
  for (const n of [4, 5, 6]) {
    const m = bancada(t, n);
    m.todos('bola');
    assert.equal(m.ve('p0').baloes.length, 2, `${n} pessoas`);
    for (const b of m.ve('p0').baloes) m.joga(b.com, 'bola', { n: b.n });
    assert.deepEqual(m.ve('p0').baloes.map((b) => b.dur).sort(), [2900, 3000], `${n} pessoas`);
    // gente distraída: cada uma leva 1,3 s para tocar, e nada cai em 60 toques
    const vista = new Map();
    for (let ms = 0; m.ve('p0').toques < 60 && ms < 100000; ms += 100) {
      for (const b of m.ve('p0').baloes) {
        if (!vista.has(b.n)) vista.set(b.n, ms);
        else if (ms - vista.get(b.n) >= 1300) m.joga(b.com, 'bola', { n: b.n });
      }
      m.anda(100);
      assert.equal(m.ve('p0').caiu, null, `${n} pessoas, ${m.ve('p0').toques} toques`);
    }
    assert.ok(m.ve('p0').toques >= 60);
    assert.ok(Math.min(...m.ve('p0').baloes.map((b) => b.dur)) >= 1500);
    m.r.players.forEach((p) => m.sai(p.id, 'bola'));
    t.mock.timers.reset();
  }
});

test('Dedo Rápido: quem melhora o próprio tempo ganha destaque, mesmo sem ganhar', (t) => {
  const m = corrida(t, 2);
  m.todos('dedo');
  const rodada = (a, b) => {
    m.anda(2000);
    responde(m, 'p0', { ms: a });
    responde(m, 'p1', { ms: b });
    const v = m.ve('p0');
    m.anda(3000);
    return v.subiu;
  };
  assert.deepEqual(rodada(200, 900), [], 'o primeiro tempo não é melhora');
  assert.deepEqual(rodada(250, 600), ['p1']);
  assert.deepEqual(rodada(210, 700), [], 'piorou ou só chegou perto');
  assert.deepEqual(rodada(190, 500), ['p0', 'p1']);
  m.sai('p0', 'dedo');
  m.sai('p1', 'dedo');
  m.todos('dedo');
  assert.deepEqual(rodada(180, 900), ['p0'], 'o melhor tempo fica na sala');
});

test('Dedo Rápido: tempo em segundos com vírgula e um apelido por faixa', () => {
  const { jgSeg, jgApelido } = celular('jgSeg, jgApelido');
  assert.deepEqual([80, 310, 1500, 3000].map(jgSeg), ['0,08 s', '0,31 s', '1,50 s', '3,00 s']);
  assert.deepEqual([80, 249, 250, 349, 350, 499, 500, 3000].map(jgApelido), ['Raio', 'Raio', 'Ligeiro', 'Ligeiro', 'Tranquilo', 'Tranquilo', 'Tartaruga', 'Tartaruga']);
});

test('no Cidade Dorme o celular não vibra com os joguinhos', () => {
  const vibrou = [], S = { st: { kind: 'cidade', phase: 'night' } };
  const { jgVibra } = celular('jgVibra', { S, buzz: (v) => vibrou.push(v) });
  jgVibra(12);
  S.st = { kind: 'impostor', phase: 'lobby' };
  jgVibra(35);
  assert.deepEqual(vibrou, [35]);
});
