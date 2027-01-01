# Jogos novos, parte 2: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Completar a pesquisa: mais oito jogos (Só Mais Uma, Fila do Boi, Duas Verdades, Na Lata, Código Secreto, Corte o Fio, Quiz do Casarão e Dublagem) e dois modos novos em jogos que já existem.

**Architecture:** A mesma da parte 1: uma definição em `jogos/`, telas em `public/jogos/` e uma linha em `jogos/index.js`. Cada tarefa é independente das outras; dá para parar depois de qualquer uma.

**Tech Stack:** Node 20+ (CommonJS), `ws`, `node:test`, JavaScript puro no navegador, `MediaRecorder` (só na Dublagem).

**Spec:** [docs/pesquisa-jogos-novos.md](../../pesquisa-jogos-novos.md)

## Global Constraints

- Valem todas as da [parte 1](2026-12-31-jogos-novos-1.md). A Tarefa 1 de lá precisa estar pronta.
- Todo jogo entrega: regras, telas, tutorial (número de cenas em `tut`), `bot`, prenda (`pays`), uma aba em `ABAS` e um parágrafo no `LEIAME.md`.
- Ordem das tarefas: do mais barato ao mais caro.

## Review Focus

1. **Mesa de 20 em jogo de carta:** o baralho não acaba e a rodada não demora (Tarefas 2 e 3).
2. **Celular sem permissão de microfone, ou site aberto sem https:** a pessoa entende o motivo e ainda joga (Tarefa 8).
3. **Dois toques quase juntos no duelo do Na Lata:** só um ponto sai (Tarefa 4).
4. **Pessoa só com fios vermelhos, ou sem nenhum fio:** a vez passa sozinha (Tarefa 6).
5. **Todo mundo vira fantasma no Quiz:** o final ainda acontece e alguém vence (Tarefa 7).

---

### Task 1: Dois modos em jogos que já existem

**Files:**
- Create: `testes/modos.test.js`
- Modify: `turma.js`, `public/turma.js`, `zoeira.js`, `public/zoeira.js`, `papos.js`, `acervo/papos.js`, `server.js` (`setCfg`, `NEW_CFG`, `totalRounds`)

**Interfaces:**
- `dupModo: 'lista' | 'cartela'` (padrão `'lista'`) no Só Nós Dois; `mentModo: 'fatos' | 'dicionario'` (padrão `'fatos'`) no Mentira Deslavada.
- `papos.js` passa a exportar `RAROS`, na mesma forma dos fatos: `{ q, v, m, adult }`.

**Cartela:** são 3 temas, e cada pessoa tem uma grade 3 x 3. Em cada tema, escolhe em quais 3 casas vazias escreve. Igual a exatamente uma pessoa: estrela, 2 pontos. Igual a mais gente: 1 ponto. Sozinha: casa riscada. No fim, cada linha ou coluna sem casa riscada vale mais 2.
**Dicionário:** `“Sesquipedal” quer dizer ___.` com a definição verdadeira e três falsas prontas. O resto do Mentira Deslavada não muda.

- [ ] **Step 1: Escrever 80 palavras raras,** cada uma conferida num dicionário online, com definição de até 40 letras.
- [ ] **Step 2: Escrever os testes**

```js
test('cartela: estrela, ponto simples, riscada e bônus de linha e coluna', …);
test('cartela: não dá para escrever em casa ocupada', …);
test('cartela tem 3 rodadas, seja qual for o ajuste', …);
test('dicionário só sorteia palavra rara; fatos, só fatos', …);
test('sem mexer no modo, os dois jogos continuam como antes', …);
```

- [ ] **Step 3: Implementar.** Botões de modo iguais aos de `juriModo`. Run: `npm test`. Expected: PASS.
- [ ] **Step 4: Commit** `git commit -m "Cartela no Só Nós Dois e dicionário no Mentira Deslavada"`

---

### Task 2: Só Mais Uma

**Files:** Create `jogos/maisuma.js`, `public/jogos/maisuma.js`, `testes/maisuma.test.js`. Aba `zoeira`. Tutorial: 3 cenas.

**Interfaces:** fases `mais_escolhe` (10 s), `mais_vira` (2 s) e `mais_fim`; ação `mais_quer { v: 'puxa' | 'para', n }`; `baralho(pessoas): carta[]`.

