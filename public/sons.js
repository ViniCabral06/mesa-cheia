'use strict';
/* Os sons da mesa, todos feitos em código (nenhum arquivo de áudio), afinados em dó.
   De 'mesa': sai só do aparelho que é a caixa de som. De 'meu': toca no próprio celular. */

const { som, podeTocar, tiqueDe, SONS, mudo, saidaDoSom } = (() => {
  /* ---------- quem toca ---------- */
  // no Cidade Dorme é por exclusão: um barulho no meio da partida entrega o papel de quem o fez
  const CIDADE_SOA = ['lobby', 'tutorial', 'writing', 'ended', 'final'];
  function podeTocar(nome, { mudo, oculto, caixa, kind, phase } = {}) {
    if (!Object.hasOwn(SONS, nome) || mudo || oculto) return false;
    if (kind === 'cidade' && !CIDADE_SOA.includes(phase)) return false;
    return SONS[nome].de === 'meu' || !!caixa;
  }

  // a contagem cruzou 5, 4, 3, 2 ou 1 segundo
  const tiqueDe = (msAntes, msAgora) => [5000, 4000, 3000, 2000, 1000].some((n) => msAntes > n && msAgora <= n);

  /* ---------- instrumentos ---------- */
  const chiados = new WeakMap(); // um ruído branco por contexto, reaproveitado
  function chiado(ctx) {
    let b = chiados.get(ctx);
    if (!b) {
      b = ctx.createBuffer(1, Math.round(ctx.sampleRate * 2), ctx.sampleRate);
      const d = b.getChannelData(0);
      let s = 1; // sorteio com semente: o som sai igual toda vez
      for (let i = 0; i < d.length; i++) { s = (s * 16807) % 2147483647; d[i] = s / 1073741823.5 - 1; }
      chiados.set(ctx, b);
    }
    return b;
  }

  let forca = 1; // o ganho de mixagem do som que está sendo montado
  let agendadas = []; // as fontes dele, para quem precisar cortar

  // liga fonte -> (filtro) -> volume -> saída, com entrada e saída suaves; quando a fonte para, tudo se desliga
  function toca1(ctx, saida, fonte, { t, dur, vol, ataque = 0.004, filtro, pula = 0 }) {
    vol *= forca;
    const g = ctx.createGain(), cadeia = [fonte];
    if (filtro) {
      const f = ctx.createBiquadFilter();
      f.type = filtro.tipo;
      f.Q.value = filtro.q ?? 0.7;
      f.frequency.setValueAtTime(filtro.de, t);
      if (filtro.ate) f.frequency.exponentialRampToValueAtTime(filtro.ate, t + dur);
      cadeia.push(f);
    }
    cadeia.push(g);
    g.gain.value = 0;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + ataque);
    g.gain.exponentialRampToValueAtTime(vol * 0.001, t + dur);
    g.gain.linearRampToValueAtTime(0, t + dur + 0.008);
    cadeia.forEach((n, i) => n.connect(cadeia[i + 1] || saida));
    fonte.onended = () => { for (const n of cadeia) n.disconnect(); };
    agendadas.push(fonte);
    fonte.start(t, pula); // pula: começa de outro ponto do chiado, para duas camadas não saírem iguais
    fonte.stop(t + dur + 0.012);
  }

  // um tom; 'cai' faz a altura deslizar até outra frequência
  function tom(ctx, saida, { hz, cai, tipo = 'sine', ...o }) {
    const f = ctx.createOscillator();
    f.type = tipo;
    f.frequency.setValueAtTime(hz, o.t);
    if (cai) f.frequency.exponentialRampToValueAtTime(cai, o.t + o.dur);
    toca1(ctx, saida, f, o);
  }

  function ruido(ctx, saida, o) {
    const f = ctx.createBufferSource();
    f.buffer = chiado(ctx);
    toca1(ctx, saida, f, o);
  }

  // nota de marimba com um brilho de sininho: os harmônicos somem antes da fundamental
  function nota(ctx, saida, { t, hz, dur, vol }) {
    tom(ctx, saida, { t, hz, dur, vol });
    tom(ctx, saida, { t, hz: hz * 2, dur: dur * 0.6, vol: vol * 0.22 });
    tom(ctx, saida, { t, hz: hz * 3.99, dur: dur * 0.22, vol: vol * 0.1 });
  }

  // metal de banda: serra com o filtro fechando, dobrada uma oitava abaixo
  function metal(ctx, saida, { t, hz, dur, vol }) {
    const filtro = { tipo: 'lowpass', de: hz * 6, ate: hz * 2 };
    tom(ctx, saida, { t, hz, dur, vol, tipo: 'sawtooth', ataque: 0.02, filtro });
    tom(ctx, saida, { t, hz: hz * 1.004, dur, vol: vol * 0.6, tipo: 'sawtooth', ataque: 0.025, filtro });
    tom(ctx, saida, { t, hz: hz / 2, dur, vol: vol * 0.7, tipo: 'triangle', ataque: 0.02 });
  }

  // batida de bloco de madeira: a altura quase não desce, senão vira bolha
  function estalo(ctx, saida, { t, hz, vol }) {
    tom(ctx, saida, { t, hz, cai: hz * 0.97, dur: 0.035, vol: vol * 0.8, ataque: 0.001 });
    tom(ctx, saida, { t, hz: hz * 2.76, dur: 0.014, vol: vol * 0.45, ataque: 0.001 });
    ruido(ctx, saida, { t, dur: 0.016, vol: vol * 1.6, ataque: 0.001, filtro: { tipo: 'bandpass', de: hz * 2.2, q: 2 } });
  }

  const DO5 = 523.25, MI5 = 659.25, SOL5 = 783.99, DO6 = 1046.5, MI6 = 1318.51, SOL6 = 1567.98, DO7 = 2093;

  /* ---------- os sons ---------- */
  // ganho: acerta os volumes entre si, medidos já na saída (nenhum passa de -1 dBFS)
  const de = (quem, ganho, toca) => ({ de: quem, toca: (ctx, saida, dado) => { forca = ganho; toca(ctx, saida, ctx.currentTime + 0.01, dado); } });
  const SONS = {
    // dado: o mesmo padrão de vibração da roleta [toque, pausa, toque, pausa, …], em milissegundos
    giro: de('mesa', 1.6, (ctx, saida, t, dado = [10, 80, 10, 100, 10, 130, 10, 170]) => {
      for (let i = 0; i < dado.length; i += 2) {
        estalo(ctx, saida, { t, hz: i % 4 ? MI6 : SOL6, vol: 0.55 });
        t += (dado[i] + (dado[i + 1] || 0)) / 1000;
      }
    }),
    revela: de('mesa', 1.15, (ctx, saida, t) => {
      nota(ctx, saida, { t, hz: SOL5, dur: 0.22, vol: 0.5 });
      nota(ctx, saida, { t: t + 0.11, hz: DO6, dur: 0.55, vol: 0.6 });
    }),
    suspense: de('mesa', 3.3, (ctx, saida, t) => {
      for (let i = 0; i < 26; i++) { // rufar que cresce, com uma mão um pouco mais forte que a outra
        const q = t + i * 0.044, forca = (0.16 + 0.84 * (i / 25) ** 2) * (i % 2 ? 0.8 : 1);
        ruido(ctx, saida, { t: q, dur: 0.07, vol: 0.62 * forca, filtro: { tipo: 'bandpass', de: 1900, q: 0.8 } });
        tom(ctx, saida, { t: q, hz: 196, cai: 165, dur: 0.06, vol: 0.3 * forca });
      }
    }),
    podio: de('mesa', 2, (ctx, saida, t) => {
      metal(ctx, saida, { t, hz: DO5, dur: 0.17, vol: 0.2 });
      metal(ctx, saida, { t: t + 0.17, hz: MI5, dur: 0.17, vol: 0.2 });
      metal(ctx, saida, { t: t + 0.34, hz: SOL5, dur: 0.2, vol: 0.2 });
      metal(ctx, saida, { t: t + 0.56, hz: DO6, dur: 0.95, vol: 0.22 });
      nota(ctx, saida, { t: t + 0.56, hz: MI6, dur: 0.8, vol: 0.13 });
    }),
    tempo: de('mesa', 4.2, (ctx, saida, t) => {
      estalo(ctx, saida, { t, hz: DO6, vol: 0.85 });
    }),
    estouro: de('mesa', 2.1, (ctx, saida, t) => {
      // o estalo inicial, o sopro largo que escurece, o ronco por baixo e as ondas que voltam, sem ritmo de tambor
      ruido(ctx, saida, { t, dur: 0.09, vol: 0.8, ataque: 0.001, filtro: { tipo: 'lowpass', de: 8000, ate: 1500 } });
      ruido(ctx, saida, { t, dur: 1.9, vol: 0.9, ataque: 0.006, pula: 0.05, filtro: { tipo: 'lowpass', de: 2600, ate: 90 } });
      ruido(ctx, saida, { t, dur: 1.8, vol: 1.1, ataque: 0.02, pula: 0.11, filtro: { tipo: 'lowpass', de: 200, ate: 55 } });
      tom(ctx, saida, { t, hz: 75, cai: 26, dur: 1.1, vol: 0.3, ataque: 0.008 }); // o grave que desce
      [[0.09, 0.55], [0.16, 0.3], [0.27, 0.45], [0.36, 0.22], [0.52, 0.34], [0.69, 0.2], [0.83, 0.12]].forEach(([q, vol], i) =>
        ruido(ctx, saida, { t: t + q, dur: 0.2, vol, ataque: 0.008, pula: 0.2 + i * 0.13, filtro: { tipo: 'lowpass', de: 2600 - i * 300, ate: 150 } }));
      [[0.13, 0.7], [0.3, 0.55], [0.55, 0.4], [0.8, 0.22]].forEach(([q, vol], i) =>
        ruido(ctx, saida, { t: t + q, dur: 0.45, vol, ataque: 0.05, pula: 0.2 + i * 0.23, filtro: { tipo: 'lowpass', de: 1400 - i * 250, ate: 90 } }));
    }),
    duvido: de('mesa', 3.5, (ctx, saida, t) => {
      // a mão (estalo de ruído), o tampo (dois modos curtos, fora da série) e o peso embaixo
      ruido(ctx, saida, { t, dur: 0.05, vol: 1, ataque: 0.001, filtro: { tipo: 'bandpass', de: 1100, q: 0.6 } });
      tom(ctx, saida, { t, hz: 233, cai: 220, dur: 0.16, vol: 0.55, ataque: 0.002 });
      tom(ctx, saida, { t, hz: 587, cai: 560, dur: 0.08, vol: 0.4, ataque: 0.002 });
      tom(ctx, saida, { t, hz: 120, cai: 70, dur: 0.22, vol: 0.45 });
      ruido(ctx, saida, { t: t + 0.018, dur: 0.09, vol: 0.3, filtro: { tipo: 'lowpass', de: 2400, ate: 500 } });
    }),
    bloqueio: de('mesa', 2.5, (ctx, saida, t) => {
      // parciais fora da série harmônica: é o que soa como metal
      [[1, 0.45, 0.45], [2.76, 0.3, 0.32], [5.4, 0.18, 0.2], [8.93, 0.08, 0.1]].forEach(([x, vol, dur]) => tom(ctx, saida, { t, hz: DO5 * x, dur, vol, ataque: 0.002 }));
      ruido(ctx, saida, { t, dur: 0.035, vol: 0.45, ataque: 0.001, filtro: { tipo: 'highpass', de: 2500 } });
    }),
    tiro: de('mesa', 2.8, (ctx, saida, t) => {
      // estalo seco e forte, soco grave curtíssimo, as paredes e a sala devolvendo abafado
      ruido(ctx, saida, { t, dur: 0.022, vol: 2, ataque: 0.0005, filtro: { tipo: 'highpass', de: 900 } });
      ruido(ctx, saida, { t, dur: 0.18, vol: 1.1, ataque: 0.001, pula: 0.07, filtro: { tipo: 'lowpass', de: 6500, ate: 700 } });
      tom(ctx, saida, { t, hz: 150, cai: 42, dur: 0.14, vol: 0.5, ataque: 0.001 });
      [[0.043, 0.2, 2600], [0.079, 0.14, 1700], [0.127, 0.09, 1200]].forEach(([q, vol, de], i) =>
        ruido(ctx, saida, { t: t + q, dur: 0.05, vol, ataque: 0.001, pula: 0.3 + i * 0.2, filtro: { tipo: 'lowpass', de } }));
      ruido(ctx, saida, { t: t + 0.03, dur: 1.4, vol: 0.45, ataque: 0.03, pula: 0.4, filtro: { tipo: 'lowpass', de: 1500, ate: 220 } });
    }),
    moeda: de('mesa', 2.1, (ctx, saida, t) => {
      // três batidinhas tortas: chiado passando por ressonâncias fora da série (metal), com um fio de tom
      [[0, 1, 0.3], [0.055, 1.19, 0.22], [0.115, 0.92, 0.34]].forEach(([atraso, x, vol], i) => {
        const q = t + atraso;
        [[4200, 0.06, 1, 8], [6800, 0.05, 1, 8], [9500, 0.04, 1, 6], [2500, 0.03, 0.6, 6]].forEach(([hz, dur, parte, fino], k) =>
          ruido(ctx, saida, { t: q, dur: dur * (i === 2 ? 1.3 : 0.6), vol: vol * parte * 6, ataque: 0.0005, pula: i * 0.21 + k * 0.13, filtro: { tipo: 'bandpass', de: hz * x, q: fino } }));
        [[3350, 0.1], [5620, 0.07], [8900, 0.05]].forEach(([hz, dur]) => tom(ctx, saida, { t: q, hz: hz * x, dur: dur * (i === 2 ? 1.4 : 0.6), vol: vol * 0.12, ataque: 0.0005 }));
      });
    }),
    vez: de('meu', 1.25, (ctx, saida, t) => {
      nota(ctx, saida, { t, hz: MI5, dur: 0.3, vol: 0.55 });
      nota(ctx, saida, { t: t + 0.16, hz: SOL5, dur: 0.5, vol: 0.55 });
    }),
    pancada: de('meu', 3.3, (ctx, saida, t) => {
      tom(ctx, saida, { t, hz: 520, cai: 110, dur: 0.17, vol: 0.85 });
      tom(ctx, saida, { t: t + 0.015, hz: 1040, cai: 260, dur: 0.07, vol: 0.2 });
      ruido(ctx, saida, { t, dur: 0.11, vol: 0.45, filtro: { tipo: 'lowpass', de: 1400, ate: 350 } });
    }),
  };

  /* ---------- o motor ---------- */
  // volume geral e um compressor que segura os picos; devolve onde os sons se ligam
  function saidaDoSom(ctx) {
    const volume = ctx.createGain(), limite = ctx.createDynamicsCompressor();
    volume.gain.value = 0.35;
    limite.threshold.value = -10;
    limite.knee.value = 8;
    limite.ratio.value = 8;
    limite.attack.value = 0.003;
    limite.release.value = 0.2;
    volume.connect(limite).connect(ctx.destination);
    return volume;
  }

  let ctx = null, saida = null;
  // o navegador só libera o áudio num toque, e o iPhone o para de novo ao trocar de aplicativo
  function acorda() {
    try {
      if (!ctx) {
        const Contexto = globalThis.AudioContext || globalThis.webkitAudioContext;
        if (!Contexto) return;
        ctx = new Contexto();
        saida = saidaDoSom(ctx);
      }
      if (ctx.state !== 'running') ctx.resume()?.catch(() => {});
    } catch { /* sem som */ }
  }
  // no dedo, o navegador só conta como toque quando ele sai da tela: pointerdown sozinho não basta
  if (typeof document !== 'undefined') for (const tipo of ['pointerdown', 'pointerup', 'touchend', 'keydown']) addEventListener(tipo, acorda, { capture: true, passive: true });

  // a TV não tem botão de som: o "Sons" desligado de quem jogou neste navegador não pode calar a mesa
  const mudo = () => { if (typeof S !== 'undefined' && S.st?.cfg?.silencio) return true; if (typeof EH_TV !== 'undefined' && EH_TV) return false; try { return !!store.get('semSom'); } catch { return false; } };

  const tocou = {}; // quando cada som saiu pela última vez, no relógio do áudio

  function som(nome, dado) {
    try {
      // parado não agenda nada: os sons se acumulariam e sairiam todos de uma vez depois
      if (ctx?.state !== 'running') return;
      const st = typeof S === 'undefined' ? null : S.st;
      if (!podeTocar(nome, { mudo: mudo(), oculto: document.hidden, caixa: st?.caixa, kind: st?.kind, phase: st?.phase })) return;
      if (ctx.currentTime - (tocou[nome] ?? -1) < 0.08) return; // dez pancadas juntas viram uma, em vez de estourar
      tocou[nome] = ctx.currentTime;
      const fontes = agendadas = [];
      SONS[nome].toca(ctx, saida, dado);
      return () => { for (const f of fontes) try { f.stop(); } catch { /* já parou */ } };
    } catch { /* som nunca pode travar a tela */ }
  }

  /* ---------- o relógio acabando ---------- */
  let antes = null, batido = 0; // o segundo que já bateu: um estado novo do servidor não o repete
  function relogio() {
    try {
      const st = typeof S === 'undefined' ? null : S.st;
      // o pavio é segredo, mesmo que um dia mande ms; na prova, na queda e no efeito o Golpe não conta tempo
      const parado = !st || !Number.isFinite(st.ms) || st.phase === 'pavio' || (st.kind === 'golpe' && ['prova', 'queda', 'efeito'].includes(st.et)) || st.rew || S.show || document.hidden;
      if (parado) { antes = null; return; }
      const agora = restaMs(), seg = Math.ceil(agora / 1000);
      if (seg > batido + 1) batido = 0; // relógio novo
      if (antes !== null && seg !== batido && tiqueDe(antes, agora)) { batido = seg; som('tempo'); }
      antes = agora;
    } catch { /* som nunca pode travar a tela */ }
  }
  if (typeof document !== 'undefined') setInterval(relogio, 200);

  return { som, podeTocar, tiqueDe, SONS, mudo, saidaDoSom };
})();

if (typeof module !== 'undefined') module.exports = { som, podeTocar, tiqueDe, SONS, mudo, saidaDoSom };
