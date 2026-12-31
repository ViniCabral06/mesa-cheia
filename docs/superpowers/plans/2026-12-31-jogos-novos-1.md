# Jogos novos, parte 1: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Pôr no Mesa Cheia os cinco jogos recomendados na pesquisa: Stop (com categorias à escolha da mesa e biblioteca grande), Linha do Tempo, Palavra do Prefeito, Corrida de Cavalinho e Central de Comando.

**Architecture:** Cada jogo novo é um arquivo em `jogos/` (regras) e um em `public/jogos/` (telas). `jogos/base.js` transforma a definição de cada um na forma que `server.js` já usa, então um jogo novo passa a ser uma linha em `jogos/index.js`. O servidor continua dono dos segredos: cada celular recebe só a própria visão.

**Tech Stack:** Node 20+ (CommonJS), `ws`, `node:test`, JavaScript puro no navegador.

**Spec:** [docs/pesquisa-jogos-novos.md](../../pesquisa-jogos-novos.md) e o pedido de 31/12/2026: "implementar tudo, deixar as pessoas selecionarem categorias pro Stop, com uma boa biblioteca".

**Parte 2:** [2026-12-31-jogos-novos-2.md](2026-12-31-jogos-novos-2.md), com os outros oito jogos e os dois modos. Depende só da Tarefa 1 daqui (e, no Na Lata, da biblioteca da Tarefa 2).

## Global Constraints

- Tudo que aparece na tela, nomes de teste e comentários em português do Brasil. Nada de nome, arte ou texto de jogo de terceiros.
- Nenhuma dependência nova no `package.json`. `engines` continua `node >=20`.
- Estilo da casa: funções curtas, nomes em português, comentário só onde a razão não é óbvia.
- Segredo nunca sai do servidor: `view` só devolve o que aquela pessoa pode ver, e quem está de fora (`x.ids` sem ela) recebe o mesmo que a mesa toda.
- `prefers-reduced-motion` vale para toda animação nova (`calm.matches`).
- Conferir telas em 375 x 812 e 375 x 667, com 3, 8 e 20 pessoas.
- Todo `kind` novo só tem letras minúsculas, até 16 (`memoria.js` recusa o resto).
- Conteúdo passa por escritor, juiz e mesa de agentes que joga e dá nota de 1 a 10. Conhecimento geral: nem óbvio, nem específico demais. Entra o que tiver média 7 ou mais. Linha com `+ ` some quando o grupo Crianças está marcado.
- Outra sessão trabalha em `feat/melhorias`, na mesma pasta. Trabalhar num worktree próprio, branch `feat/jogos-novos`, criado a partir de `feat/melhorias`. Antes da Tarefa 7, juntar `feat/melhorias` de novo. Não fazer push sem o usuário pedir. A pesquisa e os dois planos ainda não têm commit: levar os três arquivos para o worktree no primeiro commit.

## Review Focus

1. **Alguém digitando quando o Stop é gritado:** o que já estava escrito vale, não se perde (Tarefa 3).
2. **Celular que apaga a tela ou perde o sinal no meio da rodada:** ao voltar, a pessoa encontra o que tinha escrito, e a mesa não trava esperando por ela (Tarefas 3 e 6).
3. **Resposta com artigo, acento ou maiúscula diferente** ("A Ana", "água" com A, "Ônibus" com O): começa com a letra certa e agrupa com as iguais (Tarefa 3).
4. **Dois acontecimentos do mesmo ano:** qualquer ordem entre eles vale (Tarefa 4).
5. **Servidor reinicia com relógio correndo:** a fase continua e o relógio volta a andar (Tarefa 1).

## Arquivos

| Arquivo | Papel |
|---|---|
| `jogos/base.js` | Monta o módulo a partir das definições; relógio `due`/`arm` |
| `jogos/index.js` | A lista dos jogos novos |
| `jogos/iguais.js` | `raiz` e `juntas`, tirados de `turma.js` |
| `jogos/{stop,linha,prefeito,corrida,central}.js` | Regras |
| `public/jogos/{stop,linha,prefeito,corrida,central}.js` | Telas, desenhos, tutorial |
| `public/jogos.css` | Visual dos jogos novos |
| `acervo/stop.txt`, `acervo/stop.js` | Biblioteca de categorias |
| `acervo/linha.txt`, `acervo/linha.js` | Acontecimentos com ano e fonte |
| `acervo/central.txt` | Nomes dos botões da cozinha |
| `testes/jogo.js` | Roda um jogo sozinho, sem servidor |

