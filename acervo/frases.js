// Reforço de frases.js: perguntas da mesa, escalas, cenas para desenhar e pares do Impostor.
const linhas = (s) => s.trim().split('\n').map((l) => l.trim());
const PERGUNTAS = linhas(`
Qual foi a coisa mais boba que já te fez chorar?
Que comida você come escondido?
Qual foi o pior encontro da sua vida?
O que você faria se acordasse no corpo do seu vizinho?
Qual é a mentira que você mais conta?
Que mania sua irrita quem mora com você?
O que você nunca emprestaria?
Qual foi a última coisa que você pesquisou no celular?
Que apelido você já teve e odiava?
O que você faria no último dia da Terra?
Qual é a coisa mais inútil que você tem em casa?
Que personagem de novela você seria?
Qual foi a sua maior vergonha na escola?
O que você faria se ganhasse uma vaca hoje?
Qual é o seu maior medo bobo?
Que trabalho você não faria por dinheiro nenhum?
Qual foi a desculpa mais absurda que você já deu?
O que você colocaria em uma pizza só sua?
Que música deveria ser proibida?
Qual foi o pior presente que você já deu?
O que você faria se o seu cachorro começasse a falar?
Qual matéria da escola não serviu para nada?
Em que você é o pior do mundo?
O que você faz para fugir de uma conversa chata?
Qual foi o seu pior emprego ou tarefa?
Qual seria o seu discurso de Oscar em uma frase?
Que frase estaria escrita na sua camiseta?
O que você mudaria em festas de família?
Que segredo da sua infância os seus pais ainda não sabem?
Qual é a coisa mais cara que você já quebrou?
Com quem você ficaria preso em um elevador?
Que famoso você acha que seria insuportável?
O que você faria se fosse rico por um dia só?
Qual foi a última vez que você riu até doer?
O que você diria a um extraterrestre que chegasse agora?
Qual é o seu crime perfeito, e por que daria errado?
O que mais te dá preguiça na vida?
Que filme você já viu mais de cinco vezes?
Que coisa todo mundo gosta e você acha sem graça?
O que você levaria se a casa pegasse fogo?
Qual foi a pior viagem da sua vida?
Que placa você penduraria na porta do seu quarto?
Que hábito de velho você já tem?
Qual é a sua tática para não lavar a louça?
O que você queria que inventassem logo?
Que comida te lembra alguém?
Se você tivesse um restaurante, qual seria o nome?
Qual foi o maior exagero que você já contou?
Que notícia sobre você sairia no jornal?
O que você acha bonito e ninguém entende?
Que música tocaria quando você entrasse em um lugar?
Qual foi a sua fase mais vergonhosa?
Que parte do dia deveria ser cancelada?
O que você faria se ficasse preso no supermercado à noite?
Qual foi o melhor conselho ruim que você já recebeu?
Que coisa você fingiu saber fazer?
O que você tem coragem de comer que ninguém aqui teria?
Que regra você criaria para esta mesa?
Qual é a sua pior lembrança de praia?
Se você fosse vilão, qual seria o seu plano?
O que você já fez só para impressionar alguém?
O que você compraria com os últimos dez reais?
Que talento você queria ter ganhado de presente?
O que te faz rir mesmo quando não pode?
Qual foi a pior foto sua que já postaram?
Que idade você tem por dentro, e o que prova isso?
Que lugar normal, que ninguém teme, te dá medo?
O que você faria se fosse chefe do seu chefe?
Que esporte deveriam inventar para você ganhar o ouro olímpico?
O que você jamais contaria em uma entrevista de emprego?
Qual foi a coisa mais corajosa que você já fez?
Que comida deveria ser crime?
O que você faria com uma máquina do tempo por cinco minutos?
Que dica de beleza deu muito errado com você?
Qual foi a pior ideia que você já teve de madrugada?
Se o seu guarda-roupa falasse, o que ele diria?
Que promessa de Ano-Novo você nunca cumpriu?
Qual parente você levaria para um reality show?
O que as pessoas pensam de você e está errado?
Com que objeto você já conversou ou brigou?
O que você já roubou sem querer, ou querendo?
Que coisa de criança você ainda faz?
Qual é o som mais irritante que existe?
Qual seria o seu nome de cantor sertanejo?
O que te faria abandonar uma festa na hora?
O que você já comeu achando que era outra coisa?
Que coisa simples você só aprendeu depois de adulto?
Qual é o pior lugar onde você já dormiu?
Que mentira contaram para você na infância?
Que frase você nunca mais quer ouvir?
O que você faria com um clone seu?
Que animal te venceria em uma briga e te dá vergonha?
O que você colocaria em uma cápsula do tempo hoje?
Qual foi a sua maior trapaça em um jogo?
Qual foi o maior mico que você pagou na frente de um crush?
O que você faz quando não lembra o nome de quem te cumprimentou?
Que mensagem você já mandou para a pessoa errada?
Qual é a sua desculpa favorita para sair cedo?
Que briga boba você já levou a sério demais?
O que você já quebrou e colocou a culpa em outra pessoa?
Qual seria o título da sua biografia?
Se a sua vida fosse novela, qual seria o drama desta semana?
O que você faz quando acha que está sozinho em casa?
Que presente você já passou adiante?
Qual foi a compra mais inútil que você fez de madrugada?
O que você faria se ficasse invisível por uma hora?
Qual foi o maior perrengue que você já passou em um banheiro?
Que mico de família contam sobre você até hoje?
`);
const ESCALAS = linhas(`
Coisas para comer de madrugada | vai dormir com fome | perfeita
Apelidos carinhosos | dá vergonha | derrete o coração
Coisas pesadas | uma pena | um planeta
Coisas azedas | docinha | trava o rosto
Coisas engraçadas | nem um sorriso | xixi na calça
Mentiras | mentirinha | cadeia
Lugares barulhentos | biblioteca vazia | turbina de avião
Jeitos de acordar | horrível | dos sonhos
Coisas que irritam no trânsito | nem ligo | desço do carro
Bichos fofos | medonho | vontade de apertar
Bichos perigosos | inofensivo | já era
Bichos inteligentes | uma porta | gênio
Trabalhos chatos | uma delícia | tortura
Músicas para festa | esvazia a pista | ninguém fica sentado
Músicas tristes | alegre | choro no chuveiro
Coisas românticas | mata o amor | casamento na hora
Jeitos de terminar um namoro | elegante | monstro
Motivos para faltar ao trabalho | vai trabalhar | fica em casa um mês
Coisas que dão vergonha alheia | tranquilo | quero sumir
Coisas de criança | coisa de adulto | cinco anos de idade
Coisas de velho | adolescente | cem anos
Coisas saudáveis | veneno | vive até os 120
Comidas apimentadas | água | chama o bombeiro
Bebidas | nunca mais | traz outra
Coisas para ter em casa | ninguém precisa | não vivo sem
Coisas que cansam | descanso | desmaio
Coisas que demoram | um piscar | uma eternidade
Coisas frias | fervendo | congela o osso
Coisas altas | rente ao chão | no espaço
Coisas frágeis | tanque de guerra | quebra com o olhar
Coisas raras | tem em toda esquina | só existe uma
Coisas da moda | ninguém usa mais | todo mundo quer
Coisas para fazer no domingo | castigo | domingo perfeito
Coisas que dão saudade | já vai tarde | dói lembrar
Coisas difíceis de limpar | sai com um sopro | joga fora
Coisas que se perdem fácil | impossível perder | já perdi
Coisas que dão azar | muita sorte | não saio de casa
Coisas corajosas | covarde | herói nacional
Coisas proibidas | pode à vontade | prisão perpétua
Pecados | nem é pecado | direto para o inferno
Coisas para gastar dinheiro | jogou no lixo | valeu cada centavo
Coisas para dizer ao chefe | promoção | demissão
Coisas para dizer à sogra | ela te ama | guerra declarada
Coisas para fazer em um velório | respeitoso | expulso
Coisas para fazer em um elevador | normal | pessoas descem antes
Coisas para postar na internet | três curtidas | quebra a internet
Fofocas | ninguém liga | para tudo e conta
Ideias de negócio | falência | bilionário
Nomes de bebê | coitada da criança | lindo
Nomes de cachorro | esquisito | perfeito
Roupas para casamento | expulso na porta | mais bonito que os noivos
Penteados | raspa tudo | capa de revista
Coisas para levar a um churrasco | nem entra | dono do churrasco
Sabores de pizza | crime | peço duas
Sabores de sorvete | joga fora | pote inteiro
Coisas para ver na TV | desligo | não pisco
Personagens de desenho | esquecido | lenda
Super-heróis | atrapalha | salva o universo
Monstros | dá pena | não durmo mais
Jeitos de ficar rico | impossível | fácil fácil
Coisas para achar no chão | chuta | dia de sorte
Coisas para achar na sopa | sem problema | processo
Coisas para ter medo no escuro | tranquilo | grito
Talentos | todo mundo faz | vai para a TV
Presentes para o chefe | rua | aumento
Presentes para namorado | término | casamento
Brinquedos | fica na caixa | melhor da infância
Esportes para assistir | dormi | grito com a TV
Sons | tortura | música para o ouvido
Coisas de luxo | promoção | realeza
Jeitos de pedir desculpa | piorou tudo | perdoado
Coisas para fazer com chuva | péssima ideia | perfeita
Lugares para um primeiro encontro | bloqueio | amor eterno
Coisas importantes em um amigo | tanto faz | obrigatória
Coisas que dão preguiça | já estou fazendo | só amanhã
Desculpas para chegar atrasado | todo mundo acredita | demitido
Coisas para ouvir do vizinho | que simpático | chama a polícia
Coisas para mandar no grupo da família | ninguém vê | expulso do grupo
Micos | ninguém notou | mudo de cidade
Coisas para o amigo pedir emprestado | leva e fica | nem sonhando
Gírias | da época da vovó | nasceu ontem
Comidas de festa | sobra tudo | acaba em um minuto
Coisas para fazer escondido | pode contar | levo para o túmulo
Jeitos de puxar assunto | silêncio eterno | amizade na hora
Coisas para esquecer em casa | nem faz falta | volto correndo
Combinações de comida | deveria ser crime | genial
Coisas para fazer na praia | programa de índio | dia perfeito
Superpoderes | inútil | dono do mundo
Coisas para dizer no primeiro encontro | foge correndo | pede em namoro
`).map((l) => l.split(' | '));
const CENAS = linhas(`
Um dentista tirando o dente de um tubarão
Uma vaca tomando sol na praia
Um camelo preso na porta giratória
O Papai Noel na academia
Um esquilo dirigindo um trator
Uma galinha dando aula
Um cachorro pedindo pizza
Um gato no divã do psicólogo
Uma formiga levantando peso
Um urso pescando com guarda-chuva
Uma noiva fugindo de moto
Um zumbi escovando os dentes
Um pirata com medo de papagaio
Uma baleia no aquário pequeno
Um polvo lavando a louça
Um fantasma esquecendo o lençol
Um robô chorando no cinema
Uma avó pulando de paraquedas
Um bebê dirigindo a reunião
Um leão de bobes no cabelo
Um avestruz jogando esconde-esconde
Uma múmia presa no rolo de papel higiênico
Um cavalo no caixa do mercado
O Sol de óculos escuros
A Lua com sono
Uma nuvem chovendo refrigerante
Um peixe andando de bicicleta
Um porco tomando banho de espuma
Uma aranha tricotando um cachecol
Um vampiro no dentista
Um lobisomem no pet shop
Uma sereia na escada rolante
Um dragão com soluço
Um cavaleiro lutando com um liquidificador
Uma princesa trocando pneu
Um rei procurando o controle remoto
Um palhaço triste no ônibus
Um elefante atrás de uma árvore fininha
Um rato roubando a geladeira inteira
Uma girafa de cachecol
Um pinguim vendendo sorvete
Um bode comendo a lição de casa
Um caracol mudando de casa
Uma tartaruga na autoescola
Uma coruja com insônia
Um macaco cortando o cabelo do dono
Um sapo cantando ópera
Uma banana escorregando em uma pessoa
Um cachorro-quente fugindo do pão
Um ovo tomando sol na frigideira
Um abacaxi no cabeleireiro
Uma batata no sofá vendo TV
Uma cebola fazendo alguém rir
Um sorvete no deserto
Um bolo com medo da vela
Uma xícara brigando com o bule
Um relógio atrasado correndo
Uma cama fugindo de casa
Um guarda-chuva com medo de água
Uma meia procurando o par
Um vaso sanitário voador
Um chuveiro cantando
Um elevador cheio de galinhas
Um avião de papel com passageiros
Um submarino na piscina
Uma nave espacial no semáforo
Um extraterrestre comendo pastel
Um astronauta com o cadarço preso na Lua
Um trem dentro do banheiro
Um homem carregando a própria casa
Uma mulher passeando com um jacaré
Um senhor correndo atrás da própria dentadura
Um professor dormindo na aula
Um médico com medo de injeção
Um bombeiro acendendo a churrasqueira
Um juiz de futebol expulsando um cachorro
Um goleiro tomando café
Um pintor pintando o gato
Um cantor engolindo o microfone
Um cozinheiro perseguido pela lagosta
Um ladrão levando a porta
Um policial multando uma nuvem
Um carteiro entregando um cavalo
Um garçom servindo um sapato
Uma bruxa parada na blitz
Um gênio preso na garrafa de refrigerante
Um esqueleto fazendo dieta
Um monstro com medo da criança embaixo da cama
Um super-herói preso no varal
Um boneco de neve na sauna
Um duende roubando meia
A árvore de Natal fugindo da sala
Um presente que morde
Uma rena no estacionamento
A chaminé entupida de presentes
Uma ceia só de ervilha
Um tio dormindo dentro do bolo
Um churrasco debaixo d'água
Um jogo de xadrez com pessoas
Uma vaca lendo jornal
Um tubarão de boia
Um jacaré com dor de dente
Um cavalo-marinho no rodeio
Um porco-espinho estourando balões
Um canguru com o bolso cheio de compras
Um pavão tirando selfie
Um hipopótamo bailarino
Uma lhama no salão de beleza
Um burro com nota dez
Uma pessoa presa na própria blusa
Um espirro que derruba a casa
Um cabelo do tamanho de um prédio
Um nariz gigante no elevador
Um Papai Noel entalado na chaminé
Um cachorro levando o dono para passear
Uma vaca tossindo
Um peixe pescando um homem
Um gato derrubando a árvore de Natal
Um galo que perdeu a hora
Um tubarão no dentista
Um careca no salão de beleza
Um pinguim com calor
Uma galinha atravessando a rua de patins
Um sogro atrás da porta
Um casamento interrompido por um bode
Um homem fugindo de um enxame de abelhas
Uma selfie com um dinossauro
Um boi na loja de cristais
Um noivo que esqueceu as calças
`);
const PARES = linhas(`
Rio / Mar
Ilha / Praia
Montanha / Vulcão
Abelha / Vespa
Borboleta / Mariposa
Rato / Hamster
Cavalo / Burro
Galinha / Pato
Coruja / Morcego
Tubarão / Baleia
Golfinho / Foca
Sapo / Lagartixa
Aranha / Escorpião
Formiga / Barata
Macaco / Preguiça
Camelo / Lhama
Lobo / Raposa
Banana / Manga
Limão / Laranja
Uva / Jabuticaba
Melancia / Melão
Abacaxi / Coco
Morango / Cereja
Batata / Mandioca
Alface / Couve
Cebola / Alho
Arroz / Macarrão
Lasanha / Nhoque
Pastel / Empada
Brigadeiro / Beijinho
Chocolate / Paçoca
Bolo / Torta
Pipoca / Amendoim
Sopa / Mingau
Mel / Geleia
Presunto / Mortadela
Sushi / Ceviche
Leite / Iogurte
Suco / Refrigerante
Cachaça / Vodca
Faca / Tesoura
Panela / Frigideira
Fogão / Micro-ondas
Geladeira / Freezer
Vassoura / Rodo
Sabonete / Xampu
Toalha / Lençol
Espelho / Janela
Porta / Portão
Cadeira / Banco
Mesa / Balcão
Tapete / Cortina
Lâmpada / Vela
Fósforo / Isqueiro
Martelo / Machado
Prego / Parafuso
Corda / Corrente
Mochila / Mala
Carteira / Bolsa
Calça / Bermuda
Saia / Vestido
Luva / Meia
Gravata / Cachecol
Bota / Sandália
Anel / Brinco
Colar / Pulseira
Perfume / Desodorante
Batom / Esmalte
Peruca / Chapéu
Biquíni / Sunga
Pijama / Roupão
Caminhão / Trator
Trem / Metrô
Barco / Jangada
Patins / Skate
Carroça / Carruagem
Foguete / Disco voador
Estrada / Ponte
Praça / Parque
Shopping / Feira
Padaria / Confeitaria
Restaurante / Lanchonete
Hotel / Motel
Igreja / Cemitério
Prisão / Hospital
Castelo / Museu
Banco / Lotérica
Polícia / Bombeiro
Padre / Freira
Juiz / Advogado
Cozinheiro / Garçom
Pintor / Fotógrafo
Cantor / Ator
Pedreiro / Encanador
Carteiro / Motoboy
Piloto / Motorista
Pirata / Ladrão
Rei / Presidente
Bruxa / Fada
Anjo / Cupido
Dragão / Dinossauro
Sereia / Princesa
Múmia / Esqueleto
Batman / Homem-Aranha
Super-Homem / Hulk
Mickey / Pernalonga
Shrek / Gato de Botas
Harry Potter / Gandalf
Elsa / Cinderela
Mônica / Magali
Chaves / Kiko
Saci / Curupira
Bateria / Tambor
Flauta / Gaita
Violino / Harpa
Funk / Rap
Forró / Sertanejo
Rock / Pop
Novela / Série
Livro / Revista
Jornal / Televisão
Rádio / Podcast
E-mail / Carta
Senha / Chave
Foto / Quadro
Tatuagem / Cicatriz
Basquete / Handebol
Pingue-pongue / Tênis
Natação / Surfe
Judô / Boxe
Corrida / Caminhada
Xadrez / Dama
Dominó / Baralho
Pipa / Balão
Bola de gude / Pião
Boneca / Urso de pelúcia
Esconde-esconde / Pega-pega
Quebra-cabeça / Palavra cruzada
Férias / Feriado
Segunda-feira / Domingo
Verão / Primavera
Inverno / Outono
Manhã / Madrugada
Trovão / Fogos de artifício
Terremoto / Furacão
Arco-íris / Pôr do sol
Estrela / Planeta
Nuvem / Fumaça
Gripe / Alergia
Remédio / Vitamina
Sono / Preguiça
Medo / Vergonha
Amor / Amizade
Ciúme / Inveja
Beijo / Abraço
Namoro / Noivado
Festa / Show
Velório / Casamento
Salário / Mesada
Prova / Entrevista
Pai / Avô
Tia / Madrinha
Vizinho / Porteiro
Dentista / Barbeiro
Cotovelo / Joelho
Bumbum / Barriga
Coxinha / Kibe
Churrasco / Piquenique
Elevador / Escada rolante
Ônibus / Metrô
Cinema / Teatro
Piscina / Banheira
Guarda-chuva / Guarda-sol
Óculos / Binóculo
Travesseiro / Almofada
Carnaval / Festa junina
Papai Noel / Coelho da Páscoa
Pipoca / Algodão-doce
Vampiro / Lobisomem
Circo / Parque de diversões
Sorvete / Açaí
Mágico / Palhaço
Aeroporto / Rodoviária
Sogra / Madrasta
Rede / Balanço
Academia / Aula de dança
`).map((l) => l.split(' / '));
module.exports = { PERGUNTAS, ESCALAS, CENAS, PARES };
