'use strict';
/* Os 5 novos jogos de festa: Detetive ("Quem Matou o Mostarda?"), Apresentação no Escuro, Falso Especialista, Duelo de Pérolas e Mímica do Caos.
   100% compatível com o contrato real de public/app.js, public/times.js, public/zoeira.js e public/style.css. */
const F_KINDS = ['detetive', 'palestra', 'especialista', 'perolas', 'mimica'];
T_MIN.mimica = 4;
NEW_RESULTS.push('det_fim', 'pal_fim', 'esp_fim', 'per_fim', 'mim_fim');

Object.assign(NEW_GAMES, {
  detetive: {
    name: 'Quem Matou o Mostarda?', line: 'Pistas secretas no celular: descubra quem, onde e com o quê.',
    art: artT('<circle cx="28" cy="28" r="18" fill="#ffc83d"/><circle cx="28" cy="28" r="11" fill="#fff"/><path d="M41 41l15 15" fill="none" stroke-width="7"/>'),
    how: [
      'Três cartas do crime (Quem, Onde e Arma) ficam escondidas no envelope secreto. O resto é dividido entre a mesa.',
      'Na sua vez, faça um palpite. Quem tiver uma das cartas mostra só pra você — e precisa inventar um álibi em voz alta!',
      'Se a mesa gostar do álibi, ganha +1 ponto. Se errar uma acusação, só perde 1 turno — ninguém fica de fora.',
    ],
    pts: 'Quem desvendar o crime ganha 4 pontos (+2 com Lupa Dourada). Álibi aprovado pela mesa vale +1.',
  },
  palestra: {
    name: 'Apresentação no Escuro', line: 'Improvise uma palestra séria com slides que a mesa sabotou.',
    art: artT('<rect x="8" y="10" width="48" height="34" rx="5" fill="#fff"/><path d="M16 34l9-10 8 6 11-12" fill="none" stroke-width="4"/><path d="M32 44v10M22 54h20" fill="none" stroke-width="4"/>'),
    how: [
      'Um jogador é o Palestrante e escolhe um estilo secreto. Os outros editam partes diferentes da apresentação (Capa, Gráfico, Antes/Depois, Depoimento, Prova Visual ou 3 Passos).',
      'Todos os slides enviados entram na ordem de uma palestra real sem o Palestrante ter visto nada!',
      'No fim, a mesa dá nota de 1 a 5 estrelas e elege o melhor slide.',
    ],
    pts: 'Palestrante leva a média das estrelas (1 a 5). Quem teve slide exibido ganha +1; melhor slide ganha +2.',
  },
  especialista: {
    name: 'Falso Especialista', line: 'Entrevista ao vivo com palavra-armadilha secreta e apostas da plateia.',
    art: artT('<rect x="24" y="8" width="16" height="28" rx="8" fill="#ffc83d"/><path d="M16 28a16 16 0 0 0 32 0M32 44v10M22 54h20" fill="none" stroke-width="4"/>'),
    how: [
      'A plateia escolhe uma palavra-armadilha secreta. O Especialista tem 45 segundos para encaixá-la na entrevista sem dar na cara.',
      'Durante a entrevista, a plateia aposta quem vence, aperta “Desconfiei!” e pode jogar uma Pergunta Bomba.',
      'No fim, a plateia confirma se ele falou a palavra e o Entrevistador tenta pescar entre 8 opções.',
    ],
    pts: 'Disfarçou bem: Especialista +3. Pescou (ou não falou): Entrevistador +3. Plateia que acertou a aposta +2.',
  },
  perolas: {
    name: 'Duelo de Pérolas', line: 'Respostas absurdas frente a frente + final coletiva Pérola de Ouro!',
    art: artT('<path d="M8 14h24v20H18l-6 7v-7H8z" fill="#ffc83d"/><path d="M32 24h24v20h-4v7l-6-7H32z" fill="#ff9dba"/>'),
    how: [
      'Todos recebem perguntas absurdas em segredo e escrevem respostas curtas (ou usam ideias de emergência).',
      'Duas respostas duelam anônimas! A mesa vota na mais engraçada — unanimidade dá bônus de LAVADA (+2).',
      'Na rodada final (“Pérola de Ouro”), todos respondem à mesma pergunta valendo pontos em dobro.',
    ],
    pts: '+1 por voto, +2 de LAVADA na unanimidade e +2 de Mentes Gêmeas. Final coletiva vale pontos em dobro.',
  },
  mimica: {
    name: 'Mímica do Caos', line: 'Telefone sem fio de mímica ou Rádio Caos só com efeitos sonoros!',
    art: artT('<circle cx="22" cy="24" r="12" fill="#ffc83d"/><circle cx="44" cy="36" r="12" fill="#ff9dba"/><path d="M18 22h2M26 22h2M19 28q3 3 6 0M40 34h2M48 34h2M41 40q3-3 6 0" fill="none" stroke-width="3"/>'),
    how: [
      'No modo Mímica: corrente ágil de até 4 pessoas! Quem já atuou assiste ao desastre em silêncio sem dar spoiler.',
      'No modo Rádio Caos: 1 ator faz só efeitos sonoros enquanto a mesa inteira digita o chute no celular.',
      'No fim, a tela revela como começou e no que virou!',
    ],
    pts: 'Corrente acertou +2; Melhor Ator +2; Juiz neutro +1. No Rádio Caos, melhor chute +3 e ator +2.',
  },
});

Object.assign(NEW_PAYS, {
  detetive: 'quem errou acusação (ou um detetive que não resolveu o caso).',
  palestra: 'o palestrante, se tirar nota 2 ou menos.',
  especialista: 'quem perder o duelo entre Entrevistador e Especialista.',
  perolas: 'quem fizer menos pontos na rodada.',
  mimica: 'quem travar a corrente quando o chute passar longe.',
});

function festaOptions(R) {
  const k = S.st.kind, c = S.st.cfg, kids = c.packs.includes('criancas');
  const adult = kids ? ' Com Crianças marcado, o conteúdo adulto fica de fora.' : ' Se houver criança na mesa, marque Crianças nos pacotes.';
  const seg = (key, label, items, cur) => `<li class="stack"><div class="head"><strong>${label}</strong></div><div class="seg" role="radiogroup">${items.map(([v, t]) => `<button data-a="opta" data-k="${key}" data-v="${v}" aria-checked="${cur === v}">${t}</button>`).join('')}</div></li>`;
  let extra = '';
  if (k === 'palestra') extra = seg('palModo', 'Formato dos slides', [['edit', '✨ Editável (partes)'], ['rapido', 'Rápido']], c.palModo === 'rapido' ? 'rapido' : 'edit');
  if (k === 'mimica') extra = seg('mimModo', 'Modo de jogo', [['mimica', '🎭 Mímica'], ['som', '🎙️ Rádio Caos']], c.mimModo === 'som' ? 'som' : 'mimica');
  const tip = {
    detetive: `Mistério único com 180 cartas e eventos de reviravolta.${adult}`,
    palestra: `180 temas, 36 desenhos e 24 estilos secretos. Todos os slides da mesa entram no show!${adult}`,
    especialista: `150 profissões absurdas, 320 armadilhas em 8 categorias e plateia ativa.${adult}`,
    perolas: `300 perguntas + 40 Pérolas de Ouro. Partidas em 3 rodadas com final coletiva.${adult}`,
    mimica: `Precisa de 4 pessoas. 205 cenas de mímica + 40 de Rádio Caos.${adult}`,
  }[k];
  return `<ul class="cfg">${k === 'detetive' || k === 'perolas' ? '' : R}${extra}</ul><p class="note">${tip}</p>`;
}

