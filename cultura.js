// Conteúdo dos jogos de times e do Mata-mata do Cinema. Só entra o que a mesa brasileira conhece; um item por | ou por linha.
const MAIS = require('./acervo/cultura'), { juntar } = require('./acervo/juntar');
const lines = (s) => s.trim().split('\n').map((l) => l.trim());

// lista daqui mais a de acervo/cultura.js, já sem repetidas
const junto = (nome, s) => juntar(lines(s), lines(MAIS[nome]), (x) => x.replace(/^\+ /, '').split(':')[0]);

/* Mata-mata: nome ~ uma dica curta ~ boneco (opcional, de public/skins.js) */
const item = (s) => { const [n, sub, skin] = s.trim().split('~'); return { n, sub: sub || '', skin: skin || '' }; };
const CHAVES = {
  filmes: ['Filmes (Todos)', `Titanic~O navio e a porta|Avatar~Os gigantes azuis~azul|Shrek~O ogro do pântano~ogro|O Rei Leão~Simba e Mufasa~leao|Matrix~A pílula vermelha~escolhido|Harry Potter~O bruxo da cicatriz~cicatriz|Vingadores: Ultimato~Todo mundo contra Thanos~estalo|O Auto da Compadecida~Chicó e João Grilo|Cidade de Deus~Zé Pequeno|Tropa de Elite~Capitão Nascimento|Minha Mãe É uma Peça~Dona Hermínia|Central do Brasil~Dora e Josué|Velozes e Furiosos~Carros e família|Jurassic Park~Os dinossauros soltos~dino|De Volta para o Futuro~O carro do tempo~maluco|Esqueceram de Mim~O menino sozinho no Natal|O Senhor dos Anéis~O anel e o precioso~cinzento|Star Wars~Guerra nas estrelas~respirador|Coringa~O palhaço que dança na escada~palhaco|Batman: O Cavaleiro das Trevas~Batman contra o Coringa~morcego|Homem-Aranha~O amigo da vizinhança~aranha|Pantera Negra~Wakanda para sempre~pantera|Barbie~O mundo cor-de-rosa~corderosa|Piratas do Caribe~Jack Sparrow~rum|As Branquelas~Dois policiais disfarçados|O Diabo Veste Prada~Miranda Priestly|Crepúsculo~O vampiro que brilha|Meninas Malvadas~Às quartas usamos rosa|Gente Grande~Amigos nas férias|Se Beber, Não Case~A ressaca em Las Vegas|Forrest Gump~Corra, Forrest|À Espera de um Milagre~John Coffey|O Poderoso Chefão~A família Corleone|Rocky~O boxeador da escadaria~escadaria|O Exterminador do Futuro~O robô de óculos escuros|Indiana Jones~O arqueólogo do chicote~chicote|E.T.~O extraterrestre~et|Tubarão~Ninguém entra na água|Interestelar~O pai no espaço~astronauta|Clube da Luta~A primeira regra é não falar|Ghost~A cena do vaso de barro|Uma Linda Mulher~Julia Roberts|Dirty Dancing~O salto no lago|O Máskara~O cara de rosto verde~caraverde|Todo Mundo em Pânico~A paródia de terror~grito|Invocação do Mal~A casa assombrada~amaldicoada|It: A Coisa~O palhaço do bueiro~bueiro|Ainda Estou Aqui~Fernanda Torres`],
  filmes_classicos: ['Filmes Clássicos', `Titanic~O navio e a porta|O Poderoso Chefão~A família Corleone|De Volta para o Futuro~O carro do tempo~maluco|Jurassic Park~Os dinossauros soltos~dino|O Rei Leão~Simba e Mufasa~leao|Matrix~A pílula vermelha~escolhido|Forrest Gump~Corra, Forrest|Rocky~O boxeador da escadaria~escadaria|E.T.~O extraterrestre~et|Indiana Jones~O arqueólogo do chicote~chicote|Tubarão~Ninguém entra na água|O Exterminador do Futuro~Hasta la vista, baby|Ghost~A cena do vaso de barro|Uma Linda Mulher~Julia Roberts|Dirty Dancing~O salto no lago|À Espera de um Milagre~John Coffey|Clube da Luta~A primeira regra é não falar|O Senhor dos Anéis~Um anel para todos governar~cinzento|Star Wars~Que a Força esteja com você~respirador|O Auto da Compadecida~Chicó e João Grilo|Cidade de Deus~Dadinho é o caralho|Central do Brasil~Dora e Josué|Psicose~A cena do chuveiro|Os Caça-Fantasmas~Quem você vai chamar?|Karatê Kid~Põe e tira a cera|Matilda~A menina dos poderes|Os Goonies~O tesouro do pirata|O Náufrago~Wilson, a bola|Gladiador~O general na arena|O Sexto Sentido~Eu vejo gente morta|Grease~Nos tempos da brilhantina|Esqueceram de Mim~O menino sozinho no Natal`],
  filmes_comedia: ['Filmes de Comédia', `As Branquelas~Dois policiais disfarçados|Minha Mãe É uma Peça~Dona Hermínia|Se Beber, Não Case~A ressaca em Las Vegas|Gente Grande~Amigos nas férias|O Máskara~O cara de rosto verde~caraverde|Todo Mundo em Pânico~A paródia de terror~grito|O Auto da Compadecida~Chicó e João Grilo|Debi e Loide~Dois idiotas na estrada|Todo Poderoso~Jim Carrey vira Deus|O Mentiroso~O advogado que só diz a verdade|Click~O controle que avança a vida|O Paizão~Adam Sandler e o menino|Norbit~Eddie Murphy fazendo vários|As Patricinhas de Beverly Hills~O closet da Cher|Legalmente Loira~Elle Woods|Meninas Malvadas~Às quartas usamos rosa|Shrek~O ogro do pântano~ogro|Uma Noite no Museu~Tudo ganha vida|Escola de Rock~Jack Black professor|Esqueceram de Mim~As armadilhas de Natal|Se Eu Fosse Você~O casal troca de corpo|De Pernas pro Ar~Ingrid Guimarães|Os Farofeiros~A casa de praia furada|Até que a Sorte nos Separe~O milionário falido|Vai que Cola~A pensão da Dona Jô|Superbad~A festa antes da faculdade|Ted~O ursinho desbocado|Jumanji~O jogo da selva|A Proposta~O casamento de mentira|O Diabo Veste Prada~Miranda Priestly|Mamma Mia!~As músicas do ABBA|Barbie~O mundo cor-de-rosa~corderosa`],
  filmes_terror: ['Filmes de Terror', `Invocação do Mal~A casa assombrada~amaldicoada|It: A Coisa~O palhaço do bueiro~bueiro|O Exorcista~A menina possuída|Pânico~Qual seu filme de terror favorito?~grito|O Iluminado~O hotel na neve|Sexta-Feira 13~Jason no acampamento~hoquei|A Hora do Pesadelo~Freddy Krueger nos sonhos~pesadelo|Annabelle~A boneca amaldiçoada~amaldicoada|Brinquedo Assassino~O boneco Chucky~encapetado|Psicose~A cena do chuveiro|A Freira~O convento assombrado|Jogos Mortais~Quer jogar um jogo?|Atividade Paranormal~A câmera no quarto|O Chamado~Sete dias depois da fita|Corra!~O fim de semana na casa dos sogros|Um Lugar Silencioso~Não faça barulho|Sobrenatural~O demônio da porta vermelha|Halloween~Michael Myers|O Massacre da Serra Elétrica~Leatherface|Poltergeist~A TV fora do ar|Premonição~Ninguém escapa da morte|A Órfã~A menina adotada|O Babadook~O livro que aparece na porta|Hereditário~A família amaldiçoada|Sorria~A maldição do sorriso|Fale Comigo~A mão embalsamada|M3GAN~A boneca robô|A Morte Te Dá Parabéns~O dia que repete|Bird Box~De olhos vendados|O Silêncio dos Inocentes~Hannibal Lecter|Carrie, a Estranha~O baile de formatura|O Bebê de Rosemary~O apartamento em Nova York`],
  animacoes: ['Animações', `Toy Story~Woody e Buzz~caubo|Procurando Nemo~O peixinho perdido|Monstros S.A.~Mike e Sulley|Os Incríveis~A família de heróis~elastica|Divertida Mente~As emoções na cabeça|Viva: A Vida É uma Festa~Lembre de mim|Up: Altas Aventuras~A casa com balões|Ratatouille~O rato cozinheiro|WALL-E~O robô do lixo~lixinho|Carros~Relâmpago McQueen|Frozen~Livre estou~gelo|Moana~A menina do mar|A Bela e a Fera~O baile amarelo|Aladdin~O gênio da lâmpada|A Pequena Sereia~Ariel~sereia|Mulan~A guerreira|Bambi~O veadinho|Lilo e Stitch~Ohana quer dizer família|A Era do Gelo~O esquilo e a noz|Rio~A arara azul|Madagascar~Eu me remexo muito|Kung Fu Panda~O panda guerreiro|Como Treinar o Seu Dragão~Banguela|Meu Malvado Favorito~Os Minions~amarelinho|Shrek 2~A fada madrinha e o gato de botas~ogro|Encanto~Não falamos do Bruno|Zootopia~A coelha policial|Tá Dando Onda~Os pinguins surfistas|A Viagem de Chihiro~A casa de banhos~semrosto|O Estranho Mundo de Jack~O Natal do Halloween~listradao|Bob Esponja: O Filme~A coroa de Netuno~esponja|Os Simpsons: O Filme~O porco-aranha~rosquinha`],
  series: ['Séries', `Friends~O sofá do café|Breaking Bad~O professor de química~quimico|Stranger Things~O mundo invertido~waffle|Game of Thrones~Dragões e o trono de ferro~dragoes|The Office~O pior chefe do mundo~chefao|La Casa de Papel~A máscara de Dalí~assaltante|Round 6~Batatinha frita, 1, 2, 3~guardarosa|Wandinha~A menina de preto~quartafeira|Peaky Blinders~O chefe da boina~navalha|The Walking Dead~O xerife e os zumbis~xerifezumbi|Chaves~O menino do barril~barril|Todo Mundo Odeia o Chris~O pai de dois empregos|Eu, a Patroa e as Crianças~Michael Kyle|Um Maluco no Pedaço~Will Smith em Bel-Air|Grey's Anatomy~Os médicos que sofrem|House~O médico da bengala~bengala|Prison Break~A tatuagem com o mapa|Lost~A ilha misteriosa|Supernatural~Os irmãos Winchester|The Big Bang Theory~Sheldon e o seu lugar|How I Met Your Mother~Como ele conheceu a mãe|Two and a Half Men~Charlie Harper|A Grande Família~Lineu e Nenê|Sai de Baixo~Caco Antibes|Os Normais~Rui e Vani|Castelo Rá-Tim-Bum~Nino e a cobra Celeste|Black Mirror~A tecnologia que dá medo|The Last of Us~Os fungos zumbis~fungo|The Boys~Os heróis do mal|Bridgerton~Os bailes e as fofocas|Dexter~O perito assassino|Sintonia~Nando, Rita e Doni`],
  viloes: ['Vilões', `Darth Vader~Eu sou seu pai~respirador|Coringa~Por que tão sério?~palhaco|Thanos~Metade do universo~estalo|Voldemort~Aquele que não deve ser nomeado~semnariz|Malévola~A fada dos chifres~chifruda|Úrsula~A bruxa do mar~fundo|Cruella~Os casacos de dálmata~casacos|Scar~O tio do Simba|Pennywise~O palhaço do bueiro~bueiro|Chucky~O boneco assassino~encapetado|Jason~A máscara de hóquei~hoquei|Freddy Krueger~O pesadelo listrado~pesadelo|Annabelle~A boneca assombrada~amaldicoada|Loki~O deus da trapaça~trapaca|Bowser~O raptor da princesa~tartarugao|Nazaré Tedesco~A tesoura e a escada|Carminha~A vilã de Avenida Brasil|Odete Roitman~Quem matou?|Félix~O bebê na caçamba|Perpétua~A cunhada da Tieta|Zé Pequeno~O dono de Cidade de Deus|Capitão Gancho~Medo de crocodilo|Rainha Má~A maçã da Branca de Neve|Madrasta da Cinderela~Lava, passa e cozinha|Lorde Farquaad~O baixinho do Shrek|Doutor Robotnik~O inimigo do Sonic~robotnico|Ghostface~Qual seu filme de terror favorito?~grito|Hannibal Lecter~O doutor canibal|Miranda Priestly~A chefe do Diabo Veste Prada|Cuca~A bruxa jacaré do Sítio|Paola Bracho~A usurpadora`],
  novelas: ['Novelas', `Avenida Brasil~Nina contra Carminha|Senhora do Destino~Nazaré Tedesco|O Clone~Jade e Lucas|Vale Tudo~Odete Roitman|Roque Santeiro~Viúva Porcina|Tieta~A volta para Santana do Agreste|O Rei do Gado~Mezenga e Berdinazzi|Pantanal~A mulher que vira onça|Mulheres de Areia~Ruth e Raquel|A Viagem~A vida depois da morte|Laços de Família~Camila raspa a cabeça|Mulheres Apaixonadas~Helena, Heloísa e a raquete|Celebridade~Maria Clara contra Laura|Da Cor do Pecado~A família Sardinha|Chocolate com Pimenta~Ana Francisca|O Cravo e a Rosa~Catarina e Petruchio|Alma Gêmea~Serena e a Cristina má|Cheias de Charme~As Empreguetes|Amor à Vida~O bebê na caçamba|Império~O Comendador|A Força do Querer~Bibi Perigosa|Caminho das Índias~Are baba!|Belíssima~Bia Falcão|Paraíso Tropical~Bebel e Olavo|Por Amor~A troca dos bebês|Vamp~Natasha e Vlad|Que Rei Sou Eu?~O reino de Avilan|Torre de Babel~A explosão do shopping|Carrossel~Professora Helena|Chiquititas~O orfanato Raio de Luz|Maria do Bairro~Soraya Montenegro|A Usurpadora~Paola Bracho|Rebelde~A banda RBD|Xica da Silva~A rainha do Tijuco`],
  musica: ['Cantores', `Marília Mendonça~Sertanejo sofrência|Roberto Carlos~O Rei|Ivete Sangalo~Axé|Anitta~Funk e pop|Zeca Pagodinho~Samba|Alcione~A Marrom|Tim Maia~Soul|Raul Seixas~Rock|Legião Urbana~Rock|Mamonas Assassinas~Rock de zoeira|Racionais MC's~Rap|Charlie Brown Jr.~Rock|Zezé Di Camargo e Luciano~Sertanejo|Chitãozinho e Xororó~Sertanejo|Leandro e Leonardo~Sertanejo|Jorge e Mateus~Sertanejo|Henrique e Juliano~Sertanejo|Gusttavo Lima~Sertanejo|Ana Castela~A boiadeira|Raça Negra~Pagode|Exaltasamba~Pagode|Péricles~Pagode|Ludmilla~Funk e pagode|Pabllo Vittar~Pop|Joelma~Calypso|Wesley Safadão~Forró|Luiz Gonzaga~O Rei do Baião|Caetano Veloso~MPB|Gilberto Gil~MPB|Elis Regina~MPB|Rita Lee~Rock|Cazuza~Rock|Michael Jackson~O Rei do Pop|Beyoncé~Pop|Taylor Swift~Pop|Lady Gaga~Pop|Queen~Rock|ABBA~Disco|Shakira~Pop|The Beatles~Rock`],
  comidas: ['Comidas', `Pizza|Hambúrguer|Churrasco|Feijoada|Coxinha|Pão de queijo|Brigadeiro|Pastel de feira|Lasanha|Sushi|Strogonoff|Açaí|Moqueca|Acarajé|Cachorro-quente|Pudim|Sorvete|Bolo de cenoura|Batata frita|Tapioca|Macarronada|Parmegiana|Escondidinho|Picanha|Misto-quente|Esfiha|Rabanada|Paçoca|Milho na praia|Queijo coalho|Bolo de chocolate|Arroz com ovo`],
  sobremesas: ['Sobremesas', `Brigadeiro|Pudim de leite|Pavê|Torta de limão|Açaí com granola|Sorvete|Bolo de cenoura com chocolate|Churros de doce de leite|Petit gâteau|Mousse de maracujá|Rabanada|Paçoca|Brownie|Cocada|Quindim|Bolo de rolo|Romeu e Julieta|Sonho de padaria|Canjica|Curau|Beijinho|Banoffee|Cheesecake|Palha italiana|Torta holandesa|Milk-shake|Salada de frutas|Gelatina colorida|Manjar de coco|Pé de moleque|Pamonha doce|Crepe de Nutella`],
  perrengues: ['Perrengues', `Celular em 1% sem carregador|Pisar em cocô de chinelo|Áudio de 8 minutos no WhatsApp|Chuveiro queimar no inverno|Bater o dedinho na quina|Acabar o papel no banheiro público|Ficar preso no trânsito apertado|Mandar print pra pessoa do print|Entrar no banheiro errado|Esquecer o nome na hora de apresentar|Passar o cartão e dar saldo insuficiente|Acenar pra quem acenava pra outro|Dormir no ônibus e passar do ponto|Barata voar na sua direção|Abrir o pote de sorvete e ser feijão|Trancar a chave dentro de casa|Chuva forte sem guarda-chuva|Cair na frente de todo mundo|Ficar sem internet no feriado|Tropeçar e fingir que estava correndo|Empurrar porta escrita PUXE|Acabar a luz no meio do filme|Levar mordida de pernilongo no pé|Gás acabar no meio do almoço|Derrubar comida na roupa branca|Chegar cedo demais na festa|Esquecer a senha do banco|Mosquito no ouvido às 3h da manhã|Pagar caro em comida ruim|Ficar preso no elevador|Queimar o céu da boca com pizza|Perder o ônibus correndo atrás dele`],
};
for (const k in CHAVES) CHAVES[k] = { nome: CHAVES[k][0], itens: juntar(CHAVES[k][1].split('|').map(item), (MAIS.CHAVES[k] || '').split('|').filter(Boolean).map(item), (x) => x.n) };
const CHAVE_NOMES = Object.entries(CHAVES).map(([k, c]) => [k, c.nome]);