---

### Task 1: Um lugar só para ligar um jogo

**Files:**
- Create: `jogos/base.js`, `jogos/index.js`, `jogos/iguais.js`, `testes/jogo.js`, `testes/base.test.js`, `public/jogos.css`
- Modify: `server.js` (`SKIP`, `skip`, `modOf`, `novos`, `totalRounds`, `begin`, `startRound`, `TUT`, `NEW_CFG`, `setCfg`, `attach`, `FILES`), `turma.js`, `admin_bots.js`, `public/app.js` (linhas 148, 350, 395, 474 e 842), `public/novos.js`, `public/index.html`

**Interfaces:**
- Produces, a definição de um jogo. Cada arquivo de `jogos/` exporta `(f) => def`:

```js
{
  kind, nome, min, max,            // max é opcional
  tut,                             // número de cenas do tutorial
  skip: ['fase'],                  // fases em que "Essa já saiu? Pular" vale
  timed: ['fase'], results: ['fase'], auto: ['fase'], // auto: fecha sozinha quando todos terminaram
  zera: ['campo'],                 // campos de cada pessoa que begin() volta a 0
  cfgPadrao: {}, cfg(atual, c),    // cfg devolve só as chaves deste jogo, já validadas
  rodadas(r),                      // opcional; o normal é r.cfg.rounds
  start(r, list, ids),
  close: { fase: (r) => {} },      // o que o fim do relógio e o "seguir sem esperar" fazem
  done(r, i), leave(r, pid), note(r, tried, count), pays(x),
  volta(r),                        // opcional: rodada pulada, devolve a vez
  acts: { nome(r, p, m) {} }, view(r, me), bot(r, b, acts),
}
```

- Produces, em `jogos/base.js`: `monta(defs, f): modulo`, um módulo só para todos, com `KINDS, RESULTS, MIN, TIMED, SKIP, TUT, DEF, has, start, settle, done, auto, next, arm, few, force, leave, note, volta, setCfg, rodadas, zera, PAYS, acts, view, bot`. O que a definição não traz ganha um padrão: `leave` tira a pessoa de `x.ids` e de todo objeto ou lista de `x` indexado por ela, e devolve `x.ids.length >= min`.
- Produces: `f` é o mesmo conjunto que `turma.js` recebe, mais `clamp`, `count` e `due(r, segundos)`. `due` grava `x.end`, `x.sec` e `x.k`; multiplica por `TEMPO_X`. O mínimo de 2 s que existe em `turma.js` vale **só** ao religar depois de um reinício (`arm(r, true)`), porque a Central usa prazos curtos.
- Produces, em `jogos/iguais.js`: `raiz(t): string`, `juntas([[texto, dono]]): [{ k, t, by }]`, com o corpo que hoje está em `turma.js` (que passa a importar).
- Produces, em `testes/jogo.js`: `sozinho(kind, n = 4, cfg = {}): { r, m, ids, faz(id, acao, msg), passa(), ve(id) }`. Pessoas `'a'`, `'b'`, `'c'`… `passa()` fecha a fase atual como se o tempo acabasse. `ve(id)` é a visão. `pay` soma `delta` em `score`.
- Produces, no cliente, em `public/novos.js`: `NEW_OPTIONS[kind](R)`, `NEW_SECRET[kind]()`, `NEW_SUSP` (fases com suspense) e `NEW_ESPIA` (fases em que dá para rever o papel). `app.js` consulta esses quatro antes das cadeias de `if` que já existem.

- [ ] **Step 1: Escrever os testes**

```js
test('todo jogo novo está completo', () => {
  for (const d of defs) {
    assert.match(d.kind, /^[a-z]{1,16}$/);
    for (const k of ['nome', 'min', 'tut', 'results', 'start', 'close', 'done', 'acts', 'view', 'bot']) assert.ok(d[k], `${d.kind}: falta ${k}`);
    const js = fs.readFileSync(`public/jogos/${d.kind}.js`, 'utf8');
    for (const f of [...Object.keys(d.close), ...d.results]) assert.ok(js.includes(f), `${d.kind}: a tela ${f} não existe`);
  }
});
test('nenhuma fase nem ação repete nome entre módulos', …); // um Set para as fases, outro para as chaves de acts
test('juntas une "As coxinhas" e "coxinha", e guarda a grafia com acento', …);
test('depois de reiniciar, o relógio dá pelo menos 2 s; no meio do jogo, respeita prazo curto', …);
test('com gente de menos ou de mais, avisa', …); // 'X precisa de pelo menos N pessoas.' e 'X vai até N pessoas.'
test('Maria Vai com as Outras continua igual', …); // pelo abre(): 4 pessoas respondem, 3 iguais; as 3 ganham 2
```

