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
const { RITMOS, VIDA, NIVEIS, TRAVAS: [TRAVA, ...MAIS], PERDAO, MEMORIA } = require('../jogos/central');

const relogio = Date.now;
let passou = 0;
const anda = (ms) => { passou += ms; Date.now = () => relogio() + passou; };
afterEach(() => { Date.now = relogio; passou = 0; });

const zs = (j) => j.r.r.cozinhas, z0 = (j) => zs(j)[0];
const da = (j, i) => zs(j).find((z) => z.ids.includes(i));
const dono = (z, c) => z.ids.find((i) => z.paineis[i].some((o) => o.id === c));
// espera o próximo prazo, seja qual for, e fecha
const vence = (j) => { anda(Math.max(0, j.r.r.end - Date.now()) + 1); j.vence(); };
// da mesa montada até as primeiras ordens
function joga(n, cfg) { const j = sozinho('central', n, cfg); for (const i of j.ids) j.faz(i, 'cen_ok'); while (zs(j).some((z) => z.folga)) vence(j); return j; }
const cumpre = (j, i) => { j.r.r.rajada = {}; const z = da(j, i), o = z.ordens[i], d = dono(z, o.c); j.faz(d, 'cen_mexe', { c: o.c, v: o.v }); return d; };
const bonus = (j, i) => zs(j).reduce((s, z) => s + z.mao.includes(i) + z.goela.includes(i), 0);
const longe = (j, i) => { const z = da(j, i); return z.nivel * 100 + z.feitos / z.ids.length; };
const pedido = (z, c) => Object.values(z.ordens).some((o) => o.c === c.id);
const solto = (z, i) => z.paineis[i].find((c) => c.tipo !== 'botao' && !pedido(z, c)); // um controle que ninguém pediu
const erra = (j, i) => { const c = solto(da(j, i), i); j.faz(i, 'cen_mexe', { c: c.id, v: c.v ? 0 : 1 }); return c; };
const ordemDe = (z, i, d) => { const c = z.paineis[d][z.ids.indexOf(i)]; z.ordens[i] = { ...z.ordens[i], c: c.id, v: c.tipo === 'botao' ? 1 : c.v ? 0 : 1 }; }; // a ordem de i passa a ser de um controle de d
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
  for (const i of j.ids) { const { ordem } = j.ve(i); assert.ok(ordem.nome && ordem.antes && ordem.ms > 17000, i); }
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

// prazo que venceu sem o alarme tocar: o relógio marca o mínimo, 50 ms, e k === 4 força esse caso
test('o relógio aponta para o prazo mais próximo, em todas as cozinhas', () => {
  const j = joga(12), certo = () => { const m = Math.max(Math.min(...zs(j).flatMap((z) => z.folga ? [z.folga] : Object.values(z.ordens).map((o) => o.fim))), Date.now() + 50); assert.ok(Math.abs(j.r.r.end - m) <= 60, `${j.r.r.end - m}`); };
  certo();
  for (let k = 0; k < 30; k++) { if (k % 3) { anda(k === 4 ? Math.max(200, j.r.r.end - Date.now() + 150) : 200); const z = zs(j)[k % 2]; if (!z.folga && !z.caiu) cumpre(j, z.ids[0]); } else vence(j); if (j.r.phase !== 'cen_joga') break; certo(); }
});

