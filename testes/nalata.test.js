'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { sozinho, ajuda } = require('./jogo');
const { monta } = require('../jogos/base');
const { abre } = require('./mesa');
const { CATS, FORA, SIMBOLOS, VIRA, NOTA, ALVO, TETOS } = require('../jogos/nalata');
const { GRUPOS, TODAS } = require('../acervo/stop');

const vira = (j) => { assert.equal(j.r.phase, 'lat_vira'); j.vence(); };
const ateDuelo = (j) => { let k = 0; while (!j.r.r.duelo) { assert.ok(k++ < 50); vira(j); } return j.r.r.duelo; };
const abreDuelo = (j) => { const d = ateDuelo(j); j.vence(); assert.equal(j.r.phase, 'lat_duelo'); return d; };
const juizes = (j) => j.r.r.ids.filter((i) => !j.r.r.duelo.includes(i));
const ponto = (j, i, id) => j.faz(i, 'lat_ponto', { id, n: j.r.r.nd });
const iguais = (j) => { const o = {}; for (const i of j.r.r.ids) (o[j.r.r.mesa[i].s] ||= []).push(i); return Object.values(o).filter((l) => l.length > 1); };

test('categorias: só as de resposta rápida, sem as da mesa, e a lista de fora confere com o acervo', () => {
  for (const t of FORA) assert.ok(TODAS.has(t), `saiu do stop.txt: ${t}`);
  const mesa = new Set(GRUPOS.find((g) => g.k === 'mesa').l.map((o) => o.t));
  assert.ok(CATS.length >= 100, String(CATS.length)); for (const o of CATS) { assert.ok(!mesa.has(o.t)); assert.ok(!FORA.has(o.t)); }
});

test('começa com cada um de um símbolo e de uma categoria; são pessoas + 3 símbolos', () => {
  for (const n of [3, 8, 12]) for (let k = 0; k < 30; k++) {
    const j = sozinho('nalata', n), c = Object.values(j.ve('a').mesa); assert.equal(c.length, n);
    assert.equal(new Set(c.map((o) => o.s)).size, n); assert.equal(new Set(c.map((o) => o.c)).size, n); assert.equal(j.r.r.simbolos.length, n + 3); for (const o of c) assert.ok(o.s >= 0 && o.s < SIMBOLOS);
  }
});

test('símbolos iguais abrem duelo entre as duas pessoas certas', () => {
  for (let k = 0; k < 60; k++) { const j = sozinho('nalata', 5), d = ateDuelo(j); assert.deepEqual(iguais(j).map((l) => l.sort()), [[...d].sort()]); j.vence(); assert.equal(j.r.phase, 'lat_duelo'); assert.deepEqual(j.ve('fora').duelo, d); }
});

test('nunca há três símbolos iguais ao mesmo tempo, nem categoria repetida', () => {
  for (const n of [3, 7, 12]) {
    const j = sozinho('nalata', n); j.r.r.alvo = 1e9;
    for (let k = 0; k < 500; k++) {
      if (j.r.phase === 'lat_fim') break;
      const l = iguais(j); assert.ok(l.length <= 1 && (l[0]?.length || 0) <= 2); assert.equal(!!l.length, !!j.r.r.duelo); assert.equal(new Set(Object.values(j.r.r.mesa).map((o) => o.c)).size, n);
      j.vence();
    }
  }
});

test('a visão de cada fase tem uma lista fechada de chaves, e o relógio da virada é o da partida', () => {
  const j = sozinho('nalata', 4), VIRADA = ['alvo', 'comeca', 'delta', 'mesa', 'ms', 'pontos', 'tempo'], todos = [...j.ids, 'fora'];
  const confere = () => { for (const i of todos) { const v = j.ve(i); assert.deepEqual(Object.keys(v).sort(), VIRADA); assert.ok(Math.abs(v.ms - (j.r.r.limite - Date.now())) < 100, String(v.ms)); assert.equal(v.tempo, 480); for (const o of Object.values(v.mesa)) assert.deepEqual(Object.keys(o).sort(), ['c', 's', 'v']); } };
  confere(); assert.ok(j.ve('a').ms > 480e3 && j.ve('a').ms <= 488e3); vira(j); confere(); ateDuelo(j); confere(); // no começo, seca e com um duelo que ninguém notou
  j.vence(); for (const i of todos) assert.deepEqual(Object.keys(j.ve(i)).sort(), ['alvo', 'comeca', 'delta', 'duelo', 'mesa', 'ms', 'nd', 'pede', 'pontos', 'saiu', 'tempo', 'votos']);
});