/* Agentes na Mesa: palavras soltas, de até 9 letras, para caber no quadro */
const AGENTES = `Praia|Natal|Banana|Futebol|Escola|Chuva|Avião|Rainha|Dragão|Pizza|Violão|Hospital|Cinema|Cachorro|Gato|Lua|Sol|Estrela|Mar|Rio|Ponte|Castelo|Fantasma|Bruxa|Espelho|Relógio|Chave|Porta|Janela|Cama|Mesa|Cadeira|Fogo|Gelo|Neve|Vento|Pirata|Tesouro|Mapa|Navio|Trem|Moto|Bicicleta|Carro|Ônibus|Foguete|Robô|Telefone|Internet|Senha|Banco|Dinheiro|Ouro|Prata|Anel|Coroa|Sapato|Chapéu|Óculos|Camisa|Vestido|Bolsa|Mala|Hotel|Piscina|Ilha|Montanha|Deserto|Floresta|Árvore|Flor|Rosa|Grama|Fazenda|Vaca|Cavalo|Galinha|Porco|Leão|Tigre|Cobra|Aranha|Barata|Abelha|Mel|Café|Leite|Queijo|Pão|Bolo|Ovo|Arroz|Feijão|Carne|Peixe|Limão|Laranja|Melancia|Uva|Vinho|Cerveja|Garrafa|Copo|Prato|Faca|Garfo|Panela|Fogão|Sofá|Novela|Jornal|Livro|Caneta|Papel|Tesoura|Martelo|Prego|Escada|Muro|Telhado|Rua|Praça|Igreja|Padre|Noiva|Festa|Dança|Samba|Carnaval|Palhaço|Circo|Mágico|Música|Bateria|Piano|Microfone|Palco|Teatro|Pintor|Quadro|Foto|Médico|Dentista|Sangue|Osso|Coração|Cérebro|Olho|Orelha|Nariz|Boca|Dente|Língua|Mão|Dedo|Pé|Cabelo|Barba|Bebê|Vovó|Sogra|Vizinho|Polícia|Ladrão|Prisão|Juiz|Bandeira|Guerra|Soldado|Bomba|Espada|Escudo|Rei|Princesa|Sapo|Beijo|Amor|Carta|Presente|Vela|Sorte|Azar|Dado|Baralho|Xadrez|Bola|Gol|Troféu|Medalha|Corrida|Academia|Dieta|Sono|Sonho|Noite|Verão|Inverno|Calor|Sorvete|Chocolate|Bala|Pipoca|Churrasco|Carvão|Sal|Açúcar|Pimenta|Sopa|Remédio|Veneno|Vampiro|Múmia|Zumbi|Monstro|Planeta|Terra|Satélite|Oceano|Baleia|Tubarão|Pinguim|Urso|Macaco|Elefante|Girafa|Coelho|Tartaruga|Pássaro|Pena|Ninho|Asa|Pipa|Balão|Boneca|Lego|Parque|Balanço|Praga|Lixo|Banheiro|Sabão|Toalha|Escova|Perfume|Elevador|Botão|Luz|Pilha|Tomada|Rádio|Câmera|Rede|Corda|Nó|Areia|Pedra|Vulcão|Trovão|Arco|Nuvem|Sombra|Segredo|Mentira|Espião|Máscara|Detetive`.split('|').concat(MAIS.AGENTES).filter((w, i, l) => l.indexOf(w) === i);

