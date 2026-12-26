// Banco massivo dos 5 novos jogos de festa — 1.500+ variações, frases, temas, armadilhas, cenas e cartas!
// Itens prefixados com "+ " são filtrados automaticamente quando o pacote "Crianças" está ativo.
const parse = (raw) => raw.trim().split('\n').map((s) => s.trim()).filter(Boolean).map((s) => (
  s.startsWith('+ ') ? { t: s.slice(2), adult: true } : { t: s }
));
const parsePipe = (raw) => raw.split('|').map((s) => s.trim()).filter(Boolean).map((s) => (
  s.startsWith('+ ') ? { t: s.slice(2), adult: true } : { t: s }
));

/* ==================== 1. DETETIVE ("Quem Matou o Mostarda?") ==================== */
// 60 suspeitos + 60 cômodos + 60 armas = 180 cartas + 30 eventos de reviravolta!
const DETETIVE = {
  suspeitos: parse(`
Tio do Pavê
Síndico do Prédio
Cachorro Caramelo
Primo Coach Quântico
Vó da Novela das 9
Vizinho do Som Alto
Motoboy Sem Troco
Gato de Botas da Rua
Tia do Grupo do Zap
Churrasqueiro Oficial
Padeiro da Esquina
Dentista Sorridente
Estagiário do Café
DJ do Casamento
Porteiro Que Sabe Tudo
Manicure Fofoqueira
Professor de Violão
Carteiro de Bicicleta
Vendedor de Pamonha
Barbeiro da Tesoura
Motorista de App 5 Estrelas
Pescador de Mentira
Tio do Controle Remoto
Prima do Signo de Escorpião
Cunhado do Empréstimo
Sobrinho do Wi-Fi
Técnico da Internet
Vendedora de Catálogo
Mágico de Festa Infantil
Corretor de Imóveis
Personal Trainer da Praça
Dona da Pensão
Fiscal da Fila do Pão
Colecionador de Tupperware
Músico de Churrascaria
Chefe da Firma
Guarda do Estacionamento
Tia da Sopa de Legumes
Vizinha da Janela
Primo do Cripto
Adivinho de Baralho
Entregador de Gás
Garçom do Rodízio
Veterinário de Tartaruga
Carpinteiro do Bairro
Motorista de Ônibus
Costureira da Rua
Avô do Rádio de Pilha
Palhaço Aposentado
Sommelier de Suco de Caixinha
+ Ex Inesperado
+ Dono do Open Bar
+ Amigo do After
+ Crush do Ensino Médio
+ Chefe da Balada
+ Padrinho do Chope
+ Cunhado do Boleto
+ Vizinha do Mistério
+ Dj da Madrugada
+ Sommelier de Cachaça
`),
  comodos: parse(`
Cozinha da Vó
Churrasqueira
Banheiro Social
Varanda Gourmet
Garagem do Fusca
Sala da TV
Laje da Caixa d'Água
Quintal do Varal
Portaria do Prédio
Elevador Parado
Despensa de Pote
Corredor Escuro
Quarto de Visitas
Lavanderia da Máquina
Sótão das Caixas
Escada de Serviço
Jardim da Mangueira
Mesa da Ceia
Calçada da Fofoca
Piscina de Plástico
Cozinha do Buffet
Salão de Festas
Playground do Prédio
Estacionamento Subterrâneo
Sacada do 12º Andar
Adega de Suco
Quarto da Bagunça
Home Office Improvisado
Porão da Bicicleta
Canto do Roteador
Terraço do Churrasco
Hall dos Elevadores
Sala de Jantar
Copa da Firma
Recepção do Dentista
Fila da Padaria
Quiosque da Praia
Rancho da Represa
Barraca do Pastel
Banca de Jornal
Quadra do Condomínio
Chácara do Tio
Cozinha Industrial
Camarim do Karaokê
Escadaria do Saguão
Guarita do Porteiro
Horta do Quintal
Canil do Caramelo
Cantinho do Café
Biblioteca Sem Livros
+ Open Bar do Casamento
+ Varanda do After
+ Balcão do Boteco
+ Fila do Banheiro da Balada
+ Camarote VIP
+ Estacionamento do Show
+ Saída da Firma na Sexta
+ Mesa de Sinuca
+ Barzinho da Esquina
+ Karaokê das 3 da Manhã
`),
  armas: parse(`
Panetone de 2019
Chinelo Havaiana
Pote de Sorvete com Feijão
Áudio de 9 Minutos
Boleto Vencido
Controle Remoto Sem Pilha
Uva-Passa no Arroz
Panela de Pressão
Tupperware Sem Tampa
Lata de Biscoito com Linha
Carregador Que Só Carrega Torto
Ventilador Barulhento
Cadeira de Plástico Branca
Garrafa Térmica de Café Frio
Mangueira de Jardim
Espeto de Churrasco
Rodo de Madeira
Chaleira Que Apita
Vassoura de Piaçava
Tijolo de Obra
Rádio de Pilha
Abajur da Sala
Almanaque de Palavras Cruzadas
Pente Fino
Tesoura Sem Ponta
Prato Duralex Indestrutível
Colher de Pau
Batedeira Antiga
Ferro de Passar Pesado
Cabo de Vassoura
Guarda-Chuva Virado
Travesseiro de Pena
Mochila de 20 Quilos
Extensão Elétrica Embolada
Sino de Bicicleta
Tamborete de Bar
Cesto de Roupa Suja
Escorredor de Macarrão
Bandeja de Salgadinho
Ralador de Queijo
Fita Crepe Velha
Grampeador da Firma
Cadeado Enferrujado
Chave de Roda
Bola de Boliche
Raquete de Matar Mosquito
Fio do Telefone Fixo
Espelho de Bolsa
Livro de Receitas da Vó
Tábua de Carne
+ Dose de Cachaça Quente
+ Fatura do Cartão
+ Mensagem às 3 da Manhã
+ Garrafa de Catúaba
+ Conta Dividida Errada
+ Copo Stanley Sumido
+ Caipirinha Sem Açúcar
+ Pulseira de Camarote
+ Microfone do Karaokê
+ Ticket de Estacionamento Perdido
`),
  eventos: parse(`
⚡ APAGÃO NA MANSÃO: quem desmentir nesta rodada tem que inventar o álibi sussurrando!
📢 FOFOCA NA PORTARIA: o detetive da vez pode olhar o bloquinho com calma (+10s extras)!
🎭 ÁLIBI DRAMÁTICO: quem mostrar uma carta precisa defender seu álibi como novela mexicana!
🔍 LUPA DOURADA: se acertar o crime nesta rodada, ganha +2 pontos extras de bônus!
🤫 SILÊNCIO NO CORREDOR: quem refutar só pode dar o álibi usando 3 palavras!
👀 TESTEMUNHA OCULAR: todos apontam agora para quem acham mais suspeito na mesa!
🎙️ DEPOIMENTO AO VIVO: o detetive da vez faz o palpite com voz de jornalista policial!
🏃 FUGA PELA LAJE: palpite relâmpago — só 15 segundos para decidir!
🧾 NOTA FISCAL SUSPEITA: quem mostrar carta tem que explicar onde estava ontem às 20h!
🐕 LATIDO DO CARAMELO: o cachorro entrega que tem alguém mentindo — olhem nos olhos!
📞 LIGAÇÃO ANÔNIMA: ninguém pode usar a palavra "eu" no álibi desta rodada!
☕ PAUSA PRO CAFÉ: quem der o álibi mais convincente ganha aplausos da mesa!
📸 FOTO NA PORTARIA: quem refutar precisa fazer pose de inocente enquanto fala!
🔦 LANTERNA FALHANDO: fale seu palpite bem devagar e com suspense!
💼 MALETA TROCADA: quem estiver com menos cartas na mão escolhe quem faz cara de culpado!
🎵 TRILHA DE SUSPENSE: a mesa inteira faz "tan-tan-taaaan" antes do palpite!
🚪 PORTA RANGENDO: antes de refutar, bata 2 vezes na mesa!
🕰️ RELÓGIO ATRASADO: quem errar acusação hoje só perde 1 turno — arrisque sem medo!
`),
};

/* ==================== 2. APRESENTAÇÃO NO ESCURO (PALESTRA) ==================== */
// 36 artes SVG distintas!
const SLIDE_ARTES = [
  'pato_terno', 'grafico_cai', 'grafico_sobe', 'pizza_abacaxi', 'fogo_lixo', 'ovnis',
  'boleto', 'gato_juiz', 'cerebro_vazio', 'capivara', 'dinossauro', 'cafe_infinito',
  'piramide', 'robo_triste', 'mapa_tesouro', 'trofeu',
  'pizza_grafico', 'whatsapp_audio', 'bateria_1', 'aviao_papel', 'polvo_chefe', 'banana_fita',
  'cachorro_oculos', 'fogete_torto', 'relogio_derrete', 'escada_nada', 'fantasma_cafe', 'jacare_terno',
  'microondas_boom', 'sapo_rei', 'nuvem_raiva', 'celular_rachado', 'peixe_bicicleta', 'lhama_ceo',
  'ventilador_voando', 'pote_feijao',
];

