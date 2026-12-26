// Reforço de cultura.js: palavras dos Agentes (até 9 letras), Palavra Proibida, Infiltrado e Mata-mata. Mesmos formatos.
const AGENTES = `Caverna|Lagoa|Cascata|Farol|Âncora|Canoa|Remo|Bússola|Mochila|Barraca|Fogueira|Lanterna|Trilha|Safári|Zebra|Camelo|Panda|Gorila|Lobo|Raposa|Veado|Coruja|Águia|Pavão|Papagaio|Pato|Cisne|Formiga|Mosca|Mosquito|Borboleta|Minhoca|Caracol|Polvo|Lula|Camarão|Golfinho|Foca|Jacaré|Dinossauro|Sereia|Unicórnio|Fada|Duende|Gigante|Anão|Lobisomem|Feitiço|Poção|Varinha|Cartola|Truque|Trono|Cavaleiro|Armadura|Flecha|Canhão|Pólvora|Tanque|Trincheira|General|Mapa-múndi|Globo|Passaporte|Turista|Mirante|Teleférico|Cassino|Roleta|Loteria|Cofre|Moeda|Cheque|Salário|Imposto|Greve|Fábrica|Chaminé|Motor|Pneu|Volante|Buzina|Semáforo|Multa|Garagem|Oficina|Gasolina|Caminhão|Trator|Guincho|Metrô|Táxi|Pedágio|Túnel|Estrada|Calçada|Poste|Farmácia|Padaria|Mercado|Feira|Açougue|Restaurante|Garçom|Cardápio|Gorjeta|Tempero|Alho|Cebola|Tomate|Batata|Cenoura|Milho|Abacaxi|Morango|Coco|Manga|Pera|Maçã|Pêssego|Amendoim|Pudim|Brigadeiro|Paçoca|Pastel|Coxinha|Lasanha|Sushi|Salada|Molho|Farinha|Forno|Geladeira|Colher|Xícara|Bule|Bandeja|Avental|Vassoura|Balde|Esponja|Ralo|Torneira|Chuveiro|Banheira|Tapete|Cortina|Abajur|Lustre|Almofada|Cobertor|Pijama|Chinelo|Bota|Meia|Luva|Cinto|Gravata|Colar|Brinco|Pulseira|Batom|Esmalte|Peruca|Bigode|Careca|Tatuagem|Cicatriz|Ruga|Joelho|Cotovelo|Ombro|Barriga|Umbigo|Costela|Pulmão|Estômago|Músculo|Vacina|Febre|Gripe|Tosse|Espirro|Raio-X|Cirurgia|Muleta|Maca|Cientista|Átomo|Ímã|Laser|Telescópio|Cometa|Eclipse|Marte|Saturno|Galáxia|Alienígena|Gravidade|Antena|Teclado|Mouse|Vírus|Tela|Fone|Controle|Joystick|Placar|Juiz de gol|Torcida|Estádio|Goleiro|Pênalti|Apito|Skate|Surfe|Boxe|Judô|Tênis|Basquete|Golfe|Natação|Mergulho|Paraquedas|Maratona|Pódio|Recorde|Violino|Flauta|Tambor|Sanfona|Maestro|Coral|Rock|Funk|Forró|Tango|Balé|Fantasia|Confete|Serpentina|Desfile|Trenó|Rena|Peru|Panetone|Pinheiro|Sino|Anjo|Diabo|Santo|Milagre|Profeta|Múmia egípcia|Pirâmide|Faraó|Templo|Ruína|Fóssil|Museu|Estátua|Escultura|Moldura|Pincel|Tinta|Lápis|Borracha|Régua|Caderno|Lousa|Recreio|Prova|Diploma|Professor|Aluno|Biblioteca|Poeta|Rima|Lenda|Herói|Vilão|Refém|Resgate|Sirene|Bombeiro|Incêndio|Extintor|Enchente|Furacão|Terremoto|Avalanche|Neblina|Orvalho|Garoa|Granizo|Maré|Onda|Coral marinho|Concha|Pérola|Diamante|Rubi|Mina|Petróleo|Usina|Bateria solar|Ampulheta|Cronômetro|Agenda|Feriado|Férias|Domingo|Década|Futuro|Passado|Destino|Horóscopo|Amuleto|Trevo|Ferradura|Fofoca|Fã|Autógrafo|Camarim|Plateia|Aplauso|Vaia|Comédia|Drama|Suspense|Dublê|Roteiro|Claquete|Tapa|Abraço|Lágrima|Sorriso|Cócega|Soluço|Ronco|Bocejo|Pesadelo|Travesseiro|Berço|Fralda|Chupeta|Mamadeira|Gêmeos|Padrinho|Herança|Divórcio|Aliança|Buquê|Véu|Altar|Convite|Balada|Ressaca|Brinde|Rolha|Taça|Canudo|Gelatina|Chiclete|Pirulito|Algodão|Seda|Couro|Lã|Agulha|Alfinete|Zíper|Bolso|Costura|Cabide|Armário|Gaveta|Cadeado|Alarme|Campainha|Porteiro|Síndico|Condomínio|Aluguel|Reforma|Tijolo|Cimento|Serrote|Parafuso|Furadeira|Corrente|Gancho|Bronze|Banco|Planta|Vela|Cabo|Carta|Chave|Ponto|Rede|Pilha|Bala|Nota|Grama|Cobra|Gato|Cana|Peça|Capa|Folha|Bomba|Palmeira`.split('|').filter((w) => w.length <= 9);

