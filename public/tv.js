'use strict';
/* Modo TV (/tv): a tela que a mesa toda vê. Não é um jogador: só olha. Nada daqui grava ou apaga o que o
   celular guarda, para abrir a TV no mesmo navegador em que alguém joga não derrubar a sessão dessa pessoa.
   Tudo é desenhado num palco de 1920 x 1080, que o navegador estica ou encolhe até caber (visual em tv.css). */

const EH_TV = location.pathname === '/tv';
let tvRetry, tvFitT;

/* ---------- o que chega do servidor ---------- */
function tvLiga() {
  clearTimeout(tvRetry);
  if (S.tv && !tell({ t: 'tv', code: S.tv }) && (!sock || sock.readyState > 1)) connect();
}
function tvZera() {
  clearTimeout(tvRetry); stopRoll(); clearPops();
  S.st = null; S.suspense = false; S.tvViu = false;
}
// devolve true sempre: na TV, nenhuma mensagem segue para o código do celular
function tvOuve(m) {
  if (m.t === 'tv') {
    if (S.ver && m.ver && S.ver !== m.ver) return location.reload(), true;
    clearTimeout(tvRetry);
    S.ver = m.ver; S.tv = m.code; S.tvErro = S.tvAviso = null;
    history.replaceState(null, '', '/tv?s=' + m.code);
  } else if (m.t === 'state') {
    const prev = S.st;
    S.st = m; S.tvViu = true;
    awake();
    tvMudou(prev, m);
    rewound(prev, m);
    render();
  } else if (m.t === 'gone') {
    tvZera();
    S.tv = ''; S.tvErro = null; S.tvAviso = 'A sala foi encerrada.';
    history.replaceState(null, '', '/tv');
    render();
  } else if (m.t === 'error') { // sala errada, cheia de TVs ou ainda não voltou depois de o servidor reiniciar
    stopRoll();
    S.st = null; S.tvErro = m.text;
    clearTimeout(tvRetry); tvRetry = setTimeout(tvLiga, 5000);
    render();
  } else if (m.t === 'toss') tossed(m);
  else if (m.t === 'emote') emoted(m);
  else if (m.t === 'pics') { Object.assign(PICS, m.pics); render(); }
  return true;
}

// só o que a TV pode saber faz efeito: sem vibração, sem avisos pessoais e sem cenas que precisam de um "eu"
function tvMudou(prev, m) {
  const key = (x) => `${x.game}:${x.phase}:${x.round}:${x.notice?.id || ''}`;
  if (S.show && prev && m.kind !== prev.kind) stopRoll();
  if (prev?.phase === 'lobby' && m.phase === 'lobby' && m.sorteio && m.sorteio.id !== prev.sorteio?.id && m.sorteio.kind === m.kind) sorteado(prev, m);
  if (prev && key(prev) === key(m)) return;
  clearPops(); S.suspense = false; stopRoll();
  if (!prev) return;
  const plano = tvPlano(prev, m);
  if (virou(prev, m) && m.phase === 'final') som('podio');
  if (virou(prev, m) && m.phase === 'bum') som('estouro');
  if (calm.matches) { if (plano || (virou(prev, m) && comSuspense(m.phase))) som('revela'); return; }
  if (startShow(prev, m, plano)) return;
  revelar(prev, m);
  if (m.phase === 'final') setTimeout(() => confetti(220), 900);
}
// a roleta da TV: só com o que ela recebe. null (e não undefined) para o startShow não calcular a do celular
function tvPlano(prev, m) {
  if (['talk', 'play'].includes(m.phase)) {
    if (!m.vezDe || m.passando || !['reveal', 'tutorial', 'writing', 'lobby'].includes(prev.phase)) return null;
    const ids = m.players.filter((p) => p.playing).map((p) => p.id);
    return { kind: 'wheel', ids, id: m.vezDe, ask: 'Quem começa?', end: m.players.find((p) => p.id === m.vezDe)?.name, sub: 'começa a rodada' };
  }
  if (m.phase !== 'reveal' && !m.resultado) return null;
  try { return plan(prev, m) || null; } catch { return null; }
}