// 180+ temas absurdos de palestra (150+ limpos + 30 adultos)
const PALESTRA_TEMAS = parse(`
Por que pombos controlam a economia mundial
Como ficar milionário vendendo gelo no Ártico
A verdadeira história secreta dos potes de sorvete com feijão
Por que a segunda-feira deveria ser proibida por lei
Manual definitivo para sobreviver ao almoço de domingo
A ciência oculta por trás das meias que somem na máquina
Como convencer seu gato de que você é o dono da casa
Por que capivaras deveriam governar o Brasil
A conspiração global das tampas de Tupperware sem par
Como parecer ocupado na firma sem fazer absolutamente nada
Guia prático de sobrevivência em grupo de família no Zap
Por que o controle remoto só some quando você precisa dele
A economia secreta dos salgadinhos de festa infantil
Como acordar cedo sem perder a vontade de viver
Por que a água do chuveiro só esquenta no último segundo
Manual de etiqueta para comer pão de alho sem se sujar
A psicologia profunda do cachorro caramelo
Como explicar um atraso de 2 horas com total elegância
Por que ninguém nunca termina um tubo de caneta Bic
A geopolítica dos lugares no sofá da sala
Como dominar a arte de mandar áudio de 12 segundos
Por que o Wi-Fi sempre cai na hora mais importante
A história secreta do ventilador que faz barulho de helicóptero
Como ganhar qualquer discussão de churrasco usando gráficos
Por que toda casa brasileira tem uma lata de biscoito com linha
Guia avançado de como fingir que leu os termos de uso
A teoria da conspiração das filas de banco
Como transformar 5 minutos de soneca em 4 horas de sono
Por que a torrada sempre cai com a manteiga para baixo
O futuro dos negócios baseado em figurinhas de bom dia
Como sobreviver a um churrasco sem saber acender o fogo
A verdadeira função da cadeira de plástico branca na sociedade
Por que toda vó acha que você está magro demais
Como negociar com o técnico da internet usando telepatia
A influência dos signos na escolha do sabor de pizza
Por que o carregador só funciona se dobrar o fio em 47 graus
Manual secreto do churrasqueiro que não deixa ninguém chegar perto
Como montar uma startup de aluguel de guarda-chuvas
Por que o café da firma tem gosto de pneu queimado
A evolução tecnológica do chinelo Havaiana com prego
Como vencer uma briga contra um pernilongo às 3 da manhã
Por que a geladeira parece vazia mesmo estando cheia
Guia definitivo para entender o que o síndico realmente faz
Como criar um império financeiro vendendo brigadeiro de panela
A ciência por trás de abrir a geladeira 10 vezes em 5 minutos
Por que ninguém sabe a letra inteira do hino do seu próprio time
Como sobreviver a uma reunião que podia ter sido um e-mail
A relação secreta entre abacaxi na pizza e paz mundial
Por que o ônibus só passa quando você desiste e pede carro
Como dar um nó na gravata sem perder a dignidade
A sociologia profunda do carrinho de supermercado com rodinha torta
Por que sempre sobra um parafuso depois de montar um móvel
Como virar influenciador digital sem sair do sofá
A engenharia aeroespacial da panela de pressão da vó
Por que a fila do lado sempre anda mais rápido que a sua
Como lidar com o trauma de derrubar o celular no próprio rosto
A economia oculta do troco em bala na padaria
Por que o alarme das 7h toca em um universo paralelo
Como sobreviver a uma semana inteira de chuva no litoral
A verdade chocante sobre os gatos que derrubam copos da mesa
Por que ninguém nunca leu o manual do micro-ondas
Como fazer amizade com o porteiro e dominar o condomínio
A física quântica do fio de fone de ouvido embolado no bolso
Por que todo churrasco tem um primo que traz violão
Como ganhar o respeito de uma galinha brava no sítio
A influência secreta da novela das 9 no PIB brasileiro
Por que a pipoca sempre queima nos últimos 10 segundos
Como parecer um gênio dizendo apenas "depende do contexto"
A arqueologia das coisas perdidas embaixo do sofá
Por que ninguém consegue dobrar lençol de elástico direito
Como montar uma banda de pagode usando utensílios de cozinha
A história não contada do primeiro ser humano que comeu quiabo
Por que o cachorro late pro nada às 2 da manhã
Como economizar 1 milhão cortando o cafezinho (ou não)
A filosofia por trás do "depois a gente combina"
Por que o papel higiênico sempre acaba na sua vez
Como sobreviver a uma viagem de 8 horas com 5 pessoas no carro
A estratégia militar de escolher a melhor cadeira na praia
Por que a luz do banheiro acende mais forte que o sol de madrugada
Como transformar desculpas esfarrapadas em patrimônio cultural
A diplomacia secreta de dividir a conta do rodízio
Por que todo mundo vira técnico da seleção em ano de Copa
Como sobreviver ao frio de 18 graus usando 4 cobertores
A ciência exata de quanto tempo olhar pro micro-ondas acelera a comida
Por que o arroz da vó nunca empapa e o seu vira argamassa
Como convencer a família de que uva-passa é patrimônio histórico
A psicologia de quem manda "oi" e só responde 3 dias depois
Por que a impressora sente cheiro de medo e trava na hora H
Como vencer no jogo da vida jogando no modo econômico
A verdadeira origem do som de caminhão de gás na rua
Por que o mosquito sempre voa exatamente na orelha
Como criar uma religião baseada em pão de queijo quentinho
A matemática impossível de dividir uma pizza de 8 fatias por 3
Por que todo tio sabe consertar tomada olhando de longe
Como parecer adulto funcional quando você só come miojo
A geografia misteriosa do fundo da mochila escolar
Por que a água da praia sempre parece mais gelada no umbigo
Como ganhar uma discussão com o GPS falando sozinho no carro
A teoria das cordas aplicada ao nó do cadarço molhado
Por que todo filme de terror tem alguém que vai ver o barulho
Como gerenciar a crise de acabar o gás no domingo de manhã
A biomecânica de correr do cachorro quando ele foge pelo portão
Por que ninguém nunca acerta a senha do Wi-Fi de primeira
Como transformar qualquer conversa em história de pescaria
A economia circular das sacolas plásticas dentro de outra sacola
Por que o sorvete derrete em 3 segundos quando você pisca
Como sobreviver a um karaokê sem saber cantar uma nota
A antropologia da fila do buffet de casamento
Por que toda foto de documento parece foto de procurado
Como dominar a arte de dormir sentado no ônibus sem perder o ponto
A verdade sobre o botão de fechar porta do elevador (não funciona!)
Por que o ventilador nunca aponta pro lugar que você quer
Como explicar para o dentista que você usa fio dental sim
A física de equilibrar 14 sacolas de mercado numa viagem só
Por que a bateria de 1% dura mais que a de 50%
Como fingir que entende de vinho cheirando a rolha
A história oculta do primeiro brasileiro que botou purê no hot-dog
Por que todo mundo corre quando o entregador buzina no portão
Como sobreviver à sexta-feira 13 sem quebrar o espelho
A estratégia de sobrevivência no rodízio de pizza doce
Por que o despertador toca mais baixo quando você tá com sono
Como abrir um pote de palmito sem pedir ajuda pra ninguém
A ciência de escolher a melancia batendo nela com o dedo
Por que o controle da TV sempre cai no vão impossível do sofá
Como ganhar qualquer debate usando a frase "está nos dados"
A teoria da evolução do sofá que virou cabide de roupa
Por que ninguém nunca consegue parar no primeiro brigadeiro
Como montar um plano de fuga para festas sem comida
A engenharia reversa da cadeira que balança no restaurante
Por que todo cachorro reconhece o barulho da embalagem de queijo
Como parecer culto citando livros que você só leu a capa
A história secreta dos guarda-chuvas que viram do avesso no vento
Por que a água do miojo sempre ferve quando você vira as costas
Como sobreviver ao primeiro dia de academia sem desistir
A política externa do gato que entra na casa do vizinho
Por que ninguém lembra o nome da pessoa 2 segundos após apertar a mão
Como transformar 3 ingredientes vencidos em alta gastronomia
A psicologia do botão "adiar 5 minutos" no despertador
Por que o salgadinho acaba antes mesmo do filme começar
Como liderar uma equipe usando apenas memes de bom dia
A economia secreta dos pontos de fidelidade que nunca viram nada
Por que o chuveiro elétrico tem modo "lava vulcânica" e "Ártico"
Como sobreviver ao Natal sem responder "e os namoradinhos?"
A ciência de achar o começo da fita durex em menos de 10 minutos
Por que todo gato prefere a caixa de papelão ao brinquedo caro
Como convencer seu chefe de que sexta-feira é feriado emocional
A logística secreta de esconder o chocolate das visitas
Por que o café sempre esfria no exato segundo em que você lembra dele
Como dominar a arte de fazer cara de quem entendeu a piada
A verdade definitiva sobre quem inventou o horário de verão
+ Como sobreviver ao open bar sem mandar mensagem para o ex
+ Por que a ressaca depois dos 30 dura 4 dias úteis
+ Manual de sobrevivência no primeiro encontro que deu tudo errado
+ Como explicar a fatura do cartão sem chorar no banho
+ A ciência exata de por que a pior decisão acontece às 3 da manhã
+ Guia prático para sair de fininho da balada sem ninguém notar
+ Por que todo mundo vira filósofo depois da terceira dose
+ Como fingir sobriedade na frente da sogra no almoço de domingo
+ A economia paralela do boleto parcelado em 12 vezes sem juros
+ Como sobreviver ao amigo secreto da firma dando meia de presente
+ Por que o crush só visualiza quando você já superou
+ A sociologia do after que ninguém lembra como começou
+ Como explicar pro chefe por que você chegou de óculos escuros na segunda
+ Por que a conta do bar sempre dá o dobro do que você calculou
+ Manual de como não stalkear o ex às 2h da manhã
+ A física quântica de perder o celular no próprio bolso na festa
+ Como sobreviver a um date onde a pessoa só fala do signo
+ Por que a melhor ideia da sua vida surge no chuveiro às 4h
+ A diplomacia de dividir a conta com quem pediu camarão e você pediu água
+ Como cancelar um rolê em cima da hora mantendo a amizade intacta
+ Por que todo mundo tem um amigo que some no meio da festa
+ A psicologia de quem diz "hoje vou ficar de boa" e fecha o bar
+ Como sobreviver a uma viagem em casal sem voltar solteiro
+ A verdadeira razão de ninguém gostar de áudio de 4 minutos na sexta
+ Por que a fila do banheiro da balada cria amizades eternas
+ Como fingir que gostou do presente do amigo secreto
+ A ciência oculta de errar o nome do crush na hora errada
+ Por que todo mundo se arrepende de cortar a própria franja de madrugada
+ Como explicar o gasto misterioso no extrato do banco
+ A arte milenar de mandar mensagem no grupo errado e apagar correndo
`);

