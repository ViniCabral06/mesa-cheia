'use strict';
/* Sortear (e depois votar) o próximo jogo. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { abre } = require('./mesa');

const QUATRO_OU_MAIS = ['cidade', 'agentes', 'proibida', 'tempos', 'infiltrado', 'mimica', 'tribunal', 'maria', 'dupla', 'traco', 'crime', 'surpresa'];

// mesa com n celulares; o primeiro comanda
async function mesa(n, m) {
  const a = await (m ||= await abre()).entra('Ana'), todos = [a];
  for (let i = 1; i < n; i++) todos.push(await m.entra('Pessoa ' + i, a.code));
  await a.espera((c) => c.st.players.length === n);
  return { a, todos, m, sai: () => Promise.all(todos.map((c) => c.sai())) };
}

// manda algo como quem comanda e devolve a recusa, se houver; "pronto" diz como fica o estado quando dá certo
async function manda(a, msg, pronto) {
  const desde = a.msgs.length, recusa = () => a.msgs.slice(desde).find((x) => x.t === 'error');
  a.manda(msg);
  await a.espera((c) => recusa() || (c.msgs.slice(desde).some((x) => x.t === 'state') && pronto(c.st)));
  return recusa()?.text || '';
}

async function sorteia(a) {
  const antes = a.st.sorteio?.id;
  assert.equal(await manda(a, { t: 'sorteia' }, (s) => s.sorteio && s.sorteio.id !== antes), '');
  assert.equal(a.st.sorteio.kind, a.st.kind);
  return a.st.kind;
}

async function sorteados(a, vezes) {
  const saiu = new Set();
  for (let i = 0; i < vezes; i++) saiu.add(await sorteia(a));
  return saiu;
}

// começa o jogo escolhido e volta para o lobby; devolve a recusa, se houver
async function comeca(a, kind) {
  assert.equal(await manda(a, { t: 'kind', kind }, (s) => s.kind === kind), '');
  const erro = await manda(a, { t: 'start' }, (s) => s.phase !== 'lobby');
  if (a.st.phase !== 'lobby') assert.equal(await manda(a, { t: 'lobby' }, (s) => s.phase === 'lobby'), '');
  return erro;
}

test('com 3 pessoas nunca sai jogo de 4 ou mais', async () => {
  const { a, sai } = await mesa(3);
  const saiu = await sorteados(a, 200);
  assert.deepEqual([...saiu].filter((k) => QUATRO_OU_MAIS.includes(k)), []);
  await sai();
});

test('não repete o jogo que já estava escolhido', async () => {
  const { a, sai } = await mesa(3);
  for (let i = 0; i < 50; i++) {
    const antes = a.st.kind;
    assert.notEqual(await sorteia(a), antes);
  }
  await sai();
});

test('com 2 pessoas só cabe o Golpe, mesmo que ele já esteja escolhido', async () => {
  const { a, sai } = await mesa(2);
  assert.equal(await sorteia(a), 'golpe');
  assert.equal(await sorteia(a), 'golpe');
  await sai();
});

test('só quem comanda sorteia', async () => {
  const { a, todos, sai } = await mesa(3), b = todos[1], antes = a.st.kind;
  b.manda({ t: 'sorteia' });
  await b.espera((c) => c.msgs.some((x) => x.t === 'error'));
  assert.equal(b.st.kind, antes);
  assert.equal(b.st.sorteio, null);
  await sai();
});

test('sozinho na sala, avisa em vez de sortear', async () => {
  const { a, sai } = await mesa(1);
  assert.equal(await manda(a, { t: 'sorteia' }, () => false), 'Precisa de mais gente para sortear.');
  assert.equal(a.st.kind, 'impostor');
  await sai();
});

test('todos na sala veem o mesmo sorteio, sem o jogo começar, e voltar ao lobby o esquece', async () => {
  const { a, todos, sai } = await mesa(3);
  await sorteia(a);
  for (const c of todos.slice(1)) await c.espera(() => c.st.sorteio?.id === a.st.sorteio.id);
  for (const c of todos) assert.deepEqual([c.st.phase, c.st.kind], ['lobby', a.st.sorteio.kind]);
  await manda(a, { t: 'start' }, (s) => s.phase !== 'lobby');
  await manda(a, { t: 'lobby' }, (s) => s.phase === 'lobby');
  assert.equal(a.st.sorteio, null);
  await sai();
});

test('quem está fora do ar não conta, e café com leite não conta no Cidade Dorme', async () => {
  const { a, todos, sai } = await mesa(4);
  await todos[3].sai();
  await a.espera((c) => c.st.players.filter((p) => p.on).length === 3);
  assert.deepEqual([...await sorteados(a, 200)].filter((k) => QUATRO_OU_MAIS.includes(k)), []);
  await sai();
  const outra = await mesa(4);
  await manda(outra.a, { t: 'cafe', id: outra.todos[1].st.me }, (s) => s.players.some((p) => p.cafe));
  const saiu = await sorteados(outra.a, 300);
  assert.equal(saiu.has('cidade'), false);
  assert.equal(saiu.has('mimica'), true);
  await outra.sai();
});

// o sorteio e o "Jogar" têm que concordar: o que cabe, começa; o que não cabe, é recusado
test('o que o sorteio oferece é exatamente o que dá para começar com 2, 3, 4, 7 e 20 pessoas, com e sem Crianças', async () => {
  const m = await abre(), { jogos, cabem } = require('../server.js');
  for (const n of [2, 3, 4, 7, 20]) {
    const { a, sai } = await mesa(n, m);
    for (const criancas of [false, true]) {
      await manda(a, { t: 'cfg', cfg: { packs: [criancas ? 'criancas' : 'geral'] } }, (s) => s.cfg.packs.includes('criancas') === criancas);
      const cabe = cabem(a.code);
      if (n === 20 && !criancas) assert.deepEqual(cabe, jogos.filter((k) => !['nalata', 'fio'].includes(k))); // com 20 cabem todos, até os que entrarem depois. Só o Na Lata (12) e o Corte o Fio (6) têm teto
      for (let i = 0; i < 5; i++) assert.ok(cabe.includes(await sorteia(a)), 'o sorteio saiu do que cabe');
      for (const kind of jogos) {
        const onde = `${kind} com ${n} pessoas${criancas ? ' e Crianças' : ''}`;
        const erro = await comeca(a, kind);
        if (cabe.includes(kind)) assert.equal(erro, '', `${onde}: cabe no sorteio e foi recusado`);
        else if (criancas && kind === 'contatinho' && n >= 3) assert.equal(erro, '', `${onde}: fica fora só do sorteio`);
        else assert.notEqual(erro, '', `${onde}: dá para começar e não cabe no sorteio`);
      }
      assert.equal(cabe.includes('contatinho'), !criancas && n >= 3, `Contatinho com ${n} pessoas, Crianças ${criancas}`);
    }
    await sai();
  }
});

test('sortear no meio de uma partida não muda o jogo', async () => {
  const { a, sai } = await mesa(3);
  await manda(a, { t: 'kind', kind: 'provavel' }, (s) => s.kind === 'provavel');
  await manda(a, { t: 'start' }, (s) => s.phase !== 'lobby');
  for (let i = 0; i < 5; i++) a.manda({ t: 'sorteia' });
  await manda(a, { t: 'lobby' }, (s) => s.phase === 'lobby'); // as mensagens chegam em ordem: os sorteios já passaram
  assert.equal(a.st.kind, 'provavel');
  assert.equal(a.st.sorteio, null);
  assert.equal(a.msgs.some((x) => x.t === 'state' && x.kind !== 'provavel' && x.phase !== 'lobby'), false);
  await sai();
});

// cada um escreve, e quem explica vai acertando as cartas até o pódio
async function ateOPodio(a, todos) {
  for (const [i, c] of todos.entries()) c.manda({ t: 'words', words: Array.from({ length: c.st.cfg.words }, (_, k) => `carta ${i} ${k}`) });
  await a.espera((c) => c.st.phase !== 'writing'); // com todos prontos o jogo começa sozinho
  while (a.st.phase !== 'final') {
    const { turno, phase, n, who } = a.st, q = todos.find((c) => c.st.me === who);
    await q.espera((c) => c.st.phase === phase && c.st.turno === turno && c.st.n === n);
    q.manda(phase === 'vai' ? { t: 'valendo' } : { t: 'carta', v: 'sim', at: n });
    await a.espera((c) => c.st.phase !== phase || c.st.turno !== turno || c.st.n !== n);
  }
}

test('jogar de novo respeita o mínimo do jogo, não só o da sala', async () => {
  const { a, todos, sai } = await mesa(4);
  await manda(a, { t: 'kind', kind: 'tempos' }, (s) => s.kind === 'tempos');
  assert.equal(await manda(a, { t: 'start' }, (s) => s.phase === 'writing'), '');
  await ateOPodio(a, todos);
  todos[3].manda({ t: 'leave' });
  await a.espera((c) => c.st.players.length === 3);
  assert.equal(await manda(a, { t: 'again' }, (s) => s.phase !== 'final'), 'Precisa de pelo menos 4 pessoas.');
  assert.equal(a.st.phase, 'final');
  await sai();
});

test('com dois times de espiões, o Infiltrado pede 6', async () => {
  const { a, sai } = await mesa(4);
  await manda(a, { t: 'cfg', cfg: { times2: true } }, (s) => s.cfg.times2);
  assert.equal((await sorteados(a, 400)).has('infiltrado'), false);
  assert.match(await comeca(a, 'infiltrado'), /pelo menos 6/);
  await sai();
});

/* ---------- votar no próximo ---------- */