- [ ] **Step 2: Rodar e ver falhar.** Run: `npm test`. Expected: FAIL com "Cannot find module '../jogos'".

- [ ] **Step 3: Implementar.** `jogos/index.js` começa vazio (`module.exports = []`). Em `server.js`, os módulos passam para uma lista, `MODS = [antes, times, zoeira, festa, contatinho, turma, golpe, jogos]`, de onde saem `modOf`, `novos` e a busca por `few`. Se a Tarefa 7 do plano de melhorias já tiver entrado, `minimoDe` também lê `MODS`. `FILES` ganha uma entrada por arquivo de `public/jogos/`, lida da pasta ao subir.

- [ ] **Step 4: Rodar.** Run: `npm test`. Expected: PASS, com os testes que já existiam.

- [ ] **Step 5: Commit** `git commit -m "Jogo novo passa a ser ligado em um lugar só"`

---

### Task 2: Stop: biblioteca e escolha das categorias

**Files:**
- Create: `acervo/stop.txt`, `acervo/stop.js`, `testes/stop.test.js`, `jogos/stop.js` (só `cfg` e a fase de escolha), `public/jogos/stop.js`
- Modify: `jogos/index.js`, `public/index.html`

**Interfaces:**
- Produces, em `acervo/stop.js`: `GRUPOS: [{ k, nome, l: [{ t, adult? }] }]`, `TODAS: Map<texto, item>`, `PRONTAS: { classico, zoeira, familia }` (listas de 8 textos).
- Produces, ajustes: `stopQuem: 'mesa' | 'host'` (padrão `'mesa'`), `stopCats: string[]`, `stopNossas: string[]` (até 12, 28 letras cada), `stopN: 4..12` (padrão 8), `stopLetras: 'faceis' | 'todas'`, `stopTempo: 60 | 90 | 120 | 0` (padrão 90; 0 é sem relógio).
- `kind` `stop`, com o nome "Stop!" na tela e "Adedonha" na explicação. Mínimo 3. Usa `r.cfg.rounds` (padrão 5 letras).
- Produces: fase `sto_escolhe`; ação `sto_marca { l: string[], nova?: string }`; `r.stopVale: string[]`, as categorias da partida, usada pela Tarefa 3.

**Como a mesa escolhe** (`stopQuem: 'mesa'`): antes da primeira letra, cada pessoa marca `max(2, ceil(stopN / pessoas))` categorias no próprio celular e pode inventar uma. Entram as mais marcadas; empate sai no sorteio. Se faltar, completa com o conjunto Clássico. Com `'host'`, quem comanda monta a lista em Ajustes e a partida começa direto.

- [ ] **Step 1: Escrever a biblioteca.** `acervo/stop.txt`, uma seção `## ` por grupo, uma categoria por linha. A base é esta; o escritor completa até pelo menos 150:

