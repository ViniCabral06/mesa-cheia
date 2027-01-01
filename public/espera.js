'use strict';
/* Joguinhos da sala de espera. O servidor (espera.js) decide tudo; aqui o toque aparece na hora e a tela se
   redesenha sozinha, sem passar por render(). Um jogo é uma entrada em JG e outra de mesmo nome em JOGOS:
     nome, como (uma linha), arte()   o cartão da faixa
     monta(palco)                     desenha a folha e devolve a função que recebe cada mensagem { t: 'esp', k, ... } */

const jgPode = () => !S.st?.gente && !!S.st && !S.st.tv && !S.st.rew && (S.st.phase === 'lobby' || !P(S.st.me).playing || !!S.st.folga); // folga: o jogo deixou livre quem só espera, e a tela dele põe a faixa onde não atrapalha
const jgManda = (k, o) => tell({ t: 'esp', do: 'joga', k, ...o });
// no Cidade Dorme um barulho ou uma vibração no meio da partida chama atenção: fora do lobby, nada toca nem treme
const jgQuieto = () => S.st.kind === 'cidade' && S.st.phase !== 'lobby';
const jgVibra = (v) => { if (!jgQuieto()) buzz(v); };
function jgToque() { jgVibra(12); if (!jgQuieto()) som('pancada'); }
// quem completa o elenco do Pega a Cara em sala pequena
const JG_PENETRAS = { x1: { g: 'f', av: 41, name: 'Penetra' }, x2: { g: 'm', av: 30, name: 'Penetra' }, x3: { g: 'm', av: 19, name: 'Penetra' } };
const JG_CAMPO = 5; // o verde do campo, em HUES
// um visual por Penetra, sem a roupa nem o cabelo de ninguém da sala, para não confundir quem procura o próprio boneco
function jgPenetras(sala) {
  const livres = (total, usados) => [...Array(total).keys()].filter((i) => !usados.has(i));
  const roupas = livres(HUES.length, new Set([JG_CAMPO, ...sala.map((v) => v[3])])), cabelos = livres(HAIR.length, new Set(sala.map((v) => v[1])));
  return [0, 1, 2].map((i) => `${i}${cabelos[i % cabelos.length]}${i + 1}${roupas[i % roupas.length] ?? 0}`);
}
function jgQuem(id) {
  const p = S.st.players.find((q) => q.id === id);
  if (p) return p;
  const i = Math.max(0, Object.keys(JG_PENETRAS).indexOf(id));
  return { ...Object.values(JG_PENETRAS)[i], lk: jgPenetras(S.st.players.map(lookOf))[i] };
}
const jgBoneco = (id, cara) => orn({ ...jgQuem(id), id: '' }, '', cara); // sem data-p: emote e arremesso não miram aqui
const jgNome = (id) => id === S.st.me ? 'você' : esc(jgQuem(id).name);
const jgAnima = (el, quadros, ms, o) => calm.matches ? null : el.animate(quadros, { duration: ms, easing: 'ease-out', ...o });

/* ---------- Não Deixa Cair ---------- */
const BEXIGA = '<svg viewBox="0 0 100 150" aria-hidden="true"><path d="M50 116c-4 12 8 16 2 32" fill="none" stroke="#0c2e25" stroke-width="3" stroke-linecap="round"/><g stroke="#0c2e25" stroke-width="5" stroke-linejoin="round"><path d="M50 5c26 0 43 20 43 47 0 30-27 55-43 57C34 107 7 82 7 52 7 25 24 5 50 5z" fill="#ff5a4d"/><path d="M50 109l-9 12h18z" fill="#ff5a4d"/></g><path d="M23 49c1-16 10-26 22-29" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/><g fill="#0c2e25"><circle cx="37" cy="58" r="5"/><circle cx="63" cy="58" r="5"/></g><path class="jg-boca" d="M40 76q10 9 20 0" fill="none" stroke="#0c2e25" stroke-width="5" stroke-linecap="round"/></svg>';
const CACOS = Array.from({ length: 9 }, (_, i) => `<i style="--a:${i * 40}deg"></i>`).join('');

