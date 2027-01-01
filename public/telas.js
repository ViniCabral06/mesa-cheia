'use strict';
/* As telas dos jogos novos (public/jogos/ e jogos.css) chegam logo depois que a tela inicial aparece, para a primeira visita ser leve.
   TELAS vem do servidor, em index.html: { kind: [nome, mínimo de pessoas] }. Com isso o jogo já entra nas listas, na votação e na retrospectiva;
   o desenho, as regras e as telas vêm no arquivo dele. Carrega antes do tutorial.js e do app.js: o que é deles só é usado dentro das funções. */

const TELA_ART = `<svg viewBox="0 0 64 64" aria-hidden="true"><g ${typeof cs === 'function' ? cs(3) : ''}><rect x="14" y="8" width="36" height="48" rx="8" fill="#fff"/></g><g fill="${CI}"><circle cx="24" cy="32" r="3"/><circle cx="32" cy="32" r="3"/><circle cx="40" cy="32" r="3"/></g></svg>`;
for (const [k, [name, min]] of Object.entries(TELAS)) {
  NEW_GAMES[k] = { name, line: '', art: TELA_ART, how: [], pts: '' };
  NEW_PAYS[k] = 'abrindo…'; T_MIN[k] = min;
}

const tela = { css: false, pedida: false, todas: false, falhou: new Set(), espera: new Map() }; // espera: o que vai tentar de novo -> [relógio, função]
// jogo novo que ainda não dá para mostrar: falta o arquivo dele ou o visual
const falta = (k) => k in TELAS && !(tela.css && NEW_TUT[k]);

function abreTelas() { // pode chamar quantas vezes quiser
  if (tela.pedida) return;
  tela.pedida = true;
  const ja = S.st?.kind; // o jogo que está na mesa vai na frente
  for (const k of ['css', ...Object.keys(TELAS).sort((a, b) => (b === ja) - (a === ja))]) traz(k);
}
const tem = (k) => k === 'css' ? tela.css : !!NEW_TUT[k];
function traz(k, vez = 0) { // k: 'css' ou o jogo. Insiste até chegar
  const css = k === 'css', el = document.createElement(css ? 'link' : 'script');
  let fim = false;
  const acabou = () => { // respondeu, falhou ou demorou demais
    if (fim) return;
    fim = true; clearTimeout(prazo);
    if (tem(k)) return chegou(k);
    tela.falhou.add(k);
    const denovo = () => { clearTimeout(tela.espera.get(k)?.[0]); tela.espera.delete(k); if (!tem(k)) traz(k, vez + 1); };
    tela.espera.set(k, [setTimeout(denovo, Math.min(8000, 1000 * 2 ** vez)), denovo]);
    if (S.st) render();
  };
  const prazo = setTimeout(acabou, 20000);
  el.onload = () => { if (css) tela.css = true; if (fim && tem(k)) chegou(k); else acabou(); }; // pode chegar depois do prazo
  el.onerror = () => { el.remove(); acabou(); };
  if (css) { el.rel = 'stylesheet'; el.href = '/jogos.css'; document.querySelector('link[href="/espera.css"]').before(el); } // no lugar de sempre: a ordem do visual importa
  else { el.src = `/jogos/${k}.js`; document.body.append(el); }
}
addEventListener('online', () => { for (const [, denovo] of [...tela.espera.values()]) denovo(); });

function chegou(k) {
  tela.falhou.delete(k); juntaTelas();
  const todas = !tela.todas && ['css', ...Object.keys(TELAS)].every(tem);
  if (todas) tela.todas = true;
  // na sala, cada chegada aparece; na tela inicial, uma vez só, quando a lista está completa
  if (S.st) render(); else if (todas) semPular(render);
}
// as descrições que entram mudam a altura da lista: o que a pessoa está lendo fica no lugar (o iPhone não segura sozinho)
function semPular(desenha) {
  const li = scrollY > 0 && [...document.querySelectorAll('#app .games li, #app h2, #app form')].find((e) => e.getBoundingClientRect().bottom > 0), y = li && li.getBoundingClientRect().top;
  desenha();
  if (li?.isConnected) { const d = li.getBoundingClientRect().top - y; if (d) scrollBy({ top: d, behavior: 'instant' }); }
}

// o app.js copiou os NEW_* ao carregar; o que chegou depois entra aqui. Só completa: o que já era do app não muda
function juntaTelas() {
  Object.assign(GAMES, NEW_GAMES); Object.assign(PAYS, NEW_PAYS);
  for (const [todos, novos] of [[A, NEW_ACTS], [F, NEW_FORMS], [SCREENS, NEW_SCREENS], [TUT, NEW_TUT]]) for (const k in novos) if (!(k in todos)) todos[k] = novos[k];
}

const telaAviso = (k) => tela.falhou.has(k) || tela.falhou.has('css') ? 'A internet falhou. Tentando de novo…' : 'É rapidinho.';
// no lugar da partida enquanto o arquivo não chega. Sem data-key, como a abertura: o jogo entra no lugar sem cortina
function abrindo() {
  const g = GAMES[S.st.kind];
  return `<main class="s abre" data-tone="sky">${bar()}${adminBar()}<div class="body" role="status">${g.art}<h1 class="big">Abrindo ${g.name.replace(/([^?!])$/, '$1…')}</h1><p class="lead">${telaAviso(S.st.kind)}</p></div></main>`;
}