/* Palavra Proibida: palavra: quatro que não podem ser ditas. + no começo = só sem crianças na mesa */
const PROIBIDAS = junto('PROIBIDAS', `
Praia: areia, mar, sol, verão
Papai Noel: Natal, presente, barba, vermelho
Churrasco: carne, brasa, domingo, linguiça
Sogra: mãe, marido, esposa, genro
+ Ressaca: beber, cabeça, dia seguinte, cerveja
Futebol: bola, gol, time, campo
Elevador: subir, prédio, andar, botão
Geladeira: frio, cozinha, comida, gelo
Vampiro: sangue, dente, morcego, noite
Casamento: noiva, igreja, festa, aliança
Pipoca: milho, cinema, panela, estourar
Dentista: dente, boca, dor, cárie
Uber: carro, motorista, aplicativo, corrida
WhatsApp: mensagem, celular, grupo, áudio
Carnaval: fevereiro, bloco, fantasia, samba
Brigadeiro: chocolate, festa, doce, granulado
Pão de queijo: Minas, café, forno, polvilho
Barata: inseto, nojo, chinelo, voar
Chinelo: pé, Havaianas, calçar, mãe
Bicicleta: pedal, roda, andar, guidão
Avião: voar, aeroporto, piloto, viagem
Girafa: pescoço, animal, alto, África
Zumbi: morto, cérebro, andar, filme
Segunda-feira: domingo, trabalho, semana, preguiça
Academia: músculo, malhar, peso, treino
Feijoada: feijão, porco, sábado, arroz
Banheiro: vaso, chuveiro, casa, xixi
Guarda-chuva: chuva, molhar, abrir, água
Semáforo: vermelho, verde, trânsito, carro
Foto: câmera, celular, tirar, selfie
Bebê: criança, fralda, chorar, nascer
Terremoto: tremer, terra, prédio, desastre
Piscina: água, nadar, azul, mergulhar
Fantasma: morto, casa, medo, lençol
Chuveiro: banho, água, quente, banheiro
Titanic: navio, gelo, filme, afundar
Pizza: queijo, fatia, Itália, sábado
Sorvete: gelado, casquinha, calor, doce
Professor: aula, escola, aluno, ensinar
Relógio: hora, pulso, tempo, ponteiro
Cachorro: latir, animal, osso, rabo
Gato: miar, animal, bigode, rato
Espelho: reflexo, ver, vidro, rosto
Dinossauro: extinto, animal, fóssil, meteoro
Astronauta: espaço, Lua, foguete, estrela
Chocolate: cacau, doce, Páscoa, barra
Coelho da Páscoa: ovo, chocolate, orelha, domingo
Amigo secreto: presente, sorteio, Natal, papel
Panetone: Natal, fruta, uva-passa, bolo
Rabanada: pão, Natal, açúcar, canela
Uva-passa: arroz, Natal, fruta, seca
Peru de Natal: ave, ceia, assar, dezembro
Árvore de Natal: bola, estrela, pinheiro, luz
Retrovisor: carro, espelho, trás, dirigir
Tatuagem: pele, tinta, agulha, desenho
Karaokê: cantar, música, microfone, letra
Novela: televisão, Globo, capítulo, atriz
Big Brother: casa, Globo, paredão, Bial
Mosquito: picar, zumbido, dengue, inseto
Micro-ondas: esquentar, cozinha, comida, minuto
Escada: subir, degrau, andar, descer
Travesseiro: dormir, cama, cabeça, macio
Trânsito: carro, parado, rua, buzina
Fila: esperar, banco, pessoas, atrás
Boleto: pagar, banco, conta, vencer
Pix: dinheiro, banco, transferir, chave
Senha: digitar, segredo, número, entrar
Vizinho: morar, lado, casa, barulho
Bombeiro: fogo, água, caminhão, apagar
Polícia: ladrão, prender, viatura, crime
Médico: hospital, doente, consulta, jaleco
Injeção: agulha, braço, vacina, dor
Óculos: ver, olho, lente, rosto
Peruca: cabelo, careca, cabeça, falso
Dieta: comer, emagrecer, peso, salada
Coxinha: frango, salgado, festa, fritar
+ Caipirinha: limão, cachaça, açúcar, beber
+ Cerveja: beber, gelada, álcool, bar
Pastel: feira, fritar, caldo de cana, massa
Tapioca: goma, Nordeste, frigideira, recheio
Açaí: roxo, tigela, granola, fruta
Cristo Redentor: Rio de Janeiro, braços, estátua, morro
Pelé: futebol, rei, Santos, jogador
Silvio Santos: SBT, domingo, televisão, dinheiro
Xuxa: baixinhos, loira, rainha, beijinho
Harry Potter: bruxo, varinha, cicatriz, escola
Batman: morcego, Robin, herói, capa
Homem-Aranha: teia, herói, vermelho, parede
Shrek: ogro, verde, burro, pântano
Frozen: gelo, Elsa, Olaf, neve
Barbie: boneca, rosa, Ken, loira
Mickey: rato, Disney, orelha, Minnie
Netflix: filme, série, assistir, assinar
Instagram: foto, curtir, seguir, stories
Fofoca: contar, vida, falar, segredo
Ciúme: namorado, traição, sentimento, desconfiar
Mentira: verdade, falar, Pinóquio, enganar
Preguiça: animal, lento, sono, sofá
Ronco: dormir, barulho, nariz, noite
Espirro: nariz, gripe, saúde, atchim
Soluço: barulho, susto, garganta, água
Cócegas: rir, pé, barriga, dedo
Pum: cheiro, barulho, bumbum, gases
Meia: pé, sapato, par, furada
Cueca: roupa, homem, baixo, usar
Biquíni: praia, mulher, roupa, piscina
Festa junina: quadrilha, fogueira, junho, milho
Quadrilha: junina, dançar, noivos, ladrão
Capoeira: luta, dança, berimbau, roda
Berimbau: capoeira, corda, instrumento, tocar
Guarda-roupa: roupa, quarto, guardar, porta
Mala: viagem, roupa, levar, rodinha
Passaporte: viagem, documento, país, carimbo
Camping: barraca, natureza, dormir, fogueira
Ovo: galinha, casca, fritar, gema
Leite: vaca, branco, beber, café
Abacaxi: fruta, coroa, casca, espinho
Melancia: fruta, vermelha, semente, verde
Cebola: chorar, cortar, cozinha, camada
Alho: vampiro, tempero, bafo, dente
Pimenta: arder, tempero, vermelha, boca
Tubarão: mar, dente, peixe, filme
Pinguim: gelo, ave, preto, geladeira
Tartaruga: casco, lenta, mar, animal
Sapo: verde, pular, princesa, lagoa
Cobra: veneno, animal, rastejar, picar
Aranha: teia, pernas, inseto, medo
Unicórnio: cavalo, chifre, arco-íris, mágico
Sereia: mar, peixe, cauda, Ariel
Pirata: navio, tesouro, papagaio, gancho
Múmia: Egito, faraó, faixa, pirâmide
Palhaço: circo, nariz, rir, pintado
Mágico: coelho, cartola, truque, varinha
Ladrão: roubar, polícia, banco, crime
Detetive: investigar, crime, pista, lupa
Vela: fogo, bolo, luz, cera
Aniversário: bolo, parabéns, idade, festa
Lua de mel: casamento, viagem, casal, hotel
Namorado: casal, beijo, amor, junho
Celular: telefone, ligar, tela, aplicativo
Controle remoto: televisão, canal, botão, sofá
Tomada: energia, plugar, parede, carregador
Ar-condicionado: frio, calor, ligar, ambiente
Ventilador: vento, calor, girar, teto
+ Motel: hotel, casal, cama, noite
+ Nudes: foto, pelado, mandar, celular
+ Ex: namoro, antigo, terminar, voltar
+ Camisinha: sexo, proteger, gravidez, látex
+ Traição: chifre, casal, amante, ciúme
+ Corno: chifre, traído, marido, mulher
+ Tinder: aplicativo, encontro, match, namorar
+ Strip-tease: tirar, roupa, dançar, sensual
+ Tequila: limão, sal, México, beber
+ Bafômetro: polícia, soprar, beber, dirigir
+ Sutiã: peito, roupa, mulher, alça
+ Ficante: beijar, namorar, sério, sair
`).map((l) => { const adult = l.startsWith('+'), [w, no] = l.replace(/^\+ /, '').split(': '); return { w, no: no.split(', '), adult }; });

