'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const { sozinho } = require('./jogo');
const { abre } = require('./mesa');
const { abreApp, estado } = require('./tela');
const D = require('../jogos/dublagem');

// um som de verdade: o cabeçalho que o celular monta e as amostras
function wav(seg = 1, { taxa = 16000, codigo = 7, canais = 1 } = {}) {
  const n = Math.round(16000 * seg), b = Buffer.alloc(44 + n, 0xd5);
  b.write('RIFF', 0); b.writeUInt32LE(36 + n, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(codigo, 20); b.writeUInt16LE(canais, 22);
  b.writeUInt32LE(taxa, 24); b.writeUInt32LE(taxa, 28); b.writeUInt16LE(1, 32); b.writeUInt16LE(8, 34); b.write('data', 36); b.writeUInt32LE(n, 40);
  return b;
}
const d64 = (...a) => wav(...a).toString('base64');
const som = (j, i, k, d = d64(0.5), mais) => j.faz(i, 'dub_som', { k, tipo: 'audio/wav', d, n: j.r.r.n, ...mais });
const pronto = (j, i, k, p = 3) => j.faz(i, 'dub_som', { k, pronto: p, n: j.r.r.n });
const meus = (j, i) => j.ve(i).momentos;
const acaba = (j, i) => j.faz(i, 'dub_pronto', { n: j.r.r.n });
const grava = (j, i, fn = som) => { for (const k of meus(j, i)) assert.equal(fn(j, i, k), undefined); return acaba(j, i); };
const mesa = (n, fn) => { const j = sozinho('dublagem', n); for (const i of j.ids) grava(j, i, fn); return j; };
const passaTudo = (j) => { let v = 0; while (j.r.phase === 'dub_passa' && v++ < 40) j.vence(); return j; };
const vota = (j, i, id) => j.faz(i, 'dub_vota', { id, n: j.r.r.n });
const de = (j, i) => j.r.r.versoes.find((v) => v.q.includes(i));
const limpa = () => D.faxina(() => false);

test('som maior que 60 KB, tipo estranho ou base64 inválido é recusado', () => {
  const j = sozinho('dublagem', 3);
  assert.match(som(j, 'a', 0, Buffer.concat([wav(3), Buffer.alloc(20000)]).toString('base64')), /comprido/);
  assert.match(som(j, 'a', 0, d64(3.1)), /comprido/);
  for (const d of [null, 7, '', '%%%%', d64(0.5) + '!', d64(0.5).slice(0, -3), Buffer.from('\x1aE\xdf\xa3 isto é um webm de mentira, não um wav').toString('base64'), d64(0.5, { taxa: 8000 }), d64(0.5, { codigo: 1 }), d64(0.5, { canais: 2 }), d64(0)]) assert.match(som(j, 'a', 0, d) || '', /não deu certo/, String(d).slice(0, 20));
  assert.match(som(j, 'a', 0, d64(0.5), { tipo: 'text/html' }), /não deu certo/);
  const torto = wav(0.5); torto.writeUInt32LE(99, 40); assert.match(som(j, 'a', 0, torto.toString('base64')), /não deu certo/);
  for (const p of [12, -1, 1.5, '3', null]) assert.ok(j.faz('a', 'dub_som', { k: 0, pronto: p, n: j.r.r.n }), String(p));
  for (const k of [3, -1, '0', null]) som(j, 'a', k);
  assert.deepEqual(j.ve('a').sons, [null, null, null]); assert.equal(D.peso(), 0);
  assert.equal(som(j, 'a', 0, d64(3)), undefined); assert.ok(D.peso() <= 60 * 1024); limpa();
});

test('a ação precisa ser desta rodada', () => {
  const j = sozinho('dublagem', 3);
  j.faz('a', 'dub_som', { k: 0, pronto: 1, n: j.r.r.n - 1 }); assert.deepEqual(j.ve('a').sons, [null, null, null]);
  for (const i of j.ids) for (const k of meus(j, i)) pronto(j, i, k);
  j.faz('a', 'dub_pronto', { n: 0 }); assert.ok(!j.m.done(j.r, 'a'));
});

test('dá para ouvir e refazer antes de dizer que está pronto', () => {
  const j = sozinho('dublagem', 3);
  assert.match(acaba(j, 'a'), /Falta/); grava(j, 'a'); assert.ok(j.m.done(j.r, 'a'));
  const um = j.ve('a').sons[0].id; som(j, 'a', 0); assert.equal(j.ve('a').sons[0].id, um); // pronto é pronto
  j.faz('a', 'dub_muda', { n: j.r.r.n }); assert.ok(!j.m.done(j.r, 'a'));
  const peso = D.peso(); som(j, 'a', 0); assert.notEqual(j.ve('a').sons[0].id, um); assert.equal(D.peso(), peso); // o antigo saiu da memória
  assert.deepEqual(j.m.audios(j.r, { id: 'a' }, [um]), {}); pronto(j, 'a', 0); assert.ok(D.peso() < peso); limpa();
});

test('ninguém enche a memória trocando de gravação', () => {
  const j = sozinho('dublagem', 3); let nao = 0;
  for (let i = 0; i < 30; i++) if (/Calma/.test(som(j, 'a', i % 3) || '')) nao++;
  assert.ok(nao >= 20); assert.equal(som(j, 'b', 0), undefined); // o teto é de cada um
  const cheia = []; let recusa;
  for (let s = 0; s < 60 && !recusa; s++) { const q = sozinho('dublagem', 8); cheia.push(q); for (const i of q.ids) for (const k of [0, 1, 2]) recusa ||= som(q, i, k, d64(3)); }
  assert.match(recusa, /som pronto/); assert.ok(D.peso() <= D.TETO); assert.ok(cheia.length > 40);
  const q = cheia.at(-1); assert.equal(pronto(q, 'h', 2), undefined); limpa(); assert.equal(D.peso(), 0);
});

test('a sala cheia ocupa pouco mais de 1 MB', () => {
  const j = mesa(8, (q, i, k) => som(q, i, k, d64(3))); assert.equal(D.peso(), 24 * 48044);
  limpa();
});

test('até 8 pessoas, uma versão cada; 9 pessoas: 5 versões, todos participam', () => {
  for (let n = 3; n <= 20; n++) {
    const j = sozinho('dublagem', n), x = j.r.r;
    assert.equal(x.versoes.length, n <= 8 ? n : Math.min(8, Math.ceil(n / 2)), `${n} pessoas`);
    for (const i of j.ids) { const k = meus(j, i); assert.ok(k.length >= 1 && k.length <= 3); assert.equal(x.versoes.filter((v) => v.q.includes(i)).length, 1); }
    for (const v of x.versoes) assert.equal(v.q.length, 3);
  }
});

test('enquanto a mesa grava, ninguém recebe o som do outro, nem o da dupla', () => {
  const j = sozinho('dublagem', 10), x = j.r.r, v = x.versoes[0], [a, b] = v.q;
  som(j, a, 0); const id = j.ve(a).sons[0].id;
  assert.ok(!JSON.stringify(j.ve(b)).includes(id)); assert.deepEqual(j.m.audios(j.r, { id: b }, [id]), {});
  assert.deepEqual(Object.keys(j.m.audios(j.r, { id: a }, [id])), [id]); limpa();
});

test('a visão de cada fase é só isto', () => {
  const base = ['cena', 'delta', 'n'], j = sozinho('dublagem', 3), chaves = () => j.ids.concat('fora').map((i) => Object.keys(j.ve(i)).sort());
  for (const k of chaves()) assert.deepEqual(k, [...base, 'momentos', 'ms', 'quem', 'sons', 'tempo'].sort());
  for (const i of j.ids) grava(j, i);
  for (const k of chaves()) assert.deepEqual(k, [...base, 'ja', 'ms', 'qual', 'quantas', 'tempo', 'versoes'].sort());
  assert.equal(j.ve('a').ms, undefined); // sem relógio na tela, a mesa não ouve o tique por cima da cena
  passaTudo(j); assert.equal(j.r.phase, 'dub_vota');
  for (const k of chaves()) assert.deepEqual(k, [...base, 'meu', 'ms', 'tempo', 'versoes'].sort());
  vota(j, 'a', de(j, 'b').id); assert.ok(!JSON.stringify(j.ve('b')).includes('votos'));
  j.vence(); assert.equal(j.r.phase, 'dub_fim');
  for (const k of chaves()) assert.deepEqual(k, [...base, 'nada', 'venceu', 'versoes', 'votos'].sort());
  limpa();
});

test('cada som viaja poucas vezes, e na hora dele', () => {
  const j = mesa(4); assert.equal(j.r.phase, 'dub_passa');
  const ids = j.r.r.versoes.flatMap((v) => v.s.map((s) => s.id)), pede = (q, l) => Object.keys(j.m.audios(j.r, { id: q }, l));
  const a = j.r.r.versoes[0].q[0], b = j.r.r.versoes[1].q[0]; assert.equal(j.ve(a).versoes.length, 2); assert.equal(pede(a, ids).length, 6); // a da vez e a seguinte, nada além
  for (const lixo of [null, 'abc', [{}], ['__proto__', 'constructor'], [1]]) assert.deepEqual(pede(a, lixo), []);
  let n = 1; while (pede(a, ids).length) assert.ok(++n < 9); assert.ok(pede(b, ids).length); limpa();
});

test('as versões tocam uma a uma, com a cena no tempo certo', () => {
  const j = mesa(3), x = j.r.r; assert.equal(j.ve('a').ja, null); assert.equal(j.ve('a').qual, 0);
  const n = x.n; j.vence(); assert.ok(x.n > n); // o play
  const v = j.ve('b'); assert.ok(v.ja <= 0 && v.ja >= -D.ENTRADA * 1000);
  assert.ok(x.sec >= D.ENTRADA + D.CENA); j.vence(); assert.equal(j.ve('a').qual, 1); assert.ok(j.ve('a').ja <= 0); // a seguinte começa sozinha
  passaTudo(j); assert.equal(j.r.phase, 'dub_vota');
  for (let k = 0; k < 2; k++) assert.ok(D.MOMENTOS[k] + 3 < D.MOMENTOS[k + 1]); assert.ok(D.MOMENTOS[2] + 3 < D.CENA); limpa(); // nenhum som atropela o seguinte
});

test('ninguém vota na própria versão, nem na da sua dupla', () => {
  const j = passaTudo(mesa(10)), v = j.r.r.versoes[0], [a, b] = v.q, outra = j.r.r.versoes[1].id;
  for (const i of [a, b]) { assert.match(vota(j, i, v.id), /sua/); assert.ok(!j.m.done(j.r, i)); }
  for (const id of ['x', null, 99, '__proto__']) vota(j, a, id); assert.equal(j.ve(a).meu, null);
  vota(j, a, outra); assert.equal(j.ve(a).meu, outra); limpa();
});

test('1 ponto por voto e mais 2 para a vencedora, para a dupla toda', () => {
  const j = passaTudo(mesa(10)), x = j.r.r, [v, w] = x.versoes;
  for (const i of j.ids) vota(j, i, v.q.includes(i) ? w.id : v.id);
  assert.equal(j.r.phase, 'dub_fim'); for (const i of new Set(v.q)) assert.equal(x.delta[i], 10); for (const i of new Set(w.q)) assert.equal(x.delta[i], 2);
  assert.deepEqual(j.ve('a').venceu, [v.id]);
  const e = passaTudo(mesa(3)); for (const [a, b] of [['a', 'b'], ['b', 'c'], ['c', 'a']]) vota(e, a, de(e, b).id);
  assert.deepEqual(Object.values(e.r.r.delta), [3, 3, 3]); assert.deepEqual(e.m.PAYS.dublagem(e.r.r), []); limpa();
});

test('não gravou a tempo: som da casa no que falta, e quem não fez nada não passa vergonha', () => {
  const j = sozinho('dublagem', 4); som(j, 'a', 1); grava(j, 'b'); j.vence();
  assert.equal(j.r.phase, 'dub_passa'); assert.equal(j.r.r.versoes.length, 2);
  for (const s of de(j, 'a').s) assert.ok(s.id || D.CENAS[j.r.r.cena][1].includes(s.p));
  const n = sozinho('dublagem', 3); n.vence(); assert.equal(n.r.phase, 'dub_fim'); assert.equal(n.ve('a').nada, true); assert.deepEqual(n.m.PAYS.dublagem(n.r.r), []);
  const u = sozinho('dublagem', 3); som(u, 'a', 0); u.vence(); passaTudo(u); assert.equal(u.r.phase, 'dub_fim'); assert.equal(u.r.r.delta.a, 2); limpa(); // só uma: ganha sem votação
});

test('alguém da dupla sai gravando: o momento passa para quem ficou, com tempo para gravar', () => {
  const j = sozinho('dublagem', 10), v = j.r.r.versoes[0], [a, b] = v.q; grava(j, a); grava(j, b); const peso = D.peso();
  j.r.r.end = Date.now() + 2000; assert.ok(j.m.leave(j.r, a)); assert.deepEqual(v.q, [b, b, b]); assert.ok(!j.m.done(j.r, b)); assert.ok(D.peso() < peso);
  assert.deepEqual(j.ve(b).sons.map(Boolean), [false, true, false]); assert.ok(j.ve(b).ms > 20000); limpa();
});

test('alguém sai com a sessão andando: a versão da dupla continua, a de quem jogava só some', () => {
  const j = mesa(10), v = j.r.r.versoes[0], [a, b] = v.q, dele = v.s[0].id; j.vence();
  assert.ok(j.m.leave(j.r, a)); assert.deepEqual(new Set(v.q), new Set([b])); assert.ok(v.s[0].p >= 0); assert.deepEqual(j.m.audios(j.r, { id: b }, [dele]), {});
  const s = mesa(4); s.vence(); const atual = s.r.r.versoes[0].q[0], seg = s.r.r.versoes[1].id, n = s.r.r.n; assert.ok(s.m.leave(s.r, atual));
  assert.equal(s.r.r.versoes.length, 3); assert.equal(s.ve(seg).versoes[0].id, seg); assert.ok(s.r.r.n > n);
  const t = passaTudo(mesa(4)), fora = de(t, 'a').id; vota(t, 'b', fora); t.m.leave(t.r, 'a'); assert.ok(!t.m.done(t.r, 'b')); // o voto dado a quem saiu volta
  const u = passaTudo(mesa(4)); u.m.leave(u.r, 'a'); u.vence(); assert.equal(u.r.phase, 'dub_fim'); limpa();
});

test('quem chega no meio ganha uma versão se ainda der tempo; depois, só vota', () => {
  const j = sozinho('dublagem', 3); j.r.players.push({ id: 'z', name: 'Zé', score: 0 }); j.r.r.end = Date.now() + 1000;
  assert.ok(j.m.entra(j.r, 'z')); assert.deepEqual(meus(j, 'z'), [0, 1, 2]); assert.ok(j.ve('z').ms > 30000);
  const k = mesa(3); k.r.players.push({ id: 'z', name: 'Zé', score: 0 }); k.m.entra(k.r, 'z'); passaTudo(k); assert.equal(vota(k, 'z', de(k, 'a').id), undefined);
  for (const i of ['a', 'b', 'c']) vota(k, i, de(k, i === 'a' ? 'b' : 'a').id); assert.equal(k.r.phase, 'dub_fim'); assert.ok(!k.m.PAYS.dublagem(k.r.r).includes('z')); limpa();
});

test('os áudios somem quando a rodada acaba, quando a pessoa sai e quando a sala fecha', () => {
  const j = passaTudo(mesa(4)); assert.ok(D.peso()); const um = D.peso(); j.m.leave(j.r, 'a'); assert.ok(D.peso() < um);
  for (const i of ['b', 'c', 'd']) vota(j, i, de(j, i === 'b' ? 'c' : 'b').id); assert.equal(j.r.phase, 'dub_fim'); assert.equal(D.peso(), 0);
  const s = mesa(3); assert.ok(D.peso()); D.faxina((r) => r === s.r); assert.ok(D.peso()); s.r.r = null; s.r.phase = 'lobby'; D.faxina((r) => r === s.r); assert.equal(D.peso(), 0); // voltou para a sala
  mesa(3); assert.ok(D.peso()); D.faxina(() => false); assert.equal(D.peso(), 0); // a sala fechou
});

test('o som não está em nada que se guarda: nem no estado da sala, nem na memória da noite', () => {
  const j = sozinho('dublagem', 3), d = d64(1); som(j, 'a', 0, d); const tudo = JSON.stringify(j.r);
  assert.ok(!tudo.includes(d.slice(100, 160))); assert.ok(tudo.length < 4000); limpa();
});

const em = (st) => ({ phase: st.phase, n: st.n });
async function sala(n = 3) {
  const m = await abre(), a = await m.entra('Ana'), l = [a]; for (let i = 1; i < n; i++) l.push(await m.entra('P' + i, a.code));
  await a.espera((x) => x.st.players.length === n); a.manda({ t: 'lobby', kind: 'dublagem' }); a.manda({ t: 'start' });
  await a.espera((x) => x.st.phase === 'tutorial' || x.st.phase === 'dub_grava'); if (a.st.phase === 'tutorial') a.manda({ t: 'force' });
  for (const x of l) await x.espera((y) => y.st.phase === 'dub_grava');
  return l;
}

test('os áudios não vão para o arquivo de salas nem para a cópia dos celulares, e cada um viaja quando pedido', async () => {
  const [a, b, c] = await sala(), d = wav(3).fill(0x5a, 44).toString('base64'), pedaco = d.slice(200, 260), n = a.st.n;
  for (const x of [a, b, c]) for (const k of [0, 1, 2]) x.manda({ t: 'dub_som', k, tipo: 'audio/wav', d, n });
  for (const x of [a, b, c]) x.manda({ t: 'dub_pronto', n });
  await b.espera((x) => x.st.phase === 'dub_passa'); assert.equal(D.peso(), 9 * 48044);
  await a.espera((x) => x.msgs.some((m) => m.t === 'save' && m.rev > 12)); await new Promise((ok) => setTimeout(ok, 600));
  const disco = fs.readFileSync(process.env.DATA_FILE, 'utf8'); assert.ok(disco.includes('dub_passa')); assert.ok(!disco.includes(pedaco));
  for (const x of [a, b, c]) for (const m of x.msgs) { assert.ok(!JSON.stringify(m).includes(pedaco), m.t); if (m.t === 'save') assert.ok(m.blob.length < 6000, `cópia com ${m.blob.length}`); }
  const ids = b.st.versoes[0].s.map((s) => s.id); b.manda({ t: 'audios', ids }); await b.espera((x) => x.msgs.some((m) => m.t === 'audios'));
  assert.deepEqual(Object.values(b.msgs.find((m) => m.t === 'audios').audios), [d, d, d]); assert.ok(!a.msgs.some((m) => m.t === 'audios'));
  a.manda({ t: 'force', em: em(a.st) }); await b.espera((x) => x.st.ja !== null);
  a.manda({ t: 'lobby' }); await a.espera((x) => x.st.phase === 'lobby'); await new Promise((ok) => setTimeout(ok, 30)); assert.equal(D.peso(), 0);
  for (const x of [a, b, c]) await x.sai();
});

test('a sala fecha com todo mundo saindo, e nenhum som fica', async () => {
  const l = await sala(), n = l[0].st.n; for (const x of l) { x.manda({ t: 'dub_som', k: 0, tipo: 'audio/wav', d: d64(1), n }); await x.espera((y) => y.st.sons[0]); }
  assert.ok(D.peso()); for (const x of l) { x.manda({ t: 'leave' }); await x.espera((y) => y.msgs.some((m) => m.t === 'gone')); }
  assert.equal(D.peso(), 0); for (const x of l) await x.sai();
});

test('servidor reiniciou no meio: volta para a sala com aviso', () => {
  const s = fs.readFileSync(require.resolve('../server.js'), 'utf8'); assert.match(s, /function load\(\)[\s\S]{0,400}semSons\(r\)/); assert.match(s, /function restore\(r\) \{\s*semSons\(r\)/);
});

/* ---------- o celular ---------- */
const telas = { dublagem: ['Dublagem', 3] };
function app() { const c = abreApp({ telas }); Object.assign(c.c, { btoa, atob }); return c; }
const noJogo = (c, mais) => { c.ouve(estado({ kind: 'dublagem', phase: 'dub_grava', n: 5, cena: 0, momentos: [0, 1, 2], sons: [null, null, null], quem: ['a', 'a', 'a'], ms: 90000, tempo: 120, ...mais })); c.chega('/jogos.css'); c.chega('/jogos/dublagem.js'); return c; };

test('as cenas do celular são as do servidor, com os mesmos instantes', () => {
  const c = noJogo(app()), l = JSON.parse(c.roda('JSON.stringify([DUB_C.map((x) => x[0]), DUB_T, DUB_CENA, DUB_S.map((s) => s[0])])'));
  assert.deepEqual(l[0], D.CENAS.map((x) => x[0])); assert.deepEqual(l[1], D.MOMENTOS); assert.equal(l[2], D.CENA);
  assert.equal(D.CENAS.length, 12); assert.equal(new Set(l[3]).size, 12); for (const [, s] of D.CENAS) { assert.equal(new Set(s).size, 3); for (const p of s) assert.ok(p >= 0 && p < 12); }
});

test('toda cena e todo som pronto se desenham, sem pedaço faltando', () => {
  const c = noJogo(app());
  for (let i = 0; i < 12; i++) { const h = c.roda(`dubPalco(${i}, [1, 2, 3])`); assert.ok(!/undefined|NaN|null/.test(h), `cena ${i}`); assert.match(h, /<svg/); }
});

test('sem https ou sem microfone: explica sem culpa e deixa jogar com os sons prontos', () => {
  const c = noJogo(app()), h = c.tela(); assert.ok(!h.includes('data-a="dubGrava"')); assert.match(h, /microfone/); assert.match(h, /sons prontos/); assert.ok((h.match(/data-a="dubUsa"/g) || []).length === 12);
});

test('com microfone, a frase vem antes do botão e nada é pedido sozinho', () => {
  const c = app(); c.roda('var __pediu = 0; var isSecureContext = true; navigator.mediaDevices = { getUserMedia() { __pediu++; return new Promise(() => {}); } };'); noJogo(c);
  const h = c.tela(); assert.match(h, /só liga quando você toca em Gravar/); assert.ok(h.indexOf('só liga quando') < h.indexOf('data-a="dubGrava"')); assert.equal(c.roda('__pediu'), 0);
});

test('o microfone desliga ao sair da tela, mesmo que a permissão chegue depois', async () => {
  const c = app(); c.roda(`var __parou = 0, __da; var isSecureContext = true; navigator.mediaDevices = { getUserMedia: () => new Promise((ok) => { __da = ok; }) };
    var AudioContext = function () { return { state: 'running', sampleRate: 48000, currentTime: 0, resume() {}, createMediaStreamSource: () => ({ connect() {}, disconnect() {} }), createScriptProcessor: () => ({ connect() {}, disconnect() {} }), destination: {}, createGain: () => ({ gain: {}, connect() {} }) }; };`); noJogo(c);
  const fluxo = '({ getTracks: () => [{ stop() { __parou++; } }] })', fora = () => c.ouve(estado({ kind: 'dublagem', phase: 'lobby' }));
  c.roda('void A.dubGrava()'); fora(); c.roda(`__da(${fluxo})`); await new Promise((ok) => setImmediate(ok)); assert.equal(c.roda('__parou'), 1);
  noJogo2(c); c.roda('void A.dubGrava()'); c.roda(`__da(${fluxo})`); await new Promise((ok) => setImmediate(ok)); assert.equal(c.roda('__parou'), 1); assert.ok(c.roda('!!dub.rec')); fora(); c.roda('dubZela()'); assert.equal(c.roda('__parou'), 2); assert.ok(!c.roda('!!dub.rec'));
});
const noJogo2 = (c) => c.ouve(estado({ kind: 'dublagem', phase: 'dub_grava', n: 6, cena: 0, momentos: [0, 1, 2], sons: [null, null, null], quem: ['a', 'a', 'a'], ms: 90000, tempo: 120 }));

test('o som gravado vira o formato que o servidor aceita', () => {
  const c = noJogo(app()), d = c.roda('dubWav(Float32Array.from({ length: 16000 }, (_, i) => Math.sin(i / 9) * 0.5), 16000)');
  const j = sozinho('dublagem', 3); assert.equal(som(j, 'a', 0, d), undefined);
  const volta = c.roda(`Array.from(dubLe(${JSON.stringify(d)})).slice(0, 400)`); // ida e volta: a onda é a mesma
  let erro = 0; volta.forEach((v, i) => { erro = Math.max(erro, Math.abs(v - 0.9 * Math.sin(i / 9))); }); assert.ok(erro < 0.06, `erro ${erro}`);
  assert.equal(c.roda('dubWav(new Float32Array(16000), 16000)'), ''); // silêncio não é som
  const longo = c.roda('dubWav(Float32Array.from({ length: 48000 * 5 }, (_, i) => Math.sin(i / 20)), 48000)'); assert.equal(Buffer.from(longo, 'base64').length, 48044); limpa();
});