const jgBola = {
  nome: 'Não Deixa Cair',
  como: 'Toque na bexiga antes que ela chegue no chão.',
  arte: () => `<span class="jg-arte bola">${BEXIGA}</span>`,
  monta(palco) {
    palco.innerHTML = `<div class="jg-conta"><b>0</b><span>toques seguidos</span><small></small></div>
      <div class="jg-ar"><div class="jg-cai"><button type="button" class="jg-bexiga" aria-label="Tocar na bexiga"><svg class="jg-anel" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="56" pathLength="100"/></svg><span class="jg-balanca">${BEXIGA}</span></button></div>
      <div class="jg-fora" hidden></div><div class="jg-bum" hidden></div><i class="jg-chao"></i></div>`;
    const ar = $('.jg-ar', palco), cai = $('.jg-cai', palco), bex = $('.jg-bexiga', palco), fora = $('.jg-fora', palco), bum = $('.jg-bum', palco), conta = $('.jg-conta b', palco);
    let n = 0, toques = 0, tocado = -1, queda = null, relogio = null, com = null;
    const para = () => { queda?.cancel(); relogio?.cancel(); queda = relogio = null; };
    bex.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (tocado === n || !jgManda('bola', { n })) return;
      tocado = n;
      jgToque();
      const y = new DOMMatrix(getComputedStyle(cai).transform).m42; // de onde ela estava, sobe esticada
      para();
      bex.classList.add('foi');
      jgAnima($('.jg-balanca', bex), [{ transform: 'none' }, { transform: 'scale(1.3,.72)', offset: 0.25 }, { transform: 'scale(.82,1.28)', offset: 0.6 }, { transform: 'none' }], 300);
      queda = jgAnima(cai, [{ transform: `translateY(${y}px)` }, { transform: `translateY(${y + 14}px)`, offset: 0.2 }, { transform: `translateY(${-ar.clientHeight}px)` }], 420, { fill: 'forwards', easing: 'cubic-bezier(.5,0,.8,.6)' });
    });
    return (d) => {
      if (d.toques !== toques) { toques = d.toques; conta.textContent = toques; jgAnima(conta, [{ transform: 'scale(1.5)' }, { transform: 'none' }], 260); }
      $('.jg-conta small', palco).textContent = d.recorde ? `Recorde da sala: ${d.recorde}` : '';
      const minha = d.baloes.find((b) => b.com === S.st.me), meu = !!minha;
      bum.hidden = !d.caiu;
      fora.hidden = meu || !!d.caiu;
      if (d.caiu) {
        if (bum.dataset.n === String(d.caiu.n)) return;
        bum.dataset.n = d.caiu.n;
        para(); cai.hidden = true; com = null;
        const eu = d.caiu.quem === S.st.me, q = d.caiu.toques;
        bum.innerHTML = `<div class="jg-estouro">${CACOS}<b>PLOFT!</b></div><div class="jg-quem">${jgBoneco(d.caiu.quem)}<p><b>Caiu com ${jgNome(d.caiu.quem)}!</b>${q ? `${q} ${q === 1 ? 'toque' : 'toques'} antes de estourar.` : 'Nem um toque.'}${d.caiu.bateu ? ' Recorde da sala!' : ''}</p></div>`;
        if (eu) jgVibra([120, 60, 200]);
        return;
      }
      if (!meu) {
        // acabei de tocar: a bexiga termina de subir sozinha, para fora do céu
        if (tocado !== n || calm.matches) { para(); cai.hidden = true; }
        const donos = d.baloes.map((b) => b.com);
        if (donos.length && com !== donos.join()) {
          com = donos.join();
          const nomes = donos.map(jgNome);
          fora.innerHTML = `<span class="jg-longe">${BEXIGA}</span><div class="jg-olha" data-n="${donos.length}">${donos.map((id) => jgBoneco(id)).join('')}</div><p>${donos.length > 1 ? 'As bexigas estão' : 'A bexiga está'} com <b>${nomes.length > 1 ? `${nomes.slice(0, -1).join(', ')} e ${nomes.at(-1)}` : nomes[0]}</b></p>`;
        }
        return;
      }
      com = null;
      if (minha.n === n) return;
      n = minha.n;
      jgVibra(35); // a bexiga chegou
      para();
      cai.hidden = false; bex.classList.remove('foi');
      cai.style.left = `${10 + ((n * 37) % 61)}%`; // cada vez num canto, igual a cada redesenho
      if (calm.matches) { // sem queda: a bexiga fica parada e o anel mostra o tempo
        relogio = $('circle', bex).animate([{ strokeDashoffset: 0 }, { strokeDashoffset: 100 }], { duration: minha.dur, fill: 'forwards' });
        return;
      }
      const chao = ar.clientHeight - cai.offsetHeight - 12, placar = $('.jg-conta', palco);
      const topo = placar.offsetTop + placar.offsetHeight; // começa abaixo do contador, sem tapar o número
      queda = cai.animate([{ transform: `translateY(${topo}px)` }, { transform: `translateY(${chao}px)` }], { duration: minha.dur, fill: 'forwards', easing: 'cubic-bezier(.35,.15,.75,.75)' });
    };
  },
};

/* ---------- Pega a Cara ---------- */
const CARETA = '<svg class="jg-careta" viewBox="0 0 80 88" aria-hidden="true"><g stroke="#0c2e25" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M28 37l9 8M37 37l-9 8M43 37l9 8M52 37l-9 8" fill="none"/><ellipse cx="40" cy="53" rx="8" ry="6" fill="#0c2e25"/><path d="M36 55q4 13 9 1z" fill="#ff9dba"/><path d="M11 12l3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1zM68 6l2 5 5 1-4 4 1 5-4-3-5 3 1-5-4-4 6-1z" fill="#ffc83d" stroke-width="2.5"/></g></svg>';
const RODADA_MS = 45000;

