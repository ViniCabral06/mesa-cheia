'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const http = require('http');
const zlib = require('zlib');
const { abre } = require('./mesa');
const arquivos = require('../arquivos');

// o servidor guarda a função ao ser carregado, então o espião entra antes do abre()
const aquecidos = [], aqueceDeVerdade = arquivos.aquece;
arquivos.aquece = (lista) => { aquecidos.push(lista); return aqueceDeVerdade(lista); };

const raiz = path.join(__dirname, '..');
const disco = (f) => fs.readFileSync(path.join(raiz, 'public', f));
const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'mesa-cheia-arquivos-'));
const soltos = [];
let url;
before(async () => { ({ url } = await abre()); });
after(() => { for (const s of soltos) s.close(); fs.rmSync(pasta, { recursive: true, force: true }); });

// devolve { status, headers, corpo: Buffer }, com os bytes como vieram pela rede
function pega(caminho, cabecalhos = {}, metodo = 'GET', base = url) {
  return new Promise((ok, no) => {
    http.request(base + caminho, { method: metodo, headers: cabecalhos }, (res) => {
      const l = [];
      res.on('data', (d) => l.push(d));
      res.on('end', () => ok({ status: res.statusCode, headers: res.headers, corpo: Buffer.concat(l) }));
      res.on('error', no);
    }).on('error', no).end();
  });
}

// um servidor só com o serve(), para testar arquivos que o site não tem
async function solto(arq) {
  const { serve } = require('../arquivos');
  const s = http.createServer((req, res) => serve(req, res, arq()));
  await new Promise((ok) => s.listen(0, ok));
  soltos.push(s);
  return `http://localhost:${s.address().port}`;
}

const br = { 'accept-encoding': 'br' };

test('compacta com brotli', async () => {
  const r = await pega('/app.js', { 'accept-encoding': 'gzip, br' });
  assert.equal(r.headers['content-encoding'], 'br');
  assert.equal(r.headers.vary, 'Accept-Encoding');
  assert.equal(Number(r.headers['content-length']), r.corpo.length);
  assert.deepEqual(zlib.brotliDecompressSync(r.corpo), disco('app.js'));
});

test('usa gzip quando não há br', async () => {
  const r = await pega('/app.js', { 'accept-encoding': 'gzip, deflate' });
  assert.equal(r.headers['content-encoding'], 'gzip');
  assert.deepEqual(zlib.gunzipSync(r.corpo), disco('app.js'));
});

test('respeita os pesos do Accept-Encoding', async () => {
  const casos = [['br;q=0, gzip;q=0.5, *', 'gzip'], ['gzip;q=0, *', 'br'], ['br;q=0.1, gzip;q=0.9', 'gzip'], ['*;q=0', undefined], ['*', 'br'], ['BR ; Q=1.0', 'br']];
  for (const [aceita, sai] of casos) assert.equal((await pega('/app.js', { 'accept-encoding': aceita })).headers['content-encoding'], sai, aceita);
});

test('sem compactação, vai o arquivo normal', async () => {
  for (const cabecalhos of [{}, { 'accept-encoding': 'identity' }, { 'accept-encoding': 'br;q=0' }]) {
    const r = await pega('/app.js', cabecalhos);
    assert.equal(r.headers['content-encoding'], undefined);
    assert.equal(r.headers.vary, 'Accept-Encoding'); // um proxy não pode entregar esta cópia como se fosse a compactada
    assert.deepEqual(r.corpo, disco('app.js'));
  }
});

test('nada mudou: 304 sem corpo', async () => {
  const a = await pega('/app.js', br), etag = a.headers.etag;
  assert.match(etag, /^"[0-9a-f]{16}-br"$/);
  for (const tem of [etag, `"outra", W/${etag}`]) {
    const r = await pega('/app.js', { ...br, 'if-none-match': tem });
    assert.equal(r.status, 304);
    assert.equal(r.corpo.length, 0);
    assert.equal(r.headers.etag, etag);
    assert.equal(r.headers['cache-control'], 'no-cache');
  }
  // a etiqueta de uma codificação não vale para outra
  assert.equal((await pega('/app.js', { 'if-none-match': etag })).status, 200);
});