test('nunca pede o valor que já está, nem dois pedidos do mesmo controle, nem controle de quem caiu', () => {
  const j = joga(6), z = z0(j); let outros = 0, n = 0;
  sai(j, 'f'); anda(6000); z.vida = 99;
  for (const i of j.ids) if (i !== 'f') while (z.ordens[i].fim < Date.now()) j.vence();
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

test('nível novo: painel novo, menos tempo e baldes de volta, sem passar do começo', () => {
  for (const k of ['tranquilo', 'ligeiro']) assert.equal(RITMOS[k].prazos.length, NIVEIS);
  const j = joga(3, { cenRitmo: 'ligeiro' }), z = z0(j), nomes = Object.values(z.paineis).flat().map((c) => c.nome);
  z.vida = 3; passaNivel(j);
  assert.equal(z.nivel, 2); assert.equal(z.vida, 4); assert.equal(z.feitos, 0);
  assert.ok(!Object.values(z.paineis).flat().some((c) => nomes.includes(c.nome)));
  assert.equal(j.ve('a').phase, 'cen_nivel');
  j.faz('a', 'cen_mexe', { c: z.paineis.a[0].id, v: 1 }); assert.equal(z.feitos, 0); // no descanso nada conta
  vence(j); assert.equal(Object.values(z.ordens).reduce((m, o) => Math.min(m, o.t), 1e9), 11000);
  z.vida = VIDA; passaNivel(j); assert.equal(z.vida, VIDA);
});

test('ritmo tranquilo é o padrão: prazos da família, 2 baldes por nível e 4 + 2 x pessoas', () => {
  assert.deepEqual(RITMOS.tranquilo.prazos, [18, 16, 15, 14, 13, 12, 10, 8]); assert.deepEqual(RITMOS.ligeiro.prazos, [12, 11, 10, 9, 8, 7, 6, 5]);
  const j = joga(5), z = z0(j); z.vida = 2; assert.equal(j.ve('a').meta, 14);
  passaNivel(j); assert.equal(z.vida, 4); assert.equal(j.ve('a').prazo, 16);
  vence(j); z.vida = 5; passaNivel(j); assert.equal(z.vida, VIDA);
  const l = joga(5, { cenRitmo: 'ligeiro' }), y = z0(l); y.vida = 2; assert.equal(l.ve('a').meta, 15);
  passaNivel(l); assert.equal(y.vida, 3); assert.equal(l.ve('a').prazo, 11);
});

test('a partida tem 3 rodadas de padrão, só na Central, e o ajuste vale', () => {
  const j = sozinho('central', 3); assert.equal(j.m.rodadas(j.r), 3); assert.equal(j.r.cfg.rounds, 5);
  assert.equal(j.m.rodadas(sozinho('central', 3, { cenRodadas: 7 }).r), 7); assert.equal(j.m.rodadas(sozinho('stop', 3, { cenRodadas: 7 }).r), 5);
  assert.equal(j.m.setCfg({ cenRitmo: 'ligeiro', cenRodadas: 4 }, { cenRitmo: 'toString', cenRodadas: 99 }).cenRodadas, 20);
  assert.equal(j.m.setCfg({ cenRitmo: 'ligeiro' }, { cenRitmo: 'toString' }).cenRitmo, 'ligeiro');
});

/* ---------- apertar tudo ---------- */
test('mexer no que ninguém pediu trava só aquele painel, por pouco tempo e sem custar balde', () => {
  const j = joga(4), z = z0(j); erra(j, 'b');
  const v = j.ve('b'); assert.ok(v.trava.ms > TRAVA - 100 && v.trava.ms <= TRAVA); assert.equal(j.ve('a').trava, undefined); assert.equal(z.vida, VIDA);
  const c = solto(z, 'b'), antes = c.v; j.faz('b', 'cen_mexe', { c: c.id, v: antes ? 0 : 1, q: 9 });
  assert.equal(c.v, antes); assert.equal(j.ve('b').toque, 9); assert.equal(j.r.r.trava.b.n, 1); // travado: nada mexe, e insistir não aumenta
  z.ordens.a = { ...z.ordens.a, c: c.id, v: antes ? 0 : 1 }; const mexe = () => j.faz('b', 'cen_mexe', { c: c.id, v: antes ? 0 : 1 });
  mexe(); assert.equal(z.feitos, 0); anda(TRAVA + 1); assert.equal(j.ve('b').trava, undefined); mexe(); assert.equal(z.feitos, 1);
});

test('errar de novo em seguida trava por mais tempo; depois de um tempo sem errar, volta ao começo', () => {
  const j = joga(3), z = z0(j), erro = () => { for (const i of z.ids) z.ordens[i].c = -1; erra(j, 'b'); return j.ve('b').trava.t; };
  assert.equal(erro(), TRAVA);
  for (const t of [...MAIS, MAIS.at(-1)]) { anda(j.r.r.trava.b.ate - Date.now() + 1); assert.equal(erro(), t); }
  anda(MEMORIA + 1); assert.equal(erro(), TRAVA);
  for (const i of z.ids) ordemDe(z, i, 'a'); z.feitos = j.ve('a').meta - 1; erra(j, 'b'); j.r.r.trava.b.ate = Date.now() + 60000;
  cumpre(j, 'a'); assert.equal(z.nivel, 2); vence(j); assert.equal(j.ve('b').trava, undefined); // nível novo destrava
});

test('controle que acabou de ser pedido ou cumprido não trava ninguém; depois da folga, trava', () => {
  for (const [espera, trava] of [[PERDAO - 200, false], [PERDAO + 50, true]]) {
    const j = joga(4), z = z0(j), id = z.ordens.a.c, d = cumpre(j, 'a'); // cumprido
    for (const i of z.ids) if (z.ordens[i].c === id) z.ordens[i].c = -1;
    const c = z.paineis[d].find((q) => q.id === id); anda(espera); j.faz(d, 'cen_mexe', { c: id, v: c.tipo === 'botao' ? 1 : c.v ? 0 : 1 });
    assert.equal(!!j.ve(d).trava, trava, `cumprido há ${espera}`);
  }
  const j = joga(4), z = z0(j), [i, o] = Object.entries(z.ordens).sort((a, b) => a[1].fim - b[1].fim)[0], d = dono(z, o.c); vence(j); // venceu agora mesmo
  for (const q of z.ids) if (z.ordens[q].c === o.c) z.ordens[q].c = -1;
  j.faz(d, 'cen_mexe', { c: o.c, v: o.v }); assert.ok(!j.ve(d).trava, i);
});

test('roda pedida passando por outros números, e valor que já está, não são erro', () => {
  const j = joga(3), z = z0(j), c = z.paineis.b.find((q) => q.tipo === 'roda'); c.v = 0;
  for (const i of z.ids) z.ordens[i].c = -1; z.ordens.a = { ...z.ordens.a, c: c.id, v: 4 };
  for (const v of [1, 2, 3]) j.faz('b', 'cen_mexe', { c: c.id, v });
  assert.ok(!j.ve('b').trava); j.faz('b', 'cen_mexe', { c: c.id, v: 4 }); assert.equal(z.feitos, 1);
  const q = solto(z, 'c'); j.faz('c', 'cen_mexe', { c: q.id, v: q.v }); assert.ok(!j.ve('c').trava);
});

test('mais de 15 mexidas por segundo da mesma pessoa são ignoradas', () => {
  const j = joga(3), z = z0(j), c = z.paineis.b.find((q) => q.tipo === 'roda'); c.v = 0;
  for (const i of z.ids) z.ordens[i].c = -1; z.ordens.a = { ...z.ordens.a, c: c.id, v: 5 };
  for (let k = 0; k < 15; k++) j.faz('b', 'cen_mexe', { c: c.id, v: 1 + k % 4 });
  const antes = c.v; j.faz('b', 'cen_mexe', { c: c.id, v: 5 }); assert.equal(c.v, antes); assert.equal(z.feitos, 0);
  anda(1001); j.faz('b', 'cen_mexe', { c: c.id, v: 5 }); assert.equal(z.feitos, 1);
});

test('a mesa que aperta tudo sem parar, 4 vezes por segundo, não salva a ceia', () => {
  for (const cenRitmo of ['tranquilo', 'ligeiro']) for (const n of [3, 8]) for (let g = 0; g < 4; g++) {
    const j = joga(n, { cenRitmo }), z = z0(j), k = {};
    for (let t = 0; j.r.phase === 'cen_joga' && t < 4000; t++) {
      anda(250); for (let u = 0; u < 9 && j.r.phase === 'cen_joga' && j.r.r.end <= Date.now(); u++) j.vence();
      for (const i of j.ids) { if (j.r.phase !== 'cen_joga') break; k[i] = (k[i] || 0) + 1; const c = z.paineis[i][k[i] % 4]; j.faz(i, 'cen_mexe', { c: c.id, v: c.tipo === 'botao' ? 1 : c.tipo === 'chave' ? 1 - c.v : (c.v + 1) % 6 }); }
    }
    assert.ok(!z.salva, `${cenRitmo}, ${n} pessoas`);
  }
});

/* ---------- o que já passou despercebido ---------- */
test('na folga e com a cozinha caída, mexer não muda nada', () => {
  const j = joga(9), [a, b] = zs(j), c = a.paineis[a.ids[0]].find((q) => q.tipo === 'chave'), antes = c.v, mexe = () => j.faz(a.ids[0], 'cen_mexe', { c: c.id, v: 1 - antes });
  a.folga = Date.now() + 4000; mexe(); assert.equal(c.v, antes); a.folga = 0;
  a.vida = 0; a.caiu = true; const o = a.ordens[a.ids[1]]; o.c = c.id; o.v = 1 - antes; mexe();
  assert.equal(c.v, antes); assert.equal(a.feitos, 0); assert.deepEqual(j.r.r.trava, {}); assert.ok(!b.caiu);
});

test('quem ficou sem ordem recebe outra em 1 segundo, sem ninguém mexer em nada', () => {
  const j = joga(3), z = z0(j); z.vida = 99;
  for (const i of z.ids) z.paineis[i] = z.paineis[i].slice(0, 1); // só 3 controles: se dois estão com a mesma pessoa fora, falta ordem para alguém
  sai(j, 'c'); anda(5001); for (const i of z.ids) z.ordens[i].fim = Date.now() + 9000; z.ordens.a.fim = Date.now(); j.r.r.end = Date.now(); j.vence();
  for (const i of ['a', 'b']) for (const p of z.paineis[i]) p.tipo = 'chave';
  delete z.ordens.b; z.paineis.a.push({ id: 900, nome: 'Extra', art: 'o', verbos: ['Ligue', 'Desligue'], tipo: 'chave', v: 0 }, { id: 901, nome: 'Outro', art: 'o', verbos: ['Ligue', 'Desligue'], tipo: 'chave', v: 0 });
  volta(j, 'c'); z.ordens.a.fim = Date.now() + 9000; z.paineis.c = []; z.paineis.b = []; const guarda = z.paineis.a; z.paineis.a = guarda.filter((c) => c.id === z.ordens.a.c);
  if (!z.paineis.a.length) { z.paineis.a = [guarda[1]]; z.ordens.a.c = 900; z.ordens.a.v = 1; }
  j.vence(); assert.ok(!z.ordens.b); assert.ok(j.r.r.end - Date.now() <= 1100, 'o relógio foi só para o próximo prazo'); // não havia controle livre
  z.paineis.a = guarda; vence(j); assert.ok(z.ordens.b); assert.ok(z.ordens.c);
});

test('os pedidos se espalham: menos de 1 em 4 fica sem nenhum pedido no painel (ao acaso, seriam 30%)', () => {
  let vazios = 0, n = 0;
  for (let g = 0; g < 300; g++) { const z = z0(joga(6)), d = Object.values(z.ordens).map((o) => dono(z, o.c)); for (const i of z.ids) { n++; vazios += !d.includes(i); } }
  assert.ok(vazios / n < 0.25, `${(100 * vazios / n).toFixed(1)}% sem pedido`);
});

test('a meta só conta quem está com a tela ligada quando o nível começa', () => {
  const j = joga(5), z = z0(j); assert.equal(j.ve('a').meta, 14);
  sai(j, 'e'); assert.equal(j.ve('a').meta, 14); // no meio do nível não muda
  anda(6000); while (j.r.r.end < Date.now()) j.vence(); z.vida = VIDA;
  const n = z.nivel; while (z.nivel === n) cumpre(j, 'a'); vence(j);
  assert.equal(j.ve('a').meta, 12); volta(j, 'e'); assert.equal(j.ve('a').meta, 12);
  j.m.leave(j.r, 'e'); assert.equal(j.ve('a').meta, 12); j.m.leave(j.r, 'd'); assert.equal(j.ve('a').meta, 10);
});

/* ---------- fim ---------- */
test('oito níveis: a ceia está salva e cada um leva 8 pontos, fora os bônus', () => {
  const j = joga(3);
  while (j.r.phase === 'cen_joga') { if (z0(j).folga) vence(j); else passaNivel(j); }
  assert.equal(j.r.phase, 'cen_fim'); assert.ok(j.ve('a').cozinhas[0].salva);
  assert.deepEqual(j.r.players.map((p) => p.score - bonus(j, p.id)), [8, 8, 8]); assert.deepEqual(j.m.PAYS.central(j.r.r), []); // ninguém caiu, ninguém paga
});

test('uma cozinha cai e as outras continuam; quem foi mais longe leva mais 3', () => {
  const j = joga(20), [a, b, c] = zs(j);
  a.vida = 1; while (!a.caiu) { for (const z of [b, c]) z.vida = VIDA; vence(j); }
  assert.equal(j.r.phase, 'cen_joga'); assert.equal(j.ve(a.ids[0]).ordem, undefined); assert.ok(j.ve(b.ids[0]).ordem);
  b.vida = 99; c.vida = 99; if (!b.folga) passaNivel(j, b); // b chega ao 2
  b.vida = 1; c.vida = 1; while (j.r.phase === 'cen_joga') vence(j);
  const pts = (z) => new Set(z.ids.map((i) => j.r.players.find((p) => p.id === i).score - bonus(j, i)));
  assert.deepEqual([...pts(b)], [5]); assert.deepEqual([...pts(a)], [1]); assert.deepEqual([...pts(c)], [1]);
  assert.deepEqual(j.m.PAYS.central(j.r.r).sort(), [...a.ids, ...c.ids].filter((i) => longe(j, i) === Math.min(...[a, c].map((z) => longe(j, z.ids[0])))).sort());
  assert.deepEqual(j.ve('a').melhor, [1]);
});

test('uma cozinha só: ninguém ganha os 3 a mais, e a prenda sai entre todos', () => {
  const j = joga(4); while (j.r.phase === 'cen_joga') vence(j);
  assert.deepEqual(j.r.players.map((p) => p.score), [1, 1, 1, 1]);
  assert.deepEqual(j.m.PAYS.central(j.r.r).sort(), ['a', 'b', 'c', 'd']);
});

test('mesmo nível: ganha quem cumpriu mais dele, e a prenda sai da outra cozinha', () => {
  const j = joga(9), [a, b] = zs(j); cumpre(j, a.ids[0]); cumpre(j, a.ids[1]); cumpre(j, b.ids[0]); j.passa();
  assert.deepEqual(j.ve('a').melhor, [0]); assert.deepEqual(j.m.PAYS.central(j.r.r).sort(), [...b.ids].sort());
  for (const i of a.ids) assert.equal(j.r.r.delta[i], 4 + bonus(j, i));
  for (const i of b.ids) assert.equal(j.r.r.delta[i], 1 + bonus(j, i));
});

test('bônus: 1 para quem mais atendeu os outros, 1 para quem teve mais ordens cumpridas, e empate leva todos', () => {
  const j = joga(4), z = z0(j), da_ = (i, c, v) => { z.ordens[i] = { ...z.ordens[i], c: z.paineis[c][0].id, v: 1 }; z.paineis[c][0].tipo = 'chave'; z.paineis[c][0].v = 0; };
  const pede = (i, c) => { for (const q of z.ids) z.ordens[q].c = -1; da_(i, c); j.r.r.trava = {}; j.faz(c, 'cen_mexe', { c: z.paineis[c][0].id, v: 1 }); };
  pede('a', 'b'); pede('a', 'c'); pede('d', 'd'); pede('d', 'd'); // b e c atenderam 1 cada; d só atendeu a si mesmo
  assert.equal(z.feitos, 4); j.passa();
  assert.deepEqual([...z.mao].sort(), ['b', 'c']); assert.deepEqual([...z.goela].sort(), ['a', 'd']);
  assert.deepEqual(j.r.players.map((p) => p.score), [2, 2, 2, 2]);
  const v = j.ve('a'); assert.deepEqual(v.cozinhas[0].mao, z.mao); assert.deepEqual(v.cracha, {});
});

test('quem não levou bônus ganha um crachá de brincadeira, sem ponto', () => {
  const j = joga(20), [z] = zs(j); cumpre(j, z.ids[0]); j.passa();
  const v = j.ve('a'), com = new Set(zs(j).flatMap((q) => [...q.mao, ...q.goela]));
  assert.ok(com.size > 0 && com.size < 3); assert.deepEqual(Object.keys(v.cracha).sort(), j.ids.filter((i) => !com.has(i)).sort());
  assert.equal(new Set(Object.values(v.cracha)).size, 20 - com.size); // nenhum repetido
  for (const i of Object.keys(v.cracha)) assert.equal(v.delta[i], da(j, i) === z ? 4 : 1);
});

test('a culpa da ordem que queimou é do dono do controle, não de quem gritou', () => {
  let n = 0;
  for (let k = 0; k < 20; k++) {
    const j = joga(4), z = z0(j), [i, o] = Object.entries(z.ordens).sort((a, b) => a[1].fim - b[1].fim)[0], d = dono(z, o.c);
    vence(j); assert.deepEqual(j.r.r.queima, { [d]: 1 }); n += d !== i;
  }
  assert.ok(n > 5);
});

test('quem comanda encerra antes da hora, ou a 20 ms do fim de uma ordem: vale o nível em que a cozinha está', () => {
  for (const falta of [9000, 20]) {
    const j = joga(4); passaNivel(j); vence(j); if (falta < 100) anda(j.r.r.end - Date.now() - falta);
    j.passa(); assert.equal(j.r.phase, 'cen_fim'); assert.deepEqual(j.r.players.map((p) => p.score - bonus(j, p.id)), [2, 2, 2, 2]);
  }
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
  assert.equal(j.ve(z.ids[0]).meta, 12); // 4 + 2 x 4
});

test('sair pode completar o nível, e a cozinha que esvazia não segura as outras', () => {
  const j = joga(4), z = z0(j); z.feitos = 10;
  j.m.leave(j.r, 'd'); assert.equal(z.nivel, 2);
  const g = joga(9), menor = zs(g).find((q) => q.ids.length === 4);
  for (const i of [...menor.ids]) assert.equal(g.m.leave(g.r, i), true);
  assert.ok(menor.caiu); assert.equal(g.r.phase, 'cen_joga'); assert.ok(g.ve(zs(g).find((q) => q !== menor).ids[0]).ordem);
});

test('quem apaga a tela não custa vida; ao voltar, recebe ordem de novo', () => {
  const j = joga(4), z = z0(j); sai(j, 'd');
  const dele = () => z.ids.filter((i) => z.ordens[i] && dono(z, z.ordens[i].c) === 'd');
  z.ordens.a.c = z.paineis.d[0].id; z.ordens.a.fim = Math.min(...Object.values(z.ordens).map((o) => o.fim)) - 200; anda(z.ordens.a.fim - Date.now() + 1); j.r.r.end = z.ordens.a.fim; j.vence();
  assert.equal(z.vida, VIDA); assert.ok(!z.ordens.d); assert.deepEqual(dele(), []);
  volta(j, 'd'); cumpre(j, 'a'); assert.ok(z.ordens.d);
});

test('todas as telas apagadas: a cozinha espera, e volta sem castigo', () => {
  const j = joga(3), z = z0(j); for (const i of j.ids) sai(j, i);
  vence(j); const { k } = j.r.r; j.vence(); assert.equal(j.r.r.k, k); // parou de marcar
  anda(600000); for (const i of j.ids) volta(j, i); j.m.arm(j.r, true);
  assert.ok(j.ve('a').ordem.ms > 1500); vence(j);
  assert.equal(z.vida, VIDA); for (const i of j.ids) assert.ok(z.ordens[i].fim > Date.now() + 17000);
});

test('o servidor voltou muito depois: as ordens vencidas não derrubam a cozinha', () => {
  const j = joga(8), z = z0(j); z.vida = 1; anda(90000);
  j.r = JSON.parse(JSON.stringify(j.r)); const w = j.r.r.cozinhas[0];
  j.m.arm(j.r, true); assert.ok(j.r.r.end - Date.now() > 1900);
  const o = w.ordens.a; j.m.acts.cen_mexe(j.r, { id: dono(w, o.c) }, { c: o.c, v: o.v }); // alguém ainda cumpre uma nesse instante
  assert.equal(w.feitos, 1);
  anda(100); j.m.vence(j.r);
  assert.equal(w.vida, 1); assert.equal(j.r.phase, 'cen_joga'); for (const i of w.ids) assert.ok(w.ordens[i].fim > Date.now());
});

test('partida inteira só de bots chega ao fim', () => {
  const j = sozinho('central', 9);
  for (let k = 0; k < 4000 && j.r.phase !== 'cen_fim'; k++) { for (const p of j.r.players) j.m.bot(j.r, p, j.m.acts); anda(900); while (j.r.phase === 'cen_joga' && j.r.r.end <= Date.now()) j.vence(); }
  assert.equal(j.r.phase, 'cen_fim'); assert.ok(j.r.players.every((p) => p.score >= 1));
});

/* ---------- a página ---------- */
test('nenhum script da página declara um nome que outro já usa', () => { // no navegador, o segundo arquivo inteiro deixa de carregar
  const pub = (f) => fs.readFileSync(path.join(__dirname, '..', 'public', f), 'utf8');
  const l = [...pub('index.html').matchAll(/<script src="\/([^"]+)"/g)].map((m) => pub(m[1]));
  assert.ok(l.length > 15); assert.doesNotThrow(() => new vm.Script(l.join('\n;\n')));
});

// um pedaço do script do celular, rodando com relógio e estado de mentira
function celular(calmo = false) {
  const txt = fs.readFileSync(path.join(__dirname, '..', 'public', 'jogos', 'central.js'), 'utf8').replace(/\r\n/g, '\n');
  const pega = (ini) => { const i = txt.indexOf(ini); assert.ok(i >= 0, ini); return txt.slice(i, txt.indexOf('\n}', i) + 2); };
  const x = vm.createContext({ S: { st: {} }, calm: { matches: calmo }, t: 0 });
  vm.runInContext(`const performance = { now: () => t }; ${pega('function cenPrazo(')}\n${pega('function cenBarra(')}`, x);
  return x;
}
test('a barra do prazo não ganha tempo quando a tela é redesenhada', () => {
  const x = celular(), o = { n: 1, t: 10000, ms: 10000 };
  const p = x.cenPrazo(o), { k } = p, estilo = x.cenBarra(p);
  for (x.t = 300; x.t < 9000; x.t += 700) { const q = x.cenPrazo(o); assert.equal(q.fim, 10000); assert.equal(q.k, k); assert.equal(x.cenBarra(q), estilo); }
  x.t = 4000; assert.equal(x.cenPrazo({ n: 1, t: 10000, ms: 6050 }).k, k); // visão nova da mesma ordem: a barra segue
  assert.equal(x.cenPrazo({ n: 2, t: 9000, ms: 9000 }).fim, 13000);
});
test('com movimento reduzido, redesenhar não enche a barra de novo', () => {
  const x = celular(true), o = { n: 1, t: 10000, ms: 10000 };
  assert.match(x.cenBarra(x.cenPrazo(o)), /scaleX\(1\.000\)/); x.t = 6000; assert.match(x.cenBarra(x.cenPrazo(o)), /scaleX\(0\.400\)/);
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
  if (quem === ana) { assert.ok(ana.st.trava.ms > 1000); await dorme(TRAVA + 50); } // mexeu no que ninguém pediu: o painel dela travou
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