| Grupo | Categorias |
|---|---|
| Clássicas | Nome de pessoa, Animal, Cidade, País ou estado, Cor, Fruta, Objeto, Profissão, Comida, Marca, Carro, Filme ou série, Cantor ou banda, Time de futebol, Parte do corpo, Flor ou planta |
| Comida | Sabor de pizza, Doce, Bebida, Tempero, Legume ou verdura, Comida de festa, Sabor de sorvete, Coisa de churrasco, Coisa da geladeira, Comida de rua, Prato de almoço, Coisa de padaria |
| Casa e rua | Coisa da cozinha, Coisa do banheiro, Coisa da bolsa, Coisa da escola, Móvel, Roupa ou sapato, Ferramenta, Coisa de praia, Brinquedo, Coisa de farmácia, Parte do carro, Eletrodoméstico, Coisa de festa infantil, Material de limpeza |
| Mundo | Lugar para viajar, Capital, Lugar da cidade, Meio de transporte, Esporte, Bicho do mar, Ave, Inseto, Coisa do céu, Rua ou bairro daqui, Língua ou povo, Coisa da natureza |
| Cultura | Personagem de desenho, Herói ou vilão, Novela, Ator ou atriz, Jogador de futebol, Música, Programa de TV, Jogo ou brincadeira, Livro, Instrumento musical, Famoso da internet, Personagem histórico, Personagem de novela, Dança ou ritmo |
| Zoeira | Desculpa para faltar, Apelido de namorado, Nome de cachorro, Motivo de briga, Coisa que fede, Coisa que a vó fala, Presente ruim, Mania irritante, Coisa que dá medo, Coisa que some em casa, Banda inventada, Motivo de demissão, Coisa de rico, Coisa de pão-duro, Novela inventada, Golpe de internet, Coisa que vira meme, Motivo para chorar, Palavra que ninguém usa, Superpoder inútil |
| Da nossa mesa | Qualidade de alguém da mesa, Defeito de alguém da mesa, Mania de alguém da mesa, Apelido para alguém daqui, Assunto de almoço de família, Parente ou vizinho, Mico que alguém já pagou, Comida que alguém faz mal, Presente para quem comanda, Coisa que esta casa tem |
| Adultas (`+ `) | Coisa de motel, Nome de ex, Cantada ruim, Motivo de ressaca, Drink ou cachaça, Xingamento leve, Coisa de balada, Motivo de divórcio, Lugar para namorar, Apelido íntimo |

O juiz corta a categoria que não tiver resposta fácil em pelo menos 12 das 18 letras fáceis. A mesa de agentes joga 10 letras e dá nota.

- [ ] **Step 2: Escrever os testes**

```js
test('a biblioteca tem pelo menos 150 categorias, sem repetir, de até 28 letras', …);
test('Crianças marcado: nenhuma adulta aparece na visão nem entra pela ação', …);
test('cada um marca as suas, e entram as mais marcadas', () => {
  const j = sozinho('stop', 4, { stopN: 4 }); // cada um marca 2
  j.faz('a', 'sto_marca', { l: ['Animal', 'Cor'] }); j.faz('b', 'sto_marca', { l: ['Animal', 'Fruta'] });
  j.faz('c', 'sto_marca', { l: ['Animal', 'Fruta'] }); j.faz('d', 'sto_marca', { l: ['Cor', 'Doce'] });
  assert.deepEqual([...j.r.stopVale].sort(), ['Animal', 'Cor', 'Doce', 'Fruta']);
  assert.notEqual(j.r.phase, 'sto_escolhe');
});
test('ninguém marcou: entra o conjunto Clássico', …);
test('categoria inventada passa pela limpeza e não repete uma da biblioteca', …); // ' animal ' vira 'Animal'
test('modo de quem comanda pula a escolha e usa a lista dos Ajustes', …);
test('ajuste inválido é ignorado', …); // stopCats com texto fora da biblioteca, stopN 99 vira 12
```

- [ ] **Step 3: Rodar e ver falhar.** Run: `npm test`.

- [ ] **Step 4: Implementar regras e telas.** Componente `stoEstante(marcadas, max)`, usado nos Ajustes e na fase: abas com os grupos, botões de marcar (`aria-pressed`), contador "3 de 8", campo "Inventar uma". Em Ajustes, acima da estante: "Quem escolhe as categorias?" (Cada um escolhe / Eu escolho), os três conjuntos prontos e "Sortear". A escolha de quem comanda fica no celular (`store`) para a próxima noite.

- [ ] **Step 5: Rodar e conferir** a estante em 375 x 667: contador e botão "Pronto" sempre visíveis. Run: `npm test`. Expected: PASS.

- [ ] **Step 6: Commit** `git commit -m "Stop: biblioteca de categorias, e cada um escolhe as suas"`

---

### Task 3: Stop: a rodada

**Files:**
- Modify: `jogos/stop.js`, `public/jogos/stop.js`, `public/jogos.css`, `public/app.js` (`ABAS`: `palavra` e `zoeira`), `testes/stop.test.js`

**Interfaces:**
- Consumes: `r.stopVale`; `raiz`, `juntas`.
- Produces: fases `sto_letra`, `sto_escreve`, `sto_confere` e `sto_fim` (resultado); ações `sto_rasc { l }`, `sto_grita { l }`, `sto_nega { c, i }`, `sto_junta { a, b }`, `sto_segue`; `comeca(texto, letra): boolean`.

