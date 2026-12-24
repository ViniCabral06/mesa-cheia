// Retrospectiva da noite: das contagens de cada pessoa às telas. Só escolhe quem leva o quê; os textos ficam em public/rewind.js.
const v = (k) => (s) => s[k] || 0;
const mean = (s) => s.respostas >= 3 ? s.ms / s.respostas : null;
const one = (ms) => Math.round(ms / 100) / 10; // segundos com uma casa

// [prêmio, valor, mínimo, extra]; a ordem é a de aparição, e o último é o grande momento
const PRIZES = [
  ['artilharia', v('jogou'), 3], ['pensador', (s) => mean(s) && one(mean(s)), 0.1], ['contra', v('minoria'), 2],
  ['ideias', v('temas'), 2], ['viveu', v('ja'), 2], ['cara', v('provavel'), 2], ['pagador', v('prendas'), 1],
  ['onda', v('maioria'), 2], ['suspeito', v('suspeito'), 2], ['alvo', v('recebeu'), 3], ['gatilho', (s) => mean(s) && -one(mean(s)), -999],
  ['mosca', v('mosca'), 2], ['primeiro', v('primeiro'), 1], ['mentiroso', v('escapou'), 1], ['olho', v('acertos'), 2, v('chutes')], ['craque', v('pontos'), 1],
];
// o que cada prêmio já conta, para o cartão da pessoa trazer outra coisa
const SAME = { artilharia: 'jogou', contra: 'minoria', ideias: 'temas', viveu: 'ja', cara: 'provavel', pagador: 'prendas', onda: 'maioria',
  suspeito: 'suspeito', alvo: 'recebeu', mosca: 'mosca', primeiro: 'primeiro', mentiroso: 'escapou', olho: 'acertos', craque: 'pontos' };
const TITLES = ['vitorias', 'escapou', 'mosca', 'primeiro', 'acertos', 'temas', 'ja', 'provavel', 'minoria', 'maioria', 'suspeito', 'prendas', 'pego', 'jogou', 'recebeu', 'pontos', 'ultimo', 'rodadas'];

function prizes(people) {
  let left = PRIZES.map(([k, val, min, extra], order) => {
    const all = people.map((p) => [p, val(p.s)]).filter(([, n]) => n && n >= min);
    const top = Math.max(...all.map(([, n]) => n)), win = all.filter(([, n]) => n === top).map(([p]) => p);
    // mais de 3 empatados não é destaque; ritmo precisa de comparação
    if (!win.length || win.length > 3 || (/pensador|gatilho/.test(k) && all.length < 2)) return null;
    return { k, order, ids: win.map((p) => p.id), n: Math.abs(top), of: extra && win.length === 1 ? extra(win[0].s) : 0 };
  }).filter(Boolean);
  const got = {}, load = (c) => Math.max(...c.ids.map((i) => got[i] || 0)), out = [];
  while (left.length && out.length < 10) { // o craque entra sempre; depois, quem ganhou menos passa na frente
    const c = out.length ? left.reduce((a, b) => load(b) < load(a) ? b : a) : left.find((q) => q.k === 'craque') || left[0];
    if (out.length >= 6 && load(c) >= 2) break;
    for (const i of c.ids) got[i] = (got[i] || 0) + 1;
    left = left.filter((q) => q !== c); out.push(c);
  }
  return out.sort((a, b) => a.order - b.order).map(({ order, ...c }) => c);
}

function badges(people, won) { // um título para cada pessoa, sem repetir enquanto der
  const top = Object.fromEntries(TITLES.map((k) => [k, Math.max(1, ...people.map((p) => p.s[k] || 0))]));
  const has = (p, k) => won.some((c) => SAME[c.k] === k && c.ids.includes(p.id));
  const pairs = people.flatMap((p) => TITLES.filter((k) => p.s[k]).map((k, i) => ({ p, k, w: p.s[k] / top[k] - i / 100 - (has(p, k) ? 1 : 0) - (k === 'rodadas' ? 0.6 : 0) })))
    .sort((a, b) => b.w - a.w);
  const mine = new Map(), used = {};
  for (let lap = 1; lap <= people.length; lap++) for (const { p, k } of pairs) if (!mine.has(p) && (used[k] || 0) < lap) { mine.set(p, k); used[k] = (used[k] || 0) + 1; }
  return people.map((p) => { const k = mine.get(p) || 'energia'; return { id: p.id, k, n: p.s[k] || 0 }; });
}

module.exports = function retrospectiva(people, night) {
  const won = prizes(people), each = badges(people, won), per = people.length > 8 ? 4 : 1, cards = [{ k: 'abre', night }, ...won];
  for (let i = 0; i < each.length; i += per) cards.push({ k: 'gente', who: each.slice(i, i + per) });
  const rank = people.map((p) => ({ id: p.id, n: p.s.pontos || 0 })).sort((a, b) => b.n - a.n);
  return [...cards, { k: 'fim', rank }];
};
