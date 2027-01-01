// Reforço de papos.js: mais perguntas, fatos, temas, crimes, sentenças e as provas do Tribunal. Mesmo formato, uma por linha; "+ " = só sem crianças.
// Os números e fatos precisam ser verdadeiros e não podem mudar de um ano para o outro.
const NUMEROS = `
Quantos minutos tem um jogo de futebol, sem os acréscimos? = 90 | minutos
Quantos números tem o volante da Mega-Sena? = 60 | números
Quantas cartas tem o baralho do truco? = 40 | cartas
Quantas Ave-Marias tem um terço, contando as três do começo? = 53 | Ave-Marias
Por quantos dias choveu no dilúvio de Noé, segundo a Bíblia? = 40 | dias
Com quantos anos Hebe Camargo morreu? = 83 | anos
Com quantos anos Ayrton Senna morreu? = 34 | anos
Com quantos anos Mussum morreu? = 53 | anos
Com quantos anos Chacrinha morreu? = 70 | anos
Quantos ossos tem o corpo de um adulto? = 206 | ossos
Quantos ossos tem uma mão? = 27 | ossos
Quantos ossos tem um pé? = 26 | ossos
Quantas costelas tem uma pessoa? = 24 | costelas
Quantos metros tem o intestino delgado de um adulto, arredondando? = 6 | metros
Quantos litros de sangue tem um adulto, arredondando? = 5 | litros
Quantas vezes o coração bate por dia, arredondando? = 100000 | batidas
Quantos por cento do corpo de um adulto é água, em média? = 60 | por cento
Quantos por cento de uma melancia é água? = 92 | por cento
Quantos por cento de um pepino é água? = 95 | por cento
Quantos por cento da Terra é coberta por água? = 71 | por cento
Quantos por cento do ar que a gente respira é oxigênio? = 21 | por cento
Quantos dentes tem um cachorro adulto? = 42 | dentes
Quantos dentes tem um gato adulto? = 30 | dentes
Quantos dentes pode ter um caracol? = 14000 | dentes
Quantos olhos tem uma abelha? = 5 | olhos
Quantos olhos tem a maioria das aranhas? = 8 | olhos
Quantas patas tem um camarão, contando só as de andar? = 10 | patas
Quantos corações tem um polvo? = 3 | corações
Quantos dias uma galinha leva para chocar um ovo? = 21 | dias
Quantos dias dura a gravidez de uma cadela, em média? = 63 | dias
Quantos dias dura a gravidez de uma coelha, em média? = 31 | dias
Quantos meses dura a gravidez de uma égua? = 11 | meses
Quantos meses dura a gravidez de uma girafa? = 15 | meses
Quantos centímetros tem a língua de uma girafa, arredondando? = 50 | centímetros
Quantos metros pode ter uma baleia-azul, arredondando? = 30 | metros
Quantos anos viveu o gato mais velho já registrado? = 38 | anos
A quantos quilômetros por hora já mergulhou um falcão-peregrino, no recorde? = 389 | km/h
Quantas partes tem o estômago de uma vaca? = 4 | partes
Quantos episódios tem a primeira temporada de Round 6? = 9 | episódios
Quantos episódios tem o anime Dragon Ball Z? = 291 | episódios
Quantos episódios tem o Naruto clássico? = 220 | episódios
Quantos episódios tem Os Cavaleiros do Zodíaco, a série clássica? = 114 | episódios
Quantos capítulos teve a novela O Clone? = 221 | capítulos
Quantos capítulos teve Vale Tudo, a de 1988? = 204 | capítulos
Quantos minutos dura o desenho O Rei Leão? = 88 | minutos
Quantos minutos dura o filme da Barbie, de 2023? = 114 | minutos
Quantos minutos dura O Retorno do Rei, de O Senhor dos Anéis, no cinema? = 201 | minutos
Quantos filmes tem a série Sexta-Feira 13, com o remake e o do Freddy? = 12 | filmes
Quantos Oscars o filme Titanic ganhou? = 11 | Oscars
Quantas indicações ao Oscar Titanic teve? = 14 | indicações
Quantos Grammys Michael Jackson ganhou numa noite só? = 8 | Grammys
Quantos Grammys Beyoncé tinha até 2025? = 35 | Grammys
Quantos anéis de poder existem em O Senhor dos Anéis, somando todos? = 20 | anéis
Quantos anos o Yoda tinha quando morreu? = 900 | anos
Quantos meses de aluguel o Seu Madruga deve? = 14 | meses
Quantos participantes entram no Round 6? = 456 | participantes
Qual é o número do Pikachu na Pokédex? = 25 | é o número dele
A quantas milhas por hora o carro de De Volta para o Futuro viaja no tempo? = 88 | milhas por hora
Quantos anos tinha a Rose no navio, em Titanic? = 17 | anos
Quantos anos tem o menino de Esqueceram de Mim? = 8 | anos
Quantos cavaleiros de ouro existem em Os Cavaleiros do Zodíaco? = 12 | cavaleiros
Quantas peças diferentes tem o Tetris? = 7 | peças
Em qual fase o Pac-Man original dá defeito e não tem como passar? = 256 | é a fase
Quantas casas tem um tabuleiro de xadrez? = 64 | casas
Quantos primeiros lances são possíveis no xadrez? = 20 | lances
Quantas peças tem um jogo de damas comum? = 24 | peças
Qual é a soma de todas as bolinhas de um dominó? = 168 | bolinhas
Quanto dá a soma de todas as faces de um dado? = 21 | pontos
Quantas casas tem a volta do Banco Imobiliário clássico? = 40 | casas
Quantos números tem a roleta europeia, contando o zero? = 37 | números
Qual é a maior pontuação com três dardos? = 180 | pontos
Quantos buracos tem um campo de golfe completo? = 18 | buracos
Quantos metros tem uma maratona? = 42195 | metros
A quantos centímetros do chão fica a cesta de basquete? = 305 | centímetros
Quantos centímetros de altura tem a rede do vôlei masculino? = 243 | centímetros
Quantos centímetros de altura tem a rede do vôlei feminino? = 224 | centímetros
Quantos centímetros de largura tem um gol de futebol? = 732 | centímetros
Quantos centímetros de altura tem um gol de futebol? = 244 | centímetros
Quantos gomos tem a bola de futebol clássica, branca e preta? = 32 | gomos
Quantos gols Ronaldo Fenômeno fez em Copas? = 15 | gols
Quantos países já ganharam a Copa do Mundo masculina, até 2022? = 8 | países
Com quantos anos Pelé ganhou a primeira Copa? = 17 | anos
Quantas medalhas olímpicas Michael Phelps ganhou? = 28 | medalhas
Quantas medalhas olímpicas Rebeca Andrade tinha até 2024? = 6 | medalhas
Quantas medalhas o Brasil ganhou nas Olimpíadas de Tóquio? = 21 | medalhas
Quantas medalhas o Brasil ganhou nas Olimpíadas do Rio, em 2016? = 19 | medalhas
Quantas corridas Schumacher venceu na Fórmula 1? = 91 | vitórias
Quantos Grand Slams Serena Williams ganhou em simples? = 23 | títulos
Quantos Grand Slams Roger Federer ganhou? = 20 | títulos
Quantos quilos pesa a taça da Copa do Mundo, arredondando? = 6 | quilos
Quantos estados têm os Estados Unidos? = 50 | estados
Quantas listras tem a bandeira dos Estados Unidos? = 13 | listras
Quantos países existem na África, para a ONU? = 54 | países
Quantos países fazem fronteira com o Brasil, contando a Guiana Francesa? = 10 | vizinhos
Quantos países fazem fronteira com a China? = 14 | países
Quantos fusos horários tem a Rússia? = 11 | fusos
Quantos fusos horários tem o Brasil, com as ilhas? = 4 | fusos
Quantos estados tem o Nordeste? = 9 | estados
Quantos municípios tem Minas Gerais? = 853 | municípios
Quantos municípios tem o estado de São Paulo? = 645 | municípios
Quantos metros de altura tem o Pão de Açúcar? = 396 | metros
Quantos metros de altura tem o morro do Corcovado? = 710 | metros
Quantos metros tem o Pico da Bandeira? = 2891 | metros
Quantos metros tem o Monte Fuji, no Japão? = 3776 | metros
Quantos metros tem o Aconcágua, na Argentina? = 6961 | metros
Quantos metros tem a cachoeira mais alta do mundo, na Venezuela? = 979 | metros
Quantos metros tem o ponto mais fundo do mar, arredondando? = 11000 | metros
Quantos metros tem a torre do Big Ben? = 96 | metros
Quantos metros tem a Torre de Pisa, arredondando? = 56 | metros
Quantos metros tinha a pirâmide de Quéops quando ficou pronta, arredondando? = 146 | metros
Quantos degraus tem a Torre Eiffel até o topo? = 1665 | degraus
Quantos degraus tem a escadaria da Igreja da Penha, no Rio? = 382 | degraus
Quantos degraus tem a escada que o Rocky sobe correndo? = 72 | degraus
Quantos andares tem o Burj Khalifa, em Dubai? = 163 | andares
Quantos passageiros cabem no máximo no A380, o maior avião de passageiros? = 853 | passageiros
Quantos quilômetros tem o diâmetro da Terra? = 12742 | quilômetros
Quantos milhões de quilômetros separam a Terra do Sol, arredondando? = 150 | milhões de quilômetros
Quantos quilômetros a luz anda em um segundo? = 299792 | quilômetros
A quantos quilômetros por hora viaja o som no ar, arredondando? = 1235 | km/h
Quantas pessoas já pisaram na Lua? = 12 | pessoas
Quantos minutos durou a viagem do primeiro homem no espaço, Gagarin? = 108 | minutos
Quantos dias durou a missão que levou o homem à Lua? = 8 | dias
De quantos em quantos anos o cometa Halley volta, arredondando? = 76 | anos
Quantos dias Marte leva para dar a volta no Sol? = 687 | dias
Quantos anos Júpiter leva para dar a volta no Sol, arredondando? = 12 | anos
Quantos anos Saturno leva para dar a volta no Sol, arredondando? = 29 | anos
Há quantos milhões de anos os dinossauros sumiram? = 66 | milhões de anos
Há quantos milhões de anos a Terra se formou, arredondando? = 4540 | milhões de anos
Quantos metros o 14-Bis de Santos Dumont voou em 23 de outubro de 1906? = 60 | metros
Quantos segundos durou o primeiro voo dos irmãos Wright? = 12 | segundos
Quantos anos o Titanic ficou no fundo do mar até ser achado? = 73 | anos
Por quantos anos o Muro de Berlim ficou de pé? = 28 | anos
Quantos anos durou a Guerra dos Cem Anos? = 116 | anos
Por quantos anos Luís XIV reinou na França? = 72 | anos
Quantas esposas teve o rei Henrique VIII? = 6 | esposas
Com quantos anos Dom Pedro II foi declarado maior de idade para governar? = 14 | anos
Com quantos anos Elizabeth II virou rainha? = 25 | anos
Quantos anos se passaram do Descobrimento à Independência do Brasil? = 322 | anos
Quantos anos viveu Matusalém, segundo a Bíblia? = 969 | anos
Quantas esposas tinha o rei Salomão, segundo a Bíblia? = 700 | esposas
Quantos salmos tem a Bíblia? = 150 | salmos
Quantos livros tem o Novo Testamento? = 27 | livros
Quantos livros tem a Bíblia protestante? = 66 | livros
Quantas horas tem uma semana? = 168 | horas
Quantos minutos tem uma semana? = 10080 | minutos
Quanto dá a soma de todos os números de 1 a 100? = 5050 | é a soma
Quantas letras tem a palavra otorrinolaringologista? = 22 | letras
Quantas letras tem a palavra inconstitucionalissimamente? = 27 | letras
Quantas letras tem a palavra paralelepípedo? = 14 | letras
Quantas letras tem a maior palavra do português, nome de uma doença do pulmão? = 46 | letras
Quantos caracteres cabiam em um tuíte, no começo? = 140 | caracteres
Quantos caracteres cabem em um SMS? = 160 | caracteres
Quantos números tem um código de barras de mercado? = 13 | números
Quantos idiomas são falados no mundo, arredondando? = 7000 | idiomas
Quantos quilates tem o ouro puro? = 24 | quilates
Quantos litros de leite são precisos para um quilo de queijo, arredondando? = 10 | litros
Com quantos anos Michael Jackson morreu? = 50 | anos
Com quantos anos Elvis Presley morreu? = 42 | anos
Com quantos anos Freddie Mercury morreu? = 45 | anos
Com quantos anos Raul Seixas morreu? = 44 | anos
Com quantos anos Rita Lee morreu? = 75 | anos
Com quantos anos Jô Soares morreu? = 84 | anos
Com quantos anos Cid Moreira morreu? = 97 | anos
Com quantos anos Maradona morreu? = 60 | anos
Com quantos anos Garrincha morreu? = 49 | anos
Com quantos anos morreu o Chespirito, que fazia o Chaves? = 85 | anos
Com quantos anos morreu o ator que fazia o Seu Madruga? = 64 | anos
Com quantos anos Steve Jobs morreu? = 56 | anos
Com quantos anos Walt Disney morreu? = 65 | anos
Com quantos anos Mozart morreu? = 35 | anos
Com quantos anos a rainha Elizabeth II morreu? = 96 | anos
Com quantos anos o papa Francisco morreu? = 88 | anos
Com quantos anos Nelson Mandela morreu? = 95 | anos
Com quantos anos Santos Dumont morreu? = 59 | anos
Com quantos anos Carmen Miranda morreu? = 46 | anos
Com quantos anos morreu Dona Canô, mãe de Caetano e Bethânia? = 105 | anos
Com quantos anos Bruce Lee morreu? = 32 | anos
Quantos banheiros tem o Palácio de Buckingham? = 78 | banheiros
Quantos quartos, salas e outros cômodos tem o Palácio de Buckingham? = 775 | cômodos
Quantos DDDs diferentes existem no Brasil? = 67 | DDDs
Quantos metros de altura tem o Cristo Redentor, contando o pedestal? = 38 | metros
Quantos dias Amyr Klink levou para cruzar o Atlântico remando? = 100 | dias
Quantos gols a Marta fez em Copas do Mundo? = 17 | gols
`;