// uma partida curtinha de Mais Provável (ou de outro jogo) até o pódio
async function podio(a, kind = 'provavel') {
  await manda(a, { t: 'lobby' }, (s) => s.phase === 'lobby');
  await manda(a, { t: 'cfg', cfg: { write: false } }, (s) => !s.cfg.write);
  await manda(a, { t: 'kind', kind }, (s) => s.kind === kind);
  await manda(a, { t: 'start' }, (s) => s.phase !== 'lobby');
  for (let i = 0; a.st.phase !== 'final'; i++) { // segue sem esperar ninguém e encerra assim que der
    assert.ok(i < 20, `${kind} não chegou ao pódio, parou em ${a.st.phase}`);
    const antes = a.msgs.length;
    a.manda({ t: 'force' }); a.manda({ t: 'finish' });
    await a.espera((c) => c.msgs.length >= antes + 2);
  }
}

// vota e espera o voto aparecer para quem votou
async function vota(c, kind) {
  c.manda({ t: 'voto', kind });
  await c.espera(() => c.st.prox?.votos[c.st.me] === kind);
}
const prox = (a) => manda(a, { t: 'prox' }, (s) => s.phase === 'lobby');

test('no pódio há até quatro opções, e a primeira é o jogo que acabou', async () => {
  const { a, todos, sai } = await mesa(3), { cabem } = require('../server.js');
  await podio(a);
  const { ops, votos } = a.st.prox;
  assert.equal(ops.length, 4);
  assert.equal(ops[0], 'provavel');
  assert.equal(new Set(ops).size, 4);
  assert.deepEqual(ops.filter((k) => !cabem(a.code).includes(k)), []);
  assert.deepEqual(votos, {});
  for (const c of todos) { await c.espera(() => c.st.phase === 'final'); assert.deepEqual(c.st.prox, a.st.prox); }
  await sai();
});

