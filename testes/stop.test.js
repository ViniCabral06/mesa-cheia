'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { sozinho } = require('./jogo');
const { abre } = require('./mesa');
const { comeca } = require('../jogos/stop');
const { GRUPOS, TODAS, PRONTAS } = require('../acervo/stop');

const norma = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/* ---------- a biblioteca e a escolha ---------- */
test('a biblioteca tem pelo menos 150 categorias, sem repetir, de até 28 letras', () => {
  const l = GRUPOS.flatMap((g) => g.l.map((o) => o.t));
  assert.ok(l.length >= 150, `só ${l.length}`);
  assert.equal(new Set(l.map(norma)).size, l.length);
  for (const t of l) assert.ok([...t].length <= 28, t);
  for (const g of GRUPOS) { assert.match(g.k, /^[a-z]+$/); assert.ok(g.l.length >= 10, g.nome); }
  assert.ok(GRUPOS.at(-1).l.every((o) => o.adult));
  for (const k in PRONTAS) { assert.equal(new Set(PRONTAS[k]).size, 8, k); for (const t of PRONTAS[k]) assert.ok(TODAS.has(t) && !TODAS.get(t).adult, `${k}: ${t}`); }
});

test('Crianças marcado: nenhuma adulta aparece na visão nem entra pela ação', () => {
  const j = sozinho('stop', 3, { packs: ['criancas'], stopN: 4 });
  assert.ok(!JSON.stringify(j.ve('a')).includes('Coisa de motel'));
  assert.ok(!j.ve('a').estante.some((g) => g.k === 'adultas'));
  for (const i of j.ids) j.faz(i, 'sto_marca', { l: ['Coisa de motel', 'Animal'], nova: 'coisa de MOTEL' });
  assert.notEqual(j.r.phase, 'sto_escolhe');
  assert.ok(!j.r.stopVale.includes('Coisa de motel'));
  assert.ok(sozinho('stop', 3, { packs: ['adultos'] }).ve('a').estante.some((g) => g.k === 'adultas'));
  const h = sozinho('stop', 3, { packs: ['criancas'], stopQuem: 'host', stopCats: ['Coisa de motel', 'Animal'] });
  assert.ok(!h.r.stopVale.includes('Coisa de motel'));
});

test('cada um marca as suas, e entram as mais marcadas', () => {
  const j = sozinho('stop', 4, { stopN: 4 }); // cada um marca 2
  assert.equal(j.r.phase, 'sto_escolhe');
  assert.equal(j.ve('a').cota, 2);
  j.faz('a', 'sto_marca', { l: ['Animal', 'Cor'] }); j.faz('b', 'sto_marca', { l: ['Animal', 'Fruta'] });
  j.faz('c', 'sto_marca', { l: ['Animal', 'Fruta'] }); j.faz('d', 'sto_marca', { l: ['Cor', 'Doce'] });
  assert.deepEqual([...j.r.stopVale].sort(), ['Animal', 'Cor', 'Doce', 'Fruta']);
  assert.notEqual(j.r.phase, 'sto_escolhe');
  const [um] = j.ve('a').cats; // a mais pedida vem primeiro, com quem pediu
  assert.equal(um.t, 'Animal'); assert.deepEqual(um.by, ['a', 'b', 'c']);
});

test('pedidos demais: ficam as mais marcadas e o tamanho certo', () => {
  const j = sozinho('stop', 5, { stopN: 4 }), l = [...TODAS.keys()].filter((t) => t !== 'Animal');
  j.ids.forEach((i, n) => j.faz(i, 'sto_marca', { l: ['Animal', l[n]] }));
  assert.equal(j.r.stopVale.length, 4);
  assert.equal(j.r.stopVale[0], 'Animal');
});

test('ninguém marca mais do que a cota, e marcar nada é recusado', () => {
  const j = sozinho('stop', 4, { stopN: 4 });
  assert.match(j.faz('a', 'sto_marca', { l: ['Categoria que não existe'] }), /pelo menos uma/);
  assert.match(j.faz('a', 'sto_marca', { l: 'Animal' }), /pelo menos uma/);
  j.faz('a', 'sto_marca', { l: ['Animal', 'Animal', 'Cor', 'Fruta', 'Doce'] });
  assert.deepEqual(j.ve('a').meu, ['Animal', 'Cor']);
  j.faz('b', 'sto_marca', { l: ['Animal', 'Cor'], nova: 'Coisa do Beto' }); // a inventada ocupa uma das vagas
  assert.deepEqual(j.ve('b').meu, ['Coisa do Beto', 'Animal']);
});