**Regras:**
- Letras fáceis: A B C D E F G I J L M N O P R S T V. "Todas" inclui H Q U X Z. K, W e Y nunca. Letra não repete na partida até acabarem.
- `sto_letra` dura 4 s, com a letra girando, e todos começam juntos. `sto_escreve` usa `stopTempo`.
- O celular manda o rascunho 400 ms depois da última tecla. Gritar Stop aceita até 1 campo vazio a cada 4 categorias (8 categorias, 2 vazios), porque toda categoria tem letra sem resposta; o que estiver escrito precisa começar com a letra. Senão, o servidor recusa: `“Banana” não começa com C.`
- Gritou: os campos travam na hora, cada celular manda o que tem, e a fase fecha quando todos mandarem ou em 3 s.
- `comeca` ignora acento, maiúscula e um artigo na frente (o, a, os, as, um, uma): "A banana" vale para B, não para A.
- Conferência, uma categoria por vez, em todos os celulares. Vazia ou com letra errada já nasce riscada. Qualquer pessoa toca em "Não vale" na resposta dos outros; mais da metade dos outros riscou, caiu. Quem comanda junta as iguais e passa para a próxima.
- Pontos por categoria: 15 se só uma pessoa teve resposta válida, 10 se ninguém repetiu a dela, 5 se repetiu, 0 se riscada. Quem gritou Stop e teve resposta riscada perde 5.
- Prenda: quem fez menos pontos na rodada.

- [ ] **Step 1: Escrever os testes**

```js
test('começa com a letra: acento, artigo e maiúscula', () => {
  for (const [t, l] of [['água', 'A'], ['Ônibus', 'O'], ['a banana', 'B'], ['A Ana', 'A'], ['  casa', 'C']]) assert.ok(comeca(t, l), t);
  assert.ok(!comeca('Banana', 'C')); assert.ok(!comeca('A banana', 'A')); assert.ok(!comeca('', 'A'));
});
test('Stop com vazios demais ou letra errada é recusado e ninguém trava', …); // 8 categorias: 2 vazios passam, 3 não
test('gritaram Stop: vale o rascunho de quem não terminou', …);      // b só mandou sto_rasc; passa(); a resposta de b está lá
test('resposta final já enviada não muda com rascunho atrasado', …);
test('15 sozinho, 10 diferente, 5 repetida, 0 riscada', …);          // 4 pessoas, 3 categorias, conferindo delta
test('"Coxinhas" e "coxinha" contam como repetida', …);
test('metade não basta para riscar; mais da metade risca', …);       // 5 pessoas: 2 de 4 não, 3 de 4 sim
test('ninguém risca a própria resposta', …);
test('quem gritou e teve resposta riscada perde 5', …);
test('antes da conferência, a visão não traz resposta dos outros', …); // JSON.stringify(ve('b')) sem o texto de a
test('quem volta no meio recebe o próprio rascunho', …);             // ve('b').meu
test('alguém sai na conferência: as respostas somem e a partida segue', …);
test('pelo servidor: partida inteira de 2 rodadas com 3 celulares', …);
```

- [ ] **Step 2: Rodar e ver falhar.** Run: `npm test`.

- [ ] **Step 3: Implementar as regras.**

- [ ] **Step 4: Implementar as telas.** Escrita: letra grande fixa no topo com o relógio, um campo por categoria, "próximo" do teclado pula para o seguinte, e o botão STOP! fixo embaixo, que acende quando já dá para gritar. Ao gritarem, a tela inteira treme com "STOP!" e o nome de quem gritou. Resultado: ficha de cada pessoa e a resposta sozinha mais rara em destaque. Tutorial com 4 cenas: escolher categorias, a letra, gritar Stop, os pontos.

- [ ] **Step 5: Jogar com bots e com o teclado aberto** (375 x 667): campo, letra e relógio visíveis com o teclado na tela. Run: `npm test`. Expected: PASS.

- [ ] **Step 6: Commit** `git commit -m "Stop: letra, grito, conferência da mesa e pontos"`

---

### Task 4: Linha do Tempo

**Files:**
- Create: `acervo/linha.txt`, `acervo/linha.js`, `jogos/linha.js`, `public/jogos/linha.js`, `testes/linha.test.js`
- Modify: `jogos/index.js`, `public/index.html`, `public/app.js` (`ABAS`: `palavra`)