/* ---------- 36 ilustrações SVG engraçadas para os slides ---------- */
const sWrap = (bg, body) => `<svg viewBox="0 0 160 110" class="sart" aria-hidden="true"><rect width="160" height="110" rx="14" fill="${bg}" stroke="#1b2b20" stroke-width="4"/>${body}</svg>`;
const SLIDE_SVGS = {
  pato_terno: sWrap('#fff4d6', '<ellipse cx="80" cy="78" rx="34" ry="24" fill="#1b2b20"/><path d="M68 60l12 18 12-18z" fill="#fff"/><path d="M77 62h6l2 14-5 4-5-4z" fill="#d3222a"/><circle cx="80" cy="40" r="22" fill="#ffc83d" stroke="#1b2b20" stroke-width="4"/><ellipse cx="98" cy="44" rx="14" ry="7" fill="#ff7a2f" stroke="#1b2b20" stroke-width="3"/><circle cx="74" cy="35" r="3.5" fill="#1b2b20"/>'),
  grafico_cai: sWrap('#ffe4e8', '<path d="M22 20v70h116" fill="none" stroke="#1b2b20" stroke-width="4"/><path d="M28 28l30 12 24-8 26 36 22 14" fill="none" stroke="#d3222a" stroke-width="6" stroke-linecap="round"/><path d="M122 82l10 2-2-10" fill="none" stroke="#d3222a" stroke-width="5"/>'),
  grafico_sobe: sWrap('#e2f7e8', '<path d="M22 20v70h116" fill="none" stroke="#1b2b20" stroke-width="4"/><path d="M28 80l28-14 22 8 28-32 24-18" fill="none" stroke="#12a36c" stroke-width="6" stroke-linecap="round"/><text x="116" y="28" font-size="18" font-weight="900" fill="#12a36c">STONKS</text>'),
  pizza_abacaxi: sWrap('#fff2cc', '<path d="M80 14L26 92h108z" fill="#ffc83d" stroke="#1b2b20" stroke-width="4" stroke-linejoin="round"/><path d="M26 92h108" stroke="#c97b2b" stroke-width="10" stroke-linecap="round"/><circle cx="74" cy="54" r="7" fill="#d3222a"/><circle cx="94" cy="70" r="7" fill="#d3222a"/><rect x="60" y="68" width="12" height="10" rx="2" fill="#fff04d" stroke="#1b2b20" stroke-width="2"/><rect x="80" y="42" width="10" height="10" rx="2" fill="#fff04d" stroke="#1b2b20" stroke-width="2"/>'),
  fogo_lixo: sWrap('#ffece0', '<path d="M52 52h56l-6 44H58z" fill="#708090" stroke="#1b2b20" stroke-width="4"/><path d="M60 52c0-20 12-30 20-38 8 10 20 18 20 38z" fill="#ff5a4d" stroke="#1b2b20" stroke-width="3"/><path d="M70 52c0-10 6-16 10-22 4 6 10 12 10 22z" fill="#ffc83d"/>'),
  ovnis: sWrap('#1b2b3a', '<ellipse cx="80" cy="40" rx="44" ry="13" fill="#9fb8c9" stroke="#1b2b20" stroke-width="3"/><ellipse cx="80" cy="34" rx="20" ry="12" fill="#7df9ff" stroke="#1b2b20" stroke-width="3"/><path d="M62 52L42 102h76L98 52z" fill="#ffc83d" opacity=".45"/><circle cx="80" cy="84" r="8" fill="#fff"/>'),
  boleto: sWrap('#fff', '<rect x="34" y="14" width="92" height="82" rx="6" fill="#fff9e6" stroke="#1b2b20" stroke-width="4"/><text x="80" y="38" text-anchor="middle" font-size="16" font-weight="900" fill="#d3222a">VENCIDO!</text><path d="M46 54h68M46 64h48M46 76v12M54 76v12M60 76v12M68 76v12M78 76v12M86 76v12M96 76v12M106 76v12" stroke="#1b2b20" stroke-width="3"/>'),
  gato_juiz: sWrap('#f4e8ff', '<path d="M50 38l8-20 14 14h16l14-14 8 20z" fill="#ff9e4d" stroke="#1b2b20" stroke-width="4"/><circle cx="80" cy="60" r="28" fill="#ff9e4d" stroke="#1b2b20" stroke-width="4"/><path d="M64 52h12M84 52h12" stroke="#1b2b20" stroke-width="4"/><circle cx="70" cy="57" r="3" fill="#1b2b20"/><circle cx="90" cy="57" r="3" fill="#1b2b20"/><path d="M72 72h16" stroke="#1b2b20" stroke-width="3"/>'),
  cerebro_vazio: sWrap('#e8f4ff', '<circle cx="80" cy="56" r="36" fill="#ffd9b3" stroke="#1b2b20" stroke-width="4"/><circle cx="80" cy="52" r="20" fill="#fff" stroke="#1b2b20" stroke-width="3" stroke-dasharray="5 4"/><text x="80" y="59" text-anchor="middle" font-size="15" font-weight="900" fill="#1b2b20">404</text>'),
  capivara: sWrap('#dff5e3', '<ellipse cx="82" cy="66" rx="42" ry="26" fill="#a67449" stroke="#1b2b20" stroke-width="4"/><rect x="100" y="34" width="32" height="26" rx="10" fill="#a67449" stroke="#1b2b20" stroke-width="4"/><circle cx="118" cy="44" r="3" fill="#1b2b20"/><circle cx="112" cy="28" r="7" fill="#ff9e2c" stroke="#1b2b20" stroke-width="3"/>'),
  dinossauro: sWrap('#e3f7d4', '<path d="M48 92V56c0-20 12-34 32-34h26v20H88v14h16v12H88v24z" fill="#24b36b" stroke="#1b2b20" stroke-width="4" stroke-linejoin="round"/><circle cx="94" cy="32" r="3.5" fill="#1b2b20"/><path d="M106 38h-12" stroke="#1b2b20" stroke-width="3"/>'),
  cafe_infinito: sWrap('#f7ebd9', '<rect x="46" y="36" width="54" height="54" rx="10" fill="#fff" stroke="#1b2b20" stroke-width="4"/><path d="M100 48h14a10 10 0 0 1 0 22h-14" fill="none" stroke="#1b2b20" stroke-width="4"/><path d="M58 26q6-10 0-16M74 26q6-10 0-16M90 26q6-10 0-16" fill="none" stroke="#8b5a2b" stroke-width="3.5" stroke-linecap="round"/><text x="73" y="70" text-anchor="middle" font-size="22" font-weight="900" fill="#1b2b20">∞</text>'),
  piramide: sWrap('#fff3d1', '<path d="M80 14L24 94h112z" fill="#ffc83d" stroke="#1b2b20" stroke-width="4" stroke-linejoin="round"/><path d="M44 66h72M62 40h36" stroke="#1b2b20" stroke-width="3"/><text x="80" y="86" text-anchor="middle" font-size="13" font-weight="900" fill="#1b2b20">VOCÊ AQUI</text>'),
  robo_triste: sWrap('#e8eef5', '<rect x="48" y="30" width="64" height="58" rx="12" fill="#b0c4de" stroke="#1b2b20" stroke-width="4"/><path d="M80 30V16" stroke="#1b2b20" stroke-width="4"/><circle cx="80" cy="14" r="5" fill="#ff5a4d" stroke="#1b2b20" stroke-width="3"/><circle cx="66" cy="54" r="6" fill="#fff" stroke="#1b2b20" stroke-width="3"/><circle cx="94" cy="54" r="6" fill="#fff" stroke="#1b2b20" stroke-width="3"/><path d="M66 76q14-10 28 0" fill="none" stroke="#1b2b20" stroke-width="4" stroke-linecap="round"/>'),
  mapa_tesouro: sWrap('#f9e7c2', '<path d="M24 84q30-48 56-16t54-36" fill="none" stroke="#1b2b20" stroke-width="4" stroke-dasharray="8 6"/><path d="M122 22l18 18M140 22l-18 18" stroke="#d3222a" stroke-width="6" stroke-linecap="round"/>'),
  trofeu: sWrap('#fff6d6', '<path d="M52 22h56v24a28 28 0 0 1-56 0z" fill="#ffc83d" stroke="#1b2b20" stroke-width="4"/><path d="M80 74v16M60 90h40" stroke="#1b2b20" stroke-width="5" stroke-linecap="round"/><text x="80" y="54" text-anchor="middle" font-size="18" font-weight="900" fill="#1b2b20">#1</text>'),
  pizza_grafico: sWrap('#eef6ff', '<circle cx="80" cy="55" r="38" fill="#ffc83d" stroke="#1b2b20" stroke-width="4"/><path d="M80 55V17a38 38 0 0 1 36 26z" fill="#ff5a4d" stroke="#1b2b20" stroke-width="3"/><path d="M80 55l36-12a38 38 0 0 1-16 44z" fill="#12a36c" stroke="#1b2b20" stroke-width="3"/>'),
  whatsapp_audio: sWrap('#e3f9e5', '<rect x="18" y="32" width="124" height="46" rx="16" fill="#25d366" stroke="#1b2b20" stroke-width="4"/><path d="M36 46v18l14-9z" fill="#fff"/><path d="M60 55h62" stroke="#fff" stroke-width="5" stroke-linecap="round"/><text x="92" y="74" text-anchor="middle" font-size="13" font-weight="900" fill="#1b2b20">09:47</text>'),
  bateria_1: sWrap('#ffe8e8', '<rect x="30" y="30" width="92" height="50" rx="8" fill="#fff" stroke="#1b2b20" stroke-width="4"/><rect x="122" y="44" width="10" height="22" rx="3" fill="#1b2b20"/><rect x="36" y="36" width="10" height="38" rx="3" fill="#d3222a"/><text x="84" y="63" text-anchor="middle" font-size="22" font-weight="900" fill="#d3222a">1%</text>'),
  aviao_papel: sWrap('#e0f4ff', '<path d="M22 60L136 22 92 88 74 64z" fill="#fff" stroke="#1b2b20" stroke-width="4" stroke-linejoin="round"/><path d="M74 64l62-42" stroke="#1b2b20" stroke-width="3"/>'),
  polvo_chefe: sWrap('#f6e4ff', '<circle cx="80" cy="44" r="24" fill="#c06bff" stroke="#1b2b20" stroke-width="4"/><path d="M46 66q10 24 20 8t14 14 14-14 20-8" fill="none" stroke="#c06bff" stroke-width="8" stroke-linecap="round"/><circle cx="72" cy="42" r="3.5" fill="#1b2b20"/><circle cx="88" cy="42" r="3.5" fill="#1b2b20"/><path d="M74 52h12" stroke="#1b2b20" stroke-width="3"/>'),
  banana_fita: sWrap('#f5f5f5', '<path d="M52 78q28 12 58-22" fill="none" stroke="#ffc83d" stroke-width="14" stroke-linecap="round"/><path d="M52 78q28 12 58-22" fill="none" stroke="#1b2b20" stroke-width="3" stroke-linecap="round"/><rect x="64" y="30" width="26" height="56" transform="rotate(-24 77 58)" fill="#ccc" stroke="#1b2b20" stroke-width="3" opacity=".85"/>'),
  cachorro_oculos: sWrap('#fff2d9', '<circle cx="80" cy="58" r="28" fill="#d9914c" stroke="#1b2b20" stroke-width="4"/><ellipse cx="52" cy="56" rx="10" ry="18" fill="#b36e30" stroke="#1b2b20" stroke-width="4"/><ellipse cx="108" cy="56" rx="10" ry="18" fill="#b36e30" stroke="#1b2b20" stroke-width="4"/><rect x="56" y="46" width="20" height="12" rx="3" fill="#1b2b20"/><rect x="84" y="46" width="20" height="12" rx="3" fill="#1b2b20"/><path d="M76 50h8" stroke="#1b2b20" stroke-width="4"/>'),
  fogete_torto: sWrap('#1e2238', '<g transform="rotate(35 80 55)"><path d="M80 14c16 14 16 42 12 62H68c-4-20-4-48 12-62z" fill="#fff" stroke="#1b2b20" stroke-width="4"/><circle cx="80" cy="44" r="7" fill="#7df9ff" stroke="#1b2b20" stroke-width="3"/><path d="M70 76l10 18 10-18z" fill="#ff5a4d"/></g>'),
  relogio_derrete: sWrap('#fff0f6', '<path d="M46 46c0-20 68-20 68 0 0 18-10 46-34 46S46 64 46 46z" fill="#fff" stroke="#1b2b20" stroke-width="4"/><path d="M80 48V32M80 48l14 10" stroke="#1b2b20" stroke-width="4" stroke-linecap="round"/>'),
  escada_nada: sWrap('#e6f2ff', '<path d="M26 94h22V76h22V58h22V40h22V22h20" fill="none" stroke="#1b2b20" stroke-width="5"/><text x="122" y="18" font-size="16" font-weight="900" fill="#d3222a">?</text>'),
  fantasma_cafe: sWrap('#ece8ff', '<path d="M52 88V48a28 28 0 0 1 56 0v40l-14-10-14 10-14-10z" fill="#fff" stroke="#1b2b20" stroke-width="4"/><circle cx="70" cy="48" r="4" fill="#1b2b20"/><circle cx="90" cy="48" r="4" fill="#1b2b20"/><rect x="106" y="54" width="18" height="20" rx="4" fill="#ffc83d" stroke="#1b2b20" stroke-width="3"/>'),
  jacare_terno: sWrap('#e3f7e8', '<rect x="36" y="42" width="88" height="32" rx="14" fill="#24b36b" stroke="#1b2b20" stroke-width="4"/><circle cx="62" cy="40" r="8" fill="#fff" stroke="#1b2b20" stroke-width="3"/><circle cx="62" cy="40" r="3" fill="#1b2b20"/><path d="M86 60h34M94 56v8M104 56v8M114 56v8" stroke="#fff" stroke-width="3"/><path d="M56 74l12 18 12-18z" fill="#d3222a" stroke="#1b2b20" stroke-width="3"/>'),
  microondas_boom: sWrap('#ffece6', '<rect x="30" y="28" width="100" height="58" rx="8" fill="#d9e2ec" stroke="#1b2b20" stroke-width="4"/><rect x="40" y="38" width="60" height="38" rx="4" fill="#ff5a4d" stroke="#1b2b20" stroke-width="3"/><text x="70" y="64" text-anchor="middle" font-size="16" font-weight="900" fill="#ffc83d">BOOM!</text>'),
  sapo_rei: sWrap('#e6f9d9', '<circle cx="80" cy="64" r="28" fill="#52c41a" stroke="#1b2b20" stroke-width="4"/><circle cx="64" cy="40" r="10" fill="#52c41a" stroke="#1b2b20" stroke-width="4"/><circle cx="96" cy="40" r="10" fill="#52c41a" stroke="#1b2b20" stroke-width="4"/><path d="M68 28l6-14 6 10 6-10 6 14z" fill="#ffc83d" stroke="#1b2b20" stroke-width="3"/><path d="M66 68q14 10 28 0" fill="none" stroke="#1b2b20" stroke-width="4"/>'),
  nuvem_raiva: sWrap('#eef0f5', '<path d="M46 66a18 18 0 0 1 6-34 22 22 0 0 1 42-4 18 18 0 0 1 18 38z" fill="#6b7a8f" stroke="#1b2b20" stroke-width="4"/><path d="M78 66l-8 16h12l-8 18" fill="none" stroke="#ffc83d" stroke-width="5" stroke-linecap="round"/>'),
  celular_rachado: sWrap('#f0f4ff', '<rect x="54" y="14" width="52" height="82" rx="10" fill="#2c3e50" stroke="#1b2b20" stroke-width="4"/><rect x="60" y="24" width="40" height="58" fill="#89cff0"/><path d="M60 36l20 14-12 12 24 14M80 50l16-14" fill="none" stroke="#fff" stroke-width="3"/>'),
  peixe_bicicleta: sWrap('#e0f7fa', '<circle cx="48" cy="78" r="16" fill="none" stroke="#1b2b20" stroke-width="4"/><circle cx="112" cy="78" r="16" fill="none" stroke="#1b2b20" stroke-width="4"/><path d="M48 78l28-24h30l6 24" fill="none" stroke="#d3222a" stroke-width="4"/><ellipse cx="82" cy="36" rx="22" ry="12" fill="#ff9e2c" stroke="#1b2b20" stroke-width="3"/>'),
  lhama_ceo: sWrap('#fff6e5', '<path d="M64 92V30l6-14 6 14h10l6-14 6 14v62z" fill="#fff" stroke="#1b2b20" stroke-width="4"/><circle cx="74" cy="44" r="3" fill="#1b2b20"/><circle cx="88" cy="44" r="3" fill="#1b2b20"/><path d="M76 62h10l2 18-7 6-7-6z" fill="#12a36c" stroke="#1b2b20" stroke-width="2"/>'),
  ventilador_voando: sWrap('#e8f8ff', '<circle cx="80" cy="54" r="28" fill="#fff" stroke="#1b2b20" stroke-width="4" stroke-dasharray="6 4"/><circle cx="80" cy="54" r="8" fill="#ff5a4d" stroke="#1b2b20" stroke-width="3"/><path d="M24 30h24M112 28h24M28 84h28" stroke="#12a36c" stroke-width="4" stroke-linecap="round"/>'),
  pote_feijao: sWrap('#fff0f5', '<rect x="38" y="34" width="84" height="56" rx="10" fill="#ff9dba" stroke="#1b2b20" stroke-width="4"/><rect x="32" y="24" width="96" height="14" rx="6" fill="#ffc83d" stroke="#1b2b20" stroke-width="4"/><text x="80" y="60" text-anchor="middle" font-size="13" font-weight="900" fill="#1b2b20">SORVETE</text><text x="80" y="78" text-anchor="middle" font-size="12" font-weight="900" fill="#6b3e26">(é feijão!)</text>'),
};
const slideSvg = (k) => SLIDE_SVGS[k] || SLIDE_SVGS.pato_terno;