test('ninguém marcou: entra o conjunto Clássico', () => {
  const j = sozinho('stop', 3);
  j.passa();
  assert.deepEqual([...j.r.stopVale].sort(), [...PRONTAS.classico].sort());
  const g = sozinho('stop', 3, { stopN: 12 }); g.passa();
  assert.equal(new Set(g.r.stopVale).size, 12);
});

test('categoria inventada passa pela limpeza e não repete uma da biblioteca', () => {
  const j = sozinho('stop', 3, { stopN: 4 });
  j.faz('a', 'sto_marca', { l: [], nova: ' animal ' });
  assert.deepEqual(j.ve('a').meu, ['Animal']);
  j.faz('b', 'sto_marca', { l: ['Cor'], nova: `  coisa   do ${'x'.repeat(60)}` });
  assert.match(j.ve('b').meu[0], /^Coisa do x+$/); assert.equal([...j.ve('b').meu[0]].length, 28);
  j.faz('c', 'sto_marca', { l: [], nova: 'cóisa do ' + 'x'.repeat(60) }); // a mesma, escrita de outro jeito
  assert.equal(j.r.stopVale.filter((t) => /oisa do x/.test(t)).length, 1);
});

test('modo de quem comanda pula a escolha e usa a lista dos Ajustes', () => {
  const j = sozinho('stop', 3, { stopQuem: 'host', stopCats: ['Animal', 'Doce', 'Cor'], stopNossas: ['Coisa da tia Lu', ' fruta '] });
  assert.notEqual(j.r.phase, 'sto_escolhe');
  assert.deepEqual(j.r.stopVale, ['Animal', 'Doce', 'Cor', 'Fruta', 'Coisa da tia Lu']);
  const p = sozinho('stop', 3, { stopQuem: 'host', stopCats: ['Doce'] }); // lista curta: o Clássico completa até 4
  assert.equal(p.r.stopVale.length, 4); assert.equal(p.r.stopVale[0], 'Doce');
});

test('ajuste inválido é ignorado', () => {
  const j = sozinho('stop', 3), set = (c, atual = {}) => j.m.setCfg(atual, c);
  assert.deepEqual(set({ stopCats: ['Animal', 'Não existe', 'Animal', 7] }).stopCats, ['Animal']);
  assert.equal(set({ stopN: 99 }).stopN, 12); assert.equal(set({ stopN: 1 }).stopN, 4); assert.equal(set({ stopN: 'x' }).stopN, 8);
  assert.equal(set({ stopQuem: 'eu' }).stopQuem, 'mesa'); assert.equal(set({ stopLetras: 'zz' }).stopLetras, 'faceis');
  assert.equal(set({ stopTempo: 7 }).stopTempo, 90); assert.equal(set({ stopTempo: 0 }).stopTempo, 0);
  assert.deepEqual(set({ stopNossas: 'Animal' }).stopNossas, []);
  assert.deepEqual(set({ stopCats: 'Animal' }, { stopCats: ['Cor'] }).stopCats, ['Cor']);
  const muitas = set({ stopCats: [...TODAS.keys()], stopNossas: ['Uma nossa'] });
  assert.ok(muitas.stopCats.length + muitas.stopNossas.length <= 12);
  assert.ok(muitas.stopNossas.includes('Uma nossa'));
});

test('alguém sai na escolha: o pedido dela some, e a mesa não trava', () => {
  const j = sozinho('stop', 4, { stopN: 4 });
  j.faz('d', 'sto_marca', { l: ['Doce'] });
  for (const i of ['a', 'b', 'c']) if (i !== 'c') j.faz(i, 'sto_marca', { l: ['Animal'] });
  assert.equal(j.m.leave(j.r, 'd'), true);
  j.faz('c', 'sto_marca', { l: ['Animal'] });
  assert.notEqual(j.r.phase, 'sto_escolhe');
  assert.ok(!j.r.stopVale.includes('Doce'));
});

test('na sala, só quem comanda recebe a estante', () => {
  const j = sozinho('stop', 3); j.r.phase = 'lobby'; j.r.r = null;
  assert.ok(j.m.sala(j.r, { id: 'a' }).estante.length === 8);
  assert.equal(j.m.sala(j.r, { id: 'b' }).estante, undefined);
});

