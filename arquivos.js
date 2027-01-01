'use strict';
/* Serve os arquivos do site: compactados quando o navegador aceita, guardados em memória e com ETag. */
const fs = require('fs');
const zlib = require('zlib');
const crypto = require('crypto');
const { promisify } = require('util');

const br = promisify(zlib.brotliCompress), gzip = promisify(zlib.gzip);
const COMPACTA = {
  br: (b, forca = 9) => br(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: forca } }), // 11 aperta uns 7% mais, mas custa dez vezes a CPU: só para o que ninguém espera na abertura
  gzip: (b) => gzip(b, { level: 9 }),
};
const SUFIXO = { br: '-br', gzip: '-gz' };
const compactavel = (tipo) => /^(text\/|image\/svg\+xml|application\/manifest\+json)/.test(tipo); // fonte e PNG já vêm compactados

// caminho -> { mtimeMs, cru: Promise<Buffer>, feitos: Map<codificação, { texto, pronto }> }
const guardados = new Map();

// a codificação de maior peso; no empate, br. Vazio: vai o arquivo como está
function escolhe(aceita = '') {
  const pesos = {};
  for (const parte of aceita.toLowerCase().split(',')) {
    const [nome, ...params] = parte.split(';').map((s) => s.trim());
    const q = params.find((s) => /^q\s*=/.test(s));
    pesos[nome] = q ? Number(q.split('=')[1]) || 0 : 1;
  }
  const peso = (nome) => pesos[nome] ?? pesos['*'] ?? 0;
  const [melhor] = Object.keys(COMPACTA).sort((a, b) => peso(b) - peso(a)); // a ordenação é estável: br vem antes
  return peso(melhor) > 0 ? melhor : '';
}

// guarda a promessa, para dois pedidos ao mesmo tempo dividirem o trabalho; se falhar, esquece
function guarda(mapa, chave, valor, promessa) {
  mapa.set(chave, valor);
  promessa.catch(() => { if (mapa.get(chave) === valor) mapa.delete(chave); });
  return valor;
}

async function monta(dados, codificacao, forca) {
  const etag = `"${crypto.createHash('sha1').update(dados).digest('hex').slice(0, 16)}${SUFIXO[codificacao] || ''}"`;
  return { etag, corpo: codificacao ? await COMPACTA[codificacao](dados, codificacao === 'br' ? forca : undefined) : dados };
}

async function prepara(caminho, codificacao, troca, forca) {
  const { mtimeMs } = await fs.promises.stat(caminho);
  let g = guardados.get(caminho);
  if (!g || g.mtimeMs !== mtimeMs) {
    const cru = fs.promises.readFile(caminho);
    g = guarda(guardados, caminho, { mtimeMs, cru, feitos: new Map() }, cru);
  }
  const cru = await g.cru;
  const texto = troca ? troca(cru.toString()) : null;
  let f = g.feitos.get(codificacao);
  if (!f || f.texto !== texto) {
    const pronto = monta(texto === null ? cru : Buffer.from(texto), codificacao, forca);
    f = guarda(g.feitos, codificacao, { texto, pronto }, pronto);
  }
  return f.pronto;
}

// nunca rejeita: um arquivo que falte vira 404, sem derrubar o servidor com todas as salas
async function serve(req, res, [caminho, tipo, troca, forca]) {
  try {
    const aperta = compactavel(tipo), codificacao = aperta ? escolhe(req.headers['accept-encoding']) : '';
    const { etag, corpo } = await prepara(caminho, codificacao, troca, forca);
    const h = { ETag: etag, 'Cache-Control': tipo.startsWith('font') ? 'max-age=604800' : 'no-cache', 'X-Content-Type-Options': 'nosniff' };
    if (aperta) h.Vary = 'Accept-Encoding';
    const tem = String(req.headers['if-none-match'] || '').split(',').map((s) => s.trim().replace(/^W\//, ''));
    if (tem.includes(etag)) { res.writeHead(304, h); return res.end(); }
    if (codificacao) h['Content-Encoding'] = codificacao;
    res.writeHead(200, { ...h, 'Content-Type': tipo, 'Content-Length': corpo.length });
    res.end(req.method === 'HEAD' ? undefined : corpo);
  } catch (e) {
    console.error(e.message);
    if (res.headersSent) return res.destroy();
    res.writeHead(404); res.end('Não encontrado');
  }
}

// compacta antes de alguém pedir, um por vez: o Render grátis acorda com pouca CPU.
// Também nunca rejeita: ninguém espera esta promessa, e uma rejeição solta derrubaria o processo
async function aquece(lista) {
  for (const item of lista) {
    try {
      const [caminho, tipo, troca, forca] = item;
      if (compactavel(tipo)) await prepara(caminho, 'br', troca, forca);
    } catch (e) { console.error(e.message); }
  }
}

module.exports = { serve, aquece };