/* ---------- 1. DETETIVE ("Quem Matou o Mostarda?") ---------- */
function detMarks() {
  const k = rkey('det');
  if (!S.detMark || S.detMark.k !== k) S.detMark = { k, m: {}, pick: {} };
  return S.detMark;
}
function detNotebook(s) {
  const dm = detMarks(), seen = s.seen || {};
  const col = (title, items) => `<div class="det-col"><h3>${title}</h3><ul>${items.map((c) => {
    const known = seen[c], manual = dm.m[c];
    const cls = known ? 'tenho' : manual === 'x' ? 'x' : manual === 's' ? 'q' : '';
    const tag = known === 'eu' ? 'Minha' : known === 'saiu' ? 'Saiu' : known ? `Vi (${esc(P(known).name)})` : manual === 'x' ? 'Descartei' : manual === 's' ? 'Suspeito!' : '';
    return `<li><button class="${cls}" ${known ? 'disabled' : `data-a="detMark" data-v="${esc(c)}"`}><span>${esc(c)}</span>${tag ? `<small>${tag}</small>` : ''}</button></li>`;
  }).join('')}</ul></div>`;
  return `<div class="det-book"><h2>Bloquinho secreto (toque para marcar)</h2>${col('Quem', s.cards.s)}${col('Onde', s.cards.c)}${col('Arma', s.cards.a)}</div>`;
}
function detPicker(s) {
  const dm = detMarks(), seen = s.seen || {};
  const pickRow = (label, key, items) => `<div class="det-row"><label>${label}</label><div class="chips">${items.map((c) => {
    const known = seen[c], cut = dm.m[c] === 'x', sus = dm.m[c] === 's';
    const dim = (known || cut) ? ' dim' : sus ? ' hot' : '';
    const mark = known ? ' ✓' : cut ? ' ✕' : sus ? ' ★' : '';
    return `<button class="chip${dim}" data-a="detPick" data-k="${key}" data-v="${esc(c)}" aria-pressed="${dm.pick[key] === c}">${esc(c)}${mark}</button>`;
  }).join('')}</div></div>`;
  return `<div class="det-pick">${pickRow('Suspeito', 's', s.cards.s)}${pickRow('Cômodo', 'c', s.cards.c)}${pickRow('Arma', 'a', s.cards.a)}</div>`;
}
function detLogHtml(s) {
  if (!s.log?.length) return '';
  return `<details class="det-log-box"><summary>Histórico da investigação (${s.log.length})</summary><ul class="lorotas">${s.log.map((l) => {
    const skipTxt = l.skipped?.length ? ` · sem cartas: ${l.skipped.map((i) => esc(P(i).name)).join(', ')}` : '';
    return `<li><b>${esc(P(l.by).name)}</b>: ${esc(l.trio.join(' · '))} — ${l.fail ? 'Errou a acusação! (-1 turno)' : l.ref ? `desmentido por <b>${esc(P(l.ref).name)}</b>${skipTxt}` : '🔥 Ninguém desmentiu!'}</li>`;
  }).join('')}</ul></details>`;
}
function detVez() {
  const s = S.st, key = rkey('dv');
  if (s.fora) return outside(key);
  const myTurn = s.cur === s.me, dm = detMarks(), ok = dm.pick.s && dm.pick.c && dm.pick.a;
  const foot = myTurn
    ? `<div class="duo3">${btn('detAsk', '🔍 Palpite', ok ? '' : 'disabled')}<button class="btn alt" data-a="detAccuse" ${ok ? '' : 'disabled'}>🚨 Acusar!</button></div>`
    : `<p class="waiting">Vez de ${esc(P(s.cur).name)}</p>${force('Passar vez')}`;
  return main('sky', key, `${cron()}${s.evento ? `<p class="note mid">${esc(s.evento)}</p>` : ''}
    <h1 class="big q">${myTurn ? 'Sua vez, detetive!' : `Vez de ${esc(P(s.cur).name)}`}</h1>
    <p class="lead">${myTurn ? 'Escolha suspeito, cômodo e arma (cartas riscadas aparecem apagadas).' : 'Acompanhe os palpites e atualize seu bloquinho.'}</p>
    ${myTurn ? detPicker(s) : ''}${detLogHtml(s)}${detNotebook(s)}`, foot);
}
function detRefuta() {
  const s = S.st, key = rkey('dr');
  if (s.fora) return outside(key);
  const mine = s.refuter === s.me, matches = mine ? (s.hand || []).filter((c) => s.ask.trio.includes(c)) : [];
  return main('yellow', key, `${cron()}${s.evento ? `<p class="note mid">${esc(s.evento)}</p>` : ''}
    <p class="lead tag6">Palpite de ${esc(P(s.ask.by).name)}</p>
    <h1 class="big q">${esc(s.ask.trio.join(' · '))}</h1>
    ${mine ? `<p class="lead">Você tem pista! Escolha UMA carta para mostrar só pra ele — e invente um álibi em voz alta!</p>
      <div class="stack">${matches.map((c) => `<button class="btn" data-a="detShow" data-v="${esc(c)}">Mostrar: ${esc(c)}</button>`).join('')}</div>`
    : `<p class="lead">Aguardando ${esc(P(s.refuter).name)} mostrar uma carta em segredo.</p>`}
    ${detNotebook(s)}`, force('Seguir sem esperar'));
}
function detMostra() {
  const s = S.st, key = rkey('dm');
  if (s.fora) return outside(key);
  const myAsk = s.ask.by === s.me;
  let head = `<h1 class="big pop">🔥 Ninguém desmentiu!</h1><p class="lead">Ninguém tinha nenhuma das 3 cartas: pista quentíssima na mesa!</p>`;
  if (s.refuter) {
    head = s.shown
      ? `<p class="lead tag6">${myAsk ? `${esc(P(s.shown.by).name)} te mostrou em segredo:` : 'Você mostrou em segredo:'}</p><h1 class="big pop">${esc(s.shown.card)}</h1><p class="lead">Já riscamos no bloquinho!</p>`
      : `<h1 class="big q">Desmentido!</h1><p class="lead">${esc(P(s.refuter).name)} mostrou uma carta secreta para ${esc(P(s.ask.by).name)}.</p>`;
  }
  const alibiBox = s.refuter && s.alibiPrompt ? `<div class="pena"><small>🎭 Álibi de ${esc(P(s.refuter).name)}</small><b>${esc(s.alibiPrompt)}</b>
    ${s.refuter !== s.me ? `<button class="btn alt" data-a="detAlibi" ${s.myAlibi ? 'disabled' : ''}>${s.myAlibi ? `😂 Você aprovou! (${s.alibiVotes})` : `😂 Álibi colou! (+1 pt · ${s.alibiVotes})`}</button>` : `<p class="note mid">Convença a mesa! (${s.alibiVotes} aprovações)</p>`}
  </div>` : '';
  // Só exibe "Acusar exatamente esse palpite!" quando Ninguém desmentiu (!s.refuter)
  const foot = myAsk
    ? (!s.refuter ? `<div class="duo3"><button class="btn" data-a="detAccuseAsk">🚨 Acusar esse trio!</button><button class="btn alt" data-a="detNext">Passar vez</button></div>` : btn('detNext', 'Próximo detetive'))
    : (isHost() ? btn('detNext', 'Próximo detetive') : `<p class="waiting">Aguardando ${esc(P(s.ask.by).name)}</p>`);
  return main(s.refuter ? 'pink' : 'green', key, `${cron()}${head}${alibiBox}${detLogHtml(s)}${detNotebook(s)}`, foot);
}
function detFim() {
  const s = S.st, key = rkey('df');
  return main('yellow', key, `<div class="stage tight">${s.win ? RAYS : ''}<p class="lead tag6">O crime foi desvendado!</p>
    <h1 class="big pop">${esc(s.crime.join(' · '))}</h1>
    <p class="lead">${s.win ? `${esc(P(s.win).name)} matou a charada!` : 'O culpado escapou!'}</p></div>
    ${prendaCard()}<h2>Placar</h2>${scores()}`, onward(), 'result');
}