test('não dá para contar as viradas: o limite de secas muda por sorteio, e todo duelo tem um limite', () => {
  const secas = {}; let duelos = 0;
  for (let k = 0; k < 24; k++) {
    const j = sozinho('nalata', 5); j.r.r.alvo = 1e9; vira(j); assert.ok(!j.r.r.duelo); // a primeira virada nunca duela
    let n = 1; for (let t = 0; t < 60; t++) { if (j.r.r.duelo) { secas[n] = (secas[n] || 0) + 1; duelos++; n = 0; j.vence(); j.vence(); j.vence(); } vira(j); if (!j.r.r.duelo) n++; }
  }
  assert.ok(Math.max(...Object.keys(secas)) <= Math.max(...TETOS)); for (let n = 0; n <= Math.max(...TETOS); n++) assert.ok(secas[n], `${n}: ${JSON.stringify(secas)}`);
  assert.ok(secas[0] / duelos > 0.3 && secas[0] / duelos < 0.6, String(secas[0] / duelos));
});

test('tela apagada não entra em duelo, e quem duelou menos vai na frente', () => {
  const j = sozinho('nalata', 6); j.r.r.alvo = 1e9; j.r.players[5].away = 1; for (let k = 0; k < 300; k++) { assert.ok(!j.r.r.duelo?.includes('f')); j.vence(); }
  const l = j.ids.slice(0, 5).map((i) => j.r.r.lutas[i]); assert.ok(Math.max(...l) - Math.min(...l) <= 6, String(l));
});

test('carta nova nunca repete o símbolo que a pessoa já tinha, e a categoria entra nas já ouvidas', () => {
  const vistas = [], m = monta([require('../jogos/nalata')], ajuda({ played: (r, c) => vistas.push(c) })), ids = ['a', 'b', 'c'], r = { kind: 'nalata', cfg: { packs: ['geral'] }, players: ids.map((id) => ({ id, score: 0 })) };
  m.start.nalata(r, r.players, ids); assert.equal(vistas.length, 3); r.r.alvo = 1e9; const x = r.r;
  for (let k = 0; k < 400; k++) { const antes = structuredClone(x.mesa); m.vence(r); for (const i of ids) if (x.mesa[i].v !== antes[i].v) assert.ok(x.mesa[i].s !== antes[i].s); }
  assert.equal(vistas.length, x.v);
});

test('paga prenda quem venceu menos duelos, e só quem jogou desde o começo', () => {
  const { m } = sozinho('nalata', 3), x = (pontos, tarde = {}) => ({ ids: Object.keys(pontos), pontos, tarde });
  assert.deepEqual(m.PAYS.nalata(x({ a: 5, b: 1, c: 1, d: 3 })), ['b', 'c']); assert.deepEqual(m.PAYS.nalata(x({ a: 5, b: 1, c: 0 }, { c: true })), ['b']); assert.deepEqual(m.PAYS.nalata(x({ a: 2, b: 2 })), []);
});

test('o outro juiz caiu: o voto que já valia não se perde quando o tempo acaba', () => {
  const cai = (j, i) => { j.r.players.find((o) => o.id === i).away = 1; };
  const j = sozinho('nalata', 4), [a] = abreDuelo(j), [p, q] = juizes(j); ponto(j, p, a); assert.ok(!j.r.r.saiu); cai(j, q); j.vence(); assert.equal(j.r.r.saiu, a); assert.equal(j.r.r.pontos[a], 1); assert.equal(j.r.phase, 'lat_duelo'); assert.ok(j.ve('a').ms <= 2600); j.vence(); assert.equal(j.r.phase, 'lat_vira');
  const k = sozinho('nalata', 4), [c, d] = abreDuelo(k), [s, t] = juizes(k); ponto(k, s, c); ponto(k, t, d); cai(k, s); k.vence(); assert.equal(k.r.r.saiu, d); // discordavam: vale quem ficou
  const u = sozinho('nalata', 4), [e] = abreDuelo(u); ponto(u, juizes(u)[0], e); u.vence(); assert.equal(u.r.r.saiu, 'ninguem'); // os dois na mesa, e só um votou
});

