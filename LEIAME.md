# Mesa Cheia

Jogos para jogar em volta da mesa, cada um no seu celular, em salas de 3 a 20 pessoas: Cidade Dorme (a partir de 4), Impostor, Nota Secreta, Quem Sou Eu?, Mais Provável, Eu Nunca, Isso ou Aquilo, Quem Disse Isso?, Ordem Secreta, Desenho sem Fio, Mata-mata, Nem que a Vaca Tussa, Mentira Deslavada, Duvido!, Bomba-Relógio, Tribunal da Mesa, Sem Querer Querendo (a partir de 4) e os jogos de times: Agentes na Mesa, Palavra Proibida e Três Tempos (a partir de 4) e Infiltrado (a partir de 6).

Contatinho tem regras em `contatinho.js`, telas em `public/contatinho.js` e cartas em `acervo/contatinho.txt` (uma por linha; `+ ` fica fora do grupo Crianças). As seções terminadas em `m` e `f` são só para pares homens ou mulheres. Tem dois modos: `cupido` e `dez` (“É um 10, mas…”), escolhidos em `cfg.ctModo`.
Maria Vai com as Outras, Só Nós Dois, Dica Queimada, Traço Falso, Foi Alguém da Mesa e Festa Surpresa têm regras em `turma.js`, telas em `public/turma.js` e conteúdo em `acervo/turma.txt` (uma entrada por linha dentro de cada `## seção`; `+ ` fica fora do grupo Crianças). O Só Nós Dois tem o modo cartela (`dupModo: 'cartela'`): 3 temas e 9 casas por pessoa, guardadas em `r.cart`. `TEMPO_X=4` estica os relógios desses jogos e do Contatinho para testes.

Quem Matou o Mostarda? tem regras em `casarao.js`, mapa em `public/tabuleiro.js`, personagens, armas e vítima em `public/elenco.js` e telas em `public/casarao.js`. O elenco e o tabuleiro são nossos.

Apresentação no Escuro, Falso Especialista, Duelo de Pérolas e Mímica do Caos têm regras em `festa.js`, telas e tutoriais em `public/festa.js`, desenhos em `public/desenhos.js` (ícones, personagens e os 36 slides) e conteúdo em `acervo/festa.js`.

Só Mais Uma tem regras em `jogos/maisuma.js` e telas em `public/jogos/maisuma.js`. O baralho (`baralho`) tem tantas cópias de cada carta quanto o número dela, e a virada é uma fase própria, `mais_vira`: a carta nova vai à parte em `veio`, para o celular segurar o suspense.

Fila do Boi tem regras em `jogos/boi.js` e telas em `public/jogos/boi.js`. `poe(filas, carta)` diz onde uma carta entra e o que ela leva; `boiOnde`, na tela, faz a mesma conta para mostrar onde a carta escolhida cairia agora. Mudou uma, mude a outra.

Duas Verdades e uma Mentira tem regras em `jogos/verdades.js` e telas em `public/jogos/verdades.js`. As ideias são começos de frase, em `acervo/verdades.txt`, um por linha (com `+ ` na frente, somem quando o grupo Crianças está marcado). Em mesa grande só 10 pessoas têm a vez; quem escreveu e sobrou ganha 2 pontos (`SEM_VEZ`), e `r.verFalta` conta há quantas partidas cada um espera: quem espera há mais tempo sai na frente.

Na Lata tem regras em `jogos/nalata.js` e telas e símbolos em `public/jogos/nalata.js`. As categorias vêm de `acervo/stop.txt`, menos as de `FORA`, que pedem mais do que um grito. `TETOS` são os limites de viradas sem duelo, sorteados a cada vez para ninguém contar. Quando dois símbolos batem, o servidor espera `NOTA` segundos antes de abrir a fase `lat_duelo`; até lá, nada na visão muda de forma, e cada um tem que notar sozinho.