const PROIBIDAS = `
Tesoura: cortar, papel, cabelo, ponta
Dinheiro: pagar, nota, banco, rico
Escova de dentes: boca, pasta, limpar, manhã
Lençol: cama, dormir, cobrir, fantasma
Sofá: sentar, sala, televisão, almofada
Tapete: chão, pisar, sala, voador
Liquidificador: bater, suco, vitamina, cozinha
Fogão: cozinhar, fogo, panela, gás
Panela de pressão: feijão, barulho, cozinhar, explodir
Garfo: comer, espetar, faca, talher
Vassoura: varrer, bruxa, chão, limpar
Torneira: água, abrir, pingar, pia
Lâmpada: luz, acender, ideia, gênio
Chave: porta, abrir, trancar, perder
Janela: vidro, abrir, vento, casa
Gravata: pescoço, terno, nó, trabalho
Batom: boca, vermelho, maquiagem, beijo
Perfume: cheiro, pescoço, vidro, borrifar
Salto alto: sapato, mulher, pé, festa
Pijama: dormir, roupa, noite, cama
Bigode: rosto, pelo, barba, homem
Careca: cabelo, cabeça, liso, peruca
Unha: dedo, cortar, roer, esmalte
Joelho: perna, dobrar, ralar, corpo
Cotovelo: braço, dobrar, dor, corpo
Umbigo: barriga, buraco, bebê, corpo
Suor: calor, água, correr, axila
Febre: quente, termômetro, doente, testa
Gripe: tosse, nariz, doente, vacina
Vacina: agulha, braço, doença, posto
Farmácia: remédio, comprar, médico, dor
Hospital: médico, doente, maca, enfermeira
Ambulância: sirene, hospital, carro, emergência
Metrô: trem, túnel, estação, cidade
Trem: trilho, vagão, estação, apito
Moto: roda, capacete, duas, acelerar
Caminhão: grande, estrada, carga, motorista
Pneu: carro, roda, furar, borracha
Buzina: carro, barulho, trânsito, apertar
Multa: trânsito, pagar, velocidade, guarda
Pedágio: estrada, pagar, cancela, carro
Posto de gasolina: carro, abastecer, combustível, frentista
Barco: água, remar, mar, vela
Navio: mar, grande, viagem, Titanic
Paraquedas: pular, avião, abrir, cair
Helicóptero: voar, hélice, piloto, pousar
Foguete: espaço, Lua, subir, astronauta
Lua: noite, céu, astronauta, cheia
Sol: quente, céu, dia, amarelo
Arco-íris: cores, chuva, céu, pote
Trovão: raio, chuva, barulho, medo
Neve: frio, branca, boneco, gelo
Vulcão: lava, montanha, explodir, quente
Ilha: água, coqueiro, deserta, mar
Deserto: areia, camelo, quente, água
Cachoeira: água, cair, pedra, banho
Floresta: árvore, bicho, mato, verde
Rede: deitar, balançar, varanda, dormir
Pescaria: peixe, vara, isca, rio
Vaca: leite, pasto, boi, mugir
Galinha: ovo, pena, frango, ciscar
Porco: lama, bacon, rosa, animal
Cavalo: montar, galopar, animal, sela
Elefante: tromba, grande, cinza, orelha
Macaco: banana, árvore, pular, animal
Leão: juba, rei, selva, rugir
Zebra: listra, preto, branco, cavalo
Canguru: pular, bolsa, Austrália, filhote
Panda: bambu, China, preto, urso
Polvo: tentáculo, mar, oito, tinta
Baleia: mar, grande, peixe, azul
Golfinho: mar, inteligente, pular, peixe
Papagaio: falar, verde, pirata, ave
Coruja: noite, olho, ave, sabedoria
Borboleta: asa, lagarta, casulo, voar
Formiga: pequena, açúcar, trabalho, fila
Abelha: mel, picar, colmeia, amarela
Lagartixa: parede, rabo, pequena, inseto
Capivara: roedor, rio, grande, calma
Jacaré: boca, rio, dente, verde
Banana: amarela, macaco, casca, fruta
Limão: azedo, verde, suco, fruta
Coco: água, praia, fruta, casca
Morango: vermelho, fruta, chantili, semente
Batata frita: óleo, sal, ketchup, hambúrguer
Hambúrguer: pão, carne, queijo, lanche
Cachorro-quente: salsicha, pão, molho, festa
Sushi: peixe, arroz, Japão, cru
Lasanha: massa, queijo, camada, forno
Macarrão: massa, molho, Itália, água
Feijão: arroz, preto, panela, grão
Arroz: feijão, branco, grão, panela
Farofa: farinha, churrasco, seca, bacon
Queijo: leite, rato, pizza, amarelo
Pudim: leite condensado, calda, furo, doce
Gelatina: tremer, doce, geladeira, cor
Chiclete: mastigar, bola, grudar, doce
Paçoca: amendoim, junina, doce, esfarelar
Miojo: três minutos, macarrão, água, tempero
Café: preto, xícara, acordar, quente
Suco: fruta, beber, laranja, copo
Água de coco: praia, canudo, verde, beber
Rodízio: comer, pizza, carne, garçom
Garçom: restaurante, servir, bandeja, gorjeta
Cardápio: restaurante, escolher, comida, prato
Gorjeta: garçom, dinheiro, dez, restaurante
Feira: fruta, barraca, pastel, rua
Supermercado: comprar, carrinho, comida, caixa
Shopping: loja, comprar, cinema, escada rolante
Escada rolante: subir, shopping, degrau, andar
Promoção: desconto, barato, preço, loja
Cartão de crédito: pagar, senha, banco, fatura
Loteria: número, ganhar, dinheiro, aposta
Entrevista de emprego: trabalho, currículo, vaga, chefe
Férias: trabalho, viajar, descanso, escola
Reunião: trabalho, chefe, mesa, falar
Chefe: trabalho, mandar, empresa, patrão
Demissão: trabalho, mandar embora, chefe, emprego
Greve: parar, trabalho, protesto, ônibus
Vestibular: prova, faculdade, estudar, passar
Recreio: escola, intervalo, lanche, brincar
Cola: prova, copiar, grudar, escola
Boletim: nota, escola, pais, prova
Formatura: diploma, beca, escola, festa
Dicionário: palavra, livro, significado, procurar
Biblioteca: livro, silêncio, ler, emprestar
Carta: escrever, envelope, correio, selo
Jornal: notícia, papel, ler, televisão
Podcast: ouvir, falar, episódio, conversa
Meme: internet, engraçado, imagem, rir
Emoji: carinha, celular, mensagem, rir
Wi-Fi: internet, senha, sinal, celular
Bateria: carregar, celular, acabar, tocar
Fone de ouvido: música, ouvir, orelha, fio
Videogame: jogar, controle, fase, televisão
YouTube: vídeo, canal, assistir, inscrever
TikTok: vídeo, dancinha, celular, curto
Drone: voar, câmera, controle, hélice
Robô: máquina, metal, futuro, aspirador
Inteligência artificial: computador, robô, pergunta, resposta
Violão: corda, tocar, música, madeira
Piano: tecla, preto, tocar, música
Sanfona: forró, abrir, Gonzaga, tocar
Pandeiro: samba, bater, mão, tocar
Funk: dança, Rio, batida, baile
Sertanejo: dupla, chapéu, música, sofrer
Balé: dança, ponta, saia, bailarina
Circo: palhaço, lona, picadeiro, mágico
Teatro: palco, ator, peça, plateia
Museu: arte, antigo, quadro, visitar
Estátua: parada, pedra, praça, Liberdade
Torre Eiffel: Paris, França, ferro, alta
Pirâmide: Egito, faraó, triângulo, múmia
Muralha da China: parede, longa, Ásia, muro
Disney: Mickey, parque, castelo, filme
Copacabana: praia, Rio, calçadão, réveillon
Amazônia: floresta, rio, verde, Manaus
Goleiro: gol, luva, defender, futebol
Pênalti: gol, chutar, goleiro, falta
Juiz de futebol: apito, cartão, jogo, falta
Cartão vermelho: expulsar, juiz, jogo, falta
Copa do Mundo: futebol, seleção, taça, quatro anos
Vôlei: rede, bola, saque, quadra
Basquete: cesta, bola, alto, NBA
Surfe: onda, prancha, mar, praia
Skate: rodinha, manobra, rampa, rua
Boxe: luta, luva, soco, ringue
Xadrez: tabuleiro, rei, peão, jogo
Dominó: peça, número, mesa, jogo
Bingo: número, cartela, gritar, igreja
Pipa: linha, vento, céu, papel
Esconde-esconde: contar, procurar, brincar, achar
Amarelinha: pular, chão, giz, céu
Boneca: brincar, menina, Barbie, bebê
Quebra-cabeça: peça, montar, encaixar, imagem
Cupido: flecha, amor, asa, coração
Beijo: boca, namorado, lábio, amor
Abraço: braço, apertar, carinho, corpo
Saudade: sentir, falta, longe, lembrar
Vergonha: vermelho, mico, esconder, rosto
Sonho: dormir, noite, imaginar, padaria
Pesadelo: dormir, medo, acordar, ruim
Bocejo: sono, boca, abrir, contagioso
Risada: engraçado, piada, boca, alto
Piada: rir, contar, engraçada, pavê
Lágrima: chorar, olho, triste, água
Superstição: azar, gato preto, sorte, acreditar
Horóscopo: signo, estrela, previsão, jornal
Cartomante: futuro, baralho, bola de cristal, prever
Papa: Vaticano, igreja, católico, branco
Anjo: asa, céu, auréola, guarda
Diabo: inferno, vermelho, chifre, mal
Noé: arca, bicho, chuva, Bíblia
Saci: perna, gorro, cachimbo, vento
Curupira: pé, floresta, cabelo, trás
Lobisomem: lua cheia, homem, pelo, uivar
Mula sem cabeça: fogo, folclore, animal, padre
Fada do dente: moeda, travesseiro, criança, noite
Duende: verde, pequeno, orelha, floresta
Dragão: fogo, asa, castelo, voar
King Kong: gorila, prédio, gigante, avião
Godzilla: monstro, Japão, gigante, cidade
Chaves: barril, vila, Quico, México
Mônica: coelhinho, dentuça, Cebolinha, vermelho
Super Mario: encanador, cogumelo, bigode, princesa
Pikachu: Pokémon, amarelo, raio, Ash
Titanic, o filme: navio, Jack, Rose, gelo
Senna: Fórmula 1, corrida, capacete, piloto
Michael Jackson: moonwalk, luva, pop, Thriller
Roberto Carlos: rei, especial, Natal, emoções
Anitta: funk, cantora, Rio, rebolar
Ivete Sangalo: axé, Bahia, cantora, trio
Neymar: futebol, Santos, cair, jogador
Einstein: gênio, língua, cabelo, relatividade
Trenó: Papai Noel, rena, neve, puxar
Rena: trenó, nariz, Natal, chifre
Presépio: Jesus, manjedoura, Natal, igreja
Ceia: Natal, meia-noite, peru, jantar
Réveillon: ano, branco, fogos, meia-noite
Fogos de artifício: céu, barulho, Ano-Novo, explodir
Champanhe: estourar, brinde, rolha, taça
Halloween: abóbora, doce, bruxa, outubro
+ Boquete: boca, sexo, chupar, oral
+ Vibrador: sexo, mulher, pilha, prazer
+ Orgasmo: prazer, sexo, gemer, fingir
+ Viagra: azul, comprimido, homem, levantar
+ Suruba: sexo, muitos, grupo, festa
+ Lubrificante: escorregar, sexo, gel, seco
+ Amante: marido, escondido, traição, armário
Balada: dançar, noite, música, bebida
+ Vômito: beber, passar mal, boca, enjoo
+ Vodca: bebida, Rússia, transparente, álcool
+ Virgem: signo, primeira vez, sexo, nunca
+ Calcinha: roupa, mulher, baixo, renda
+ Tapa na bunda: mão, bater, sexo, barulho
+ Rapidinha: sexo, tempo, pressa, minuto
+ Cueca furada: roupa, buraco, homem, velha
+ Sex shop: loja, brinquedo, adulto, sexo
+ Swing: casal, trocar, sexo, festa
+ Pole dance: barra, dançar, sensual, girar
+ Amigo colorido: benefício, sexo, namorar, amizade
+ Bêbado: beber, tonto, álcool, cair
Boleto: pagar, conta, banco, vencer
Churrasco: carne, carvão, domingo, picanha
Academia: malhar, peso, treino, músculo
Fofoca: falar, segredo, vida, vizinho
Sogra: mãe, casamento, esposa, marido
Panetone: Natal, frutas, passas, chocolate
Engarrafamento: trânsito, carro, parado, demora
Amigo secreto: presente, sortear, Natal, adivinhar
Despertador: acordar, alarme, manhã, celular
Ressaca: beber, cabeça, dia seguinte, álcool
Selfie: foto, celular, próprio, câmera
Áudio: ouvir, WhatsApp, mensagem, longo
+ Motel: quarto, sexo, casal, cama
+ Camisinha: sexo, proteção, preservativo, usar
+ Nudes: foto, pelado, mandar, celular
+ Ex: namoro, terminar, passado, mensagem
`;