const jgCara = {
  nome: 'Pega a Cara',
  como: 'Toque nos bonecos que saem do buraco. No seu, não!',
  arte: () => `<span class="jg-arte cara"><i>${orn({ ...JG_PENETRAS.x2, id: '' })}</i><b></b></span>`,
  monta(palco) {
    palco.innerHTML = `<div class="jg-topo"><div class="jg-eu">${jgBoneco(S.st.me)}<small>Este é você<b>não toque!</b></small></div><ol class="jg-placar"></ol></div>
      <i class="jg-tempo"><b></b></i>
      <div class="jg-furos">${Array.from({ length: 9 }, (_, i) => `<button type="button" class="jg-furo" data-i="${i}" aria-label="Buraco ${i + 1}"><i class="jg-cova"></i><i class="jg-janela"><i class="jg-pop"></i></i><i class="jg-borda"></i><em></em></button>`).join('')}</div>
      <p class="jg-ultima" role="status"></p>`;
    const furos = [...palco.querySelectorAll('.jg-furo')], placar = $('.jg-placar', palco), ultima = $('.jg-ultima', palco), tempo = $('.jg-tempo b', palco);
    let golpe = null, rodada = null, recorde = 0, fim = 0;
    const voa = (el, html, ruim) => {
      const em = $('em', el);
      em.innerHTML = html; em.className = ruim ? 'ruim' : '';
      em.getAnimations().forEach((a) => a.cancel());
      em.animate([{ opacity: 0, transform: 'translateY(10px) scale(.6)' }, { opacity: 1, transform: 'none', offset: 0.2 }, { opacity: 1, offset: 0.7 }, { opacity: 0, transform: 'translateY(-34px)' }], { duration: 800, fill: 'forwards' });
    };
    const careta = (el) => { $('.jg-pop', el).classList.add('bateu'); };
    $('.jg-furos', palco).addEventListener('pointerdown', (e) => {
      const el = e.target.closest('.jg-furo');
      if (!el) return;
      e.preventDefault();
      const n = Number(el.dataset.n);
      if (!el.dataset.n || el.dataset.tocou === el.dataset.n || !jgManda('cara', { i: Number(el.dataset.i), n })) return;
      el.dataset.tocou = el.dataset.n;
      jgToque();
      careta(el);
      if (el.dataset.id === S.st.me) {
        voa(el, '−1', true);
        setTimeout(() => { if (el.dataset.n === String(n)) $('.jg-pop', el).classList.remove('bateu'); }, 600); // o boneco continua lá para os outros
      }
    });
    return (d) => {
      const g = d.golpe;
      if (g && g.n !== golpe) {
        const el = furos[g.i], novo = golpe !== null;
        golpe = g.n;
        if (el.dataset.n === String(g.n) && g.pts > 0) {
          careta(el);
          if (novo) voa(el, g.por === S.st.me ? '+1' : `${jgBoneco(g.por, true)}+1`);
        }
      } else if (golpe === null) golpe = 0;
      d.furos.forEach((f, i) => {
        const el = furos[i], pop = $('.jg-pop', el);
        if (f && el.dataset.n !== String(f.n)) {
          el.dataset.n = f.n; el.dataset.id = f.id;
          pop.className = 'jg-pop';
          pop.innerHTML = jgBoneco(f.id) + CARETA + (f.id === S.st.me ? '<b class="jg-voce">VOCÊ</b>' : '');
          void pop.offsetWidth; // recomeça o pulo mesmo no buraco que acabou de esvaziar
          pop.classList.add('vivo');
        } else if (!f && el.dataset.n) {
          delete el.dataset.n;
          pop.classList.remove('vivo');
          pop.classList.add('some');
        }
      });
      const rank = [...d.placar].sort((a, b) => b.pts - a.pts), top = rank.slice(0, 4);
      const eu = rank.find((p) => p.id === S.st.me);
      if (eu && !top.includes(eu)) top[3] = eu;
      placar.innerHTML = top.map((p) => `<li class="${p.id === S.st.me ? 'eu' : ''}">${jgBoneco(p.id, true)}<b>${p.pts}</b><small>${jgNome(p.id)}</small></li>`).join('');
      const agora = performance.now() + d.resta;
      if (Math.abs(agora - fim) > 1500) { // rodada nova ou acabei de entrar
        fim = agora;
        tempo.getAnimations().forEach((a) => a.cancel());
        tempo.animate([{ transform: `scaleX(${d.resta / RODADA_MS})` }, { transform: 'scaleX(0)' }], { duration: d.resta, fill: 'forwards' });
      }
      const u = d.ultima, nova = u?.n ?? 0;
      if (nova !== rodada || d.recorde !== recorde) {
        const fresca = rodada !== null && nova !== rodada;
        rodada = nova; recorde = d.recorde;
        const texto = u?.top.length ? `Última rodada: ${u.top.map((p, i) => `<span>${i + 1}º <b>${jgNome(p.id)}</b> ${p.pts}</span>`).join('')}` : u ? 'Última rodada: ninguém pegou ninguém.' : 'Rodadas de 45 segundos.';
        ultima.innerHTML = `${texto}${recorde ? `<span class="jg-rec">Recorde da sala: ${recorde}</span>` : ''}`;
        if (fresca) jgAnima(ultima, [{ transform: 'scale(1.25)' }, { transform: 'none' }], 500);
      }
    };
  },
};

