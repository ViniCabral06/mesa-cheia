/* Código Secreto: dois times, quatro palavras de cada lado e um código novo por rodada. A pista tem que servir para o seu time, com o outro lendo junto. */
const { AGENTES } = require('../cultura');
const PISTA = 90, PRIMEIRA = 120, CHUTE = 60, VIRA = 18, ASSUME = 60; // segundos. Na primeira rodada todos ainda estão lendo as palavras
const ALVO = 2, RODADAS = 8, EXTRAS = 2, LETRAS = 20;
const LADOS = ['a', 'b'], outro = (t) => t === 'a' ? 'b' : 'a';

// palavras da mesma família no mesmo time deixariam qualquer pista valendo para duas
const FAMILIAS = Object.fromEntries(`bicho|Cachorro Gato Vaca Cavalo Galinha Porco Leão Tigre Cobra Aranha Barata Abelha Sapo Baleia Tubarão Pinguim Urso Macaco Elefante Girafa Coelho Tartaruga Pássaro Pena Ninho Asa Zebra Camelo Panda Gorila Lobo Raposa Veado Coruja Águia Pavão Papagaio Pato Cisne Formiga Mosca Mosquito Borboleta Minhoca Caracol Polvo Lula Camarão Golfinho Foca Jacaré Peixe Rena Peru Dragão Unicórnio Fazenda Ferradura
comida|Banana Pizza Mel Café Leite Queijo Pão Bolo Ovo Arroz Feijão Carne Peixe Limão Laranja Melancia Uva Vinho Cerveja Sorvete Chocolate Bala Pipoca Churrasco Sal Açúcar Pimenta Sopa Rapadura Marmita Camarão Tempero Alho Cebola Tomate Batata Cenoura Milho Abacaxi Morango Coco Manga Pera Maçã Pêssego Amendoim Pudim Paçoca Pastel Coxinha Lasanha Sushi Salada Molho Farinha Panetone Peru Gelatina Chiclete Pirulito Cana Mercado Feira Padaria Açougue Cardápio Garçom Dieta
cozinha|Garrafa Copo Prato Faca Garfo Panela Fogão Forno Geladeira Colher Xícara Bule Bandeja Avental Taça Rolha Canudo Café Padaria Cardápio Garçom Mesa Sopa Molho Tempero Marmita
agua|Praia Mar Rio Chuva Ponte Navio Piscina Ilha Oceano Areia Lagoa Cascata Farol Âncora Canoa Remo Mergulho Natação Surfe Maré Onda Concha Pérola Sereia Baleia Tubarão Golfinho Foca Peixe Polvo Lula Camarão Enchente Pirata Balde Torneira Chuveiro Banheira
tempo|Chuva Sol Neve Vento Gelo Trovão Arco Nuvem Neblina Garoa Granizo Furacão Terremoto Avalanche Enchente Verão Inverno Calor Vulcão Incêndio
ceu|Lua Sol Estrela Foguete Planeta Terra Satélite Cometa Eclipse Marte Saturno Galáxia Gravidade Globo Noite Nuvem
natureza|Montanha Deserto Floresta Árvore Flor Rosa Grama Fazenda Caverna Cascata Lagoa Trilha Pedra Areia Vulcão Planta Folha Palmeira Pinheiro Trevo Cana Barraca Fogueira Mochila
viagem|Avião Trem Moto Bicicleta Carro Ônibus Foguete Navio Caminhão Trator Guincho Metrô Táxi Pedágio Túnel Estrada Motor Pneu Volante Buzina Semáforo Multa Garagem Oficina Gasolina Canoa Mala Hotel Turista Mirante Mapa Bússola Férias Praia Rua Ponte Trenó
casa|Porta Janela Cama Mesa Cadeira Sofá Tapete Cortina Abajur Lustre Almofada Cobertor Armário Gaveta Telhado Muro Escada Chaminé Geladeira Fogão Espelho Campainha Elevador Aluguel Reforma Síndico Porteiro Vizinho Tijolo Cimento Chave Cadeado Banheiro Luz Vela Berço
limpeza|Lixo Banheiro Sabão Toalha Escova Perfume Vassoura Balde Esponja Ralo Torneira Chuveiro Banheira Varal
ferramenta|Chave Tesoura Martelo Prego Serrote Parafuso Furadeira Corrente Gancho Corda Nó Oficina Tijolo Cimento Escada
roupa|Sapato Chapéu Óculos Camisa Vestido Bolsa Anel Coroa Pijama Chinelo Bota Meia Luva Cinto Gravata Colar Brinco Pulseira Batom Esmalte Peruca Seda Couro Lã Agulha Alfinete Zíper Bolso Costura Cabide Algodão Crochê Cartola Véu Fantasia Capa Máscara Armário Botão Mochila Mala Avental
corpo|Sangue Osso Coração Cérebro Olho Orelha Nariz Boca Dente Língua Mão Dedo Pé Cabelo Barba Joelho Cotovelo Ombro Barriga Umbigo Costela Pulmão Estômago Músculo Bigode Careca Tatuagem Cicatriz Ruga Peruca Lágrima Sorriso Óculos Batom Esmalte
saude|Hospital Médico Dentista Remédio Veneno Vacina Febre Gripe Tosse Espirro Raio-X Cirurgia Muleta Maca Sangue Farmácia Cicatriz Dieta Soluço Vírus Dente Osso
esporte|Futebol Bola Gol Troféu Medalha Corrida Academia Placar Torcida Estádio Goleiro Pênalti Apito Skate Surfe Boxe Judô Tênis Basquete Golfe Natação Mergulho Maratona Pódio Recorde Bicicleta Rede Músculo
musica|Violão Música Bateria Piano Microfone Rádio Violino Flauta Tambor Sanfona Maestro Coral Rock Funk Forró Tango Balé Samba Dança Sino Nota Palco Fone Balada
palco|Cinema Novela Circo Palhaço Mágico Palco Teatro Camarim Plateia Aplauso Vaia Comédia Drama Suspense Dublê Roteiro Autógrafo Fã Microfone Fantasia Máscara Cartola Truque Câmera Tela
arte|Pintor Quadro Foto Câmera Escultura Estátua Moldura Pincel Tinta Museu Lápis Caneta Papel Desfile
escola|Escola Livro Caneta Papel Lápis Borracha Régua Caderno Lousa Recreio Prova Diploma Professor Aluno Poeta Rima Jornal Mochila Tesoura Nota Cientista
festa|Natal Festa Samba Carnaval Confete Desfile Quermesse Fantasia Balão Presente Bolo Vela Brinde Convite Balada Ressaca Panetone Rena Trenó Pinheiro Peru Aniversário Feriado Férias Domingo
casamento|Noiva Padre Igreja Aliança Buquê Véu Altar Convite Divórcio Padrinho Anel Beijo Amor Sogra Flor Rosa Vestido
familia|Bebê Vovó Sogra Berço Fralda Chupeta Mamadeira Gêmeos Padrinho Herança Boneca
realeza|Rainha Castelo Rei Princesa Coroa Trono Cavaleiro Armadura Espada Escudo Dragão Flecha Xadrez Lenda Herói
susto|Fantasma Bruxa Vampiro Múmia Zumbi Monstro Lobisomem Feitiço Poção Varinha Pesadelo Diabo Fada Duende Gigante Anão Sereia Unicórnio Dragão Praga Morcego Lenda Mágico Truque Caverna
guerra|Guerra Soldado Bomba Espada Escudo Bandeira Flecha Canhão Pólvora Tanque General Arco Refém Armadura
crime|Polícia Ladrão Prisão Juiz Detetive Espião Segredo Mentira Senha Cofre Refém Resgate Vilão Herói Máscara Alarme Cadeado Veneno Multa Sirene
dinheiro|Banco Dinheiro Ouro Prata Tesouro Moeda Cheque Salário Imposto Greve Cofre Gorjeta Aluguel Herança Diamante Rubi Pérola Mina Bronze Petróleo Loteria Cassino Roleta Anel Pirata Mercado Feira Troféu Medalha
aposta|Sorte Azar Dado Baralho Xadrez Bingo Loteria Cassino Roleta Trevo Ferradura Amuleto Horóscopo Destino
fogo|Fogo Carvão Vela Fogueira Lanterna Incêndio Bombeiro Extintor Sirene Resgate Chaminé Churrasco Vulcão Calor Pólvora Luz Forno Fogão
tela|Telefone Internet Senha Robô Rádio Câmera Satélite Antena Teclado Mouse Vírus Tela Fone Controle Pilha Tomada Botão Luz Laser Cabo Rede Foto
fe|Igreja Padre Terço Anjo Diabo Santo Milagre Profeta Templo Altar Sino Natal Vela
antigo|Pirâmide Faraó Templo Ruína Fóssil Museu Múmia Estátua Camelo Deserto
hora|Relógio Agenda Feriado Férias Domingo Década Futuro Passado Destino Noite Horóscopo
dormir|Cama Sono Sonho Noite Pijama Cobertor Almofada Ronco Bocejo Pesadelo Berço
rosto|Beijo Abraço Lágrima Sorriso Cócega Soluço Ronco Bocejo Tapa Espirro Tosse Boca
crianca|Pipa Balão Boneca Lego Parque Balanço Bola Skate Recreio Escola Pirulito Bala
rua|Rua Praça Poste Calçada Semáforo Parque Estrada Muro Feira Porteiro
papo|Carta Segredo Mentira Fofoca Convite Jornal Telefone Papel
fabrica|Fábrica Chaminé Usina Petróleo Motor Robô Mina Gasolina
metal|Ouro Prata Bronze Ímã Corrente Prego Moeda Âncora`.split('\n').map((l) => { const [k, v] = l.split('|'); return [k, v.split(' ').filter((w) => AGENTES.includes(w))]; }));
const ADULTAS = ['Vinho', 'Cerveja', 'Ressaca', 'Cassino', 'Roleta', 'Balada', 'Divórcio', 'Refém', 'Diabo', 'Rolha', 'Brinde', 'Pólvora', 'Veneno', 'Imposto', 'Cheque'];
const parentes = (a, b) => Object.values(FAMILIAS).some((l) => l.includes(a) && l.includes(b));
const contida = (a, b) => junto(a).includes(junto(b)) || junto(b).includes(junto(a)); // Pólvora e Polvo: a pista de uma cairia na regra da outra