const SINTONIAS = `
Comida para o resto da vida: Pizza, Churrasco, Lasanha, Sushi
Sobremesa de domingo: Pudim, Sorvete, Mousse, Pavê
Bebida quente: Café, Chá, Chocolate quente, Quentão
Coisa para passar no pão: Manteiga, Requeijão, Geleia, Doce de leite
Prato de vó: Feijão, Macarrão, Bolinho de chuva, Sopa
Comida de boteco: Torresmo, Bolinho, Batata frita, Calabresa
Prato de festa junina: Canjica, Pamonha, Milho, Pé de moleque
Molho do lanche: Ketchup, Maionese, Mostarda, Barbecue
Pior legume: Jiló, Quiabo, Berinjela, Beterraba
Carne do churrasco: Picanha, Maminha, Costela, Coração
Bicho de estimação: Cachorro, Gato, Peixe, Papagaio
Bicho mais fofo: Coelho, Panda, Coala, Pinguim
Bicho mais inteligente: Golfinho, Polvo, Corvo, Chimpanzé
Bicho mais preguiçoso: Preguiça, Coala, Gato, Hipopótamo
Animal da fazenda: Vaca, Porco, Cavalo, Galinha
Animal que daria um bom chefe: Leão, Coruja, Lobo, Galo
Dinossauro para ter em casa: Tiranossauro, Triceratops, Pterossauro, Velociraptor
Herói para salvar o Brasil: Batman, Homem-Aranha, Super-Homem, Mulher-Maravilha
Vilão para jantar: Coringa, Darth Vader, Thanos, Malévola
Personagem do Chaves: Chaves, Kiko, Seu Madruga, Chiquinha
Personagem da Turma da Mônica: Mônica, Cebolinha, Cascão, Magali
Princesa da Disney: Cinderela, Ariel, Bela, Mulan
Lenda do folclore: Saci, Curupira, Iara, Boto
Bruxo do bem: Harry Potter, Gandalf, Hermione, Merlin
Tipo de filme: Comédia, Terror, Ação, Romance
Petisco de cinema: Pipoca salgada, Pipoca doce, Chocolate, Refrigerante
Coisa para fazer em um feriado: Dormir, Viajar, Churrasco, Série
Lugar para morar: Praia, Campo, Cidade grande, Montanha
Cidade para passar o Carnaval: Rio, Salvador, Recife, Ouro Preto
País para visitar: Itália, Japão, França, Estados Unidos
Lugar para se esconder: Armário, Embaixo da cama, Atrás da cortina, Banheiro
Cômodo da casa: Sala, Quarto, Cozinha, Varanda
Objeto para salvar do incêndio: Celular, Fotos, Documentos, Computador
Aplicativo que não dá para apagar: WhatsApp, Instagram, YouTube, Mapa
Coisa que irrita no grupo da família: Bom dia, Corrente, Áudio longo, Foto tremida
Motivo de briga em casa: Louça, Controle remoto, Dinheiro, Banheiro
Tarefa menos ruim: Varrer, Cozinhar, Estender roupa, Regar planta
Matéria da escola: Matemática, História, Educação Física, Português
Profissão perigosa: Bombeiro, Policial, Dublê, Eletricista
Profissão mais tranquila: Bibliotecário, Jardineiro, Pescador, Padeiro
Coisa cara que vale a pena: Colchão, Viagem, Celular, Cafeteira
Presente para a mãe: Flores, Perfume, Roupa, Panela
Presente para o pai: Meia, Ferramenta, Cerveja, Camisa
Presente de amigo secreto: Chocolate, Caneca, Livro, Toalha
Coisa que o Papai Noel faz em janeiro: Dorme, Viaja, Faz dieta, Paga boleto
Enfeite de Natal: Estrela, Bola, Pisca-pisca, Guirlanda
Música de Natal: Bate o Sino, Noite Feliz, Então É Natal, Jingle Bells
Cor para o Ano-Novo: Branco, Amarelo, Vermelho, Verde
Simpatia de Ano-Novo: Pular ondas, Lentilha, Uva, Roupa íntima nova
Dança de festa: Macarena, Conga, Robô, Passinho
Instrumento: Violão, Piano, Bateria, Sanfona
Cantor de karaokê: Raça Negra, Roberto Carlos, Marília Mendonça, Legião Urbana
Década com as melhores músicas: Anos 70, Anos 80, Anos 90, Anos 2000
Moda que podia voltar: Pochete, Ombreira, Calça boca de sino, Polaina
Penteado ousado: Moicano, Mullet, Careca, Black power
Tatuagem clichê: Âncora, Infinito, Coração, Tribal
Lugar para tatuar: Braço, Costas, Perna, Pescoço
Esporte radical: Paraquedas, Asa-delta, Rapel, Surfe
Brinquedo do parque: Montanha-russa, Roda-gigante, Bate-bate, Carrossel
Brincadeira de rua: Esconde-esconde, Queimada, Pega-pega, Taco
Jogo de tabuleiro: Banco Imobiliário, Detetive, War, Imagem e Ação
Jogo de baralho: Truco, Buraco, Pôquer, Paciência
Fase da vida: Infância, Adolescência, Vida adulta, Velhice
Hora do dia: Manhã, Tarde, Noite, Madrugada
Elemento: Fogo, Água, Terra, Ar
Invenção mais importante: Roda, Internet, Luz elétrica, Geladeira
Arma contra zumbi: Taco, Panela, Motosserra, Vassoura
Lugar para fugir de zumbi: Shopping, Ilha, Presídio, Telhado
Coisa para levar à Lua: Bandeira, Pizza, Cachorro, Violão
Primeira coisa a comprar rico: Casa, Carro, Viagem, Pagar dívidas
Barulho relaxante: Chuva, Mar, Ventilador, Fogueira
Cheiro bom: Café, Chuva, Bolo assando, Roupa limpa
Cheiro ruim: Meia suja, Peixe, Lixo, Cigarro
Momento de silêncio constrangedor: Elevador, Velório, Primeiro encontro, Parabéns
Coisa que se faz escondido: Comer doce, Chorar, Dormir, Olhar o celular
Parte do corpo que mais dói: Dedinho do pé, Costas, Cabeça, Dente
Doença de quem quer faltar: Virose, Enxaqueca, Febre, Dor nas costas
Objeto de vilão: Capa, Gato branco, Anel, Bengala
Desculpa para terminar: Não é você, sou eu, Preciso de um tempo, Te vejo como amigo, Foco no trabalho
Fila mais chata: Banco, Banheiro, Mercado, Hospital
Coisa para levar à praia: Guarda-sol, Cadeira, Cooler, Caixa de som
Item da ceia que sobra: Uva-passa, Peru, Farofa, Panetone
Pior hora para o celular morrer: No Uber, No banco, Na balada, Na viagem
Desculpa para não sair: Cansaço, Chuva, Dor de cabeça, Sem dinheiro
Visita mais temida: Sogra, Vendedor, Síndico, Primo folgado
Acompanhamento do açaí: Banana, Granola, Leite em pó, Morango
Primeira coisa ao acordar: Celular, Banheiro, Café, Soneca
Lugar para tirar um cochilo: Rede, Sofá, Ônibus, Cama da vó
`.trim().split('\n').filter((l) => !l.startsWith('Desculpa para terminar')).join('\n');

