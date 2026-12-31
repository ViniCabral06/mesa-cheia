// Retrospectiva da noite: das contagens de cada pessoa às telas. Só escolhe quem leva o quê; os textos ficam em public/rewind.js.
// Para não ficar repetitiva quando a mesa abre várias vezes na mesma noite:
// - da segunda em diante, os prêmios contam só o que aconteceu desde a última (se já houver jogo suficiente);
// - prêmio e título que a pessoa acabou de receber vão para o fim da fila;
// - cada texto tem variações (t), e a ordem dos prêmios muda.
const v = (k) => (s) => s[k] || 0;
const mean = (s) => s.respostas >= 3 ? s.ms / s.respostas : null;
const one = (ms) => Math.round(ms / 100) / 10; // segundos com uma casa
const SHOW = 6; // prêmios por vez, fora o craque

// [prêmio, valor, mínimo, extra]
const PRIZES = [
  ['craque', v('pontos'), 1], ['artilharia', v('jogou'), 3], ['pensador', (s) => mean(s) && one(mean(s)), 0.1], ['contra', v('minoria'), 2],
  ['ideias', v('temas'), 2], ['viveu', v('ja'), 2], ['cara', v('provavel'), 2], ['pagador', v('prendas'), 1],
  ['onda', v('maioria'), 2], ['suspeito', v('suspeito'), 2], ['alvo', v('recebeu'), 3], ['gatilho', (s) => mean(s) && -one(mean(s)), -999],
  ['mosca', v('mosca'), 2], ['primeiro', v('primeiro'), 1], ['mentiroso', v('escapou'), 1], ['olho', v('acertos'), 2, v('chutes')],
  ['golpista', v('golpes'), 1], ['anjo', v('salvou'), 1], ['faro', v('achou'), 1], ['bando', v('bando'), 1], ['duro', v('vivo'), 2], ['cova', v('cedo'), 1], ['bufao', v('bobo'), 1], ['arte', v('arte'), 2], ['lingua', v('enganou'), 1],
];
// o que cada prêmio já conta, para o cartão da pessoa trazer outra coisa
const SAME = { artilharia: 'jogou', contra: 'minoria', ideias: 'temas', viveu: 'ja', cara: 'provavel', pagador: 'prendas', onda: 'maioria', suspeito: 'suspeito', alvo: 'recebeu',
  mosca: 'mosca', primeiro: 'primeiro', mentiroso: 'escapou', olho: 'acertos', craque: 'pontos', anjo: 'salvou', faro: 'achou', bando: 'bando', duro: 'vivo', cova: 'cedo', bufao: 'bobo', arte: 'arte', lingua: 'enganou', golpista: 'golpes' };
const TITLES = ['bobo', 'vitorias', 'golpes', 'salvou', 'achou', 'bando', 'escapou', 'mosca', 'primeiro', 'arte', 'enganou', 'vivo', 'acertos', 'temas', 'ja', 'provavel', 'cedo', 'minoria', 'maioria', 'suspeito', 'prendas', 'pego', 'jogou', 'recebeu', 'pontos', 'ultimo', 'rodadas'];

const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const minus = (now, old = {}) => Object.fromEntries(Object.entries(now).filter(([, n]) => typeof n === 'number').map(([k, n]) => [k, n - (old[k] || 0)]).filter(([, n]) => n > 0));
const best = (s, pre) => Object.entries(s).filter(([k]) => k.startsWith(pre)).sort((a, b) => b[1] - a[1]).map(([k, n]) => [k.slice(pre.length), n])[0];

function prizes(people, seen) {
  let left = PRIZES.map(([k, val, min, extra], order) => {
    const all = people.map((p) => [p, val(p.s)]).filter(([, n]) => n && n >= min);
    const top = Math.max(...all.map(([, n]) => n)), win = all.filter(([, n]) => n === top).map(([p]) => p);
    // mais de 3 empatados não é destaque; ritmo precisa de comparação
    if (!win.length || win.length > 3 || (/pensador|gatilho/.test(k) && all.length < 2)) return null;
    return { k, order: Math.random(), ids: win.map((p) => p.id), n: Math.abs(top), of: extra && win.length === 1 ? extra(win[0].s) : 0, old: win.every((p) => seen[p.key + k]) ? 2 : win.some((p) => seen[p.key + k]) ? 1 : 0 };
  }).filter(Boolean);
  const got = {}, load = (c) => Math.max(...c.ids.map((i) => got[i] || 0)) + c.old + c.order / 2, out = [];
  while (left.length && out.length <= SHOW) { // o craque entra sempre; depois, quem ganhou menos e o que é novidade passam na frente
    const c = out.length ? left.reduce((a, b) => load(b) < load(a) ? b : a) : left.find((q) => q.k === 'craque') || left[0];
    if (out.length >= 4 && load(c) >= 2.5) break;
    for (const i of c.ids) got[i] = (got[i] || 0) + 1;
    left = left.filter((q) => q !== c); out.push(c);
  }
  return [...out.filter((c) => c.k !== 'craque'), ...out.filter((c) => c.k === 'craque')].map(({ order, old, ...c }) => c);
}