/* ---------- o que não vale como pista ---------- */
const liso = (t) => String(t).normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const um = (w) => w.length < 3 ? w : w.replace(/(oe|ae)s$/, 'ao').replace(/ns$/, 'm').replace(/([rz])es$/, '$1').replace(/s$/, ''); // plural simples
const partes = (t) => liso(t).split(' ').filter(Boolean).map(um), junto = (t) => partes(t).join('');
// tudo o que a palavra pode ser no singular e sem diminutivo: “anéis” é anel, “pãozinho” é pão
function formas(w) {
  const l = [w, um(w)];
  if (/[aeou]is$/.test(w)) l.push(w.replace(/is$/, 'l')); // anéis, faróis, jornais
  if (/is$/.test(w)) l.push(w.replace(/e?is$/, 'il')); // barris, fósseis
  const z = w.match(/^(.+)zinh[oa](s?)$/); if (z) l.push(z[1], ...(z[2] ? formas(z[1] + 's') : []));
  return l;
}
// “gatinho” e Gato, “vaquinha” e Vaca: o diminutivo guarda o gênero, então “caminho” não é Cama
function miudo(o, p) {
  const d = um(o).match(/^(.{2,})inh([oa])$/), r = p.replace(/[aeo]$/, ''), fim = p.at(-1), seco = (t) => t.replace(/qu$/, 'c').replace(/gu$/, 'g').replace(/i$/, '');
  return !!d && r.length > 2 && seco(d[1]) === seco(r) && (fim === d[2] || !/[ao]$/.test(p));
}
const cru = (t) => liso(t).replace(/ /g, '');
const mesma = (a, b) => junto(a) === junto(b) || formas(cru(a)).some((o) => o.length > 2 && formas(cru(b)).includes(o));
// o número escondido: “n3”, “③”, “número três”. Com mais alguma coisa junto (“4 patas”), é uma pista de verdade
const NUMEROS = ['um', 'uma', 'dois', 'duas', 'tres', 'quatro', 'i', 'ii', 'iii', 'iv'], ENCHE = ['no', 'num', 'nr', 'numero', 'os', 'as', 'pista', 'palavra', 'opcao'];
function soNumero(t) {
  const l = liso(t).replace(/(\p{N}+)/gu, ' $1 ').split(' ').filter(Boolean), num = (o) => /^([1-4])\1*$/.test(o) || NUMEROS.includes(o);
  return NUMEROS.includes(l.join('')) || l.some(num) && l.every((o) => num(o) || ENCHE.includes(o) || (o.length === 1 && /\p{L}/u.test(o)));
}
// palavra de até 5 letras só barra quem começa com ela (“louro” vale com Ouro), e de até 3, só a palavra inteira (“solteiro” vale com Sol)
function contem(pista, palavra) {
  const p = junto(palavra), crus = liso(pista).split(' ').filter(Boolean), l = [...crus, ...partes(pista)], j = crus.join(''), alvo = formas(cru(palavra));
  const dentro = (o, q) => q.length > 5 ? o.includes(q) : q.length > 3 && o.startsWith(q);
  return [...l, j].some((o) => formas(o).some((q) => alvo.includes(q)) || miudo(o, p)) || l.some((o) => dentro(o, p) || dentro(p, o)) || (p.length > 5 && j.includes(p));
}
// por que esta pista não vale, ou vazio
function motivo(t, palavras, antigas) {
  if (!junto(t)) return `“${t}” não vale: use letras.`;
  if (soNumero(t)) return `“${t}” não vale: a pista é sobre a palavra, não sobre o número.`;
  const w = palavras.find((o) => contem(t, o)), v = antigas.find((o) => mesma(o, t));
  if (w) return junto(t) === junto(w) ? `“${t}” não vale: é uma das suas palavras.` : `“${t}” não vale: é parecida demais com ${w}.`;
  return v ? `Seu time já usou “${v}”. Invente outra pista.` : '';
}
function recusa(palavras, antigas, l) {
  if (l.length !== 3 || l.some((t) => !String(t ?? '').trim())) return 'Escreva as três pistas.';
  const r = l.map((t) => motivo(t, palavras, antigas)).find(Boolean); if (r) return r;
  return l.some((t, i) => l.slice(0, i).some((o) => mesma(o, t))) ? 'Você escreveu a mesma pista duas vezes.' : '';
}

