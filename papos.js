// Conteúdo de Nem que a Vaca Tussa, Mentira Deslavada, Duvido!, Bomba-Relógio e Tribunal da Mesa. "+ " no começo = só sem crianças na mesa.
const lines = (s) => s.trim().split('\n').map((l) => l.trim()).map((l) => ({ adult: l.startsWith('+ '), t: l.replace(/^\+ /, '') }));

/* perguntas com número: pergunta = resposta | unidade (só fatos que não mudam de um ano para o outro) */
const NUMEROS = lines(`
Quantos ossos tem o pescoço de uma girafa? = 7 | ossos
Quantas teclas tem um piano comum? = 88 | teclas
Quantos degraus tem a Escadaria Selarón, no Rio? = 215 | degraus
Quantos metros tem o Cristo Redentor, sem o pedestal? = 30 | metros
Por quantos anos a rainha Elizabeth II reinou? = 70 | anos
Quantos episódios tem a série Friends? = 236 | episódios
Quantos episódios tem Breaking Bad? = 62 | episódios
Quantos episódios tem Todo Mundo Odeia o Chris? = 88 | episódios
Quantos episódios tem Eu, a Patroa e as Crianças? = 123 | episódios
Quantos episódios tem Game of Thrones? = 73 | episódios
Quantos capítulos teve a novela Avenida Brasil? = 179 | capítulos
Quantos gols Pelé fez em Copas do Mundo? = 12 | gols
Quantas corridas Ayrton Senna venceu na Fórmula 1? = 41 | vitórias
Quantas vezes Ayrton Senna largou na frente na Fórmula 1? = 65 | vezes
Quantas peças tem um jogo de dominó? = 28 | peças
Quantas seleções jogam a Copa de 2026? = 48 | seleções
Quantas constelações existem oficialmente? = 88 | constelações
Quantos elementos tem a tabela periódica? = 118 | elementos
Com quantos anos Silvio Santos morreu? = 93 | anos
Com quantos anos Dercy Gonçalves morreu? = 101 | anos
Com quantos anos Oscar Niemeyer morreu? = 104 | anos
Com quantos anos Pelé morreu? = 82 | anos
Quantos metros tem a Torre Eiffel, com a antena? = 330 | metros
Quantos metros tem o Monte Everest? = 8849 | metros
Quantos metros tem o Pico da Neblina, o mais alto do Brasil? = 2995 | metros
Quantos metros tem o prédio mais alto do mundo, em Dubai? = 828 | metros
Quantos metros de comprimento tinha o Titanic? = 269 | metros
Quantos filhos teve o Mr. Catra? = 32 | filhos
Quantos quilômetros tem a Muralha da China, somando todos os trechos? = 21196 | quilômetros
A quantos quilômetros fica a Lua, em média? = 384400 | quilômetros
Quantos quilômetros tem a Ponte Rio-Niterói, arredondando? = 13 | quilômetros
Quantos países fazem parte da ONU? = 193 | países
Quantas ilhas têm as Filipinas? = 7641 | ilhas
Quantos quadradinhos coloridos tem um cubo mágico? = 54 | quadradinhos
Quantos andares tem o Empire State, em Nova York? = 102 | andares
Quantos minutos dura o filme Vingadores: Ultimato? = 181 | minutos
Quantos dentes de leite uma criança tem? = 20 | dentes
Quantos meses dura a gravidez de uma elefanta? = 22 | meses
Com quantos anos morreu a pessoa mais velha já registrada? = 122 | anos
Quantos centímetros tinha o homem mais alto da história? = 272 | centímetros
Quantas estrelas tem a bandeira do Brasil? = 27 | estrelas
Qual é a pontuação máxima no boliche? = 300 | pontos
Quantas cordas tem uma harpa de orquestra? = 47 | cordas
Quantos dias da Terra dura um dia em Vênus? = 243 | dias
Quantos anos Netuno leva para dar a volta no Sol? = 165 | anos
Quantos Oscars Walt Disney ganhou? = 26 | Oscars
Quantas vezes Meryl Streep foi indicada ao Oscar até 2024? = 21 | vezes
Quantos Pokémon tinha a primeira geração? = 151 | Pokémon
Quantos livros tem a Bíblia católica? = 73 | livros
Quantos minutos durou a guerra mais curta da história? = 38 | minutos
Quantos cachorros-quentes comeu em 10 minutos o recordista do concurso de Nova York? = 76 | cachorros-quentes
Quantos quilos pode pesar uma baleia-azul, arredondando? = 150000 | quilos
Quantos graus tem a superfície do Sol, arredondando? = 5500 | graus
Quantas casas tem um tabuleiro de sudoku? = 81 | casas
Quantos segundos tem um dia? = 86400 | segundos
Quantas cartas tem um baralho, sem os curingas? = 52 | cartas
Quantos metros tem a Estátua da Liberdade, com a base? = 93 | metros
Quantos filmes oficiais do James Bond saíram até 2021? = 25 | filmes
`).map(({ t }) => { const [q, r] = t.split(' = '), [n, u] = r.split(' | '); return { q, n: Number(n), u }; });