test('enquanto ninguém notou, a visão não entrega o duelo', () => {
  const j = sozinho('nalata', 4); vira(j); const chaves = (i) => JSON.stringify([Object.keys(j.ve(i)).sort(), j.ve(i).tempo]), seco = Object.fromEntries([...j.ids, 'fora'].map((i) => [i, chaves(i)]));
  ateDuelo(j); for (const i of [...j.ids, 'fora']) { assert.equal(chaves(i), seco[i]); assert.ok(!('duelo' in j.ve(i))); }
  assert.ok(NOTA < VIRA); // a confirmação chega antes do que seria a próxima virada, então a demora também não entrega
});

test('uma pessoa por vez troca, e ninguém fica muito tempo sem trocar', () => {
  for (const n of [3, 8, 12]) {
    const j = sozinho('nalata', n), ult = Object.fromEntries(j.ids.map((i) => [i, 0])); j.r.r.alvo = 1e9; let pior = 0, t = 0;
    for (let k = 0; k < 400; k++) {
      const antes = Object.fromEntries(j.ids.map((i) => [i, j.r.r.mesa[i].v])), ph = j.r.phase, dois = ph === 'lat_duelo'; j.vence(); if (ph === 'lat_vira') t++;
      const mudou = j.ids.filter((i) => j.r.r.mesa[i].v !== antes[i]); assert.ok(mudou.length <= (dois ? 3 : 1)); for (const i of mudou) ult[i] = t;
      pior = Math.max(pior, ...j.ids.map((i) => t - ult[i]));
    }
    assert.ok(pior <= Math.ceil(n * 2.5), `${n}: ${pior}`);
  }
});

test('dois juízes concordam: um ponto só, mesmo com um terceiro toque', () => {
  const j = sozinho('nalata', 6), [a, b] = abreDuelo(j), [x, y, z] = juizes(j), { nd } = j.r.r;
  ponto(j, x, a); assert.deepEqual(j.r.r.pontos[a], 0); ponto(j, y, a); assert.equal(j.r.r.pontos[a], 1); assert.equal(j.ve('fora').saiu, a); assert.ok(j.m.done(j.r, x)); assert.ok(!j.m.done(j.r, z)); assert.ok(!j.m.done(j.r, a));
  ponto(j, z, a); ponto(j, z, b); ponto(j, x, b); assert.equal(j.r.r.pontos[a], 1); assert.equal(j.r.r.pontos[b], 0);
  j.vence(); assert.equal(j.r.phase, 'lat_vira'); j.faz(z, 'lat_ponto', { id: a, n: nd }); abreDuelo(j); j.faz(juizes(j)[0], 'lat_ponto', { id: j.r.r.duelo[0], n: nd }); assert.deepEqual(j.r.r.votos, {}); // toque do duelo passado
});

test('juízes discordam: decide o terceiro, ou ninguém em 12 s', () => {
  const j = sozinho('nalata', 5), [a, b] = abreDuelo(j), [x, y, z] = juizes(j); assert.equal(j.ve(a).tempo, 12);
  ponto(j, x, a); ponto(j, y, b); assert.ok(!j.r.r.saiu); ponto(j, z, b); assert.equal(j.r.r.pontos[b], 1);
  const k = sozinho('nalata', 4), [c, d] = abreDuelo(k), [p, q] = juizes(k); ponto(k, p, c); ponto(k, q, d); k.vence(); assert.deepEqual(Object.values(k.r.r.pontos), [0, 0, 0, 0]); assert.equal(k.ve('fora').saiu, 'ninguem');
  const m = sozinho('nalata', 4), [e, g] = abreDuelo(m), [r, s] = juizes(m); ponto(m, r, e); ponto(m, s, g); ponto(m, r, g); assert.equal(m.r.r.pontos[g], 1); // mudou de ideia
});