**Regras:** todos decidem ao mesmo tempo: puxar ou parar. Quem puxou recebe uma carta. Repetiu um número que já tem, perde tudo da rodada. Cartas de 1 a 10, com tantas cópias quanto o número (55), mais 3 Segunda Chance (salva de uma repetida) e 3 Dobro (dobra a soma). Um baralho a cada 6 pessoas. Sete números diferentes: ganha 15 a mais e a rodada acaba para todos. Quem não escolheu a tempo para. Pontos: a soma das cartas. Prenda: quem estourou.

**Aceito na revisão:** o resultado chega ao celular um segundo antes de a tela mostrar; quem espiar a rede ganha só isso, e já não dá para mudar a escolha.

- [ ] **Step 1: Escrever os testes**

```js
test('repetiu, zera; com Segunda Chance, só perde a chance', …);
test('Dobro dobra a soma, e o bônus de 15 entra depois', …);
test('sete diferentes encerra a rodada para todos', …);
test('quem parou não recebe mais carta', …);
test('20 pessoas puxando sempre: o baralho não acaba', …);
test('o baralho não vai para nenhuma visão', …);
```

- [ ] **Step 2: Implementar.** Run: `npm test`. Expected: PASS.
- [ ] **Step 3: Commit** `git commit -m "Só Mais Uma: puxar ou parar, todo mundo junto"`

---

### Task 3: Fila do Boi

**Files:** Create `jogos/boi.js`, `public/jogos/boi.js`, `testes/boi.test.js`. Aba `zoeira`. Tutorial: 4 cenas.

**Interfaces:** fases `boi_escolhe` (30 s), `boi_mesa` e `boi_fim`; ação `boi_carta { c, n }`; `bois(carta): number`; `poe(filas, carta): { filas, levou }`, função pura.

**Regras:** cada um recebe 8 cartas, de um baralho de 1 a `8 × pessoas + filas + 8` (a mão de reserva é de quem chegar no meio). São 4 filas até 10 pessoas e 6 acima disso. Todos escolhem uma carta em segredo; elas entram da menor para a maior, cada uma na fila cuja última carta é a maior abaixo dela. A sexta carta de uma fila faz a pessoa levar as cinco. Carta menor que todas as filas: leva sozinha a fila com menos bois, sem perguntar. Bois: terminada em 5 vale 2, em 0 vale 3, dois algarismos iguais vale 5, 55 vale 7, o resto 1. Pontos no fim das 8 cartas: `mais bois da mesa − seus bois`. Prenda: quem levou mais. Quem não escolheu a tempo joga a menor carta da mão.

**Aceito na revisão:** o resultado chega ao celular um segundo antes de a tela mostrar; quem espiar a rede ganha só isso, e já não dá para mudar a escolha.

- [ ] **Step 1: Escrever os testes**

```js
test('bois: 5, 10, 11, 55 e 7', () => assert.deepEqual([5, 10, 11, 55, 7].map(bois), [2, 3, 5, 7, 1]));
test('entra na fila mais próxima; a sexta leva as cinco', …);
test('menor que todas leva a fila com menos bois', …);
test('3, 10 e 20 pessoas: ninguém recebe carta repetida', …);
test('a escolha dos outros só aparece na mesa', …);
```

- [ ] **Step 2: Implementar.** As cartas entram uma a uma, 0,9 s cada; com mais de 10 pessoas, 0,4 s. Run: `npm test`. Expected: PASS.
- [ ] **Step 3: Commit** `git commit -m "Fila do Boi: a sexta carta leva o gado inteiro"`

---

### Task 4: Duas Verdades e Na Lata

Dois jogos pequenos, um commit para cada.

**Files:** Create `jogos/verdades.js`, `jogos/nalata.js`, `public/jogos/verdades.js`, `public/jogos/nalata.js`, `acervo/verdades.txt`, `testes/verdades.test.js`, `testes/nalata.test.js`. Abas: `turma` e `palavra`. Tutorial: 3 cenas cada.

**Interfaces:**
- `verdades` (mínimo 3): fases `ver_escreve` (180 s), `ver_vota` (45 s), `ver_revela` e `ver_fim`; ações `ver_diz { l: [t, t, t], falsa: 0 | 1 | 2 }` e `ver_chuta { v, n }`. `rodadas: () => 1`.
- `nalata` (de 3 a 12): fases `lat_vira`, `lat_duelo` e `lat_fim`; ação `lat_ponto { id, n }`. Categorias: `GRUPOS`, de `acervo/stop.js`, sem as da mesa.