**Interfaces:**
- Produces, em `acervo/linha.js`: `TEMAS: [{ k, nome }]` e `FATOS: [{ t, ano, tema, fonte, adult? }]`. No texto: `1969 = O homem pisa na Lua | endereço da fonte`.
- Produces: `kind` `linha`; ajustes `linAlvo: 5 | 7 | 10` (padrão 7) e `linTemas: string[]` (vazio é todos); fases `lin_poe`, `lin_vira` e `lin_fim`; ação `lin_poe { at, n }`, em que `at` é a posição na própria linha e `n`, o número da carta; `cabe(linha, at, ano): boolean`.

**Regras:** todos jogam ao mesmo tempo. Cada um começa com um fato sorteado, com o ano à vista. A cada carta, a mesa toda recebe o mesmo fato sem o ano e escolhe onde encaixa na própria linha, em 45 s. Revela o ano: acertou, fica com a carta; errou, a carta some. Acaba quando alguém chega ao alvo, ou em 15 cartas. Vale 1 ponto por carta certa e mais 3 para quem tiver a maior linha no fim. A partida inteira é uma rodada só (`rodadas: () => 1`). Prenda: a menor linha.

- [ ] **Step 1: Escrever o conteúdo:** pelo menos 320 fatos, 40 por tema: História, Brasil, Invenções, TV e cinema, Futebol e esporte, Música, Brinquedos e games, Comidas e marcas. Cada ano conferido em uma página citada na própria linha; data discutida ou aproximada fica de fora. Pelo menos metade depois de 1950. O texto nunca entrega o ano.

- [ ] **Step 2: Escrever os testes**

```js
test('pelo menos 320 fatos, 40 por tema, com ano e fonte, sem repetir', …);
test('nenhum texto entrega o ano', …);              // sem /\b1\d{3}\b|\b20\d{2}\b/ em t
test('cabe: entre, nas pontas e com ano igual', () => {
  const l = [{ ano: 1950 }, { ano: 1970 }, { ano: 1970 }];
  assert.ok(cabe(l, 1, 1960)); assert.ok(cabe(l, 0, 1900)); assert.ok(cabe(l, 3, 2000));
  for (const at of [1, 2, 3]) assert.ok(cabe(l, at, 1970));
  assert.ok(!cabe(l, 0, 1960));
});
test('a visão não traz o ano nem a fonte antes de virar', …);
test('quem não jogou a tempo perde a carta, e o jogo segue', …);
test('dois chegam ao alvo na mesma carta: os dois ganham o bônus', …);
test('para em 15 cartas', …);
test('toque atrasado numa carta que já passou é ignorado', …); // n diferente
```

- [ ] **Step 3: Rodar e ver falhar.** Run: `npm test`.

- [ ] **Step 4: Implementar.** Tela: a carta no topo, a linha embaixo na vertical, com um botão "Aqui" em cada vão. Tocar escolhe; "Confirmar" envia. Ao virar, o ano gira e a carta encaixa ou cai. Quem errou vê onde era. Tutorial com 3 cenas.

- [ ] **Step 5: Rodar e jogar com bots** com linha de 10 cartas em 375 x 667. Run: `npm test`. Expected: PASS.

- [ ] **Step 6: Commit** `git commit -m "Linha do Tempo: 320 fatos conferidos para encaixar na ordem"`

---

### Task 5: Palavra do Prefeito e Corrida de Cavalinho

Dois jogos pequenos, um commit para cada.

**Files:**
- Create: `jogos/prefeito.js`, `jogos/corrida.js`, `public/jogos/prefeito.js`, `public/jogos/corrida.js`, `testes/prefeito.test.js`, `testes/corrida.test.js`
- Modify: `jogos/index.js`, `public/index.html`, `public/app.js` (`ABAS`: `prefeito` em `misterio` e `palavra`; `corrida` em `zoeira`)

**Interfaces:**
- `prefeito` (mínimo 4): fases `pre_papel`, `pre_pergunta` (240 s), `pre_voto` e `pre_fim`; ações `pre_vi`, `pre_diz { v: 'sim' | 'nao' | 'talvez' | 'quente' | 'achou' }` e `pre_vota { id }`. Palavras: `QUEIMADA`, de `acervo/turma.js`.
- `corrida` (mínimo 3): fases `cor_aposta` (25 s), `cor_corre`, `cor_paga` e `cor_fim`; ações `cor_joga { tipo: 'volta' | 'final' | 'casca' | 'turbo', v }`; `anda(estado, corredor, casas): estado`, função pura.