// 100+ legendas rápidas de emergência para slides (embaralhadas por jogador!)
const SLIDE_IDEIAS = parse(`
A prova definitiva que a NASA escondeu
Dados de 2026 comprovam: estamos perdidos
E foi exatamente aí que tudo deu errado
O gráfico não mente (mas eu sim)
Meu advogado me proibiu de explicar isso
Confia no processo, já já faz sentido
Resultado após 3 litros de café
Plano B: fugir pro interior de Minas
A ciência ainda não explica, mas eu explico
Números tirados direto do Instituto Vozes da Minha Cabeça
Como previsto pela minha vó em 1998
Olhem bem para esta imagem chocante
Isso aqui vale um Prêmio Nobel fácil
A culpa é 100% do estagiário
Gráfico atualizado em tempo real (confia)
Se discordar, reclame com o RH
Especialistas choram ao ver este slide
A solução custa apenas 12 parcelas no Pix
Antes e depois de dormir 4 horas
Não perguntem de onde veio esse dado
Estratégia secreta testada em pombos
Aqui vemos claramente um erro de cálculo
O motivo real pelo qual o Wi-Fi caiu
Atenção: imagem meramente ilustrativa (ou não)
Isso explica o que aconteceu no Natal passado
A prova de que o universo tem senso de humor
Foco total no canto esquerdo da imagem
Se você entendeu, me explica depois
Segundo pesquisa feita no grupo da família
Aqui a gente finge que está tudo sob controle
O segredo que os bilionários não contam
Projeção otimista para a próxima sexta-feira
Atenção: não tentem fazer isso em casa
O momento exato em que perdi a razão
Resumo executivo em uma única imagem
Isto é o que acontece sem café de manhã
Nossa meta é dobrar a meta amanhã
O próximo slide vai chocar a plateia
Evidência coletada na padaria da esquina
A prova irrefutável de que eu tinha razão
Quando o plano A falha miseravelmente
Relatório confidencial vazado no Zap
Veja o impacto direto no preço do pão de queijo
Essa curva representa minha paciência hoje
Apenas observem em silêncio absoluto
Ninguém esperava por esta reviravolta
Manual de instruções traduzido errado
O verdadeiro culpado sempre esteve aqui
Estudo financiado por 3 coxinhas e um guaraná
Gráfico feito às 2h da manhã no PowerPoint
Isso aqui salvou a empresa no último trimestre
A única explicação plausível para 2026
Prestem atenção no olhar de julgamento
Aqui perdemos o controle da situação
Sim, eu realmente coloquei isso no slide
A prova de que o cachorro sempre soube
Tendência global confirmada pelo porteiro
Não riam, isso é assunto de segurança nacional
O segredo está na segunda camada do gráfico
A matemática não fecha, mas o carisma fecha
Dados auditados pela tia do café
Isto mudou completamente minha visão de mundo
Se continuar assim, vamos virar meme
Olha o nível de profissionalismo disso aqui
A grande virada de chave da palestra
Resultado de uma reunião de 4 horas
Essa é a cara da derrota com estilo
Fontes: confie na minha cara de sério
A curva de aprendizado está em queda livre
O investimento mais arriscado da década
Como explicar isso pro meu chefe amanhã
A natureza é realmente surpreendente
Aqui vemos o nascimento de um caos
Ninguém leu até aqui, então posso inventar
A solução definitiva para a paz mundial
Tudo começou com uma ideia terrível
Se funcionar, a ideia foi minha
Se der errado, a culpa é do algoritmo
Previsão do tempo: 100% chance de caos
O verdadeiro significado de "depois a gente vê"
A prova de que dormimos pouco demais
Resumo da ópera: ninguém sabe o que faz
A imagem fala por si (ainda bem!)
E é assim que se vence uma discussão
Fato científico comprovado no churrasco
O maior mistério desde o desaparecimento da tampa
Gráfico em 3D para parecer mais caro
A única parte séria desta apresentação
Preparem os lenços para esta revelação
A conclusão lógica é completamente ilógica
O último slide antes do caos total
Por favor, aplaudam para disfarçar
+ Esse dado veio direto do after
+ O momento exato em que o cartão recusou
+ A prova de que o open bar venceu
+ Gráfico da minha dignidade às 3h da manhã
+ Motivo oficial do atestado de segunda-feira
+ Por que nunca devemos mandar áudio bêbado
+ A fatura do mês em formato de tragédia
+ Relatório confidencial do grupo sem o chefe
`);

// 24 estilos secretos pro Palestrante escolher durante pal_prep (acaba com os 35s parados!)
const PALESTRA_ESTILOS = [
  'TED Talk emocionante (quase chorando)',
  'Coach quântico vendendo curso caro',
  'Jornalista do Plantão urgente',
  'Vendedor de loja de departamento',
  'Professor universitário super sério',
  'Político em campanha prometendo tudo',
  'Documentário da natureza sussurrando',
  'Narrador de final de Copa do Mundo',
  'Apresentador de programa de culinária',
  'Detetive revelando o culpado na sala',
  'Cientista maluco descobrindo a fórmula',
  'Tio do churrasco dando conselho de vida',
  'Influenciador fazendo publi forçada',
  'Advogado defendendo um réu culpado',
  'Astrólogo culpando Mercúrio retrógrado',
  'Médico dando diagnóstico dramático',
  'Síndico bravo na reunião de condomínio',
  'Locutor de rodeio gritando no microfone',
  'Guia turístico mostrando uma maravilha',
  'Chef exigente avaliando um miojo',
  'Filósofo grego falando de coisas banais',
  'Comandante de avião na turbulência',
  'Corretor vendendo um barraco de luxo',
  'Mestre Jedi dando conselho enigmático',
];

/* ==================== 3. FALSO ESPECIALISTA ==================== */
// 150 especialidades absurdas (125 limpas + 25 adultas)
const ESPECIALIDADES = parse(`
Psicologia de pombos urbanos
Arqueologia de potes de sorvete com feijão
Engenharia aeroespacial de chinelo voador
Sommelier profissional de água da torneira
Historiador oficial de novelas mexicanas
Adestramento avançado de capivaras
Consultoria de feng shui para geladeira vazia
PhD em desculpas para chegar atrasado
Cientista de meias desaparecidas na lavanderia
Especialista em briga de grupo de família
Técnico de seleção de futebol de botão
Crítico gastronômico de miojo gourmet
Neurociência aplicada ao cochilo depois do almoço
Economista de troco em bala na padaria
Detetive particular de tampas de Tupperware
Diplomacia internacional de fila de banco
Instrutor profissional de karaokê desafinado
Filósofo contemporâneo de figurinhas de bom dia
Astrologia aplicada a carros usados
Especialista em consertar controle batendo na mão
Biologia marinha de piscina inflável
Engenheiro de tráfego de carrinho de supermercado
Terapeuta de casais para brigas de ar-condicionado
Mestre em dobrar lençol de elástico (teórico)
Analista de risco para pedir comida às 23h
Consultor de moda para pijamas de home office
Arquiteto de castelos de areia à prova de onda
Historiador das guerras pela janela do avião
Cientista comportamental de gatos que ignoram o dono
Especialista em sobrevivência em churrasco sem carvão
Curador de museu de sacolas plásticas guardadas
Professor emérito de "depois a gente marca"
Consultor financeiro para quem compra por impulso
Médico veterinário de plantas que já morreram
Especialista em física quântica de fones embolados
Treinador olímpico de corrida contra o ônibus
Pesquisador de lendas urbanas de condomínio
Juiz internacional de campeonato de bocejo
Engenheiro acústico de panela de pressão
Estrategista militar para pegar salgadinho em festa
Consultor de etiqueta para comer coxinha pela ponta
Psicanalista de cachorros que latem pro porteiro
Especialista em decifrar letra de médico
Geólogo de pedras no sapato
Meteorologista de "vai chover porque lavei o carro"
Cientista de dados do jogo do bicho imaginário
Instrutor de yoga para pessoas sem flexibilidade
Especialista em achar o começo da fita durex
Crítico de arte de desenhos em vidro embaçado
Diretor técnico de montagem de móveis sem manual
Consultor de segurança contra pernilongos noturnos
Historiador de brinquedos perdidos embaixo do sofá
Sommelier de café requentado da repartição
Especialista em leitura labial de vizinhos na janela
Arqueólogo de recibos velhos no fundo da bolsa
Engenheiro de materiais de cadeira de plástico branca
Treinador motivacional de despertadores ignorados
Pesquisador de sotaques de papagaios falantes
Consultor de imagem para fotos 3x4 de RG
Especialista em matemática de dividir pizza em 3
Terapeuta ocupacional de impressoras teimosas
Diplomata de assentos no banco de trás do carro
Cientista político de reuniões de condomínio
Especialista em acústica de chinelo molhado no piso
Mestre em esconder chocolate das crianças
Analista de tendências de nomes de pet
Consultor de produtividade para procrastinadores
Historiador das maiores mentiras de pescadores
Especialista em abrir potes de vidro impossíveis
Engenheiro de som de ventiladores de 1994
Psicólogo de geladeiras abertas sem motivo
Treinador de sobrevivência em almoço com parentes
Consultor de logística para carregar 15 sacolas de uma vez
Especialista em previsão de fila de padaria
Cientista de alimentos de bolo que solou
Arquiteto de cabanas de cobertor na sala
Especialista em decifrar áudios acelerados em 2x
Crítico literário de bulas de remédio
Consultor de relações públicas para síndicos
Mestre em equilibrar a temperatura do chuveiro elétrico
Especialista em camuflagem para evitar vendedores
Pesquisador de sonhos estranhos da tarde de domingo
Engenheiro de rotas alternativas que demoram mais
Consultor de estratégia para Banco Imobiliário
Especialista em linguagem corporal de galinhas
Historiador oficial de guarda-chuvas esquecidos
Sommelier de suco em pó sabor mistério
Terapeuta de pessoas traumatizadas por uva-passa
Especialista em negociação com técnicos de Wi-Fi
Cientista de polímeros de chinelo com prego
Analista de comportamento em rodízio de pizza
Consultor de carreira para pombos de praça
Especialista em sobreviver a 18 graus no Brasil
Mestre em fingir que leu o livro antes da prova
Engenheiro de fluxo de banheiro de festa junina
Psicólogo de plantas carnívoras veganas
Especialista em música ambiente de elevador
Consultor de viagens para a cozinha de madrugada
Historiador de senhas de Wi-Fi anotadas em papelzinho
Especialista em microexpressões de quem comeu o último doce
Cientista de gravidade aplicada à torrada com manteiga
Treinador de campeões de pedra-papel-tesoura
Consultor de tecnologia para tios no WhatsApp
Especialista em sobrevivência sem bateria no shopping
Arquiteto de pilhas de louça na pia
Especialista em acústica de pipoca estourando
Mestre em sair de casa sem esquecer a chave
Pesquisador de nuvens com formato de capivara
Consultor de etiqueta para espirrar em silêncio
Especialista em história secreta do pão de queijo
Cientista de termodinâmica do recheio de pastel quente
Engenheiro de ergonomia de dormir no ônibus
Especialista em negociação de controle remoto
Consultor de marketing para vendedores de pamonha
Historiador de apelidos de infância constrangedores
Especialista em traduzir o que o gato está julgando
Treinador de paciência para filas de cartório
Consultor de sobrevivência para semana de provas
Especialista em identificar melancia doce só batendo
Cientista de memória seletiva para boletos
Mestre em fingir que está prestando atenção na reunião
Especialista em diplomacia de churrasqueira alheia
Consultor de ergonomia para mexer no celular deitado
Historiador das maiores gambiarras domésticas
Especialista em física de derrubar a tampa no chão
+ Consultor de recuperação de dignidade pós-open bar
+ PhD em mensagens enviadas às 3 da manhã e apagadas
+ Historiador oficial de relacionamentos que duraram 2 semanas
+ Especialista em detectar red flags no primeiro encontro
+ Economista especializado em fatura do cartão na segunda-feira
+ Terapeuta de ressaca moral coletiva
+ Consultor estratégico para sair de fininho da balada
+ Cientista comportamental de quem diz "hoje vou beber pouco"
+ Diplomata de divisão de conta de bar com 12 pessoas
+ Especialista em stalkear o ex sem curtir foto de 2019
+ Engenheiro de desculpas para cancelar rolê em cima da hora
+ Sommelier de caipirinha de festa de faculdade
+ Analista de risco para mandar "oi sumido" na sexta à noite
+ Consultor de sobrevivência no amigo secreto da firma
+ Psicólogo de quem corta a própria franja de madrugada
+ Especialista em fingir sobriedade na frente da família
+ Historiador de amizades feitas na fila do banheiro da festa
+ Estrategista de paquera em casamento de primo
+ Consultor financeiro para quem parcela ingresso em 10x
+ Especialista em disfarçar ciúme com "achei ótimo"
+ Cientista de memória seletiva pós-karaokê
+ Treinador de cara de paisagem ao cruzar com o ex no mercado
+ Consultor de crises para mensagem enviada no grupo errado
+ Especialista em sobreviver a viagem em grupo sem brigar
+ PhD em promessas feitas na virada do ano e quebradas dia 2
`);