/* ---------- a rodada ---------- */
const ate = (j, fase, fn) => { for (let n = 0; j.r.phase !== fase; n++) { assert.ok(n < 60, `parou em ${j.r.phase}, e não em ${fase}`); fn(); } };
const stop = (n, cats, cfg = {}) => { // já na hora de escrever, com a letra C e só estas categorias
  const j = sozinho('stop', n, { stopQuem: 'host', stopCats: ['Animal', 'Cor', 'Fruta', 'Comida'], ...cfg });
  j.r.stopVale = cats || ['Animal', 'Cor', 'Fruta', 'Comida'];
  ate(j, 'sto_escreve', () => j.passa());
  j.r.r.letra = 'C';
  return j;
};
const confere = (n, cats, resp, quem = 'a') => { // resp: { a: ['Cobra', …] }; quem grita, e os outros entregam
  const j = stop(n, cats);
  for (const i in resp) if (i !== quem) j.faz(i, 'sto_rasc', { l: resp[i] });
  j.r.r.resp[quem] = resp[quem]; j.r.r.gritou = quem; j.r.r.trava = true;
  j.passa();
  assert.equal(j.r.phase, 'sto_confere');
  return j;
};
const ateOFim = (j, i = 'a') => ate(j, 'sto_fim', () => j.faz(i, 'sto_segue', { c: j.ve(i).c }));

test('começa com a letra: acento, artigo e maiúscula', () => {
  for (const [t, l] of [['água', 'A'], ['Ônibus', 'O'], ['a banana', 'B'], ['A Ana', 'A'], ['  casa', 'C'], ['“casa”', 'C'], ['Um', 'U'], ['çedilha', 'C']]) assert.ok(comeca(t, l), t);
  assert.ok(!comeca('Banana', 'C')); assert.ok(!comeca('A banana', 'A')); assert.ok(!comeca('', 'A')); assert.ok(!comeca('🍕', 'A'));
});

test('a letra não repete até acabarem todas, e K, W e Y nunca saem', () => {
  for (const [stopLetras, n] of [['faceis', 18], ['todas', 23]]) {
    const j = sozinho('stop', 3, { stopQuem: 'host', stopLetras }), l = [];
    for (let i = 0; i < n * 2; i++) { ate(j, 'sto_letra', () => j.passa()); l.push(j.ve('a').letra); j.m.start.stop(j.r, j.r.players, j.ids); }
    assert.equal(new Set(l.slice(0, n)).size, n); assert.equal(new Set(l).size, n);
    assert.ok(!l.some((x) => 'KWY'.includes(x)));
    assert.equal(l.some((x) => 'HQUXZ'.includes(x)), stopLetras === 'todas');
  }
});

test('Stop com vazios demais ou letra errada é recusado e ninguém trava', () => {
  const oito = PRONTAS.classico, cheio = (vazios) => oito.map((_, i) => i < vazios ? '' : `Coisa ${i}`), j = stop(3, oito);
  assert.match(j.faz('a', 'sto_grita', { l: cheio(3) }), /[Pp]reencha/);
  assert.match(j.faz('a', 'sto_grita', { l: ['Banana', ...cheio(0).slice(1)] }), /“Banana” não começa com C/);
  const v = stop(3); v.r.r.letra = 'A'; assert.match(v.faz('a', 'sto_grita', { l: ['A banana', 'Azul', 'Amora', 'Arroz'] }), /artigo não conta/);
  assert.match(j.faz('b', 'sto_grita', {}), /[Pp]reencha/);
  assert.equal(j.r.phase, 'sto_escreve'); assert.ok(!j.ve('b').trava);
  assert.equal(j.ve('a').vazios, 2);
  assert.equal(j.faz('a', 'sto_grita', { l: cheio(2) }), undefined);
  assert.ok(j.ve('b').trava); assert.equal(j.ve('b').gritou, 'a');
});

test('gritaram Stop: vale o rascunho de quem não terminou', () => {
  const j = stop(3);
  j.faz('b', 'sto_rasc', { l: ['Cachorro', '', 'Caju'] });
  j.faz('a', 'sto_grita', { l: ['Cobra', 'Cinza', 'Caqui', 'Canja'] });
  j.faz('c', 'sto_grita', { l: ['Cabra'] }); // o que o celular tinha na hora
  assert.equal(j.r.phase, 'sto_escreve');
  j.passa();
  assert.equal(j.r.phase, 'sto_confere');
  assert.deepEqual(j.ve('a').grupos.map((g) => g.t).sort(), ['Cabra', 'Cachorro', 'Cobra']);
});

test('todos entregaram: a conferência começa sem esperar o relógio', () => {
  const j = stop(3);
  for (const i of j.ids) j.faz(i, 'sto_grita', { l: ['Cobra', 'Cinza', 'Caqui', 'Canja'] });
  assert.equal(j.r.phase, 'sto_confere');
});

test('o tempo acabou: primeiro trava, depois confere, e ninguém gritou', () => {
  const j = stop(3);
  j.faz('b', 'sto_rasc', { l: ['Cobra'] });
  j.passa(); assert.equal(j.r.phase, 'sto_escreve'); assert.ok(j.ve('a').trava); assert.equal(j.ve('a').gritou, null);
  j.passa(); assert.equal(j.r.phase, 'sto_confere');
});