/* Infiltrado: temas de sintonia, com quatro opções parecidas em força */
const SINTONIAS = junto('SINTONIAS', `
Bebida do churrasco: Cerveja, Suco, Água, Vinho
Dia mais odiado: Segunda, Terça, Quarta, Domingo
Dupla do arroz: Feijão, Ovo, Batata frita, Farofa
Bicho que faz gritar: Barata, Rato, Aranha, Sapo
Rei do Natal: Papai Noel, Peru, Panetone, Tio do pavê
Melhor cheiro da cozinha: Alho fritando, Bolo, Café, Pão
Salgado de festa: Coxinha, Empada, Kibe, Bolinha de queijo
Doce de festa: Brigadeiro, Beijinho, Cajuzinho, Olho de sogra
Sabor de pizza: Calabresa, Portuguesa, Quatro queijos, Marguerita
Lugar para viajar: Praia, Serra, Fazenda, Exterior
Superpoder: Voar, Ficar invisível, Ler mentes, Voltar no tempo
Bicho mais assustador: Barata, Cobra, Rato, Aranha
Prato da ceia: Peru, Pernil, Tender, Bacalhau
Coisa para levar a uma ilha: Faca, Isqueiro, Rede, Violão
Som mais irritante: Despertador, Furadeira, Mosquito, Buzina
Fruta: Manga, Morango, Banana, Uva
Dia ruim da semana: Segunda, Terça, Quarta, Domingo à noite
Desculpa para faltar: Dor de barriga, Trânsito, Consulta, Pneu furado
Sabor de sorvete: Chocolate, Flocos, Morango, Creme
Coisa que sempre some: Chave, Controle, Meia, Tampa de pote
Bebida gelada: Guaraná, Coca, Suco, Água de coco
Presente sem graça: Meia, Sabonete, Porta-retrato, Agenda
Esporte de Olimpíada: Vôlei, Ginástica, Natação, Judô
Bicho para ser por um dia: Gato, Águia, Golfinho, Cachorro
Comida de praia: Milho, Queijo coalho, Camarão, Picolé
Medo clássico: Altura, Escuro, Injeção, Palhaço
Hora perfeita para dormir: 21h, 22h, 23h, Meia-noite
Item essencial no churrasco: Pão de alho, Farofa, Vinagrete, Linguiça
Ritmo de festa: Funk, Sertanejo, Pagode, Axé
Tarefa mais chata: Lavar louça, Passar roupa, Limpar banheiro, Tirar o lixo
Lugar para um primeiro encontro: Cinema, Bar, Pizzaria, Parque
Filme para rever: Titanic, Shrek, O Rei Leão, Harry Potter
Monstro mais forte: Vampiro, Lobisomem, Zumbi, Múmia
Profissão de criança: Astronauta, Jogador, Médico, Professor
Coisa de vó: Bolo, Crochê, Terço, Remédio caseiro
Lanche da madrugada: Miojo, Pão com ovo, Resto do jantar, Biscoito
Recheio de pastel: Carne, Queijo, Palmito, Frango
Estação do ano: Verão, Outono, Inverno, Primavera
Meio de transporte dos sonhos: Helicóptero, Iate, Trem, Moto
Coisa para jogar no ex: Água, Bolo, Chinelo, Aliança
Quem chega atrasado sempre diz: Já estou saindo, Trânsito, Cinco minutos, Me perdi
Amuleto da sorte: Trevo, Figa, Ferradura, Olho grego
Truque para ficar rico: Loteria, Herança, Empresa, Casamento
Objeto numa briga de desenho: Bigorna, Frigideira, Torta, Marreta
`).map((l) => { const i = l.indexOf(': '); return { q: l.slice(0, i), op: l.slice(i + 2).split(', ') }; });