function badges(people, won, seen) { // um título para cada pessoa, sem repetir enquanto der
  const top = Object.fromEntries(TITLES.map((k) => [k, Math.max(1, ...people.map((p) => p.s[k] || 0))]));
  const has = (p, k) => won.some((c) => SAME[c.k] === k && c.ids.includes(p.id));
  const pairs = people.flatMap((p) => TITLES.filter((k) => p.s[k]).map((k, i) => ({ p, k, w: p.s[k] / top[k] - i / 100 - (has(p, k) ? 1 : 0) - (seen[p.key + '#' + k] ? 0.8 : 0) - (k === 'rodadas' ? 0.6 : 0) })))
    .sort((a, b) => b.w - a.w);
  const mine = new Map(), used = {};
  for (let lap = 1; lap <= people.length; lap++) for (const { p, k } of pairs) if (!mine.has(p) && (used[k] || 0) < lap) { mine.set(p, k); used[k] = (used[k] || 0) + 1; }
  return people.map((p) => { const k = mine.get(p) || 'energia'; return { id: p.id, key: p.key, k, n: p.s[k] || 0 }; });
}

function facts(p, full, duels, ids) { // três curiosidades da pessoa: melhor jogo, o que mais jogou nos outros e em quem
  const game = best(full, 'pts:'), thing = best(full, 'obj:'), out = [];
  if (full.titulos?.length) out.push(['titulo', '', full.titulos[Math.floor(Math.random() * full.titulos.length)]]);
  if (game) out.push(['jogo', game[0], game[1]]);
  if (thing) out.push(['obj', thing[0], thing[1]]);
  const to = Object.entries(duels).filter(([k]) => k.startsWith(p.key + '>') && ids[k.slice(p.key.length + 1)]).sort((a, b) => b[1] - a[1])[0];
  if (out.length < 3 && to && to[1] > 1) out.push(['alvo', ids[to[0].slice(p.key.length + 1)], to[1]]);
  if (out.length < 3 && full.vitorias) out.push(['taca', '', full.vitorias]);
  if (out.length < 3 && full.rodadas) out.push(['rodadas', '', full.rodadas]);
  return out;
}
function rivals(duels, ids) { // quem mais trocou pancada
  const sum = {};
  for (const [k, n] of Object.entries(duels)) {
    const [a, b] = k.split('>');
    if (ids[a] && ids[b]) { const o = sum[[a, b].sort().join('>')] ||= {}; o[a] = n; }
  }
  const [k, o] = Object.entries(sum).filter(([, q]) => Object.keys(q).length === 2).sort(([, a], [, b]) => Object.values(b).reduce((x, y) => x + y) - Object.values(a).reduce((x, y) => x + y))[0] || [];
  if (!k) return null;
  const [a, b] = k.split('>');
  return o[a] + o[b] >= 6 ? { k: 'rixa', a: ids[a], b: ids[b], na: o[a], nb: o[b] } : null;
}

module.exports = function retrospectiva(people, night, duels = {}, mem) {
  const n = (mem?.n || 0) + 1, seen = mem?.seen || {}, ids = Object.fromEntries(people.map((p) => [p.key, p.id]));
  const newRounds = (night.rodadas || 0) - (mem?.night?.rodadas || 0), recent = !!mem && newRounds >= 4;
  const now = recent ? people.map((p) => ({ ...p, s: minus(p.s, mem.stats[p.key]) })) : people;
  const news = recent ? Object.fromEntries(Object.entries(duels).map(([k, q]) => [k, q - (mem.duels?.[k] || 0)]).filter(([, q]) => q > 0)) : duels;
  const won = prizes(now, seen), each = badges(now, won, seen), t = () => Math.floor(Math.random() * 60);
  const nums = Object.fromEntries(Object.entries(night).filter(([k, q]) => typeof q === 'number' && !/:/.test(k)));
  const games = [...new Set(night.ordem || [])].map((k) => [k, night['jogo:' + k] || 0]).filter(([, q]) => q);
  const cards = [{ k: 'abre', night: nums, n, novas: mem && newRounds > 0 ? newRounds : 0, recent, t: n - 1 }];
  if (games.length > 1) cards.push({ k: 'roteiro', games });
  const extra = [rivals(news, ids)];
  const things = Object.entries(recent ? minus(night, mem.night) : night).filter(([k]) => k.startsWith('obj:')).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, q]) => [k.slice(4), q]);
  const thrown = things.reduce((a, [, q]) => a + q, 0);
  if (thrown >= 8) extra.push({ k: 'arsenal', things, n: recent ? night.arremessos - (mem.night.arremessos || 0) : night.arremessos });
  const stars = won.filter((c) => c.k !== 'craque'), half = Math.ceil(stars.length / 2), [x1, x2] = shuffle(extra.filter(Boolean));
  cards.push(...stars.slice(0, half), ...(x1 ? [x1] : []), ...stars.slice(half), ...(x2 ? [x2] : []));
  // todo mundo tem o próprio cartão; em mesa muito grande, dois por tela
  const per = people.length > 12 ? 2 : 1, line = shuffle(each), full = Object.fromEntries(people.map((p) => [p.id, p]));
  for (let i = 0; i < line.length; i += per) cards.push({ k: 'gente', who: line.slice(i, i + per).map(({ key, ...q }) => ({ ...q, t: t(), f: facts(full[q.id], full[q.id].s, duels, ids) })) });
  cards.push(...won.filter((c) => c.k === 'craque'));
  for (const c of cards) c.t ??= t();
  const rank = people.map((p) => ({ id: p.id, n: p.s.pontos || 0 })).sort((a, b) => b.n - a.n);
  cards.push({ k: 'fim', rank });
  const key = Object.fromEntries(people.map((p) => [p.id, p.key])), next = {};
  for (const c of won) for (const i of c.ids) next[key[i] + c.k] = 1;
  for (const b of each) next[b.key + '#' + b.k] = 1;
  return { cards, mem: { n, seen: next, night: JSON.parse(JSON.stringify(night)), duels: { ...duels }, stats: Object.fromEntries(people.map((p) => [p.key, { ...p.s }])) } };
};