test('resposta final já enviada não muda com rascunho atrasado', () => {
  const j = stop(3);
  j.faz('a', 'sto_grita', { l: ['Cobra', 'Cinza', 'Caqui', 'Canja'] });
  j.faz('b', 'sto_rasc', { l: ['Cab'] }); // saiu antes do grito e chegou depois: ainda não é a final
  assert.ok(!j.m.done(j.r, 'b'));
  j.faz('b', 'sto_grita', { l: ['Cabra'] });
  j.faz('b', 'sto_rasc', { l: ['Cab'] }); j.faz('b', 'sto_grita', { l: ['Cavalo'] });
  j.passa();
  assert.equal(j.ve('a').grupos.find((g) => g.by.includes('b')).t, 'Cabra');
});

test('rascunho de outra letra, comprido ou quebrado não estraga nada', () => {
  const j = stop(3);
  j.faz('a', 'sto_rasc', { le: 'B', l: ['Bode'] }); assert.deepEqual(j.ve('a').meu, ['', '', '', '']);
  j.faz('a', 'sto_rasc', { l: ['C'.repeat(90), 7, null, 'Caju', 'sobra', 'sobra'] });
  assert.deepEqual(j.ve('a').meu, ['C'.repeat(30), '', '', 'Caju']);
  j.faz('a', 'sto_rasc', { l: 'Cobra' }); j.faz('a', 'sto_rasc', {});
  assert.equal(j.ve('a').meu.length, 4);
});

test('15 sozinho, 10 diferente, 5 repetida, 0 riscada', () => {
  const j = confere(4, ['Animal', 'Cor', 'Fruta'], {
    a: ['Cobra', 'Cinza', 'Caju'], b: ['Cabra', '', 'Caju'], c: ['Cobra', '', 'Cereja'], d: ['', 'Azul', 'Caqui'],
  });
  j.faz('a', 'sto_segue', { c: 0 }); j.faz('a', 'sto_segue', { c: 1 });
  const caqui = j.ve('a').grupos.find((g) => g.t === 'Caqui');
  for (const i of ['a', 'b']) j.faz(i, 'sto_nega', { c: 2, i: 'd' });
  assert.ok(caqui); ateOFim(j);
  // a: 5 + 15 + 5; b: 10 + 0 + 5; c: 5 + 0 + 10; d: 0 + 0 (letra errada) + 0 (riscada)
  assert.deepEqual(j.r.r.delta, { a: 25, b: 15, c: 15, d: 0 });
  assert.deepEqual(j.ve('b').fichas.a.map((o) => o.p), [5, 15, 5]);
});

test('"Coxinhas" e "coxinha" contam como repetida', () => {
  const j = confere(3, ['Comida'], { a: ['Coxinhas'], b: ['coxinha'], c: ['Canja'] });
  assert.equal(j.ve('a').grupos.length, 2);
  ateOFim(j); assert.deepEqual(j.r.r.delta, { a: 5, b: 5, c: 10 });
});

test('quem comanda junta as que são a mesma coisa, e pode desfazer', () => {
  const j = confere(3, ['Animal'], { a: ['Cachorro'], b: ['Cão'], c: ['Cobra'] }), k = (t) => j.ve('a').grupos.find((g) => g.t === t).k;
  const [x, y] = [k('Cachorro'), k('Cão')];
  j.faz('b', 'sto_junta', { a: x, b: y }); assert.equal(j.ve('a').grupos.length, 3); // só quem comanda
  j.faz('a', 'sto_junta', { a: x, b: y }); assert.equal(j.ve('b').grupos.length, 2); assert.ok(j.ve('a').juntou);
  j.faz('a', 'sto_separa'); assert.equal(j.ve('b').grupos.length, 3);
  j.faz('a', 'sto_junta', { a: x, b: y }); j.faz('a', 'sto_junta', { a: x, b: x }); j.faz('a', 'sto_junta', { a: x, b: 'nada' });
  ateOFim(j); assert.deepEqual(j.r.r.delta, { a: 5, b: 5, c: 10 });
});

test('metade não basta para riscar; mais da metade risca', () => {
  const j = confere(5, ['Animal'], { a: ['Cobra'], b: ['Carimbo'] }), cai = () => j.ve('a').grupos.find((g) => g.by.includes('b')).cai;
  j.faz('a', 'sto_nega', { c: 0, i: 'b' }); j.faz('c', 'sto_nega', { c: 0, i: 'b' }); assert.ok(!cai());
  j.faz('d', 'sto_nega', { c: 0, i: 'b' }); assert.ok(cai());
  j.faz('d', 'sto_nega', { c: 0, i: 'b' }); assert.ok(!cai()); // tocou de novo: volta atrás
  j.faz('d', 'sto_nega', { c: 3, i: 'b' }); assert.ok(!cai()); // toque atrasado, de outra categoria
});