/* ---------- Dedo Rápido ---------- */
// forma e palavra diferentes além da cor: octógono que espera, redondo que estoura
const JG_PARE = '<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#0c2e25" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="M31 5h38l26 26v38L69 95H31L5 69V31z" fill="#ff5a4d"/><path d="M26 42l18 5M74 42l-18 5M37 72h26" fill="none"/></g><g fill="#0c2e25"><circle cx="36" cy="54" r="5"/><circle cx="64" cy="54" r="5"/></g></svg>';
const JG_VAI = '<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#0c2e25" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><circle cx="50" cy="50" r="45" fill="#7ee08f"/><path d="M29 35q7-8 15-2M71 35q-7-8-15-2" fill="none"/><path d="M30 60q20 34 40 0z" fill="#fff"/></g><g fill="#0c2e25"><circle cx="36" cy="47" r="6"/><circle cx="64" cy="47" r="6"/></g></svg>';

const jgSeg = (ms) => `${(ms / 1000).toFixed(2).replace('.', ',')} s`;
const jgApelido = (ms) => (ms < 250 ? 'Raio' : ms < 350 ? 'Ligeiro' : ms < 500 ? 'Tranquilo' : 'Tartaruga');

const jgDedo = {
  nome: 'Dedo Rápido',
  como: 'Espere o verde e toque o mais rápido que puder.',
  arte: () => `<span class="jg-arte dedo">${JG_PARE}${JG_VAI}</span>`,
  monta(palco) {
    palco.innerHTML = `<button type="button" class="jg-sinal"><span class="jg-placa">${JG_PARE}${JG_VAI}<span class="jg-cara"></span></span><b></b><small></small></button><ol class="jg-podio" hidden></ol><p class="jg-melhor"></p>`;
    const sinal = $('.jg-sinal', palco), placa = $('.jg-placa', palco), cara = $('.jg-cara', palco), grito = $('b', sinal), dica = $('small', sinal), podio = $('.jg-podio', palco), melhor = $('.jg-melhor', palco);
    let d = null, meu = null, verde = 0, estado = '';
    const TEXTO = {
      espera: () => ['ESPERE…', 'Toque só quando ficar verde'],
      ja: () => ['JÁ!', 'Toque!'],
      queimou: () => ['Queimou!', 'Calma: tem outra já já.'],
      feito: () => [jgSeg(meu), `${jgApelido(meu)}! Esperando os outros…`],
      fora: () => ['Você é o próximo', 'A rodada seguinte já vem.'],
      fim: () => (typeof meu === 'number' ? [jgSeg(meu), d.subiu.includes(S.st.me) ? `${jgApelido(meu)}! Seu melhor tempo!` : `${jgApelido(meu)}!`] : [meu ? 'Queimou!' : 'Fim!', '']),
    };
    const mostra = () => {
      const e = d.fase === 'fim' ? 'fim' : !d.dentro ? 'fora' : meu === 'queimou' ? 'queimou' : meu ? 'feito' : d.fase, [a, b] = TEXTO[e]();
      const agora = `${e} ${meu} ${b}`;
      if (agora !== estado) {
        estado = agora;
        palco.dataset.e = e;
        grito.textContent = a; dica.textContent = b;
        cara.innerHTML = e === 'queimou' ? jgBoneco(S.st.me, true) + CARETA : '';
        jgAnima(placa, [{ transform: 'scale(.7)' }, { transform: 'scale(1.08)', offset: 0.6 }, { transform: 'none' }], 260);
      }
      podio.hidden = d.fase !== 'fim';
      if (d.top) {
        const linha = (p, i) => `<li class="${p.id === S.st.me ? 'eu' : ''}" style="--i:${i}"><em>${i + 1}º</em>${jgBoneco(p.id, true)}<b>${jgNome(p.id)}${d.subiu.includes(p.id) ? '<small>melhorou!</small>' : ''}</b><span>${jgSeg(p.ms)}<small>${jgApelido(p.ms)}</small></span></li>`;
        // quem melhorou o próprio tempo aparece mesmo fora do pódio
        const resto = d.subiu.filter((id) => !d.top.some((p) => p.id === id));
        podio.innerHTML = (d.top.length ? d.top.map(linha).join('') : '<li><b>Ninguém acertou essa.</b></li>')
          + (resto.length ? `<li class="jg-subiu" style="--i:3">Melhorou o próprio tempo:${resto.slice(0, 6).map((id) => `${jgBoneco(id, true)}<b>${jgNome(id)}</b>`).join('')}</li>` : '');
      }
      melhor.textContent = d.recorde ? `${d.fase === 'fim' && d.bateu ? 'Recorde da sala! ' : 'Recorde da sala: '}${jgSeg(d.recorde)}` : 'Quem tem o dedo mais rápido da mesa?';
    };
    sinal.addEventListener('pointerdown', (ev) => {
      ev.preventDefault();
      if (!d || d.fase === 'fim' || !d.dentro || meu) return;
      // verde na mensagem mas ainda não na tela: é chute
      const ms = d.fase === 'ja' ? Math.round(verde ? ev.timeStamp - verde : 0) : null;
      if (!jgManda('dedo', ms === null ? { n: d.n, cedo: true } : { n: d.n, ms })) return;
      meu = ms >= 80 && ms <= 3000 ? ms : 'queimou';
      jgToque();
      mostra();
    });
    return (novo) => {
      const outra = novo.n !== d?.n, acendeu = novo.fase === 'ja' && (outra || d.fase !== 'ja');
      d = novo;
      if (outra) { meu = null; verde = 0; }
      meu = d.meu ?? meu;
      mostra();
      // o relógio começa no quadro em que o verde já está pintado
      if (acendeu) { verde = 0; requestAnimationFrame(() => requestAnimationFrame((t) => { verde = t; })); }
    };
  },
};

