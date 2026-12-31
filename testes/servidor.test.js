'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const net = require('net');
const path = require('path');
const { spawnSync } = require('child_process');
require('./mesa'); // deixa DATA_FILE numa pasta temporária, herdada pelo processo filho

test('porta ocupada: ready rejeita em vez de derrubar o processo', async () => {
  const dono = net.createServer();
  await new Promise((ok) => dono.listen(0, ok));
  const codigo = "require('./server.js').ready.then(() => process.exit(2), (e) => { console.log(e.code); process.exit(0); })";
  const r = spawnSync(process.execPath, ['-e', codigo], { cwd: path.join(__dirname, '..'), env: { ...process.env, PORT: String(dono.address().port) }, encoding: 'utf8', timeout: 10000 });
  dono.close();
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout.trim(), 'EADDRINUSE');
});

test('página citando arquivo que o servidor não tem: ele segue de pé', async () => {
  const porta = await new Promise((ok) => { const s = net.createServer(); s.listen(0, () => { const { port } = s.address(); s.close(() => ok(port)); }); });
  // o filho lê um index.html com um script a mais, sem mexer no arquivo de verdade
  const codigo = `
    const fs = require('fs'), ler = fs.readFileSync;
    fs.readFileSync = (f, ...o) => { const r = ler(f, ...o); return String(f).endsWith('index.html') && typeof r === 'string' ? r.replace('<head>', '<head><script src="/nao-esta-na-lista.js"></script>') : r; };
    require('./server.js').ready.then(() => setTimeout(() => process.exit(0), 1500));`;
  const r = spawnSync(process.execPath, ['-e', codigo], { cwd: path.join(__dirname, '..'), env: { ...process.env, PORT: String(porta) }, encoding: 'utf8', timeout: 10000 });
  assert.equal(r.status, 0, r.stderr);
});