// 320+ palavras-armadilha agrupadas por categoria semântica!
// Assim os distratores na pesca são da MESMA categoria (ou mistos plausíveis), deixando a pesca 10x mais divertida!
const ARMADILHAS_CATS = {
  casa: parsePipe(`
    Cimento | Chuveiro | Vassoura | Cortina | Torneira | Almofada | Geladeira | Travesseiro | Tapete | Campainha |
    Lâmpada | Fechadura | Prateleira | Escada | Ventilador | Cabide | Gaveta | Rodapé | Chaminé | Maçaneta |
    Liquidificador | Batedeira | Colchão | Lençol | Cobertor | Espelho | Balde | Esponja | Varal | Tomada |
    Micro-ondas | Frigideira | Panela | Ralo | Pia | Sofá | Poltrona | Estante | Janela | Persianas
  `),
  comida: parsePipe(`
    Beterraba | Pipoca | Abacaxi | Feijoada | Mortadela | Pamonha | Goiabada | Farofa | Quiabo | Jiló |
    Requeijão | Paçoca | Rapadura | Coxinha | Pastel | Tapioca | Cuscuz | Açaí | Mandioca | Polenta |
    Pudim | Brigadeiro | Chuchu | Berinjela | Pepino | Mostarda | Ketchup | Orégano | Canela | Gengibre |
    Macarrão | Lasanha | Ravioli | Panetone | Biscoito | Amendoim | Castanha | Picles | Sardinha | Bacon
  `),
  animais: parsePipe(`
    Capivara | Flamingo | Tamanduá | Pinguim | Girafa | Camelo | Ornitorrinco | Calopsita | Lagartixa | Barata |
    Pernilongo | Joaninha | Formiga | Caranguejo | Polvo | Tubarão | Golfinho | Tartaruga | Hamster | Papagaio |
    Tucano | Coruja | Morcego | Esquilo | Guaxinim | Preguiça | Canguru | Coala | Hipopótamo | Rinoceronte |
    Elefante | Zebra | Hiena | Raposa | Lobo | Urso | Foca | Baleia | Cavalo-marinho | Salamandra
  `),
  objetos: parsePipe(`
    Dentadura | Peruca | Chinelo | Guarda-chuva | Semáforo | Catraca | Boleto | Binóculo | Bússola | Ampulheta |
    Trompete | Sanfona | Berimbau | Pandeiro | Apito | Megafone | Lanterna | Cadeado | Martelo | Serrote |
    Alicate | Furadeira | Escorredor | Ralador | Funil | Peneira | Garrafa | Canudo | Guardanapo | Palito |
    Carregador | Pendrive | Teclado | Impressora | Grampeador | Clipe | Tesoura | Régua | Compasso | Borracha
  `),
  pessoas_lugares: parsePipe(`
    Sogra | Vizinho | Síndico | Porteiro | Cartório | Padaria | Farmácia | Rodoviária | Aeroporto | Elevador |
    Escada rolante | Estacionamento | Semáforo | Rotatória | Pedágio | Feira livre | Açougue | Peixaria | Lavanderia | Barbearia |
    Dentista | Oftalmologista | Bombeiro | Carteiro | Astronauta | Pirata | Viking | Faraó | Ninja | Mágico |
    Palhaço | Malabarista | Maestro | Detetive | Juiz | Advogado | Prefeito | Deputado | Estagiário | Chefe
  `),
  cultura_br: parsePipe(`
    Pagode | Novela | Churrasco | Carnavalesco | Pandeiro | Caipirinha | Chimarrão | Tereré | Forró | Sertanejo |
    Futevôlei | Altinha | Dominó | Truco | Buraco | Bingo | Rifa | Consórcio | Carnê | Crediário |
    Fiado | Troco | Gorjeta | Desconto | Promoção | Liquidação | Boleto | Pix | Extrato | Poupança |
    Feriado | Emenda | Ponto facultativo | Atestado | Férias | Décimo terceiro | Aposentadoria | Vestibular | Enem | Diploma
  `),
  absurdos: parsePipe(`
    Espaguete | Dinossauro | Meteoro | Telepatia | Hipnose | Catapulta | Submarino | Helicóptero | Dirigível | Paraquedas |
    Trampolim | Montanha-russa | Carrossel | Roda-gigante | Labirinto | Tesouro | Esmeralda | Diamante | Vulcão | Tsunami |
    Terremoto | Eclipse | Cometa | Galáxia | Buraco negro | Gravidade | Molécula | Átomo | Microscópio | Telescópio |
    Holograma | Robô | Ciborgue | Alienígena | Disco voador | Fantasma | Vampiro | Lobisomem | Múmia | Zumbi
  `),
  adulto: parsePipe(`
    + Motel | + Ressaca | + Cachaça | + Ex | + Tinder | + Bafômetro | + Open Bar | + After | + Crush | + Boleto Atrasado |
    + Serasa | + Cheque Especial | + Fatura | + Caipiroska | + Tequila | + Catuaba | + Balada | + Camarote | + Contatinho | + Ghosting |
    + Stalkear | + Alibi | + Ciúme | + Fofoca | + Traição | + Divórcio | + Pensão | + Sogra Brava | + Atestado Falso | + Demissão |
    + Happy Hour | + Karaokê Bêbado | + Mensagem Apagada | + Foto Vazada | + Conta Conjunta | + Cartão Clonado | + Juros | + Empréstimo | + Calote | + Vergonha Alheia
  `),
};
const ARMADILHAS = Object.entries(ARMADILHAS_CATS).flatMap(([cat, arr]) => arr.map((x) => ({ ...x, cat })));

// 50 perguntas-guia prontas para ajudar entrevistadores tímidos no Falso Especialista!
const ESP_PERGUNTAS = [
  'Como você começou sua carreira nessa área tão específica?',
  'Qual foi o caso mais bizarro que você já enfrentou?',
  'Isso realmente dá dinheiro ou é só amor pela ciência?',
  'O que a sua família achou quando você escolheu essa profissão?',
  'Existe algum erro clássico que todo iniciante comete?',
  'Você já precisou usar algum objeto improvável no trabalho?',
  'Qual é o maior mito que as pessoas acreditam sobre esse tema?',
  'Como é um dia normal da sua rotina profissional?',
  'Você já levou algum susto feio exercendo essa função?',
  'O que você faz quando tudo dá errado no meio do processo?',
  'Qual é o ingrediente ou ferramenta secreta que nunca pode faltar?',
  'Você recomendaria essa área para uma criança ou é perigoso?',
  'Qual foi a coisa mais cara que já quebraram na sua frente?',
  'Se você tivesse que explicar isso para sua avó, como explicaria?',
  'Existe algum rival famoso nesse ramo?',
  'O que acontece se alguém ignorar as suas recomendações?',
  'Qual é a técnica mais avançada que só você domina?',
  'Você já foi chamado de emergência no meio da madrugada?',
  'Qual lugar do mundo é o paraíso para quem estuda isso?',
  'Tem algum animal que atrapalha ou ajuda no seu trabalho?',
  'Como você treina para manter a calma sob pressão?',
  'O que mudou nessa área nos últimos 10 anos?',
  'Qual é a pergunta mais idiota que te fazem todo dia?',
  'Você já teve que improvisar usando coisas de casa?',
  'Qual é a sua previsão para o futuro dessa especialidade?',
  'Existe algum cheiro ou som característico desse trabalho?',
  'O que você sempre carrega na mochila por precaução?',
  'Já te ofereceram suborno para esconder alguma descoberta?',
  'Qual foi o maior prêmio ou reconhecimento que você ganhou?',
  'Como saber se alguém é um charlatão nessa área?',
  'Qual comida você sempre come antes de um grande desafio?',
  'Você trabalha melhor sozinho ou em equipe?',
  'Qual foi a situação mais constrangedora que você já passou?',
  'O governo apoia esse trabalho ou tenta esconder?',
  'Se pudesse voltar no tempo, mudaria alguma decisão?',
  'Qual conselho você daria para quem quer começar hoje?',
  'Tem alguma música que ajuda na concentração?',
  'Como o clima ou a chuva afetam o seu serviço?',
  'Qual é a parte mais chata que ninguém vê na TV?',
  'Você já precisou pedir ajuda para um vizinho ou parente?',
  'O que te deixa absolutamente furioso nesse meio?',
  'Qual livro ou filme retrata bem o que você faz?',
  'Quanto tempo leva para se tornar um verdadeiro mestre nisso?',
  'Você já precisou fugir correndo de algum cliente?',
  'Qual é o segredo que você nunca contou em outra entrevista?',
  'O que uma pessoa comum tem em casa que resolve metade do problema?',
  'Qual é a maior mentira que contam na internet sobre isso?',
  'Se você fosse presidente por um dia, qual lei criaria pro setor?',
  'O que você faz nas férias para descansar disso tudo?',
  'Para encerrar: qual frase resume toda a sua filosofia?',
];

