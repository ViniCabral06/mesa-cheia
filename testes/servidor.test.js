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