/* ---------- 2. APRESENTAÇÃO NO ESCURO (PALESTRA — SLIDES EDITÁVEIS POR PARTES!) ---------- */
const PAL_ROLE_LABEL = {
  capa: ['🎬 Slide de Capa', 'Edite o Título e o Subtítulo chocante que abrem a palestra!'],
  grafico: ['📊 Gráfico Editável', 'Edite o título e os 3 rótulos das barras do gráfico (desenhado ao vivo!).'],
  antes_depois: ['🔄 Antes vs Depois', 'Escolha 2 ilustrações e escreva a legenda do ANTES e do DEPOIS!'],
  depoimento: ['⭐ Depoimento 5★ Falso', 'Invente uma citação absurda e quem supostamente falou!'],
  prova: ['🖼️ Prova Visual', 'Escolha 1 ilustração e escreva uma legenda maluca!'],
  passos: ['🚀 Plano em 3 Passos', 'Edite os 3 passos absurdos da conclusão da palestra!'],
};
function renderSlide(sl) {
  if (!sl) return '';
  if (sl.kind === 'capa') {
    return `<div class="slide-card slide-capa"><small>PALESTRA OFICIAL</small><b>${esc(sl.t1 || sl.cap)}</b><p class="note mid">${esc(sl.t2 || '')}</p></div>`;
  }
  if (sl.kind === 'grafico') {
    const b = sl.bars || ['Preguiça', 'Café', 'Sorte'];
    return `<div class="slide-card"><small>📊 DADOS COMPROVADOS</small><b>${esc(sl.t1 || sl.cap)}</b>
      <svg viewBox="0 0 260 120" class="sart" aria-hidden="true">
        <rect width="260" height="120" rx="12" fill="#fffdf6" stroke="#1b2b20" stroke-width="3"/>
        <rect x="20" y="20" width="160" height="22" rx="6" fill="#ff5a4d" stroke="#1b2b20" stroke-width="2.5"/><text x="188" y="36" font-size="13" font-weight="900" fill="#1b2b20">68%</text>
        <text x="26" y="35" font-size="12" font-weight="800" fill="#fff">${esc(b[0]).slice(0, 20)}</text>
        <rect x="20" y="50" width="102" height="22" rx="6" fill="#ffc83d" stroke="#1b2b20" stroke-width="2.5"/><text x="130" y="66" font-size="13" font-weight="900" fill="#1b2b20">24%</text>
        <text x="26" y="65" font-size="12" font-weight="800" fill="#1b2b20">${esc(b[1]).slice(0, 14)}</text>
        <rect x="20" y="80" width="54" height="22" rx="6" fill="#12a36c" stroke="#1b2b20" stroke-width="2.5"/><text x="82" y="96" font-size="13" font-weight="900" fill="#1b2b20">8%</text>
        <text x="115" y="95" font-size="11" font-weight="800" fill="#1b2b20">${esc(b[2] || '').slice(0, 18)}</text>
      </svg></div>`;
  }
  if (sl.kind === 'antes_depois') {
    return `<div class="slide-card"><small>🔄 ANTES × DEPOIS</small><div class="sgrid">
      <div>${slideSvg(sl.art)}<small><b>ANTES:</b> ${esc(sl.t1)}</small></div>
      <div>${slideSvg(sl.art2 || sl.art)}<small><b>DEPOIS:</b> ${esc(sl.t2)}</small></div>
    </div></div>`;
  }
  if (sl.kind === 'depoimento') {
    return `<div class="slide-card slide-dep"><small>★★★★★ DEPOIMENTO VERIFICADO</small><b>“${esc(sl.t1 || sl.cap)}”</b><p class="note mid">— ${esc(sl.t2 || 'Especialista anônimo')}</p></div>`;
  }
  if (sl.kind === 'passos') {
    return `<div class="slide-card"><small>🚀 PLANO DE AÇÃO EM 3 PASSOS</small><ol class="pal-steps">${(sl.steps || []).map((st, idx) => `<li><b>${idx + 1}.</b> ${esc(st)}</li>`).join('')}</ol></div>`;
  }
  return `<div class="slide-card">${slideSvg(sl.art)}<b>${esc(sl.cap)}</b></div>`;
}
function palPrep() {
  const s = S.st, key = rkey('pp');
  if (s.fora) return outside(key);
  if (s.speaker === s.me) {
    return main('yellow', key + 'sp', `${cron()}<p class="lead tag6">Você é o Palestrante!</p>
      <h1 class="big q">${esc(s.tema)}</h1>
      <p class="lead">Enquanto a mesa edita cada parte da sua apresentação, escolha seu estilo secreto!</p>
      <div class="stack">${(s.styleOpts || []).map((st) => `<button class="btn${s.style === st ? '' : ' alt'}" data-a="palStyle" data-v="${esc(st)}" aria-pressed="${s.style === st}">${s.style === st ? '✓ ' : '🎭 '}${esc(st)}</button>`).join('')}</div>`,
      force('Começar palestra sem esperar'));
  }
  if (s.mySub) {
    return main('green', key + 'ok', `${cron()}<h1 class="big q">Sua parte foi enviada!</h1>${renderSlide(s.mySub)}<p class="lead">${missing()} Seu slide VAI entrar na ordem da palestra!</p>${crowd(inPlay())}`, force('Começar palestra sem esperar'));
  }
  const role = s.role || 'prova', [rTitle, rSub] = PAL_ROLE_LABEL[role] || PAL_ROLE_LABEL.prova;
  const art = S.palArt?.k === key ? S.palArt.a : (s.opts[0] || 'pato_terno');
  const art2 = S.palArt2?.k === key ? S.palArt2.a : (s.opts[1] || s.opts[0] || 'boleto');
  let fields = '';
  if (role === 'capa') {
    fields = `<label for="p_t1">Título</label><input id="p_t1" maxlength="46" placeholder="Título chocante da palestra…" autocomplete="off">
      <label for="p_t2">Subtítulo</label><input id="p_t2" maxlength="56" placeholder="Ex: Testado em 3 pombos…" autocomplete="off">`;
  } else if (role === 'grafico') {
    fields = `<label for="p_t1">Título do gráfico</label><input id="p_t1" maxlength="46" placeholder="Ex: Causas do atraso…" autocomplete="off">
      <label for="p_b1">Barras (68% · 24% · 8%)</label><input id="p_b1" maxlength="24" placeholder="Barra maior (68%)…" autocomplete="off">
      <input id="p_b2" maxlength="24" placeholder="Barra média (24%)…" autocomplete="off">
      <input id="p_b3" maxlength="24" placeholder="Barra pequena (8%)…" autocomplete="off">`;
  } else if (role === 'antes_depois') {
    fields = `<p class="note mid">Desenho do ANTES</p><div class="sgrid">${(s.opts || []).map((a) => `<button type="button" data-a="palArt" data-v="${a}" aria-pressed="${art === a}">${slideSvg(a)}</button>`).join('')}</div>
      <input id="p_t1" maxlength="34" placeholder="Legenda do ANTES…" autocomplete="off">
      <p class="note mid">Desenho do DEPOIS</p><div class="sgrid">${(s.opts || []).map((a) => `<button type="button" data-a="palArt2" data-v="${a}" aria-pressed="${art2 === a}">${slideSvg(a)}</button>`).join('')}</div>
      <input id="p_t2" maxlength="34" placeholder="Legenda do DEPOIS…" autocomplete="off">`;
  } else if (role === 'depoimento') {
    fields = `<label for="p_t1">Frase do depoimento</label><input id="p_t1" maxlength="64" placeholder="Frase absurda…" autocomplete="off">
      <label for="p_t2">Quem disse?</label><input id="p_t2" maxlength="30" placeholder="Ex: Cachorro Caramelo, PhD" autocomplete="off">`;
  } else if (role === 'passos') {
    fields = `<label for="p_b1">Os 3 passos do plano</label><input id="p_b1" maxlength="36" placeholder="Passo 1…" autocomplete="off">
      <input id="p_b2" maxlength="36" placeholder="Passo 2…" autocomplete="off">
      <input id="p_b3" maxlength="36" placeholder="Passo 3…" autocomplete="off">`;
  } else {
    fields = `<div class="sgrid">${(s.opts || []).map((a) => `<button type="button" data-a="palArt" data-v="${a}" aria-pressed="${art === a}">${slideSvg(a)}</button>`).join('')}</div>
      <label for="pc">Legenda maluca</label><input id="pc" maxlength="52" placeholder="Legenda do slide…" autocomplete="off">`;
  }
  return main('sky', key, `${cron()}<p class="lead tag6">${rTitle} · ${esc(P(s.speaker).name)}</p>
    <h1 class="big q">${esc(s.tema)}</h1><p class="lead">${rSub}</p>
    <form class="form" id="pf" data-f="palSlide" data-role="${role}">${fields}</form>`,
    `<div class="duo3"><button class="btn alt" data-a="palIdea">💡 Ideia pronta</button><button class="btn" form="pf">Enviar parte</button></div>${force('Começar sem esperar')}`);
}
function palShow() {
  const s = S.st, key = rkey('ps') + s.si, isSp = s.speaker === s.me;
  return main('yellow', key, `${cron()}<p class="lead tag6">Slide ${s.si + 1} de ${s.total} · ${esc(P(s.speaker).name)}</p>
    <h1 class="big q">${esc(s.tema)}</h1>
    ${isSp && s.style ? `<p class="note mid">🎭 Seu estilo secreto: <b>${esc(s.style)}</b></p>` : ''}
    ${renderSlide(s.slide)}`,
    isSp || isHost() ? btn('palNext', s.si + 1 < s.total ? 'Próximo slide →' : 'Encerrar palestra') : `<p class="waiting">Prestem atenção em ${esc(P(s.speaker).name)}!</p>`);
}
function palVota() {
  const s = S.st, key = rkey('pv');
  if (s.fora) return outside(key);
  if (s.speaker === s.me) return main('pink', key + 'sp', `${cron()}<h1 class="big q">Palmas para o Palestrante!</h1><p class="lead">${missing()} A mesa está dando nota e escolhendo o melhor slide.</p>${crowd(inPlay())}`, force('Encerrar votação'));
  if (s.myRate !== null && s.myBest !== null) return main('pink', key + 'ok', `${cron()}<h1 class="big q">Voto confirmado!</h1><p class="lead">${missing()}</p>${crowd(inPlay())}`, force('Encerrar votação'));
  if (!S.palDraft || S.palDraft.k !== key) S.palDraft = { k: key, rate: s.myRate, best: s.myBest };
  const d = S.palDraft, ok = d.rate !== null && d.best !== null;
  return main('pink', key, `${cron()}<h1 class="big q">Nota para ${esc(P(s.speaker).name)}</h1>
    <div class="stars">${[1, 2, 3, 4, 5].map((n) => `<button data-a="palDraftRate" data-v="${n}" aria-pressed="${d.rate === n}">${'★'.repeat(n)}</button>`).join('')}</div>
    <h2>Melhor slide da palestra (+2 pro autor)</h2>
    <div class="stack">${s.slides.map((sl, i) => `<button class="btn${d.best === i ? '' : ' alt'}" data-a="palDraftBest" data-v="${i}" aria-pressed="${d.best === i}" ${sl.by === s.me ? 'disabled' : ''}>${esc(sl.cap)}${sl.by === s.me ? ' (seu)' : ''}</button>`).join('')}</div>`,
    btn('palConfirm', '✅ Confirmar voto', ok ? '' : 'disabled') + force('Encerrar votação'));
}
function palFim() {
  const s = S.st, key = rkey('pf');
  return main('green', key, `<div class="stage tight">${RAYS}<p class="lead tag6">Palestra encerrada!</p>
    <h1 class="big pop">${esc(P(s.speaker).name)}: ${'★'.repeat(s.avg)} (${s.avg}/5)</h1>
    ${s.style ? `<p class="lead">Estilo secreto: <b>${esc(s.style)}</b></p>` : ''}
    ${s.topSlide.length ? `<p class="note mid">🏆 Melhor slide: ${s.topSlide.map((i) => `“${esc(s.slides[i]?.cap)}” (${esc(s.slides[i]?.by ? P(s.slides[i].by).name : 'mesa')})`).join(', ')}</p>` : ''}</div>
    ${prendaCard()}<h2>Placar</h2>${scores()}`, onward(), 'result');
}

