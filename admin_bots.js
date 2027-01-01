// Modo Admin escondido para testes com bots (só funciona se ADMIN_KEY estiver definida no ambiente, ex.: Render).
// Nenhum botão ou indício aparece para jogadores comuns: p.admin só vira true após validação no servidor.
const crypto = require('crypto');

const BOT_NAMES = ['Bot-Márcia', 'Bot-Léo', 'Bot-Bia', 'Bot-Pedro', 'Bot-Rafael', 'Bot-Carol', 'Bot-João', 'Bot-Ana'];

function keyOk(given) {
  const secret = process.env.ADMIN_KEY;
  if (!secret || typeof given !== 'string' || !given) return false;
  const a = Buffer.from(given), b = Buffer.from(secret);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = ({ pick, rnd, id, get, online, acts, hostActs, push, socks, newPlayer, removePlayer, golpe, jogos }) => {
  const timers = new WeakMap();

  function isBot(p) { return !!p?.bot; }

  function addBots(r, count) {
    const added = [];
    for (let k = 0; k < count && r.players.length < 16; k++) {
      const used = new Set(r.players.map((p) => p.name));
      const name = BOT_NAMES.find((n) => !used.has(n)) || `Bot-${r.players.length + 1}`;
      const p = newPlayer(r, name, k % 2 ? 'f' : 'm', '', '');
      p.bot = true; p.away = 0;
      // Cria um mock de socket "sempre online" para o bot ser tratado como conectado pelo servidor
      socks.set(p.id, { readyState: 1, alive: true, send() {}, ping() {}, close() {}, player: p, room: r });
      added.push(p);
    }
    return added.length;
  }

  function clearBots(r) {
    const bots = r.players.filter(isBot);
    for (const b of bots) removePlayer(r, b.id);
    return bots.length;
  }

  // Golpe de Estado: o bot enxerga o mesmo que um celular e só faz o que a tela deixaria
  function jogaGolpe(r, b) {
    const v = golpe.view(r, b); if (!v.eu) return;
    const send = (a, m = {}) => acts[a](r, b, { ...m, k: v.k });
    const mao = v.cartas[b.id].filter((c) => !c.up).map((c) => c.id), todas = [...mao, ...(v.pux || []).map((c) => c.id)];
    switch (v.et) {
      case 'familia': return send('gLado', { v: rnd(2) });
      case 'cartas': return send('gVi');
      case 'vez': { const a = pick(Object.keys(v.pode).filter((k) => !v.pode[k].nao)), alvos = v.pode[a].alvos; return send('gJoga', { a, alvo: alvos.length ? pick(alvos) : null }); }
      case 'reage': if (v.jog.alvo === b.id && v.barram.length && !rnd(3)) return send('gBloq', { c: pick(v.barram) }); return send(rnd(8) ? 'gPassa' : 'gDuvida');
      case 'bloqueia': return rnd(3) ? send('gPassa') : send('gBloq', { c: pick(v.barram) });
      case 'dbloq': return send(rnd(5) ? 'gPassa' : 'gDuvida');
      case 'perde': return send('gPerde', { id: pick(mao) });
      case 'mostra': return send('gMostra', { id: pick(mao) });
      case 'examina': return send('gExamina', { v: rnd(2) });
      case 'troca': return send('gTroca', { l: todas.slice(0, mao.length) });
      case 'baderna': return send('gBaderna', { a: todas[0], m: todas[1] });
    }
  }

  function actForBot(r, b) {
    const x = r.r, ph = r.phase, k = r.kind;
    try {
      if (ph === 'writing' && !b.words) {
        const n = r.cfg.words || 3;
        const list = Array.from({ length: n }, (_, i) => r.kind === 'isso' ? `Opção A${i} ou Opção B${i}` : `${b.name} item ${Date.now() % 1000}_${i}`);
        return acts.words(r, b, { words: list });
      }
      if (!x || !x.ids?.includes(b.id)) return;
      if (ph === 'g_jogo') return jogaGolpe(r, b);
      if (jogos.has(k)) return jogos.bot(r, b, acts);
      if (ph === 'reveal' && !x.seen?.includes(b.id)) return acts.seen(r, b, {});
      if (ph === 'vote' && !x.votes?.[b.id]) {
        const others = x.ids.filter((i) => i !== b.id);
        const need = x.imps?.length || 1;
        return acts.vote(r, b, { targets: others.slice(0, need) });
      }
      if (ph === 'more' && !x.more?.[b.id]) return acts.more(r, b, { v: 'b' });
      if (ph === 'likely' && !x.votes?.[b.id]) return acts.likely(r, b, { target: pick(x.ids) });
      if (ph === 'choose' && !x.votes?.[b.id]) return acts.choose(r, b, { v: rnd(2) ? 'a' : 'b', bet: 1 });
      if (ph === 'rate' && !x.rates?.[b.id] && b.id !== x.giver) return acts.rate(r, b, { v: 1 + rnd(10) });

      /* Mata-mata */
      if (ph === 'veto' && !x.vetoDone?.includes(b.id)) return acts.veto(r, b, { v: [] });
      if (ph === 'aposta' && x.bets?.[b.id] === undefined) return acts.aposta(r, b, { v: rnd(x.sz || 8) });
      if (ph === 'repesca' && x.repesca?.[b.id] === undefined) {
        const semis = (x.w || []).slice(0, 4);
        if (semis.length) return acts.repesca(r, b, { v: pick(semis) });
      }
      if ((ph === 'duelo' || ph === 'desempate') && x.votes?.[b.id] === undefined) return acts.duelo(r, b, { m: x.m, v: rnd(2) });
      if (ph === 'minerva' && x.minerva === b.id) return acts.minerva(r, b, { v: rnd(2) });

      /* 5 novos jogos (festa.js) */
      if (ph === 'det_vez' && x.order?.[x.turn % x.order.length] === b.id) {
        const hand = x.hands?.[b.id] || [];
        const pickNot = (arr) => pick(arr.filter((c) => !hand.includes(c))) || arr[0];
        return acts.detAsk(r, b, { s: pickNot(x.cards.s), c: pickNot(x.cards.c), a: pickNot(x.cards.a) });
      }
      if (ph === 'det_refuta' && x.refuter === b.id) {
        const match = (x.hands?.[b.id] || []).find((c) => x.ask?.trio?.includes(c));
        if (match) return acts.detShow(r, b, { card: match });
      }
      if (ph === 'det_mostra') {
        if (x.refuter && x.refuter !== b.id && !x.alibiVotes?.includes(b.id)) acts.detAlibi(r, b, {});
        if (x.ask?.by === b.id) return acts.detNext(r, b, {});
      }
      if (ph === 'pal_prep') {
        if (b.id === x.speaker && !x.style && x.styleOpts?.length) return acts.palStyle(r, b, { style: pick(x.styleOpts) });
        if (b.id !== x.speaker && !x.subs?.[b.id]) {
          const role = x.roles?.[b.id] || 'prova', art = pick(x.opts?.[b.id] || ['pato_terno']), art2 = pick(x.opts?.[b.id] || ['boleto']);
          const tag = `${b.name.slice(4)} #${rnd(99)}`;
          if (role === 'capa') return acts.palSlide(r, b, { t1: `Segredo de ${tag}`, t2: 'Comprovado pela ciência' });
          if (role === 'grafico') return acts.palSlide(r, b, { t1: `Dados ${tag}`, b1: 'Preguiça', b2: 'Café', b3: 'Sorte' });
          if (role === 'antes_depois') return acts.palSlide(r, b, { art, art2, t1: `Antes ${tag}`, t2: `Depois ${tag}` });
          if (role === 'depoimento') return acts.palSlide(r, b, { t1: `Incrível ${tag}!`, t2: 'Cachorro Caramelo' });
          if (role === 'passos') return acts.palSlide(r, b, { b1: `Passo 1 ${tag}`, b2: 'Passo 2', b3: 'Lucro!' });
          return acts.palSlide(r, b, { art, cap: `Slide maluco ${tag}` });
        }
      }
      if (ph === 'pal_vota' && b.id !== x.speaker && (x.rates?.[b.id] === undefined || x.best?.[b.id] === undefined)) {
        const other = x.slides.findIndex((sl) => sl.by !== b.id);
        return acts.palVote(r, b, { rate: 3 + rnd(3), best: other >= 0 ? other : 0 });
      }
      if (ph === 'esp_arm' && b.id !== x.spec && b.id !== x.hostE && x.votes?.[b.id] === undefined) return acts.espArm(r, b, { v: rnd(x.trapOpts.length) });
      if (ph === 'esp_live' && b.id !== x.spec && b.id !== x.hostE && !x.bets?.[b.id]) return acts.espBet(r, b, { bet: rnd(2) ? 'pesca' : 'escapa' });
      if (ph === 'esp_check' && b.id !== x.spec && b.id !== x.hostE && !x.spokeVotes?.[b.id]) return acts.espCheck(r, b, { v: 's' });
      if (ph === 'esp_pesca' && b.id === x.hostE && x.fishOpts?.length) return acts.espFish(r, b, { w: pick(x.fishOpts) });
      if (ph === 'per_resp') {
        if (x.ouro && !x.ans?.[b.id]) return acts.perAns(r, b, { k: 0, text: `Pérola ouro de ${b.name} ${rnd(99)}` });
        if (!x.ouro && x.qs) {
          for (let i = 0; i < x.qs.length; i++) {
            if (x.qs[i].p.includes(b.id) && !x.qs[i].ans[b.id]) acts.perAns(r, b, { k: i, text: `Pérola ${b.name} #${i}-${rnd(99)}` });
          }
        }
      }
      if (ph === 'per_duelo') {
        const q = x.qs?.[x.at];
        if (q && !q.p.includes(b.id) && q.votes[b.id] === undefined) return acts.perVote(r, b, { v: rnd(2) });
      }
      if (ph === 'per_ouro_vota' && x.votes?.[b.id] === undefined) {
        const other = x.ids.find((i) => i !== b.id);
        if (other) return acts.perVote(r, b, { id: other });
      }
      /* turma.js */
      const W = ['Pastel', 'Bolo', 'Praia', 'Sol', 'Gato', 'Queijo', 'Mar', 'Areia'], w3 = (n) => { const i = rnd(W.length); return Array.from({ length: n }, (_, q) => W[(i + q) % W.length]); };
      if (['mar_escreve', 'dup_escreve', 'quei_dica'].includes(ph) && !x.says[b.id] && b.id !== x.alvo) return acts.tu_diz(r, b, { l: w3(k === 'dupla' ? 3 : x.cada || 1), c: x.casa && Array.from({ length: 9 }, (_, q) => q).filter((q) => !r.cart?.[b.id]?.[q]).slice(0, 3) });
      if (ph === 'mar_mesa' || ph === 'dup_mesa') return acts.tu_conta(r, b, {});
      if (ph === 'quei_ver') return acts.quei_mostra(r, b, {});
      if (ph === 'quei_chute' || ph === 'tra_chute') return acts.tu_chuta(r, b, rnd(2) ? { passa: true } : { text: pick(W) });
      if (ph === 'quei_julga' || ph === 'tra_julga') return acts.tu_julga(r, b, { ok: false });
      if (['tra_ver', 'cri_pista', 'sur_vai', 'sur_conversa', 'sur_troca'].includes(ph)) return acts.tu_pronto(r, b, { at: x.n });
      if (ph === 'tra_vez' && x.fila[x.at] === b.id) return acts.tra_risca(r, b, { at: x.at, d: Array.from({ length: 12 }, () => rnd(256).toString(16).padStart(2, '0')).join('') });
      if ((ph === 'tra_voto' || ph === 'cri_voto') && !x.votes[b.id]) return acts.tu_vota(r, b, { id: pick((x.susp || x.ids).filter((i) => i !== b.id)) });
      if (ph === 'cri_ficha' && !x.says[b.id]) return acts.cri_resp(r, b, { v: x.qs.map((q) => rnd(q.ops.length)) });
      if (ph === 'mim_cena' && b.id === (x.actor || x.chain?.[0])) return acts.mimGo(r, b, {});
      if (ph === 'mim_passa' && b.id === x.chain?.[x.at]) return acts.mimGo(r, b, {});
      if (ph === 'mim_atua' && (b.id === x.chain?.[x.at] || (x.modo === 'radio' && b.id === x.actor))) return acts.mimGo(r, b, {});
      if (ph === 'mim_chute') {
        if (x.modo === 'radio' && b.id !== x.actor && !x.guesses?.[b.id]) return acts.mimGuess(r, b, { text: `Som de ${b.name}` });
        if (x.modo !== 'radio' && b.id === x.chain?.at(-1)) return acts.mimGuess(r, b, { text: 'Um pato ninja no banho' });
      }
      if (ph === 'mim_vota') {
        if (x.modo === 'radio' && b.id !== x.actor && !x.star?.[b.id]) {
          const target = x.guessList?.find((g) => g.id !== b.id);
          if (target) return acts.mimVote(r, b, { star: target.id });
        } else if (x.modo !== 'radio' && (!x.votes?.[b.id] || !x.star?.[b.id])) {
          const target = x.chain?.find((i) => i !== b.id);
          return acts.mimVote(r, b, { hit: 's', star: target });
        }
      }
    } catch { /* ignora erro de bot em transição */ }
  }

  function schedule(r) {
    if (!r.botAuto) return;
    const bots = r.players.filter(isBot);
    if (!bots.length || r.phase === 'lobby' || r.phase === 'final') return;
    if (timers.has(r)) return;
    const t = setTimeout(() => {
      timers.delete(r);
      if (!r.botAuto) return;
      const before = `${r.phase}:${r.rev}`;
      for (const b of r.players.filter(isBot)) actForBot(r, b);
      if (r.rev || r.phase) push(r);
    }, 900).unref();
    timers.set(r, t);
  }

  return {
    keyOk,
    isBot,
    schedule,
    acts: {
      adminAuth(r, p, m) {
        if (!keyOk(m.key)) return; // ignora silenciosamente se chave errada ou ADMIN_KEY não configurada
        p.admin = true;
      },
      adminBots(r, p, m) {
        if (!p.admin) return;
        if (m.do === 'add') addBots(r, Math.min(6, Math.max(1, Number(m.n) || 1)));
        else if (m.do === 'clear') clearBots(r);
        else if (m.do === 'auto') r.botAuto = m.v !== undefined ? !!m.v : !r.botAuto;
        if (r.botAuto) schedule(r);
      },
    },
  };
};
