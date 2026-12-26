// Sem Querer Querendo: frases com lacuna e cartas de resposta, por tipo de grupo. "+ " = só adultos.
// Toda carta é uma coisa (com artigo) e toda frase aceita uma coisa na lacuna, para qualquer par fazer sentido.
const F = {}, C = {};
F.geral = `O segredo mais bem guardado da minha família é ___.
Nada estraga mais um primeiro encontro do que ___.
Fui expulso da academia por causa de ___.
Abri a geladeira de madrugada e dei de cara com ___.
O médico foi claro: preciso ficar longe de ___.
Todo herói tem um poder. O meu é invocar ___.
No meu velório, em cima do caixão, quero ___.
A nova atração do parque de diversões é ___.
Cientistas descobriram a causa do estresse: ___.
Minha avó só dorme abraçada com ___.
O piloto pediu calma e avisou que na cabine havia ___.
Vendi o carro para comprar ___.
São três da manhã e eu aqui, pensando em ___.
Entrei na terapia para superar ___.
Perdi uma aposta e tatuei nas costas ___.
O próximo esporte olímpico vai ser arremesso de ___.
O síndico colou um aviso no elevador proibindo ___.
A última coisa que o dinossauro viu foi ___.
O ingrediente secreto da minha receita é ___.
A sessão espírita foi interrompida por ___.
O alienígena desceu, olhou para ___ e foi embora.
A nova série de sucesso conta a história de ___.
Fui trocar o celular e saí da loja com ___.
No meu currículo, eu escondi ___.
O detetive encontrou só uma pista na cena do crime: ___.
Minha banda de rock vai se chamar "A Vingança de ___".
Meu testamento é simples: deixo para vocês ___.
Fui deserdado por causa de ___.
A mala abriu na esteira do aeroporto e todo mundo viu ___.
Meu vizinho chamou a polícia por causa de ___.
O museu pagou milhões por ___.
Esqueci de apagar minha última pesquisa na internet: ___.
O padre perguntou se alguém era contra, e então entrou ___.
O presente perfeito para quem já tem tudo é ___.
Não tenho medo de altura nem de cobra. Só de ___.
A previsão para amanhã é de sol e, no fim da tarde, ___.
O vilão vai dominar o mundo usando apenas ___.
O professor pediu demissão depois de ver ___.
Só hoje: na compra de um sofá, leve grátis ___.
Meu psicólogo pediu para eu desenhar o meu maior trauma. Desenhei ___.
Os arqueólogos abriram a tumba do faraó e acharam ___.
Uma salva de palmas para ___!
Fui demitido por justa causa. A causa era ___.
Bati o carro porque me distraí com ___.
Vou para uma ilha deserta e só posso levar ___.
O elevador parou, a luz apagou e alguém sussurrou: "aqui tem ___".
O grupo da família entrou em guerra por causa de ___.
Era para ser um jantar tranquilo, até alguém servir ___.
A sorveteria lançou um sabor novo: ___.
O cachorro não comeu a minha lição. Quem comeu foi ___.
O guru cobrou mil reais e só me mostrou ___.
Todo mundo na rua quer saber por que eu tranquei no porão ___.
O filme era chato, até a cena com ___.
A cidade inaugurou uma estátua em homenagem a ___.
Fiz uma promessa: um mês inteiro sem ___.
No meu aniversário, desembrulhei o pacote e era ___.
Para conquistar meu coração, basta aparecer com ___.
Fui ao mercado comprar pão e voltei com ___.
Garçom, por favor, tem ___ no meu prato!
A foto ficou linda, até alguém notar ___ lá no fundo.
O pirata cavou por três dias e encontrou ___.
Sonhei que eu era casado com ___.
O remédio funciona, mas um dos efeitos colaterais é ___.
Eu só saio de casa hoje se for para ver ___.
Senhor policial, eu posso explicar ___.
O barulho no teto não era rato. Era ___.
Meu ex me trocou por ___.
Diz a lenda que, à meia-noite, sai do cemitério ___.
O leilão começou nervoso, com três pessoas brigando por ___.
O GPS mandou virar à direita e eu fui parar em cima de ___.
Meu advogado disse para eu nunca mais falar sobre ___.
Paguei caro no hotel cinco estrelas e no quarto tinha ___.
O seguro do carro não cobre ___.
O repórter entrou ao vivo e, atrás dele, passou ___.
A cartomante virou a carta, ficou pálida e disse: "vejo ___".
Fiz uma plástica e saí da clínica igual a ___.
Tirei a máscara do assaltante, e era ___.
O mágico enfiou a mão na cartola e tirou ___.
A aula de ioga acabou quando o professor imitou ___.
Meu despertador novo me acorda com o som de ___.
A noiva jogou o buquê, mas quem caiu no meu colo foi ___.
O casamento foi lindo. Pena que o bolo tinha o formato de ___.
Entrei no provador da loja e já estava lá ___.
A Nasa gastou bilhões para mandar ao espaço ___.
O influenciador perdeu os seguidores depois de defender ___.
O dentista abriu minha boca e encontrou ___.
Pedi um motorista pelo aplicativo e quem chegou foi ___.
O juiz bateu o martelo e me condenou a conviver com ___.
Minha rotina de beleza tem só um segredo: ___.
O churrasco ia bem, até jogarem na brasa ___.
O encanador desentupiu a pia e puxou de lá ___.
O porteiro interfonou: "chegou ___ para o senhor".
+ O sexo estava ótimo, até eu ver no canto do quarto ___.
+ Em vez de preliminares, prefiro ___.
+ Tenho um fetiche que ninguém entende: ___.
+ O motel cobrou taxa extra por causa de ___.
+ Bebi tanto que acordei abraçado com ___.
+ Procurando pilha na gaveta da minha mãe, achei ___.
+ Minha ressaca só passa com ___.
+ O proctologista fez uma pausa e disse: "achei ___".`;
C.geral = `o vizinho que ouve tudo pela parede
uma mentira que já saiu do controle
um atraso com desculpa ensaiada
um print que vazou
o boleto que eu fingi que não vi
uma fofoca pela metade
o grupo onde falam mal de mim
uma promessa feita no desespero
um elogio que era para outra pessoa
a conta dividida por igual
um "a gente precisa conversar"
um áudio ouvido sem fone
a foto do documento
um parente que virou vidente
uma briga por causa de vaga
um pedido de casamento no telão errado
um pum no elevador lotado
uma dentadura dentro do copo
um áudio de nove minutos
um pombo com crachá
uma coxinha de três dias
a unha do pé do meu tio
um palhaço triste
uma meia molhada
a minha sogra de biquíni
um anão de jardim com cara de poucos amigos
três gambás de terno
um boleto vencido
uma cueca na cabeça
o vizinho tomando banho de mangueira
um bigode falso
uma galinha chamada Sônia
um pote de maionese esquecido no sol
o choro de um homem de 45 anos
uma peruca voando
um cavalo na sala
um buraco na calça, bem atrás
uma torta na cara
um avestruz nervoso
o silêncio depois da piada
um pé gelado nas costas
uma barata que voa
um golpista muito simpático
a música do caminhão do gás
o último pedaço de pizza
um porteiro que sabe demais
uma foto minha dormindo de boca aberta
um capacete cheio de farofa
uma dança que ninguém pediu
um mágico sem talento
uma família de capivaras
o meu histórico de busca
uma cabra no elevador
um coach descalço
um desfile de pijama
um cochilo em horário de trabalho
um dedo no olho
uma mochila que se mexe
um cisne inflável
o cotovelo de um estranho
uma samambaia morta há meses
um papagaio fofoqueiro
uma lagartixa no travesseiro
um corte de cabelo feito em casa
um gato julgando todo mundo
um chihuahua com raiva
um cobrador fantasiado de coelho
uma melancia com gravata
um tio dançando sozinho
uma carta anônima
um chulé histórico
um arroto em francês
uma pochete cheia de moedas
um urso de patins
a minha dignidade
um ovo cozido no bolso
uma chuva de sardinhas
um ataque de riso no enterro
uma pirâmide financeira
um desconhecido chorando no meu ombro
um chiclete no cabelo
um bigode que se mexe sozinho
o fantasma do antigo morador
um soluço que dura desde ontem
um pinguim de geladeira
uma sacola cheia de sacolas
uma lista de inimigos
um bilhete escrito com ketchup
um dente que não é meu
um triciclo roubado
um microfone aberto
uma formiga muito forte
uma mão suada
um cacto com nome de gente
um sapo que se acha príncipe
a minha versão de 90 anos
um ninja míope
um peixe com cara de decepção
uma ligação de número desconhecido
um colchão no meio da rua
um vulcão de refrigerante
um pedido de desculpas em planilha
um pastel só de vento
um vestido igual ao da noiva
um cafuné de um estranho
um tombo em câmera lenta
um fio de cabelo na sopa
uma cartomante sem sinal de internet
um tubarão na piscina do prédio
o dedo mindinho na quina
um hambúrguer de procedência duvidosa
uma família inteira gritando
um urubu de estimação
um figurante muito empolgado
meia dúzia de ovos podres
um chapéu de papel-alumínio
uma lágrima no espaguete
um sósia do Silvio Santos
um pirata com enjoo
um massagista de mãos geladas
uma visita que não vai embora
um controle remoto lambido
um motoboy filósofo
um robô ciumento
uma vaca tossindo
um regador cheio de café
um campeonato de cuspe à distância
uma verruga com personalidade
um DJ de velório
um vento gelado por baixo
um pato dirigindo uma van
uma freira de motocicleta
um halterofilista com medo de borboleta
uma bola de pelo do tamanho de um gato
um papel higiênico grudado no sapato
um banheiro sem tranca
a tampa que não é de nenhum pote
um macaco com cartão de crédito
um guarda-roupa que dá em outro mundo
um crocodilo de pantufas
um vampiro com alergia a sangue
um lobisomem recém-depilado
um caixão com ar-condicionado
um sofá encapado com plástico
um manequim que piscou
um cunhado vendendo rifa
um carro de som com a minha voz
um telão com a minha foto do RG
uma gravata suja de feijão
um dentista banguela
um cirurgião com soluço
um piloto procurando os óculos
um paraquedas com defeito
um extintor cheio de chantilly
uma estátua minha feita de manteiga
um flamingo com dor nas costas
uma lhama cuspideira
um bode expiatório de verdade
uma minhoca de estimação
um peru fugindo do forno
um exército de patinhos de borracha
uma velhinha faixa preta
um bisavô no videogame
um ladrão que deixou gorjeta
um ventríloquo brigado com o boneco
um tenor preso no chuveiro
um triângulo amoroso entre três pombos
um casal brigando no mercado
uma escada rolante parada
um carrinho de mercado com a roda torta
um saco de gelo dentro da calça
uma sunga feita de crochê
um sapato em cada tamanho
uma sobrancelha só
uma franja cortada com raiva
um bronzeado com marca de chinelo
um espirro na cara do chefe
uma tosse no meio do minuto de silêncio
um "eu te amo" enviado para o encanador
uma mensagem apagada às três da manhã
um print enviado para a pessoa errada
um vídeo meu dançando em 2012
um grupo de 200 pessoas dizendo "bom dia"
um detetive escondido atrás de um jornal
um disfarce de arbusto
uma porta com placa de "não entre"
um botão vermelho que ninguém deve apertar
um alçapão embaixo do tapete
um rato com chapéu de cozinheiro
uma sopa que olhou de volta
um queijo que anda sozinho
uma gelatina com coisas dentro
um brócolis disfarçado de sobremesa
uma linguiça de quatro metros
uma feijoada no café da manhã
um tijolo embrulhado para presente
um abacaxi usado como travesseiro
um travesseiro com mancha misteriosa
um clone meu que deu errado
um gêmeo do mal
um meteoro do tamanho de uma ervilha
um disco voador em fila dupla
um ET pedindo o Wi-Fi
uma excursão de aposentados sem freio
um turista perdido desde 1998
um jacaré na banheira
um espelho que ri de mim
um hipnotizador que dormiu primeiro
um vizinho aprendendo bateria
um pombo-correio bloqueado
um astronauta preso no trânsito
um trenzinho de festa sem maquinista
um pula-pula de casamento
uma escola de samba no corredor
um professor de zumba possuído
um segurança que chora fácil
um espantalho mais bonito que eu
um caranguejo segurando uma faca
uma coruja que viu tudo
um ganso no banco do carona
um Pix de cinquenta centavos com recado passivo-agressivo
um primo coach explicando como ficar rico
o silêncio mortal quando alguém fala de política na ceia
uma figurinha errada mandada no grupo da firma
o áudio da tia que começa com "vou ser breve" e dura onze minutos
um motorista de aplicativo contando o divórcio inteiro
o amigo que some na hora de rachar a conta
um cachorro caramelo julgando as minhas escolhas
uma dieta que durou até às dez da manhã
um ex curtindo foto de 2018 às três da manhã
o churrasqueiro que queima a picanha e culpa o carvão
um grupo paralelo sem a pessoa que acabou de sair
um atestado médico suspeito numa sexta-feira
a vergonha de empurrar a porta escrita "puxe"
um vizinho de furadeira às sete da manhã de domingo
a mania de dizer "tô chegando" ainda de toalha
um parente cantando Evidências fora do tom
uma promessa de academia feita comendo coxinha
+ uma ereção em hora errada
+ um nude mandado para o grupo da família
+ uma vovó gemendo no quarto ao lado
+ uma camisinha vencida em 2009
+ um vibrador ligado dentro da mala
+ um strip-tease do meu chefe
+ uma transa de quatro minutos
+ o meu ex pelado
+ um motel com desconto para família
+ um mamilo rebelde
+ um lubrificante sabor bacon
+ uma bunda encostada no vidro
+ um ménage com hora marcada
+ três doses de cachaça e nenhuma ideia boa
+ um chupão no pescoço do padre
+ uma cueca comestível
+ um vômito dentro da bolsa
+ a posição que travou a minha coluna
+ um corno de bem com a vida
+ um roupão aberto na hora do delivery
+ um bêbado abraçado no poste
+ uma suruba cancelada por falta de quórum`;
F.natal = `Neste Natal, o Papai Noel entalou na chaminé junto com ___.
A ceia acabou mais cedo por causa de ___.
No amigo secreto deste ano, eu ganhei ___.
O tio do pavê trocou a piada por ___.
Acabou o peru. O jeito foi servir com farofa ___.
No topo da nossa árvore, em vez de estrela, tem ___.
Minha promessa de Ano-Novo é viver sem ___.
A rena do nariz vermelho foi demitida por causa de ___.
Cortei o panetone no meio e lá dentro tinha ___.
Querido Papai Noel, eu fui bonzinho e só quero ___.
Para dar sorte, vire o ano segurando ___.
No nosso presépio, quem faz o papel do burrinho é ___.
À meia-noite, a família inteira deu as mãos em volta de ___.
O Papai Noel do shopping pediu as contas depois de ver ___.
Deixei leite e biscoito, mas o Papai Noel preferiu ___.
O trenó caiu no meu quintal porque bateu em ___.
O amigo secreto acabou em briga quando alguém deu de presente ___.
Os duendes pararam a fábrica de brinquedos por causa de ___.
Dingo bel, dingo bel, acabou o papel. Embrulhei no jornal ___.
Minha avó escondeu embaixo da árvore ___.
A contagem regressiva parou no três por causa de ___.
O prato que ninguém tocou na ceia foi ___.`;
C.natal = `uma cueca de presente, na frente de todos
a mesma piada do tio pelo vigésimo ano
a ligação para a avó no viva-voz
um presente comprado no posto às onze da noite
uma uva-passa infiltrada
o tio do pavê sem camisa
um panetone de 2019
o Papai Noel entalado
uma rena com dor de barriga
um par de meias, de novo
um pisca-pisca que dá choque
um peru com cara de culpa
um duende em greve
um amigo secreto que esqueceu o presente
uma rabanada usada como arma
um trenó sem seguro
uma ceia servida às cinco da tarde
o parente que só aparece em dezembro
um vale-presente sem saldo
um coral desafinado na porta
a lista dos malcriados
um sabonete em formato de concha
um especial do Roberto Carlos no volume máximo
uma briga por causa da farofa
um gorro de Papai Noel suado
uma promessa que dura até dia 3
as sobras da ceia no dia 28
uma oração que virou discurso
uma simpatia com lentilha
um Papai Noel de bermuda e chinelo
um boneco de neve derretendo na laje
uma barba branca que descolou
um saco de presentes vazio
um presente repassado com o cartão antigo
um perfume que a tia ganhou em 2003
um presépio com um dinossauro no meio
um chester que ninguém sabe o que é
uma rolha no olho do cunhado
um duende dormindo na airfryer
um Papai Noel com a barba pegando fogo
uma cueca amarela para atrair dinheiro
sete ondas e um caldo`;
F.familia = `No almoço de domingo, é proibido falar de ___.
Meu pai conserta qualquer coisa com fita, arame e ___.
Abrimos o testamento da vovó. Ela me deixou ___.
Minha mãe me ligou sete vezes só para reclamar de ___.
"Na minha época não tinha ___", disse o vovô.
A foto da família ficou estranha por causa de ___.
O cunhado ficou de levar a carne, mas apareceu com ___.
Abri o pote de sorvete achando que era sorvete, e era ___.
A sogra me olhou de cima a baixo, como quem olha para ___.
Meu tio subiu na mesa e começou a imitar ___.
"Se não comer tudo, vai sonhar com ___", dizia minha mãe.
O brasão da nossa família deveria ter ___.
A viagem de carro atrasou porque meu pai parou para ver ___.
Minha tia vende por catálogo ___.
Minha avó benze de tudo, até ___.
Minha mãe mostrou para as visitas ___.
Meus primos e eu juramos nunca contar sobre ___.
Descobri que meu avô ficou famoso no bairro por causa de ___.
O sofá novo tem uma regra: nada de sentar com ___.
Minha mãe disse: "leva um casaco e ___, só por garantia".`;
C.familia = `uma indireta da sogra durante a oração
o inventário discutido no churrasco
uma prima que sabe de tudo
o filho da vizinha, que já é médico
um tio que emprestou dinheiro e lembra
uma chinelada teleguiada
um pote de sorvete cheio de feijão
o meu pai dormindo e "assistindo" ao jogo
um áudio da minha mãe chorando de rir
uma tia perguntando do casamento
o cunhado que nunca paga
um primo que virou coach
a toalha que é só para visita
uma sogra com a chave de casa
o casaco que minha mãe mandou levar
um chá caseiro com cheiro de alho
um parente com informação demais
um "bom dia" com flores e glitter
o cachorro, que é o filho favorito
uma fofoca de 1987
a minha mãe dizendo meu nome completo
um tio com três celulares
uma viagem de doze horas sem ar-condicionado
a gaveta da cozinha que não abre
um pai segurando a lanterna e a paciência
uma lata de biscoito cheia de linha e agulha
um avô discutindo com a televisão
uma avó armada com colher de pau
uma quarta repetição na casa da vó
o ventilador que só meu pai pode mexer
um primo que comeu tudo antes da oração
uma tia que aperta bochecha
um cunhado que entende de tudo
a minha mãe dizendo "eu avisei"
um churrasqueiro que não aceita opinião
uma prima cantora que ninguém segura
a conversa de meia hora na despedida
uma sogra provando a minha comida`;
F.amigos = `O rolê acabou na delegacia por causa de ___.
Abrimos o isopor e só tinha gelo e ___.
Nosso grupo mudou de nome para "Os Amigos de ___".
Quem chegar por último vai ter que beijar ___.
Meu amigo não tinha dinheiro para a conta e ofereceu ___.
A festa só ficou boa depois que chegou ___.
Fomos barrados na balada por causa de ___.
A viagem da turma foi cancelada por causa de ___.
Na casa de praia, dividi o colchão com ___.
Fizemos uma vaquinha para comprar ___.
Meu melhor amigo tem ciúme de ___.
Amigo de verdade é quem te ajuda a esconder ___.
Acordamos no dia seguinte e, no meio da sala, estava ___.
Todo grupo de amigos tem alguém apaixonado por ___.
Dormi primeiro no rolê e desenharam na minha testa ___.
Dividimos o aluguel em quatro: eu, dois amigos e ___.
O amigo que sumiu do grupo voltou casado com ___.
Prometi não contar para ninguém, mas ontem vi vocês com ___.`;
C.amigos = `um ex convidado sem avisar ninguém
uma dívida de oito reais, cobrada em público
um textão apagado antes de alguém ler
a versão bêbada de cada um de nós
um pix de dois reais
um amigo que "já está chegando"
o ex de alguém desta mesa
uma vaquinha para pagar a multa
um churrasco com uma linguiça só
o motorista da vez, muito triste
um print fora de contexto
um cone de trânsito roubado
o banheiro da balada às quatro da manhã
um karaokê só de música sofrida
a pessoa à minha direita
a pessoa que está rindo agora
um colchão inflável furado
uma piada interna de 2014
um amigo que voltou com o ex, de novo
um grupo silenciado por um ano
a pessoa mais calada desta mesa
o dono desta casa
um violão com três cordas e uma música só
um carro com sete pessoas e um cooler
um miojo dividido por cinco
um amigo que some na hora da conta
um rolê marcado desde 2018
uma figurinha com a minha pior foto
um conselho amoroso de quem está solteiro
um segredo contado no viva-voz
+ um amigo vomitando no vaso de planta
uma viagem planejada só no grupo
um racha de conta com calculadora
a pessoa à minha esquerda`;
F.criancas = `A professora abriu a minha mochila e achou ___.
O monstro embaixo da cama morre de medo de ___.
Levantei o braço, gritei "abracadabra" e apareceu ___.
Abri a lancheira e dentro dela estava ___.
O castelo da bruxa é guardado por ___.
A fada do dente levou meu dente e deixou ___.
O dragão não cospe fogo. Ele cospe ___.
Eu queria um cachorro, mas ganhei de estimação ___.
O pirata trocou o tesouro por ___.
O recreio acabou mais cedo por causa de ___.
O foguete não decolou porque estava cheio de ___.
O super-herói perdeu a luta para ___.
Apaguei as velas, e de dentro do bolo saiu ___.
O astronauta pisou na Lua e escorregou em ___.
A vovó tricotou um cachecol para ___.
Fiz uma poção mágica com sapo, limão e ___.
Espirrei tão forte que saiu do meu nariz ___.
O sorveteiro inventou o sabor ___.
Na corrida maluca, quem ganhou foi ___.
O gênio saiu da lâmpada e eu pedi ___.
O zoológico tem um bicho novo: ___.
Quando eu crescer, vou construir uma casa para ___.
O príncipe beijou o sapo, e ele virou ___.
O robô da escola pifou depois de engolir ___.
A princesa fugiu da torre montada em ___.
O circo chegou! A grande estrela é ___.
Tem alguém roncando no meu armário. É ___.
O dever de casa é desenhar ___.`;
C.criancas = `um pum de dinossauro
uma meleca gigante
um pijama de abacate
um macaco de patins
uma montanha de brigadeiro
um chulé verde
um unicórnio dorminhoco
a cueca do gigante
um tubarão banguela
um monstro que chora
uma chuva de pipoca
o arroto do leão
um gato de gravata
uma girafa com dor de garganta
um robô que só dança
um polvo fazendo cócegas
uma pizza de chocolate
um cocô com glitter
um pirata com medo de água
uma tartaruga atrasada
um elefante no balanço
uma bruxa de patinete
uma galinha astronauta
um sanduíche de minhoca
uma melancia voadora
uma formiga de capacete
um bigode de leite
um dragão que ronca
um pinguim de sunga
um sorvete de brócolis
uma vaca no escorregador
um fantasma com medo do escuro
um esquilo com capa de herói
um soluço que faz bolhas
um jacaré escovando os dentes
um hipopótamo bailarino
uma cueca que voa
um pum que toca música
um castelo de gelatina
uma piscina de pudim
um tobogã de macarrão
um porco-espinho com balões
um dinossauro no banheiro da escola
um zumbi que só come banana
um sapo cantor
uma centopeia sem um dos sapatos
um ratinho dirigindo um caminhão
uma múmia com coceira
um lobo mau de pantufa
uma princesa que luta caratê
uma batata com olhos de verdade
um travesseiro cheio de grilos
uma abelha que tem medo de flor
um canguru com a bolsa cheia de bala
um camelo no pula-pula
uma nuvem de algodão-doce
um caracol de corrida
um extraterrestre com meleca azul
uma meia mal-assombrada
o xixi do elefante`;
F.casais = `Nossa primeira briga foi por causa de ___.
O segredo de um casamento longo é ___.
Na lua de mel, abrimos a porta do quarto e lá estava ___.
Em vez da aliança, tirou do bolso ___.
Só te perdoo se você me trouxer ___.
Amor, senta aqui. Precisamos conversar sobre ___.
No Dia dos Namorados, eu esperava flores e ganhei ___.
Prometo te amar na saúde, na doença e até com ___.
Meu amor dorme de um lado, eu do outro e, no meio, ___.
O que me fez me apaixonar por você foi ___.
Na separação, a única briga foi para ficar com ___.
A gente se conheceu graças a ___.
Meu amor falou dormindo, e o assunto era ___.
Na nossa foto de casal, todo mundo só repara em ___.
Casei e descobri que no pacote vinha ___.
O jantar à luz de velas foi interrompido por ___.
+ Para apimentar a relação, compramos ___.
+ Faz um mês que a gente não transa por causa de ___.`;
C.casais = `um pé gelado debaixo do cobertor
uma DR no estacionamento do mercado
um buquê comprado no posto
um "não foi nada" com cara de tudo
um ronco em estéreo
uma toalha molhada em cima da cama
uma aliança que não entra mais no dedo
um jantar romântico com a sogra junto
o cobertor inteiro para uma pessoa só
um "eu te amo" respondido com "valeu"
um apelido que ninguém pode saber
um cachorro dormindo entre o casal
um "tanto faz" na hora de escolher a comida
uma curtida em foto antiga da ex
um "faz o que você quiser"
um pum que acabou com o romance
uma série assistida escondido
uma sogra na lua de mel
um presente comprado em cima da hora
uma mensagem visualizada e ignorada
um celular virado para baixo
uma batata roubada do meu prato
+ um beijo com gosto de cebola
+ uma rapidinha durante a novela
+ uma lingerie com a etiqueta pendurada
+ um "hoje não, estou com dor de cabeça"
+ um strip-tease de meia e chinelo
+ um gato assistindo a tudo da cômoda`;
F.trabalho = `Duas horas de reunião para decidir o futuro de ___.
O funcionário do mês ganhou um certificado e ___.
O chefe ligou a câmera e todo mundo viu ___.
Em vez de aumento, a empresa ofereceu ___.
Fui promovido graças a ___.
A festa da firma acabou por causa de ___.
Na entrevista, perguntaram meu maior defeito. Respondi: ___.
O RH chamou você para falar sobre ___.
A impressora só volta a funcionar se receber em sacrifício ___.
O cliente abriu a caixa e, em vez do produto, tinha ___.
Faltei ontem porque fui atropelado por ___.
Alguém deixou na geladeira da firma ___.
A nova meta da empresa é vender ___.
Contrataram um consultor caríssimo, e ele recomendou ___.
O novo mascote da empresa é ___.
O estagiário apertou o botão errado e mandou para o cliente ___.
Meu chefe tem na mesa um porta-retrato com ___.
Sexta-feira, cinco da tarde, e aparece na minha mesa ___.`;
C.trabalho = `um vale-refeição de sete reais
o chefe com o microfone ligado
um estagiário chorando no banheiro
uma marmita roubada
um peixe no micro-ondas da firma
uma dinâmica de grupo às sete da manhã
um atestado escrito à mão
um "só mais um minutinho" do chefe
uma planilha chamada final_final_2
um crachá com foto de formatura
a tia do café, que manda em tudo
um currículo com inglês fluente de mentira
uma confraternização com um salgado por pessoa
um cafezinho com gosto de meia
um "somos uma família" dito pelo RH
um aumento de doze reais
uma caneca escrita "melhor chefe do mundo"
um colega que responde a todos
uma cadeira que desce sozinha
um ar-condicionado no modo Polo Norte
um ponto batido de pijama
uma reunião marcada para sexta às seis
um chefe dançando na festa da firma
um gato andando em cima do teclado
um terno com bermuda na videochamada
um colega que corta a unha na mesa
um grampeador com nome do dono
um motivacional com foto de águia
um pedido urgente que ninguém leu
um pen drive com arquivos suspeitos
um cliente que quer falar com o gerente
uma demissão com bolo e parabéns`;
F.retro = `Nos anos 80, toda sala chique tinha na estante ___.
Assoprei o cartucho e saiu voando ___.
Abra a porta da esperança! E atrás dela está ___.
Aluguei um filme na locadora e na caixa veio ___.
No Orkut, eu entrei na comunidade "Eu amo ___".
O comercial da TV dizia: "não é uma Brastemp, é ___".
Liguei para o programa de TV e ganhei ___.
Revelei o filme de 36 poses, e em todas aparecia ___.
O álbum de figurinhas só não ficou completo porque faltou ___.
Dentro da cápsula do tempo de 1985 havia ___.
Na minha lancheira de plástico, minha mãe sempre punha ___.
O disco tocado ao contrário falava de ___.
Dentro do chocolate, a surpresa era ___.
Meu bichinho virtual morreu por causa de ___.`;
C.retro = `um tijolão com bateria infinita
um permanente que deu errado
o boneco do Fofão com cara de mau
uma fita cassete enrolada na caneta
uma ombreira gigante
um Kichute amarrado na canela
uma antena com palha de aço na ponta
um orelhão que engoliu a ficha
um tamagotchi morto
a internet que cai quando toca o telefone
uma Kombi cheia de gente
um depoimento "não aceita" no Orkut
um filme devolvido sem rebobinar
uma TV que só funciona no tapa
um videocassete piscando meia-noite
uma enciclopédia vendida de porta em porta
um pôster de galã na porta do quarto
um walkman com uma fita só
uma calça boca de sino do meu pai
um mullet na foto do casamento
um Fusca com sete pessoas dentro
o barulho da internet discada
uma polaina com sandália de plástico
um ioiô no meio da testa
um telefone de disco com cadeado
+ a banheira do Gugu`;
F.brasil = `O gringo desceu do avião e foi recebido com ___.
O carro alegórico quebrou porque levava ___.
Só no Brasil a gente paga em dez vezes ___.
O segredo do hexa é ___.
Na feira, o moço gritava: "olha ___, freguesa!"
O vira-lata caramelo virou melhor amigo de ___.
O samba-enredo deste ano conta a história de ___.
No último capítulo da novela, a vilã foi derrotada por ___.
Na praia, um vendedor me ofereceu ___.
O trio elétrico parou por causa de ___.
A nova nota de duzentos e cinquenta reais vai ter a imagem de ___.
Deu no jornal da cidade: "Moradores fogem de ___".
A pamonha, o pão de queijo, o açaí e ___: a cultura nacional.
O juiz parou o jogo porque entrou em campo ___.
Na festa junina, o noivo fugiu e a noiva casou com ___.
O camelô jurou que era original, mas me vendeu ___.
O ônibus estava tão cheio que eu vim sentado em cima de ___.
A quadrilha parou no "olha a cobra!", porque era mesmo ___.
O folclore brasileiro ganhou um novo personagem: ___.
O ônibus freou e veio parar no meu colo ___.`;
C.brasil = `um vira-lata caramelo com crachá
um chinelo consertado com prego
o 7 a 1
um caldo de cana com mosquito
um paredão de som no cemitério
um folião dormindo no carro alegórico
uma vilã rolando da escada na novela
um boto de chapéu
uma onça no quintal
um pagode no hospital
um churrasco na laje
uma nota de três reais
uma bola furada pela vizinha
um pernilongo do tamanho de um pombo
um técnico da seleção chorando
um vendedor de mate no deserto
um saci de patinete
uma mula sem cabeça de capacete
um curupira que errou o caminho
uma capivara no banco da praça
um gringo sambando com o dedo para cima
um pão de queijo do tamanho de um pneu
um cuscuz com opinião própria
um chuveiro elétrico que dá choque
um gato na antena da TV a cabo
um pão na chapa às três da manhã
um tucano ladrão de coxinha
uma fila na lotérica
um caminhão com frase filosófica
o carro da pamonha
um queijo coalho caído na areia
uma quadrilha junina sem noivo
um locutor de rodeio narrando a minha vida
um "já tô indo" dito debaixo do chuveiro
um goleiro que saiu para comprar pipoca
+ uma saideira que durou seis horas`;
F.adultos = `+ Transamos no carro e, no banco de trás, estava ___.
+ Meu ex era péssimo de cama, mas fazia milagre com ___.
+ No sex shop, o produto mais vendido é ___.
+ Na hora H, eu fecho os olhos e penso em ___.
+ A despedida de solteiro teve um stripper e ___.
+ Minha bio no Tinder: "procuro alguém que aceite ___".
+ Nada broxa mais do que ___.
+ O nude ficou ótimo, tirando ___ no espelho.
+ Era para ser um ménage: eu, meu marido e ___.
+ Bêbado, eu peço em casamento até ___.
+ A praia de nudismo foi interditada por causa de ___.
+ O vizinho não reclamou dos gemidos. Reclamou de ___.
+ Tirei a roupa dele devagar e encontrei ___.
+ O Kama Sutra ganhou uma posição nova, inspirada em ___.
+ Na falta de lubrificante, usamos ___.
+ Nossa palavra de segurança na cama é ___.
+ O filme pornô mais estranho que já vi tinha ___.
+ O barman criou um drinque com vodca, limão e ___.
+ O teto espelhado do motel refletia só ___.
+ Minha amante me deixou quando soube de ___.
+ Fui parar na emergência com uma algema e ___.
+ A suruba acabou quando alguém trouxe ___.
+ Meu orgasmo depende de duas coisas: silêncio e ___.
+ Gemi o nome errado. Em vez do seu, saiu ___.
+ Padre, eu pequei. Foram três vezes, e uma delas com ___.
+ Meu contatinho das duas da manhã parece ___.`;
C.adultos = `+ uma mensagem para o ex com a prova do crime
+ o grupo da família recebendo a foto errada
+ um chupão que a sogra reparou
+ a vizinha que bateu palma no final
+ um motel pago no cartão da empresa
+ um "quem é essa?" no meio do jantar
+ o chefe no mesmo aplicativo de namoro
+ um date com o ex da minha melhor amiga
+ um gemido com o nome errado
+ a minha mãe abrindo a gaveta de baixo
+ uma DR pelada
+ o entregador que viu demais
+ um orgasmo fingido digno de Oscar
+ um consolo com nome de gente
+ uma algema sem chave
+ um peito de cada tamanho
+ um gozo tímido
+ uma cama que range em ritmo de samba
+ um beijo de língua no casamento errado
+ uma tequila antes do almoço
+ um bafômetro apaixonado
+ uma depilação interrompida no meio
+ um stripper com asma
+ uma boneca inflável furada
+ o pinto do Davi, de Michelangelo
+ um ficante que chora depois
+ um porre de vinho de garrafão
+ a lingerie da minha avó
+ um áudio de gemido no viva-voz
+ um pentelho no sabonete
+ um motel sem toalha
+ um nude com a louça suja no fundo
+ um chicote que veio de brinde
+ uma mordida no lugar errado
+ um viagra no café do chefe
+ uma pulada de cerca olímpica
+ uma bunda que só trabalha no escuro
+ um plug perdido em combate
+ um amante dentro do guarda-roupa
+ um marido que chegou mais cedo
+ um boquete com aparelho nos dentes
+ uma camisinha tamanho P
+ um vibrador que acabou a pilha
+ uma sentada que quebrou a cama
+ um gemido em alemão
+ um pau de selfie usado para outra coisa
+ uma cueca com freada
+ um "já foi?" sincero demais
+ uma câimbra bem na hora
+ um peido no meio do sexo oral
+ um dedo onde não foi chamado
+ uma dominatrix com dó de bater
+ um casal de swing muito insistente
+ uma tatuagem do ex na virilha
+ um tapa na bunda da pessoa errada
+ uma transa narrada por locutor de futebol
+ um "oi, sumida" às três da manhã
+ uma catuaba quente no copo de plástico
+ um bêbado explicando que não está bêbado
+ uma fantasia de enfermeira no tamanho errado
+ um mel do amor vendido no posto
+ uma cinta-liga presa no zíper
+ um corno conferindo a localização
+ uma marca de batom na cueca
+ uma ereção que não quer ir embora
+ um pinto desenhado na areia
+ uma noite de sexo com pausa para o lanche`;
const lines = (s) => s.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => l.startsWith('+ ') ? { t: l.slice(2), adult: true } : { t: l });
const all = (o) => Object.fromEntries(Object.entries(o).map(([k, s]) => [k, lines(s)]));
module.exports = { FRASES_Q: all(F), CARTAS_Q: all(C) };