test('ninguém risca a própria resposta', () => {
  const j = confere(3, ['Animal'], { a: ['Cobra'], b: ['Cabra'], c: ['cobra'] });
  j.faz('a', 'sto_nega', { c: 0, i: 'a' }); j.faz('a', 'sto_nega', { c: 0, i: 'c' }); // a do c é igual à dela
  assert.equal(j.ve('a').grupos.find((g) => g.by.includes('a')).nao, 0);
});

test('quem gritou e teve resposta riscada perde 5', () => {
  const j = confere(3, ['Animal', 'Cor'], { a: ['Carimbo', 'Cinza'], b: ['Cabra', ''], c: ['', 'Carmim'] });
  for (const i of ['b', 'c']) j.faz(i, 'sto_nega', { c: 0, i: 'a' });
  ateOFim(j);
  assert.deepEqual(j.r.r.delta, { a: 5, b: 15, c: 10 }); // 0 + 10 - 5
  assert.ok(j.ve('b').castigo);
});

test('a resposta em destaque é uma que só uma pessoa pensou', () => {
  const j = confere(3, ['Animal', 'Cor'], { a: ['Cobra', 'Cinza'], b: ['Cobra', ''], c: ['Cobra', ''] });
  ateOFim(j); assert.deepEqual(j.ve('b').rara, { i: 'a', c: 1, t: 'Cinza', p: 15 });
  const k = confere(3, ['Animal'], { a: ['Cobra'], b: ['Cobra'], c: ['Cobra'] });
  ateOFim(k); assert.equal(k.ve('a').rara, null);
});

test('antes da conferência, a visão não traz resposta dos outros', () => {
  const j = stop(3);
  j.faz('a', 'sto_rasc', { l: ['Capivara', '', '', ''] });
  assert.ok(!JSON.stringify(j.ve('b')).includes('Capivara'));
  assert.equal(j.ve('b').feitas.a, 1);
  assert.ok(!JSON.stringify(j.ve('z')).includes('Capivara')); // quem está de fora
  j.faz('a', 'sto_grita', { l: ['Capivara', 'Cinza', 'Caju', 'Canja'] });
  assert.ok(!JSON.stringify(j.ve('b')).includes('Capivara'));
  j.passa(); assert.ok(!JSON.stringify(j.ve('b')).includes('Canja')); // só a categoria da vez
});

test('quem volta no meio recebe o próprio rascunho', () => {
  const j = stop(3);
  j.faz('b', 'sto_rasc', { l: ['Cabra', 'Cinza'] });
  assert.deepEqual(j.ve('b').meu, ['Cabra', 'Cinza', '', '']);
});

test('rascunho que não muda a conta não pede para redesenhar os outros', () => {
  const j = stop(3);
  assert.equal(j.faz('b', 'sto_rasc', { l: ['Cab'] }), undefined); // passou de 0 para 1
  assert.equal(j.faz('b', 'sto_rasc', { l: ['Cabra'] }), j.m.QUIETO);
});

test('alguém sai na conferência: as respostas somem e a partida segue', () => {
  const j = confere(5, ['Animal', 'Cor'], { a: ['Cobra', 'Cinza'], b: ['Carimbo', ''], c: ['Cabra', ''], d: ['', ''], e: ['', ''] });
  j.faz('a', 'sto_nega', { c: 0, i: 'b' }); j.faz('c', 'sto_nega', { c: 0, i: 'b' });
  assert.equal(j.m.leave(j.r, 'c'), true);
  assert.ok(!j.ve('a').grupos.some((g) => g.by.includes('c')));
  assert.equal(j.ve('a').grupos.find((g) => g.by.includes('b')).nao, 1); // o voto dela também some
  assert.equal(j.m.leave(j.r, 'a'), true); // quem conferia: outra pessoa assume
  assert.equal(j.ve('b').conf, 'b');
  ateOFim(j, 'b');
  assert.deepEqual(Object.keys(j.r.r.delta), ['b', 'd', 'e']);
});

test('quem gritou sai antes da conferência: a mesa segue', () => {
  const j = stop(4);
  j.faz('a', 'sto_grita', { l: ['Cobra', 'Cinza', 'Caqui', 'Canja'] });
  j.m.leave(j.r, 'a'); j.passa();
  assert.equal(j.r.phase, 'sto_confere');
  ate(j, 'sto_fim', () => j.passa());
});

