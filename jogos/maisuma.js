/* Só Mais Uma: puxar ou parar, todo mundo junto. Repetiu um número, perde tudo da rodada. */
const ESCOLHE = 10, VIRA = 2.6, ULTIMA = 3.8; // segundos; a virada que encerra a rodada fica mais na tela
const MONTE = 10; // cartas no monte por pessoa quando alguém chega: dá para todos puxarem até o fim
const SETE = 7, BONUS = 15;

// n cópias do número n: carta alta vale mais e repete mais
const baralho = (pessoas) => Array.from({ length: Math.ceil(pessoas / 6) }, () => [...Array.from({ length: 10 }, (_, k) => Array(k + 1).fill(k + 1)).flat(), ...Array(3).fill('chance'), ...Array(3).fill('dobro')]).flat();
const numeros = (mao) => mao.filter(Number.isInteger);
// o segundo Dobro não conta: valendo quatro vezes, uma carta de sorte decidia a partida na mesa grande
function soma(mao) {
  const n = numeros(mao);
  return n.reduce((a, b) => a + b, 0) * (mao.includes('dobro') ? 2 : 1) + (new Set(n).size >= SETE ? BONUS : 0);
}

const jogo = (f) => {
  const jogam = (x) => x.ids.filter((i) => x.est[i] === 'joga');
  const acabou = (x) => !jogam(x).length || Object.values(x.est).includes('sete');
  function escolhe(r) {
    const x = r.r;
    x.vez++; x.quer = {};
    r.phase = 'mais_escolhe'; f.due(r, ESCOLHE);
  }
  function fim(r) {
    const x = r.r;
    for (const i of x.ids) x.delta[i] = x.est[i] === 'estourou' ? 0 : soma(x.mao[i]);
    f.pay(r); r.phase = 'mais_fim';
  }
  function vira(r) {
    const x = r.r, puxam = jogam(x).filter((i) => x.quer[i] === 'puxa');
    for (const i of jogam(x)) if (!puxam.includes(i)) x.est[i] = 'parou';
    if (!puxam.length) return fim(r);
    x.antes = structuredClone(x.mao); x.veio = {}; x.salvou = {};
    for (const i of puxam) {
      const c = x.veio[i] = x.monte.shift(), mao = x.mao[i];
      if (!mao.includes(c) || !Number.isInteger(c)) { mao.push(c); if (numeros(mao).length >= SETE) x.est[i] = 'sete'; }
      else if (mao.includes('chance')) { mao.splice(mao.indexOf('chance'), 1); x.salvou[i] = true; }
      else { mao.push(c); x.est[i] = 'estourou'; }
    }
    x.acaba = acabou(x); // fica gravado: quem fez sete pode sair antes de a virada fechar
    r.phase = 'mais_vira'; f.due(r, x.acaba ? ULTIMA : VIRA);
  }

  return {
    kind: 'maisuma', nome: 'Só Mais Uma', min: 3, tut: 3,
    timed: ['mais_escolhe', 'mais_vira'], results: ['mais_fim'], tv: ['mais_escolhe', 'mais_vira', 'mais_fim'], auto: ['mais_escolhe'],
    start(r, list, ids) {
      const monte = f.shuffle(baralho(ids.length)), mao = {};
      for (const i of ids) mao[i] = monte.splice(monte.findIndex(Number.isInteger), 1); // a primeira é sempre um número
      r.r = { ids, delta: {}, monte, mao, est: Object.fromEntries(ids.map((i) => [i, 'joga'])), vez: 0 };
      escolhe(r);
    },
    close: { mais_escolhe: vira, mais_vira: (r) => r.r.acaba || acabou(r.r) ? fim(r) : escolhe(r) },
    // chegou no meio: ganha um número, como todos no começo. Com a rodada já encerrada, fica só com ele
    entra(r, pid) {
      const x = r.r, vira = r.phase === 'mais_vira';
      while (x.monte.length < x.ids.length * MONTE) x.monte.push(...f.shuffle(baralho(1)));
      x.mao[pid] = x.monte.splice(x.monte.findIndex(Number.isInteger), 1);
      x.est[pid] = vira && (x.acaba || acabou(x)) ? 'parou' : 'joga';
      if (vira) x.antes[pid] = [...x.mao[pid]];
    },
    done: (r, i) => r.phase === 'mais_escolhe' && (r.r.est[i] !== 'joga' || !!r.r.quer[i]),
    pays: (x) => x.ids.filter((i) => x.est[i] === 'estourou'),
    acts: {
      mais_quer(r, p, { v, n }) {
        const x = r.r;
        if (r.phase !== 'mais_escolhe' || n !== x.vez || x.est[p.id] !== 'joga' || x.quer[p.id] || (v !== 'puxa' && v !== 'para')) return;
        x.quer[p.id] = v; f.clock(r, p);
      },
    },
    view(r, me) {
      const x = r.r, v = { vez: x.vez, maos: x.mao, est: x.est, eu: x.quer[me.id] || null };
      if (r.phase !== 'mais_vira') return v;
      return { ...v, maos: x.antes, veio: x.veio, salvou: x.salvou, acaba: x.acaba || acabou(x) }; // a carta nova chega à parte, para o celular virar
    },
    bot(r, b, acts) { // olha só a própria mão
      const x = r.r, mao = x.mao[b.id];
      if (r.phase !== 'mais_escolhe' || x.est[b.id] !== 'joga' || x.quer[b.id]) return;
      const risco = numeros(mao).reduce((a, n) => a + n - 1, 0) / 61;
      acts.mais_quer(r, b, { n: x.vez, v: mao.includes('chance') || risco < 0.2 + f.rnd(20) / 100 ? 'puxa' : 'para' });
    },
  };
};

module.exports = Object.assign(jogo, { baralho, soma });