/* ---------- Pares da Mesa ---------- */
// dez desenhos do site (desenhos.js) que não se confundem, cada um com o fundo dele
const JG_PARES = [['capivara', '#c9efd6'], ['pizza_abacaxi', '#ff9dba'], ['aviao_papel', '#8fd0f0'], ['fantasma_cafe', '#45327a'], ['banana_fita', '#f3efe6'],
  ['dinossauro', '#ffe9ad'], ['ovnis', '#232a5c'], ['robo_triste', '#c7cdd6'], ['cachorro_oculos', '#ffc83d'], ['fogo_lixo', '#ffe0c2']];
const JG_VERSO = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4l4.7 10 11 1.3-8.1 7.5 2.2 10.9L20 28.2l-9.8 5.5 2.2-10.9-8.1-7.5 11-1.3z" fill="#ffc83d" stroke="#0c2e25" stroke-width="3" stroke-linejoin="round"/></svg>';

const jgPares = {
  nome: 'Pares da Mesa',
  como: 'Vire duas cartas iguais. Não tem vez: é quem achar.',
  arte: () => `<span class="jg-arte pares"><i>${JG_VERSO}</i><i style="background:${JG_PARES[0][1]}">${SLIDE_SVGS.capivara}</i></span>`,
  monta(palco) {
    palco.innerHTML = `<ol class="jg-placar"></ol><div class="jg-mesa">${Array.from({ length: 20 }, (_, i) => `<button type="button" class="jg-carta" data-i="${i}" aria-label="Carta ${i + 1}, fechada"><i class="jg-face">${JG_VERSO}</i><em></em></button>`).join('')}</div><div class="jg-fim" hidden></div>`;
    const cartas = [...palco.querySelectorAll('.jg-carta')], placar = $('.jg-placar', palco), fim = $('.jg-fim', palco);
    let jogo = 0;
    $('.jg-mesa', palco).addEventListener('pointerdown', (e) => {
      const el = e.target.closest('.jg-carta');
      if (!el) return;
      e.preventDefault();
      if (el.dataset.ve || !jgManda('pares', { n: jogo, i: Number(el.dataset.i) })) return;
      jgToque();
      jgAnima(el, [{ transform: 'none' }, { transform: 'translateY(-6px) scale(1.06)' }, { transform: 'none' }], 220); // qual desenho é, só o servidor sabe
    });
    return (d) => {
      const novo = d.n !== jogo;
      jogo = d.n;
      d.cartas.forEach((c, i) => {
        const el = cartas[i], face = $('.jg-face', el), quem = c ? c.dono ?? c.vez : '';
        const ve = c ? `${c.d} ${c.dono === undefined ? 'vez' : 'dono'} ${quem}` : '';
        if (!novo && (el.dataset.ve || '') === ve) return;
        const virou = !!el.dataset.ve !== !!c;
        el.dataset.ve = ve;
        el.className = `jg-carta${c ? c.dono === undefined ? ' aberta' : ' achada' : ''}${quem === S.st.me ? ' eu' : ''}`;
        el.setAttribute('aria-label', `Carta ${i + 1}, ${c ? JG_PARES[c.d][0].replaceAll('_', ' ') : 'fechada'}`);
        face.style.background = c ? JG_PARES[c.d][1] : '';
        face.innerHTML = c ? SLIDE_SVGS[JG_PARES[c.d][0]] : JG_VERSO;
        $('em', el).innerHTML = quem ? jgBoneco(quem, true) : '';
        if (virou && !novo) jgAnima(face, [{ transform: 'scaleX(.08)' }, { transform: 'none' }], 200);
      });
      const rank = [...d.placar].sort((a, b) => b.pares - a.pares), top = rank.slice(0, 6);
      const eu = rank.find((p) => p.id === S.st.me);
      if (eu && !top.includes(eu)) top[5] = eu;
      placar.innerHTML = top.map((p) => `<li class="${p.id === S.st.me ? 'eu' : ''}">${jgBoneco(p.id, true)}<b>${p.pares}</b></li>`).join('');
      if (d.fim && fim.hidden) {
        const melhores = rank.filter((p) => p.pares && p.pares === rank[0].pares), n = rank[0]?.pares;
        const texto = rank.length === 1 && n ? `<b>Você achou ${n === 10 ? 'os 10' : n} ${n === 1 ? 'par' : 'pares'}</b>`
          : `<b>${melhores.length ? melhores.map((p) => jgNome(p.id)).join(' e ') : 'Mesa limpa!'}</b>${melhores.length ? `achou mais: ${n} ${n === 1 ? 'par' : 'pares'}` : ''}<small>Já vem outra mesa…</small>`;
        fim.innerHTML = `<div>${melhores.slice(0, 3).map((p) => jgBoneco(p.id)).join('')}</div><p>${texto}</p>`;
        jgAnima(fim, [{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], 300);
      }
      fim.hidden = !d.fim;
    };
  },
};

/* ---------- Rabisco da Mesa ---------- */
// oito cores bem diferentes; o servidor diz quem usa qual, e acima de 8 a cor volta tracejada e depois pontilhada
const JG_TINTAS = ['#e5383b', '#2f8fd0', '#249a63', '#f29b00', '#8338ec', '#ff5fa2', '#0c2e25', '#8b5a2b'];
const jgTracejado = (c, w) => [[], [w / 40, w / 45], [0.1, w / 45]][Math.floor(c / 8)] || [];
const JG_LAPIS = '<svg viewBox="0 0 72 60" aria-hidden="true"><path d="M5 47c10-18 18 8 27-6s12-2 16-4" fill="none" stroke="#2f8fd0" stroke-width="5" stroke-linecap="round"/><g stroke="#0c2e25" stroke-width="3.5" stroke-linejoin="round"><path d="M46 36l-2 12 12-3 13-30-10-8z" fill="#ffc83d"/><path d="M59 7l10 8 2-5q0-4-4-6t-6 0z" fill="#ff9dba"/><path d="M44 48l4-1-3-3z" fill="#0c2e25"/></g></svg>';

const jgRabisco = {
  nome: 'Rabisco da Mesa',
  como: 'Desenhem juntos na mesma folha, cada um com a sua tinta.',
  arte: () => `<span class="jg-arte rabisco">${JG_LAPIS}</span>`,
  monta(palco) {
    palco.innerHTML = `<p class="jg-ideia" role="status"></p><div class="jg-mesona"><div class="jg-papel"><canvas aria-label="Folha de desenho"></canvas></div></div>
      <div class="jg-pe"><ul class="jg-tintas" aria-label="Quem está desenhando"></ul><button type="button" class="jg-nova">Folha nova</button></div>`;
    const papel = $('.jg-papel', palco), tela = $('canvas', palco), tinta = tela.getContext('2d'), nova = $('.jg-nova', palco), lista = $('.jg-tintas', palco);
    let tracos = [], folha = 0, fila = [], voando = [], agendado = 0, quadro = 0, dedo = null, traco = null, certeza = 0, armada = 0, cor = 0, serie = Date.now() % 1e9;
    const penas = new Map(); // o rosto que anda na ponta do traço de cada um
    const linha = (p, c, de = 0) => { // desenha o traço p a partir do número "de"
      const w = tela.width, h = tela.height, i0 = Math.max(0, de - 2);
      tinta.strokeStyle = tinta.fillStyle = JG_TINTAS[c % 8] || JG_TINTAS[6];
      tinta.lineWidth = w / 70; tinta.lineJoin = 'round';
      const falhas = jgTracejado(c, w);
      tinta.setLineDash(falhas); tinta.lineCap = c >= 8 && c < 16 ? 'butt' : 'round';
      let andado = 0; // o tracejado continua de onde o pedaço anterior parou
      if (falhas.length) for (let i = 2; i <= i0; i += 2) andado += Math.hypot((p[i] - p[i - 2]) * w, (p[i + 1] - p[i - 1]) * h);
      tinta.lineDashOffset = andado;
      if (p.length - i0 === 2) { tinta.beginPath(); tinta.arc(p[i0] * w, p[i0 + 1] * h, w / 140, 0, 7); tinta.fill(); return; }
      tinta.beginPath(); tinta.moveTo(p[i0] * w, p[i0 + 1] * h);
      for (let i = i0 + 2; i < p.length; i += 2) tinta.lineTo(p[i] * w, p[i + 1] * h);
      tinta.stroke();
    };
    const tudo = () => {
      tinta.clearRect(0, 0, tela.width, tela.height);
      for (const t of tracos) linha(t.p, t.c);
      // o meu que ainda não voltou do servidor: sem isto, ele some a cada redesenho
      voando = voando.filter((v) => performance.now() - v.t < 5000);
      for (const v of voando) linha(v.p, cor);
      for (const [, p] of fila) linha(p, cor);
      if (traco) linha(traco.p, cor);
    };
    const pede = () => { quadro ||= requestAnimationFrame(() => { quadro = 0; tudo(); }); }; // vários motivos, um redesenho só
    // a folha é sempre 3 por 4, para o desenho sair igual em todos os celulares
    const mede = () => {
      const w = Math.round(papel.clientWidth * (devicePixelRatio || 1)), h = Math.round(papel.clientHeight * (devicePixelRatio || 1));
      if (w && (w !== tela.width || h !== tela.height)) { tela.width = w; tela.height = h; tudo(); }
    };
    new ResizeObserver(mede).observe(papel);
    // traços vão em lotes, para caber no limite de mensagens
    const manda = () => {
      agendado = 0;
      let cabem = 240;
      const lote = [];
      while (fila.length && lote.length < 8 && cabem >= 2) {
        const [s, p] = fila[0], parte = p.splice(0, cabem);
        cabem -= parte.length;
        lote.push([s, parte]);
        if (!p.length) fila.shift();
      }
      if (lote.length && palco.isConnected && jgManda('rabisco', { f: folha, l: lote })) {
        for (const [s, p] of lote) voando.push({ s, p, t: performance.now() });
      }
      if (fila.length) agenda();
    };
    const agenda = () => { agendado ||= setTimeout(manda, 130); };
    const ponto = (e) => {
      const r = tela.getBoundingClientRect();
      return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height].map((v) => Math.round(Math.min(1, Math.max(0, v)) * 1000) / 1000);
    };
    const guarda = (xy) => {
      traco.p.push(...xy);
      linha(traco.p, cor, traco.p.length - 2);
      const ultimo = fila.at(-1);
      if (ultimo?.[0] === traco.s) ultimo[1].push(...xy); else fila.push([traco.s, [...xy]]);
      agenda();
    };
    tela.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (dedo !== null) return; // um dedo por vez
      dedo = e.pointerId; traco = { s: ++serie, p: [] };
      try { tela.setPointerCapture(dedo); } catch { /* o dedo já saiu */ }
      guarda(ponto(e));
      jgToque();
    });
    tela.addEventListener('pointermove', (e) => {
      if (e.pointerId !== dedo) return;
      const xy = ponto(e), p = traco.p;
      if (Math.hypot(xy[0] - p.at(-2), xy[1] - p.at(-1)) < 0.006) return;
      guarda(xy);
      if (p.length >= 1000) { traco = { s: ++serie, p: [] }; guarda(xy); } // traço sem fim vira dois
    });
    const solta = (e) => { if (e.pointerId === dedo) dedo = traco = null; };
    tela.addEventListener('pointerup', solta);
    tela.addEventListener('pointercancel', solta);
    nova.addEventListener('click', () => { // dois toques: apaga o desenho de todo mundo
      if (!certeza) {
        nova.textContent = 'Apagar de todos?'; nova.classList.add('certeza');
        armada = performance.now();
        certeza = setTimeout(volta, 3000);
      } else if (performance.now() - armada >= 400) { volta(); jgManda('rabisco', { f: folha, limpa: true }); } // toque duplo sem querer não apaga
    });
    function volta() { clearTimeout(certeza); certeza = 0; nova.textContent = 'Folha nova'; nova.classList.remove('certeza'); }
    const pena = (de, x, y) => {
      let p = penas.get(de);
      if (!p) {
        const el = document.createElement('span');
        el.className = 'jg-pena';
        el.innerHTML = jgBoneco(de, true);
        papel.append(el);
        penas.set(de, p = { el });
      }
      p.el.style.left = `${x * 100}%`; p.el.style.top = `${y * 100}%`;
      p.el.hidden = false;
      clearTimeout(p.some);
      p.some = setTimeout(() => { p.el.hidden = true; }, 900);
    };
    const quemDesenha = (tintas) => {
      cor = tintas[S.st.me] ?? cor;
      const ids = Object.keys(tintas).sort((a, b) => (b === S.st.me) - (a === S.st.me));
      lista.innerHTML = ids.map((id) => `<li class="${id === S.st.me ? 'eu' : ''}">${jgBoneco(id, true)}<span><i data-t="${Math.floor(tintas[id] / 8)}" style="--c:${JG_TINTAS[tintas[id] % 8]}"></i><b>${jgNome(id)}</b></span></li>`).join('');
    };
    return (d) => {
      if (d.tintas) quemDesenha(d.tintas);
      if (d.tracos) {
        if (d.f !== folha) {
          fila = []; voando = []; traco = dedo = null;
          volta(); // o "apagar de todos?" era da folha que já se foi
          jgAnima(papel, [{ transform: 'translateY(-14px) rotate(-3deg)', opacity: 0.3 }, { transform: 'none', opacity: 1 }], 260);
        }
        folha = d.f; tracos = d.tracos;
        $('.jg-ideia', palco).innerHTML = `Ideia: <b>${esc(d.ideia)}</b>`;
        mede(); pede();
        return;
      }
      if (!d.mais || d.f !== folha) return;
      for (const m of d.mais) {
        let t = tracos.findLast((o) => o.s === m.s && o.de === m.de);
        const antes = t?.p.length || 0;
        if (!t) tracos.push(t = { de: m.de, s: m.s, c: m.c, p: [] });
        t.p.push(...m.p);
        if (m.de === S.st.me) { // o meu já está na tela
          const i = voando.findIndex((v) => v.s === m.s);
          if (i >= 0) voando.splice(i, 1);
          continue;
        }
        linha(t.p, t.c, antes);
        pena(m.de, m.p.at(-2), m.p.at(-1));
      }
      if (d.sai) { tracos.splice(0, d.sai); pede(); }
    };
  },
};