// com duas pessoas no ar só o Golpe cabe: sem sorteio no meio, o resultado é um só
test('as opções que acompanham o jogo que acabou são só as que cabem em quem está na sala', async () => {
  const { a, todos, sai } = await mesa(3);
  await manda(a, { t: 'cfg', cfg: { write: false } }, (s) => !s.cfg.write);
  await manda(a, { t: 'kind', kind: 'provavel' }, (s) => s.kind === 'provavel');
  await manda(a, { t: 'start' }, (s) => s.phase !== 'lobby');
  await todos[2].sai();
  await a.espera(() => a.st.players.some((p) => !p.on));
  await manda(a, { t: 'force' }, (s) => s.phase !== 'likely');
  await manda(a, { t: 'finish' }, (s) => s.phase === 'final');
  assert.deepEqual(a.st.prox.ops, ['provavel', 'golpe']);
  await sai();
});

test('as opções dão preferência ao que ainda não saiu na noite', async () => {
  const { a, sai } = await mesa(3);
  await podio(a, 'nunca');
  for (let i = 0; i < 20; i++) {
    await podio(a);
    assert.equal(a.st.prox.ops.includes('nunca'), false);
  }
  await sai();
});

test('voto troca, e kind fora das opções é ignorado', async () => {
  const { a, todos, sai } = await mesa(3), b = todos[1];
  await podio(a);
  await b.espera(() => b.st.phase === 'final');
  const [um, dois] = b.st.prox.ops;
  await vota(b, um);
  await vota(b, dois);
  await vota(b, um);
  for (const kind of ['cidade-que-nao-existe', '__proto__', 'constructor', 'toString', undefined, 3, ['provavel']]) b.manda({ t: 'voto', kind });
  // nada de voto bom depois, que esconderia o ruim: a troca de visual só serve para saber que as de cima já passaram
  b.manda({ t: 'look', lk: '0000' });
  await a.espera(() => a.st.players.some((p) => p.id === b.st.me && p.lk === '0000'));
  assert.deepEqual(a.st.prox.votos, { [b.st.me]: um });
  assert.equal(b.msgs.some((x) => x.t === 'error'), false);
  await sai();
});