/* ---------- o chute do time ---------- */
const igual = (a, b) => !!a && !!b && a.every((n, i) => n === b[i]);
function maisVotado(votos) { // [{ l, o }]: o mais votado; no empate, o que mais bate com os votos dos outros; depois, o que chegou primeiro
  const conta = (v) => votos.filter((u) => igual(u.l, v.l)).length, bate = (v) => votos.reduce((s, u) => s + u.l.filter((n, i) => n === v.l[i]).length, 0);
  return [...votos].sort((a, b) => conta(b) - conta(a) || bate(b) - bate(a) || a.o - b.o)[0]?.l || null;
}
const tresNumeros = (l) => Array.isArray(l) && l.length === 3 && new Set(l).size === 3 && l.every((n) => Number.isInteger(n) && n >= 1 && n <= 4);

const jogo = (f) => {
  const par = (fn) => ({ a: fn('a'), b: fn('b') });
  const ladoDe = (r, i) => f.get(r, i)?.tm, time = (r, t) => r.r.ids.filter((i) => ladoDe(r, i) === t);
  const ligado = (r, i) => { const p = f.get(r, i); return !!p && f.online(p); };
  const chave = (p) => f.norm(p.name) || p.name;
  const antigas = (x, t) => x.hist[t].flatMap((h) => h.pistas || []).filter(Boolean);

  function acertaTimes(r, ids) { // como nos outros jogos de times: só muda alguém de lado se faltar gente em um deles
    const de = (t, l = r.players) => l.filter((p) => p.tm === t);
    for (const p of r.players) if (!LADOS.includes(p.tm)) p.tm = de('a').length <= de('b').length ? 'a' : 'b';
    const aqui = r.players.filter((p) => ids.includes(p.id));
    for (const t of LADOS) while (de(t, aqui).length < 2 && de(outro(t), aqui).length > 2) de(outro(t), aqui).at(-1).tm = t;
  }
  function palavras(r) { // quatro por time, sem parentes dentro do time
    const livres = f.valid(r.cfg.packs).includes('criancas') ? AGENTES.filter((w) => !ADULTAS.includes(w)) : AGENTES;
    const fila = f.shuffle(f.unheard(r, livres, (w) => w, 60)), w = { a: [], b: [] };
    for (const p of fila) { const t = LADOS.find((s) => w[s].length < 4 && !w[s].some((q) => parentes(p, q) || contida(p, q))); if (t) w[t].push(p); }
    for (const p of [...w.a, ...w.b]) f.played(r, p);
    return w;
  }
  const marca = (r, i) => '@' + chave(f.get(r, i)); // quem sai e volta ganha outro id, mas é a mesma pessoa
  const viu = (r, t, i) => r.r.viu[t].includes(i) || r.r.viu[t].includes(marca(r, i));
  // escreve quem escreveu menos nesta partida; depois, quem está há mais tempo sem escrever, contando as partidas anteriores
  function escala(r, t, fora = []) {
    const x = r.r, l = time(r, t).filter((i) => !fora.includes(i)), on = l.filter((i) => ligado(r, i)), ult = (i) => f.get(r, i).codUlt || 0;
    const i = f.shuffle(on.length ? on : l).sort((a, b) => x.vez[a] - x.vez[b] || ult(a) - ult(b))[0];
    x.vez[i]++; f.get(r, i).codUlt = r.codSeq = (r.codSeq || 0) + 1; x.autor[t] = i; x.viu[t].push(i, marca(r, i));
    x.folga = x.n === 1 ? x.ids.filter((k) => !LADOS.some((s) => x.autor[s] === k)) : []; // na primeira rodada, a mais demorada, quem só espera pode ir para os joguinhos (espera.js)
  }
  function abre(r) {
    const x = r.r; x.n++; if (x.vem) x.extra++;
    Object.assign(x, { pistas: par(() => null), votos: par(() => ({})), rasc: {}, viu: par(() => []), troca: false, pulou: false });
    for (const t of LADOS) {
      do x.cod[t] = f.shuffle([1, 2, 3, 4]).slice(0, 3); while (x.hist[t].some((h) => igual(h.cod, x.cod[t])));
      escala(r, t);
    }
    r.phase = 'cod_pista'; f.due(r, x.n === 1 ? PRIMEIRA : PISTA);
  }
  // os códigos que esta pessoa ainda pode chutar: quem viu o código do próprio time fica de fora desse
  const chuta = (r, i) => { const x = r.r, t = ladoDe(r, i), o = outro(t); return [x.pistas[t] && !viu(r, t, i) ? t : null, x.pistas[o] && x.n > 1 ? o : null].filter(Boolean); };
  const pronto = (r, i) => chuta(r, i).every((t) => i in r.r.votos[t]);
  const chuteDe = (r, alvo, t) => maisVotado(Object.entries(r.r.votos[alvo]).filter(([i]) => ladoDe(r, i) === t).map(([, v]) => v));
  // antes do tempo, só fecha com o chute de cada time no próprio código: tela que apagou não vira falha. Se ninguém do time pode mais votar, não há o que esperar
  const temQuem = (r, t) => time(r, t).some((i) => !viu(r, t, i)), chutaram = (r) => LADOS.every((t) => !r.r.pistas[t] || chuteDe(r, t, t) || !temQuem(r, t));
  function mostra(r, mao) {
    const x = r.r; x.pulou = mao; x.folga = [];
    for (const t of LADOS) if (!x.pistas[t]) { // acabou o tempo: vale o que já estava escrito, se servir
      const usadas = antigas(x, t), l = (x.rasc[x.autor[t]] || []).map((p) => { if (!p || motivo(p, x.w[t], usadas)) return ''; usadas.push(p); return p; });
      x.pistas[t] = l.some(Boolean) ? l : null;
    }
    if (!x.pistas.a && !x.pistas.b) return confere(r, mao);
    r.phase = 'cod_chute'; f.due(r, CHUTE);
  }
  function confere(r, mao) {
    const x = r.r;
    for (const t of LADOS) {
      const pistas = x.pistas[t], cod = x.cod[t], meu = chuteDe(r, t, t), deles = chuteDe(r, t, outro(t));
      const errou = meu ? !igual(meu, cod) : !(pistas ? mao || !temQuem(r, t) : x.pulou), falha = errou && x.n > 1, inter = igual(deles, cod); // quem comanda seguiu sem esperar, ou o time inteiro já tinha visto o código: não é culpa dele. A primeira rodada é de aquecimento
      x.hist[t].push({ pistas, cod, meu, deles, errou, falha, inter });
      if (falha) x.falha[t]++;
      if (inter) x.inter[outro(t)]++;
    }
    x.acaba = acaba(x); r.phase = 'cod_vira'; f.due(r, VIRA);
  }
  function acaba(x) {
    const bom = par((t) => x.inter[t] >= ALVO || x.falha[outro(t)] >= ALVO), d = x.inter.a - x.falha.a - x.inter.b + x.falha.b; // saldo de A menos o de B
    x.vem = false;
    if (!x.extra) {
      if (bom.a !== bom.b) { const t = bom.a ? 'a' : 'b'; return { win: t, por: x.inter[t] >= ALVO ? 'inter' : 'falha' }; }
      if (!bom.a && x.n < RODADAS) return null;
    }
    if (d) return { win: d > 0 ? 'a' : 'b', por: x.extra ? 'extra' : bom.a ? 'saldo' : 'limite' };
    if (x.extra === EXTRAS) return { win: null, por: 'extra' };
    x.vem = true; return null; // tudo igual: rodada extra
  }
  function fim(r) {
    const x = r.r; Object.assign(x, x.acaba);
    for (const i of x.ids) x.delta[i] = x.win && ladoDe(r, i) === x.win ? 3 : 0;
    if (x.win) r.tp[x.win]++;
    f.pay(r); r.phase = 'cod_fim';
  }

  return {
    kind: 'codigo', nome: 'Código Secreto', min: 4, tut: 4,
    timed: ['cod_pista', 'cod_chute', 'cod_vira'], results: ['cod_fim'], tv: ['cod_fim'], auto: ['cod_pista', 'cod_chute'],
    rodadas: () => 1, // a partida inteira é uma rodada da sala
    start(r, list, ids) {
      acertaTimes(r, ids); r.tp = { a: 0, b: 0 };
      r.r = { ids, n: 0, extra: 0, vem: false, folga: [], w: palavras(r), cod: {}, autor: {}, hist: par(() => []), falha: par(() => 0), inter: par(() => 0), vez: Object.fromEntries(ids.map((i) => [i, 0])), quem: Object.fromEntries(list.map((p) => [chave(p), p.tm])), tarde: {}, o: 0, acaba: null, win: null, por: '', delta: {} };
      abre(r);
    },
    close: {
      cod_pista(r, mao) {
        const x = r.r, caiu = mao || x.troca ? [] : LADOS.filter((t) => !x.pistas[t] && !x.rasc[x.autor[t]]?.some(Boolean) && !ligado(r, x.autor[t]) && time(r, t).filter((i) => i !== x.autor[t] && ligado(r, i)).length > 1);
        if (!caiu.length) return mostra(r, !!mao);
        x.troca = true; for (const t of caiu) escala(r, t, [x.autor[t]]); // o celular de quem escrevia apagou: outra pessoa assume, uma vez por rodada
        f.due(r, ASSUME);
      },
      cod_chute: (r, mao) => confere(r, !!mao),
      cod_vira: (r) => r.r.acaba ? fim(r) : abre(r),
    },
    done(r, i) {
      const x = r.r;
      if (r.phase === 'cod_pista') return LADOS.every((t) => x.autor[t] !== i || !!x.pistas[t]);
      return r.phase === 'cod_chute' && (pronto(r, i) || (!ligado(r, i) && chutaram(r))); // ninguém espera por tela apagada
    },
    leave(r, pid) { // os times são "a" e "b": a limpeza padrão poderia confundir com uma pessoa
      const x = r.r; x.ids = x.ids.filter((i) => i !== pid);
      for (const o of [x.vez, x.rasc, x.tarde, x.delta, x.votos.a, x.votos.b]) delete o[pid];
      if (LADOS.some((t) => time(r, t).length < 2)) return false; // sozinho não há para quem dar pista
      const t = r.phase === 'cod_pista' && LADOS.find((s) => x.autor[s] === pid && !x.pistas[s]);
      if (t) { escala(r, t); f.due(r, PISTA); }
      return true;
    },
    entra(r, pid) {
      const x = r.r, p = f.get(r, pid), de = (t) => time(r, t).filter((i) => i !== pid).length;
      p.tm = x.quem[chave(p)] || (de('a') === de('b') && LADOS.includes(p.tm) ? p.tm : de('a') <= de('b') ? 'a' : 'b'); // quem volta já conhece as palavras: fica no mesmo time
      x.quem[chave(p)] = p.tm; x.tarde[pid] = true;
      x.vez[pid] = Math.min(...time(r, p.tm).filter((i) => i !== pid).map((i) => x.vez[i]));
    },
    pays: (x) => x.win ? x.ids.filter((i) => !x.delta[i] && !x.tarde[i]) : [],
    acts: {
      cod_pista(r, p, { n, l }) {
        const x = r.r, t = LADOS.find((s) => x.autor[s] === p.id);
        if (r.phase !== 'cod_pista' || n !== x.n || !t || x.pistas[t]) return;
        const limpas = [0, 1, 2].map((i) => f.clean(l?.[i], LETRAS)), e = recusa(x.w[t], antigas(x, t), limpas);
        if (e) return e;
        x.pistas[t] = limpas; f.clock(r, p);
      },
      cod_rasc(r, p, { n, l }) { // o que está na tela enquanto a pessoa digita
        const x = r.r;
        if (r.phase === 'cod_pista' && n === x.n && LADOS.some((t) => x.autor[t] === p.id && !x.pistas[t])) x.rasc[p.id] = [0, 1, 2].map((i) => f.clean(l?.[i], LETRAS));
        return f.QUIETO;
      },
      cod_chute(r, p, { n, alvo, l }) { // dá para mudar até a rodada fechar
        const x = r.r, t = ladoDe(r, p.id), de = alvo === 'meu' ? t : alvo === 'deles' ? outro(t) : null;
        if (r.phase !== 'cod_chute' || n !== x.n || !chuta(r, p.id).includes(de) || !tresNumeros(l)) return;
        if (!igual(x.votos[de][p.id]?.l, l)) x.votos[de][p.id] = { l, o: ++x.o };
      },
    },
    view(r, me) {
      const x = r.r, t = x.ids.includes(me.id) ? ladoDe(r, me.id) : null, ph = r.phase;
      const v = { n: x.n, de: RODADAS, extra: x.extra, falha: x.falha, inter: x.inter, hist: x.hist, autor: x.autor };
      if (t) v.minhas = x.w[t];
      if (x.folga.includes(me.id)) v.folga = true;
      if (ph === 'cod_pista') {
        v.pronto = par((s) => !!x.pistas[s]);
        if (x.autor[t] === me.id) Object.assign(v, { cod: x.cod[t], rasc: x.rasc[me.id] || ['', '', ''], mandei: x.pistas[t] });
      }
      if (ph === 'cod_chute') {
        v.pistas = x.pistas;
        if (t) {
          const pode = chuta(r, me.id), meus = (s) => Object.fromEntries(Object.entries(x.votos[s]).filter(([i]) => ladoDe(r, i) === t).map(([i, o]) => [i, o.l]));
          Object.assign(v, { pode: { meu: pode.includes(t), deles: pode.includes(outro(t)) }, votos: { meu: meus(t), deles: meus(outro(t)) }, chute: { meu: chuteDe(r, t, t), deles: chuteDe(r, outro(t), t) } });
        }
      }
      if (ph === 'cod_vira') { v.ultima = !!x.acaba; v.vem = x.vem; }
      if (ph === 'cod_fim') Object.assign(v, { w: x.w, win: x.win, por: x.por });
      return v;
    },
    bot(r, b, acts) {
      const x = r.r, t = ladoDe(r, b.id);
      if (r.phase === 'cod_pista' && x.autor[t] === b.id && !x.pistas[t]) {
        const livres = AGENTES.filter((w) => !motivo(w, x.w[t], antigas(x, t)));
        return acts.cod_pista(r, b, { n: x.n, l: f.shuffle(livres).slice(0, 3) });
      }
      if (r.phase !== 'cod_chute') return;
      for (const s of chuta(r, b.id)) if (r.phase === 'cod_chute' && !(b.id in x.votos[s])) acts.cod_chute(r, b, { n: x.n, alvo: s === t ? 'meu' : 'deles', l: f.rnd(10) < (s === t ? 8 : 3) ? x.cod[s] : f.shuffle([1, 2, 3, 4]).slice(0, 3) });
    },
  };
};

module.exports = Object.assign(jogo, { FAMILIAS, ADULTAS, parentes, contida, recusa, maisVotado, PISTA, PRIMEIRA, CHUTE, VIRA, ASSUME });