**Duas Verdades:** cada um escreve três frases sobre si e marca a falsa; há 40 ideias prontas para quem travar ("Um lugar onde já dormi"). As frases saem embaralhadas, uma pessoa por vez. Acertar vale 2; cada pessoa enganada dá 1 para quem escreveu, até 3. Quem não escreveu é pulado.

**Na Lata:** cada celular mostra um símbolo e uma categoria. A cada 4 s, a carta de uma pessoa muda. Dois símbolos iguais: duelo, e cada um grita algo da categoria do **outro**. Quem está fora do duelo toca em quem falou primeiro; vale quando duas pessoas concordam (uma, em mesa de 3). Ninguém tocou em 12 s: ninguém ganha. Símbolos: `pessoas + 3`, com forma e cor diferentes. Primeiro a 5 pontos vence, ou 8 minutos.

- [ ] **Step 1: Testes das Duas Verdades**

```js
test('a frase falsa não vai na visão antes de revelar', …);
test('acertar vale 2; enganar vale 1 por pessoa, até 3', …);
test('quem não escreveu é pulado; se ninguém escreveu, avisa', …);
test('três frases iguais ou vazias são recusadas', …);
```

- [ ] **Step 2: Implementar.** Run: `npm test`. Expected: PASS. Commit `git commit -m "Duas Verdades e uma Mentira sobre quem está na mesa"`
- [ ] **Step 3: Testes do Na Lata**

```js
test('símbolos iguais abrem duelo entre as duas pessoas certas', …);
test('nunca há três símbolos iguais ao mesmo tempo', …);     // 500 viradas
test('dois juízes concordam: um ponto só, mesmo com um terceiro toque', …);
test('juízes discordam: decide o terceiro, ou ninguém em 12 s', …);
test('quem duela não julga', …);
```

- [ ] **Step 4: Implementar.** Run: `npm test`. Expected: PASS. Commit `git commit -m "Na Lata: símbolo igual, grite antes do outro"`

---

### Task 5: Código Secreto

**Files:** Create `jogos/codigo.js`, `public/jogos/codigo.js`, `testes/codigo.test.js`. Modify `times.js` (`isTeamed`, `WHOLE`, `TEAMS`). Aba `times`. Tutorial: 4 cenas. Mínimo 4.

**Interfaces:** `isTeamed`, a escolha de times na sala, as cores e o placar por time passam a valer também para `codigo`. Fases `cod_pista` (90 s), `cod_chute` (60 s), `cod_vira` e `cod_fim`; ações `cod_pista { l: [t, t, t] }` e `cod_chute { l: [n, n, n] }`. Palavras: `AGENTES`, de `cultura.js`.

**Regras:** cada time vê as próprias 4 palavras, numeradas. A cada rodada, uma pessoa por time recebe um código de 3 números diferentes, de 1 a 4, e escreve uma pista para cada. Depois, as pistas dos dois times aparecem para todos, e cada time chuta o próprio código e, da segunda rodada em diante, o do rival. Errar o próprio é uma falha; acertar o do rival é uma interceptação. Duas interceptações vencem; duas falhas perdem; 8 rodadas no máximo, e aí vence quem tiver mais interceptações menos falhas. O chute do time é o mais votado; empate, vale o de quem tocou primeiro. As pistas antigas ficam à vista, por número só para o próprio time até o fim.

- [ ] **Step 1: Escrever os testes**

```js
test('as 4 palavras e o código não vão para o time rival nem para quem está de fora', …);
test('pista não pode ser uma das 4 palavras nem repetir uma pista antiga do time', …);
test('na primeira rodada ninguém intercepta', …);
test('duas interceptações vencem; duas falhas perdem; as duas coisas juntas empatam', …);
test('quem escreve a pista passa por todo mundo do time e não chuta o próprio código', …);
test('Agentes, Palavra Proibida e Três Tempos continuam com times', …);
```

- [ ] **Step 2: Implementar.** Run: `npm test`. Expected: PASS.
- [ ] **Step 3: Commit** `git commit -m "Código Secreto: pistas para o seu time que o outro está ouvindo"`