test('HEAD traz os cabeçalhos, sem corpo', async () => {
  const g = await pega('/app.js', br), h = await pega('/app.js', br, 'HEAD');
  assert.equal(h.status, 200);
  assert.equal(h.corpo.length, 0);
  for (const k of ['content-type', 'content-length', 'content-encoding', 'etag']) assert.equal(h.headers[k], g.headers[k], k);
});

test('páginas sempre conferem e levam nosniff', async () => {
  for (const p of ['/', '/estrada']) {
    const r = await pega(p, br);
    assert.equal(r.headers['content-type'], 'text/html; charset=utf-8');
    assert.equal(r.headers['cache-control'], 'no-cache');
    assert.equal(r.headers['x-content-type-options'], 'nosniff');
  }
});

test('fonte não é compactada e fica 7 dias', async () => {
  const r = await pega('/text.woff2', { 'accept-encoding': 'gzip, br' });
  assert.equal(r.status, 200);
  assert.equal(r.headers['cache-control'], 'max-age=604800');
  assert.equal(r.headers['content-encoding'], undefined);
  assert.equal(r.headers.vary, undefined);
});

test('arquivos do Modo Estrada chegam inteiros depois de abertos', async () => {
  const sw = (await pega('/sw.js')).corpo.toString();
  const lista = JSON.parse(sw.match(/L = (\[.*?\]);/)[1]);
  assert.ok(lista.length >= 5);
  for (const p of lista) {
    const normal = await pega(p), r = await pega(p, br);
    assert.equal(r.status, 200, p);
    assert.deepEqual(r.headers['content-encoding'] === 'br' ? zlib.brotliDecompressSync(r.corpo) : r.corpo, normal.corpo, p);
  }
});

test('arquivo que falta vira 404 e o servidor segue', async () => {
  const base = await solto(() => [path.join(pasta, 'nao-existe.js'), 'text/javascript; charset=utf-8']);
  assert.equal((await pega('/', br, 'GET', base)).status, 404);
  assert.equal((await pega('/saude')).status, 200);
});

test('falha de leitura não fica guardada', async () => {
  const alvo = path.join(pasta, 'depois.js');
  const base = await solto(() => [alvo, 'text/javascript; charset=utf-8']);
  const data = new Date(2020, 0, 1); // inteira: copiar a data lida do disco perde a fração de milissegundo
  fs.mkdirSync(alvo); // o stat passa e a leitura falha
  fs.utimesSync(alvo, data, data);
  assert.equal((await pega('/', br, 'GET', base)).status, 404);
  fs.rmdirSync(alvo);
  fs.writeFileSync(alvo, 'ok();');
  fs.utimesSync(alvo, data, data); // mesma data: só o esquecimento da falha resolve
  assert.equal((await pega('/', {}, 'GET', base)).corpo.toString(), 'ok();');
});

test('arquivo editado ou troca diferente aparecem sem reiniciar', async () => {
  const alvo = path.join(pasta, 'muda.html');
  let site = 'um';
  const base = await solto(() => [alvo, 'text/html; charset=utf-8', (t) => t.replace('{{X}}', site)]);
  const le = async () => { const r = await pega('/', br, 'GET', base); return [zlib.brotliDecompressSync(r.corpo).toString(), r.headers.etag]; };
  fs.writeFileSync(alvo, 'a {{X}}');
  const [t1, e1] = await le();
  assert.equal(t1, 'a um');
  site = 'dois';
  const [t2, e2] = await le();
  assert.equal(t2, 'a dois');
  assert.notEqual(e1, e2);
  fs.writeFileSync(alvo, 'b {{X}}');
  fs.utimesSync(alvo, new Date(), new Date(Date.now() + 5000));
  assert.equal((await le())[0], 'b dois');
});