/* ---------- 3. FALSO ESPECIALISTA ---------- */
function espArm() {
  const s = S.st, key = rkey('ea');
  if (s.fora) return outside(key);
  const role = s.me === s.spec ? 'spec' : s.me === s.hostE ? 'host' : 'aud';
  if (role !== 'aud') {
    return main('sky', key + role, `${cron()}<p class="lead tag6">${role === 'spec' ? 'Você é o Especialista!' : 'Você é o Entrevistador!'}</p>
      <h1 class="big q">${esc(s.tema)}</h1>
      <p class="lead">${role === 'spec' ? 'A plateia está escolhendo a palavra-armadilha que você vai encaixar na entrevista!' : 'Prepare perguntas sérias e fique atento a qualquer palavra fora do lugar!'}</p>${crowd(inPlay())}`, force('Começar entrevista'));
  }
  return main('pink', key, `${cron()}<h1 class="big q">Escolha a palavra-armadilha!</h1>
    <p class="lead">${esc(P(s.spec).name)} terá que encaixar essa palavra na entrevista sobre “${esc(s.tema)}”.</p>
    <div class="stack">${s.trapOpts.map((w, i) => `<button class="btn${s.myVote === i ? '' : ' alt'}" data-a="espArm" data-v="${i}" aria-pressed="${s.myVote === i}" ${s.myVote !== null ? 'disabled' : ''}>${esc(w)}</button>`).join('')}</div>`, force('Começar entrevista'));
}
function espLive() {
  const s = S.st, key = rkey('el'), isSpec = s.me === s.spec, isHostE = s.me === s.hostE;
  if (s.fora) return outside(key);
  const susNote = s.susCount ? `<p class="note mid">👀 ${s.susCount} pessoa${s.susCount > 1 ? 's' : ''} da plateia apertou Desconfiei!</p>` : '';
  const body = isSpec
    ? `<div class="pena"><small>SUA PALAVRA-ARMADILHA SECRETA</small><b>${esc(s.trap)}</b></div><p class="lead">Encaixe naturalmente durante os 45s sem dar na cara!</p>${susNote}`
    : isHostE
      ? `${s.bombQ ? `<div class="pena"><small>🔥 PERGUNTA BOMBA DA PLATEIA (${esc(P(s.bombQ.by).name)})!</small><b>“${esc(s.bombQ.q)}”</b></div>` : ''}${susNote}
        <h2>Perguntas-guia prontas</h2><ul class="lorotas">${(s.prompts || []).map((q) => `<li>“${esc(q)}”</li>`).join('')}</ul>`
      : `<div class="pena"><small>PALAVRA-ARMADILHA (SEGREDO DA PLATEIA!)</small><b>${esc(s.trap)}</b></div>${susNote}
        <p class="lead">Aposte quem vence (+2 pts se acertar!):</p>
        <div class="sides duel par">
          <button data-a="espBet" data-v="pesca" aria-pressed="${s.myBet === 'pesca'}" ${s.myBet ? 'disabled' : ''}>🎣 Entrevistador pesca</button>
          <button data-a="espBet" data-v="escapa" aria-pressed="${s.myBet === 'escapa'}" ${s.myBet ? 'disabled' : ''}>😎 Especialista escapa</button>
        </div>
        <div class="duo3">
          <button class="btn alt" data-a="espSus" ${s.mySus ? 'disabled' : ''}>${s.mySus ? '👀 Desconfiei!' : '👀 Desconfiei!'}</button>
          <button class="btn alt" data-a="espBomb" ${s.bombQ ? 'disabled' : ''}>${s.bombQ ? '🔥 Bomba lançada!' : '🔥 Pergunta Bomba!'}</button>
        </div>`;
  return main('yellow', key, `${cron()}<p class="lead tag6">🎙️ ${esc(P(s.spec).name)} (Especialista) × ${esc(P(s.hostE).name)} (Entrevistador)</p><h1 class="big q">${esc(s.tema)}</h1>${body}`,
    isHostE || isHost() ? btn('espDone', '🛑 Encerrar entrevista') : `<p class="waiting">Entrevista no ar!</p>`);
}
function espCheck() {
  const s = S.st, key = rkey('ec'), isAud = s.me !== s.spec && s.me !== s.hostE;
  if (s.fora) return outside(key);
  if (!isAud) return main('sky', key + 'w', `${cron()}<h1 class="big q">Conferindo com a plateia…</h1><p class="lead">A plateia está confirmando se a palavra-armadilha foi dita.</p>${crowd(inPlay())}`, force('Seguir para a pesca'));
  return main('yellow', key, `${cron()}<p class="lead tag6">Confirmação da plateia</p><h1 class="big q">Falou “${esc(s.trap)}”?</h1>
    <div class="sides duel par">
      <button data-a="espCheck" data-v="s" aria-pressed="${s.myCheck === 's'}" ${s.myCheck ? 'disabled' : ''}>✅ Sim, falou!</button>
      <button data-a="espCheck" data-v="n" aria-pressed="${s.myCheck === 'n'}" ${s.myCheck ? 'disabled' : ''}>❌ Não falou!</button>
    </div>`, force('Seguir para a pesca'));
}
function espPesca() {
  const s = S.st, key = rkey('ep'), isHostE = s.me === s.hostE;
  if (s.fora) return outside(key);
  return main('sky', key, `${cron()}${isHostE
    ? `<h1 class="big q">Hora da pesca! (8 opções)</h1><p class="lead">Qual destas palavras era a armadilha secreta do Especialista?</p>
      <div class="chips">${s.fishOpts.map((w) => `<button class="chip" data-a="espFish" data-v="${esc(w)}">${esc(w)}</button>`).join('')}</div>`
    : `<h1 class="big q">${esc(P(s.hostE).name)} está pescando…</h1><p class="lead">A palavra secreta era “${esc(s.trap)}”. Será que ele acha entre 8 opções?</p>`}`, force('Encerrar pesca'));
}
function espFim() {
  const s = S.st, key = rkey('ef');
  return main(s.caught ? 'red' : 'green', key, `<div class="stage tight">${RAYS}<p class="lead tag6">A palavra-armadilha era</p>
    <h1 class="big pop">${esc(s.trap)}</h1>
    <p class="lead">${!s.spoke ? '😅 O Especialista NÃO conseguiu falar a palavra! Entrevistador +3!' : s.caught ? '🎣 Pescou em cheio! Entrevistador +3!' : `😎 Disfarçou demais! Entrevistador chutou “${esc(s.fish || 'nada')}”. Especialista +3!`}</p></div>
    ${prendaCard()}<h2>Placar</h2>${scores()}`, onward(), 'result');
}