**Regras do Prefeito:** o prefeito é público e sabe a palavra; o papel passa por todo mundo. O sabotador é secreto e também sabe. A mesa pergunta em voz alta, e o prefeito responde só pelos botões, que aparecem em todos os celulares com o placar de respostas. São no máximo 36 respostas de sim, não ou talvez. Depois, todos votam no sabotador. O sabotador é pego se for o mais votado, sem empate.

| | Sabotador pego | Sabotador escapou |
|---|---|---|
| Acharam a palavra | mesa 2, sabotador 0 | mesa 1, sabotador 2 |
| Não acharam | mesa 1, sabotador 0 | mesa 0, sabotador 3 |

**Regras da Corrida:** os cinco corredores são pessoas da mesa, sorteadas, com o próprio boneco; se faltar gente, completa com bichos da casa (Caramelo, Pato, Capivara, Galinha, Jegue). A pista tem 16 casas. Quem para em casa ocupada sobe nas costas e é carregado por quem está embaixo.
- Cada volta, todos escolhem em segredo uma jogada: apostar em quem lidera a volta, apostar no campeão (uma vez por partida), ou pôr casca de banana (−1) ou turbo (+1) numa casa vazia. Duas peças na mesma casa se anulam.
- Depois, cada corredor anda de 1 a 3, em ordem sorteada, e o celular mostra um lance por vez (1,4 s).
- Líder certo vale 3, e 5 se só você apostou nele; errado, −1. Campeão certo vale 8 na primeira volta e 2 a menos por volta seguinte, até 2; errado, −1. Cada corredor que pisa na sua peça dá 1 ponto.
- Acaba quando alguém cruza a casa 16. No topo da pilha é quem está na frente.

- [ ] **Step 1: Testes do Prefeito**

```js
test('só prefeito e sabotador recebem a palavra; ninguém mais sabe quem sabota', …);
test('só o prefeito responde', …);
test('na 36ª resposta, vai para a votação', …);        // 'quente' não conta
test('a tabela de pontos, nos quatro casos', …);
test('empate na votação: o sabotador escapa', …);
test('o prefeito ou o sabotador saiu: a rodada recomeça', …); // leave devolve false
```

- [ ] **Step 2: Implementar o Prefeito,** com 4 cenas de tutorial. `NEW_SECRET.prefeito` mostra o papel; `pre_pergunta` e `pre_voto` entram em `NEW_ESPIA`. Run: `npm test`. Expected: PASS. Commit `git commit -m "Palavra do Prefeito: perguntas de sim ou não com um sabotador na mesa"`

- [ ] **Step 3: Testes da Corrida**

```js
test('quem está embaixo carrega quem está em cima', …);  // a e b na casa 4, b em cima; a anda 2: os dois na 6, b na frente
test('quem está em cima anda sozinho', …);
test('casca volta 1 e entra por baixo da pilha; turbo avança 1 e entra por cima', …);
test('líder certo sozinho vale 5; acompanhado, 3; errado, -1', …);
test('campeão vale 8, 6, 4, 2, 2 conforme a volta', …);
test('a aposta dos outros não aparece antes de correr', …);
test('200 partidas com jogadas ao acaso terminam em até 12 voltas', …);
test('quem não escolheu não ganha nem perde', …);
```

- [ ] **Step 4: Implementar a Corrida,** com 4 cenas de tutorial. O servidor calcula a volta inteira e manda `lances: [{ c, casas, de, para, pilha }]`; o celular só anima. Com movimento reduzido, mostra o resultado direto. Run: `npm test`. Expected: PASS. Commit `git commit -m "Corrida de Cavalinho: a mesa corre, se empilha e aposta em si mesma"`

---

### Task 6: Central de Comando

**Files:**
- Create: `acervo/central.txt`, `jogos/central.js`, `public/jogos/central.js`, `testes/central.test.js`
- Modify: `jogos/index.js`, `public/index.html`, `public/app.js` (`ABAS`: `zoeira` e `times`)

**Interfaces:**
- `kind` `central` (mínimo 3): fases `cen_pronto`, `cen_joga`, `cen_nivel` (5 s) e `cen_fim`; ações `cen_ok` e `cen_mexe { c, v }`.
- Estado de cada cozinha: `{ ids, vida, nivel, feitos, meta, caiu, paineis: { [id]: [controle] }, ordens: { [id]: { c, v, t, fim } } }`. Controle: `{ id, nome, tipo: 'botao' | 'chave' | 'roda', v }`; roda vai de 0 a 5.