const FATOS_LOUCOS = `
Os vikings criavam ___ como bicho de estimação e presente de casamento. = gatos | galinhas | corujas
Napoleão uma vez foi atacado por um bando de ___ durante uma caçada. = coelhos | patos | cabras
O mel encontrado em tumbas do Egito ainda pode ser ___. = comido | usado como cola | aceso como vela
A cor laranja da cenoura ficou famosa por causa de agricultores da ___. = Holanda | China | Espanha
As vacas têm ___, e ficam estressadas quando são separadas. = melhores amigas | sotaque | sonhos
As zebras são pretas com listras ___, e não o contrário. = brancas | cinzas | azuladas
A impressão digital do ___ é tão parecida com a nossa que confunde perícia. = coala | gorila | urso-panda
As formigas não têm ___. = pulmão | olhos | dentes
O suor do hipopótamo é ___. = avermelhado | azul | salgadinho
Os tubarões existem há mais tempo do que as ___. = árvores | montanhas | praias
Vênus gira tão devagar que lá o dia é mais longo que o ___. = ano | século | verão
A capa vermelha do Papai Noel ficou famosa com anúncios de ___. = refrigerante | sabão | brinquedo
O criador do labirinto de Pac-Man disse que pensou em uma ___ sem um pedaço. = pizza | bola | moeda
O nome da Nintendo já existia em 1889, quando ela fazia ___. = baralhos | sapatos | relógios
A Samsung começou vendendo ___. = peixe seco e macarrão | máquinas de costura | guarda-chuvas
A Lamborghini nasceu fabricando ___. = tratores | geladeiras | bicicletas
Antes de fazer chiclete, o senhor Wrigley vendia ___. = sabão | tabaco | botões
A Coca-Cola já foi vendida como ___. = tônico para os nervos | xampu | desinfetante
O 7 Up já teve ___ na fórmula. = lítio | ferro | alho
O algodão-doce moderno foi inventado com a ajuda de um ___. = dentista | padre | bombeiro
O inventor do Lego era um ___. = carpinteiro | professor | padeiro
O frisbee nasceu com gente jogando ___. = formas de torta | tampas de panela | pratos de louça
A massinha de modelar foi criada para limpar ___. = papel de parede | dentadura | janela de trem
O micro-ondas foi descoberto quando derreteu um ___ no bolso de um cientista. = chocolate | botão | giz de cera
O Post-it nasceu de uma ___ que deu errado. = cola fraca | tinta que apagava | fita elástica
O velcro foi inspirado em ___ grudados no pelo de um cachorro. = carrapichos | carrapatos | chicletes
O salto alto já foi moda entre ___ que andavam a cavalo. = soldados persas | padres italianos | médicos franceses
O imperador Calígula, dizem, quis dar um cargo político para o seu ___. = cavalo | macaco | barbeiro
Na Austrália, um primeiro-ministro sumiu em 1967 enquanto ___. = nadava no mar | pescava de barco | fazia trilha
A Escócia tem mais de quatrocentas palavras ligadas a ___. = neve | chuva | cerveja
Na Islândia, já mudaram o trajeto de uma estrada para não incomodar ___. = elfos | vacas | baleias
Na Noruega, um ___ recebeu título de cavaleiro da guarda real. = pinguim | cachorro | alce
Na Tailândia, existe um banquete anual só para ___. = macacos | elefantes | gatos de rua
No Japão, no Natal, muita gente janta ___. = frango frito do KFC | pizza | macarrão com curry
Na Coreia do Sul existe um festival famoso de ___. = lama | travesseiros | bigodes
Na Bolívia, há um hotel com paredes de ___. = sal | cacau | garrafas
Em 1911, a Mona Lisa foi roubada por um ___ do Louvre. = ex-funcionário | faxineiro cego | professor de arte
Os primeiros passageiros de um balão foram um trio de bichos: ovelha, galo e ___. = pato | gato | porco
O rei Charles já teve uma espécie de ___ batizada em sua homenagem. = sapo | besouro | orquídea
Leonardo da Vinci escrevia suas anotações ___. = de trás para frente | em rimas | com a mão esquerda amarrada
O autor de Drácula nunca visitou a ___. = Transilvânia | Inglaterra | praia
O autor de Sherlock Holmes acreditava em ___. = fadas | lobisomens | sereias
O barulho dos sabres de luz de Star Wars veio de uma televisão e de um ___. = projetor de cinema | enxame de abelhas | liquidificador
Os gritos dos velociraptors de Jurassic Park usaram sons de ___. = tartarugas namorando | gatos brigando | portas rangendo
A neve em O Mágico de Oz era feita de ___. = amianto | farinha | algodão-doce
O Mickey quase se chamou ___. = Mortimer | Alfred | Benny
O Shrek teve a voz regravada porque o ator quis um sotaque ___. = escocês | italiano | russo
Os M&M's levam as iniciais de ___. = dois sobrenomes | duas cidades | duas filhas
A taça Jules Rimet, roubada na Inglaterra em 1966, foi achada por um ___. = cachorro | jardineiro | carteiro
Já houve medalha olímpica para ___. = pintura e poesia | culinária | dominó
Nas Olimpíadas de 1900, uma das provas usou ___ de verdade como alvo. = pombos | coelhos | melancias
Existe um lago na Austrália que é naturalmente ___. = rosa | dourado | preto
As capivaras costumam comer o próprio ___. = cocô | pelo | dente
O beija-flor é a única ave que consegue voar ___. = para trás | dormindo | na chuva
As preguiças descem da árvore cerca de uma vez por semana para ___. = fazer cocô | beber água | namorar
Os gatos não sentem o gosto ___. = doce | salgado | amargo
O chiclete engolido ___. = sai em poucos dias | fica sete anos na barriga | vira pedra no rim
A lagosta faz xixi pela ___. = cabeça | cauda | garra
A água-viva não tem ___. = cérebro | boca | cor
O ornitorrinco macho tem ___ nas patas de trás. = veneno | dentes | ímãs
O maior ser vivo do mundo em área é um ___. = fungo | coral | polvo
+ O percevejo-de-cama macho fura a barriga da fêmea na hora de ___. = acasalar | dormir | brigar
+ O pato tem o pênis em formato de ___. = saca-rolhas | gancho | colher
+ Os cereais Corn Flakes foram ligados a um médico que era contra ___. = a masturbação | o casamento | o banho quente
+ O vibrador elétrico foi vendido em catálogos antigos como aparelho de ___. = massagem | cozinha | ginástica
+ Os bonobos resolvem muitas brigas do grupo com ___. = sexo | dança | comida roubada
+ Na Islândia, existe um museu só de ___. = pênis | calcinhas | camisinhas
+ Na Roma antiga, muita gente usava ___ pendurado no pescoço para dar sorte. = um pênis de bronze | um dente de sogra | uma orelha de porco
No Rio, em 1988, um ___ teve centenas de milhares de votos para prefeito. = chimpanzé | cavalo | peixe-boi
Em 1518, na França de hoje, uma multidão passou dias sem conseguir parar de ___. = dançar | espirrar | rir
Em 1919, uma enchente de ___ arrasou um bairro de Boston. = melaço | chocolate quente | mostarda
`;