const JG = { bola: jgBola, cara: jgCara, dedo: jgDedo, pares: jgPares, rabisco: jgRabisco };

/* ---------- a faixa ---------- */
function jgFaixa() {
  const cartao = ([k, j]) => {
    const l = (S.jgGente?.[k] || []).filter((i) => S.st.players.some((p) => p.id === i)), cabem = l.length > 5 ? 4 : 5;
    return `<li data-key="jg${k}"><button type="button" data-a="jgAbre" data-k="${k}">${j.arte()}<b>${j.nome}</b><small>${l.length ? `${l.slice(0, cabem).map((i) => jgBoneco(i, true)).join('')}${l.length > cabem ? `<em>+${l.length - cabem}</em>` : ''}` : 'Ninguém ainda'}</small></button></li>`;
  };
  const jogos = Object.entries(JG); // o número no título avisa que há mais cartões para o lado
  return `<section class="jg-faixa" data-key="jgfaixa"><h2>Enquanto espera <small>${jogos.length} jogos</small></h2><ul>${jogos.map(cartao).join('')}</ul></section>`;
}

/* ---------- a folha ---------- */
const jgFolha = document.createElement('div');
jgFolha.className = 'sheet jg'; jgFolha.inert = true;
jgFolha.innerHTML = '<button class="shade" data-a="jgFecha" aria-label="Fechar o joguinho"></button><section role="dialog" aria-label="Joguinho da espera"><div class="back"><button data-a="jgFecha">Voltar</button></div><h2></h2><p class="jg-como"></p><div class="jg-palco"></div></section>';
document.body.append(jgFolha);
let jgMontado = null, jgDentro = null, jgPinta = null; // o que está desenhado na folha e onde o servidor sabe que estou