test('bots jogam uma letra inteira sozinhos', () => {
  const j = sozinho('stop', 4); let n = 0;
  while (j.r.phase !== 'sto_fim' && n++ < 200) { for (const p of j.r.players) j.m.bot(j.r, p, j.m.acts); if (n % 20 === 0) j.passa(); }
  assert.equal(j.r.phase, 'sto_fim');
});

test('pelo servidor: partida inteira de 2 rodadas com 3 celulares', async () => {
  const m = await abre(), a = await m.entra('Ana'), l = [a, await m.entra('Beto', a.code), await m.entra('Caio', a.code)];
  a.manda({ t: 'kind', kind: 'stop' }); a.manda({ t: 'cfg', cfg: { rounds: 2, stopN: 4 } });
  await a.espera((x) => x.st.cfg.stopN === 4 && x.st.estante && x.st.players.length === 3);
  assert.ok(!l[1].st.estante);
  a.manda({ t: 'start' });
  for (const x of l) { await x.espera((y) => y.st.phase === 'sto_escolhe'); x.manda({ t: 'sto_marca', l: ['Animal', 'Cor'] }); }
  for (const x of l) { await x.espera((y) => y.st.phase === 'sto_lista'); x.manda({ t: 'sto_bora' }); }
  const letras = [];
  for (let n = 1; n <= 2; n++) {
    await a.espera((x) => x.st.phase === 'sto_escreve' && x.st.round === n, 8000);
    const le = a.st.letra; letras.push(le);
    l[1].manda({ t: 'sto_rasc', le, l: [le + 'aba'] });
    a.manda({ t: 'sto_grita', le, l: a.st.cats.map((_, i) => `${le}oisa ${i}`) });
    await l[1].espera((x) => x.st.trava);
    for (const x of l.slice(1)) x.manda({ t: 'sto_grita', le, l: [le + 'abana'] });
    await a.espera((x) => x.st.phase === 'sto_confere' && x.st.round === n);
    assert.equal(a.st.nc, 4);
    for (let c = 0; c < 4; c++) { await a.espera((x) => x.st.c === c); a.manda({ t: 'sto_segue', c }); a.manda({ t: 'sto_segue', c }); } // toque duplo não pula duas
    await a.espera((x) => x.st.phase === 'sto_fim');
    assert.equal(a.st.players.find((p) => p.id === a.st.me).score, 55 * n); // 10 + 15 + 15 + 15
    a.manda({ t: 'next' });
  }
  assert.notEqual(letras[0], letras[1]);
  await a.espera((x) => x.st.phase === 'final');
  a.manda({ t: 'again' }); await a.espera((x) => x.st.phase === 'sto_escolhe' && x.st.meu === null); // partida nova, escolha nova
});

/* ---------- acertos da revisão ---------- */
const CHEIO = ['Cobra', 'Cinza', 'Caqui', 'Canja'];
const grupo = (j, i) => j.ve(i).grupos.find((g) => g.by.includes(i));

test('crase não é artigo, no servidor e no celular', () => {
  const fonte = require('node:fs').readFileSync(require('node:path').join(__dirname, '../public/jogos/stop.js'), 'utf8').split('\n').filter((l) => /^const sto(Lisa|Crase|Comeca) = /.test(l)).join('\n');
  const noCelular = require('node:vm').runInNewContext(`${fonte}\nstoComeca`);
  for (const vale of [comeca, noCelular]) {
    for (const [t, l] of [['À vista', 'A'], ['Às vezes', 'A'], ['às cegas', 'A'], ['“À toa”', 'A'], ['A\u0300 vista', 'A'], ['A vista', 'V'], ['As vezes', 'V'], ['Á vista', 'V'], ['a banana', 'B']]) assert.ok(vale(t, l), `${t} em ${l}`);
    assert.ok(!vale('À vista', 'V')); assert.ok(!vale('Às vezes', 'V')); assert.ok(!vale('A banana', 'A'));
  }
});

test('riscar pede pelo menos 2 votos: com 3 pessoas, uma sozinha não derruba duas iguais', () => {
  const j = confere(3, ['Animal'], { a: ['Cobra'], b: ['cobra'], c: ['Cabra'] });
  j.faz('c', 'sto_nega', { c: 0, i: 'a' });
  assert.ok(!grupo(j, 'a').cai); assert.equal(grupo(j, 'a').pede, 0); // só há uma pessoa para votar: não dá para riscar
  assert.equal(grupo(j, 'c').pede, 2);
  ateOFim(j); assert.deepEqual(j.r.r.delta, { a: 5, b: 5, c: 10 });
  const k = confere(5, ['Animal'], { a: ['Cobra'], b: ['cobra'] }); // 3 podem votar
  assert.equal(grupo(k, 'a').pede, 2);
  k.faz('c', 'sto_nega', { c: 0, i: 'a' }); assert.ok(!grupo(k, 'a').cai);
  k.faz('d', 'sto_nega', { c: 0, i: 'a' }); assert.ok(grupo(k, 'a').cai);
});