/* Infiltrado: perguntas com resposta; a primeira opção é a certa */
const FATOS = junto('FATOS', `
Quantos corações tem um polvo?: 3 / 1 / 8
Qual é o maior país da América do Sul depois do Brasil?: Argentina / Peru / Colômbia
Qual planeta é o mais quente?: Vênus / Mercúrio / Marte
De que país é o panetone?: Itália / França / Alemanha
Quantos ossos tem um adulto?: 206 / 312 / 154
Qual animal dorme mais horas por dia?: Coala / Gato / Elefante
Qual é a capital da Austrália?: Camberra / Sydney / Melbourne
Em que ano o homem pisou na Lua?: 1969 / 1959 / 1975
Quantas Copas do Mundo o Brasil ganhou até 2022?: 5 / 4 / 6
Qual é o maior osso do corpo?: Fêmur / Tíbia / Úmero
De que cor é a caixa-preta do avião?: Laranja / Preta / Amarela
Qual é o menor país do mundo?: Vaticano / Mônaco / San Marino
O que é mais antigo?: Universidade de Oxford / Império Asteca / Machu Picchu
Qual é o metal líquido na temperatura ambiente?: Mercúrio / Chumbo / Alumínio
Quantos dentes tem um adulto, com os sisos?: 32 / 28 / 36
Em que estado nasce o rio São Francisco?: Minas Gerais / Bahia / Goiás
Qual fruta é uma baga, para a botânica?: Banana / Morango / Framboesa
Qual ave voa para trás?: Beija-flor / Andorinha / Pombo
Quem pintou a Mona Lisa?: Leonardo da Vinci / Michelangelo / Picasso
Em que ano o Titanic afundou?: 1912 / 1898 / 1925
Quantos Oscars o filme Titanic ganhou?: 11 / 8 / 14
Qual foi a primeira capital do Brasil?: Salvador / Rio de Janeiro / São Vicente
Qual oceano é o maior?: Pacífico / Atlântico / Índico
Quantos minutos tem um dia?: 1.440 / 1.240 / 2.400
De que país vieram as batatas?: Peru / Irlanda / Alemanha
Qual é o animal mais rápido do mundo?: Falcão-peregrino / Guepardo / Cavalo
Quantas cordas tem um violão comum?: 6 / 5 / 7
Em que cidade fica a estátua original de Davi?: Florença / Roma / Veneza
Qual estado brasileiro é o maior?: Amazonas / Pará / Mato Grosso
Quantos jogadores tem um time de vôlei em quadra?: 6 / 5 / 7
Em que cidade o 14-Bis de Santos Dumont voou?: Paris / São Paulo / Nova York
Qual é o maior animal que já existiu?: Baleia-azul / Tiranossauro / Mamute
Quanto tempo a luz do Sol leva para chegar aqui?: 8 minutos / 8 segundos / 8 horas
Qual é a cor do sangue do polvo?: Azul / Verde / Vermelho
Quantas casas tem um tabuleiro de xadrez?: 64 / 81 / 100
Qual país tem mais fusos horários?: França / Rússia / Estados Unidos
Em que país nasceu a Carmen Miranda?: Portugal / Brasil / Espanha
Qual foi o primeiro longa animado da Disney?: Branca de Neve / Pinóquio / Cinderela
Quantas temporadas tem a série Friends?: 10 / 8 / 12
Qual cantor era o Rei do Baião?: Luiz Gonzaga / Dominguinhos / Jackson do Pandeiro
Quantos anos durou a Guerra dos Cem Anos?: 116 / 100 / 88
O amendoim é parente de quem?: Do feijão / Da castanha / Do milho
De que é feito o tofu?: Soja / Leite / Arroz
Qual é a montanha mais alta do Brasil?: Pico da Neblina / Pico da Bandeira / Monte Roraima
Qual destes bichos é um mamífero que bota ovo?: Ornitorrinco / Morcego / Pinguim
Quantos lados tem um heptágono?: 7 / 6 / 8
`).map((l) => { const i = l.indexOf('?: '); return { q: l.slice(0, i + 1), op: l.slice(i + 3).split(' / ') }; });