const FATOS = `
Qual é a capital do Canadá?: Ottawa / Toronto / Montreal
Qual é a capital da Turquia?: Ancara / Istambul / Esmirna
Qual é a capital da Suíça?: Berna / Zurique / Genebra
Qual é a capital do Marrocos?: Rabat / Casablanca / Marrakech
Qual é a capital de Santa Catarina?: Florianópolis / Joinville / Blumenau
Qual é a capital do Acre?: Rio Branco / Porto Velho / Boa Vista
Qual é a capital do Tocantins?: Palmas / Araguaína / Macapá
Qual é o maior deserto quente do mundo?: Saara / Gobi / Atacama
Qual é o menor estado do Brasil?: Sergipe / Alagoas / Espírito Santo
Qual destes países não fica na América do Sul?: Panamá / Suriname / Equador
Em que país fica Machu Picchu?: Peru / Bolívia / México
Em que país fica o Taj Mahal?: Índia / Turquia / Paquistão
De que país é o croissant, na receita que inspirou o francês?: Áustria / Espanha / Bélgica
Qual língua se fala em Angola?: Português / Francês / Inglês
Qual país não tem a bandeira retangular?: Nepal / Butão / Japão
Qual é o maior planeta do Sistema Solar?: Júpiter / Saturno / Netuno
Qual planeta tem os anéis mais famosos?: Saturno / Urano / Marte
Qual planeta fica mais perto do Sol?: Mercúrio / Vênus / Marte
Quantos planetas tem o Sistema Solar?: 8 / 9 / 7
De que é feito principalmente o Sol?: Hidrogênio / Fogo / Oxigênio
Qual é o símbolo químico do ouro?: Au / Ou / Or
Qual é o símbolo químico da prata?: Ag / Pr / Pt
A quantos graus a água ferve ao nível do mar?: 100 / 90 / 120
Qual gás a planta usa na fotossíntese?: Gás carbônico / Oxigênio / Nitrogênio
Qual é o material natural mais duro?: Diamante / Ferro / Granito
Qual é o maior órgão do corpo?: Pele / Fígado / Intestino
Onde fica o menor osso do corpo?: Ouvido / Nariz / Dedo do pé
Que órgão filtra o sangue e faz a urina?: Rim / Pâncreas / Baço
Qual tipo de sangue é o doador universal?: O negativo / AB positivo / A positivo
Qual vitamina o sol ajuda a produzir?: D / C / A
Quantas patas tem uma aranha?: 8 / 6 / 10
Qual é a maior ave do mundo?: Avestruz / Condor / Águia
Qual é o mamífero que voa?: Morcego / Esquilo-voador / Ornitorrinco
Como se chama o filhote do cavalo?: Potro / Bezerro / Cabrito
Qual é o coletivo de lobos?: Alcateia / Matilha / Rebanho
O golfinho é o quê?: Mamífero / Peixe / Anfíbio
O tomate é o quê, para a botânica?: Fruto / Raiz / Folha
De que é feita a cachaça?: Cana-de-açúcar / Milho / Mandioca
De que é feita a tapioca?: Mandioca / Arroz / Milho
De que é feito o guacamole?: Abacate / Pepino / Ervilha
Quem descobriu a penicilina?: Alexander Fleming / Louis Pasteur / Isaac Newton
Quem formulou a teoria da relatividade?: Einstein / Newton / Galileu
Quem escreveu Dom Casmurro?: Machado de Assis / José de Alencar / Jorge Amado
Quem escreveu Romeu e Julieta?: Shakespeare / Camões / Cervantes
Quem escreveu Dom Quixote?: Cervantes / Shakespeare / Dante
Quem escreveu O Auto da Compadecida?: Ariano Suassuna / Jorge Amado / Nelson Rodrigues
Quem escreveu O Pequeno Príncipe?: Saint-Exupéry / Júlio Verne / Victor Hugo
Quem criou a Turma da Mônica?: Mauricio de Sousa / Ziraldo / Monteiro Lobato
Quem criou o Menino Maluquinho?: Ziraldo / Mauricio de Sousa / Laerte
Quem pintou o Abaporu?: Tarsila do Amaral / Anita Malfatti / Portinari
Quem pintou A Noite Estrelada?: Van Gogh / Monet / Picasso
Quem pintou o teto da Capela Sistina?: Michelangelo / Rafael / Da Vinci
Em que ano o Brasil virou república?: 1889 / 1822 / 1900
Em que ano o Brasil ficou independente?: 1822 / 1889 / 1500
Quem assinou a Lei Áurea?: Princesa Isabel / Dom Pedro I / Dom João VI
Em que ano Brasília foi inaugurada?: 1960 / 1950 / 1971
Quem projetou a Catedral de Brasília?: Oscar Niemeyer / Lina Bo Bardi / Burle Marx
Em que ano caiu o Muro de Berlim?: 1989 / 1979 / 1995
Em que ano acabou a Segunda Guerra?: 1945 / 1939 / 1950
Quem ganhou a Copa de 2022?: Argentina / França / Croácia
Quem ganhou a Copa de 2014?: Alemanha / Brasil / Espanha
Onde foi a Copa de 2002, a do penta?: Coreia e Japão / França / Alemanha
Onde foi a primeira Copa do Mundo?: Uruguai / Brasil / Itália
Em que país nasceram as Olimpíadas?: Grécia / Itália / Egito
Qual cor não está nos anéis olímpicos?: Roxo / Preto / Amarelo
Quantos jogadores tem um time de basquete em quadra?: 5 / 6 / 7
Quantos sets é preciso ganhar em um jogo de vôlei?: 3 / 2 / 5
Qual destes instrumentos é de sopro?: Saxofone / Violino / Harpa
De que cidade eram os Beatles?: Liverpool / Londres / Manchester
De que cidade era a banda Legião Urbana?: Brasília / São Paulo / Porto Alegre
Quem cantava Evidências, a versão mais famosa?: Chitãozinho e Xororó / Zezé e Luciano / Leandro e Leonardo
Quem canta Garota de Ipanema, com letra de Vinicius?: Tom Jobim / Tim Maia / Djavan
Qual é o nome do leão pai do Simba?: Mufasa / Scar / Timão
Qual é o nome do cachorro do Mickey?: Pluto / Pateta / Banzé
De que cor é o cabelo da Marge Simpson?: Azul / Verde / Roxo
Em que cidade moram Os Simpsons?: Springfield / Quahog / South Park
Qual é o nome da coruja do Harry Potter?: Edwiges / Hermione / Minerva
Qual é a casa do Harry Potter em Hogwarts?: Grifinória / Sonserina / Corvinal
Como se chama o planeta natal do Super-Homem?: Krypton / Asgard / Vulcano
Qual herói tem um martelo?: Thor / Hulk / Flash
Qual é o nome do boneco de neve de Frozen?: Olaf / Sven / Kristoff
Qual é o nome do peixe pai do Nemo?: Marlin / Gill / Bruce
Como se chama a cidade do Bob Esponja?: Fenda do Biquíni / Rocha Lunar / Baía Azul
Quem mora na casa 14, no Chaves?: Dona Clotilde não, é a 71: Dona Florinda / Chaves / Seu Barriga
Que fruta caiu na cabeça de Newton, segundo a lenda?: Maçã / Pera / Laranja
Que bicho a Cuca parece?: Jacaré / Cobra / Sapo
O que o Popeye come para ficar forte?: Espinafre / Brócolis / Feijão
Qual é o dia de São João?: 24 de junho / 13 de junho / 29 de junho
Quem são os reis que visitaram Jesus?: Gaspar, Melchior e Baltazar / Pedro, Tiago e João / Marcos, Lucas e Mateus
Qual rena tem o nariz vermelho?: Rodolfo / Cometa / Cupido
Quantos graus tem um círculo?: 360 / 180 / 400
Quanto é 15% de 200?: 30 / 20 / 35
Que número romano é o L?: 50 / 100 / 500
Qual destes anos foi bissexto?: 2024 / 2023 / 2026
Quantos dias tem fevereiro em ano bissexto?: 29 / 28 / 30
Qual é o idioma mais falado do mundo como língua materna?: Mandarim / Inglês / Espanhol
Qual moeda se usa no Japão?: Iene / Yuan / Won
Qual moeda o Brasil usava antes do real?: Cruzeiro real / Cruzado novo / Réis
Qual animal é o mais alto do mundo?: Girafa / Elefante / Avestruz
Qual é o animal terrestre mais rápido?: Guepardo / Leão / Cavalo
Em que país fica a Torre de Pisa?: Itália / França / Espanha
Como se chama o filhote da ovelha?: Cordeiro / Cabrito / Bezerro
Qual rio passa por Paris?: Sena / Tâmisa / Danúbio
`.split('\n').filter((l) => !/casa 14|croissant|Garota de Ipanema/.test(l)).join('\n');