test('desfazer devolve cada voto à resposta em que estava antes de juntar', () => {
  const j = confere(5, ['Animal'], { a: ['Cachorro'], b: ['Cão'], c: ['Cobra'] }), nega = (de, i) => j.faz(de, 'sto_nega', { c: 0, i });
  const [x, y, z] = ['a', 'b', 'c'].map((i) => grupo(j, i).k);
  nega('d', 'b'); nega('a', 'b'); nega('e', 'a'); // d e a contra Cão; e contra Cachorro
  j.faz('a', 'sto_junta', { a: x, b: y });
  nega('d', 'a'); nega('d', 'a'); // tirou e pôs de novo com as duas juntas
  nega('c', 'a'); nega('d', 'c'); // voto só no monte junto; voto em outra resposta
  j.faz('a', 'sto_junta', { a: x, b: z });
  j.faz('a', 'sto_separa');
  assert.equal(grupo(j, 'a').nao, 1); assert.equal(grupo(j, 'b').nao, 2); assert.equal(grupo(j, 'c').nao, 1);
  assert.deepEqual(['a', 'b', 'c'].map((i) => j.ve('d').grupos.find((g) => g.by.includes(i)).eu), [false, true, true]);
  j.faz('a', 'sto_junta', { a: x, b: y }); assert.equal(j.m.leave(j.r, 'd'), true); j.faz('a', 'sto_separa');
  assert.equal(grupo(j, 'b').nao, 1); // o voto de quem saiu não volta
});

test('stopN vazio mantém o que estava', () => {
  const j = sozinho('stop', 3);
  for (const stopN of [null, undefined, '', [], false, {}]) assert.equal(j.m.setCfg({ stopN: 10 }, { stopN }).stopN, 10, JSON.stringify(stopN));
});

test('o ajuste diz qual foi o último envio, e isso não conta como mexer', () => {
  const j = sozinho('stop', 3), novo = j.m.setCfg({}, {});
  assert.equal(j.m.setCfg(novo, { stopVez: 7 }).stopVez, 7);
  assert.equal(j.m.setCfg({ ...novo, stopVez: 7 }, { stopN: 5 }).stopVez, 7);
  assert.equal(j.m.setCfg({ ...novo, stopVez: 7 }, { stopVez: 'x' }).stopVez, 7);
  assert.equal(j.m.sala(j.r, { id: 'a' }).stoNovo, true);
  j.r.cfg.stopN = 5; assert.equal(j.m.sala(j.r, { id: 'a' }).stoNovo, false);
});

test('o destaque do fim é sorteado entre todas as respostas únicas', () => {
  const vistas = new Set();
  for (let n = 0; n < 120; n++) {
    const j = confere(3, ['Animal', 'Cor'], { a: ['Cobra', 'Cinza'], b: ['Camelo bem comprido', ''], c: ['', ''] });
    ateOFim(j); vistas.add(j.ve('b').rara.t);
  }
  assert.deepEqual([...vistas].sort(), ['Camelo bem comprido', 'Cinza', 'Cobra']);
});

test('só quem comanda passa de categoria, e só a da vez', () => {
  const j = confere(3, ['Animal', 'Cor', 'Fruta'], { a: ['Cobra', '', ''] });
  j.faz('b', 'sto_segue', { c: 0 }); assert.equal(j.ve('a').c, 0);
  j.faz('a', 'sto_segue', { c: 1 }); j.faz('a', 'sto_segue', {}); assert.equal(j.ve('a').c, 0);
  j.faz('a', 'sto_segue', { c: 0 }); j.faz('a', 'sto_segue', { c: 0 }); assert.equal(j.ve('a').c, 1);
});

test('o segundo grito não rouba a autoria do primeiro', () => {
  const j = stop(3);
  j.faz('b', 'sto_grita', { l: CHEIO }); j.faz('a', 'sto_grita', { l: CHEIO });
  assert.equal(j.ve('c').gritou, 'b');
});

test('só quem comanda separa o que foi juntado', () => {
  const j = confere(3, ['Animal'], { a: ['Cachorro'], b: ['Cão'], c: ['Cobra'] });
  j.faz('a', 'sto_junta', { a: grupo(j, 'a').k, b: grupo(j, 'b').k });
  j.faz('b', 'sto_separa'); assert.equal(j.ve('a').grupos.length, 2);
  j.faz('a', 'sto_separa'); assert.equal(j.ve('a').grupos.length, 3);
});