/* fatos verdadeiros com um buraco: frase = verdade | duas mentiras prontas */
const FATOS_LOUCOS = lines(`
Na Suíça, a lei não deixa ter apenas um ___, porque ele fica triste. = porquinho-da-índia | relógio cuco | gato
O cocô do vombate, um bicho australiano, tem formato de ___. = cubo | estrela | rosquinha
O animal nacional da Escócia é o ___. = unicórnio | texugo | monstro do lago
Em 1932, o exército da Austrália fez uma guerra contra ___ e perdeu. = emus | coelhos | crocodilos
As cinzas do inventor da batata Pringles foram enterradas em ___. = uma lata de Pringles | um saco de batata | uma plantação
O criador da Mulher-Maravilha também ajudou a inventar o ___. = detector de mentiras | sutiã de bojo | cinto de segurança
Nos anos 1830, o ketchup era vendido como ___. = remédio | tinta | esmalte
Na Dinamarca, quem chega solteiro aos 25 anos é coberto de ___. = canela | farinha | cerveja
Os romanos antigos usavam ___ para clarear os dentes. = urina | areia da praia | vinho azedo
O ator Nicolas Cage teve que devolver um ___ roubado que ele tinha comprado. = crânio de dinossauro | quadro do Picasso | caixão egípcio
No Japão existe uma ilha cheia de ___ soltos. = coelhos | robôs | porcos-do-mato
Em 1959, o campeão de votos para vereador em São Paulo foi um ___. = rinoceronte | cachorro | palhaço
A maior fabricante de ___ do mundo, em quantidade, é a Lego. = pneus | bonecos | tijolos
Um estudo mostrou que as vacas dão mais leite quando ouvem ___. = música lenta | elogios em francês | outras vacas
O primeiro produto passado em um leitor de código de barras foi um pacote de ___. = chiclete | cigarro | fraldas
Os flamingos nascem ___. = cinza | carecas | azuis
O plástico-bolha foi inventado para ser ___. = papel de parede | capa de chuva | colchão
O coração do camarão fica na ___. = cabeça | cauda | pata
As lontras dormem de ___ para não se perderem umas das outras. = mãos dadas | olhos abertos | rabo amarrado
Quando Einstein morreu, o médico levou embora o ___ dele. = cérebro | bigode | violino
Um canadense foi trocando um clipe de papel até conseguir uma ___. = casa | Ferrari | ilha
Por quase 20 anos, o prefeito de honra de uma vila no Alasca foi um ___. = gato | urso | boneco de neve
Na Segunda Guerra, a futura rainha Elizabeth II trabalhou como ___. = mecânica | cozinheira | espiã
Antes de ser papa, Francisco trabalhou como ___. = segurança de boate | goleiro | cantor de tango
Antes da fama, Brad Pitt trabalhou fantasiado de ___. = frango | cachorro-quente | Papai Noel
Antes do despertador, na Inglaterra, pagavam gente para acordar os outros atirando ___ na janela. = ervilhas | ovos | moedas
Na Finlândia existe o campeonato mundial de corrida carregando a ___. = esposa | geladeira | sogra
Na Inglaterra, todo ano, um monte de gente rola morro abaixo atrás de um ___. = queijo | barril | porco
Cientistas colocaram ___ em formigas para provar que elas contam os passos. = pernas de pau | tênis | mochilas
As bananas são um pouquinho ___. = radioativas | alcoólicas | magnéticas
O nome completo da Barbie é Barbara Millicent ___. = Roberts | Johnson | Smith
Os golfinhos chamam uns aos outros por ___. = nomes | palmas | cheiros
Na Segunda Guerra, tabuleiros de Banco Imobiliário escondiam ___ para prisioneiros. = mapas de fuga | cigarros | cartas de amor
Existe um tipo de água-viva considerado ___. = imortal | domesticado | surdo
As abelhas conseguem reconhecer ___. = rostos humanos | músicas | placas de carro
Astronautas contam que o espaço tem cheiro de ___. = carne queimada | meia suja | hortelã
Para conquistar a fêmea, alguns pinguins dão de presente uma ___. = pedrinha | sardinha | pena
Thomas Edison contou que pediu a esposa em casamento por ___. = código Morse | telefone | bilhete no bolo
A mosca sente o gosto da comida com ___. = os pés | as asas | os olhos
Os cavalos-marinhos que engravidam são ___. = os machos | os mais velhos | os maiores
O Havaí tem uma lei que proíbe ___ na beira da estrada. = outdoors | bananeiras | estátuas
+ O Viagra foi criado para tratar ___. = dor no peito | calvície | enjoo
+ No Japão existe uma festa popular em homenagem ao ___. = pênis | bumbum | divórcio
`).map(({ t, adult }) => { const [q, r] = t.split(' = '), [v, ...m] = r.split(' | '); return { q, v, m, adult }; });