const DESAFIOS = `
nomes de rua
países da Europa
países da América do Sul
estados do Brasil
cidades de Minas Gerais
cidades que começam com S
times da Europa
técnicos de futebol
goleiros famosos
bandas de rock
bandas brasileiras
cantoras brasileiras
funkeiros
grupos de pagode
músicas da Xuxa
músicas infantis
músicas com nome de mulher
músicas com a palavra amor
duplas sertanejas
filmes com Will Smith
filmes de super-herói
filmes brasileiros
filmes que fazem chorar
filmes com animais
filmes de Natal
séries da Netflix
novelas das nove
personagens do Chaves
personagens de Harry Potter
personagens dos Simpsons
personagens da Disney
princesas
Pokémon
personagens do Super Mario
jogos de videogame
jogos de tabuleiro
brinquedos antigos
brincadeiras de recreio
matérias da escola
desculpas para não fazer a lição
coisas que tem no estojo
coisas que tem na mochila
coisas que tem no carro
coisas que tem na bolsa da mãe
coisas que tem no banheiro
coisas que tem na farmácia
coisas que tem no escritório
coisas que tem em um churrasco
coisas que tem no circo
coisas que tem na fazenda
coisas de Natal
coisas de velório
coisas de casamento
coisas de velho
coisas de bebê
coisas de rico
coisas redondas
coisas amarelas
coisas verdes
coisas brancas
coisas de vidro
coisas de madeira
coisas que grudam
coisas que fedem
coisas que explodem
coisas que coçam
coisas que se perde
coisas que se coloca no pão
coisas que se coloca na pizza
coisas que se faz antes de dormir
coisas que vêm em par
coisas que custam menos de cinco reais
coisas que não podem molhar
verduras e legumes
frutas com M
frutas vermelhas
queijos
carnes de churrasco
sabores de sorvete
sabores de suco
sabores de salgadinho
salgados de festa
recheios de pastel
marcas de refrigerante
marcas de sabão ou limpeza
marcas de xampu
marcas de celular
marcas de tênis
marcas de biscoito
bancos
supermercados
redes de lanchonete
canais de televisão
programas de domingo
comediantes
youtubers ou influenciadores
ex-jogadores da Seleção
pilotos de corrida
atletas olímpicos
lutadores
vilãs de novela
famosos carecas
famosos loiros
famosos com bigode
famosos que já morreram
famosos chamados João ou José
nomes de cachorro
nomes de bebê da moda
nomes de vó
nomes que começam com D
nomes que terminam em SON
sobrenomes brasileiros
apelidos de careca
bichos com a letra A
bichos com a letra P
bichos com a letra T
bichos que botam ovo
bichos do zoológico
bichos da floresta
insetos
pássaros
peixes
dinossauros
flores
árvores
pedras preciosas
metais
doenças
remédios
ossos ou partes do rosto
órgãos do corpo
ferramentas
móveis
eletrodomésticos
utensílios de cozinha
materiais de construção
tipos de sapato
tipos de chapéu
tipos de dança
tipos de luta
tipos de macarrão
tipos de pão
tipos de transporte
tipos de barco
tipos de loja
posições do futebol
esportes na água
esportes sem bola
profissões com C
profissões com uniforme
profissões que trabalham à noite
palavras com X
palavras com LH
palavras que terminam em EIRA
palavras que rimam com PÃO
palavras que rimam com AMOR
palavras em espanhol
gírias
ditados populares
emojis
motivos para chorar
motivos para brigar no trânsito
motivos para ser demitido
frases de caminhão
frases que toda mãe fala
frases que todo chefe fala
xingamentos que podem ser ditos na frente da vó
lendas do folclore
santos
personagens da Bíblia
feriados
datas comemorativas
pontos turísticos do mundo
pontos turísticos do Brasil
praias
rios
capitais de outros países
moedas de outros países
+ drinks
+ posições na cama
+ nomes para o pênis
+ nomes para a vagina
+ lugares estranhos para transar
+ coisas que se compra em sex shop
+ cantadas ruins
+ sintomas de ressaca
+ famosos que você pegaria
+ coisas para não dizer pelado
+ jeitos de dizer que alguém é corno
+ desculpas de quem foi pego no flagra
coisas que se leva para a praia
coisas que se acha atrás do sofá
coisas que a mãe guarda para visita
comidas que a vó empurra
desculpas para não atender o telefone
músicas que todo mundo canta no karaokê
músicas com nome de cidade
filmes que passavam na Sessão da Tarde
marcas de chocolate
coisas que dão choque
vilões de novela
coisas que só brasileiro faz
+ apelidos de casal que dão vergonha
+ coisas que se faz bêbado e se arrepende
`;