test('na escolha, ninguém recebe as marcas dos outros', () => {
  const j = sozinho('stop', 3);
  j.faz('a', 'sto_marca', { l: ['Animal'], nova: 'Segredo da Ana' });
  for (const i of ['b', 'z']) { assert.ok(!JSON.stringify(j.ve(i)).includes('Segredo')); assert.equal(j.ve(i).meu, null); assert.deepEqual(Object.keys(j.ve(i)).filter((k) => /marca/.test(k)), []); }
  assert.deepEqual(j.ve('a').meu, ['Segredo da Ana', 'Animal']);
});

test('na sala com Crianças, a estante de quem comanda não traz as adultas', () => {
  const sala = (packs) => { const j = sozinho('stop', 3, { packs }); return j.m.sala(j.r, { id: 'a' }).estante; };
  assert.ok(!sala(['criancas']).some((g) => g.k === 'adultas')); assert.ok(!JSON.stringify(sala(['criancas'])).includes('Coisa de motel'));
  assert.ok(sala(['geral']).some((g) => g.k === 'adultas'));
});

test('sem relógio não há tempo para escrever, mas a trava dura 3 segundos', () => {
  const j = sozinho('stop', 3, { stopQuem: 'host', stopTempo: 0 });
  ate(j, 'sto_letra', () => j.passa()); const quatro = j.r.r.sec;
  j.passa(); assert.equal(j.r.phase, 'sto_escreve');
  assert.equal(j.r.r.end, undefined); assert.equal(j.r.r.relogio, undefined);
  j.passa(); // quem comanda encerra a letra
  assert.equal(j.r.phase, 'sto_escreve'); assert.ok(j.ve('a').trava);
  assert.equal(j.r.r.relogio, 'sto_escreve'); assert.equal(j.r.r.sec / quatro, 3 / 4);
});

test('grito com a letra de outra rodada não vale', () => {
  const j = stop(3);
  j.faz('a', 'sto_grita', { le: 'B', l: CHEIO });
  assert.ok(!j.ve('a').trava); assert.deepEqual(j.ve('a').meu, ['', '', '', '']);
  j.faz('a', 'sto_grita', { le: 'C', l: CHEIO }); assert.ok(j.ve('a').trava);
});

test('15 pontos só quando uma única pessoa teve resposta válida', () => {
  const j = confere(4, ['Animal', 'Cor', 'Fruta'], { a: ['Cobra', 'Cinza', 'Caju'], b: ['Cabra', 'cinza', ''], c: ['', 'Azul', ''], d: ['', '', ''] });
  assert.equal(grupo(j, 'a').p, 10);
  for (const i of ['c', 'd']) j.faz(i, 'sto_nega', { c: 0, i: 'b' });
  assert.equal(grupo(j, 'a').p, 15); assert.equal(grupo(j, 'b').p, 0); // a riscada deixa de contar
  j.faz('a', 'sto_segue', { c: 0 }); assert.equal(grupo(j, 'a').p, 5); // única resposta, mas de duas pessoas
  j.faz('a', 'sto_segue', { c: 1 }); assert.equal(grupo(j, 'a').p, 15);
});

test('refazer a rodada na escolha mantém o que cada um já marcou', () => {
  const j = sozinho('stop', 4);
  j.faz('a', 'sto_marca', { l: ['Animal', 'Cor'] });
  j.m.start.stop(j.r, j.r.players, j.ids);
  assert.equal(j.r.phase, 'sto_escolhe'); assert.deepEqual(j.ve('a').meu, ['Animal', 'Cor']); assert.equal(j.ve('b').meu, null);
});

test('quando o alfabeto recomeça, a última letra não sai de novo', () => {
  const j = sozinho('stop', 3, { stopQuem: 'host' }); ate(j, 'sto_letra', () => j.passa());
  for (let n = 0; n < 300; n++) {
    j.r.stopJa = [...'ABCDEFGIJLMNOPRSTV']; j.m.start.stop(j.r, j.r.players, j.ids);
    assert.notEqual(j.ve('a').letra, 'V'); assert.deepEqual(j.r.stopJa, [j.ve('a').letra]);
  }
});

test('um campo vazio a cada 4 categorias', () => {
  const l = [...TODAS.keys()];
  for (const [n, v] of [[4, 1], [5, 1], [7, 1], [8, 2], [11, 2], [12, 3]]) {
    const j = stop(3, l.slice(0, n)), com = (k) => Array.from({ length: n }, (_, i) => i < k ? '' : `Coisa ${i}`);
    assert.equal(j.ve('a').vazios, v, `${n} categorias`);
    assert.match(j.faz('a', 'sto_grita', { l: com(v + 1) }), /Preencha mais 1/); assert.equal(j.faz('a', 'sto_grita', { l: com(v) }), undefined);
  }
});