const CHAVES = {
  filmes: `Cidade dos Anjos~O anjo apaixonado|Sexto Sentido~Eu vejo gente morta|O Iluminado~O hotel assombrado|O Exorcista~A menina possuída|Pânico~A máscara do telefone~grito|Sexta-Feira 13~O acampamento~hoquei|A Hora do Pesadelo~Não durma~pesadelo|Brinquedo Assassino~O boneco Chucky~encapetado|O Silêncio dos Inocentes~Hannibal e Clarice|Psicose~A cena do chuveiro|King Kong~O gorila no prédio|Godzilla~O monstro do Japão|Homens de Preto~Os óculos escuros e o apagador|Independence Day~Os extraterrestres atacam|Armageddon~Os perfuradores no espaço|O Dia Depois de Amanhã~O mundo congelado|Gladiador~O general na arena|Troia~O calcanhar de Aquiles|300~Isto é Esparta|Coração Valente~O rosto azul|Top Gun~Os pilotos de caça|Missão: Impossível~Tom Cruise pendurado|007~Bond, James Bond|John Wick~Mexeram com o cachorro dele|Duro de Matar~O policial no prédio|Mad Max~A estrada no deserto|Kill Bill~A noiva de amarelo|Pulp Fiction~A dança no salão|Bastardos Inglórios~Caçadores de nazistas|Django Livre~O pistoleiro|O Lobo de Wall Street~Dinheiro e festa|A Origem~O sonho dentro do sonho|Ilha do Medo~O detetive no hospício|O Náufrago~Wilson, a bola|À Procura da Felicidade~Pai e filho sem casa|Marley e Eu~O pior cachorro do mundo|Sempre ao Seu Lado~Hachiko|A Culpa É das Estrelas~Ok? Ok|Diário de uma Paixão~O beijo na chuva|Como Eu Era Antes de Você~A cuidadora e o cadeirante|Grease~Nos tempos da brilhantina|Mamma Mia!~As músicas do ABBA|La La Land~Os sonhadores dançando|O Grinch~Quem roubou o Natal|As Patricinhas de Beverly Hills~O closet da Cher|Legalmente Loira~Elle Woods|Click~O controle que avança a vida|O Paizão~Adam Sandler e o menino|Norbit~Eddie Murphy de vários|Todo Poderoso~Jim Carrey vira Deus|O Mentiroso~O advogado que só diz a verdade|Debi e Loide~Dois idiotas na estrada|Uma Noite no Museu~Tudo ganha vida|Jumanji~O jogo da selva|Karatê Kid~Põe e tira a cera|Matilda~A menina dos poderes|Os Goonies~O tesouro do pirata|Os Fantasmas se Divertem~Beetlejuice|Os Caça-Fantasmas~Quem você vai chamar?|Lisbela e o Prisioneiro~Leléu|O Homem do Futuro~Wagner Moura volta no tempo|Se Eu Fosse Você~O casal troca de corpo|De Pernas pro Ar~Ingrid Guimarães|Bacurau~A cidade que sumiu do mapa|Carandiru~O presídio|2 Filhos de Francisco~Zezé e Luciano|O Agente Secreto~Wagner Moura|Minha Mãe É uma Peça~Dona Hermínia|O Auto da Compadecida~João Grilo e Chicó|Tropa de Elite~Capitão Nascimento|Titanic~O navio e o iceberg|Esqueceram de Mim~O menino sozinho em casa|Ainda Estou Aqui~Fernanda Torres`,
  animacoes: `Hércules~De zero a herói|Tarzan~O homem da selva|Pocahontas~As cores do vento|Branca de Neve~Os sete anões|Cinderela~O sapatinho|A Bela Adormecida~A roca e a Malévola|Peter Pan~A Terra do Nunca|Pinóquio~O nariz que cresce|Dumbo~O elefante voador|101 Dálmatas~A Cruella~casacos|A Dama e o Vagabundo~O macarrão a dois|Alice no País das Maravilhas~O coelho atrasado|Mogli~O menino lobo|Robin Hood~A raposa|Enrolados~A Rapunzel|Valente~A arqueira ruiva|Detona Ralph~O vilão de videogame|Operação Big Hero~O robô fofinho|A Princesa e o Sapo~Tiana|Vida de Inseto~As formigas|Soul~O músico no além|Luca~O menino monstro do mar|Red: Crescer É uma Fera~O panda vermelho|Procurando Dory~Continue a nadar|Universidade Monstros~Mike na faculdade|Minions~Bello e banana~amarelinho|Sing~O concurso de canto|Pets~O que os bichos fazem sozinhos|Os Smurfs~Os azuizinhos|O Espanta Tubarões~O peixe mentiroso|Bee Movie~A abelha advogada|Megamente~O vilão azul|O Gato de Botas~O espadachim|Os Croods~A família das cavernas|A Fuga das Galinhas~As galinhas de massinha|A Noiva Cadáver~O noivo e a morta|Coraline~Os olhos de botão|Happy Feet~O pinguim sapateador|Tá Chovendo Hambúrguer~A máquina de comida|Uma Aventura Lego~Tudo é incrível|Homem-Aranha no Aranhaverso~Miles Morales~aranha|Pokémon: O Filme~Mewtwo|O Expresso Polar~O trem do Natal|Klaus~O carteiro e o Papai Noel|Guerreiras do K-Pop~As cantoras caçadoras`,
  series: `Vikings~Ragnar|The Witcher~O bruxo|A Casa do Dragão~Os Targaryen|Elite~A escola rica|Lucifer~O diabo em Los Angeles|Sherlock~O detetive moderno|Arrow~O arqueiro|The Flash~O homem mais rápido|Smallville~O Super-Homem jovem|Teen Wolf~O lobisomem da escola|Diários de um Vampiro~Damon e Stefan|Gossip Girl~A garota do blog|Pretty Little Liars~A misteriosa A|Glee~O coral da escola|Euphoria~Os adolescentes perdidos|Sex Education~A terapia na escola|Heartstopper~Nick e Charlie|Emily em Paris~A americana na França|Sex and the City~Quatro amigas em Nova York|Desperate Housewives~As vizinhas e os segredos|Gilmore Girls~Mãe e filha|Modern Family~A família confusa|Brooklyn Nine-Nine~A delegacia engraçada|Seinfeld~A série sobre nada|ALF~O ETeimoso|Três É Demais~As gêmeas e os tios|Arquivo X~A verdade está lá fora|CSI~A perícia|Law and Order~Polícia e tribunal|Chernobyl~O reator|The Crown~A rainha|Narcos~Pablo Escobar|Better Call Saul~O advogado|The White Lotus~O hotel dos ricos|Você~O stalker da livraria|Tapas e Beijos~Fátima e Sueli|Toma Lá, Dá Cá~Ex-casais vizinhos no condomínio|Carga Pesada~Pedro e Bino|A Diarista~Marinete|Malhação~A escola eterna|Cidade Invisível~O folclore|Senna~O piloto|Chapolin~Não contavam com a minha astúcia|Sítio do Picapau Amarelo~Emília e Narizinho`,
  viloes: `Magneto~O dono do metal|Duende Verde~O inimigo do Homem-Aranha|Doutor Octopus~Os braços mecânicos|Venom~O simbionte|Lex Luthor~O careca rico|Pinguim~O guarda-chuva|Charada~Os enigmas|Duas-Caras~A moeda|Arlequina~A namorada do Coringa|Hera Venenosa~As plantas|Bane~A máscara e as costas do Batman|Ultron~O robô|Jafar~O tapete e a cobra|Hades~O cabelo de fogo|Gaston~O bonitão da vila|Rainha de Copas~Cortem as cabeças|Lotso~O urso cor-de-rosa|Síndrome~O fã rejeitado|Gru~Quer roubar a Lua|Dick Vigarista~Medalha, medalha|Gargamel~O gato e os Smurfs|Team Rocket~Decolando de novo|Freeza~O imperador do espaço|Cell~O perfeito|Orochimaru~A cobra|Sauron~O olho|Saruman~O mago traidor|Draco Malfoy~Meu pai vai saber disso|Dolores Umbridge~O rosa e os gatos|Bellatrix~A bruxa que matou o Sirius|Joffrey~O rei mimado|Cersei~A rainha da taça de vinho|Negan~O taco com arame|Vecna~O monstro de Stranger Things|Homelander~O herói do mal|Norman Bates~O hotel Psicose|Leatherface~A serra elétrica|Samara~A menina do poço|A Freira~O véu preto|Jigsaw~Quer jogar um jogo?|Flora~A Favorita|Bia Falcão~Belíssima|Cristina~Alma Gêmea|Raquel~A gêmea má de Mulheres de Areia|Soraya Montenegro~Maldita lisiada|Tião Galinha~O tesouro do diabinho|Crô~O capacho da Tereza Cristina|Tereza Cristina~Fina Estampa`.split('|').filter((x) => !/^(Tião Galinha|Crô)/.test(x)).join('|'),
  novelas: `A Favorita~Flora ou Donatela|Fina Estampa~Griselda|Renascer~O facão no jequitibá|Cabocla~Zuca e Luís|Sinhá Moça~A luta contra a escravidão|A Escrava Isaura~Leôncio|Terra Nostra~Giuliana e Matteo|América~Sol na fronteira|Cobras e Lagartos~Foguinho|Beleza Pura~A clínica|Ti Ti Ti~Jacques Leclair e Victor Valentim|Cordel Encantado~O sertão e o reino|Verdades Secretas~Angel e Alex|Babilônia~Beatriz e Inês|Segundo Sol~O cantor que fingiu morrer|Amor de Mãe~Lurdes procura Domênico|Travessia~Brisa|Terra e Paixão~A fazenda|Vai na Fé~Sol e Lui Lorenzo|Totalmente Demais~Eliza modelo|Êta Mundo Bom!~Candinho e o burro|Kubanacan~O pescador parrudo|Uga Uga~O índio loiro|Quatro por Quatro~A vingança das quatro|A Próxima Vítima~Quem é o assassino?|Explode Coração~A cigana Dara|O Salvador da Pátria~Sassá Mutema|Pedra sobre Pedra~O homem das flores|Fera Ferida~A cidade do ouro|A Indomada~Greenville|Meu Bem Querer~O amor no sertão|O Beijo do Vampiro~Bóris|Caras e Bocas~O macaco pintor|Morde e Assopra~Os dinossauros e a robô|Os Mutantes~Caminhos do Coração|Os Dez Mandamentos~O mar se abre|Floribella~A babá cantora|Rubi~A vilã linda|Marimar~A moça da praia|Café com Aroma de Mulher~Gaivota|Betty, a Feia~A secretária|Cúmplices de um Resgate~As gêmeas trocadas|Carinha de Anjo~Dulce Maria|Éramos Seis~Dona Lola|Dona Beija~O banho de cachoeira|Pantera~A empresária`.split('|').filter((x) => !/^(Pantera|Meu Bem Querer|Beleza Pura)/.test(x)).join('|'),
  musica: `Gal Costa~MPB|Maria Bethânia~MPB|Chico Buarque~MPB|Milton Nascimento~MPB|Djavan~MPB|Marisa Monte~MPB|Seu Jorge~Samba e soul|Jorge Ben Jor~Samba rock|Belchior~MPB|Fagner~MPB|Alceu Valença~Forró e frevo|Zé Ramalho~MPB|Elba Ramalho~Forró|Dominguinhos~Forró|Cartola~Samba|Beth Carvalho~Samba|Martinho da Vila~Samba|Arlindo Cruz~Samba|Jorge Aragão~Samba|Fundo de Quintal~Samba|Thiaguinho~Pagode|Belo~Pagode|Sorriso Maroto~Pagode|Só Pra Contrariar~Pagode|Claudia Leitte~Axé|Daniela Mercury~Axé|Bell Marques~Axé|Léo Santana~Pagodão|É o Tchan~Axé|Titãs~Rock|Paralamas do Sucesso~Rock|Barão Vermelho~Rock|Capital Inicial~Rock|Skank~Pop rock|Jota Quest~Pop rock|Pitty~Rock|CPM 22~Rock|NX Zero~Rock|Sepultura~Metal|O Rappa~Rock e reggae|Natiruts~Reggae|Emicida~Rap|Mano Brown~Rap|Marcelo D2~Rap|MC Kevinho~Funk|Iza~Pop|Luísa Sonza~Pop|Jão~Pop|Sandy e Junior~Pop|Kelly Key~Pop|Latino~Pop|Roupa Nova~Romântico|Fábio Jr.~Romântico|Simone Mendes~Sertanejo|Maiara e Maraisa~Sertanejo|Luan Santana~Sertanejo|Michel Teló~Sertanejo|Bruno e Marrone~Sertanejo|Milionário e José Rico~Sertanejo|Paula Fernandes~Sertanejo|Calcinha Preta~Forró|Aviões do Forró~Forró|João Gomes~Piseiro|Reginaldo Rossi~Brega|Sidney Magal~Brega|Madonna~Pop|Elvis Presley~Rock|Britney Spears~Pop|Rihanna~Pop|Bruno Mars~Pop|Adele~Pop|Coldplay~Rock|Guns N' Roses~Rock|AC/DC~Rock|Bon Jovi~Rock|Nirvana~Rock|Linkin Park~Rock|Backstreet Boys~Pop|Spice Girls~Pop|BTS~K-pop|Eminem~Rap|Bob Marley~Reggae|Elton John~Pop|Whitney Houston~Pop|Mariah Carey~Pop`,
  comidas: `Pão com manteiga|Nhoque|Risoto|Panqueca|Quibe|Empada|Bolinho de bacalhau|Torresmo|Mandioca frita|Farofa|Feijão tropeiro|Baião de dois|Vatapá|Bobó de camarão|Tutu de feijão|Galinhada|Frango assado|Frango a passarinho|Costelinha|Bife a cavalo|Peixe frito|Camarão empanado|Caldo de cana|Caldo verde|Sopa de legumes|Canjica|Pamonha|Curau|Cuscuz|Pé de moleque|Cocada|Quindim|Beijinho|Bolo de rolo|Bolo de fubá|Torta de limão|Mousse de maracujá|Pavê|Romeu e Julieta|Doce de leite|Churros|Sonho de padaria|Brownie|Petit gâteau|Milk-shake|Salada de frutas|Taco|Burrito|Yakisoba|Temaki|Hot roll|Shawarma|Falafel|Miojo|Pão na chapa|Pão com mortadela|X-tudo|Crepe|Waffle|Omelete|Ovo mexido|Salpicão|Maionese de batata|Bacalhoada|Tender|Pernil|Panetone|Rosquinha|Biscoito de polvilho|Coxinha|Brigadeiro|Pão de queijo|Feijoada|Açaí|Pastel de feira`,
};
module.exports = { AGENTES, PROIBIDAS, SINTONIAS, FATOS, CHAVES };