const TEMAS_BOMBA = `
Bichos que vivem na água
Bichos que voam
Bichos fofos
Bichos perigosos
Raças de cachorro
Frutas
Verduras e legumes
Coisas doces
Coisas salgadas
Coisas azedas
Comidas de festa junina
Comidas de festa de criança
Comidas de vó
Comidas que sujam a mão
Comidas que se come com colher
Coisas que se coloca no pão
Sabores de pizza
Coisas que tem na padaria
Coisas que tem no mercado
Coisas que tem no shopping
Coisas que tem no aeroporto
Coisas que tem no cinema
Coisas que tem no parque
Coisas que tem na fazenda
Coisas que tem no zoológico
Coisas que tem no fundo do mar
Coisas que tem no céu
Coisas que tem em uma igreja
Coisas que tem em um hotel
Coisas que tem em um estádio
Coisas que tem em um salão de beleza
Coisas que tem em um velório
Coisas que tem em um filme de terror
Coisas que tem em uma novela
Coisas que tem em um aniversário
Coisas que tem na bolsa
Coisas que tem na gaveta da bagunça
Coisas que tem no quarto
Coisas que tem na sala
Coisas que tem no quintal
Coisas que tem na rua
Coisas que tem em uma obra
Coisas que se leva para acampar
Coisas que se leva em uma viagem
Coisas que se empresta e não volta
Coisas que se faz no domingo
Coisas que se faz escondido
Coisas que se faz no banho
Coisas que se faz no computador
Coisas que se faz com a boca
Coisas que se faz com a mão
Coisas que se faz sozinho
Coisas que se faz em dupla
Coisas que se faz de manhã
Coisas que se perde em casa
Coisas que se fala no telefone
Coisas que se fala para um bebê
Coisas que se fala no trânsito
Coisas que professor fala
Coisas que chefe fala
Coisas que médico fala
Coisas que vendedor fala
Coisas que tio fala no churrasco
Coisas que se escreve em cartão
Coisas que grudam
Coisas que quebram
Coisas que furam
Coisas que molham
Coisas que queimam
Coisas que esticam
Coisas que brilham
Coisas que giram
Coisas que coçam
Coisas que pesam muito
Coisas leves
Coisas moles
Coisas duras
Coisas pequenas
Coisas compridas
Coisas quadradas
Coisas vermelhas
Coisas azuis
Coisas amarelas
Coisas pretas
Coisas transparentes
Coisas de plástico
Coisas de madeira
Coisas de metal
Coisas de papel
Coisas que têm botão
Coisas que têm tela
Coisas que têm tampa
Coisas que têm dente
Coisas que têm asa
Coisas que têm número
Coisas que vêm em caixa
Coisas que vêm em par
Coisas que usam pilha ou bateria
Coisas que se liga na tomada
Coisas que se veste no frio
Coisas que se usa na cabeça
Coisas que se usa no pé
Roupas
Esportes
Danças
Profissões
Profissões perigosas
Instrumentos musicais
Ferramentas
Móveis
Aplicativos
Jogos
Marcas de carro
Marcas de comida
Marcas de roupa
Times de futebol
Jogadores de futebol
Atores e atrizes
Apresentadores de TV
Cantores homens
Bandas
Super-heróis
Vilões
Personagens da Disney
Desenhos animados
Filmes
Séries
Novelas
Músicas de Natal
Músicas de festa
Estados do Brasil
Capitais
Cidades de praia
Lugares para passar a lua de mel
Lugares para se esconder
Lugares onde não se pode gritar
Lugares com fila
Nomes com a letra J
Nomes com a letra L
Nomes com a letra M
Nomes com a letra R
Nomes de cachorro
Nomes de gato
Nomes de vó
Apelidos
Sobrenomes
Partes do corpo
Partes da casa
Matérias da escola
Material escolar
Doenças
Medos bobos
Manias irritantes
Superpoderes
Sentimentos
Qualidades
Defeitos
Desculpas para não ir
Desculpas para não lavar a louça
Motivos para ficar feliz
Motivos para se atrasar no casamento
Motivos para acordar de madrugada
Presentes ruins
Presentes para a sogra
Palavras com a letra Z
Palavras com a letra X
Palavras com três letras
Palavras que começam com PA
Palavras que começam com TR
Palavras que começam com BO
Palavras que terminam em EIRO
Palavras que terminam em ADE
Palavras que terminam em INHO
Palavras que rimam com GATO
Palavras que rimam com LIMÃO
Palavras em inglês
Barulhos com a boca
Bebidas quentes
Bebidas de festa
Temperos
Flores
Insetos
Aves
Brinquedos
Brincadeiras de festa
Personagens do folclore
Coisas de pirata
Coisas de bruxa
Coisas de princesa
Coisas de médico
Coisas de vampiro
Coisas de astronauta
Coisas do futuro
Coisas dos anos 90
Coisas que não existem mais
Coisas que um gato derruba
+ Coisas que se faz pelado
+ Coisas que tem em um motel
+ Coisas que se fala bêbado
+ Coisas que acabam com o clima
+ Coisas que se manda para o ex
+ Lugares para transar
+ Apelidos para as partes íntimas
+ Coisas que cabem no sutiã
+ Desculpas para não transar
+ Bebidas que dão ressaca
+ Coisas que se esconde da esposa ou do marido
+ Coisas que duram menos de um minuto
+ Palavrões
Coisas que se leva para a praia
Coisas que a mãe grita
Coisas que fazem barulho
Coisas que se compra na feira
Coisas geladas
Coisas que dão medo
Comidas de boteco
Coisas que dão preguiça
Marcas de chocolate
Coisas que se faz quando falta luz
+ Coisas que se fala na cama
+ Motivos para terminar um namoro
`;