test('vence o mais votado: vai para o lobby com ele escolhido', async () => {
  const { a, todos, sai } = await mesa(3);
  await podio(a);
  for (const c of todos) await c.espera(() => c.st.phase === 'final');
  const [um, dois] = a.st.prox.ops.slice(1);
  await vota(a, um);
  await vota(todos[1], dois);
  await vota(todos[2], dois);
  assert.equal(await prox(a), '');
  assert.deepEqual([a.st.phase, a.st.kind, a.st.notice.kind], ['lobby', dois, dois]);
  assert.equal(a.st.prox, undefined);
  await sai();
});

test('empate: sai um dos empatados', async () => {
  const { a, todos, sai } = await mesa(3), saiu = new Set();
  for (let i = 0; i < 30; i++) {
    await podio(a);
    const [, um, dois] = a.st.prox.ops;
    for (const [c, k] of [[a, um], [todos[1], dois]]) { await c.espera(() => c.st.phase === 'final' && c.st.prox.ops.includes(k)); await vota(c, k); }
    await a.espera(() => Object.keys(a.st.prox.votos).length === 2);
    assert.equal(await prox(a), '');
    assert.ok([um, dois].includes(a.st.kind), `saiu ${a.st.kind}, fora do empate`);
    saiu.add(a.st.kind === um ? 'primeiro' : 'segundo');
    for (const c of todos) await c.espera(() => c.st.phase === 'lobby');
  }
  assert.equal(saiu.size, 2, 'o desempate tem que sortear');
  await sai();
});

test('ninguém votou: avisa e continua no pódio', async () => {
  const { a, sai } = await mesa(3);
  await podio(a);
  assert.equal(await prox(a), 'Ninguém votou ainda.');
  assert.equal(a.st.phase, 'final');
  await sai();
});

test('voto de quem saiu ou foi removido não conta', async () => {
  const { a, todos, sai } = await mesa(5), [, b, c, d] = todos;
  await podio(a);
  for (const q of todos) await q.espera(() => q.st.phase === 'final');
  const [um, dois] = a.st.prox.ops;
  await vota(b, um);
  await vota(c, dois);
  await vota(d, dois);
  c.manda({ t: 'leave' });
  a.manda({ t: 'kick', id: d.st.me });
  await a.espera(() => a.st.players.length === 3);
  assert.deepEqual(a.st.prox.votos, { [b.st.me]: um });
  assert.equal(await prox(a), '');
  assert.equal(a.st.kind, um); // o voto de quem foi embora daria a vitória ao outro
  await sai();
});

test('o mais votado deixou de caber: vai ao lobby assim mesmo, sem travar', async () => {
  const { a, todos, sai } = await mesa(4);
  await podio(a, 'mimica'); // pede 4, e o jogo que acabou é sempre uma das opções
  assert.equal(a.st.prox.ops[0], 'mimica');
  await vota(a, 'mimica');
  todos[3].manda({ t: 'leave' });
  await a.espera(() => a.st.players.length === 3);
  assert.equal(await prox(a), '');
  assert.deepEqual([a.st.phase, a.st.kind], ['lobby', 'mimica']);
  assert.match(await manda(a, { t: 'start' }, (s) => s.phase !== 'lobby'), /pelo menos 4/);
  await sai();
});

test('convidado não fecha a votação', async () => {
  const { a, todos, sai } = await mesa(3), b = todos[1];
  await podio(a);
  await b.espera(() => b.st.phase === 'final');
  await vota(b, b.st.prox.ops[1]);
  b.manda({ t: 'prox' });
  await b.espera(() => b.msgs.some((x) => x.t === 'error'));
  assert.equal(b.st.phase, 'final');
  await sai();
});

test('votação só existe no pódio: cada partida começa do zero', async () => {
  const { a, sai } = await mesa(3);
  await podio(a);
  await vota(a, 'provavel');
  await manda(a, { t: 'again' }, (s) => s.phase !== 'final');
  assert.equal(a.st.prox, undefined);
  a.manda({ t: 'voto', kind: 'provavel' });
  await manda(a, { t: 'force' }, (s) => s.phase !== 'likely');
  await manda(a, { t: 'finish' }, (s) => s.phase === 'final');
  assert.deepEqual(a.st.prox.votos, {});
  await sai();
});