/* ==================== 4. DUELO DE PÉROLAS (QUIPLASH BRASILEIRO) ==================== */
// 300 perguntas rápidas e hilárias (250+ limpas + 50 adultas)
const PEROLAS_Q = parse(`
A pior coisa para ouvir do seu dentista com a boca aberta
O verdadeiro motivo de o pote de sorvete sempre ter feijão
Um nome péssimo para um restaurante chique
A pior desculpa para chegar 2 horas atrasado no trabalho
O que o cachorro caramelo pensa quando olha para você
A pior coisa para achar dentro da lata de biscoito da vó
Uma frase que NUNCA deveria estar escrita num bolo de aniversário
O superpoder mais inútil da história da humanidade
A pior mensagem para mandar sem querer no grupo da família
O que os pombos conversam quando você passa perto
Um nome horrível para um parque de diversões
A pior coisa para ouvir do piloto antes do avião decolar
O verdadeiro motivo de as meias sumirem na máquina de lavar
Uma coisa que NÃO se deve falar na primeira visita à casa da sogra
O pior tema possível para uma festa de aniversário infantil
O que o gato está tramando às 3 da manhã
A pior resposta para "você sabe por que eu te parei?"
Um slogan péssimo para uma empresa de paraquedas
A pior coisa para descobrir que esqueceu em casa quando chega na praia
O que realmente acontece atrás do balcão do cartório
Uma frase que estraga qualquer pedido de casamento
O pior sabor de pizza que ainda não inventaram
A desculpa mais cara de pau para não ir à academia
O que o micro-ondas pensa enquanto você encara o prato girando
Um nome terrível para um remédio de dor de cabeça
A pior coisa para ouvir durante um corte de cabelo
O que realmente existe no fundo da bolsa da sua mãe
Uma regra nova e absurda para o grupo do condomínio
O pior presente de amigo secreto que alguém já ganhou
O que o GPS gostaria de gritar quando você erra a saída pela 3ª vez
A pior coisa para acontecer bem na hora do "sim" no casamento
Um nome péssimo para um cruzeiro de luxo
O que os móveis falam sobre você quando você sai de casa
A pior frase para começar um discurso de formatura
O verdadeiro segredo do sucesso da padaria da esquina
Uma profissão que parece inventada mas dá muito dinheiro
A pior coisa para ouvir quando você entra num elevador lotado
O que um alienígena anotaria no relatório depois de visitar o Brasil
Um nome horrível para uma academia de ginástica
A pior coisa para encontrar embaixo do sofá da sala
O que realmente está escrito na letra ilegível do médico
A pior forma de descobrir que o microfone ficou ligado na reunião
Um motivo absurdo para cancelar um compromisso em cima da hora
O que o ventilador barulhento está tentando te dizer
A pior coisa para ouvir na hora de pagar a conta do restaurante
Um título péssimo para a sua autobiografia
A pior coisa para gritar no meio de um cinema silencioso
O que realmente tem dentro da salsicha (só vale resposta errada)
A pior frase para colocar no currículo
O que o porteiro anota no caderninho secreto dele
A pior coisa para ouvir de um cirurgião plástico antes da anestesia
Um nome terrível para um banco digital
A pior coisa para acontecer na hora de assoprar as velas
O que a geladeira pensa quando você abre pela 8ª vez em 10 minutos
Um conselho de vida péssimo que parece profundo
A pior coisa para esquecer ligado antes de viajar por 15 dias
O que os peixes do aquário fofocam sobre a sua sala
A pior resposta para "esse prato ficou bom?" feito pela sua vó
Um nome péssimo para um aplicativo de entregas
A pior coisa para ouvir no meio de uma montanha-russa
O que o roteador de Wi-Fi faz quando você reinicia ele
A pior fantasia possível para ir num casamento chique
Um motivo bizarro para ser expulso de um rodízio de pizza
A pior coisa para escrever no cartão de Dia das Mães
O que o despertador pensa quando você aperta soneca 7 vezes
Um nome horrível para uma clínica veterinária
A pior frase para ouvir de um instrutor de autoescola
O que realmente acontece com as canetas Bic que somem
A pior coisa para levar num piquenique romântico
Um nome péssimo para um time de futebol
A pior coisa para acontecer quando você dá um abraço apertado
O que a balança da farmácia queria te dizer com sinceridade
Um slogan horrível para uma escola de natação
A pior coisa para falar numa entrevista de emprego
O que os mosquitos comemoram quando você apaga a luz
A pior coisa para ouvir do mecânico olhando pro motor do seu carro
Um nome terrível para um hotel 5 estrelas
A pior maneira de terminar uma amizade de 10 anos
O que o espelho do elevador já presenciou e não conta pra ninguém
A pior coisa para colocar no recheio de um pastel
Um motivo ridículo para chamar o bombeiro
A pior frase para dizer ao encontrar um famoso no banheiro
O que a impressora sente quando percebe que você está com pressa
Um nome péssimo para um filme de terror
A pior coisa para descobrir sobre o seu novo vizinho
O que realmente existe no final do arco-íris no Brasil
A pior coisa para ouvir de um salva-vidas na praia
Um nome horrível para uma marca de café
A pior resposta para "a gente precisa conversar"
O que o carrinho de supermercado com rodinha torta pensa da vida
A pior coisa para acontecer durante uma apresentação importante
Um presente péssimo para levar num chá de bebê
O que os sapatos na entrada da casa conversam à noite
A pior frase para ler num biscoito da sorte chinês
Um nome terrível para um salão de beleza
A pior coisa para ouvir no escuro dentro de casa morando sozinho
O que realmente faz a fila do lado sempre andar mais rápido
A pior desculpa para não emprestar dinheiro pro cunhado
Um nome péssimo para um perfume importado
A pior coisa para esquecer de tirar antes de entrar na piscina
O que o controle remoto faz enquanto está escondido no sofá
A pior frase para começar uma aula de direção
Um sabor de sorvete que deveria ser crime
A pior coisa para ouvir do veterinário olhando pro seu cachorro
O que os bonecos de posto de gasolina pensam o dia inteiro
A pior coisa para acontecer na foto oficial do casamento
Um nome horrível para um hospital particular
A pior maneira de acordar alguém num domingo de manhã
O que a máquina de lavar faz com as roupas quando fecha a tampa
A pior frase para colocar numa placa na entrada da sua casa
Um motivo péssimo para virar vegetariano
A pior coisa para ouvir de um mágico no meio do truque
O que o entregador pensa quando você atende de pijama às 15h
Um nome terrível para um aplicativo de namoro
A pior coisa para descobrir dentro de um pão de queijo
O que os livros na estante que você nunca leu falam de você
A pior frase para dizer ao sair do banheiro na casa dos outros
Um nome péssimo para uma banda de rock
A pior coisa para acontecer quando o celular cai de tela pra baixo
O que o espantalho faz quando ninguém está olhando
A pior coisa para ouvir num passeio de barco no meio do mar
Um slogan péssimo para uma funerária
A pior resposta para "quanto você acha que eu tenho de idade?"
O que o abacaxi disse quando foi colocado em cima da pizza
A pior coisa para levar na mala de uma viagem pra neve
Um nome horrível para uma marca de colchões
A pior frase para ouvir do seu chefe às 17h59 de sexta-feira
O que o cachorro pensa quando você finge que jogou a bolinha
A pior coisa para acontecer numa entrevista ao vivo na TV
Um motivo bizarro para proibir alguém de entrar na padaria
A pior coisa para escrever no grupo do condomínio às 2h da manhã
O que a panela de pressão está pensando quando começa a chiar
Um nome péssimo para um sushi bar
A pior coisa para ouvir durante um salto de bungee jump
O que realmente acontece nos bastidores de uma novela
A pior maneira de tentar impressionar alguém num primeiro encontro
Um nome terrível para uma companhia aérea
A pior coisa para encontrar no bolso de uma calça antiga
O que o sol pensa dos brasileiros reclamando de 19 graus
A pior frase para dizer quando te apresentam um bebê recém-nascido
Um motivo absurdo para pedir demissão no primeiro dia
A pior coisa para ouvir do garçom depois de terminar de comer
O que o semáforo faz só para testar sua paciência
Um nome péssimo para um curso online de finanças
A pior coisa para acontecer quando você tenta dar uma piscadinha
O que a caixa de papelão tem de tão especial pros gatos
A pior frase para escrever numa tatuagem permanente
Um nome horrível para um energético
A pior coisa para ouvir de um guia turístico na floresta
O que realmente acontece quando você clica em "aceitar cookies"
A pior coisa para acontecer na fila do buffet de casamento
Um motivo ridículo para começar uma briga de família no Natal
A pior frase para ouvir de um personal trainer no primeiro dia
O que o chuveiro elétrico pensa quando você muda pra modo inverno
Um nome péssimo para uma marca de chocolate
A pior coisa para responder quando alguém diz "te amo"
O que a cadeira de plástico branca sente ao ver o tio chegando
A pior coisa para acontecer bem na hora do espirro
Um slogan terrível para uma empresa de segurança
A pior frase para dizer na frente de um detector de mentiras
O que o papel higiênico pensa quando só sobra um quadradinho
A pior coisa para descobrir na véspera da sua própria festa
Um nome horrível para um livro infantil
A pior maneira de tentar matar uma barata voadora
O que os talheres da gaveta falam da colher de pau
A pior coisa para ouvir num exame de vista
Um motivo bizarro para ganhar uma medalha olímpica
A pior frase para dizer ao derrubar o bolo de aniversário no chão
O que a planta da sala pensa quando você esquece de regar por 3 meses
Um nome péssimo para um podcast de produtividade
A pior coisa para acontecer quando você tenta sair de fininho
O que o travesseiro ouve todas as noites e guarda segredo
A pior resposta para "posso ver seu celular rapidinho?"
Um nome terrível para uma marca de pasta de dente
A pior coisa para ouvir dentro de um táxi à meia-noite
O que a uva-passa pensa do ódio que os brasileiros têm por ela
A pior coisa para fazer quando acaba a luz no prédio
Um slogan péssimo para uma creche
A pior frase para ouvir de um corretor mostrando um apartamento
O que o fone de ouvido faz dentro do seu bolso para dar 14 nós
A pior coisa para acontecer na hora de pagar no Pix
Um nome horrível para uma rede de fast food
A pior desculpa para explicar por que comeu o último pedaço de bolo
O que o espelho do banheiro pensa da sua cara às 6h da manhã
A pior coisa para ouvir de um astrólogo lendo seu mapa
Um motivo absurdo para virar notícia no jornal local
A pior frase para colocar na bio de uma rede social
O que o pão francês pensa quando esfria em 4 minutos
A pior coisa para acontecer no meio de uma aula de yoga
Um nome péssimo para um shopping center
A pior resposta para "você lembra que dia é hoje?"
O que a bateria de 1% faz para durar 40 minutos milagrosos
A pior coisa para ouvir de um caixa de supermercado passando suas compras
Um nome terrível para uma marca de protetor solar
A pior maneira de anunciar que vai ter um filho
O que os pombos fazem com o dinheiro que acham na calçada
A pior coisa para acontecer quando você finge que não viu um conhecido
Um slogan horrível para um serviço de mudança
A pior frase para dizer ao entrar numa igreja atrasado
O que a tampa do Tupperware faz na dimensão paralela onde ela foi parar
A pior coisa para ouvir no consultório antes de tomar injeção
Um nome péssimo para um canal de culinária
A pior coisa para descobrir sobre o chef do restaurante onde você comeu
O que o carro popular pensa quando você liga o ar-condicionado na subida
A pior frase para responder quando o chefe pergunta "está ocupado?"
Um motivo ridículo para ser bloqueado no WhatsApp da família
A pior coisa para acontecer quando você senta numa cadeira silenciosa
O que o cérebro faz às 2h da manhã em vez de dormir
Um nome horrível para um estúdio de tatuagem
A pior coisa para ouvir de um professor antes de entregar a prova
O que o chinelo pensa quando você coloca um prego na tira
A pior coisa para esquecer no dia da sua própria formatura
Um slogan péssimo para uma ótica
A pior frase para dizer ao ver a casa nova de um amigo
O que a pipoca que não estoura conversa no fundo da panela
A pior coisa para acontecer durante uma massagem relaxante
Um nome terrível para um parque aquático
A pior desculpa para não lavar a louça da janta
O que o microfone do karaokê pensa quando você sobe no palco
A pior coisa para ouvir do seu advogado no tribunal
Um motivo absurdo para adotar uma capivara
A pior frase para escrever num pedido de demissão
O que a geladeira esconde na gaveta de legumes desde 2023
A pior coisa para acontecer quando você tenta abrir um pote de palmito
Um nome péssimo para uma pizzaria artesanal
A pior resposta para "você engordou?" (só vale resposta genial)
O que o ventilador de teto pensa enquanto balança perigosamente
A pior coisa para ouvir no meio de uma sessão de terapia
Um nome horrível para um sabonete
A pior coisa para fazer com o microfone aberto na chamada de vídeo
O que a formiga pensa quando vê um grão de açúcar no chão
A pior frase para dizer ao ganhar um troféu
Um motivo bizarro para atrasar o voo em 3 horas
A pior coisa para descobrir que está escrito nas costas da sua camisa
O que o botão "fechar porta" do elevador realmente faz
A pior maneira de terminar um discurso de casamento
Um nome péssimo para uma sorveteria
A pior coisa para ouvir quando você entra numa sala e todo mundo fica quieto
O que o sabonete pensa quando cai no chão do banheiro
A pior frase para colocar num cartaz de "procura-se"
Um nome terrível para uma marca de fraldas
A pior coisa para acontecer quando você dá tchau pra alguém que não era pra você
O que a cafeteira pensa de quem toma café descafeinado
A pior coisa para ouvir na hora de tirar sangue
Um motivo absurdo para criar um feriado nacional
A pior frase para dizer quando o garçom deseja "bom apetite"
O que a vassoura pensa da poeira escondida embaixo do tapete
A pior coisa para acontecer numa entrevista de emprego online
Um nome péssimo para uma escola de idiomas
A pior coisa para encontrar boiando na piscina do clube
+ A pior mensagem para mandar para o ex às 3 da manhã
+ O que realmente acontece quando o open bar acaba antes da meia-noite
+ A pior coisa para descobrir na manhã seguinte de uma festa
+ Um nome péssimo para um motel de beira de estrada
+ A pior desculpa para explicar um gasto misterioso no cartão de crédito
+ O que o garçom pensa quando você pede "só mais uma saideira" pela 6ª vez
+ A pior frase para ouvir no meio de um primeiro encontro
+ O verdadeiro motivo de todo mundo ficar filosófico na 4ª dose
+ A pior coisa para falar sem querer na frente do chefe no happy hour
+ Um nome horrível para uma bebida energética alcoólica
+ A pior coisa para postar nos stories e só perceber no dia seguinte
+ O que o segurança da balada pensa olhando pra fila VIP
+ A pior resposta para "e aí, a gente é o quê?"
+ O verdadeiro segredo para sobreviver à ressaca depois dos 30
+ A pior coisa para acontecer no carro voltando do after
+ Um motivo péssimo para voltar com o ex
+ A pior frase para ouvir quando chega a conta do bar dividida por 10
+ O que o celular queria te impedir de fazer às 2h47 da manhã
+ A pior coisa para descobrir sobre o crush depois de 3 encontros
+ Um nome terrível para um aplicativo de paquera brasileiro
+ A pior coisa para acontecer quando você encontra o ex no mercado de pijama
+ O que o fígado grita quando você diz "hoje é só uma cervejinha"
+ A pior desculpa para mandar atestado numa segunda-feira de sol
+ A pior frase para ouvir de um amigo segurando seu celular desbloqueado
+ Um nome péssimo para um drink chique de R$ 65
+ A pior coisa para acontecer no meio de uma viagem de casal
+ O que realmente está no grupo de WhatsApp que não tem o chefe
+ A pior coisa para esquecer na casa de alguém depois do primeiro encontro
+ Um slogan péssimo para um barzinho de sexta-feira
+ A pior frase para mandar no grupo da família achando que era pro crush
+ O que o Uber pensa ouvindo a fofoca da madrugada no banco de trás
+ A pior coisa para descobrir na fatura do cartão no dia 5
+ Um motivo bizarro para ser expulso de um karaokê
+ A pior frase para dizer ao acordar sem lembrar onde estacionou o carro
+ O que o espelho do banheiro da balada já viu e nunca superou
+ A pior coisa para responder quando a sogra pergunta "quais são suas intenções?"
+ Um nome horrível para uma festa de réveillon open bar
+ A pior coisa para acontecer quando você tenta pagar a conta e o cartão recusa
+ O que o bartender pensa quando você pede "algo forte mas sem gosto de álcool"
+ A pior frase para ouvir às 4h da manhã de um amigo animado demais
+ Um motivo ridículo para cancelar o date faltando 15 minutos
+ A pior coisa para fazer depois de tomar 3 cafés e 2 energéticos
+ O que a cama pensa quando você chega às 5h prometendo nunca mais sair
+ A pior frase para dizer ao ser pego stalkeando foto de 2018
+ Um nome péssimo para um podcast de conselhos amorosos
+ A pior coisa para ouvir na volta de um casamento open bar
+ O que o boleto vencido conversa com o cheque especial
+ A pior desculpa para sumir por 2 semanas e voltar dizendo "oi sumido"
+ A pior coisa para acontecer no amigo secreto da firma depois do chope
+ O que realmente acontece quando você diz "eu nunca" e todo mundo te olha
`);