---

### Task 6: Corte o Fio

**Files:** Create `jogos/fio.js`, `public/jogos/fio.js`, `testes/fio.test.js`. Aba `misterio`. Tutorial: 5 cenas. De 3 a 6 pessoas.

**Interfaces:** ajuste `fioNivel: 1..6`; fases `fio_ve`, `fio_vez` (60 s), `fio_corta` e `fio_fim`; ações `fio_vi`, `fio_aponta { meu, id, at }` e `fio_ultimos { n }`.

| Nível | Números (4 fios de cada) | Vermelhos |
|---|---|---|
| 1 | 1 a 6 | 0 |
| 2 | 1 a 8 | 1 |
| 3 | 1 a 9 | 1 |
| 4 | 1 a 10 | 2 |
| 5 | 1 a 12 | 2 |
| 6 | 1 a 12 | 3 |

**Regras:** a mesa contra a bomba. Os fios são repartidos, e cada um vê só os seus, em ordem crescente; os outros veem as costas, na mesma ordem. O vermelho vale um número quebrado (3,5) e fica entre os vizinhos. Na vez, a pessoa escolhe um número seu e aponta um fio de alguém. Acertou, os dois são cortados e ficam à vista. Errou, o detonador anda 1 e o fio apontado mostra o número. Apontou vermelho, explode. Quem tem na mão todos os que faltam de um número corta sozinho. Quem só tem vermelho passa. O detonador aguenta o número de pessoas menos 1. Começa com uma dica: cada um mostra um fio à escolha. Vitória: 3 pontos para todos e oferta do próximo nível; derrota: 0 para todos.

- [ ] **Step 1: Escrever os testes**

```js
test('ninguém recebe o número de um fio fechado de outra pessoa', …);
test('acertar corta os dois; errar anda o detonador e mostra o fio', …);
test('apontar vermelho explode na hora', …);
test('corta sozinho só se tiver todos os que faltam', …);
test('só com vermelho, ou sem fio, a vez passa', …);
test('com 7 pessoas, avisa que vai até 6', …);
test('dá para ganhar: 300 partidas de quem joga olhando tudo, nível 6, todas vencidas', …);
```

- [ ] **Step 2: Implementar.** Run: `npm test`. Expected: PASS.
- [ ] **Step 3: Commit** `git commit -m "Corte o Fio: a mesa inteira contra a bomba, em seis níveis"`

---

### Task 7: Quiz do Casarão

**Files:** Create `acervo/quiz.txt`, `acervo/quiz.js`, `jogos/quiz.js`, `public/jogos/quiz.js`, `testes/quiz.test.js`. Aba `misterio`. Tutorial: 4 cenas. Mínimo 3.

**Interfaces:** `PERGUNTAS: [{ q, v, m: [t, t, t], fonte, adult? }]`; fases `qui_pergunta` (20 s), `qui_certa`, `qui_prova` (20 s), `qui_prova_fim`, `qui_corredor` (15 s) e `qui_fim`; ações `qui_resp { v, n }`, `qui_prova { v }` e `qui_marca { l }`. Cenário e personagens: `public/elenco.js`.

**Regras:** oito perguntas de quatro opções. Quem errou ou não respondeu vai para uma prova; se todos acertaram, vem a próxima. Quem perde a prova vira fantasma e continua respondendo.
- **Taças:** 4 taças, 2 envenenadas. **Sombras:** escolha um número de 1 a 5; quem repetir o de outra pessoa perde (sozinho na prova, perde se for igual ao do jogo). **Retratos:** decore 5 retratos em 5 s e toque na ordem.
- **Corredor final:** 8 casas. Vivo começa na 3, fantasma na 0. Cada rodada traz um tema e três itens para marcar certo ou errado; anda 1 por acerto. Quem chega primeiro vence; empate, o vivo ganha do fantasma e, entre iguais, quem respondeu antes.
- Pontos: 1 por pergunta certa, 5 para quem escapa. Fantasma que escapa leva 5 também.

- [ ] **Step 1: Escrever o conteúdo:** 300 perguntas e 60 temas do corredor com 6 itens cada, com fonte na linha. Três opções erradas que pareçam verdade.
- [ ] **Step 2: Escrever os testes**