const PENAS = `
Falar em rima até a próxima rodada
Imitar uma galinha em sinal de arrependimento
Agradecer ao júri como quem ganhou o Oscar
Beijar a mão de cada jurado
Ser garçom da mesa por duas rodadas
Dançar uma valsa com a vassoura
Narrar o próprio crime como se fosse gol
Pedir perdão ao cachorro, à geladeira e ao vizinho
Ficar com um guardanapo na cabeça por uma rodada
Elogiar cada pessoa da mesa sem repetir palavra
Fazer uma propaganda de sabonete com o copo na mão
Cantar parabéns para o promotor
Falar com voz de narrador de documentário por uma rodada
Confessar outro crime, menor e verdadeiro
Chamar todo mundo de senhor e senhora por três rodadas
Fazer a foto oficial da mesa e aparecer cortado
Imitar o choro de um ator de novela mexicana
Ficar em pé até alguém sentir pena
Assinar um pedido de desculpas com a mão esquerda
Contar uma piada e só sair quando alguém rir
Desfilar até a cozinha e voltar
Repetir "eu sou uma pessoa melhor agora" para cada jurado
Segurar uma pose de estátua por vinte segundos
Massagear os ombros do promotor por meio minuto
Declamar o rótulo de uma garrafa como poesia
Fazer as pazes com a vítima em câmera lenta
Usar o apelido que o júri escolher até o fim da noite
Miar sempre que alguém disser o seu nome, por uma rodada
Explicar o crime de novo, agora só com mímica
Prestar serviço comunitário recolhendo os copos
Dar um conselho de vida que não vai seguir
Jurar em cima de um chinelo que nunca mais vai fazer isso
+ Tomar um gole olhando nos olhos do jurado mais sério
+ Contar a pior cantada que já usou
+ Fazer uma cara sensual para a foto do processo
+ Revelar com quem da mesa nunca dividiria a cama
Vender um objeto da mesa como se fosse de luxo
Fazer a previsão do tempo de dentro de um furacão
Pedir desculpas cantando em ritmo de sertanejo
Falar como locutor de supermercado até a próxima rodada
Fazer um comercial de si mesmo com o slogan do júri
+ Declarar amor a uma cadeira com voz sedutora
`;