/* ---------- peças ---------- */
const tvNome = () => GAMES[S.st.kind]?.name || 'Jogo novo';
const tvArte = () => GAMES[S.st.kind]?.art || '';
const tvEndereco = () => invite().replace(/^https?:\/\//, '').replace(/\/?\?s=.*$/, '');
const tvQr = (px) => `<img src="/qr.svg?u=${encodeURIComponent(invite())}" width="${px}" height="${px}" alt="Código QR para entrar na sala">`;
// a tela inteira: o fundo colorido preenche o que sobrar, o palco fica no meio
const tvMain = (tone, key, palco, cls = '', ceuDeFesta = false) => `<main class="s tvs ${cls}" data-tone="${ceuDeFesta && FESTA ? tomFesta(tone) : tone}" data-key="${key}">${ceuDeFesta ? CEU : ''}<div class="palco" data-key="palco">${palco}</div></main>`;
function tvTopo() {
  const s = S.st;
  const rodada = s.kind === 'cidade' || !s.round || s.rounds < 2 || s.phase === 'final' ? '' : `Rodada ${Math.min(s.round, s.rounds)} de ${s.rounds}`;
  return `<header class="tvtopo" data-key="topo">${tvArte()}<h2>${tvNome()}</h2><p>${rodada}</p><div class="tvcanto">${tvQr(124)}<span>Entrar<b>${s.code}</b></span></div></header>`;
}
// os bonecos de sempre; data-a="toss" é onde os arremessos caem
const tvBoneco = (p, cls = '', attrs = '') => `<li class="${cls} ${p.on ? '' : 'off'}" data-key="b${p.id}" data-a="toss" data-id="${p.id}" ${attrs}><i>${orn(p)}</i><span>${esc(p.name)}</span></li>`;
const tvRelogio = () => S.st.ms === undefined ? '' : `<div class="tvrel" data-key="rel" role="timer"><b data-tvt>${tvTempo()}</b></div>`;
function tvTempo() {
  const s = Math.ceil(restaMs() / 1000);
  return s < 60 ? String(s) : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
setInterval(() => {
  if (!EH_TV || !S.st || S.st.ms === undefined || document.hidden) return;
  const el = document.querySelector('main:not(.bye) [data-tvt]');
  if (!el) return;
  el.textContent = tvTempo();
  el.parentNode.classList.toggle('fim', restaMs() < 10000);
}, 200);

/* ---------- sem sala: o código ---------- */
function tvEntrada() {
  if (S.tv && S.tvViu) { // já estava ligada: a sala some enquanto o servidor reinicia e volta com o primeiro celular
    return tvMain('green', 'tvespera', `<div class="tvprocura"><div class="tvgiro">${orn({ g: 'f', av: 4 })}${orn({ g: 'm', av: 13 })}${orn({ g: 'f', av: 26 })}</div><h1>Procurando a sala <b>${S.tv}</b></h1><p>${esc(S.tvErro || 'Reconectando…')}</p><p>Assim que um celular da mesa abrir o jogo, a TV volta sozinha.</p><button class="btn" data-a="tvTroca">Trocar de sala</button></div>`);
  }
  const aviso = S.tvErro ? `${S.tvErro} Tentando de novo a cada 5 segundos.` : S.tvAviso || (S.tv ? 'Procurando…' : '');
  return tvMain('red', 'tvcodigo', `<div class="tvcodigo">
    <h1 class="big">Mesa Cheia</h1><p class="tvsub">Digite as 4 letras da sala</p>
    <form data-f="tvcode" data-key="f"><input id="tvcode" name="tvsala" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD" value="${esc(S.tv)}" aria-label="Código da sala" autofocus><button class="btn">Ligar a TV</button></form>
    <p class="tvaviso" data-key="av" role="status">${esc(aviso)}</p>
    <div class="tvgiro" aria-hidden="true">${CAST.map((q) => orn(q)).join('')}</div>
    <p class="tvpe">O código aparece no celular de quem criou a sala. <a href="/">Usar como celular</a></p></div>`, '', true);
}

/* ---------- sala ---------- */
function tvLobby() {
  const s = S.st, l = s.players, n = l.length, on = l.filter((p) => p.on).length;
  const min = minDe(s.kind), chefe = l.find((p) => p.id === s.host);
  const tam = n <= 6 ? 170 : n <= 10 ? 140 : n <= 14 ? 118 : 100;
  const lugar = (p, k) => { const a = ((90 + (k * 360) / n) * Math.PI) / 180; return `style="left:${(50 + 43 * Math.cos(a)).toFixed(2)}%;top:${(50 + 40 * Math.sin(a)).toFixed(2)}%"`; };
  return tvMain('pink', `tvlobby${s.game}`, `<div class="tvconvite" data-key="conv">
      <div class="tvqr">${tvQr(440)}</div>
      <h1 class="code" aria-label="Sala ${s.code}">${[...s.code].map((c, i) => `<span style="--i:${i}">${c}</span>`).join('')}</h1>
      <p>Aponte a câmera ou abra<b>${esc(tvEndereco())}</b></p></div>
    <div class="tvmesa ${n > 14 ? 'cheia' : ''}" data-key="mesa" style="--tam:${tam}px"><div class="tvmadeira"></div>
      <div class="tvjogo" data-key="j${s.kind}">${tvArte()}<h2>${tvNome()}</h2><p>${on < min ? wait(min - on, 'Falta 1 pessoa', 'Faltam # pessoas') : chefe ? `${esc(chefe.name)} começa quando quiser` : 'Tudo pronto'}</p></div>
      <ul>${l.map((p, k) => tvBoneco(p, '', lugar(p, k))).join('')}</ul></div>`, 'tvlobby', true);
}

/* ---------- roleta e sorteio ---------- */
function tvShow() {
  const p = S.show, text = p.done ? p.end : p.ask;
  return tvMain(p.kind === 'wheel' ? 'sky' : 'pink', 'tv' + p.key, `<div class="tvshow ${p.done ? 'done' : ''}" data-key="sh">
    <div class="tvroda ${p.kind}" data-key="roda">${RAYS}${p.kind === 'wheel' ? wheelArt(p) : reelArt(p)}</div>
    <div class="tvfala" data-key="fala"><h1 class="big ${p.done ? 'pop' : ''}" data-key="${p.done ? 'e' : 'a'}" style="font-size:${fit(text, 760, 130)}px">${esc(text)}</h1>
    ${p.kind === 'wheel' ? `<div class="won" data-key="${p.done ? 'w1' : 'w0'}">${p.done ? orn(P(p.id)) : ''}</div>` : ''}
    <p data-key="${p.done ? 's1' : 's0'}">${p.done ? esc(p.sub || '') : ''}</p></div></div>`);
}

/* ---------- jogando: o que a mesa pode ver antes do resultado ---------- */
const TV_DICA = { // [título, explicação] por fase; fase que não está aqui pede para olhar o celular
  writing: ['Hora de escrever', 'Cada um escreve no seu celular, sem mostrar para ninguém'],
  reveal: ['Vejam o seu papel', 'No celular, sem deixar o vizinho espiar'],
  vote: ['Hora de votar', 'Voto secreto, no celular'],
  likely: ['Quem é mais provável?', 'Votem no celular'],
  choose: ['Escolham no celular', 'Sem entregar a resposta'],
  rate: ['Qual é a nota?', 'Cravem no celular'],
  more: ['Mais uma volta?', 'A mesa decide no celular'],
  night: ['A cidade dorme', 'Cada um faz a sua jogada em silêncio'],
  day: ['A cidade acordou', 'Conversem: quem está mentindo?'],
  trial: ['Quem vai para o julgamento?', 'Votem no celular'],
  defense: ['A defesa', 'Hora de se explicar'],
  judge: ['Culpado ou inocente?', 'Julguem no celular'],
  draw: ['Desenhando', 'Caprichem no celular'],
  phrase: ['Inventem uma cena', 'Cada um escreve a sua'],
  tell: ['O que é esse desenho?', 'Escrevam no celular'],
  verdict: ['Saiu o veredito', 'Confiram no celular'],
  shot: ['Esperem um pouco', 'Ainda falta uma jogada'],
  dica: ['Vem aí uma dica', 'Os chefes estão pensando'],
  aponta: ['Procurem os agentes', 'O time da vez aponta no celular'],
  vai: ['Preparem-se', 'Quem vai explicar pega o celular'],
  fala: ['Valendo!', 'Adivinhem em voz alta'],
  acende: ['Quem vai acender?', 'A bomba começa no celular'],
  pavio: ['A bomba está correndo', 'Falem alto e passem a vez'],
  lance: ['Façam seus lances', 'Um de cada vez, no celular'],
  palco: ['Hora de provar', 'Quem prometeu que cumpra, em voz alta'],
  acusa: ['A acusação', 'Ouçam quem está falando'],
  promotor: ['A acusação', 'Ouçam quem está falando'],
  advogado: ['A defesa', 'Ouçam quem está falando'],
  juri: ['Qual é o veredito?', 'O júri vota no celular'],
  conversa: ['Quem está sabotando?', 'Conversem em voz alta'],
  missao: ['Missão em andamento', 'Joguem no celular, em segredo'],
  combina: ['Combinem em segredo', 'Cada equipe no seu canto'],
  pal_show: ['Olhos em quem apresenta', 'A plateia só escuta'],
  pal_vota: ['Quantas estrelas?', 'Votem no celular'],
  esp_live: ['Ouçam o especialista', 'E atrapalhem à vontade'],
  mim_atua: ['Olhos em quem imita', 'Quem está fora da vez não espia'],
  mim_passa: ['Olhos em quem imita', 'Quem está fora da vez não espia'],
  mim_chute: ['Qual era a cena?', 'Chutem no celular'],
  quei_chute: ['Silêncio!', 'Alguém está adivinhando'],
  tra_vez: ['Um traço de cada vez', 'Desenhem no celular'],
  tra_voto: ['Quem é o falso?', 'Votem no celular'],
  sur_conversa: ['Conversem', 'Cuidado com o que contam'],
  sur_troca: ['Troca de cômodo!', 'Vejam no celular quem vai'],
  duelo: ['Qual passa?', 'Votem no celular'],
  desempate: ['Deu empate', 'Votem de novo no celular'],
  aposta: ['Façam suas apostas', 'No celular'],
  prefere: ['Qual ficou melhor?', 'Votem no celular'],
  sto_escolhe: ['Escolham as categorias', 'Cada um marca as suas no celular'],
  sto_lista: ['Saiu a lista', 'Confiram as categorias no celular'],
  sto_letra: ['Qual vai ser a letra?', 'Dedos prontos no celular'],
  sto_escreve: ['Valendo!', 'Quem preencher tudo grita Stop'],
  sto_confere: ['Vale ou não vale?', 'Confiram as respostas no celular'],
  lin_poe: ['Antes ou depois?', 'Ponham a carta na sua linha'],
  lin_vira: ['Virou o ano!', 'Vejam no celular quem acertou'],
  pre_papel: ['Vejam o seu papel', 'No celular, sem deixar o vizinho espiar'],
  pre_pergunta: ['Perguntem ao prefeito', 'Em voz alta: só vale sim ou não'],
  pre_voto: ['Hora de votar', 'Voto secreto, no celular'],
  cor_aposta: ['Façam suas jogadas', 'Aposta, casca ou turbo, em segredo'],
  cor_corre: ['Correndo!', 'Torçam em voz alta'],
  cor_paga: ['Fim da volta', 'Vejam no celular quem acertou'],
  cen_pronto: ['Conheçam o seu painel', 'A cozinha já vai abrir'],
  cen_joga: ['Gritem as ordens!', 'O botão pode estar com qualquer um'],
  boi_escolhe: ['Escolham uma carta', 'Em segredo, no celular'],
  boi_mesa: ['Abre a porteira!', 'As cartas entram uma a uma'],
  ver_escreve: ['Duas verdades e uma mentira', 'Escrevam no celular'],
  ver_vota: ['Qual é a mentira?', 'Votem no celular'],
  ver_revela: ['Era mentira!', 'Agora conta a história'],
  lat_vira: ['Olho nos símbolos', 'Igualou, grite primeiro'],
  lat_duelo: ['Duelo!', 'Quem falou primeiro? Votem no celular'],
  qui_pergunta: ['Hora da pergunta', 'Respondam no celular'],
  qui_certa: ['Saiu a resposta', 'Confiram no celular'],
  qui_prova: ['Hora da prova', 'Quem errou joga, o resto torce'],
  qui_prova_fim: ['Quem escapou?', 'Confiram no celular'],
  qui_largada: ['A porta abriu!', 'Preparem-se para correr'],
  qui_corredor: ['Corram!', 'Marquem o que faz parte do tema'],
  qui_corre: ['Correndo para a porta', 'Vejam no celular quem andou'],
  cod_pista: ['As pistas vêm aí', 'Um de cada time está escrevendo'],
  cod_chute: ['Qual é o código?', 'Cada time chuta no celular'],
  cod_vira: ['Os códigos abriram', 'Confiram no celular'],
  fio_ve: ['Mostrem um fio', 'Cada um escolhe o seu no celular'],
  fio_vez: ['Qual fio cortar?', 'Pensem juntos, sem contar os seus'],
  fio_corta: ['Cortou!', 'Vejam no celular o que saiu'],
  dub_grava: ['Gravando!', 'Cada um faz os seus sons no celular'],
  dub_passa: ['Silêncio na sala!', 'A cena passa nos celulares'],
  dub_vota: ['Qual foi a melhor?', 'Votem no celular'],
};
const TV_VEZ = { talk: 'fala uma palavra', ask: 'faz a pergunta', play: 'pergunta agora' };
const TV_TONS = ['sky', 'yellow', 'green', 'red'];
const tvTom = (s) => s.kind === 'cidade' || s.phase === 'night' ? 'night' : TV_TONS[[...s.kind].reduce((a, c) => a + c.charCodeAt(0), 0) % TV_TONS.length];
const TV_LUA = '<svg class="tvlua" viewBox="0 0 100 100" aria-hidden="true"><path d="M62 8a44 44 0 1 0 30 62A36 36 0 0 1 62 8z" fill="#ffc83d" stroke="#0c2e25" stroke-width="4" stroke-linejoin="round"/><path d="M84 18l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#fff"/></svg>';
function tvMeio() {
  const s = S.st;
  if (s.phase === 'tutorial' && GAMES[s.kind]?.how) return `<div class="tvcomo" data-key="como"><h1>Como se joga</h1><ol>${GAMES[s.kind].how.slice(0, 5).map((t, i) => `<li style="--i:${i}">${t}</li>`).join('')}</ol></div>`;
  const p = s.vezDe && s.players.find((q) => q.id === s.vezDe);
  if (p) return `<div class="tvvez" data-key="vez${p.id}">${RAYS}<div class="tvcara">${orn(p)}</div><div><small>Vez de</small><h1 style="font-size:${fit(p.name, 760, 180)}px">${esc(p.name)}</h1><p>${s.passando ? 'está com o celular' : TV_VEZ[s.phase] || ''}</p></div></div>`;
  const [t, sub] = TV_DICA[s.phase] || ['Olhem para o celular', 'Cada um joga no seu'];
  return `<div class="tvaguarde" data-key="ag${s.phase}">${s.phase === 'night' ? TV_LUA : ''}<h1 style="font-size:${fit(t, 1500, 150)}px">${t}</h1><p>${sub}</p></div>`;
}
function tvFila() {
  const l = S.st.players, n = l.length, feitos = l.filter((p) => p.playing && p.done).length;
  return `<div class="tvrodape" data-key="rod"><p data-key="cont">${feitos ? `${feitos} de ${l.filter((p) => p.playing).length} prontos` : ''}</p><ul class="tvfila ${n > 10 ? 'duas' : ''}" style="--col:${n > 10 ? Math.ceil(n / 2) : n}">${l.map((p) => tvBoneco(p, `${p.done ? 'feito' : ''} ${p.playing ? '' : 'fora'} ${p.id === S.st.vezDe ? 'davez' : ''}`)).join('')}</ul></div>`;
}
function tvEsperaJogo() {
  const s = S.st;
  return tvMain(tvTom(s), `tvj${s.game}.${s.kind}.${s.phase}.${s.round}`, `${tvTopo()}<div class="tvmeio ${s.ms === undefined ? '' : 'comrel'}" data-key="meio">${tvMeio()}${tvRelogio()}</div>${tvFila()}`, 'tvjogando');
}

// o arquivo do jogo ainda não chegou (public/telas.js insiste até ele vir)
const tvAbrindo = () => tvMain('sky', `tvabre${S.st.kind}`, `<div class="tvprocura" role="status"><div class="tvabre">${tvArte()}</div><h1>Abrindo ${tvNome().replace(/([^?!])$/, '$1…')}</h1><p data-key="av">${telaAviso(S.st.kind)}</p></div>`);

/* ---------- Golpe ao vivo ---------- */
function tvGolpe() {
  const s = S.st, mostraT = !['prova', 'queda', 'efeito'].includes(s.et) && s.tempo;
  gdNovos(); // os lances viram animação e som também aqui
  const pr = mostraT ? (restaMs() / (s.tempo * 1000)).toFixed(3) : 0;
  return tvMain('golpe', `tvgd${s.game}.${s.round}.${s.notice?.id || ''}`, `${tvTopo()}<div class="tvgd gd" data-key="gd"><div class="gd-pavio ${mostraT ? '' : 'some'} ${restaMs() < 8000 ? 'fim' : ''}" data-key="pavio"><i style="transform:scaleX(${pr})"></i><u style="left:${(pr * 100).toFixed(1)}%"></u></div>${s.order.length > 9 ? gdSala().replace('class="gd-sala ', 'class="gd-sala lotada ') : gdSala()}<div class="tvbanco" data-key="banco">${gdMonte()}</div></div>`, 'gd');
}

/* ---------- resultados: a tela do celular, aberta em colunas ---------- */
// o celular já sabe desenhar cada resultado; aqui o miolo dele vai para uma folha larga, sem barra nem botões
// "3 não votaram" no lugar de uma linha para cada; e cada título anda junto da sua lista, num bloco só
const TV_NAO = { votou: 'votaram', chutou: 'chutaram', apostou: 'apostaram' };
function tvBlocos(body) {
  for (const ul of body.querySelectorAll('ul')) {
    const fora = {};
    for (const li of [...ul.children]) {
      const v = [...li.querySelectorAll('*')].map((el) => el.textContent.trim().match(/^não (votou|chutou|apostou)$/)?.[1]).find(Boolean);
      if (v) { fora[v] = (fora[v] || 0) + 1; li.remove(); }
    }
    for (const [v, n] of Object.entries(fora)) ul.insertAdjacentHTML('beforeend', `<li class="tvsem" data-key="sem${v}">${n} não ${n > 1 ? TV_NAO[v] : v}</li>`);
  }
  [...body.querySelectorAll(':scope > h2')].forEach((h, i) => {
    const lista = h.nextElementSibling;
    if (!lista || lista.tagName === 'H2') return h.remove();
    const b = document.createElement('section');
    b.className = 'tvbloco'; b.dataset.key = `b${i}`;
    h.before(b); b.append(h, lista);
  });
}
function tvFolha(html) {
  const box = document.createElement('div');
  box.innerHTML = html;
  const main = box.firstElementChild, body = main.querySelector('.body');
  const cls = [...main.classList].filter((c) => c !== 's').join(' ');
  tvBlocos(body);
  return tvMain(main.dataset.tone, 'tv' + main.dataset.key, `${tvTopo()}<div class="tvarea" data-key="area"><div class="tvfolha body ${cls}" data-key="folha">${body.innerHTML}</div></div>`, cls.includes('gd') ? 'gd' : '');
}
// experimenta de 1 a 4 colunas e fica com a que deixa as letras maiores sem cortar nada.
// As letras miúdas do celular sobem até o piso de leitura a 3 metros antes de medir.
const TV_PISO = 28;
function tvPiso(folha, px) {
  for (const el of folha.querySelectorAll('[data-piso]')) { el.style.fontSize = ''; el.removeAttribute('data-piso'); }
  if (!px) return;
  const miudos = [...folha.querySelectorAll('*')].filter((el) => !el.closest('svg') && [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim()) && parseFloat(getComputedStyle(el).fontSize) < px);
  for (const el of miudos) { el.style.fontSize = `${px}px`; el.setAttribute('data-piso', ''); }
}
// com mesa cheia o resultado pode não caber nem em 28 px: a TV mostra o principal e deixa o resto no celular
function tvSome(el) { el.style.display = 'none'; el.setAttribute('data-cortado', ''); }
function tvCorta(folha) {
  const placar = folha.querySelector(':scope > .tvbloco:has(> ul.score)');
  const resto = [...(placar?.querySelector('ul.score').children || [])].slice(8).filter((li) => li.offsetHeight);
  if (resto.length) { resto.forEach(tvSome); return true; }
  // de trás para a frente: o que vem no fim é o detalhe. A lista em ordem (ol) é o próprio resultado: antes dela sai o placar
  const sobra = [...folha.children].slice(1).filter((el) => el.offsetHeight && !el.matches('ol') && !el.querySelector(':scope > ol'));
  const vai = sobra.filter((el) => el !== placar).at(-1) || sobra.at(-1);
  if (!vai) return false;
  tvSome(vai);
  return true;
}
// lista comprida vira duas colunas dentro do próprio bloco, lidas de cima para baixo
function tvLargas(folha, alto) {
  for (const l of folha.querySelectorAll(':scope > .tvbloco > :is(ul, ol), :scope > :is(ul, ol)')) {
    const n = [...l.children].filter((li) => li.style.display !== 'none').length, b = l.closest('.tvfolha > *');
    const poe = (larga) => { b.classList.toggle('tvlarga', larga); l.style.gridTemplateRows = larga ? `repeat(${Math.ceil(n / 2)}, auto)` : ''; };
    poe(n > 8);
    if (n > 3 && b.offsetHeight > alto) poe(true); // poucas linhas, mas altas ("Quem era quem"): também em duas
  }
}
// os blocos descem em colunas e nunca se partem; acha a maior escala em que todos cabem, com a letra no piso
function tvEncaixa() {
  const folha = document.querySelector('main:not(.bye) .tvfolha'), area = folha?.parentNode;
  if (!folha) return;
  for (const el of folha.querySelectorAll('[data-cortado]')) { el.style.display = ''; el.removeAttribute('data-cortado'); }
  for (const l of folha.querySelectorAll('ul:empty, ol:empty')) tvSome(l.closest('.tvfolha > *'));
  const W = area.clientWidth, H = area.clientHeight;
  const mede = (k) => {
    folha.style.width = `${W / k}px`; folha.style.height = `${H / k}px`;
    tvPiso(folha, Math.ceil(TV_PISO / k));
    tvLargas(folha, H / k);
    return [...folha.children].every((b) => !b.offsetHeight || (b.offsetLeft >= -1 && b.offsetLeft + b.offsetWidth <= W / k + 1 && b.offsetHeight <= H / k + 1));
  };
  // abaixo de 0,8 a letra no piso já estoura a coluna: aí é hora de cortar
  let k = 0;
  do {
    if (!mede(0.8)) continue;
    for (let baixo = 0.8, alto = 2.2, volta = 0; volta < 7; volta++) { const m = (baixo + alto) / 2; if (mede(m)) baixo = m; else alto = m; k = baixo; }
  } while (!k && tvCorta(folha));
  k ||= 0.8;
  mede(k);
  folha.style.transform = `translate(-50%, -50%) scale(${k.toFixed(3)})`;
}

/* ---------- pódio ---------- */
function tvPodio() {
  const s = S.st, rank = [...s.players].sort((a, b) => b.score - a.score), top = rank[0]?.score;
  const win = rank.filter((p) => p.score === top);
  const titulo = !top ? 'Ninguém pontuou' : win.length === 1 ? `${win[0].name} venceu!` : 'Empate no topo!';
  const lugar = (p) => rank.filter((q) => q.score > p.score).length;
  const pod = [rank[1], rank[0], rank[2]].filter(Boolean), resto = rank.slice(3);
  return tvMain('pink', `tvf${s.game}`, `${tvTopo()}<div class="tvfim ${s.prox ? '' : 'sozinho'}" data-key="fim">
    <section data-key="p"><h1 class="big" style="font-size:${fit(titulo, 1000, 100)}px">${esc(titulo)}</h1>
      <ul class="tvpodio">${pod.map((p) => `<li class="p${Math.min(2, lugar(p))}" data-key="p${p.id}" data-a="toss" data-id="${p.id}"><i>${orn(p)}</i><span>${esc(p.name)}</span><div><b>${p.score}</b></div></li>`).join('')}</ul>
      ${resto.length ? `<ol class="tvresto ${resto.length > 8 ? 'muitos' : ''}">${resto.map((p) => `<li data-key="r${p.id}" data-a="toss" data-id="${p.id}">${orn(p)}<span>${esc(p.name)}</span><b>${p.score}</b></li>`).join('')}</ol>` : ''}</section>
    ${s.prox ? `<aside data-key="v">${votacao()}<p>Votem no celular</p></aside>` : ''}</div>`, '', true);
}

/* ---------- qual tela ---------- */
function telaTv() {
  const s = S.st;
  if (!s) return tvEntrada();
  try {
    if (s.rew) return tvFolha(rewind());
    if (S.show) return tvShow();
    if (s.phase === 'lobby') return tvLobby();
    if (faltaTela()) return tvAbrindo();
    if (s.vivo) return tvFolha(SCREENS[s.phase]());
    if (s.resultado) return s.phase === 'final' && !s.whole ? tvPodio() : tvFolha(SCREENS[s.phase]());
    if (s.kind === 'golpe' && s.phase === 'g_jogo' && s.cartas) return tvGolpe();
  } catch (e) { console.error(e); } // tela que estourar vira a de espera: a TV nunca fica quebrada
  return tvEsperaJogo();
}
// depois de cada desenho da tela: ajusta o palco à janela e a folha ao palco
function tvDepois() {
  document.body.classList.add('tv');
  tvEscala();
  tvEncaixa();
  clearTimeout(tvFitT); tvFitT = setTimeout(tvEncaixa, 500); // fotos e desenhos chegam depois
  const b = $('#tvsom');
  if (!b && !S.tvSom) document.body.insertAdjacentHTML('beforeend', '<button id="tvsom" data-a="tvSom">Toque ou aperte OK para ligar o som e a tela cheia</button>');
  else if (b && S.tvSom) b.remove();
  if (S.st) $('#tvsom')?.focus({ preventScroll: true }); // o OK do controle remoto cai nele
}
function tvEscala() { document.documentElement.style.setProperty('--z', Math.min(innerWidth / 1920, innerHeight / 1080)); }
if (EH_TV) {
  document.documentElement.classList.add('tv');
  addEventListener('resize', () => { tvEscala(); tvEncaixa(); });
  document.fonts?.ready.then(() => tvEncaixa());
  document.addEventListener('input', (e) => { if (e.target.id === 'tvcode') e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4); });
}

const TV_ACTS = {
  tvSom() { // o navegador só libera o som depois de um toque; o próprio toque acorda o áudio (sons.js)
    S.tvSom = true;
    document.documentElement.requestFullscreen?.()?.catch(() => {});
    awake();
  },
  tvTroca() { tvZera(); S.tv = ''; S.tvErro = S.tvAviso = null; history.replaceState(null, '', '/tv'); },
};
const TV_FORMS = {
  tvcode(form) {
    const code = form.elements.tvsala.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
    S.tvAviso = null;
    if (code.length !== 4) { S.tvErro = null; S.tv = ''; S.tvAviso = 'O código tem 4 letras.'; return render(); }
    S.tv = code; S.tvErro = null; S.tvViu = false;
    tvLiga(); render();
  },
};
