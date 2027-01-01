'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('child_process');
const path = require('path');
const { abreApp, estado } = require('./tela');

const TODAS = ['/jogos.css', '/jogos/stop.js', '/jogos/boi.js'];
const liga = (o) => { const a = abreApp(o); a.evento('load'); a.anda(0); return a; };

/* ---------- as telas que chegam depois ---------- */
test('os arquivos dos jogos novos são pedidos depois de a tela inicial aparecer', () => {
  const a = abreApp();
  assert.match(a.tela(), /Criar uma sala/); assert.deepEqual(a.pedidos(), []);
  a.evento('load'); a.anda(0);
  assert.deepEqual(a.pedidos(), TODAS);
});

test('quem está voltando a uma sala pede na hora, e quem recebe a sala antes do load também', () => {
  assert.deepEqual(abreApp({ guardado: { 'mesa:sess': '{"code":"ABCD","token":"x"}' } }).pedidos(), TODAS);
  const a = abreApp(); a.ouve(estado({ kind: 'boi' }));
  assert.deepEqual(a.pedidos(), ['/jogos.css', '/jogos/boi.js', '/jogos/stop.js']);
});

test('partida e tutorial de jogo que não chegou mostram "Abrindo…", e o jogo entra no lugar', () => {
  const a = liga();
  for (const phase of ['tutorial', 'boi_fim']) { a.ouve(estado({ kind: 'boi', phase, tut: { i: 0, k: 0 } })); assert.match(a.tela(), /Abrindo Fila do Boi…/, phase); }
  a.ouve(estado({ kind: 'boi', phase: 'tutorial', tut: { i: 0, k: 0 } }));
  a.chega('/jogos/boi.js'); a.chega('/jogos.css');
  assert.doesNotMatch(a.tela(), /Abrindo/); assert.match(a.tela(), /class="tcap"/);
});