Código Secreto tem regras em `jogos/codigo.js` e telas em `public/jogos/codigo.js`; os times, as cores e o pódio são os de `times.js`. As palavras são as `AGENTES`, de `cultura.js`, e `FAMILIAS` diz quais são parentes: duas da mesma família não caem no mesmo time (palavra nova em `AGENTES` deve entrar na família dela). `recusa` decide quais pistas não valem e explica o motivo, e `maisVotado` transforma os votos no chute do time. A partida inteira é uma rodada da sala: as rodadas do jogo ficam em `x.n`. A primeira é de aquecimento (erro não conta falha), e com o saldo igual no fim vêm até duas rodadas extras (`x.extra`). Na primeira rodada, `x.folga` diz quem pode ir para os joguinhos da espera enquanto a pista é escrita.

Corte o Fio tem regras em `jogos/fio.js` e telas em `public/jogos/fio.js`. É todo mundo contra a bomba; a tabela `NIVEIS` diz os números e os vermelhos de cada nível, e vencer grava o nível seguinte em `r.cfg.fioNivel`. Um fio fechado sai do servidor como `0`, e só a posição dele é pública (`publico`). `AJUDAS` é quantas vezes cada um pode mostrar um fio em lugar de cortar: é o que segura a dificuldade, então refaça a simulação antes de mexer. Antes do nível `EXPLODE`, o vermelho gasta `SUSTO` erros em vez de explodir. Quem sai deixa os fios abertos à mesa, na chave `MESA`. Em todo jogo com `max`, quando há gente demais, `escala` (`server.js`) escolhe quem joga a próxima partida: quem ficou de fora entra na frente.

Dublagem tem regras em `jogos/dublagem.js` e telas, cenas (`DUB_C`) e sons prontos (`DUB_S`, feitos em código) em `public/jogos/dublagem.js`. O microfone só liga no toque em Gravar e é solto logo depois; exige https, e sem ele o jogo usa os sons prontos. O Android e o iPhone gravam em formatos diferentes, e nem todo celular abre o do outro: por isso a tela não usa o gravador do navegador, e sim as amostras, que viram um WAV mu-law de 16 kHz (até 48 KB por som) que o próprio jogo abre. No servidor, os sons ficam em `GUARDA`, fora do estado da sala: assim nunca entram no disco, na cópia dos celulares nem na retrospectiva, e `faxina` apaga tudo quando a rodada acaba, a pessoa sai ou a sala fecha. Ao mexer, mantenha isso. Se quem comanda cai durante as cenas, a versão volta ao começo e espera. Cada peça de uma cena é `desenho x y largura` e os movimentos: `2M10,0,90` = no momento 2 vai 10 para o lado e gira 90; `E` chega de lá, `T` treme, `P` pula, `A` aparece, `X` some; `2.5M` = meio segundo depois. O roteiro para conferir em celular de verdade está em `docs/testar-dublagem.md`.

Para incluir um jogo: as regras em `jogos/nome.js` (o começo de `jogos/base.js` diz o que vai nele) e uma linha em `jogos/index.js`; as telas em `public/jogos/nome.js`, o visual em `public/jogos.css` e o jogo em uma das `ABAS`. Não precisa de tag em `public/index.html`.

As telas de `public/jogos/` e o `jogos.css` não pesam na abertura: `public/telas.js` traz tudo logo depois que a tela inicial aparece, com o jogo da sala na frente, e insiste se a rede falhar. Até lá, o nome e o mínimo de pessoas vêm na própria página (`{{TELAS}}`, preenchido por `server.js`), então as listas, a votação e a retrospectiva já mostram o jogo; partida e tutorial esperam com "Abrindo…". Por isso um arquivo de `public/jogos/` não pode usar nada de outro: eles chegam em qualquer ordem. `testes/arquivos.test.js` tem dois tetos: 330 KB para a tela inicial e 110 KB para o conjunto dos jogos novos.

Modo Estrada (`/estrada`) é uma página à parte, que roda inteira no celular e abre sem internet: telas e regras em `public/estrada.js`, conteúdo em `public/estrada-listas.js`, visual em `public/estrada.css`. Cada toque é um lance guardado no aparelho; com sinal, `estrada.js` (servidor) só junta os lances de todos, e cada celular refaz a conta. `public/sw.js` guarda os arquivos para abrir sem sinal.