/* Duvido!: "Eu digo N ..." em 30 segundos */
const DESAFIOS = lines(`
marcas de cerveja
times de futebol do Brasil
capitais do Brasil
nomes de novela
frutas
filmes de terror
personagens da Turma da Mônica
bichos com a letra C
países da África
marcas de carro
cantores sertanejos
sabores de pizza
super-heróis
nomes de mulher com M
nomes de homem com J
coisas que tem na geladeira
desenhos animados
apresentadores de TV
jogadores da Seleção
marcas de chocolate
profissões com P
músicas do Roberto Carlos
partes do corpo com quatro letras ou menos
comidas de festa junina
raças de cachorro
instrumentos musicais
filmes da Disney
vilões de filme ou novela
cidades de praia
coisas que voam
esportes com bola
marcas de roupa
apelidos de namorado
doces de padaria
temperos
objetos vermelhos
músicas de Natal
aplicativos de celular
programas de TV antigos
coisas para levar à praia
cores
bebidas sem álcool
atores brasileiros
lojas de shopping
palavras em inglês com S
ex-participantes do Big Brother
bichos do mar
coisas que quebram
+ palavrões
+ marcas de bebida alcoólica
+ apelidos para bumbum
+ desculpas para terminar um namoro
`);

/* Bomba-Relógio: fale uma coisa do tema e passe */
const TEMAS_BOMBA = lines(`
Coisas que tem na cozinha
Comidas da ceia de Natal
Nomes com a letra A
Bichos de quatro patas
Coisas redondas
Países
Motivos para chegar atrasado
Coisas que fazem barulho
Sabores de sorvete
Coisas verdes
Marcas famosas
Coisas que se guarda no armário
Palavras que terminam em ÃO
Coisas geladas
Nomes de cantora
Presentes de Natal
Coisas que tem na escola
Filmes com continuação
Coisas que a sua mãe sempre fala
Meios de transporte
Coisas que tem no banheiro
Comidas que levam queijo
Personagens de desenho
Coisas que dão medo
Coisas que tem na praia
Coisas que tem na farmácia
Verbos
Coisas de criança
Coisas caras
Bebidas
Partes do carro
Coisas que tem em um hospital
Ingredientes de bolo
Palavras com quatro letras
Coisas que você faz deitado
Nomes de rua, praça ou bairro
Coisas que têm cheiro forte
Brincadeiras de rua
Coisas que se compra na feira
Gírias
Coisas que têm rodas
Palavras que rimam com CORAÇÃO
Coisas que não cabem no bolso
Coisas que todo avô tem
Cidades do Brasil
Coisas que tem em um casamento
Coisas que acabam rápido
Palavras que começam com CH
+ Coisas que se faz bêbado
+ Coisas que se fala na cama
+ Defeitos de ex
+ Coisas que não se conta para a sogra
`);