test('o pódio e a sala não esperam arquivo nenhum', () => {
  const a = liga();
  a.ouve(estado({ kind: 'boi', phase: 'final' }));
  assert.match(a.tela(), /class="podium"/); assert.match(a.tela(), /Fim de Fila do Boi/);
  a.ouve(estado({ kind: 'boi' })); assert.match(a.tela(), /class="s lobby/);
});

test('na sala, Jogar e os ajustes esperam o jogo escolhido, e só ele', () => {
  const a = liga(), botao = () => /<button class="btn" data-a="start" ([^>]*)>([^<]*)/.exec(a.tela());
  a.ouve(estado({ kind: 'boi' })); a.roda("S.tab = 'ajustes'");
  assert.match(a.tela(), /Abrindo os ajustes/); assert.equal(botao()[1], 'disabled'); assert.equal(botao()[2], 'Abrindo Fila do Boi');
  a.chega('/jogos/boi.js'); a.chega('/jogos.css');
  assert.doesNotMatch(a.tela(), /Abrindo/); assert.equal(botao()[1], ''); assert.equal(botao()[2], 'Jogar Fila do Boi');
});

test('tela inicial: com tudo no lugar, a lista ganha desenho e descrição sem ninguém tocar', () => {
  const a = liga(); a.roda("S.aba = 'zoeira'; render()");
  const velho = a.app.tela; a.chega('/jogos/boi.js'); a.chega('/jogos.css');
  a.roda('globalThis.n = 0; { const f = render; render = () => { n++; f(); }; }');
  a.chega('/jogos/stop.js');
  assert.equal(a.roda('n'), 1); assert.match(a.tela(), /não seja a sexta/); assert.doesNotMatch(velho || '', /não seja a sexta/);
});

/* ---------- a versão da página ---------- */
test('página de outra versão recarrega já na primeira entrada, e volta para a sala', () => {
  const a = liga({ ver: 'velha' });
  a.ouve({ t: 'hello', code: 'ABCD', token: 'tk', ver: 'nova' });
  assert.equal(a.c.location.recargas, 1); assert.equal(a.c.endereco, '/?s=ABCD');
  assert.deepEqual(JSON.parse(a.c.localStorage.getItem('mesa:sess')), { code: 'ABCD', token: 'tk' });
  assert.equal(a.c.sock.onmessage, null, 'a página velha não desenha a sala nova');
});

test('mesma versão não recarrega, e a recarga acontece uma vez só por versão', () => {
  const a = liga({ ver: 'v1' }); a.ouve({ t: 'hello', code: 'ABCD', token: 'tk', ver: 'v1' });
  assert.equal(a.c.location.recargas, 0);
  const b = liga({ ver: 'velha' }); b.c.sessionStorage.setItem('mesa:ver', 'nova'); // recarregou e ainda veio a página antiga
  b.ouve({ t: 'hello', code: 'ABCD', token: 'tk', ver: 'nova' });
  assert.equal(b.c.location.recargas, 0);
});

test('o servidor põe na página a versão do hello e os nomes sem deixar "<" nem "$" estragarem o script', () => {
  const codigo = `
    const base = require('./jogos/base'), monta = base.monta;
    base.monta = (...a) => { const m = monta(...a); return { ...m, NOMES: { ...m.NOMES, boi: "</script><b>$&$'" } }; };
    const s = require('./server.js');
    s.ready.then(async () => {
      const html = await (await fetch('http://localhost:' + s.PORT)).text(), W = require('ws'), w = new W('ws://localhost:' + s.PORT);
      w.on('open', () => w.send(JSON.stringify({ t: 'create', name: 'Ana', g: 'f' })));
      w.on('message', (d) => { const m = JSON.parse(d); if (m.t === 'hello') { console.log(JSON.stringify({ html, ver: m.ver })); process.exit(0); } });
    });`;
  require('./mesa'); // deixa DATA_FILE numa pasta temporária, herdada pelo filho
  const r = spawnSync(process.execPath, ['-e', codigo], { cwd: path.join(__dirname, '..'), env: { ...process.env, PORT: '0' }, encoding: 'utf8', timeout: 60000 });
  const { html, ver } = JSON.parse(r.stdout), [, dentro] = /<script>(const TELAS[^]*?)<\/script>/.exec(html);
  const [telas, VER] = new Function(dentro + '; return [TELAS, VER];')();
  assert.equal(telas.boi[0], "</script><b>$&$'"); assert.equal(VER, ver); assert.match(ver, /^[0-9a-f]{8}$/);
});

/* ---------- a cartela do Só Nós Dois ---------- */
const cart = (c) => c.map((x) => x && { t: x[0], c: x[1] }), vazia = Array(9).fill(null);
const dupla = (mais) => estado({ kind: 'dupla', phase: 'dup_escreve', round: 2, cfg: { packs: ['geral'], rounds: 5, dupModo: 'cartela' }, q: 'Coisas da cozinha', cart: vazia, casa: null, said: null, ...mais });

test('cartela: aparecem as nove casas, e as já gastas não se tocam', () => {
  const a = abreApp(); a.ouve(dupla({ cart: cart([['Pia', 'e'], ...Array(8).fill(null)]) }));
  const t = a.tela();
  assert.equal(t.match(/tucasinha/g).length, 9); assert.equal(t.match(/data-a="ctCasa"/g).length, 8); assert.match(t, /Pia/);
  a.ouve(dupla({ cart: undefined, cfg: { packs: ['geral'], dupModo: 'lista' } })); assert.doesNotMatch(a.tela(), /tucasinha/);
});

test('cartela: envia o texto com a casa de cada um', () => {
  const a = abreApp(); a.ouve(dupla());
  a.roda("need = () => {}; ctNow().t = { 1: ' Copo ', 4: 'Garfo' }; A.ctManda({})"); assert.ok(!a.enviados.some((m) => m.t === 'tu_diz'), 'com duas ainda falta uma');
  a.roda("ctNow().t = { 1: ' Copo ', 4: 'Garfo', 8: 'Pia' }; A.ctManda({})");
  assert.deepEqual(a.enviados.at(-1), { t: 'tu_diz', l: ['Copo', 'Garfo', 'Pia'], c: [1, 4, 8] });
});

test('cartela: o resultado mostra +2 por dupla e pela linha sem risco; na lista, a dupla vale +3', () => {
  const fim = { phase: 'dup_fim', g: [{ t: 'Copo', by: ['a', 'b'] }], pares: [['a', 'b']], npar: 1, delta: { a: 4, b: 2, c: 0, d: 0 } }, a = abreApp();
  a.ouve(dupla({ ...fim, cart: cart([['Copo', 'e'], ['Pia', 'p'], ['Faca', 'p'], ...Array(6).fill(null)]), carts: { a: ['e', 'p', 'p', ...Array(6).fill(null)], b: ['e', 'r', ...Array(7).fill(null)] }, cheias: { a: [[0, 1, 2]] } }));
  const t = a.tela();
  assert.match(t, /Só duas pessoas: \+2/); assert.match(t, /Fechou 1 fileira sem risco: \+2/); assert.match(t, /As outras cartelas/);
  a.ouve(dupla({ ...fim, cart: undefined, cfg: { packs: ['geral'], dupModo: 'lista' } })); assert.match(a.tela(), /Só duas pessoas: \+3/); assert.doesNotMatch(a.tela(), /cartela/);
});

test('cartela: o botão do modo muda o ajuste, e o tutorial é outro', () => {
  const a = abreApp(), sala = (dupModo) => dupla({ phase: 'lobby', cfg: { packs: ['geral'], rounds: 5, dupModo } });
  a.ouve(sala('lista')); a.roda("S.tab = 'ajustes'");
  assert.match(a.tela(), /data-v="cartela" aria-pressed="false"/);
  a.roda("A.opta({ k: 'dupModo', v: 'cartela' })"); assert.equal(a.enviados.at(-1).cfg.dupModo, 'cartela');
  const cenas = (m) => { a.ouve({ ...sala(m), phase: 'tutorial', tut: { i: 0, k: 0 } }); return a.tela(); };
  assert.match(cenas('cartela'), /cada uma em uma casa/); assert.doesNotMatch(cenas('lista'), /casa\./);
});