Quiz do Casarão: regras em `jogos/quiz.js` (os números do corredor e os tempos ficam no topo), telas e tutorial em `public/jogos/quiz.js`, visual em `public/jogos.css` (classes `qui`) e conteúdo em `acervo/quiz.txt`: 300 perguntas, com a certa sempre primeiro, e 60 temas do corredor, com `+` no que faz parte e `-` no que não faz. Linha que começa com `+ ` fica fora do grupo Crianças.

As abas da lista de jogos ficam em `ABAS`, em `public/app.js`. Jogo novo precisa entrar em uma delas; sem isso, só aparece em Todos.

Golpe de Estado: regras em `golpe.js` (uma fase, `g_jogo`, com etapas em `x.et`), telas e animações em `public/golpe.js`, cartas em `public/golpe-arte.js`, visual em `public/golpe.css`. Cada lance entra em `x.ev`, e o celular transforma os novos em animação (`gdFx`).

Quem comanda pode trocar os lugares com o jogo andando (Menu > Mexer nos lugares) e pôr na rodada quem chegou depois: `entraModo` em `server.js` diz se a pessoa entra sem parar nada ou se a rodada recomeça.

- Rodar no computador: `npm install` e `npm start`, depois abrir http://localhost:3000
- Publicar: no Render, New > Blueprint, escolher este repositório (usa o `render.yaml`)

O servidor (`server.js`) guarda os segredos; cada celular recebe só a própria visão, mais uma cópia cifrada da sala que serve para recuperar a partida se o servidor reiniciar. As telas ficam em `public/`.

Cidade Dorme tem arquivo próprio: regras em `cidade.js` e telas em `public/cidade.js`. Quem Disse Isso?, Ordem Secreta e Desenho sem Fio ficam juntos: regras em `novos.js`, telas em `public/novos.js` e conteúdo em `frases.js`. Cada frase famosa diz quem falou, os rivais possíveis, onde foi dita e se é adulta (o grupo Crianças tira as adultas). O retrato de cada famoso está em `FACES`, em `public/skins.js`. As frases foram conferidas no Wikiquote; ao incluir uma, confira a fonte. O que dá para jogar nos outros fica em `public/throws.js`.

Os jogos de times e o Mata-mata têm regras em `times.js`, telas em `public/times.js` e conteúdo em `cultura.js` (palavras, cartas proibidas, perguntas, filmes, séries). Cada time escolhe a própria cor na sala; as cores ficam em `COLORS` (servidor) e `TINTAS` (telas).

Nem que a Vaca Tussa, Mentira Deslavada, Duvido!, Bomba-Relógio, Tribunal da Mesa e Sem Querer Querendo têm regras em `zoeira.js`, telas em `public/zoeira.js` e conteúdo em `papos.js` (perguntas com número, fatos, temas, crimes e sentenças; uma linha que começa com `+` é só para mesa sem crianças). Os fatos precisam ser verdadeiros: confira antes de incluir um. A Mentira Deslavada também tem o modo de palavras raras (`mentModo: 'dicionario'`): são 80 em `RAROS`, em `acervo/papos.js`, cada uma com o endereço do verbete lido, que não sai do servidor.

Os bonecos (pessoas e fantasias) ficam em `public/skins.js`: cada um é uma linha com nome, seção e peças do desenho.

O modo Prendas (desligado por padrão) fica no bloco "prendas" de cada arquivo: `PAYS` diz quem paga em cada jogo e `DARES`, as prendas prontas.

Os temas prontos ficam em `temas.js`, em pacotes por tipo de grupo (Natal, Família, Crianças...). Quem comanda marca os pacotes no lobby, e eles valem para os jogos que usam temas prontos.

As frases novas entram em `acervo/`: `papos.js`, `frases.js`, `cultura.js` e `temas.js` somam ao conteúdo dos arquivos da raiz sem repetir. `acervo/autos.txt` tem os crimes do Tribunal, cada um com as próprias provas, e `acervo/querendo.js` tem as frases e cartas do Sem Querer Querendo. Uma linha que começa com "+ " é só para adultos e some quando o grupo Crianças está marcado.