/* ---------- 4. DUELO DE PÉROLAS (+ PÉROLA DE OURO!) ---------- */
function perResp() {
  const s = S.st, key = rkey('pr');
  if (s.fora) return outside(key);
  const todo = (s.tasks || []).find((t) => !t.ans);
  if (!todo) return main('pink', key + 'ok', `${cron()}<h1 class="big q">Pérolas enviadas!</h1><p class="lead">${missing()}</p>${crowd(inPlay())}`, force('Ir para os duelos'));
  const doneCount = s.tasks.filter((t) => t.ans).length;
  return main('pink', key + todo.k, `${cron()}${s.ouro ? `<p class="note mid">🏆 RODADA FINAL — PÉROLA DE OURO! Todos respondem à mesma pergunta (pontos em DOBRO!)</p>` : ''}
    <p class="lead tag6">${s.ouro ? 'Pérola de Ouro' : `Pergunta ${doneCount + 1} de ${s.tasks.length}`}</p>
    <h1 class="big q">${esc(todo.q)}</h1>
    <form class="form" id="perf" data-f="perAns" data-k="${todo.k}"><label for="pt">Sua resposta</label><input id="pt" maxlength="64" placeholder="Sua resposta mais engraçada…" autocomplete="off"></form>`,
    `<div class="duo3"><button class="btn alt" data-a="perIdea">💡 Ideia</button><button class="btn" form="perf">Enviar</button></div>${force('Ir para os duelos')}`);
}
function perDuelo() {
  const s = S.st, key = rkey('pd') + s.at;
  if (s.fora) return outside(key);
  return main('sky', key, `${cron()}<p class="lead tag6">Duelo ${s.at + 1} de ${s.total}</p>
    <h1 class="big q">${esc(s.q)}</h1>
    ${s.mine ? `<p class="note mid">🤫 Você está neste duelo! Riam junto, mas faça cara de paisagem…</p>` : ''}
    <div class="stack">${s.pair.map((ans, i) => `<button class="btn${s.myVote === i ? '' : ' alt'}" data-a="perVote" data-v="${i}" aria-pressed="${s.myVote === i}" ${s.mine || s.myVote !== null ? 'disabled' : ''}>“${esc(ans)}”</button>`).join('')}</div>`,
    force('Revelar sem esperar'));
}
function perOuroVota() {
  const s = S.st, key = rkey('po');
  if (s.fora) return outside(key);
  return main('yellow', key, `${cron()}<p class="lead tag6">🏆 PÉROLA DE OURO · PONTOS EM DOBRO!</p>
    <h1 class="big q">${esc(s.q)}</h1><p class="lead">Vote na resposta mais genial da mesa (não vale votar na sua)!</p>
    <div class="stack">${(s.ouroList || []).map((item) => `<button class="btn${s.myVote === item.id ? '' : ' alt'}" data-a="perOuroVote" data-v="${item.id}" aria-pressed="${s.myVote === item.id}" ${item.id === s.me || s.myVote !== null ? 'disabled' : ''}>“${esc(item.text)}”${item.id === s.me ? ' (sua)' : ''}</button>`).join('')}</div>`,
    force('Revelar sem esperar'));
}
function perResBody(s) {
  if (s.ouro) {
    return `<p class="lead tag6">🏆 Resultado da Pérola de Ouro!</p><h1 class="big q">${esc(s.q)}</h1>
      <ul class="lorotas">${(s.ouroList || []).map((item) => {
        const v = s.ouroCounts?.[item.id] || 0, win = (s.ouroWin || []).includes(item.id);
        return `<li class="${win ? 'ok' : ''}">“${esc(item.text)}” — <b>${esc(P(item.id).name)}</b> (${v} voto${v === 1 ? '' : 's'}${win ? ' 🏆' : ''})</li>`;
      }).join('')}</ul>`;
  }
  const [a, b] = s.owners, [va, vb] = s.score;
  return `<p class="lead tag6">Duelo ${s.at + 1} de ${s.total}</p><h1 class="big q">${esc(s.q)}</h1>
    ${s.twins ? `<p class="lavada">⚡ MENTES GÊMEAS! (+2 pros dois!)</p>` : s.lavada ? `<p class="lavada">🔥 LAVADA! UNANIMIDADE! (+2!)</p>` : ''}
    <ul class="lorotas">
      <li class="${s.twins || va >= vb ? 'ok' : ''}">“${esc(s.pair[0])}” — <b>${esc(P(a).name)}</b>${s.twins ? ' ⚡' : ` (${va} voto${va === 1 ? '' : 's'})`}</li>
      <li class="${s.twins || vb >= va ? 'ok' : ''}">“${esc(s.pair[1])}” — <b>${esc(P(b).name)}</b>${s.twins ? ' ⚡' : ` (${vb} voto${vb === 1 ? '' : 's'})`}</li>
    </ul>`;
}
function perRes() {
  const s = S.st, key = rkey('pe') + s.at;
  return main('yellow', key, `${cron()}${perResBody(s)}`, isHost() ? btn('next', 'Próximo duelo →') : `<p class="waiting">Próximo duelo em instantes…</p>`);
}
function perFim() {
  const s = S.st, key = rkey('px');
  return main('green', key, `${perResBody(s)}${prendaCard()}<h2>Placar</h2>${scores()}`, onward(), 'result');
}

