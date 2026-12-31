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

// o sorteio e o "Jogar" têm que concordar: o que sai, começa; o que não sai, é recusado
test('o que o sorteio oferece é exatamente o que dá para começar com 2, 3, 4, 7 e 20 pessoas, com e sem Crianças', async () => {
  const m = await abre();
  const grande = await mesa(20, m);
  const todosOsJogos = await sorteados(grande.a, 600);
  assert.equal(todosOsJogos.size, 34); // com 20 cabem todos: se entrar jogo novo, este número sobe junto
  await grande.sai();
  for (const n of [2, 3, 4, 7, 20]) {
    const { a, sai } = await mesa(n, m);
    for (const criancas of [false, true]) {
      await manda(a, { t: 'cfg', cfg: { packs: [criancas ? 'criancas' : 'geral'] } }, (s) => s.cfg.packs.includes('criancas') === criancas);
      const saiu = n === 2 ? new Set([await sorteia(a)]) : await sorteados(a, n === 3 ? 300 : 500);
      for (const kind of todosOsJogos) {
        const onde = `${kind} com ${n} pessoas${criancas ? ' e Crianças' : ''}`;
        const erro = await comeca(a, kind);
        if (saiu.has(kind)) assert.equal(erro, '', `${onde}: saiu no sorteio e foi recusado`);
        else if (criancas && kind === 'contatinho' && n >= 3) assert.equal(erro, '', `${onde}: fica fora só do sorteio`);
        else assert.notEqual(erro, '', `${onde}: dá para começar e não saiu no sorteio`);
      }
      assert.equal(saiu.has('contatinho'), !criancas && n >= 3, `Contatinho com ${n} pessoas, Crianças ${criancas}`);
    }
    await sai();
  }
});

test('com dois times de espiões, o Infiltrado pede 6', async () => {
  const { a, sai } = await mesa(4);
  await manda(a, { t: 'cfg', cfg: { times2: true } }, (s) => s.cfg.times2);
  assert.equal((await sorteados(a, 400)).has('infiltrado'), false);
  assert.match(await comeca(a, 'infiltrado'), /pelo menos 6/);
  await sai();
});