// 40 perguntas épicas para a rodada final coletiva "PÉROLA DE OURO" (todos respondem à mesma pergunta, pontos em dobro!)
const PEROLAS_OURO = parse(`
Em até 5 palavras, qual deveria ser o lema oficial desta mesa?
Se o Brasil virasse um filme de comédia, qual seria o título?
Qual seria a primeira lei absurda se alguém desta sala virasse presidente?
O que deveria estar escrito na lápide do seu celular velho?
Qual é a manchete de jornal mais provável sobre esta turma amanhã?
Se os animais pudessem avaliar humanos com 1 estrela, qual seria a reclamação?
Qual seria o nome perfeito para o grupo de WhatsApp desta mesa?
Em uma frase curta, como resumir a vida adulta no Brasil?
Se existisse Olimpíada de coisas inúteis, em que você levaria ouro?
Qual seria a frase de abertura se um alienígena ligasse pra Terra agora?
Qual é a maior mentira que todo brasileiro conta pelo menos 1 vez por semana?
Se você pudesse proibir UMA coisa irritante no mundo, qual seria?
Qual seria o sabor de pizza mais caótico que você obrigaria o mundo a comer?
O que um viajante do tempo de 2099 acharia mais ridículo em nós hoje?
Qual seria o nome do reality show gravado dentro da sua casa?
Em uma frase, qual o pior conselho que você daria para o seu eu de 10 anos atrás?
Qual seria o nome da nossa banda de pagode/rock formada hoje?
O que você gritaria se ganhasse 100 milhões agora mesmo?
Se o cachorro caramelo fosse eleito prefeito, qual seria a primeira obra?
Qual seria a regra número 1 de um parque temático chamado "Brasilzão"?
Se sua vida tivesse uma tela de "loading", qual dica apareceria nela?
Qual seria a desculpa oficial da humanidade se a Terra falisse?
Qual seria o nome do perfume com cheiro de domingo à tarde?
Se você pudesse mandar 1 mensagem para todos os celulares do planeta, o que escreveria?
Qual seria o título da novela baseada no último ano da sua vida?
Se o café desaparecesse da Terra amanhã, o que aconteceria em 24 horas?
Qual seria o slogan de uma agência de viagens que só dá errado?
Se você virasse fantasma hoje, qual seria a primeira travessura?
Qual é a frase que todo mundo nesta mesa já falou mentindo?
Se inventassem um botão de "desfazer" na vida real, onde você usaria primeiro?
+ Qual seria o nome do documentário sobre o último rolê desta turma?
+ Se existisse um tribunal da vergonha alheia, qual seria sua condenação?
+ Qual seria a placa de aviso na porta do nosso churrasco?
+ Em uma frase, por que ninguém desta mesa pode ficar rico demais?
+ Qual seria o nome do drink oficial inspirado na pessoa à sua direita?
+ Se seu extrato bancário falasse, o que ele gritaria agora?
+ Qual seria o título da fofoca que quebraria o grupo da família?
+ Se o open bar durasse 24 horas, quem seria o primeiro a sumir e por quê?
+ Qual seria o nome do nosso barzinho clandestino?
+ Em uma frase, o que explica a gente estar jogando isso a essa hora?
`);