/* ---------- 5. MÍMICA DO CAOS & RÁDIO CAOS ---------- */
function mimCena() {
  const s = S.st, key = rkey('mc'), firstId = s.actor || s.chain[0], isMe = firstId === s.me, radio = s.modo === 'radio';
  if (s.fora) return outside(key);
  if (isMe) {
    return main('yellow', key + 'me', `${cron()}<p class="lead tag6">${radio ? '🎙️ Rádio Caos — Só você vê!' : 'Sua cena secreta (só você vê!)'}</p>
      <h1 class="big q">${esc(s.cena)}</h1>
      <p class="lead">${radio ? 'Você terá 20s para fazer SÓ EFEITOS SONOROS enquanto a mesa chuta no celular!' : 'Faça a mímica só para a próxima pessoa da fila!'}</p>`,
      `<div class="duo3">${!s.swapped ? '<button class="btn alt" data-a="mimSwap">🔄 Trocar</button>' : ''}<button class="btn" data-a="mimGo">${radio ? '🎙️ Começar sons!' : 'Vamos começar!'}</button></div>`);
  }
  return main('sky', key + 'w', `${cron()}<h1 class="big q">${esc(P(firstId).name)} está lendo a cena…</h1>
    <p class="lead">${radio ? '🔊 Feche os olhos e prepare os ouvidos para o Rádio Caos!' : 'Prepare-se: quando não for sua vez, vire de costas!'}</p>`, force('Seguir sem esperar'));
}
function mimPassa() {
  const s = S.st, key = rkey('mp') + s.at;
  if (s.fora) return outside(key);
  const myIdx = s.chain.indexOf(s.me), already = myIdx >= 0 && myIdx < s.at, judge = !s.chain.includes(s.me);
  if (s.cur === s.me) {
    return main('yellow', key + 'c', `${cron()}<p class="lead tag6">Sua vez de passar! (${s.at + 1}/${s.chain.length - 1})</p>
      <h1 class="big q">Mostre só para ${esc(P(s.nextP).name)}</h1>
      ${s.cena ? `<p class="note mid">Cena: <b>${esc(s.cena)}</b></p>` : ''}`, btn('mimGo', '🎬 Valendo agora (15s)!'));
  }
  if (s.nextP === s.me) {
    return main('green', key + 'n', `${cron()}<p class="lead tag6">👀 Olhe bem!</p><h1 class="big q">${esc(P(s.cur).name)} vai fazer para você!</h1><p class="lead">Preste atenção porque você vai passar adiante.</p>`, force('Iniciar agora'));
  }
  if (already || judge) {
    return main('sky', key + 'a', `${cron()}<p class="lead tag6">${judge ? '🍿 Plateia / Juiz Neutro' : '🍿 Já passou sua vez!'}</p><h1 class="big q">Assista em silêncio!</h1><p class="lead">${esc(P(s.cur).name)} → ${esc(P(s.nextP).name)} (sem dar spoiler!)</p>`, force('Iniciar agora'));
  }
  return main('red', key + 'b', `${cron()}<p class="lead tag6">🙈 VIRE DE COSTAS!</p><h1 class="big q">${esc(P(s.cur).name)} → ${esc(P(s.nextP).name)}</h1><p class="lead">Não olhe ainda! Sua vez já está chegando.</p>`, force('Iniciar agora'));
}
function mimAtua() {
  const s = S.st, key = rkey('ma') + s.at, radio = s.modo === 'radio';
  if (s.fora) return outside(key);
  if (radio) {
    const isMe = s.actor === s.me;
    return main('yellow', key + 'r', `${cron()}<p class="lead tag6">🎙️ RÁDIO CAOS NO AR!</p>
      <h1 class="big q">${isMe ? esc(s.cena) : `${esc(P(s.actor).name)} está fazendo os sons!`}</h1>
      <p class="lead">${isMe ? 'Faça só barulhos e efeitos sonoros — sem falar palavras!' : '🔊 TODO MUNDO DE OLHOS FECHADOS! Escute bem para chutar já já!'}</p>`,
      isMe ? btn('mimGo', '✅ Terminei os sons!') : force('Ir para os chutes'));
  }
  const myIdx = s.chain.indexOf(s.me), already = myIdx >= 0 && myIdx < s.at, judge = !s.chain.includes(s.me);
  const tone = s.cur === s.me ? 'yellow' : s.nextP === s.me ? 'green' : (already || judge) ? 'sky' : 'red';
  return main(tone, key, `${cron()}<p class="lead tag6">🎭 Só mímica! Sem som!</p>
    <h1 class="big q">${s.cur === s.me ? `Faça para ${esc(P(s.nextP).name)}!` : s.nextP === s.me ? `Preste atenção em ${esc(P(s.cur).name)}!` : (already || judge) ? '🍿 Assista em silêncio!' : '🙈 Continue de costas!'}</h1>
    ${s.cur === s.me && s.cena ? `<p class="note mid">${esc(s.cena)}</p>` : ''}`,
    s.cur === s.me ? btn('mimGo', '✅ Pronto, já entendeu!') : force('Passar adiante'));
}
function mimChute() {
  const s = S.st, key = rkey('mh');
  if (s.fora) return outside(key);
  if (s.modo === 'radio') {
    if (s.actor === s.me) return main('sky', key + 'a', `${cron()}<h1 class="big q">A mesa está chutando!</h1><p class="lead">${missing()}</p>${crowd(inPlay())}`, force('Ir para votação'));
    if (s.myGuess) return main('green', key + 'ok', `${cron()}<h1 class="big q">Chute enviado!</h1><p class="lead">Você chutou: “${esc(s.myGuess)}”. ${missing()}</p>${crowd(inPlay())}`, force('Ir para votação'));
    return main('sky', key, `${cron()}<h1 class="big q">O que você ouviu?</h1><p class="lead">Escreva o que acha que era a cena do Rádio Caos!</p>
      <form class="form" id="mf" data-f="mimGuess"><label for="mt">Seu chute</label><input id="mt" maxlength="64" placeholder="Ex: Um gato derrubando um copo…" autocomplete="off"></form>`,
      '<button class="btn" form="mf">Enviar chute</button>' + force('Ir para votação'));
  }
  if (s.lastP !== s.me) return main('sky', key + 'w', `${cron()}<h1 class="big q">${esc(P(s.lastP).name)} vai chutar!</h1><p class="lead">Todo mundo pode virar de volta agora e rir junto!</p>`, force('Seguir sem esperar'));
  return main('yellow', key, `${cron()}<h1 class="big q">Hora da verdade!</h1><p class="lead">Pelo que você viu, o que acha que era a cena original?</p>
    <form class="form" id="mf" data-f="mimGuess"><label for="mt">Seu chute</label><input id="mt" maxlength="64" placeholder="Ex: Um ninja abrindo salgadinho…" autocomplete="off"></form>`,
    '<button class="btn" form="mf">Chutar!</button>');
}
function mimVota() {
  const s = S.st, key = rkey('mv');
  if (s.fora) return outside(key);
  if (s.modo === 'radio') {
    if (s.actor === s.me || s.myStar) return main('pink', key + 'ok', `${cron()}<h1 class="big q">${s.actor === s.me ? 'A mesa está votando!' : 'Voto enviado!'}</h1><p class="lead">Cena: “${esc(s.cena)}”. ${missing()}</p>${crowd(inPlay())}`, force('Revelar resultado'));
    return main('pink', key, `${cron()}<p class="lead tag6">A cena do Rádio Caos era:</p><h1 class="big q">${esc(s.cena)}</h1>
      <p class="lead">Qual chute chegou mais perto (ou foi mais hilário)? (+3 pts)</p>
      <div class="stack">${(s.guessList || []).map((g) => `<button class="btn alt" data-a="mimRadioVote" data-v="${g.id}" ${g.id === s.me ? 'disabled' : ''}>“${esc(g.text)}”${g.id === s.me ? ' (seu)' : ''}</button>`).join('')}</div>`, force('Revelar resultado'));
  }
  const judges = s.judges || [], isJudge = !judges.length || judges.includes(s.me);
  if ((!isJudge || !!s.myHit) && !!s.myStar) return main('pink', key + 'ok', `${cron()}<h1 class="big q">Voto confirmado!</h1><p class="lead">${missing()}</p>${crowd(inPlay())}`, force('Revelar resultado'));
  if (!S.mimDraft || S.mimDraft.k !== key) S.mimDraft = { k: key, hit: s.myHit, star: s.myStar };
  const d = S.mimDraft, ok = (!isJudge || !!d.hit) && !!d.star;
  return main('pink', key, `${cron()}<p class="lead tag6">Começou assim:</p><h1 class="big q">${esc(s.cena)}</h1>
    <div class="pena"><small>E terminou assim (${esc(P(s.lastP).name)}):</small><b>“${esc(s.guess)}”</b></div>
    <p class="note mid">Corrente: ${s.chain.map((i) => esc(P(i).name)).join(' → ')}</p>
    ${isJudge ? `<h2>${judges.length ? 'Você é Juiz Neutro! Chegou perto?' : 'A corrente chegou perto? (+2)'}</h2>
      <div class="sides duel par">
        <button data-a="mimDraftHit" data-v="s" aria-pressed="${d.hit === 's'}">😂 Sim, perto!</button>
        <button data-a="mimDraftHit" data-v="n" aria-pressed="${d.hit === 'n'}">💀 Viajou demais!</button>
      </div>` : `<p class="note mid">A plateia neutra está julgando se chegou perto!</p>`}
    <h2>Melhor Ator da rodada (+2)</h2>
    <div class="chips">${s.chain.filter((i) => i !== s.me).map((i) => `<button class="chip" data-a="mimDraftStar" data-v="${i}" aria-pressed="${d.star === i}">${esc(P(i).name)}</button>`).join('')}</div>`,
    btn('mimConfirm', '✅ Confirmar voto', ok ? '' : 'disabled') + force('Revelar resultado'));
}
function mimFim() {
  const s = S.st, key = rkey('mx');
  return main(s.hit ? 'green' : 'red', key, `<div class="stage tight">${s.hit ? RAYS : ''}<p class="lead tag6">${s.modo === 'radio' ? '🎙️ Rádio Caos' : 'Mímica do Caos'}</p>
    <h1 class="big pop">${esc(s.cena)}</h1>
    ${s.modo === 'radio'
      ? `<p class="lead">🏆 Melhor chute: ${s.best.map((i) => esc(P(i).name)).join(', ') || 'ninguém'}</p>`
      : `<p class="lead">Virou: “${esc(s.guess)}” — ${s.hit ? 'Chegou perto! (+2)' : 'Perdeu tudo no caminho!'}</p>
         ${s.best.length ? `<p class="note mid">🏆 Melhor Ator: ${s.best.map((i) => esc(P(i).name)).join(', ')}</p>` : ''}`}</div>
    ${prendaCard()}<h2>Placar</h2>${scores()}`, onward(), 'result');
}

/* ---------- Registro de telas, ações e formulários (contrato real de app.js: A[a](d, b) e F[f](form)) ---------- */
Object.assign(NEW_SCREENS, {
  det_vez: detVez, det_refuta: detRefuta, det_mostra: detMostra, det_fim: detFim,
  pal_prep: palPrep, pal_show: palShow, pal_vota: palVota, pal_fim: palFim,
  esp_arm: espArm, esp_live: espLive, esp_check: espCheck, esp_pesca: espPesca, esp_fim: espFim,
  per_resp: perResp, per_duelo: perDuelo, per_ouro_vota: perOuroVota, per_res: perRes, per_fim: perFim,
  mim_cena: mimCena, mim_passa: mimPassa, mim_atua: mimAtua, mim_chute: mimChute, mim_vota: mimVota, mim_fim: mimFim,
});

Object.assign(NEW_ACTS, {
  detMark(d) { buzz(8); const dm = detMarks(), c = d.v; dm.m[c] = dm.m[c] === 'x' ? 's' : dm.m[c] === 's' ? '' : 'x'; },
  detPick(d) { buzz(10); const dm = detMarks(); dm.pick[d.k] = d.v; },
  detAsk() { const p = detMarks().pick; buzz(16); tell({ t: 'detAsk', s: p.s, c: p.c, a: p.a }); },
  detAccuse() { const p = detMarks().pick; buzz(24); tell({ t: 'detAccuse', s: p.s, c: p.c, a: p.a }); },
  detAccuseAsk() { const [s, c, a] = S.st.ask?.trio || []; if (s && c && a) { buzz(24); tell({ t: 'detAccuse', s, c, a }); } },
  detShow(d) { buzz(16); tell({ t: 'detShow', card: d.v }); },
  detAlibi() { buzz(12); tell({ t: 'detAlibi' }); },
  detNext() { buzz(12); tell({ t: 'detNext' }); },
  palStyle(d) { buzz(12); tell({ t: 'palStyle', style: d.v }); },
  palArt(d) { buzz(10); S.palArt = { k: rkey('pp'), a: d.v }; },
  palArt2(d) { buzz(10); S.palArt2 = { k: rkey('pp'), a: d.v }; },
  palIdea() {
    buzz(10);
    const role = S.st.role || 'prova', list = S.st.ideas || [];
    const pickI = () => { if (!list.length) return 'Confia no processo'; if (S.palIdea === undefined) S.palIdea = Math.floor(Math.random() * list.length); return list[S.palIdea++ % list.length]; };
    const set = (id, v) => { const el = $('#' + id); if (el) el.value = v; };
    if (role === 'capa') { set('p_t1', pickI().slice(0, 46)); set('p_t2', pickI().slice(0, 56)); }
    else if (role === 'grafico') { set('p_t1', pickI().slice(0, 46)); set('p_b1', 'Preguiça'); set('p_b2', 'Café frio'); set('p_b3', 'Milagre'); }
    else if (role === 'antes_depois') { set('p_t1', pickI().slice(0, 34)); set('p_t2', pickI().slice(0, 34)); }
    else if (role === 'depoimento') { set('p_t1', pickI()); set('p_t2', 'Cachorro Caramelo, PhD'); }
    else if (role === 'passos') { set('p_b1', pickI().slice(0, 36)); set('p_b2', pickI().slice(0, 36)); set('p_b3', 'Lucro imediato!'); }
    else set('pc', pickI());
  },
  palNext() { buzz(12); tell({ t: 'palNext' }); },
  palDraftRate(d) { buzz(10); if (S.palDraft) S.palDraft.rate = Number(d.v); },
  palDraftBest(d) { buzz(10); if (S.palDraft) S.palDraft.best = Number(d.v); },
  palConfirm() { const d = S.palDraft; if (d && d.rate !== null && d.best !== null) { buzz(16); tell({ t: 'palVote', rate: d.rate, best: d.best }); } },
  espArm(d) { buzz(14); tell({ t: 'espArm', v: Number(d.v) }); },
  espBet(d) { buzz(14); tell({ t: 'espBet', bet: d.v }); },
  espSus() { buzz(18); tell({ t: 'espBet', sus: true }); },
  espBomb() { buzz(20); tell({ t: 'espBet', bomb: true }); },
  espDone() { buzz(16); tell({ t: 'espDone' }); },
  espCheck(d) { buzz(14); tell({ t: 'espCheck', v: d.v }); },
  espFish(d) { buzz(18); tell({ t: 'espFish', w: d.v }); },
  perIdea() { buzz(10); const list = S.st.ideas || []; if (!list.length) return; if (S.perIdea === undefined) S.perIdea = Math.floor(Math.random() * list.length); const el = $('#pt'); if (el) el.value = list[S.perIdea++ % list.length]; },
  perVote(d) { buzz(14); tell({ t: 'perVote', v: Number(d.v) }); },
  perOuroVote(d) { buzz(14); tell({ t: 'perVote', id: d.v }); },
  mimSwap() { buzz(12); tell({ t: 'mimSwap' }); },
  mimGo() { buzz(16); tell({ t: 'mimGo' }); },
  mimRadioVote(d) { buzz(14); tell({ t: 'mimVote', star: d.v }); },
  mimDraftHit(d) { buzz(10); if (S.mimDraft) S.mimDraft.hit = d.v; },
  mimDraftStar(d) { buzz(10); if (S.mimDraft) S.mimDraft.star = d.v; },
  mimConfirm() { const d = S.mimDraft; if (d && d.star) { buzz(16); tell({ t: 'mimVote', hit: d.hit, star: d.star }); } },
});

