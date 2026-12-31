'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const net = require('net');
const path = require('path');
const { spawnSync } = require('child_process');
require('./mesa'); // deixa DATA_FILE numa pasta temporária, herdada pelo processo filho

const portaLivre = () => new Promise((ok) => { const s = net.createServer(); s.listen(0, () => { const { port } = s.address(); s.close(() => ok(port)); }); });

test('porta ocupada: ready rejeita em vez de derrubar o processo', async () => {
  const dono = net.createServer();
  await new Promise((ok) => dono.listen(0, ok));
  const codigo = "require('./server.js').ready.then(() => process.exit(2), (e) => { console.log(e.code); process.exit(0); })";
  const r = spawnSync(process.execPath, ['-e', codigo], { cwd: path.join(__dirname, '..'), env: { ...process.env, PORT: String(dono.address().port) }, encoding: 'utf8', timeout: 10000 });
  dono.close();
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout.trim(), 'EADDRINUSE');
});

test('cada tela de public/jogos/ ganha a sua rota', () => {
  // o filho acha na pasta um arquivo que não existe de verdade
  const codigo = `
    const fs = require('fs'), path = require('path'), tela = path.join(process.cwd(), 'public', 'jogos'), nome = path.join(tela, 'inventado.js'), real = path.join(process.cwd(), 'public', 'novos.js');
    const { existsSync, readdirSync, readFileSync } = fs, { stat, readFile } = fs.promises, vai = (f) => f === nome ? real : f;
    fs.existsSync = (f) => f === tela || existsSync(f);
    fs.readdirSync = (f, ...o) => f === tela ? ['inventado.js', 'leia.txt'] : readdirSync(f, ...o);
    fs.readFileSync = (f, ...o) => readFileSync(vai(f), ...o);
    fs.promises.stat = (f, ...o) => stat(vai(f), ...o); fs.promises.readFile = (f, ...o) => readFile(vai(f), ...o);
    const { ready, PORT } = require('./server.js');
    ready.then(async () => {
      const [a, b] = await Promise.all(['inventado.js', 'leia.txt'].map((n) => fetch('http://localhost:' + PORT + '/jogos/' + n)));
      console.log(a.status, a.headers.get('content-type'), (await a.text()) === readFileSync(real, 'utf8'), b.status);
      process.exit(0);
    });`;
  return portaLivre().then((porta) => {
    const r = spawnSync(process.execPath, ['-e', codigo], { cwd: path.join(__dirname, '..'), env: { ...process.env, PORT: String(porta) }, encoding: 'utf8', timeout: 10000 });
    assert.equal(r.stdout.trim(), '200 text/javascript; charset=utf-8 true 404', r.stderr);
  });
});

test('página citando arquivo que o servidor não tem: ele segue de pé', async () => {
  const porta = await portaLivre();
  // o filho lê um index.html com um script a mais, sem mexer no arquivo de verdade
  const codigo = `
    const fs = require('fs'), ler = fs.readFileSync;
    fs.readFileSync = (f, ...o) => { const r = ler(f, ...o); return String(f).endsWith('index.html') && typeof r === 'string' ? r.replace('<head>', '<head><script src="/nao-esta-na-lista.js"></script>') : r; };
    require('./server.js').ready.then(() => setTimeout(() => process.exit(0), 1500));`;
  const r = spawnSync(process.execPath, ['-e', codigo], { cwd: path.join(__dirname, '..'), env: { ...process.env, PORT: String(porta) }, encoding: 'utf8', timeout: 10000 });
  assert.equal(r.status, 0, r.stderr);
});