/* Infiltrado: debates de mesa (o grupo conversa para fechar consenso em 1 opção; o infiltrado tenta rachar sem dar bandeira) */
const DEBATES = `
Qual é o pior crime culinário em festa brasileira?: Uva-passa no salpicão / Ketchup na pizza / Feijão por baixo do arroz
Se a mesa inteira ganhasse na Mega-Sena hoje, o que fariam primeiro?: Comprar uma ilha juntos / Sumir sem avisar ninguém / Pagar todas as dívidas e churrasco
O que mais destrói a paz de um almoço de domingo?: Briga de política / Perguntar dos namoradinhos / Alguém sumir na hora da louça
Qual desculpa ninguém acredita mais?: "Já estou saindo" / "Não vi a mensagem" / "Meu celular descarregou"
O que dá mais raiva numa viagem em grupo?: Quem demora duas horas no banho / Quem reclama de tudo / Quem nunca paga a vaquinha
Qual é o maior teste de amizade de verdade?: Ajudar numa mudança / Emprestar dinheiro / Falar que o corte de cabelo ficou ruim
Se um ET pousasse no Brasil hoje, onde devia ir primeiro?: Numa feira comer pastel / No Carnaval do Rio / Num churrasco de família
Qual é o pior lugar para dar vontade de ir ao banheiro?: No meio do trânsito / Na casa do crush / No meio do filme no cinema
O que define uma pessoa que já virou adulta de vez?: Ficar feliz comprando pano de prato / Reclamar do preço do azeite / Dormir às dez no sábado
Qual desses poderes causaria mais caos nesta mesa?: Ler pensamentos por 10 minutos / Ver o histórico de busca de todos / Saber quem já mentiu hoje
O que mais entrega que alguém está mentindo?: Falar detalhe demais / Rir nervoso / Mudar de assunto rápido
Qual é o pior jeito de acordar no domingo?: Furadeira do vizinho / Som alto de carro na rua / Grupo da família tocando sem parar
Se esta mesa fosse para um reality show, quem duraria menos?: Quem perde a paciência rápido / Quem fala demais / Quem não lava uma louça
Qual comida justifica atravessar a cidade inteira?: Pastel de feira / Churrasco caprichado / Pão de queijo saindo do forno
O que mais dá vergonha alheia em festa?: Pessoa cantando desafinado no karaokê / Tio fazendo discurso bêbado / Gente brigando por lembrancinha
Qual é a maior mentira que todo brasileiro conta?: "Segunda eu começo a dieta" / "Vamos marcar um dia" / "Tô chegando em cinco minutos"
O que você salvaria primeiro se a casa alagasse?: Celular e carregador / O bicho de estimação / Álbum de fotos e documentos
Qual é o melhor assento numa viagem longa?: Janela pra dormir / Corredor pra ir ao banheiro / Banco da frente no carro
O que mais estraga um primeiro encontro?: A pessoa só falar do ex / Mexer no celular o tempo todo / Tratar mal o garçom
Qual é o pior presente de amigo secreto?: Meia sem graça / Caneca genérica / Sabonete de farmácia
O que mais divide uma família na hora do Natal?: Onde vai ser a ceia / A hora de abrir os presentes / Quem levou o prato pronto do mercado
Se tivesse que deletar um hábito do mundo, qual sumia?: Mandar áudio de 6 minutos / Furar fila / Deixar louça de molho três dias
Qual é o maior perrengue chique?: Ir pra praia e chover tudo / Comprar roupa bonita que aperta / Ficar em hotel bonito sem Wi-Fi
O que nunca pode faltar numa sexta-feira boa?: Comida gostosa / Gente animada / Nenhuma obrigação no sábado
Qual situação dá mais desespero instantâneo?: Bater a porta com a chave dentro / Mandar mensagem no grupo errado / Ouvir "precisamos conversar"
O que faz alguém virar o vilão do condomínio?: Fazer obra às 8h de sábado / Estacionar torto em duas vagas / Fofocar no grupo do prédio
Qual é o jeito mais honesto de furar um rolê?: Dizer que quer ficar em casa / Inventar dor de barriga / Sumir e responder só amanhã
O que merece medalha olímpica de paciência?: Explicar celular pros pais / Esperar em fila de banco / Montar móvel sem manual
Qual clássico de infância todo mundo finge que não gostava, mas amava?: Desenho de sábado de manhã / Novela das sete / Música brega no rádio
O que mais revela o caráter de uma pessoa?: Como trata o garçom / Se devolve o carrinho do mercado / Se divide a última batata frita
Qual é a pior coisa de morar sozinho?: Ter que decidir o que comer todo dia / Pagar todos os boletos / Matar barata sozinho
O que mais salva um domingo chuvoso?: Filme no sofá com cobertor / Café passado com bolo / Dormir a tarde inteira
`.trim().split('\n').map((l) => { const i = l.indexOf('?: '); return { q: l.slice(0, i + 1), op: l.slice(i + 3).split(' / ') }; });

