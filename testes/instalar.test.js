'use strict';
const { test, before } = require('node:test');
const assert = require('node:assert/strict');
const http = require('http');
const { abre } = require('./mesa');

let url, setUrl;
before(async () => {
  ({ url } = await abre());
  ({ setUrl } = require('../server.js'));
});

// devolve { status, headers, corpo: Buffer }, sem pedir compactação
function pega(caminho) {
  return new Promise((ok, no) => {
    http.get(url + caminho, (res) => {
      const l = [];
      res.on('data', (d) => l.push(d));
      res.on('end', () => ok({ status: res.statusCode, headers: res.headers, corpo: Buffer.concat(l) }));
      res.on('error', no);
    }).on('error', no);
  });
}

async function png(caminho) {
  const r = await pega(caminho);
  assert.equal(r.status, 200, caminho);
  assert.equal(r.headers['content-type'], 'image/png', caminho);
  assert.equal(r.corpo.subarray(1, 4).toString(), 'PNG', caminho);
  return { tamanho: `${r.corpo.readUInt32BE(16)}x${r.corpo.readUInt32BE(20)}`, bytes: r.corpo.length };
}

test('manifesto permite instalar', async () => {
  const r = await pega('/manifest.webmanifest');
  assert.equal(r.status, 200);
  assert.match(r.headers['content-type'], /^application\/manifest\+json/);
  const m = JSON.parse(r.corpo);
  assert.equal(m.name, 'Mesa Cheia');
  assert.equal(m.start_url, '/');
  assert.equal(m.display, 'standalone');
  assert.equal(m.orientation, 'any');
  assert.equal(m.lang, 'pt-BR');
  assert.equal(m.background_color, '#d3222a');
  assert.equal(m.theme_color, '#d3222a');
  assert.deepEqual(m.icons.map((i) => i.sizes), ['192x192', '512x512', '512x512']);
  assert.equal(m.icons.at(-1).purpose, 'maskable');
  for (const i of m.icons) assert.equal((await png(i.src)).tamanho, i.sizes);
});

test('a página liga o manifesto e o ícone do iPhone', async () => {
  const html = (await pega('/')).corpo.toString();
  assert.match(html, /rel="manifest" href="\/manifest\.webmanifest"/);
  assert.match(html, /rel="apple-touch-icon" href="\/icone-180\.png"/);
  assert.equal((await png('/icone-180.png')).tamanho, '180x180');
});

test('o convite aponta para uma imagem com endereço completo', async () => {
  const html = (await pega('/')).corpo.toString();
  assert.match(html, /property="og:image" content="https?:\/\/[^"]+\/convite\.png"/);
  assert.match(html, /property="og:image:width" content="1200"/);
  assert.match(html, /property="og:image:height" content="630"/);
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
  assert.doesNotMatch(html, /\{\{SITE\}\}/);
  const c = await png('/convite.png');
  assert.equal(c.tamanho, '1200x630');
  assert.ok(c.bytes < 300 * 1024, `deu ${c.bytes} bytes`); // acima disso o WhatsApp pode não mostrar
});

test('o endereço do site acompanha a mudança, sem barra no fim e escapado', async () => {
  setUrl('https://mesa.exemplo//');
  const html = (await pega('/')).corpo.toString();
  assert.match(html, /property="og:image" content="https:\/\/mesa\.exemplo\/convite\.png"/);
  assert.match(html, /property="og:url" content="https:\/\/mesa\.exemplo\/"/);
  setUrl('https://a.exemplo/"><i>&$&');
  const outro = (await pega('/')).corpo.toString();
  assert.match(outro, /property="og:url" content="https:\/\/a\.exemplo\/&quot;&gt;&lt;i&gt;&amp;\$&amp;\/"/);
});