NEW_FORMS.palSlide = (f) => {
  const role = f.dataset.role || 'prova', val = (id) => ($('#' + id, f)?.value || '').trim();
  const key = rkey('pp'), a = S.palArt?.k === key ? S.palArt.a : S.st.opts[0], a2 = S.palArt2?.k === key ? S.palArt2.a : (S.st.opts[1] || S.st.opts[0]);
  if (role === 'capa') { const t1 = val('p_t1'), t2 = val('p_t2'); if (!t1) return need($('#p_t1', f), 'Escreva o título.'); tell({ t: 'palSlide', t1, t2 }); return; }
  if (role === 'grafico') { const t1 = val('p_t1'), b1 = val('p_b1'), b2 = val('p_b2'), b3 = val('p_b3'); if (!t1 || !b1 || !b2) return need($('#p_t1', f), 'Preencha o título e 2 barras.'); tell({ t: 'palSlide', t1, b1, b2, b3 }); return; }
  if (role === 'antes_depois') { const t1 = val('p_t1'), t2 = val('p_t2'); if (!t1 || !t2) return need($('#p_t1', f), 'Escreva ANTES e DEPOIS.'); tell({ t: 'palSlide', art: a, art2: a2, t1, t2 }); return; }
  if (role === 'depoimento') { const t1 = val('p_t1'), t2 = val('p_t2'); if (!t1) return need($('#p_t1', f), 'Escreva a frase.'); tell({ t: 'palSlide', t1, t2 }); return; }
  if (role === 'passos') { const b1 = val('p_b1'), b2 = val('p_b2'), b3 = val('p_b3'); if (!b1 || !b2) return need($('#p_b1', f), 'Escreva pelo menos 2 passos.'); tell({ t: 'palSlide', b1, b2, b3 }); return; }
  const el = $('#pc', f), cap = el.value.trim(); if (!cap) return need(el, 'Escreva a legenda do slide.'); el.blur(); tell({ t: 'palSlide', art: a, cap });
};
NEW_FORMS.perAns = (f) => { const el = $('#pt', f), text = el.value.trim(); if (!text) return need(el, 'Escreva sua resposta.'); el.blur(); tell({ t: 'perAns', k: Number(f.dataset.k), text }); };
NEW_FORMS.mimGuess = (f) => { const el = $('#mt', f), text = el.value.trim(); if (!text) return need(el, 'Escreva o que acha que era.'); el.blur(); tell({ t: 'mimGuess', text }); };

/* ---------- Tutoriais animados dos 5 novos jogos (com auto-fit para NUNCA vazar do balão!) ---------- */
const fFit = (t, w, max = 23) => Math.min(max, Math.max(14, Math.floor((w - 26) / (Math.max(1, [...String(t)].length) * 0.62))));
const fCard = (cx, y, w, t, c = '#fff', ink = INK) => {
  const fs = fFit(t, w, 23);
  return tBox(cx - w / 2, y, w, 44, c) + tText(t, cx, Math.round(y + 22 + fs * 0.36), fs, ink);
};
const fSay = (cx, y, w, t, tip = cx, c = '#fff') => {
  const fs = fFit(t, w, 22);
  return `${tBox(cx - w / 2, y, w, 48, c, 20)}<path d="M${tip - 10} ${y + 46}l10 16 10-16" fill="${c}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>${tText(t, cx, Math.round(y + 24 + fs * 0.36), fs)}`;
};
Object.assign(NEW_TUT, {
  detetive: (c) => [
    ['sky', 'Três cartas do crime ficam escondidas no envelope.', `${tPop(200, tBox(50, 20, 220, 120, '#d3222a', 16) + tText('?', 160, 102, 68, '#ffc83d'))}${tRow(c)}`],
    ['yellow', 'Na sua vez, dê um palpite: quem, onde e arma.', `${tDoll(c[0], 10, 148, 120)}${tPop(350, fSay(184, 34, 248, 'Tio do Pavê na', 80))}${tPop(950, fCard(184, 108, 248, 'Cozinha · Panetone', '#ffc83d'))}${tDoll(c[1], 196, 174, 106)}`],
    ['pink', 'Quem tiver uma carta mostra só pra você e inventa álibi!', `${tDoll(c[1], 196, 150, 114)}${tDoll(c[0], 10, 150, 114)}${tFly(500, 90, 0, fCard(160, 76, 180, 'Panetone!', '#fff'))}${tPop(1300, fSay(196, 8, 220, 'Tava comigo!', 240))}`],
    ['green', 'Matou a charada? Acuse o crime e vença!', `${tG('thop', 400, tDoll(c[0], 96, 92, 128))}${tPop(900, fCard(160, 20, 248, 'Caso encerrado!', '#ffc83d'))}${tPop(1500, tPts(256, 130, '+4'))}`],
  ],
  palestra: (c) => [
    ['yellow', 'O Palestrante escolhe um estilo. Os outros editam partes da palestra!', `${tDoll(c[0], 14, 140, 120)}${tPop(300, fCard(200, 24, 216, 'Tema maluco', '#fff'))}${[1, 2, 3].map((k, i) => tDoll(c[k], 140 + i * 56, 214, 64)).join('')}${tPop(900, fCard(212, 136, 196, 'Capa · Gráfico!', '#ff9dba'))}`],
    ['red', 'Todos os slides caem na ordem sem aviso!', `${tPop(250, tBox(32, 10, 256, 126, '#fff', 14) + tText('Pato de terno', 160, 62, 23) + tText('comprova tudo!', 160, 102, 21, '#d3222a'))}${tDoll(c[0], 104, 156, 112)}`],
    ['sky', 'Ele improvisa no estilo secreto como se fosse sério!', `${tDoll(c[0], 16, 150, 120)}${tPop(400, fSay(182, 46, 256, 'Como mostra o pato…', 84))}${[1, 2, 3].map((k, i) => tG('thop', 1100 + i * 200, tDoll(c[k], 146 + i * 56, 214, 62))).join('')}`],
    ['green', 'A mesa dá nota e escolhe o melhor slide!', `${tPop(200, fCard(160, 24, 210, '★★★★★ 5', '#ffc83d'))}${tRow(c)}${tPop(1100, tPts(TX[0] + 18, 218, '+5'))}${tPop(1500, tPts(TX[2] + 18, 218, '+2'))}`],
  ],
  especialista: (c) => [
    ['pink', 'A plateia escolhe uma palavra-armadilha secreta.', `${tPop(250, fCard(160, 18, 240, 'Sogra · Cimento', '#fff'))}${tPop(900, fCard(160, 86, 184, 'CIMENTO!', '#ffc83d'))}${tRow(c)}`],
    ['sky', 'O Especialista encaixa na entrevista enquanto a plateia aposta!', `${tDoll(c[0], 10, 150, 116)}${tDoll(c[1], 190, 150, 116)}${tPop(400, fSay(118, 56, 216, 'Tipo cimento…', 68))}${tPop(1300, fSay(236, 6, 144, '👀 Ops!', 248))}`],
    ['yellow', 'No fim, o Entrevistador pesca entre 8 opções!', `${tDoll(c[1], 100, 160, 116)}${['Pagode', 'Cimento', 'Boleto'].map((w, i) => tG(i === 1 ? 'tpress' : '', 800, tBox(36, 4 + i * 48, 248, 42, i === 1 ? '#ffc83d' : '#fff', 12) + tText(w, 160, 33 + i * 48, 22))).join('')}`],
    ['green', 'Pescou ou disfarçou bem? Leva +3 (e +2 na aposta)!', `${tG('thop', 400, tDoll(c[0], 100, 96, 120))}${tPop(900, fCard(160, 20, 230, 'Disfarçou bem!', '#ffc83d'))}${tPop(1400, tPts(248, 120, '+3'))}`],
  ],
  perolas: (c) => [
    ['pink', 'Duas pessoas respondem à mesma pergunta em segredo.', `${tPop(250, tBox(10, 16, 300, 108, '#fff', 18) + tText('Pior coisa para', 160, 58, 23) + tText('ouvir do dentista', 160, 94, 23))}${c.map((p, i) => tG('thop', 1400 + i * 180, tDoll(p, TX[i] - 36, 208, 72))).join('')}`],
    ['sky', 'As respostas duelam frente a frente (e na final: Pérola de Ouro!).', `${tFly(200, -160, 0, tBox(8, 20, 144, 130, '#ffc83d', 18) + tText('“Ops!”', 80, 94, 26))}${tFly(500, 160, 0, tBox(168, 20, 144, 130, '#ff9dba', 18) + tText('“Era o outro”', 240, 92, 18))}${tRow(c, 216)}`],
    ['green', 'A mesa vota! Unanimidade dá bônus de LAVADA!', `${tPop(200, fCard(160, 16, 236, '🔥 LAVADA!', '#ffc83d'))}${tG('thop', 600, tDoll(c[1], 100, 96, 120))}${tPop(1200, tPts(250, 130, '+5'))}`],
  ],
  mimica: (c) => [
    ['yellow', 'Só a primeira pessoa vê a cena (ou faz o Rádio Caos!).', `${tDoll(c[0], 100, 136, 124)}${tPop(300, fCard(160, 28, 260, 'Padre x Barata', '#ffc83d'))}`],
    ['red', 'Passe em 15s! Quem já atuou assiste em silêncio.', `${tDoll(c[0], 16, 140, 116)}${tG('thop', 500, tDoll(c[1], 188, 140, 116))}${tPop(300, fCard(160, 24, 240, '🍿 Só 1 olha!', '#ff9dba'))}`],
    ['sky', 'O último da corrente chuta o que acha que era.', `${tDoll(c[3], 100, 148, 120)}${tPop(500, fSay(160, 44, 268, 'Ninja no banho?!', 160))}`],
    ['green', 'A tela revela como começou e no que virou!', `${tPop(200, fCard(160, 20, 256, 'Padre x Barata', '#fff'))}${tArrow(160, 96, 180)}${tPop(800, fCard(160, 134, 256, 'Ninja no banho!', '#ffc83d'))}${tRow(c, 222)}`],
  ],
});