test('troca que estoura não derruba nem fica guardada', async () => {
  const alvo = path.join(pasta, 'estoura.html');
  fs.writeFileSync(alvo, 'oi');
  let quebra = true;
  const base = await solto(() => [alvo, 'text/html; charset=utf-8', (t) => { if (quebra) throw new Error('de propósito'); return t; }]);
  assert.equal((await pega('/', {}, 'GET', base)).status, 404);
  quebra = false;
  assert.equal((await pega('/', {}, 'GET', base)).corpo.toString(), 'oi');
});

test('o servidor, ao subir, aquece a página e tudo o que ela cita', () => {
  assert.equal(aquecidos.length, 1);
  const [lista] = aquecidos, nomes = lista.map(([caminho]) => path.basename(caminho));
  for (const f of ['index.html', 'app.js', 'style.css']) assert.ok(nomes.includes(f), f);
  for (const f of ['jogos.css', ...fs.readdirSync(path.join(raiz, 'public/jogos'))]) assert.ok(nomes.indexOf(f) > nomes.indexOf('app.js'), `${f}: depois da página, antes de alguém pedir`);
  assert.equal(typeof lista[0][2], 'function'); // a página vai aquecida já com o endereço do site
});

test('aquecer deixa a versão br pronta, já com a troca, e a falha de um não para os outros', async (t) => {
  // cópia nova do módulo, com o brotli contado: ele guarda a função ao ser carregado
  const brotli = t.mock.method(zlib, 'brotliCompress', zlib.brotliCompress);
  const onde = require.resolve('../arquivos'), antes = require.cache[onde];
  delete require.cache[onde];
  const novo = require('../arquivos');
  require.cache[onde] = antes;
  const pagina = path.join(pasta, 'aquece.html'), codigo = path.join(pasta, 'aquece.js');
  fs.writeFileSync(pagina, 'a {{X}}');
  fs.writeFileSync(codigo, 'antes();');
  const lista = [
    [path.join(pasta, 'sumiu.js'), 'text/javascript; charset=utf-8'],
    undefined, // caminho que não está na lista do servidor
    [pagina, 'text/html; charset=utf-8', (s) => s.replace('{{X}}', 'um')],
    [codigo, 'text/javascript; charset=utf-8'],
  ];
  const avisos = t.mock.method(console, 'error', () => {});
  await novo.aquece(lista);
  assert.equal(avisos.mock.callCount(), 2);
  assert.match(avisos.mock.calls[0].arguments[0], /sumiu\.js/);
  assert.equal(brotli.mock.callCount(), 2);
  for (const [i, sai] of [[2, 'a um'], [3, 'antes();']]) {
    const s = http.createServer((req, res) => novo.serve(req, res, lista[i]));
    await new Promise((ok) => s.listen(0, ok));
    soltos.push(s);
    const r = await pega('/', br, 'GET', `http://localhost:${s.address().port}`);
    assert.equal(zlib.brotliDecompressSync(r.corpo).toString(), sai);
  }
  assert.equal(brotli.mock.callCount(), 2); // nada foi compactado de novo na hora do pedido
});

const pesa = async (lista) => {
  let soma = 0;
  for (const p of lista) {
    const r = await pega(p, br);
    assert.equal(r.headers['content-encoding'], 'br', p);
    soma += r.corpo.length;
  }
  return soma;
};

// o que a tela inicial espera para aparecer
test('a página inteira cabe em 330 KB', async () => {
  const html = disco('index.html').toString();
  const lista = [...html.matchAll(/(?:src|href)="(\/[^"]+\.(?:js|css))"/g)].map((m) => m[1]);
  assert.ok(lista.length > 20);
  const soma = await pesa(lista);
  assert.ok(soma < 330 * 1024, `deu ${soma} bytes`);
});

// chegam logo depois, sem ninguém esperar, mas todo celular baixa: também têm teto
test('as telas dos jogos novos, juntas, cabem em 110 KB', async () => {
  const soma = await pesa(['/jogos.css', ...fs.readdirSync(path.join(raiz, 'public/jogos')).map((f) => '/jogos/' + f)]);
  assert.ok(soma < 110 * 1024, `deu ${soma} bytes`);
});
