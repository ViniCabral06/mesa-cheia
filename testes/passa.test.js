'use strict';
/* Um celular só: a partida inteira por uma conexão, e o segredo de cada um só depois do toque dele. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { abre } = require('./mesa');
const { JOGOS } = require('../passa');

const nomes = ['Bruno', 'Cida', 'Dudu', 'Edna'];
async function sala(kind, cfg, extra = nomes) {
  const m = await abre(), a = await m.entra('Ana');
  for (const [i, name] of extra.entries()) { a.manda({ t: 'adota', name, g: 'm' }); await a.espera((c) => c.st.players.length === i + 2); }
  a.manda({ t: 'kind', kind }); await a.espera((c) => c.st.kind === kind);
  if (cfg) { a.manda({ t: 'cfg', cfg }); await a.espera((c) => Object.entries(cfg).every(([k, v]) => c.st.cfg[k] === v)); }
  return { m, a };
}
// o que só a pessoa da vez pode ver
const SO_DELE = ['word', 'mao', 'said', 'w', 'note', 'num', 'my', 'myVote', 'cart', 'casa', 'card', 'trap', 'names', 'k', 'cena', 'papel', 'falsa', 'prompts', 'letra', 'minhas', 'cod', 'meus', 'oito', 'sons', 'task', 'from', 'pic', 'ideias', 'culpa', 'provas', 'favor', 'segredo', 'idade', 'gosta'];
const vazio = (v) => v == null || v === false || v === '' || (typeof v === 'object' && !Object.values(v).some((o) => o !== null));
function joga(s) { // um toque de quem está com o celular, ou da mesa
  const outro = s.players.find((p) => p.id !== s.me && p.playing).id, n = s.round + s.players.findIndex((p) => p.id === s.me);
  switch (s.phase) {
    case 'writing': return { t: 'words', words: Array.from({ length: s.cfg.words }, (_, i) => `coisa ${s.me} ${i}`) };
    case 'reveal': return { t: 'seen' };
    case 'talk': return { t: 'turn', at: s.turn };
    case 'more': return { t: 'more', v: 'b' };
    case 'vote': return { t: 'vote', targets: s.players.filter((p) => p.id !== s.me).slice(0, s.nImps).map((p) => p.id) };
    case 'guess': if (!s.junto) return { t: 'guess', text: 'chute errado' }; return { t: 'judge', id: s.caught.find((i) => s.guesses[i]?.ok === null), ok: false };
    case 'likely': return { t: 'likely', target: outro };
    case 'choose': return s.myVote ? { t: 'bet', v: 1 } : { t: 'choose', v: 'a', bet: 1 };
    case 'quote': return { t: 'quote', v: s.duo[0][0] };
    case 'confess': return { t: 'confess', text: `segredo de ${s.me}` };
    case 'whose': return { t: 'whose', target: outro };
    case 'inventa': return { t: 'inventa', text: `resposta ${s.me}` };
    case 'escolhe': return { t: 'escolhe', v: s.opts.findIndex((o) => !o.own) };
    case 'completa': return { t: 'completa', v: s.mao[0], text: s.mao[0] };
    case 'prefere': return { t: 'prefere', v: s.opts.findIndex((o) => !o.own) };
    case 'mar_escreve': case 'dup_escreve': return { t: 'tu_diz', l: [`palavra${n}`, `outra${n}`, `mais${n}`], c: [0, 1, 2].map((i) => i + 3 * (s.round - 1)) };
    case 'mar_mesa': case 'dup_mesa': return { t: 'tu_conta' };
    case 'quei_dica': return { t: 'tu_diz', l: [`zu${n}x`, `vu${n}k`] };
    case 'quei_ver': return { t: 'quei_mostra' };
    case 'quei_chute': return { t: 'tu_chuta', text: 'nada a ver' };
    case 'ask': return s.espia ? { t: 'espiou' } : { t: 'turn', at: s.turn };
    case 'rate': return { t: 'rate', v: 1 + n % 9 };
    case 'hint': return { t: 'hint', text: 'coisa do tema' };
    case 'sort': return s.junto ? { t: 'force' } : { t: 'agree' };
    case 'play': assert.deepEqual(Object.keys(s.names), [s.testa]); return { t: 'found', at: s.turn };
    case 'veto': return { t: 'veto', v: [] };
    case 'aposta': return { t: 'aposta', v: n % 4 };
    case 'repesca': return { t: 'repesca', v: s.ws[0] };
    case 'duelo': case 'desempate': return { t: 'duelo', m: s.m, v: n % 2 };
    case 'minerva': return { t: 'minerva', v: 0 };
    case 'dica': return { t: 'dica', w: 'Xyzw' + 'abcdefghij'[s.clues.length % 10], n: 1 };
    case 'aponta': assert.equal(s.k, undefined); return { t: 'aponta', i: s.o.findIndex((o) => !o), at: s.last?.n || 0 };
    case 'pre_papel': return { t: 'pre_vi' };
    case 'pre_pergunta': return { t: 'pre_diz', v: s.falas.length > 2 ? 'achou' : 'sim' };
    case 'pre_voto': return { t: 'pre_vota', id: s.players.find((p) => p.id !== s.me && p.id !== s.pref).id };
    case 'lin_poe': return { t: 'lin_poe', n: s.n, at: n % (s.linha.length + 1) };
    case 'lin_vira': return { t: 'lin_vai', n: s.n };
    case 'vai': return { t: 'valendo' };
    case 'fala': return s.ok > 1 ? { t: 'force' } : { t: 'carta', v: 'sim', at: s.n };
    case 'mim_cena': case 'mim_passa': case 'mim_atua': return { t: 'mimGo' };
    case 'mim_chute': return { t: 'mimGuess', text: `chute ${s.me}` };
    case 'mim_vota': return { t: 'mimVote', hit: 's', star: s.modo === 'radio' ? 'ninguem' : s.chain.find((i) => i !== s.me) };
    case 'pal_prep': return s.me === s.speaker ? { t: 'palStyle', style: s.styleOpts[0] } : { t: 'palSlide', v: 0 };
    case 'pal_show': return { t: 'palNext' };
    case 'pal_vota': return { t: 'palVote', rate: 4, best: s.slides.findIndex((o) => o.by !== s.me) };
    case 'esp_arm': return { t: 'espArm', v: 0 };
    case 'esp_live': return s.espia ? { t: 'espiou' } : { t: 'force' };
    case 'esp_check': return { t: 'espCheck', v: '2' };
    case 'esp_pesca': return { t: 'espFish', w: s.fishOpts.slice(0, 3) };
    case 'per_resp': { const q = s.tasks.find((o) => !o.ans); return { t: 'perAns', k: q.k, text: `frase ${s.me} ${q.k}` }; }
    case 'per_duelo': return { t: 'perVote', v: 0 };
    case 'per_ouro_vota': return { t: 'perVote', id: s.ouroList.find((o) => o.id !== s.me).id };
    case 'tra_ver': return { t: 'tu_pronto' };
    case 'tra_vez': return { t: 'tra_risca', at: s.at, d: '10102020' };
    case 'tra_voto': return { t: 'tu_vota', id: outro };
    case 'tra_chute': return { t: 'tu_chuta', text: 'nada' };
    case 'lance': return s.bids.length > 2 ? { t: 'naovai', at: s.bids.length } : { t: 'lance', n: (s.bids.at(-1)?.n || 0) + 5, at: s.bids.length };
    case 'sera': return { t: 'palpita', v: 'sim' };
    case 'palco': return s.me === s.who ? { t: 'subiu' } : { t: 'palpita', v: 'sim' };
    case 'prova': assert.equal(s.me, s.juiz); return { t: 'conta', v: 1 };
    case 'denuncia': case 'promotor': case 'advogado': assert.equal(s.me, s.on); return { t: 'sessao', at: s.phase };
    case 'combina': return { t: 'combinado' };
    case 'juri': return { t: 'juri', v: 'c' };
    case 'sto_escolhe': return { t: 'sto_marca', l: s.estante[0].l.slice(0, s.cota) };
    case 'sto_escreve': return { t: 'sto_grita', le: s.letra, l: s.cats.map(() => s.letra + 'abana') };
    case 'sto_confere': return { t: 'sto_segue', c: s.c };
    case 'ver_escreve': return { t: 'ver_diz', l: [`fiz ${s.me}`, `vi ${s.me}`, `comi ${s.me}`], falsa: 1 };
    case 'ver_vota': return { t: 'ver_chuta', n: s.n, v: n % 3 };
    case 'ver_revela': return { t: 'ver_segue', n: s.n };
    case 'phrase': case 'tell': return { t: 'pass', step: s.step, text: `frase ${s.me}` };
    case 'draw': return { t: 'pass', step: s.step, d: '0110102020.' };
    case 'art': return { t: 'art', v: s.gallery.find((o) => !o.own).id };
    case 'cri_ficha': return { t: 'cri_resp', v: s.qs.map((q, k) => (n + k) % q.ops.length) };
    case 'cri_pista': return { t: 'tu_pronto', at: s.n };
    case 'cri_voto': return { t: 'tu_vota', id: s.susp.find((i) => i !== s.me) };
    case 'boi_escolhe': return { t: 'boi_carta', c: s.mao[0], n: s.vez };
    case 'mais_escolhe': return { t: 'mais_quer', n: s.vez, v: s.vez > 2 ? 'para' : 'puxa' };
    case 'cor_aposta': return { t: 'cor_joga', tipo: 'volta', v: n % 5, n: s.volta };
    case 'cor_paga': return { t: 'cor_vai', n: s.volta };
    case 'cod_pista': return { t: 'cod_pista', n: s.n, l: [0, 1, 2].map((i) => 'zxw' + 'bcdfghjk'[s.n - 1] + 'qpt'[i] + 'kkj') };
    case 'cod_chute': return { t: 'cod_chute', n: s.n, alvo: s.pode.meu && !s.votos.meu[s.me] ? 'meu' : 'deles', l: [1, 2, 3] };
    case 'fio_ve': return { t: 'fio_vi', at: s.meus.findIndex((o) => o[0]) };
    case 'fio_vez': { assert.equal(s.me, s.daVez); const k = s.meus.findIndex((o) => o[0] && !o[1]); if (s.ajudas && k >= 0) return { t: 'fio_ajuda', n: s.n, at: k }; return { t: 'force' }; }
    case 'ct_idade': return s.idade ? { t: 'ctIdade', par: 'mix' } : { t: 'ctIdade', v: 's' };
    case 'ct_monta': return s.sol === s.me ? { t: 'ctQuero', quer: s.climaS[0] } : { t: 'ctMonta', l: s.mao.slice(0, 4) };
    case 'ct_sabota': return { t: 'ctSabota', f: s.meus[0].f, l: s.meus[0].ruins.slice(0, 2) };
    case 'ct_desfile': assert.equal(s.me, s.on); return { t: 'ctAnda', at: s.di * 2 + s.passo };
    case 'ct_escolhe': return { t: 'ctEscolhe', f: s.faz.find((f) => f !== (s.match || s.aposta)) };
    case 'dz_monta': return { t: 'dzMonta', l: s.oito.slice(0, 4) };
    case 'dz_mas': return { t: 'dzMas', text: `defeito ${s.me} ${s.said?.length || 0}` };
    case 'dz_vota': return s.sol === s.me && s.pior !== null ? { t: 'dzVota', nota: 3 } : { t: 'dzVota', v: s.opts.findIndex((o) => !o.own) };
    case 'dub_grava': { const k = s.momentos.find((i) => !s.sons[i]); return k === undefined ? { t: 'dub_pronto', n: s.n } : { t: 'dub_som', k, pronto: 1, n: s.n }; }
    case 'dub_vota': return { t: 'dub_vota', n: s.n, id: s.versoes.find((v) => !v.q.includes(s.me)).id };
    case 'tra_julga': case 'quei_julga': return { t: 'tu_julga', ok: false };
  }
}
async function partida({ a }, kind) {
  const viu = new Set(), fases = new Set(); let preso = 0;
  a.manda({ t: 'start' }); await a.espera((c) => c.st.phase !== 'lobby');
  for (let i = 0; i < 900 && a.st.phase !== 'final'; i++) {
    const s = a.st, antes = a.msgs.length; let msg;
    fases.add(s.phase);
    if (s.passa) {
      assert.equal(s.me, ''); assert.equal(s.junto, true);
      for (const k of SO_DELE) assert.ok(vazio(s[k]) || (k === 'w' && Array.isArray(s.w)) || (k === 'cena' && (s.phase === 'mim_vota' || kind === 'dublagem')) || (k === 'cart' && kind === 'proibida') || (k === 'mao' && kind === 'contatinho' && !s.mao) || (k === 'k' && kind !== 'agentes'), `${kind} ${s.phase}: ${k} chegou antes do toque`);
      msg = { t: 'peguei', id: s.passa };
    } else {
      if (!s.junto) viu.add(s.me);
      msg = s.junto && !['guess', 'talk', 'mar_mesa', 'dup_mesa', 'sort', 'lin_vira', 'sto_confere', 'ver_revela', 'cor_paga', 'cri_pista'].includes(s.phase) ? null : joga(s);
      if (!msg) msg = { t: ['tutorial'].includes(s.phase) || !/tossiu|provou|sentenca|arted|ct_match|result|tally|chosen|quoted|owned|verdade|perola|_fim|rated|sorted|espiado|campeao|dfim|per_res$/.test(s.phase) ? 'force' : s.phase === 'fio_fim' ? 'finish' : 'next' };
      if (!s.junto && JOGOS[kind][s.phase] && !['fala', 'esp_live', 'fio_vez'].includes(s.phase)) assert.notEqual(msg.t, 'force', `${kind} ${s.phase}: não sei jogar esta fase`);
    }
    a.manda({ ...msg, como: s.me });
    await a.espera((c) => c.msgs.length > antes && c.msgs.slice(antes).some((x) => x.t === 'state' || x.t === 'error'));
    const erro = a.msgs.slice(antes).find((x) => x.t === 'error');
    assert.ok(!erro || ++preso < 3, `${kind} ${s.phase}: ${erro?.text}`);
  }
  assert.equal(a.st.phase, 'final', `${kind} parou em ${a.st.phase}`);
  if (Object.keys(JOGOS[kind]).some((f) => JOGOS[kind][f] === 'todos' && fases.has(f))) assert.equal(viu.size, 5, `${kind}: todos pegaram o celular`);
  return fases;
}
for (const kind of Object.keys(JOGOS).filter((k) => k !== 'bomba')) test(`${kind}: a partida inteira em um celular`, async () => {
  const s = await sala(kind, { rounds: 2 });
  const fases = await partida(s, kind);
  assert.ok([...fases].some((f) => JOGOS[kind][f]));
  await s.a.sai();
});
test('Bomba-Relógio: sem cortina no meio da pressa, e a bomba anda com o celular', async () => {
  const { a } = await sala('bomba', { rounds: 1 });
  a.manda({ t: 'start' }); await a.espera((c) => c.st.phase === 'acende');
  assert.ok(a.st.aberto && a.st.me === a.st.cur); a.manda({ t: 'acende', como: a.st.me }); await a.espera((c) => c.st.phase === 'pavio');
  for (let i = 0; i < 6; i++) { const { me, n } = a.st; a.manda({ t: 'passa', at: n, como: me }); await a.espera((c) => c.st.n !== n); assert.ok(!a.st.passa && a.st.me === a.st.cur && a.st.me !== me); }
  await a.sai();
});
for (const [nome, kind, cfg] of [['Ordem Secreta com a fila de cada um', 'ordem', { ordemModo: 'cada' }], ['Mímica em fila', 'mimica', { mimModo: 'mimica' }], ['Mata-mata de 8', 'chave', { tamanho: 8 }], ['É um 10, mas…', 'contatinho', { ctModo: 'dez' }], ['Tribunal sozinho', 'tribunal', { juriModo: 'solo' }], ['Stop com as categorias de quem comanda', 'stop', { stopQuem: 'host' }]]) test(nome, async () => {
  const s = await sala(kind, { rounds: 1, ...cfg });
  await partida(s, kind);
  await s.a.sai();
});
test('o relógio espera a cortina e quem decora, e some quando todos passam o celular', async () => {
  const { m, a } = await sala('prefeito', { rounds: 1 }), tv = await m.tv(a.code);
  a.manda({ t: 'start' });
  while (a.st.phase !== 'pre_pergunta') { const n = a.msgs.length; a.manda(a.st.passa ? { t: 'peguei', id: a.st.passa } : a.st.phase === 'pre_papel' ? { t: 'pre_vi' } : { t: 'ping' }); await a.espera((c) => c.msgs.length > n); }
  assert.ok(a.st.passa); assert.equal(a.st.ms, undefined);
  await new Promise((ok) => setTimeout(ok, 1200));
  a.manda({ t: 'peguei', id: a.st.passa }); await a.espera((c) => c.st.ms);
  assert.ok(a.st.ms > 239500, `o tempo correu na cortina: ${a.st.ms}`);
  await tv.espera((c) => c.st.ms > 239000);
  a.manda({ t: 'pre_diz', v: 'sim', como: a.st.me }); await a.espera((c) => c.st.falas.length === 1); assert.ok(a.st.ms < 240000);
  a.manda({ t: 'kind', kind: 'linha' }); a.manda({ t: 'lobby', kind: 'linha' }); await a.espera((c) => c.st.phase === 'lobby');
  a.manda({ t: 'start' }); await a.espera((c) => c.st.phase === 'lin_poe'); a.manda({ t: 'peguei', id: a.st.passa }); await a.espera((c) => c.st.linha);
  assert.equal(a.st.ms, undefined);
  await Promise.all([a, tv].map((x) => x.sai()));
});
test('Quem Sou Eu? com parte da mesa em outro celular: ninguém do aparelho dividido vê o próprio nome', async () => {
  const { m, a } = await sala('quemsou', { rounds: 1 }), b = await m.entra('Zeca', a.code);
  a.manda({ t: 'start' }); await b.espera((c) => c.st.phase === 'play');
  const vistos = new Set();
  for (let i = 0; i < 6; i++) {
    const s = b.st, vez = s.order[s.turn % s.order.length]; await a.espera((c) => c.st.turn === s.turn);
    assert.ok(Object.keys(a.st.names).every((k) => k === vez)); vistos.add(vez);
    if (vez === s.me) { assert.deepEqual(Object.keys(a.st.names), [vez]); a.manda({ t: 'turn', at: s.turn, como: a.st.me }); } else { assert.equal(a.st.passa, vez); assert.deepEqual(a.st.names, {}); b.manda({ t: 'turn', at: s.turn }); }
    await b.espera((c) => c.st.turn !== s.turn);
  }
  assert.equal(vistos.size, 6);
  await Promise.all([a, b].map((x) => x.sai()));
});
test('temas escritos pela mesa: cada um escreve na sua vez', async () => {
  const s = await sala('impostor', { rounds: 1, write: true, words: 1 });
  assert.ok((await partida(s, 'impostor')).has('writing'));
  await s.a.sai();
});
test('Só Nós Dois com a cartela', async () => {
  const s = await sala('dupla', { rounds: 2, dupModo: 'cartela' });
  await partida(s, 'dupla');
  await s.a.sai();
});
test('Quem Disse Isso? com frases da mesa', async () => {
  const s = await sala('disse', { rounds: 1, fonte: 'mesa' });
  assert.ok((await partida(s, 'disse')).has('confess'));
  await s.a.sai();
});

test('toque atrasado de quem passou o celular não conta, nem toque antes da cortina', async () => {
  const { a } = await sala('provavel');
  a.manda({ t: 'start' }); await a.espera((c) => c.st.passa);
  const primeiro = a.st.passa, alvo = a.st.players[1].id;
  a.manda({ t: 'likely', target: alvo, como: '' });
  a.manda({ t: 'peguei', id: primeiro, como: '' }); await a.espera((c) => c.st.me === primeiro);
  a.manda({ t: 'likely', target: alvo, como: primeiro }); await a.espera((c) => c.st.passa && c.st.passa !== primeiro);
  const segundo = a.st.passa;
  a.manda({ t: 'peguei', id: segundo, como: '' }); await a.espera((c) => c.st.me === segundo);
  a.manda({ t: 'likely', target: alvo, como: primeiro });
  const d = a.msgs.length; a.manda({ t: 'ping' }); await a.espera((c) => c.msgs.slice(d).some((x) => x.t === 'pong'));
  assert.equal(a.st.me, segundo); assert.equal(a.st.myVote, null);
  assert.equal(a.st.players.filter((p) => p.done).length, 1);
  await a.sai();
});

test('o aparelho cai e volta com todos; quem arruma um celular fica com os pontos', async () => {
  const { m, a } = await sala('provavel'), b = await m.entra('Zeca', a.code);
  await a.sai(); await b.espera((c) => c.st.players.filter((p) => !p.on).length === 5);
  assert.equal(b.st.host === b.st.me || b.st.host === b.st.players[0].id, true);
  const a2 = await m.entra('Ana', a.code); await b.espera((c) => c.st.players.every((p) => p.on));
  const id = a2.st.players.find((p) => p.name === 'Bruno').id, c = await m.entra('Bruno', a.code);
  assert.equal(c.st.me, id); await a2.espera((x) => !x.st.gente.includes(id)); assert.equal(a2.st.players.length, 6);
  a2.manda({ t: 'leave' }); await b.espera((x) => x.st.players.length === 2);
  assert.deepEqual(b.st.players.map((p) => p.name).sort(), ['Bruno', 'Zeca']);
  await Promise.all([a2, b, c].map((x) => x.sai()));
});

test('jogo que pede um celular por pessoa é recusado, e a TV diz com quem está o celular', async () => {
  const { m, a } = await sala('nalata');
  a.manda({ t: 'start' }); await a.espera((c) => c.msgs.some((x) => x.t === 'error' && /celular por pessoa/.test(x.text)));
  assert.equal(a.st.phase, 'lobby');
  a.manda({ t: 'kind', kind: 'impostor' }); a.manda({ t: 'start' }); await a.espera((c) => c.st.passa);
  const tv = await m.tv(a.code); await tv.espera((c) => c.st?.vezDe);
  assert.equal(tv.st.vezDe, a.st.passa); assert.equal(tv.st.word, undefined);
  await Promise.all([a, tv].map((x) => x.sai()));
});

test('a aba da tela e a regra do servidor listam os mesmos jogos', () => {
  const l = fs.readFileSync(path.join(__dirname, '../public/app.js'), 'utf8').match(/um: \['Um celular'.*?(\[[^\]]*\])\]/)[1];
  assert.deepEqual(eval(l), Object.keys(JOGOS));
});
