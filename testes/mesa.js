'use strict';
/* Sobe o servidor numa porta livre, com os dados numa pasta temporária, e conecta celulares de mentira. */
const fs = require('fs');
const net = require('net');
const os = require('os');
const path = require('path');
const WebSocket = require('ws');

// tem que vir antes do require do servidor, que lê o ambiente ao ser carregado
const pasta = fs.mkdtempSync(path.join(os.tmpdir(), 'mesa-cheia-teste-'));
process.env.DATA_FILE = path.join(pasta, 'salas.json');
process.on('exit', () => { try { fs.rmSync(pasta, { recursive: true, force: true }); } catch { /* a pasta é temporária */ } });

function conecta(url) {
  const ws = new WebSocket(url), esperando = new Set();
  const c = {
    st: null, msgs: [], code: null,
    manda: (o) => ws.send(JSON.stringify(o)),
    espera(fn, ms = 3000) {
      return new Promise((ok, no) => {
        let erro = null;
        const ve = () => { let v; try { v = fn(c); } catch (e) { erro = e; return; } if (v) { fim(); ok(c); } }; // antes do primeiro estado, fn pode estourar
        const prazo = setTimeout(() => {
          fim();
          const recusa = c.msgs.findLast((m) => m.t === 'error');
          no(new Error(`Esperei ${ms} ms. Fase atual: ${c.st?.phase ?? 'nenhuma'}` + (erro ? `. Último erro da condição: ${erro.message}` : '') + (recusa ? `. Última recusa do servidor: ${recusa.text}` : '')));
        }, ms);
        const fim = () => { clearTimeout(prazo); esperando.delete(ve); };
        esperando.add(ve); ve();
      });
    },
    sai: () => new Promise((ok) => { if (ws.readyState === 3) return ok(); ws.once('close', () => ok()); ws.close(); }),
  };
  ws.on('message', (d) => {
    const m = JSON.parse(d);
    c.msgs.push(m);
    if (m.t === 'state') c.st = m;
    if (m.code) c.code = m.code;
    for (const ve of [...esperando]) ve();
  });
  return new Promise((ok, no) => { ws.once('open', () => ok(c)); ws.once('error', no); });
}

// o servidor sobe no require, então a porta livre tem que ser achada antes
function portaLivre() {
  return new Promise((ok, no) => {
    const s = net.createServer().once('error', no);
    s.listen(0, () => { const { port } = s.address(); s.close(() => ok(port)); });
  });
}

let porta;
async function abre() {
  porta ??= portaLivre();
  process.env.PORT = String(await porta);
  const { ready, PORT } = require('../server.js');
  await ready;
  const url = `http://localhost:${PORT}`, sockUrl = `ws://localhost:${PORT}`;
  return {
    url,
    async entra(nome, code) {
      const c = await conecta(sockUrl);
      c.manda(code ? { t: 'join', code, name: nome, g: 'm' } : { t: 'create', name: nome, g: 'm' });
      try {
        await c.espera(() => c.st || c.msgs.some((m) => m.t === 'error'));
        if (!c.st) throw new Error(c.msgs.find((m) => m.t === 'error').text);
      } catch (e) { await c.sai(); throw e; }
      return c;
    },
    async tv(code) { // devolve com a primeira resposta, mesmo que seja um erro: o teste decide o que esperar
      const c = await conecta(sockUrl);
      c.manda({ t: 'tv', code });
      return c.espera(() => c.msgs.length);
    },
  };
}

module.exports = { abre };