/* Tribunal: provas que pipocam no meio da defesa. Servem para qualquer crime e qualquer pessoa: nunca dizem "ele", "ela", "o réu" ou "a ré". */
// Palavras raras do modo dicionário da Mentira Deslavada: frase = verdade | três mentiras prontas # verbete lido para conferir (o endereço fica aqui, não vai para a sala).
// O verbete inteiro conta: nenhuma mentira pode ser outro sentido da palavra.
const RAROS = `
“Sesquipedal” quer dizer ___. = comprido demais para uma palavra | que tem seis dedos num pé só | que pedala sem as mãos | que anda com os pés para fora # https://www.dicio.com.br/sesquipedal/
“Borborigmo” quer dizer ___. = ronco da barriga | zumbido no ouvido | bolha de água fervendo | gole que desce pelo lado errado # https://www.dicio.com.br/borborigmo/
“Pechisbeque” quer dizer ___. = metal que imita o ouro | queijo curado na fumaça | bonde puxado por burros | jogo de bilhar sem taco # https://www.dicio.com.br/pechisbeque/
“Ababelado” quer dizer ___. = todo confuso e bagunçado | que baba enquanto dorme | casado com duas pessoas | enrolado em pano úmido # https://www.dicio.com.br/ababelado/
“Alcatifa” quer dizer ___. = tapete grande | bolo de mel com amêndoas | bando de lobos | cantora de casamento # https://www.dicio.com.br/alcatifa/
“Bazófia” quer dizer ___. = mania de contar vantagem | bacia de lavar os pés | medo de lugar fundo | igreja antiga em ruínas # https://www.dicio.com.br/bazofia/
“Misoneísmo” quer dizer ___. = horror a qualquer novidade | mania de misturar bebidas | preguiça de segunda-feira | costume de falar sozinho # https://www.dicio.com.br/misoneismo/
“Catadupa” quer dizer ___. = queda-d’água | dupla de ladrões | colheita de uvas | tecido de duas cores # https://www.dicio.com.br/catadupa/
“Coscuvilhar” quer dizer ___. = fazer fofoca | costurar com linha dupla | procurar piolho no cabelo | cozinhar em fogo baixo # https://www.dicio.com.br/coscuvilhar/
“Escanifrado” quer dizer ___. = que é só pele e osso | queimado de sol | desentupido com arame | sem os dentes da frente # https://www.dicio.com.br/escanifrado/
“Esternutação” quer dizer ___. = espirro | sono depois do almoço | dor no osso do peito | cãibra na batata da perna # https://www.dicio.com.br/esternutacao/
“Inópia” quer dizer ___. = falta de tudo | cegueira de um olho só | ilha sem habitantes | lugar onde tudo dá certo # https://www.dicio.com.br/inopia/
“Nefelibata” quer dizer ___. = quem vive com a cabeça nas nuvens | médico que cuida dos rins | quem bebe água do mar | dançarino que usa máscara # https://www.dicio.com.br/nefelibata/
“Onicofagia” quer dizer ___. = mania de roer as unhas | hábito de comer uma vez por dia | fome que dá de madrugada | medo de cavalo branco # https://www.dicio.com.br/onicofagia/
“Zaragatoa” quer dizer ___. = pincel de passar remédio na garganta | canoa estreita de corrida de rio | flauta de chamar cabras na montanha | rede de pegar passarinho no mato # https://www.dicio.com.br/zaragatoa/
“Pachouchada” quer dizer ___. = bobagem que alguém fala | sopa grossa de peixe | soneca depois do almoço | chuva fina que dura o dia todo # https://www.dicio.com.br/pachouchada/
“Safardana” quer dizer ___. = pessoa sem caráter | doce de banana com canela | lona que cobre barraca | vento quente do deserto # https://www.dicio.com.br/safardana/
“Bajoujo” quer dizer ___. = perdido de amores | coberto de lama | manco de uma perna | vestido pelo avesso # https://www.dicio.com.br/bajoujo/
“Zurrapa” quer dizer ___. = vinho ruim | coice de burro | pano de limpar o chão | rede de pegar caranguejo # https://www.dicio.com.br/zurrapa/
“Coprólito” quer dizer ___. = cocô que virou pedra | pedra que boia na água | remédio contra cupim | ovo que não choca # https://www.dicio.com.br/coprolito/
“Alfarrábio” quer dizer ___. = livro velho | barbeiro de aldeia | professor de árabe | osso do ombro # https://www.dicio.com.br/alfarrabio/
“Bisbórria” quer dizer ___. = homem que não vale nada | borra que sobra no café | espuma da cerveja | pão dormido com manteiga # https://www.dicio.com.br/bisborria/
+ “Calipígio” quer dizer ___. = de bunda bonita | de letra caprichada | de pescoço comprido | que só come à noite # https://www.dicio.com.br/calipigio/
“Cachinar” quer dizer ___. = rir às gargalhadas | fazer cachos no cabelo | beber cachaça escondido | dormir com a cabeça pendendo # https://www.dicio.com.br/cachinar/
“Charivari” quer dizer ___. = confusão com gritaria | carruagem de dois cavalos | chá de ervas amargas | prato frio de peixe cru # https://www.dicio.com.br/charivari/
“Dendroclasta” quer dizer ___. = quem destrói árvores | quem coleciona dentes | quem lê a sorte nas folhas | quem conserta relógio antigo # https://www.dicio.com.br/dendroclasta/
“Filáucia” quer dizer ___. = amor-próprio em excesso | mania de organizar filas | saudade da terra natal | paciência de pescador # https://www.dicio.com.br/filaucia/
“Gárrulo” quer dizer ___. = que fala demais | que tem garras afiadas | que nasceu sem cabelo | que ronca alto # https://www.dicio.com.br/garrulo/
“Glabro” quer dizer ___. = sem pelos | áspero como lixa | que brilha no escuro | com gosto de ferrugem # https://www.dicio.com.br/glabro/
“Hirsuto” quer dizer ___. = cheio de pelos compridos | sem dinheiro no bolso | que nasceu no inverno | que enxerga no escuro # https://www.dicio.com.br/hirsuto/
“Jaculatória” quer dizer ___. = reza curta | discurso de despedida | fonte de água da praça | lançamento de dardo # https://www.dicio.com.br/jaculatoria/
“Opíparo” quer dizer ___. = farto como um banquete | que dá sono | sem pai nem mãe | que não para em pé # https://www.dicio.com.br/opiparo/
“Pulcro” quer dizer ___. = bonito | cheio de pulgas | com gosto azedo | pálido de susto # https://www.dicio.com.br/pulcro/
“Rubicundo” quer dizer ___. = de rosto corado | de barriga grande | que volta sempre ao começo | que gagueja quando mente # https://www.dicio.com.br/rubicundo/
“Sicofanta” quer dizer ___. = dedo-duro | vendedor de figos | quem finge estar doente | músico de banda militar # https://www.dicio.com.br/sicofanta/
“Sevandija” quer dizer ___. = quem vive à custa dos outros | dança com sete pares | sandália de couro cru | tempero de sete ervas # https://www.dicio.com.br/sevandija/
“Vilegiatura” quer dizer ___. = férias no campo ou na praia | eleição de vereador | rua só de casas iguais | escritura de terreno # https://www.dicio.com.br/vilegiatura/
“Xeta” quer dizer ___. = beijo soprado de longe | formiga com asas | careta de nojo | flecha sem ponta # https://www.dicio.com.br/xeta/
“Piparote” quer dizer ___. = peteleco | cachimbo curto | barco de fundo chato | pipa sem rabiola # https://www.dicio.com.br/piparote/
“Pandiculação” quer dizer ___. = espreguiçada | coleção de pandeiros | doença de urso | briga por motivo bobo # https://www.dicio.com.br/pandiculacao/
“Arganaz” quer dizer ___. = bicho parecido com um esquilo | argola de prender navio | vento que derruba telhado | tempero feito de casca de árvore # https://www.dicio.com.br/arganaz/
“Gazofilácio” quer dizer ___. = cofre de tesouro | depósito de gás | criação de gazelas | remédio para gases # https://www.dicio.com.br/gazofilacio/
“Algibebe” quer dizer ___. = vendedor de roupa pronta | bolso escondido no casaco | bebida feita de alga | bebê que ainda não engatinha # https://www.dicio.com.br/algibebe/
“Peralvilho” quer dizer ___. = homem metido a elegante | pera pequena e azeda | parafuso torto | cavalo que não aceita sela # https://www.dicio.com.br/peralvilho/
“Papalvo” quer dizer ___. = pessoa fácil de enganar | peito de peru assado | pedra branca de rio | alvo de treinar tiro # https://www.dicio.com.br/papalvo/
“Sarrafusca” quer dizer ___. = bagunça daquelas | peixe de rio enlameado | serrote de cortar osso | cerca feita de ripas # https://www.dicio.com.br/sarrafusca/
“Trabuzana” quer dizer ___. = tempestade | trança feita de palha | arma de caçar passarinho | panela de três pés # https://www.dicio.com.br/trabuzana/
“Azêmola” quer dizer ___. = animal de carga | azeitona sem caroço | mola de colchão | esmola dada em comida # https://www.dicio.com.br/azemola/
“Galimatias” quer dizer ___. = discurso que ninguém entende | guerra entre vizinhos | galinha que canta como galo | receitas de família # https://www.dicio.com.br/galimatias/
“Hebdomadário” quer dizer ___. = que sai uma vez por semana | que tem uma corcova só | que já passou dos cem anos | que mora perto do mar # https://www.dicio.com.br/hebdomadario/
“Incunábulo” quer dizer ___. = livro de antes do ano 1500 | túmulo sem nome | xarope feito de flor | som de sino rachado # https://www.dicio.com.br/incunabulo/
“Manducar” quer dizer ___. = comer | andar mancando | mandar calar a boca | plantar mandioca # https://www.dicio.com.br/manducar/
“Singulto” quer dizer ___. = soluço | filho único | altar de igreja pequena | navio de uma vela só # https://www.dicio.com.br/singulto/
“Tosquenejar” quer dizer ___. = cabecear de sono | tosquiar ovelhas | tossir sem parar | cortar o próprio cabelo # https://www.dicio.com.br/tosquenejar/
“Vascolejar” quer dizer ___. = sacudir um líquido | torcer pelo Vasco | varrer o quintal | lavar louça sem sabão # https://www.dicio.com.br/vascolejar/
“Regougar” quer dizer ___. = gritar como a raposa | negar a própria dívida | voltar de fininho | encher demais o copo # https://www.dicio.com.br/regougar/
“Grugulejar” quer dizer ___. = fazer a voz do peru | beber direto da garrafa | grudar chiclete na mesa | rolar ladeira abaixo # https://www.dicio.com.br/grugulejar/
“Gloterar” quer dizer ___. = fazer a voz da cegonha | comer sem mastigar | colar figurinha no álbum | engasgar com pão seco # https://www.dicio.com.br/gloterar/
“Almocreve” quer dizer ___. = quem conduz burros de carga | quem serve o almoço | quem fura greve | quem borda almofadas # https://www.dicio.com.br/almocreve/
“Genuflexório” quer dizer ___. = móvel de rezar ajoelhado | exercício para as pernas | anel usado por bispo | aparelho de medir joelho # https://www.dicio.com.br/genuflexorio/
“Gualdrapa” quer dizer ___. = manta que vai embaixo da sela | aguardente barata | goteira no telhado | guarda que dorme no serviço # https://www.dicio.com.br/gualdrapa/
“Ventarola” quer dizer ___. = abano redondo sem varetas | vento que passa logo | janela de sótão | casaco de marinheiro # https://www.dicio.com.br/ventarola/
“Pantafaçudo” quer dizer ___. = de bochechas enormes | de calça curta demais | de voz muito grossa | de unhas sempre sujas # https://www.dicio.com.br/pantafacudo/
“Alfenim” quer dizer ___. = doce branco de açúcar | alfinete de gravata | aluno que nunca falta | flor que só abre à noite # https://www.dicio.com.br/alfenim/
“Ozostomia” quer dizer ___. = mau hálito | furo na camada de ozônio | cirurgia no osso do pé | enjoo em viagem de avião # https://www.dicio.com.br/ozostomia/
“Bromidrose” quer dizer ___. = suor fedido | sono causado por remédio | alergia a abacaxi | brilho demais na pele # https://www.dicio.com.br/bromidrose/
“Hálux” quer dizer ___. = dedão do pé | luz em volta da lua | osso da bacia | anel de planeta # https://www.dicio.com.br/halux/
“Lúnula” quer dizer ___. = meia-lua branca da unha | lua que aparece de dia | pinta no canto do olho | casca de semente # https://www.dicio.com.br/lunula/
“Glabela” quer dizer ___. = espaço entre as sobrancelhas | fita de prender cabelo | casca de ovo de tartaruga | ponta da orelha # https://www.dicio.com.br/glabela/
“Fosfeno” quer dizer ___. = luz que aparece ao apertar o olho | gás que sai do pântano à noite | peixe que brilha no fundo do mar | risco que o fósforo deixa na caixa # https://www.dicio.com.br/fosfeno/
“Oscitação” quer dizer ___. = bocejo | troca de beijos | balanço do pêndulo | batida de dois ossos # https://www.dicio.com.br/oscitacao/
“Eructação” quer dizer ___. = arroto | deslizamento de terra | mancha vermelha na pele | vontade de chorar # https://www.dicio.com.br/eructacao/
“Tartamudo” quer dizer ___. = gago | surdo de um ouvido | filhote de tartaruga | que fala sozinho # https://www.dicio.com.br/tartamudo/
“Cinegética” quer dizer ___. = arte de caçar | ginástica feita na água | estudo do cinema antigo | ciência do movimento # https://www.dicio.com.br/cinegetica/
“Cunicultura” quer dizer ___. = criação de coelhos | criação de cães | plantação de cominho | cultivo de pimenta # https://www.dicio.com.br/cunicultura/
“Helicicultura” quer dizer ___. = criação de caracóis | plantação de girassol | conserto de helicóptero | criação de abelhas # https://www.dicio.com.br/helicicultura/
“Columbofilia” quer dizer ___. = amor por pombos | admiração por Colombo | mania de arrumar a coluna | coleção de moedas # https://www.dicio.com.br/columbofilia/
“Mofatra” quer dizer ___. = trapaça | bafo de cachorro | pano cheio de mofo | sopa de pão velho # https://www.dicio.com.br/mofatra/
“Catrâmbias” quer dizer ___. = cambalhotas | dívidas de jogo | sobras da feira | meias de lã grossa # https://www.dicio.com.br/catrambias/
“Tataranha” quer dizer ___. = pessoa tímida | aranha venenosa | mãe da bisavó | tosse de fumante # https://www.dicio.com.br/tataranha/
`;

module.exports = { RAROS, NUMEROS, FATOS_LOUCOS, DESAFIOS, TEMAS_BOMBA, PENAS };