test('em mesa de 3, um juiz basta; juiz de tela apagada não trava', () => {
  const j = sozinho('nalata', 3), [a] = abreDuelo(j); ponto(j, juizes(j)[0], a); assert.equal(j.r.r.pontos[a], 1);
  const k = sozinho('nalata', 4), [c] = abreDuelo(k), [p, q] = juizes(k); k.r.players.find((o) => o.id === q).away = 1; ponto(k, p, c); assert.equal(k.r.r.pontos[c], 1);
});

test('os juízes também podem dizer que ninguém falou', () => {
  const j = sozinho('nalata', 5); abreDuelo(j); const [x, y] = juizes(j); ponto(j, x, 'ninguem'); ponto(j, y, 'ninguem'); assert.equal(j.r.r.saiu, 'ninguem'); assert.ok(Object.values(j.r.r.pontos).every((p) => !p));
});

test('quem duela não julga, e ninguém julga quem não duela', () => {
  const j = sozinho('nalata', 4), [a, b] = abreDuelo(j), [x, y] = juizes(j); ponto(j, a, a); ponto(j, b, b); for (const id of [x, y, null, 'zzz', '__proto__', {}]) ponto(j, x, id); assert.deepEqual(j.r.r.votos, {});
});

test('depois do ponto, as duas cartas do duelo trocam, e o símbolo repetido some', () => {
  const j = sozinho('nalata', 6), [a, b] = abreDuelo(j), antes = [j.r.r.mesa[a].v, j.r.r.mesa[b].v]; ponto(j, juizes(j)[0], a); ponto(j, juizes(j)[1], a); j.vence();
  assert.ok(j.r.r.mesa[a].v > antes[0] && j.r.r.mesa[b].v > antes[1]); assert.deepEqual(iguais(j), []); assert.equal(j.r.r.duelo, null);
});

test('o primeiro a chegar ao alvo vence, e o tempo também encerra', () => {
  const j = sozinho('nalata', 3); let k = 0; while (j.r.phase !== 'lat_fim') { assert.ok(k++ < 400); if (j.r.phase === 'lat_duelo' && !j.r.r.saiu) ponto(j, juizes(j)[0], j.r.r.duelo.includes('a') ? 'a' : j.r.r.duelo[0]); else j.vence(); }
  const m = Math.max(...Object.values(j.r.r.pontos)); assert.equal(m, ALVO); assert.equal(sozinho('nalata', 9).r.r.alvo, 5); assert.equal(sozinho('nalata', 10).r.r.alvo, 4); assert.deepEqual(j.ve('fora').delta, j.r.r.pontos); assert.equal(j.r.players.find((p) => j.r.r.pontos[p.id] === m).score, m);
  const t = sozinho('nalata', 5); t.r.r.limite = Date.now() - 1; vira(t); assert.equal(t.r.phase, 'lat_fim');
  const d = sozinho('nalata', 5); ateDuelo(d); d.r.r.limite = Date.now() - 1; d.vence(); assert.equal(d.r.phase, 'lat_duelo'); d.vence(); d.vence(); assert.equal(d.r.phase, 'lat_fim'); // o duelo já começado termina
});

test('quem comanda encerra a partida nas viradas, e no duelo segue sem ponto', () => {
  const j = sozinho('nalata', 5); abreDuelo(j); j.passa(); assert.equal(j.ve('a').saiu, 'ninguem'); j.passa(); assert.equal(j.r.phase, 'lat_vira'); j.passa(); assert.equal(j.r.phase, 'lat_fim'); assert.deepEqual(j.m.PAYS.nalata(j.r.r), []);
});

test('quem sai: duelando, o duelo acaba; julgando, a conta é refeita', () => {
  const j = sozinho('nalata', 5), [a] = abreDuelo(j); assert.ok(j.m.leave(j.r, a)); assert.equal(j.r.phase, 'lat_vira'); assert.deepEqual(iguais(j), []); assert.ok(!(a in j.ve('fora').mesa));
  const e = sozinho('nalata', 5), [b] = ateDuelo(e); e.m.leave(e.r, b); assert.equal(e.r.r.duelo, null); vira(e); // ainda sem confirmar
  const k = sozinho('nalata', 4), [c] = abreDuelo(k), [p, q] = juizes(k); ponto(k, p, c); k.m.leave(k.r, q); assert.equal(k.r.r.pontos[c], 1);
});