`memoria.js` guarda o que cada mesa já ouviu (um número por frase, junto da cópia cifrada nos celulares). O que já saiu só volta quando a lista daquele jogo acaba, começando pelo mais antigo.

Quem comanda a sala pode escolher um co-anfitrião no Menu. Os dois podem pular uma rodada que já saiu; as fases em que isso vale estão em `SKIP`, em `server.js`.

Quem não comanda pode abrir "Jogos" na barra de cima e ver a explicação e o tutorial animado de qualquer jogo, só no próprio celular.

`public/ceu.js` cuida do visual de festa pela data do celular: neve fina de 10 a 28 de dezembro; de 29 de dezembro a 6 de janeiro, noite com fogos e chapéu de festa. O desenho fica atrás dos textos e só aparece na abertura, na sala e no pódio.

`arquivos.js` serve os arquivos do site: compacta (br ou gzip) quando o navegador aceita, guarda em memória, responde com ETag e já deixa tudo compactado quando o servidor sobe. Arquivo novo em `public/` precisa entrar em `FILES` (`server.js`) e no `index.html`.

Os sons são feitos em código, em `public/sons.js`. Cada um é “de mesa” (sai só do aparelho que é a caixa de som: a TV ligada há mais tempo ou, sem TV, o celular de quem comanda) ou “meu” (toca no próprio celular). No Cidade Dorme em andamento não toca nada, para ninguém se entregar.

No lobby, quem comanda pode sortear o próximo jogo entre os que cabem naquela mesa; o sorteio só escolhe, e ainda é preciso tocar em jogar. No pódio, qualquer um vota no próximo jogo (votar de novo troca); quem comanda fecha a votação e o empate sai na sorte.

Um celular só: quem está sem aparelho joga no de outra pessoa (na sala, “Alguém sem celular?”), e ele passa de mão em mão. A regra fica em `passa.js`: `JOGOS` diz que jogos servem e em que fases o celular passa, e `vez` acha quem ainda não agiu. Entre uma pessoa e outra aparece a cortina (`cortina`, em `public/app.js`), e o segredo de cada um só sai do servidor depois do toque em “Sou Fulano” (`visao`, em `server.js`). Com a mesa olhando junto, o aparelho recebe a visão de quem está de fora, com `me` vazio. Cada fase é de um tipo: `todos` (um por um, e sem relógio), `um` (uma pessoa, e o relógio espera a cortina), `aberto` (sem cortina, como na Bomba-Relógio) ou `roda` (sem cortina e sem relógio). Só servem jogos de toque rápido ou de conversa: se cada pessoa tem que escrever, desenhar ou pensar sozinha, o resto da mesa fica olhando. Para incluir um jogo, ponha as fases em `JOGOS`, o nome em `ABAS.um` e os toques dele em `joga`, de `testes/passa.test.js`, que joga a partida inteira em uma conexão só. Os jogos que ficaram de fora, e por quê, estão em `docs/superpowers/plans/2027-01-01-um-celular.md`. Quem comanda pode ligar “Mesa sem som” (`cfg.silencio`), na sala ou no menu: cala todos os celulares e a TV.

Modo TV (`/tv` mais o código da sala): a televisão só assiste. O que vai para ela é decidido em `tv.js`, por lista do que é permitido, e as telas ficam em `public/tv.js` e `public/tv.css`. Fase nova de jogo só aparece na TV se for um resultado (entra em `RESULTADOS`) ou for acrescentada à lista em `tv.js`; nos jogos de `jogos/`, quem diz é o próprio jogo, em `tv: ['fase']` (só fases em que tudo o que quem está de fora vê já é público). As telas deles a TV também traz por `public/telas.js`, com “Abrindo…” até chegarem. Na Dublagem o som sai sempre do celular de quem comanda; sem isso, ela mostra a tela de espera. `npm test` joga uma partida de cada jogo e confere que nada secreto chega à TV antes da hora.
