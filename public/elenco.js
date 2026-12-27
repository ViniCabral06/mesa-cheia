'use strict';
/* Casarão do Mostarda: os seis suspeitos, a vítima, as armas e o tabuleiro. Tudo desenhado aqui, em SVG.
   suspeito(id, humor): humor = '' | 'desc' (desconfiado) | 'susto' | 'culpa' */
const CI = '#0f2e26', cs = (w = 4) => `stroke="${CI}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const olhos = (x, y, d, h, r = 7) => { // par de olhos com pálpebra conforme o humor
  const L = x - d / 2, R = x + d / 2, big = h === 'susto' ? r + 3 : r, px = h === 'desc' ? 3 : h === 'culpa' ? -3 : 0, py = h === 'culpa' ? 2 : 0;
  const um = (c, s) => `<g class="olho"><circle cx="${c}" cy="${y}" r="${big}" fill="#fff" ${cs(3)}/><circle class="pup" cx="${c + px}" cy="${y + py}" r="${h === 'susto' ? 2.4 : 3.6}" fill="${CI}"/>${h === 'desc' ? `<path d="M${c - big - 1} ${y - 3}h${big * 2 + 2}" ${cs(4)}/>` : ''}</g>${h === 'culpa' ? `<path d="M${c - 7} ${y - big - 3 - s * 3}l14 ${s * 6}" fill="none" ${cs(3.5)}/>` : h === 'susto' ? `<path d="M${c - 6} ${y - big - 6}q6-5 12 0" fill="none" ${cs(3)}/>` : ''}`;
  return um(L, 1) + um(R, -1);
};
const boca = (x, y, h, w = 9) => h === 'susto' ? `<ellipse cx="${x}" cy="${y + 3}" rx="6" ry="8" fill="${CI}"/>` : h === 'desc' ? `<path d="M${x - w} ${y + 2}h${w * 1.6}" fill="none" ${cs(3.5)}/>` : h === 'culpa' ? `<path d="M${x - w} ${y + 3}q${w / 2}-6 ${w} 0t${w} 0" fill="none" ${cs(3.5)}/>` : `<path d="M${x - w} ${y}q${w} ${w} ${w * 2} 0" fill="none" ${cs(3.5)}/>`;
const suor = (x, y) => `<path class="gota" d="M${x} ${y}q-7 10 0 13q7-3 0-13z" fill="#8fd3f5" ${cs(2.5)}/>`;
const perna = (a, b, y) => `<path d="M${a} ${y}v10h-7M${b} ${y}v10h7" fill="none" ${cs(4.500)}/>`;
const SUSPEITO = {
  ketchup: { nome: 'Dona Ketchup', curto: 'Ketchup', papel: 'viúva pela quinta vez', cor: '#d3202a', g: 'f', fala: 'Eu só choro molho!', d: (h) => `${perna(48, 72, 126)}
    <path d="M52 34l3-22h10l3 22z" fill="#fff" ${cs()}/><path d="M40 52q0-18 20-18t20 18l6 14v52q0 10-10 10H44q-10 0-10-10V66z" fill="#d3202a" ${cs()}/>
    <path d="M36 32q24-16 48 0l-4 10q-20-9-40 0z" fill="${CI}" ${cs()}/><path class="veu" d="M40 41q20-9 40 0v24q-20 8-40 0z" fill="${CI}" opacity=".22"/><circle cx="78" cy="29" r="6" fill="#ff9dba" ${cs(3)}/>
    ${olhos(60, 62, 22, h)}<path d="M41 55l-5-4M79 55l5-4" ${cs(3)}/>${boca(60, 78, h, 7)}
    ${[40, 47, 54, 61, 68, 75, 81].map((x, i) => `<circle cx="${x - 0.5}" cy="${92 + [0, 4, 6, 7, 6, 4, 0][i]}" r="4" fill="#fff" ${cs(2)}/>`).join('')}
    <path d="M34 80q-14 6-10 22M86 80q14 4 12-12" fill="none" ${cs()}/><path d="M94 66l12-6-2 14z" fill="#fff" ${cs(3)}/>` },
  maionese: { nome: 'Conde Maionese', curto: 'Maionese', papel: 'rico, mas vence amanhã', cor: '#fff1c9', g: 'm', fala: 'Sou de família fina.', d: (h) => `${perna(46, 74, 126)}
    <path d="M24 60q0-12 12-12h48q12 0 12 12v54q0 14-14 14H38q-14 0-14-14z" fill="#fff1c9" ${cs()}/><rect x="28" y="32" width="64" height="17" rx="5" fill="#3f8fd6" ${cs()}/><path d="M38 33v15M49 33v15M60 33v15M71 33v15M82 33v15" ${cs(2)} opacity=".5"/>
    <path d="M42 32V12h36v20z" fill="${CI}" ${cs()}/><path d="M42 25h36" stroke="#ffc83d" stroke-width="5"/>
    ${olhos(60, 68, 28, h)}<circle cx="74" cy="68" r="12" fill="none" stroke="#ffc83d" stroke-width="4"/><path d="M85 73q5 14 0 24" fill="none" stroke="#ffc83d" stroke-width="3"/>
    <path class="bigode" d="M60 84q-6-7-15-3-6 3-10-2 1 12 13 11 9 0 12-5 3 5 12 5 12 1 13-11-4 5-10 2-9-4-15 3z" fill="#7a4a25" ${cs(3)}/>${h === 'susto' ? boca(60, 94, h) : ''}
    <path d="M60 108l-14-8v16zM60 108l14-8v16z" fill="#d3202a" ${cs(3)}/><path d="M24 86q-14 2-12 18M96 86q12 6 8 20" fill="none" ${cs()}/>` },
  picles: { nome: 'Picles, o Mordomo', curto: 'Picles', papel: 'azedo desde pequeno', cor: '#4fae5a', g: 'm', fala: 'O jantar esfriou, senhor.', d: (h) => `${perna(50, 70, 126)}
    <path d="M44 122Q28 70 44 26q10-20 28-10 14 10 10 36-4 24 0 50 2 18-8 24-20 8-30-4z" fill="#4fae5a" ${cs()}/>
    ${[[44, 98], [52, 24], [76, 78], [42, 74], [70, 20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.500" fill="#8fd86f" ${cs(2)}/>`).join('')}
    ${olhos(60, 46, 20, h, 6.5)}<path d="M50 34q-4-4-9-2M70 34q4-4 9-2" fill="none" ${cs(3)}/>${boca(60, 62, h, 7)}
    <path d="M38 78q20 12 44 0l1 26q-2 20-8 22-22 7-31-4-4-12-6-24z" fill="${CI}"/><path d="M50 83l10 20 11-19z" fill="#fff" ${cs(2.5)}/><path d="M61 84l-10-6v12zM61 84l10-6v12z" fill="#ffc83d" ${cs(2.5)}/>
    <path d="M38 88q-14 4-20-10M84 88q12 8 4 22" fill="none" ${cs()}/><path d="M4 77h30" ${cs(5)}/><path d="M8 74q11-20 22 0z" fill="#cfe3ee" ${cs(3)}/><circle cx="19" cy="61" r="3" fill="#ffc83d" ${cs(2)}/>` },
  cebola: { nome: 'Cebola Diva', curto: 'Cebola', papel: 'faz a plateia chorar', cor: '#e58ad0', g: 'f', fala: 'Meu público me espera!', d: (h) => `${perna(50, 70, 126)}
    <path class="broto" d="M58 42Q42 26 46 6q14 10 14 26Q62 12 78 4q4 20-14 38z" fill="#7ccb5c" ${cs()}/>
    <path d="M60 36q8 12 26 22 16 14 12 38-4 30-38 32-34-2-38-32-4-24 12-38 18-10 26-22z" fill="#e58ad0" ${cs()}/><path d="M60 38q-34 40-14 88M60 38q34 40 14 88" fill="none" stroke="#b8559f" stroke-width="3"/>
    ${olhos(60, 80, 30, h, 8)}${h === 'susto' ? '' : '<path d="M34 72l-7-5M37 67l-5-7M86 72l7-5M83 67l5-7" ' + cs(3) + '/>'}
    <path d="M50 100q10-7 20 0-10 ${h === 'susto' ? 18 : 9}-20 0z" fill="#d3202a" ${cs(3)}/><path class="gota" d="M41 92q-6 9 0 12 6-3 0-12z" fill="#8fd3f5" ${cs(2)}/>
    <path d="M22 96Q8 96 10 80M98 92q14-2 10-20" fill="none" ${cs()}/><path d="M104 72l-3-16 12-2 1 17z" fill="${CI}" ${cs(3)}/><circle cx="107" cy="50" r="8" fill="#ffc83d" ${cs(3)}/>` },
  queijo: { nome: 'Doutor Queijo', curto: 'Queijo', papel: 'álibi cheio de furos', cor: '#ff9f2e', g: 'm', fala: 'Fale com meu advogado.', d: (h) => `${perna(44, 78, 126)}
    <path d="M14 62L92 24q14 12 14 38z" fill="#ffcf6b" ${cs()}/><path d="M14 62h92v66H14z" fill="#ff9f2e" ${cs()}/>
    ${[[28, 112, 9], [92, 82, 8], [94, 114, 6], [72, 46, 6], [54, 53, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#d9761a" ${cs(3)}/>`).join('')}
    ${h ? olhos(58, 82, 28, h, 8) : `<path d="M32 74h52v6q-2 14-13 14-10 0-12-12-2 12-13 12-12 0-14-14z" fill="${CI}" ${cs()}/><path class="brilho" d="M40 80l5 6M66 80l5 6" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`}
    ${boca(58, 104, h, 10)}${h ? '' : '<path d="M64 109h5v-4" stroke="#fff" stroke-width="3" fill="none"/>'}
    <path d="M36 116q22 14 44 0" fill="none" stroke="#ffc83d" stroke-width="5" stroke-dasharray="5 3"/><path d="M14 90Q2 96 6 110M106 90q10 8 4 20" fill="none" ${cs()}/><path d="M103 108h14v14h-14z" fill="#7a4a25" ${cs(3)}/>` },
  sal: { nome: 'Seu Sal', curto: 'Seu Sal', papel: 'vigia que dorme em serviço', cor: '#5bb7ec', g: 'm', fala: 'Eu tava de olho. Fechado.', d: (h) => `${perna(48, 72, 126)}
    <path d="M36 52h48l10 66q1 10-9 10H35q-10 0-9-10z" fill="#d6f0ff" ${cs()}/><path d="M29 98q15-8 31 0t31-1l3 21q1 10-9 10H35q-10 0-9-10z" fill="#fff" ${cs(3)}/>
    <path d="M34 52q0-24 26-24t26 24z" fill="#b9c7ce" ${cs()}/>${[[50, 42], [60, 38], [70, 42]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.500" fill="${CI}"/>`).join('')}
    <path d="M30 30q4-20 30-20t30 20z" fill="#2f6fb3" ${cs()}/><path d="M26 31h68" ${cs(6)}/><circle cx="60" cy="20" r="6" fill="#ffc83d" ${cs(3)}/>
    ${olhos(60, 68, 24, h)}${h ? '' : `<path class="sono" d="M39 65q9-7 18 0zM63 65q9-7 18 0z" fill="#b9c7ce" ${cs(3)}/>`}${boca(60, 84, h, 8)}
    <path d="M30 86q-14 2-14 16M91 86q12 0 12-14" fill="none" ${cs()}/><path d="M97 70l4-26 10 2-4 26z" fill="#ffc83d" ${cs(3)}/>` },
};
const S_IDS = Object.keys(SUSPEITO);
const suspeito = (id, h = '', cls = '') => `<svg class="susp s-${id} ${h} ${cls}" viewBox="-4 -4 128 146" aria-hidden="true"><g class="corpo">${SUSPEITO[id].d(h)}${h === 'culpa' ? suor(id === 'queijo' ? 100 : 92, id === 'queijo' ? 30 : 38) : ''}</g></svg>`;
const vitima = (cls = '') => `<svg class="vitima ${cls}" viewBox="-4 -4 168 116" aria-hidden="true"><path d="M8 92q-6-16 14-18 18-14 40-4 40-12 62 2 28-2 30 14-4 18-40 16-60 8-106-10z" fill="#ffc83d" ${cs()}/><g transform="rotate(-82 74 60)"><path d="M66 6l4-16h9l4 16z" fill="#d3202a" ${cs()}/><path d="M54 22q0-16 21-16t21 16v64q0 9-9 9H63q-9 0-9-9z" fill="#ffd84d" ${cs()}/><path d="M54 58h42v22H54z" fill="#fff" ${cs(3)}/><path d="M62 30l8 8M70 30l-8 8M80 30l8 8M88 30l-8 8" ${cs(3.500)}/><path d="M68 50q7-6 14 0" fill="none" ${cs(3)}/></g></svg>`;
const ARMA = {
  frigideira: { nome: 'Frigideira', d: `<circle cx="38" cy="42" r="26" fill="#3b4a52" ${cs()}/><circle cx="38" cy="42" r="17" fill="#5b6c75" ${cs(2.500)}/><path d="M57 61l26 25" ${cs(12)}/><path d="M60 64l21 20" stroke="#d3202a" stroke-width="5" stroke-linecap="round"/>` },
  rolo: { nome: 'Rolo de Massa', curto: 'Rolo', d: `<g transform="rotate(-40 48 48)"><rect x="18" y="34" width="60" height="28" rx="8" fill="#e0a561" ${cs()}/><rect x="2" y="42" width="16" height="12" rx="6" fill="#d3202a" ${cs()}/><rect x="78" y="42" width="16" height="12" rx="6" fill="#d3202a" ${cs()}/><path d="M28 42h26" stroke="#f7d5a4" stroke-width="4" stroke-linecap="round"/></g>` },
  ralador: { nome: 'Ralador', d: `<path d="M34 24q14-22 28 0" fill="none" ${cs(6)}/><path d="M28 24h40l10 64H18z" fill="#cfd9de" ${cs()}/>${[[38, 40], [50, 40], [60, 40], [34, 56], [47, 56], [61, 56], [31, 72], [47, 72], [64, 72]].map(([x, y]) => `<path d="M${x} ${y}q4-6 8 0" fill="none" ${cs(3)}/>`).join('')}` },
  garfo: { nome: 'Garfo Gigante', curto: 'Garfo', d: `<path d="M30 8v22q0 14 18 14t18-14V8M48 8v82" fill="none" stroke="${CI}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 8v22q0 14 18 14t18-14V8M48 8v82" fill="none" stroke="#cfd9de" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>` },
  canudo: { nome: 'Canudo Envenenado', curto: 'Canudo', d: `<path d="M22 38h46l-6 48H28z" fill="#8fd86f" ${cs()}/><path d="M46 60L58 10l18-4" fill="none" stroke="${CI}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M46 60L58 10l18-4" fill="none" stroke="#ff9dba" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="45" cy="60" r="11" fill="#fff" ${cs(3)}/><path d="M41 58v2M49 58v2M41 66h8" ${cs(3)}/><circle cx="20" cy="22" r="5" fill="#8fd86f" ${cs(3)}/>` },
  peixe: { nome: 'Peixe Congelado', curto: 'Peixe', d: `<g transform="rotate(-28 48 48)"><path d="M70 48l22-18v36z" fill="#5bb7ec" ${cs()}/><ellipse cx="42" cy="48" rx="36" ry="20" fill="#9bd8f7" ${cs()}/><path d="M20 42l8 8M28 42l-8 8" ${cs(3.500)}/><path d="M44 36q8 12 0 24M56 38q6 10 0 20" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M36 67l3 12 5-11M52 66l3 9 4-10" fill="#fff" ${cs(2.500)}/></g>` },
};
const A_IDS = Object.keys(ARMA);
const arma = (id, cls = '') => `<svg class="armag ${cls}" viewBox="-2 -4 100 100" aria-hidden="true">${ARMA[id].d}</svg>`;