/* Tribunal: "é acusado de..." */
const CRIMES = lines(`
comer a última coxinha e culpar o cachorro
soltar um pum no elevador e olhar para o vizinho
mandar áudio de sete minutos no grupo da família
esconder o controle remoto para não verem o jogo
fingir que dormia para não lavar a louça
devolver a garrafa de água vazia para a geladeira
furar a fila do pastel na feira
cantar parabéns no tom errado de propósito
dar o mesmo presente que ganhou no ano passado
contar o final do filme antes de todo mundo ver
usar a toalha dos outros e não avisar
deixar o carrinho no meio do corredor do mercado
colocar uva-passa escondida no arroz
roubar a senha do Wi-Fi do vizinho por três anos
rir em um velório por causa de um meme
falar "já estou chegando" ainda no banho
pegar a sobremesa antes do almoço
votar para eliminar o amigo só de birra
responder só "ok" para um textão
dormir no meio do filme que escolheu
cortar o próprio cabelo e culpar o cabeleireiro
sair da festa sem se despedir de ninguém
fingir que conhecia a música e mexer só a boca
levar o pote da tia e nunca mais devolver
colocar o leite antes do cereal
abrir os presentes dos outros na véspera de Natal
usar chinelo com meia em um casamento
fazer fofoca e pedir segredo para dez pessoas
dar comida para o cachorro e dizer que comeu tudo
estacionar ocupando duas vagas
errar o nome da sogra na frente dela
prometer começar a dieta por doze segundas-feiras seguidas
deixar a mesa toda esperando para tirar foto do prato
sumir com a tampa de todos os potes da casa
apertar todos os botões do elevador e descer
mentir a idade no próprio aniversário
usar o banheiro da visita e não avisar do estrago
trapacear neste jogo desde a primeira rodada
+ mandar mensagem para o ex às três da manhã
+ beber a cerveja dos outros e pôr água no lugar
+ curtir sem querer a foto de biquíni de 2016
+ dizer o nome errado na hora H
+ fingir orgasmo para ver o último capítulo da novela
+ acordar sem calça na festa da firma
`);

const PENAS = lines(`
Lavar a louça da próxima refeição
Buscar a próxima rodada de bebida para a mesa
Chamar a vítima de excelência até o fim da noite
Pedir desculpas de joelhos e com voz de choro
Ficar uma rodada sem reclamar de nada
Contar um mico de verdade para a mesa
Fazer um elogio sincero ao promotor
Cantar o próprio hino de defesa por dez segundos
Servir a sobremesa de todo mundo
Tirar uma foto com cara de preso
Dormir com a consciência pesada por três noites
Dar um abraço demorado em quem votou culpado
`).map((x) => x.t);

module.exports = { PENAS, NUMEROS, FATOS_LOUCOS, DESAFIOS, TEMAS_BOMBA, CRIMES };