test('quem chega no meio ganha carta sem abrir duelo, não paga prenda, e a mesa vai até 12', () => {
  const chega = (j, id) => { j.r.players.push({ id, name: id, score: 0, away: 0 }); return j.m.entra(j.r, id); };
  const j = sozinho('nalata', 3); for (let k = 0; k < 9; k++) assert.ok(chega(j, 'n' + k)); assert.equal(Object.keys(j.ve('a').mesa).length, 12); assert.deepEqual(iguais(j), []); assert.ok(!chega(j, 'x')); assert.equal(j.r.r.simbolos.length, 15);
  const k = sozinho('nalata', 3), [a] = abreDuelo(k); chega(k, 'z'); ponto(k, 'z', a); ponto(k, juizes(k)[0], a); assert.equal(k.r.r.pontos[a], 1); k.vence(); k.passa(); assert.ok(!k.m.PAYS.nalata(k.r.r).includes('z'));
  assert.equal(k.m.few(k.r, 13), 'Na Lata vai até 12 pessoas.');
});

test('com Crianças na mesa, nada de categoria adulta', () => {
  const adultas = new Set(CATS.filter((o) => o.adult).map((o) => o.t)); assert.ok(adultas.size);
  const j = sozinho('nalata', 12, { packs: ['criancas'] }); j.r.r.alvo = 1e9; for (let k = 0; k < 300; k++) { for (const o of Object.values(j.r.r.mesa)) assert.ok(!adultas.has(o.c)); j.vence(); }
});

test('bots jogam até o fim', () => {
  const j = sozinho('nalata', 6); let k = 0; while (j.r.phase !== 'lat_fim') { assert.ok(k++ < 2000); for (const p of j.r.players) j.m.bot(j.r, p, j.m.acts); if (j.r.phase !== 'lat_fim') j.vence(); }
});

test('4 cenas de tutorial, uma rodada só, e é jogo de tempo real', () => {
  const j = sozinho('nalata', 3); assert.equal(j.m.TUT.nalata, 4); assert.equal(j.m.rodadas(j.r), 1); assert.ok(j.m.calado(j.r)); abreDuelo(j); assert.ok(j.m.calado(j.r)); assert.equal(j.m.few(j.r, 2), 'Na Lata precisa de pelo menos 3 pessoas.');
});

test('os prazos: 8 s para arrumar a mesa, 4 s entre viradas, 3 s para notar', () => {
  const l = [], m = monta([require('../jogos/nalata')], ajuda({ later: (r, ms) => l.push(Math.round(ms / 1000)) })), ids = ['a', 'b', 'c'], players = ids.map((id) => ({ id, score: 0 })), r = { kind: 'nalata', cfg: { packs: ['geral'] }, players };
  m.start.nalata(r, players, ids); while (!r.r.duelo) m.vence(r); assert.equal(l[0], 8); assert.ok(l.slice(1, -1).every((s) => s === 4)); assert.equal(l.at(-1), 3);
});

test('pelo servidor: o duelo chega a todos e um ponto sai', async () => {
  process.env.TEMPO_X = '0.2'; // sem isto, oito segundos só para arrumar a mesa
  const m = await abre(), a = await m.entra('Ana'), l = [a, await m.entra('Beto', a.code), await m.entra('Caio', a.code)];
  a.manda({ t: 'kind', kind: 'nalata' }); await a.espera((x) => x.st.kind === 'nalata' && x.st.players.length === 3); a.manda({ t: 'start' });
  for (const x of l) await x.espera((y) => y.st.phase === 'lat_duelo', 9000);
  const { duelo, nd } = a.st, juiz = l.find((x) => !duelo.includes(x.st.me)); juiz.manda({ t: 'lat_ponto', id: duelo[1], n: nd }); await a.espera((x) => x.st.saiu === duelo[1] && x.st.pontos[duelo[1]] === 1);
  for (const x of l) await x.sai();
});
