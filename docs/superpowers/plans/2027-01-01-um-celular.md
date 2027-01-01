# Um celular só: plano

**Objetivo:** jogar com um celular passando de mão em mão, com ou sem TV. Também serve quando só uma ou duas pessoas estão sem celular.

**Como funciona:** quem está sem celular mora no aparelho de outra pessoa (`dono` no jogador). O servidor já sabe, em cada fase, quem ainda não agiu; é para essa pessoa que o celular vai. Entre uma e outra aparece uma cortina ("Passe o celular para Bruno"). O segredo de Bruno só sai do servidor depois do toque em "Sou Bruno". Quando ninguém precisa agir, o celular mostra a visão da mesa, a mesma que a TV usa, sem segredo nenhum, e com os botões de quem comanda.

**Arquivos:** `passa.js` (regra: quais jogos, quais fases, de quem é a vez), ligações em `server.js`, telas em `public/app.js` e `public/style.css`, `testes/passa.test.js`.

## Regras gerais

- Sem dependência nova. Sala sem ninguém hospedado funciona exatamente como antes.
- Segredo de uma pessoa nunca chega ao aparelho antes do toque dela.
- Jogo que não serve não começa com gente hospedada, e o motivo aparece escrito.

## Análise dos 47 jogos

| Grupo | Jogos | Situação |
|---|---|---|
| Cada um age em segredo, sem relógio | Impostor, Mais Provável, Eu Nunca, Isso ou Aquilo, Quem Disse Isso?, Mentira Deslavada, Sem Querer Querendo, Maria Vai com as Outras, Só Nós Dois, Dica Queimada | **Parte 1** |
| Dá com ajuste de tela | Nota Secreta, Ordem Secreta (modo juntos), Quem Sou Eu? (celular na testa), Mata-mata, Agentes na Mesa, Palavra do Prefeito, Linha do Tempo | Parte 2 |
| Uma pessoa com o celular por vez | Palavra Proibida, Três Tempos, Bomba-Relógio, Mímica do Caos, Apresentação no Escuro, Falso Especialista, Duelo de Pérolas, Traço Falso | Parte 2 |
| Tem relógio para todos juntos: o relógio precisa virar "por pessoa" ou ser desligado | Nem que a Vaca Tussa, Duvido!, Tribunal, Stop, Duas Verdades e uma Mentira, Desenho sem Fio, Foi Alguém da Mesa, Fila do Boi, Só Mais Uma, Corrida de Cavalinho, Código Secreto, Corte o Fio, Contatinho, Dublagem | Parte 3 |
| Não serve: depende de todos ao mesmo tempo, ou seria troca demais | Central de Comando, Na Lata, Quiz do Casarão, Golpe de Estado, Cidade Dorme, Quem Matou o Mostarda?, Infiltrado, Festa Surpresa | Fora |

## Atenção na revisão

1. O texto que Bruno digitou não pode aparecer para Cida.
2. O dono do aparelho cai: todos os hospedados caem e voltam com ele.
3. O dono sai da sala: os hospedados saem junto.
4. Um hospedado arruma um celular e entra com o mesmo nome: vira jogador comum, com os pontos dele.
5. Toque atrasado de quem já passou o celular não pode contar como jogada do próximo.

## Parte 1

- [x] **Servidor.** `passa.js` exporta `JOGOS` (kind -> fases em que o celular passa) e `vez(r, gente, feito)`. Mensagens: `adota {name, g}`, `solta {id}`, `peguei {id}`. Testes: partida inteira dos dez jogos com uma só conexão; segredo ausente antes do toque; itens 2 a 5 acima; jogo que não serve é recusado.
- [x] **Tela.** Na sala, "Alguém sem celular?" com nome e dois botões (Mulher, Homem) e a lista de quem está neste aparelho. Aba "Um celular" na escolha de jogos, quando há gente hospedada. Tela da cortina. Item 1.
- [x] **TV.** Com um celular só, a TV diz com quem ele está.
- [x] `npm test`, conferência no navegador, LEIAME, commit.

## Parte 2

- [x] Jogos de uma pessoa por vez e os que pedem ajuste de tela (feitos em um commit só, porque dividem a mesma regra de relógio e de cortina), cada um entrando em `JOGOS` com a partida inteira no teste.

## Parte 3

**O que muda na regra (`passa.js`):** dois tipos novos de fase.

- `fila`: um por um, e cada pessoa ganha o tempo inteiro, contado do toque em "Sou Bruno". Acabou o tempo, vale o que ela já fez e o celular segue.
- `roda`: a pessoa da vez sem cortina e sem relógio, quando tudo já é público.

| Jogo | Como fica com um celular |
|---|---|
| Nem que a Vaca Tussa, Duvido! | Os lances rodam sem cortina. No Duvido!, a mesa palpita, quem prometeu aceita e quem conta segura o celular |
| Tribunal | Quem fala segura o celular, e o relógio espera. O júri vota um por um |
| Stop! | Cada um tem o seu tempo e só vê a letra na sua vez. Não há grito |
| Duas Verdades e uma Mentira | Escrever e votar, um por um |
| Desenho sem Fio | Cada etapa passa de mão em mão, com o tempo da sala para cada pessoa |
| Foi Alguém da Mesa | Ficha, primeira pista (é quando se descobre o papel) e voto, um por um; as outras pistas são na mesa |
| Fila do Boi, Corrida de Cavalinho | Escolha em segredo, resultado na mesa |
| Só Mais Uma | Roda sem cortina: as mãos já são abertas |
| Código Secreto | O autor de cada time escreve; depois, cada time chuta junto, com o celular |
| Corte o Fio | Cada um vê os seus fios na sua vez |
| Contatinho | Um por um; no desfile, o celular fica com quem apresenta |
| Dublagem | Grava um por um; a mesa ouve junto |

**Continuam fora** (o jogo é todo mundo ao mesmo tempo, ou seria esperar demais): Central de Comando, Na Lata, Quiz do Casarão, Golpe de Estado, Cidade Dorme, Quem Matou o Mostarda?, Infiltrado, Festa Surpresa.

- [x] `passa.js`, `server.js`, `jogos/stop.js`: os dois tipos, o relógio por pessoa, os 14 jogos.
- [x] Telas: rascunho de uma pessoa nunca aparece para a seguinte; botões da mesa.
- [x] `testes/passa.test.js`: a partida inteira dos 14 jogos, o tempo que acaba na mão de alguém, a letra do Stop escondida.
- [x] Conferência em 375x667, LEIAME, commit.

## Parte 4: mesa sem som

O botão "Sons" do menu já existe, mas só cala o próprio celular, e a TV toca sempre.

- [x] Quem comanda liga "Mesa sem som", na sala e no menu, a qualquer hora: cala todos os celulares e a TV.
- [x] Teste: só quem comanda muda, a TV recebe, e a escolha continua na partida seguinte.

## Revisão: só os jogos que andam

Pedido de quem usa: jogo em que os outros esperam muito é ruim. Ficam 21, de toque rápido ou de conversa. Saíram deste modo (e continuam com um celular por pessoa) os que fazem cada um escrever, desenhar, gravar ou pensar em silêncio: linha, mentira, querendo, maria, dupla, queimada, perolas, mimica, verdades, boi, corrida, codigo, fio, contatinho, dublagem, stop, desenho e crime. O tipo `fila` saiu junto.