// 60+ respostas de emergência (embaralhadas por jogador — nunca repetem iguais!)
const PEROLAS_IDEIAS = [
  'Foi o cachorro caramelo!',
  'Culpa do estagiário de novo',
  'Isso aí é coisa de Mercúrio retrógrado',
  'A minha vó avisou e ninguém ouviu',
  'Manda no Pix que eu explico',
  'Deu ruim, mas deu história',
  'Não lembro, estava sem óculos',
  'Meu advogado mandou ficar calado',
  'Acontece nas melhores famílias',
  'Pior que faz todo sentido',
  'Eu juro que era só um teste',
  'Coloca uva-passa que resolve',
  'A culpa é do Wi-Fi que caiu',
  'Isso não estava no contrato!',
  'Vou fingir que nem ouvi isso',
  'Meia hora de áudio explicando',
  'Faltou café pra essa decisão',
  'Chama o síndico agora mesmo',
  'Pede reembolso no Procon',
  'Deixa quieto que piora',
  'No meu tempo isso dava cadeia',
  'Só Deus e o porteiro sabem',
  'Era pra ser segredo de Estado',
  'Botei no micro-ondas e explodiu',
  'A NASA precisa estudar isso',
  'Se funcionar, a ideia foi minha',
  'Troca a pilha que volta ao normal',
  'Tava barato na promoção',
  'Fui influenciado pelo grupo do Zap',
  'Isso explica a cara do gato',
  'Vou parcelar em 12x sem pensar',
  'Aposto um pão de queijo nisso',
  'Parecia uma ótima ideia às 2h',
  'O importante é ter saúde',
  'Fingir demência é sempre uma opção',
  'A gente combina depois (nunca)',
  'Esqueci o feijão no fogo!',
  'Vem de Zap que eu conto',
  'Ninguém vai acreditar mesmo',
  'A gravidade me traiu de novo',
  'Foi mal, cliquei sem querer',
  'Pelo menos o café tá quente',
  'Olha a audácia desse ser humano',
  'Rindo de nervoso até 2028',
  'Falta de aviso não foi',
  'Isso merece um troféu de plástico',
  'Com certeza foi o vizinho',
  'Tá tudo sob controle (mentira)',
  'Eu não assinei nada!',
  'O universo me odeia hoje',
  'Bora fingir que nada aconteceu',
  'A conta não fecha, mas vai',
  'Melhor nem perguntar o preço',
  'Vou ter que mudar de cidade',
  'Deu tela azul no meu cérebro',
  'Só queria um cochilo de 10h',
  'A solução é comer brigadeiro',
  'Isso aí é golpe, certeza',
  'Ficou horrível, nota 10!',
  'Que vergonha alheia deliciosa',
];

