'use strict';
const { test, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const WebSocket = require('ws');
const { sozinho } = require('./jogo');
const { abre } = require('./mesa');
const { CONTROLES } = require('../acervo/central');
const { prazo, VIDA, NIVEIS } = require('../jogos/central');

const relogio = Date.now;
let passou = 0;
const anda = (ms) => { passou += ms; Date.now = () => relogio() + passou; };
afterEach(() => { Date.now = relogio; passou = 0; });

const zs = (j) => j.r.r.cozinhas, z0 = (j) => zs(j)[0];
const da = (j, i) => zs(j).find((z) => z.ids.includes(i));
const dono = (z, c) => z.ids.find((i) => z.paineis[i].some((o) => o.id === c));
// espera o próximo prazo, seja qual for, e fecha
const vence = (j) => { anda(Math.max(0, j.r.r.end - Date.now()) + 1); j.passa(); };
// da mesa montada até as primeiras ordens
function joga(n) { const j = sozinho('central', n); for (const i of j.ids) j.faz(i, 'cen_ok'); while (zs(j).some((z) => z.folga)) vence(j); return j; }
const cumpre = (j, i) => { const z = da(j, i), o = z.ordens[i], d = dono(z, o.c); j.faz(d, 'cen_mexe', { c: o.c, v: o.v }); return d; };
const sai = (j, i) => { j.r.players.find((p) => p.id === i).away = Date.now(); };
const volta = (j, i) => { j.r.players.find((p) => p.id === i).away = 0; };
const passaNivel = (j, z = z0(j)) => { const n = z.nivel; while (z.nivel === n && !z.salva) cumpre(j, z.ids.find((i) => z.ordens[i])); };

/* ---------- o conteúdo ---------- */
test('pelo menos 120 controles, de até 22 letras, sem palavra repetida entre dois nomes', () => {
  assert.ok(CONTROLES.length >= 120, `só ${CONTROLES.length}`);
  const donos = new Map();
  for (const { nome, verbos, tipo } of CONTROLES) {
    assert.ok([...nome].length <= 22, nome);
    assert.equal(tipo === 'roda', /em #$/.test(verbos[0]), nome);
    for (const v of verbos) assert.match(v, /^[A-ZÀ-Ú]/, nome);
    for (const p of new Set(nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[\s-]+/).filter((t) => t.length > 3))) {
      assert.ok(!donos.has(p), `${nome} e ${donos.get(p)} têm "${p}"`); donos.set(p, nome);
    }
  }
  for (const [t, n] of [['chave', 40], ['botao', 20], ['roda', 20]]) assert.ok(CONTROLES.filter((c) => c.tipo === t).length >= n, t); // 20 pessoas com 4 cada, sem repetir
});

/* ---------- a mesa ---------- */
test('20 pessoas: três cozinhas de 6 ou 7, e nenhum nome repetido na sala', () => {
  const j = sozinho('central', 20);
  assert.deepEqual(zs(j).map((z) => z.ids.length).sort(), [6, 7, 7]);
  assert.equal(new Set(zs(j).flatMap((z) => z.ids)).size, 20);
  for (const [n, k] of [[3, 1], [8, 1], [9, 2], [16, 2], [17, 3]]) assert.equal(zs(sozinho('central', n)).length, k, `${n} pessoas`);
  const l = zs(j).flatMap((z) => Object.values(z.paineis).flat());
  assert.equal(l.length, 80); assert.equal(new Set(l.map((c) => c.nome)).size, 80); assert.equal(new Set(l.map((c) => c.id)).size, 80);
  for (const z of zs(j)) for (const p of Object.values(z.paineis)) assert.deepEqual(p.map((c) => c.tipo).sort(), ['botao', 'chave', 'chave', 'roda']);
});

test('todos prontos: a contagem corre, e então cada um recebe uma ordem', () => {
  const j = sozinho('central', 4);
  assert.equal(j.r.phase, 'cen_pronto'); assert.equal(j.ve('a').painel.length, 4);
  for (const i of j.ids) j.faz(i, 'cen_ok');
  assert.equal(j.r.phase, 'cen_joga');
  assert.equal(j.ve('a').phase, 'cen_nivel'); assert.ok(j.ve('a').ms > 4000);
  vence(j);
  assert.equal(j.ve('a').phase, undefined); // a tela volta a ser a fase da sala
  for (const i of j.ids) { const { ordem } = j.ve(i); assert.ok(ordem.nome && ordem.antes && ordem.ms > 11000, i); }
});

/* ---------- ordens ---------- */
test('mexer no controle certo cumpre a ordem de quem gritou', () => {
  const j = joga(4), z = z0(j), antes = z.ordens.a.n, d = cumpre(j, 'a');
  assert.equal(z.feitos, 1); assert.equal(z.vida, VIDA);
  assert.notEqual(z.ordens.a.n, antes); assert.equal(j.ve('a').ordem.por, 'fez');
  assert.equal(j.ve(d).fez, 1);
});

test('controle que ninguém pediu não muda vida nem conta, e o valor fica', () => {
  const j = joga(4), z = z0(j), pedidos = () => Object.values(z.ordens).map((o) => o.c);
  const c = z.paineis.b.find((o) => o.tipo === 'roda'), v = [0, 1, 2, 3, 4, 5].find((n) => n !== c.v && !Object.values(z.ordens).some((o) => o.c === c.id && o.v === n)), antes = pedidos();
  j.faz('b', 'cen_mexe', { c: c.id, v, q: 7 });
  assert.equal(c.v, v); assert.equal(z.feitos, 0); assert.equal(z.vida, VIDA); assert.deepEqual(pedidos(), antes);
  assert.equal(j.ve('b').toque, 7); assert.equal(j.ve('a').toque, 0);
});

test('valor sem sentido e controle dos outros são ignorados', () => {
  const j = joga(3), z = z0(j), c = z.paineis.a.find((o) => o.tipo === 'roda'), antes = c.v;
  for (const v of [-1, 6, 1.5, '3', null, undefined]) j.faz('a', 'cen_mexe', { c: c.id, v });
  j.faz('b', 'cen_mexe', { c: c.id, v: (antes + 1) % 6 }); // não é dela
  j.faz('a', 'cen_mexe', {});
  assert.equal(c.v, antes);
});

test('ordem vencida tira 1 de vida e vem outra', () => {
  const j = joga(4), z = z0(j), [i] = Object.entries(z.ordens).sort((a, b) => a[1].fim - b[1].fim)[0], n = z.ordens[i].n;
  vence(j);
  assert.equal(z.vida, VIDA - 1); assert.notEqual(z.ordens[i].n, n); assert.equal(j.ve(i).ordem.por, 'venceu');
  assert.equal(j.r.phase, 'cen_joga');
});

test('o relógio aponta para o prazo mais próximo, em todas as cozinhas', () => {
  const j = joga(12), certo = () => { const m = Math.min(...zs(j).flatMap((z) => z.folga ? [z.folga] : Object.values(z.ordens).map((o) => o.fim))); assert.ok(Math.abs(j.r.r.end - m) <= 60, `${j.r.r.end - m}`); };
  certo();
  for (let k = 0; k < 30; k++) { if (k % 3) { anda(200); const z = zs(j)[k % 2]; if (!z.folga && !z.caiu) cumpre(j, z.ids[0]); } else vence(j); if (j.r.phase !== 'cen_joga') break; certo(); }
});

test('nunca pede o valor que já está, nem dois pedidos do mesmo controle, nem controle de quem caiu', () => {
  const j = joga(6), z = z0(j); let outros = 0, n = 0;
  sai(j, 'f'); anda(6000); z.vida = 99;
  for (const i of j.ids) if (i !== 'f') while (z.ordens[i].fim < Date.now()) j.passa();
  cumpre(j, 'a');
  while (n < 500) {
    const l = Object.entries(z.ordens);
    assert.ok(!z.ordens.f); assert.equal(new Set(l.map(([, o]) => o.c)).size, l.length);
    for (const [i, o] of l) {
      const d = dono(z, o.c), c = z.paineis[d].find((q) => q.id === o.c);
      assert.notEqual(d, 'f'); assert.notEqual(c.v, o.v);
      if (i === 'a') { n++; outros += d !== 'a'; }
    }
    z.feitos = 0; cumpre(j, 'a');
  }
  assert.ok(outros > 340 && outros < 460, `${outros} de 500 eram de outra pessoa`);
});

test('prazos: 12, 11, 10… até 5; o painel muda e a vida volta 1, sem passar do começo', () => {
  assert.deepEqual(Array.from({ length: NIVEIS }, (_, k) => prazo(k + 1)), [12, 11, 10, 9, 8, 7, 6, 5]);
  const j = joga(3), z = z0(j), nomes = Object.values(z.paineis).flat().map((c) => c.nome);
  z.vida = 3; passaNivel(j);
  assert.equal(z.nivel, 2); assert.equal(z.vida, 4); assert.equal(z.feitos, 0);
  assert.ok(!Object.values(z.paineis).flat().some((c) => nomes.includes(c.nome)));
  assert.equal(j.ve('a').phase, 'cen_nivel');
  j.faz('a', 'cen_mexe', { c: z.paineis.a[0].id, v: 1 }); assert.equal(z.feitos, 0); // no descanso nada conta
  vence(j); assert.equal(Object.values(z.ordens).reduce((m, o) => Math.min(m, o.t), 1e9), 11000);
  z.vida = VIDA; passaNivel(j); assert.equal(z.vida, VIDA);
});

/* ---------- fim ---------- */
test('oito níveis: a ceia está salva e cada um leva 8 pontos', () => {
  const j = joga(3);
  while (j.r.phase === 'cen_joga') { if (z0(j).folga) vence(j); else passaNivel(j); }
  assert.equal(j.r.phase, 'cen_fim'); assert.ok(j.ve('a').cozinhas[0].salva);
  assert.deepEqual(j.r.players.map((p) => p.score), [8, 8, 8]);
});

test('uma cozinha cai e as outras continuam; quem foi mais longe leva mais 3', () => {
  const j = joga(20), [a, b, c] = zs(j);
  a.vida = 1; while (!a.caiu) { for (const z of [b, c]) z.vida = VIDA; vence(j); }
  assert.equal(j.r.phase, 'cen_joga'); assert.equal(j.ve(a.ids[0]).ordem, undefined); assert.ok(j.ve(b.ids[0]).ordem);
  b.vida = 99; c.vida = 99; if (!b.folga) passaNivel(j, b); // b chega ao 2
  b.vida = 1; c.vida = 1; while (j.r.phase === 'cen_joga') vence(j);
  const pts = (z) => new Set(z.ids.map((i) => j.r.players.find((p) => p.id === i).score));
  assert.deepEqual([...pts(b)], [5]); assert.deepEqual([...pts(a)], [1]); assert.deepEqual([...pts(c)], [1]);
  assert.deepEqual(j.ve('a').melhor, [1]);
});

test('uma cozinha só: ninguém ganha os 3 a mais; quem deixou queimar paga a prenda', () => {
  const j = joga(4); while (j.r.phase === 'cen_joga') vence(j);
  assert.deepEqual(j.r.players.map((p) => p.score), [1, 1, 1, 1]);
  const { PAYS } = j.m, x = { ids: ['a', 'b', 'c'], delta: { a: 1, b: 1, c: 1 }, queima: { b: 2, c: 1 } };
  assert.deepEqual(PAYS.central(x), ['b']); assert.deepEqual(PAYS.central({ ...x, queima: {} }), []);
});

test('quem comanda encerra antes da hora: vale o nível em que a cozinha está', () => {
  const j = joga(4); passaNivel(j); vence(j); j.passa();
  assert.equal(j.r.phase, 'cen_fim'); assert.deepEqual(j.r.players.map((p) => p.score), [2, 2, 2, 2]);
});

/* ---------- o que cada celular vê ---------- */
test('a visão só traz o meu painel, a minha ordem e a vida de cada cozinha', () => {
  const j = joga(12), v = j.ve('a'), t = JSON.stringify(v), z = da(j, 'a');
  assert.deepEqual(v.painel.map((c) => c.id), z.paineis.a.map((c) => c.id));
  assert.deepEqual(v.cozinhas.map((o) => o.vida), [6, 6]);
  const meu = z.ordens.a.c;
  for (const q of zs(j)) for (const i of q.ids) if (i !== 'a') for (const c of q.paineis[i]) if (c.id !== meu) assert.ok(!t.includes(c.nome), c.nome);
  const fora = j.ve('z'); assert.equal(fora.painel, undefined); assert.equal(fora.ordem, undefined); assert.equal(fora.cozinhas.length, 2);
});

/* ---------- gente que cai, sai e volta ---------- */
test('alguém sai: os controles dela somem e as ordens deles são trocadas, sem castigo', () => {
  const j = joga(5), z = z0(j), s = dono(z, z.ordens.a.c) === 'a' ? 'b' : dono(z, z.ordens.a.c), dela = z.paineis[s].map((c) => c.id);
  assert.equal(j.m.leave(j.r, s), true);
  assert.ok(!z.ids.includes(s) && !z.paineis[s] && !z.ordens[s]); assert.equal(z.vida, VIDA);
  for (const i of z.ids) assert.ok(z.ordens[i] && !dela.includes(z.ordens[i].c));
  assert.equal(j.ve(z.ids[0]).meta, 12);
});

test('sair pode completar o nível, e a cozinha que esvazia não segura as outras', () => {
  const j = joga(4), z = z0(j); z.feitos = 9;
  j.m.leave(j.r, 'd'); assert.equal(z.nivel, 2);
  const g = joga(9), menor = zs(g).find((q) => q.ids.length === 4);
  for (const i of [...menor.ids]) assert.equal(g.m.leave(g.r, i), true);
  assert.ok(menor.caiu); assert.equal(g.r.phase, 'cen_joga'); assert.ok(g.ve(zs(g).find((q) => q !== menor).ids[0]).ordem);
});

test('quem apaga a tela não custa vida; ao voltar, recebe ordem de novo', () => {
  const j = joga(4), z = z0(j); sai(j, 'd');
  const dele = () => z.ids.filter((i) => z.ordens[i] && dono(z, z.ordens[i].c) === 'd');
  z.ordens.a.c = z.paineis.d[0].id; z.ordens.a.fim = Math.min(...Object.values(z.ordens).map((o) => o.fim)) - 200; anda(z.ordens.a.fim - Date.now() + 1); j.r.r.end = z.ordens.a.fim; j.passa();
  assert.equal(z.vida, VIDA); assert.ok(!z.ordens.d); assert.deepEqual(dele(), []);
  volta(j, 'd'); cumpre(j, 'a'); assert.ok(z.ordens.d);
});

test('todas as telas apagadas: a cozinha espera, e volta sem castigo', () => {
  const j = joga(3), z = z0(j); for (const i of j.ids) sai(j, i);
  vence(j); const { k } = j.r.r; j.passa(); assert.equal(j.r.r.k, k); // parou de marcar
  anda(600000); for (const i of j.ids) volta(j, i); j.m.arm(j.r, true);
  assert.ok(j.ve('a').ordem.ms > 1500); vence(j);
  assert.equal(z.vida, VIDA); for (const i of j.ids) assert.ok(z.ordens[i].fim > Date.now() + 11000);
});

test('o servidor voltou muito depois: as ordens vencidas não derrubam a cozinha', () => {
  const j = joga(8), z = z0(j); z.vida = 1; anda(90000);
  j.r = JSON.parse(JSON.stringify(j.r)); const w = j.r.r.cozinhas[0];
  j.m.arm(j.r, true); assert.ok(j.r.r.end - Date.now() > 1900);
  const o = w.ordens.a; j.m.acts.cen_mexe(j.r, { id: dono(w, o.c) }, { c: o.c, v: o.v }); // alguém ainda cumpre uma nesse instante
  assert.equal(w.feitos, 1);
  anda(100); j.m.force(j.r);
  assert.equal(w.vida, 1); assert.equal(j.r.phase, 'cen_joga'); for (const i of w.ids) assert.ok(w.ordens[i].fim > Date.now());
});

test('partida inteira só de bots chega ao fim', () => {
  const j = sozinho('central', 9);
  for (let k = 0; k < 4000 && j.r.phase !== 'cen_fim'; k++) { for (const p of j.r.players) j.m.bot(j.r, p, j.m.acts); anda(900); while (j.r.phase === 'cen_joga' && j.r.r.end <= Date.now()) j.passa(); }
  assert.equal(j.r.phase, 'cen_fim'); assert.ok(j.r.players.every((p) => p.score >= 1));
});

/* ---------- a página ---------- */
test('nenhum script da página declara um nome que outro já usa', () => { // no navegador, o segundo arquivo inteiro deixa de carregar
  const pub = (f) => fs.readFileSync(path.join(__dirname, '..', 'public', f), 'utf8');
  const l = [...pub('index.html').matchAll(/<script src="\/([^"]+)"/g)].map((m) => pub(m[1]));
  assert.ok(l.length > 15); assert.doesNotThrow(() => new vm.Script(l.join('\n;\n')));
});

/* ---------- pelo servidor ---------- */
test('no servidor: mexer sem ninguém pedir só avisa quem mexeu; cumprir avisa a cozinha', async () => {
  const m = await abre(), a = await m.entra('Ana'), l = [a, await m.entra('Beto', a.code), await m.entra('Caio', a.code)];
  await a.espera((c) => c.st.players.length === 3);
  a.manda({ t: 'kind', kind: 'central' }); await a.espera((c) => c.st.kind === 'central'); a.manda({ t: 'start' });
  for (const c of l) { await c.espera((x) => x.st.phase === 'cen_pronto'); c.manda({ t: 'cen_ok' }); }
  for (const c of l) await c.espera((x) => x.st.phase === 'cen_nivel');
  for (const c of l) await c.espera((x) => x.st.phase === 'cen_joga' && x.st.ordem, 7000);
  const estados = (c) => c.msgs.filter((x) => x.t === 'state').length, [ana, beto, caio] = l, antes = [estados(beto), estados(caio)];
  const pedidos = l.map((c) => c.st.ordem.nome), livre = ana.st.painel.find((c) => c.tipo !== 'botao' && !pedidos.includes(c.nome));
  ana.manda({ t: 'cen_mexe', c: livre.id, v: livre.v ? 0 : 1, q: 1 });
  await ana.espera((x) => x.st.toque === 1);
  await new Promise((ok) => setTimeout(ok, 120));
  assert.deepEqual([estados(beto), estados(caio)], antes);
  const { ordem } = beto.st, quem = l.find((c) => c.st.painel.some((o) => o.nome === ordem.nome)), c = quem.st.painel.find((o) => o.nome === ordem.nome);
  quem.manda({ t: 'cen_mexe', c: c.id, v: c.tipo === 'botao' ? 1 : c.tipo === 'chave' ? 1 - c.v : Number(ordem.depois.match(/\d/)[0]), q: 2 });
  for (const x of l) await x.espera((y) => y.st.feitos === 1);
  assert.notEqual(beto.st.ordem.n, ordem.n);
  for (const x of l) await x.sai();
});

const dorme = (ms) => new Promise((ok) => setTimeout(ok, ms));
const estados = (c) => c.msgs.filter((x) => x.t === 'state').length;
async function mesa(kind) {
  const m = await abre(), a = await m.entra('Ana'), l = [a, await m.entra('Beto', a.code), await m.entra('Caio', a.code)];
  await a.espera((c) => c.st.players.length === 3);
  a.manda({ t: 'kind', kind }); await a.espera((c) => c.st.kind === kind); a.manda({ t: 'start' });
  for (const c of l) await c.espera((x) => x.st.kind === kind && x.st.phase !== 'lobby');
  return { m, l };
}

test('jogo sem "calado" continua mandando todo estado a todos, mesmo sem mudança', async () => {
  const { l } = await mesa('linha'); await dorme(80);
  const antes = l.map(estados), igual = JSON.stringify({ ...l[1].st, ms: 0 });
  for (let k = 0; k < 3; k++) l[0].manda({ t: 'lin_poe', n: -1, at: 0 }); // não muda nada
  for (const [i, c] of l.entries()) await c.espera(() => estados(c) === antes[i] + 3);
  assert.equal(JSON.stringify({ ...l[1].st, ms: 0 }), igual);
  // e a Central, fora da fase de tempo real, também
  const { l: z } = await mesa('central'); await dorme(80);
  const n = z.map(estados); z[0].manda({ t: 'cen_mexe', c: -1, v: 0 });
  for (const [i, c] of z.entries()) await c.espera(() => estados(c) === n[i] + 1);
  for (const c of [...l, ...z]) await c.sai();
});

test('quem reconecta sempre recebe a visão, mesmo que nada tenha mudado', async () => {
  const { m, l } = await mesa('central'), [a, b] = l, { token } = b.msgs.find((x) => x.t === 'hello');
  for (const c of l) c.manda({ t: 'cen_ok' });
  for (const c of l) await c.espera((x) => x.st.phase === 'cen_nivel');
  await dorme(80);
  let n = estados(b); b.manda({ t: 'resume', code: a.code, token }); // no mesmo fio
  await b.espera(() => estados(b) > n); assert.equal(b.st.phase, 'cen_nivel');
  const ws = new WebSocket(m.url.replace('http', 'ws')), veio = new Promise((ok) => ws.on('message', (d) => { const x = JSON.parse(d); if (x.t === 'state') ok(x); })); // num fio novo, com o antigo ainda aberto
  ws.on('open', () => ws.send(JSON.stringify({ t: 'resume', code: a.code, token })));
  const v = await veio; assert.equal(v.me, b.st.me); assert.equal(v.phase, 'cen_nivel'); assert.equal(v.painel.length, 4);
  ws.close(); for (const c of l) await c.sai();
});