// chamada a cada desenho da tela: qualquer caminho que feche o joguinho só precisa esvaziar S.jg
function jgSync() {
  if (!jgPode()) { S.jg = null; S.jgGente = {}; }
  const k = S.jg || null;
  if (!k) {
    if (jgMontado) { jgMontado = jgPinta = null; jgFolha.classList.remove('open'); jgFolha.inert = true; }
  } else if (jgMontado !== k) {
    jgMontado = k;
    $('h2', jgFolha).textContent = JG[k].nome;
    $('.jg-como', jgFolha).textContent = JG[k].como;
    const palco = $('.jg-palco', jgFolha);
    const novo = palco.cloneNode(false); // leva embora os ouvintes do jogo anterior
    novo.dataset.k = k;
    palco.replaceWith(novo);
    jgPinta = JG[k].monta(novo);
    jgFolha.classList.add('open'); jgFolha.inert = false;
    document.querySelectorAll('.splat, .nudge, .epop').forEach((x) => x.remove());
  }
  // com a tela apagada a pessoa sai do joguinho, para a bexiga não cair no bolso dela
  const quer = k && !document.hidden ? k : null;
  if (quer === jgDentro) return;
  if (jgDentro) tell({ t: 'esp', do: 'sai', k: jgDentro });
  jgDentro = quer && tell({ t: 'esp', do: 'entra', k: quer }) ? quer : null;
}
// conexão nova ou fim da sala: o servidor já não conta comigo em nenhum
function jgZera() { S.jg = jgDentro = null; S.jgGente = {}; jgSync(); }
function jgOuve(m) {
  if (m.gente) {
    S.jgGente = m.gente;
    if (!S.jg) render();
  } else if (m.k === jgDentro && m.k === jgMontado) jgPinta(m);
}

const JG_ACTS = {
  jgAbre(d) { S.jg = d.k; S.menu = false; },
  jgFecha() { S.jg = null; },
};
document.addEventListener('visibilitychange', () => { if (jgMontado) { if (!document.hidden) { jgMontado = null; } jgSync(); } });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && S.jg) { S.jg = null; render(); } });