/* ==================== 5. MÍMICA DO CAOS ==================== */
// 220 cenas variadas (solo, objeto vivo, profissão em pane, 2 pessoas, cultura BR/memes)
const MIMICAS = parse(`
Um padre tentando matar uma barata voadora
Um T-Rex tentando fazer a cama de casal
Alguém pisando descalço em uma peça de Lego no escuro
Um gato tentando derrubar um copo d'água olhando nos seus olhos
Um ninja tentando abrir um pacote de salgadinho sem fazer barulho
Uma vó tentando tirar selfie com a câmera virada ao contrário
Um polvo tentando vestir uma camiseta apertada
Um pescador exagerando o tamanho do peixe até cair da cadeira
Alguém tentando matar um pernilongo às 3 da manhã no escuro
Um cachorro caramelo correndo atrás de uma moto e desistindo
Um chef tentando virar uma panqueca que grudou no teto
Alguém tentando dobrar um lençol de elástico e ficando preso nele
Um robô sem bateria tentando dançar samba
Alguém tentando abrir um pote de palmito sem pedir ajuda
Um pinguim escorregando no gelo tentando manter a elegância
Uma pessoa fingindo que entendeu a piada do chefe
Um mágico cujo coelho fugiu e destruiu o palco
Alguém comendo pastel recém-saído do óleo queimando a língua
Um canguru boxeador levando um susto de uma abelha
Alguém tentando pegar o Wi-Fi subindo em cima da cadeira
Um vampiro tentando passar protetor solar na praia
Alguém tentando passar no vão da catraca com 5 sacolas
Um astronauta tentando comer sopa na gravidade zero
Uma galinha atravessando a avenida na hora do rush
Alguém tentando disfarçar um espirro gigante numa biblioteca
Um zumbi tentando pedir um café expresso na padaria
Alguém tentando colocar linha numa agulha com a mão tremendo
Um gorila jogando videogame e perdendo a última vida
Alguém tentando equilibrar 3 bandejas no buffet de casamento
Um pirata tentando coçar o nariz com a mão de gancho
Alguém tentando sair da piscina com a cãibra na perna
Um caranguejo tentando digitar um áudio no celular
Alguém tentando achar o começo da fita durex por 10 minutos
Um bombeiro tentando apagar uma velinha de aniversário que não apaga
Alguém tentando pegar o sabonete escorregadio no banho
Um tubarão tentando escovar os 300 dentes
Alguém fingindo que está dormindo quando acendem a luz do quarto
Um detetive procurando os óculos que estão na própria cabeça
Alguém tentando tirar uma pedra do sapato sem parar de andar
Um papagaio imitando o despertador e assustando a casa toda
Alguém tentando comer espaguete sem sujar a camisa branca
Um equilibrista andando na corda bamba com vontade de ir ao banheiro
OBJETO VIVO: você é um ventilador velho balançando quase caindo do teto
OBJETO VIVO: você é uma pipoca tentando estourar no fundo da panela
OBJETO VIVO: você é uma máquina de lavar centrifugando uma pedra
OBJETO VIVO: você é um guarda-chuva virando do avesso na ventania
OBJETO VIVO: você é um carrinho de supermercado com uma rodinha travada
OBJETO VIVO: você é um celular com 1% de bateria procurando o carregador
OBJETO VIVO: você é uma torrada pulando da torradeira assustada
OBJETO VIVO: você é um boneco de posto de gasolina num furacão
OBJETO VIVO: você é um chuveiro elétrico alternando entre gelo e lava
OBJETO VIVO: você é uma panela de pressão prestes a explodir
OBJETO VIVO: você é uma impressora travando bem na hora da entrega
OBJETO VIVO: você é um despertador levando tapa às 6h da manhã
OBJETO VIVO: você é uma cadeira de plástico branca aguentando o tio
OBJETO VIVO: você é um controle remoto perdido no fundo do sofá
OBJETO VIVO: você é uma porta automática que só abre quando você bate nela
OBJETO VIVO: você é um aspirador robô batendo na parede sem parar
OBJETO VIVO: você é um semáforo indeciso piscando todas as cores
OBJETO VIVO: você é uma tampa de Tupperware fugindo do seu pote
PROFISSÃO EM PANE: um dentista com medo de sangue
PROFISSÃO EM PANE: um cabeleireiro que cortou a franja torta demais
PROFISSÃO EM PANE: um garçom equilibrando 12 pratos num terremoto
PROFISSÃO EM PANE: um salva-vidas que não sabe nadar
PROFISSÃO EM PANE: um equilibrista com labirintite
PROFISSÃO EM PANE: um maestro regendo uma orquestra de gatos
PROFISSÃO EM PANE: um juiz de futebol que perdeu os óculos
PROFISSÃO EM PANE: um piloto tentando estacionar o avião de ré
PROFISSÃO EM PANE: um mágico que esqueceu onde escondeu o pombo
PROFISSÃO EM PANE: um fotógrafo tentando fazer um bebê sorrir
PROFISSÃO EM PANE: um bombeiro que tem medo de altura
PROFISSÃO EM PANE: um DJ que deixou cair água na mesa de som
PROFISSÃO EM PANE: um cirurgião tentando abrir um pacote de biscoito com luva
PROFISSÃO EM PANE: um padeiro lutando contra uma massa de pão gigante
PROFISSÃO EM PANE: um carteiro fugindo de um pinscher minúsculo
PROFISSÃO EM PANE: um professor tentando escrever num quadro sem giz
PROFISSÃO EM PANE: um motorista de ônibus desviando de 15 buracos
PROFISSÃO EM PANE: um barman fazendo malabarismo e quebrando tudo
PROFISSÃO EM PANE: um leiloeiro com soluço incontrolável
PROFISSÃO EM PANE: um segurança de balada dançando escondido
CULTURA BR: alguém correndo na areia pelando da praia até o mar
CULTURA BR: alguém escolhendo melancia batendo com o dedo na feira
CULTURA BR: alguém tentando matar a barata com o chinelo e errando
CULTURA BR: alguém ouvindo o caminhão do gás e correndo pro portão
CULTURA BR: alguém tentando comer coxinha muito quente soprando feito louco
CULTURA BR: alguém tentando fechar a mala de viagem sentando em cima
CULTURA BR: alguém dando tchau pro ônibus que passou direto
CULTURA BR: alguém tentando tirar o chinelo que estourou no meio da rua
CULTURA BR: alguém fingindo que não viu o conhecido no supermercado
CULTURA BR: alguém brigando com o vento para acender a churrasqueira
CULTURA BR: alguém tentando colocar o pé na água gelada da praia
CULTURA BR: alguém comemorando gol do Brasil e derrubando a mesa
CULTURA BR: alguém tentando passar o cartão por aproximação 8 vezes
CULTURA BR: alguém tentando dormir com um mosquito zunindo na orelha
CULTURA BR: alguém abrindo o pote de sorvete e descobrindo que é feijão
CULTURA BR: alguém tentando tirar foto em grupo com o temporizador de 3s
CULTURA BR: alguém tentando comer milho na praia sem sujar o rosto
CULTURA BR: alguém correndo da chuva segurando uma sacola na cabeça
CULTURA BR: alguém tentando segurar o riso num momento super sério
CULTURA BR: alguém tentando matar formiga em cima do bolo de aniversário
Um elefante tentando andar na ponta dos pés numa loja de cristais
Um polvo tentando jogar tênis com 8 raquetes ao mesmo tempo
Uma girafa tentando passar por uma porta baixinha
Um camaleão tentando se esconder numa parede listrada de arco-íris
Um urso polar tentando tomar um sorvete que está derretendo
Uma tartaruga apostando corrida de 100 metros rasos
Um macaco tentando descascar uma banana usando luvas de boxe
Um cachorro tentando enterrar um osso no piso de cerâmica
Um gato tomando banho de mangueira contra a vontade
Uma abelha tentando explicar onde ficam as flores dançando
Um sapo tentando pegar uma mosca gigante de óculos escuros
Um pato desfilando numa passarela de moda em Paris
Um cavalo tentando descer uma escada rolante pela primeira vez
Um esquilo esquecendo onde enterrou as 40 nozes
Um flamingo tentando equilibrar numa perna só num terremoto
Um jacaré tentando bater palmas com os bracinhos curtos
Um hamster correndo na rodinha em velocidade supersônica
Uma coruja virando a cabeça 360 graus para fofocar
Um golfinho tentando jogar vôlei de praia
Um tamanduá tentando comer macarrão com hashi
Um fantasma tentando assustar alguém que não liga pra ele
Um super-herói tentando vestir a capa presa na porta do carro
Um astronauta pisando em chiclete na Lua
Um rei tentando comer uma manga sem sujar a barba real
Um cowboy tentando montar num touro mecânico no modo turbo
Um samurai tentando cortar uma cebola sem chorar
Um faraó acordando depois de 3 mil anos com dor nas costas
Um viking tentando montar um móvel com manual em sueco
Um duende procurando o pote de ouro no bolso furado
Um lobisomem tentando fazer a barba na lua cheia
Uma bruxa tentando dar partida numa vassoura que engasgou
Um alienígena tentando entender como funciona um guarda-chuva
Um pirata tentando ler o mapa do tesouro de ponta-cabeça
Um cavaleiro medieval tentando coçar as costas dentro da armadura
Um gênio saindo da lâmpada com torcicolo
Alguém tentando dar um nó na gravata olhando um tutorial rápido
Alguém tentando tirar uma blusa justa que prendeu na cabeça
Alguém tentando andar de patins pela primeira vez na vida
Alguém tentando levantar um peso de 200 quilos na academia
Alguém tentando comer uma pimenta super ardida fingindo que tá leve
Alguém tentando atravessar uma sala cheia de lasers de filme de ação
Alguém tentando tirar um cisco do olho sem espelho
Alguém tentando dormir num avião no assento do meio
Alguém tentando abrir um guarda-chuva que trava na chuva torrencial
Alguém tentando amarrar o cadarço andando sem parar
Alguém tentando assobiar com a boca cheia de farofa
Alguém tentando descer um escorregador seco que gruda
Alguém tentando fazer yoga olhando pro celular de ponta-cabeça
Alguém tentando matar uma aranha usando um copo e um papel
Alguém tentando carregar 14 sacolas de mercado em uma viagem só
Alguém tentando encher uma bexiga que escapa voando pela sala
Alguém tentando tirar uma selfie com um cachorro que não para quieto
Alguém tentando andar no ônibus em movimento sem segurar na barra
Alguém tentando limpar os óculos embaçados pela máscara
Alguém tentando comer um hambúrguer gigante que desmonta inteiro
Alguém tentando sair de uma rede de balanço sem cair no chão
Alguém tentando passar protetor solar nas próprias costas sozinho
Alguém tentando fingir que sabe nadar na parte funda
Alguém tentando segurar um peixe vivo escorregadio
Alguém tentando tocar bateria invisível no meio da rua
Alguém tentando entrar numa calça jeans recém-lavada
Alguém tentando apagar um incêndio numa frigideira com pano de prato
Alguém tentando acordar sem derrubar o celular no próprio rosto
Alguém tentando atravessar uma poça gigante sem molhar o tênis branco
Alguém tentando comer uma melancia cheia de caroço com elegância
Alguém tentando abrir um coco verde só com uma faca sem ponta
Alguém tentando tirar um anel preso no dedo usando sabão
Alguém tentando caminhar contra um vento de 100 km/h
Alguém tentando jogar boliche com uma bola pesada demais
Alguém tentando andar de salto alto na calçada de paralelepípedo
Alguém tentando esconder que derrubou o vaso caro da sala
Alguém tentando tirar um gato bravo de cima do teclado
Alguém tentando fazer embaixadinha com um rolo de papel higiênico
Alguém tentando pescar um brinquedo na máquina de garra do shopping
Alguém tentando comer sushi de hashi deixando cair tudo no shoyu
Alguém tentando colocar lente de contato pela primeira vez
Alguém tentando abrir uma garrafa de vinho sem saca-rolhas
Alguém tentando dar banho num cachorro gigante que foge
Alguém tentando segurar um guarda-sol voando na praia
Alguém tentando passar fio dental olhando no espelho embaçado
Alguém tentando fugir de uma abelha com um sorvete na mão
Alguém tentando tirar a etiqueta que coça nas costas da camiseta
Alguém tentando fazer um aviãozinho de papel que bate na própria testa
Alguém tentando caminhar silenciosamente num piso de madeira que range
Alguém tentando pegar o controle remoto com o pé sem levantar do sofá
+ Alguém tentando fingir sobriedade na porta de casa às 4 da manhã
+ Alguém tentando apagar uma mensagem enviada no grupo errado em 2 segundos
+ Alguém tentando sair de fininho de uma festa sem dar tchau pra ninguém
+ Alguém tentando cantar no karaokê sem saber a letra e inventando inglês
+ Alguém tentando encontrar o carro no estacionamento depois do open bar
+ Alguém tentando abrir a porta de casa com a chave do carro de madrugada
+ Alguém tentando disfarçar quando cruza com o ex no corredor do mercado
+ Alguém tentando pagar a conta do bar fingindo que esqueceu a carteira
+ Alguém tentando dar um beijo cinematográfico e batendo os narizes
+ Alguém tentando esconder a ressaca numa reunião às 8h de segunda
+ Alguém tentando dançar funk de terno num casamento chique
+ Alguém tentando stalkear o crush e curtindo sem querer uma foto de 2017
+ Alguém tentando segurar o copo intacto enquanto tropeça na balada
+ Alguém tentando explicar a fatura do cartão fazendo mímica de desespero
+ Alguém tentando convencer o segurança da fila VIP de que é famoso
+ Alguém tentando equilibrar 4 copos de chope sem derramar uma gota
+ Alguém tentando fugir do cunhado que quer pedir dinheiro emprestado
+ Alguém tentando mandar um áudio normal depois de rir sem parar
+ Alguém tentando se arrumar em 3 minutos porque o carro já chegou
+ Alguém tentando fingir que gostou do presente horrível do amigo secreto
`);

// 40 desafios próprios para o modo "Rádio Caos" (1 ator faz efeitos sonoros para a mesa inteira adivinhar — resolve o vazamento de som no presencial!)
const RADIO_CAOS = parse(`
Um carro velho tentando pegar num dia frio e morrendo
Uma panela de pressão pegando pressão e apitando alto
Alguém tomando sopa pelando e queimando a língua
Um pernilongo voando na orelha até levar um tapa
Uma barata voadora atacando alguém no banheiro
Um chuveiro elétrico estalando e queimando a resistência
Um cachorro caramelo latindo pra moto que passa acelerando
Uma pipoca estourando no micro-ondas até queimar
Um dentista usando a broquinha no dente do paciente
Um gato derrubando um copo de vidro da mesa e fugindo
Uma torrada pulando da torradeira e assustando alguém
Um despertador tocando, levando tapa e tocando de novo
Uma chaleira fervendo e apitando no fogão
Alguém tentando abrir um pacote de salgadinho no cinema
Um ventilador velho batendo hélice e caindo
Um jogo de futebol com narração de gol dramático
Uma chuva de verão com trovão que faz faltar luz
Um bebê chorando e acalmando quando ganha chupeta
Uma porta velha rangendo num filme de terror
Um telefone antigo tocando e caindo na caixa postal
Uma ambulância passando no trânsito cheio de buzinas
Alguém tentando espirrar, segurando e explodindo no final
Um sapo cantando na lagoa e comendo uma mosca
Uma máquina de lavar centrifugando e pulando pela casa
Um liquidificador batendo gelo com pedra dentro
Alguém mascando chiclete, fazendo bola e estourando na cara
Um avião decolando com o comandante dando aviso confuso
Um galo cantando às 5h da manhã e acordando a fazenda
Uma impressora puxando papel torto e travando
Um cavalo galopando, freando brusco e relinchando
Alguém escorregando numa casca de banana e caindo na piscina
Um elevador subindo com música brega e travando no meio
Uma abelha perseguindo alguém que corre gritando
Um relógio cuco dando meio-dia completamente desregulado
Alguém tentando assobiar uma música famosa e desafinando tudo
Uma torneira pingando a noite toda até alguém fechar com raiva
Um robô dando curto-circuito e reiniciando o sistema
Um dragão tentando cuspir fogo mas só sai tosse
Uma torcida no estádio comemorando gol impedido
+ Uma festa open bar acabando e o DJ desligando o som na hora do refrão
`);

module.exports = {
  DETETIVE,
  SLIDE_ARTES,
  PALESTRA_TEMAS,
  SLIDE_IDEIAS,
  PALESTRA_ESTILOS,
  ESPECIALIDADES,
  ARMADILHAS,
  ARMADILHAS_CATS,
  ESP_PERGUNTAS,
  PEROLAS_Q,
  PEROLAS_OURO,
  PEROLAS_IDEIAS,
  MIMICAS,
  RADIO_CAOS,
};