**Regras:** a ceia está pegando fogo. Cada celular tem 4 controles com nomes ridículos e uma ordem para gritar, que em 80% das vezes é de um controle de outra pessoa.
- Até 8 pessoas, uma cozinha só. De 9 a 16, duas; acima disso, três, com tamanhos parecidos. Elas disputam quem aguenta mais.
- Ninguém recebe ordem de um controle que já está no valor pedido, nem duas ordens iguais ao mesmo tempo.
- Prazo de cada ordem: 12 s no nível 1, 1 s a menos por nível, até 6 s. Venceu, a cozinha perde 1 de vida. Começa com 6 e ganha 1 por nível passado.
- Nível passa com 3 ordens cumpridas por pessoa. São 8 níveis. Vida zero, a cozinha cai.
- Pontos: cada pessoa ganha o nível em que a cozinha dela chegou, e mais 3 se foi a que chegou mais longe (com mais de uma cozinha).
- A sala tem um relógio só (`later`): ele sempre é marcado para o prazo mais próximo entre todas as ordens.
- Quem fica sem conexão por 5 s não recebe ordem, e os controles dela não são pedidos.

- [ ] **Step 1: Escrever o conteúdo:** pelo menos 120 nomes de controle, de até 22 letras, com o verbo da ordem: `Farofa Turbo = Ligue | Desligue`, `Fogo do Peru = Coloque em # `. Dá para gritar sem enrolar a língua, e não há dois parecidos.

- [ ] **Step 2: Escrever os testes**

```js
test('mexer no controle certo cumpre a ordem de quem gritou', …);
test('controle que ninguém pediu não muda vida nem conta', …);
test('ordem vencida tira 1 de vida e vem outra', …);
test('o relógio aponta para o prazo mais próximo', …);
test('nunca pede o valor que já está, nem controle de quem caiu', …);  // 500 ordens
test('20 pessoas: três cozinhas de 6 ou 7', …);
test('uma cozinha cai e as outras continuam', …);
test('a visão só traz o meu painel, a minha ordem e a vida de cada cozinha', …);
test('alguém sai: os controles dela somem e as ordens deles são trocadas', …);
test('cada nível cumprido em menos tempo: prazos 12, 11, 10… até 6', …);
```

- [ ] **Step 3: Rodar e ver falhar.** Run: `npm test`.

- [ ] **Step 4: Implementar.** Tela: a ordem em letras enormes no topo com a barra do prazo, vida e nível numa linha, os 4 controles embaixo com alvos de no mínimo 64 px. O controle muda no celular antes da resposta do servidor. Vida baixa, a cozinha pega fogo pelas bordas. Tutorial com 4 cenas.

- [ ] **Step 5: Medir com 20 conexões** contra o servidor local por 60 s, mexendo ao acaso. Expected: 95% das respostas em menos de 150 ms e nenhum erro no console. Se passar disso, `push` manda só para a cozinha que mudou.

- [ ] **Step 6: Commit** `git commit -m "Central de Comando: a ceia pega fogo e cada um tem os botões do outro"`

---

### Task 7: Fechar a parte 1

**Files:**
- Modify: `LEIAME.md`, `retrospectiva.js` e `public/rewind.js` (só se um jogo criar contagem nova)

- [ ] **Step 1: Juntar `feat/melhorias`** em `feat/jogos-novos` e resolver. Se a TV já tiver entrado, abrir cada resultado novo em `/tv`: nenhum erro e nenhum texto dirigido a "você".
- [ ] **Step 2: Uma partida de cada jogo com bots,** com 3 (4 no Prefeito), 8 e 20 pessoas. Expected: nenhum erro no console, nada cortado, pódio no fim.
- [ ] **Step 3: Mesa de agentes** joga os cinco e dá nota. Jogo com média abaixo de 7 volta com a lista do que faltou.
- [ ] **Step 4: `LEIAME.md`:** trocar "Para incluir um jogo" pelo caminho novo (um arquivo em `jogos/`, um em `public/jogos/`, uma linha em `jogos/index.js`, uma tag em `index.html`, uma aba) e um parágrafo curto sobre cada jogo.
- [ ] **Step 5: Rodar.** Run: `npm test`. Expected: PASS.
- [ ] **Step 6: Commit** `git commit -m "Cinco jogos novos conferidos e explicados no LEIAME"`