/* Infiltrado: termômetro de 1 (odeio) a 5 (amo). O grupo tenta dar notas próximas sem falar; o infiltrado tenta puxar para longe */
const TERMO = `
Uva-passa no arroz
Áudio de cinco minutos no WhatsApp
Acordar cedo no domingo
Churrasco de família
Pão de queijo quentinho
Praia lotada no feriado
Ketchup na pizza
Música alta do vizinho
Frio de cobertor e chuva
Segunda-feira de manhã
Brigadeiro de panela
Filme dublado no cinema
Ir ao dentista
Fazer amigo secreto
Comida apimentada
Receber visita sem avisar
Dormir depois do almoço
Cuscuz paulista
Ir à academia às seis da manhã
Karaokê com a família
Pagar a conta dividida por igual
Viajar de ônibus por dez horas
Pastel de feira com caldo de cana
Coentro na comida
Festa surpresa pra você
Sair de casa no domingo à noite
Café sem açúcar
Lavar a louça do almoço
Assistir novela antiga
Passar o Ano-Novo na praia
Bolo de cenoura com chocolate
Conversar com estranho na fila
Ficar sem internet um fim de semana
`.trim().split('\n').map((l) => l.trim());

module.exports = { CHAVES, CHAVE_NOMES, AGENTES, PROIBIDAS, SINTONIAS, FATOS, DEBATES, TERMO };