```js
test('300 perguntas com fonte, 4 opções diferentes, sem repetir', …);
test('a certa não vai na visão antes da hora, e a ordem das opções varia', …);
test('todos acertaram: sem prova', …);
test('cada prova derruba quem deve', …);       // uma por tipo
test('todos fantasmas: o corredor acontece e alguém vence', …);
test('o corredor acaba em até 12 rodadas', …); // 200 partidas ao acaso; na 12ª, vence quem está mais longe
```

- [ ] **Step 3: Implementar.** Run: `npm test`. Expected: PASS.
- [ ] **Step 4: Commit** `git commit -m "Quiz do Casarão: errou, tem prova; morreu, ainda dá para fugir"`

---

### Task 8: Dublagem

**Files:** Create `jogos/dublagem.js`, `public/jogos/dublagem.js`, `testes/dublagem.test.js`. Modify `server.js` (`backup`, `save`, `restore`: o campo `audios` fica fora do disco e da cópia, como `pics`). Aba `palco`. Tutorial: 4 cenas. Mínimo 3.

**Interfaces:** fases `dub_grava` (120 s), `dub_passa`, `dub_vota` e `dub_fim`; ações `dub_som { k: 0..2, tipo, d }`, com `d` em base64, e `dub_vota { id }`; mensagem `audios { ids }`, no mesmo caminho de `pics`, para cada som viajar uma vez por celular.

**Regras:** todos dublam a mesma cena, que tem três momentos ("a porta range", "o pato se assusta", "o bolo cai"). Cada um grava três sons de até 3 s, ouve e refaz. Até 8 pessoas, cada uma faz uma versão; acima disso, duplas ou trios dividem os momentos, até 8 versões. As versões tocam uma a uma no aparelho de quem comanda, ou na TV, com a cena animada. Todos votam na melhor, menos na própria: 1 ponto por voto e mais 2 para a vencedora.

**Decisões:** `MediaRecorder` em `audio/webm;codecs=opus`, ou `audio/mp4` no iPhone, a 24 kbps; no máximo 60 KB por som, recusado no servidor acima disso. O som fica só na memória e some quando a rodada acaba. O microfone é pedido só ao tocar em "Gravar", com uma frase dizendo que nada fica guardado, e é solto depois de cada gravação. Sem microfone, sem permissão ou sem https: a pessoa escolhe entre 12 sons prontos, feitos em código, e joga igual.

- [ ] **Step 1: Desenhar 12 cenas** em SVG animado, com personagens de `public/desenhos.js` e `public/elenco.js`, três momentos marcados em segundos.
- [ ] **Step 2: Escrever os testes**

```js
test('som maior que 60 KB, tipo estranho ou base64 inválido é recusado', …);
test('os áudios não vão para o arquivo de salas nem para a cópia dos celulares', …);
test('os áudios somem quando a rodada acaba', …);
test('9 pessoas: 5 versões, todos participam', …);
test('ninguém vota na própria versão, nem na da sua dupla', …);
test('servidor reiniciou no meio: volta para a sala com aviso', …);
```

- [ ] **Step 3: Implementar.** Run: `npm test`. Expected: PASS.
- [ ] **Step 4: Conferir em aparelhos de verdade,** um Android e um iPhone, no site com https: gravar, ouvir, refazer, negar a permissão. O usuário faz este passo; não dar por pronto sem ele.
- [ ] **Step 5: Commit** `git commit -m "Dublagem: a mesa faz o som da cena"`

---

### Task 9: Fechar a parte 2

- [ ] **Step 1: Juntar o branch principal de trabalho** e resolver conflitos.
- [ ] **Step 2: Uma partida de cada jogo com bots,** no mínimo e no máximo de pessoas. Expected: nenhum erro no console, nada cortado, pódio no fim.
- [ ] **Step 3: Mesa de agentes** joga os oito e os dois modos. Média abaixo de 7 volta com a lista do que faltou.
- [ ] **Step 4: Abas:** com 13 jogos a mais, nenhuma aba passa de 14. Se passar, propor ao usuário uma aba "Cartas e sorte" (Só Mais Uma, Fila do Boi, Corrida de Cavalinho, Golpe de Estado).
- [ ] **Step 5:** `npm test`, `LEIAME.md` e commit `git commit -m "Mais oito jogos e dois modos conferidos"`
