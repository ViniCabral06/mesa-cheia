# Melhorias do site: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deixar o Mesa Cheia mais leve e mais interativo: carregamento rápido, instalação como aplicativo, sons, pódio arrumado, sorteio e votação do próximo jogo e, por último, modo TV.

**Architecture:** O servidor continua mandando a cada tela só o que ela pode ver. Arquivos passam a sair compactados por um módulo próprio (`arquivos.js`). Os sons são feitos em código no celular. A TV é uma conexão sem jogador, que recebe uma visão própria montada por lista do que é permitido.

**Tech Stack:** Node 20+ (CommonJS), `ws`, `node:zlib`, `node:test`, JavaScript puro no navegador, Web Audio.

**Spec:** a análise aprovada na conversa de 31/12/2026, resumida aqui:

| Pedido | Tarefa |
|---|---|
| Correções do Golpe entram antes, em commit separado | 1 |
| Carregamento leve: de cerca de 960 KB para 300 KB; quem volta quase não baixa nada | 2 |
| Instalar como aplicativo; convite com imagem no WhatsApp | 3 |
| Sons na roleta, na vez, no fim do tempo, no "Duvido!", nos arremessos e no pódio, com botão de mudo no Menu | 4 e 5 |
| Pódio no celular sem nada por cima | 6 |
| Sortear um jogo, respeitando o número de pessoas | 7 |
| Todos votam no próximo jogo | 8 |
| Joguinhos simples na sala de espera, em que qualquer um entra no meio | 8A e 8B |
| Modo TV, por último: QR code, mesa, relógio, revelações e placar, sem segredos | 9, 10 e 11 |

## Global Constraints

- Tudo que aparece na tela, nomes de teste e comentários em português do Brasil.
- Nenhuma dependência nova no `package.json`. `engines` continua `node >=20`.
- Seguir o estilo da casa: funções curtas, nomes em português, comentário só onde a razão não é óbvia.
- `prefers-reduced-motion` continua valendo para movimento. Som é controlado só pelo mudo.
- Nenhum segredo pode ir para a TV nem ser entregue por som. No Cidade Dorme, nenhum celular toca som entre o sorteio dos papéis e o fim.
- Arquivo novo em `public/` precisa entrar em `FILES`, em `server.js`, e script novo também em `public/index.html`, antes de `app.js`.
- Conferir telas em 375 x 812. A TV, em 1920 x 1080 e 1280 x 720.
- Trabalhar no branch `fix/golpe` até o fim da Tarefa 1; depois, criar `feat/melhorias` a partir dele. Não fazer push sem o usuário pedir.

## Review Focus

1. **TV aberta no mesmo navegador em que a pessoa já joga:** a sessão do jogador não pode ser apagada (Tarefa 10).
2. **Servidor reinicia com a TV ligada:** a TV volta sozinha quando a sala voltar (Tarefa 10).
3. **Ninguém votou, ou quem votou saiu:** o resultado não pode vir de voto fantasma nem travar o pódio (Tarefa 8).
4. **Navegador ou proxy que não aceita compactação:** recebe o arquivo normal, não bytes ilegíveis (Tarefa 2).
5. **Vários celulares na mesma mesa:** som da mesa sai de um aparelho só, não de dez ao mesmo tempo (Tarefas 4 e 9).

## Arquivos

| Arquivo | Papel |
|---|---|
| `arquivos.js` (novo) | Ler, compactar, guardar em memória e servir arquivos com ETag |
| `public/sons.js` (novo) | Sons, mudo e a regra de quem toca |
| `espera.js`, `public/espera.js`, `public/espera.css` (novos) | Joguinhos da sala de espera |
| `tv.js` (novo) | Monta a visão da TV, por lista do que é permitido |
| `public/tv.js`, `public/tv.css` (novos) | Telas da TV |
| `ferramentas/imagens.html`, `ferramentas/imagens.ps1` (novos) | Geram os ícones e a imagem do convite |
| `testes/` (novo) | Testes com `node:test`; `testes/mesa.js` sobe o servidor e conecta jogadores |

---

### Task 1: Base de testes e commit do Golpe

**Files:**
- Create: `testes/mesa.js`, `testes/golpe.test.js`
- Modify: `package.json` (scripts)
- Já modificados, sem commit: `golpe.js`, `server.js`, `retrospectiva.js`, `public/rewind.js`, `admin_bots.js`

**Interfaces:**
- Produces: `testes/mesa.js` exporta `abre(): Promise<{ url, entra(nome, code?): Promise<Cliente>, tv(code): Promise<Cliente> }>`. `Cliente` tem `st` (última mensagem `state`), `msgs` (todas), `code`, `manda(obj)`, `espera(fn, ms = 3000): Promise` (resolve quando `fn(cliente)` for verdadeiro; rejeita com a fase atual no texto) e `sai()`. `entra` sem `code` cria a sala.
- Os testes usam porta aleatória entre 20000 e 40000 em `process.env.PORT` e `DATA_FILE` em `os.tmpdir()`, definidos antes do `require('../server.js')`.

- [ ] **Step 1: Criar `testes/mesa.js`** com a interface acima. Em `package.json`: `"test": "node --test --test-force-exit \"testes/*.test.js\""`.

- [ ] **Step 2: Escrever `testes/golpe.test.js`**

```js
test('último vivo sai durante a queda do rival: vence quem caiu por último', () => {
  // r montado com golpe.js direto, 2 pessoas, 'a' e 'b'; b perde a última carta (et = 'queda') e a sai
  golpe.leave(r, 'a');
  assert.equal(r.phase, 'g_fim');
  assert.equal(r.r.win, 'b');
});
test('quem vence o Golpe ganha o prêmio na retrospectiva', () => {
  const { cards } = retrospectiva([{ id: 'a', key: 'a', s: { golpes: 2, pontos: 2 } }, { id: 'b', key: 'b', s: {} }], { rodadas: 2 });
  assert.deepEqual(cards.find((c) => c.k === 'golpista').ids, ['a']);
});
test('sala criada e segunda pessoa entra', async () => {
  const m = await abre(), a = await m.entra('Ana'), b = await m.entra('Beto', a.code);
  await a.espera((c) => c.st.players.length === 2);
  assert.equal(b.st.code, a.code);
});
```

- [ ] **Step 3: Rodar.** Run: `npm test`. Expected: 3 testes passam. Depois, desfazer por um instante o `|| x.mortos.at(-1)` em `golpe.js`, confirmar que o primeiro teste falha e refazer.

- [ ] **Step 4: Dois commits e o branch novo**

```bash
git add golpe.js server.js retrospectiva.js public/rewind.js admin_bots.js
git commit -m "Golpe de Estado: sempre há vencedor, prêmio na retrospectiva, bots jogam, e arquivo que falta não derruba o servidor"
git add testes package.json docs
git commit -m "Testes automáticos com node:test e plano de melhorias"
git switch -c feat/melhorias
```

---

### Task 2: Carregamento leve

**Files:**
- Create: `arquivos.js`, `testes/arquivos.test.js`
- Modify: `server.js` (bloco que serve `FILES` e a rota `/sw.js`)

**Interfaces:**
- Produces: `arquivos.js` exporta `serve(req, res, [caminho, tipo, troca?]): Promise<void>`. `troca(texto): string` é opcional e altera o conteúdo antes de compactar (a Tarefa 3 usa).

- [ ] **Step 1: Escrever os testes** (com `http.request`, para controlar os cabeçalhos)

```js
// 'pega(caminho, cabecalhos)' devolve { status, headers, corpo: Buffer }
test('compacta com brotli', async () => {
  const r = await pega('/app.js', { 'accept-encoding': 'gzip, br' });
  assert.equal(r.headers['content-encoding'], 'br');
  assert.equal(r.headers.vary, 'Accept-Encoding');
  assert.deepEqual(zlib.brotliDecompressSync(r.corpo), fs.readFileSync('public/app.js'));
});
test('usa gzip quando não há br', …);              // content-encoding 'gzip'
test('sem compactação, vai o arquivo normal', …);  // sem accept-encoding, 'identity' e 'br;q=0': sem content-encoding, bytes iguais
test('nada mudou: 304 sem corpo', …);              // repete com if-none-match = etag: 304 e corpo vazio
test('fonte não é compactada e fica 7 dias', …);   // '/text.woff2': cache-control 'max-age=604800', sem content-encoding
test('arquivo que falta vira 404 e o servidor segue', …); // serve() com caminho inexistente: 404; depois '/saude' responde 200
test('a página inteira cabe em 330 KB', …);        // soma do corpo br de todo .js e .css citado em index.html < 330 * 1024
```

- [ ] **Step 2: Rodar e ver falhar.** Run: `npm test`. Expected: FAIL em `content-encoding` e `304`.

- [ ] **Step 3: Implementar `serve`.** Decisões:
  - Guarda em memória por caminho + codificação; a entrada vale enquanto `mtimeMs` e o resultado de `troca` não mudarem. Assim, editar um arquivo em desenvolvimento continua aparecendo ao recarregar.
  - Compactação assíncrona (`promisify(zlib.brotliCompress)`, qualidade 9; `promisify(zlib.gzip)`, nível 9), só para tipos `text/`, `image/svg+xml` e `application/manifest+json`. Dois pedidos ao mesmo tempo dividem a mesma promessa.
  - `ETag`: 16 primeiros caracteres do sha1 do conteúdo, com sufixo `-br` ou `-gz` quando compactado.
  - Mantém `Cache-Control` e `X-Content-Type-Options` de hoje.

- [ ] **Step 4: Ligar em `server.js`** no lugar do `createReadStream` atual. A rota `/sw.js` continua como está (é pequena e gerada).

- [ ] **Step 5: Rodar.** Run: `npm test`. Expected: PASS.

- [ ] **Step 6: Commit** `git commit -m "Arquivos compactados e com ETag: a primeira visita baixa um terço e a volta quase nada"`

---

### Task 3: Instalar como aplicativo e convite com imagem

**Files:**
- Create: `public/manifest.webmanifest`, `public/icone-180.png`, `public/icone-192.png`, `public/icone-512.png`, `public/convite.png`, `ferramentas/imagens.html`, `ferramentas/imagens.ps1`, `testes/instalar.test.js`
- Modify: `public/index.html`, `server.js` (`FILES`)

**Interfaces:**
- Consumes: `serve(..., [caminho, tipo, troca])` da Tarefa 2.
- Produces: `{{SITE}}` em `index.html` vira `publicUrl`, sem barra no fim.

- [ ] **Step 1: Escrever os testes**

```js
test('manifesto permite instalar', async () => {
  const m = JSON.parse((await pega('/manifest.webmanifest')).corpo);
  assert.equal(m.name, 'Mesa Cheia'); assert.equal(m.start_url, '/'); assert.equal(m.display, 'standalone'); assert.equal(m.lang, 'pt-BR');
  assert.deepEqual(m.icons.map((i) => i.sizes), ['192x192', '512x512', '512x512']); // o último com purpose 'maskable'
  for (const i of m.icons) assert.equal((await pega(i.src)).headers['content-type'], 'image/png');
});
test('o convite aponta para uma imagem com endereço completo', async () => {
  const html = (await pega('/')).corpo.toString();
  assert.match(html, /property="og:image" content="https?:\/\/[^"]+\/convite\.png"/);
  assert.doesNotMatch(html, /\{\{SITE\}\}/);
  assert.ok((await pega('/convite.png')).corpo.length < 300 * 1024); // acima disso o WhatsApp pode não mostrar
});
```

- [ ] **Step 2: Rodar e ver falhar** com 404 no manifesto.

- [ ] **Step 3: Gerar as imagens.** `ferramentas/imagens.html?q=convite|icone` desenha com `icon.svg`, a fonte Bagel Fat One e as cores `#d3222a`, `#ffc83d` e `#0c2e25`. O convite (1200 x 630) traz "Mesa Cheia", "Jogos para a mesa toda, cada um no seu celular" e quatro bonecos genéricos da casa, sem fantasia de personagem conhecido. `imagens.ps1` tira as fotos com o Edge (`--headless --screenshot --window-size`). Abrir os quatro PNG e conferir: nada cortado, e o desenho do ícone dentro dos 80% centrais.

- [ ] **Step 4: Manifesto e `index.html`.** `background_color` e `theme_color` `#d3222a`, `orientation` `any`. No `<head>`: `rel="manifest"`, `rel="apple-touch-icon"` para `icone-180.png`, `og:image`, `og:image:width` 1200, `og:image:height` 630, `og:url` `{{SITE}}/` e `twitter:card` `summary_large_image`.

- [ ] **Step 5: Rodar.** Run: `npm test`. Expected: PASS.

- [ ] **Step 6: Commit** `git commit -m "Dá para instalar como aplicativo, e o convite mostra uma imagem"`

---

### Task 4: Sons: motor, mudo e quem toca

**Files:**
- Create: `public/sons.js`, `testes/sons.test.js`
- Modify: `server.js` (`view`, `FILES`), `public/index.html`, `public/app.js` (Menu, em `over()`, e ações)

**Interfaces:**
- Produces, em `public/sons.js`:
  - `som(nome, dado?)`: toca, se puder. Nunca lança erro.
  - `podeTocar(nome, { mudo, oculto, caixa, kind, phase }): boolean`, função pura, exportada com `if (typeof module !== 'undefined') module.exports = { podeTocar, SONS }`.
  - `SONS`: `{ nome: { de: 'mesa' | 'meu', toca(ctx, saida, dado) } }`.
  - `mudo(): boolean`, guardado em `store` com a chave `semSom`.
- Produces, em `server.js`: `caixa: boolean` na visão. Verdadeiro só para quem comanda (a Tarefa 9 passa isso para a TV quando houver uma).

**Regra:** som `mesa` toca só em quem tem `caixa`; som `meu` toca no próprio celular. Isso evita dez celulares fazendo o mesmo barulho.

| Nome | De | Som |
|---|---|---|
| `giro` | mesa | um estalo por salto; `dado` é a mesma lista de pausas que hoje vai para `buzz` em `startShow` |
| `revela` | mesa | duas notas subindo |
| `suspense` | mesa | rufar curto, 1,2 s |
| `podio` | mesa | fanfarra de quatro notas, até 2 s |
| `tempo` | mesa | tique seco |
| `estouro` | mesa | explosão grave com chiado |
| `duvido` | mesa | batida na mesa |
| `bloqueio` | mesa | metal curto |
| `tiro` | mesa | estampido abafado |
| `moeda` | mesa | tilintar |
| `vez` | meu | duas notas suaves |
| `pancada` | meu | "ploft" |

- [ ] **Step 1: Escrever os testes**

```js
const base = { mudo: false, oculto: false, caixa: true, kind: 'impostor', phase: 'talk' };
test('mudo e tela apagada calam tudo', …);                    // false para 'vez' e 'giro'
test('som da mesa só sai de quem é a caixa de som', …);       // giro: caixa true → true, false → false
test('som pessoal toca mesmo sem ser a caixa', …);            // vez, caixa false → true
test('Cidade Dorme fica em silêncio entre os papéis e o fim', () => {
  for (const nome of Object.keys(SONS)) for (const phase of ['reveal', 'night', 'day', 'defense', 'trial', 'verdict']) assert.equal(podeTocar(nome, { ...base, kind: 'cidade', phase }), false);
  for (const phase of ['lobby', 'ended', 'final']) assert.equal(podeTocar('podio', { ...base, kind: 'cidade', phase }), true);
});
test('nome que não existe não toca nem quebra', …);           // podeTocar('xis', base) === false
test('só quem comanda recebe caixa', …);                      // dois clientes reais: a.st.caixa true, b.st.caixa false
```

- [ ] **Step 2: Rodar e ver falhar** com "Cannot find module".

- [ ] **Step 3: Implementar.** Um `AudioContext` só, criado ou retomado no primeiro `pointerdown` e de novo a cada toque se estiver parado (o iPhone o suspende ao trocar de aplicativo). Volume geral 0,35, com `DynamicsCompressor` na saída. Tudo com osciladores e ruído, sem arquivo de áudio.

- [ ] **Step 4: Menu.** Linha igual à "Emotes da mesa": rótulo "Sons", texto menor "A mesa toca no celular de quem comanda; a sua vez, no seu", chave `data-a="sons"`. Ligar toca `vez` como amostra. Vem ligado.

- [ ] **Step 5: Rodar e ouvir.** Run: `npm test`. Expected: PASS. Depois, renderizar cada som num `OfflineAudioContext` e avaliar com a skill `earshot`: nenhum estourado, volumes parecidos, e nenhum passando de 2 s, fora o `giro`.

- [ ] **Step 6: Commit** `git commit -m "Sons feitos em código, com mudo no Menu e um aparelho só tocando pela mesa"`

---

### Task 5: Sons nos jogos

**Files:**
- Modify: `public/app.js` (`changed`, `startShow`, `startVez`), `public/throws.js` (`tossed`), `public/golpe.js` (`gdTela`, `gdFx`), `public/sons.js` (tique do relógio)
- Test: `testes/sons.test.js`

**Interfaces:**
- Consumes: `som(nome, dado?)`.
- Produces: `tiqueDe(msAntes, msAgora): boolean`, pura e exportada: verdadeiro quando a contagem cruza 5, 4, 3, 2 ou 1 segundo.

- [ ] **Step 1: Teste do tique**

```js
test('tique só ao cruzar os últimos cinco segundos', () => {
  assert.equal(tiqueDe(5200, 4950), true); assert.equal(tiqueDe(4900, 4700), false);
  assert.equal(tiqueDe(6100, 5900), false); assert.equal(tiqueDe(300, 0), false);
});
```

- [ ] **Step 2: Rodar e ver falhar.**

- [ ] **Step 3: Ligar cada som ao momento**

| Momento | Onde | Som |
|---|---|---|
| Roleta gira / para | `startShow`, junto dos dois `buzz` | `giro` com `ticks` / `revela` |
| Suspense começa / termina | `changed`, `S.suspense` | `suspense` / `revela` |
| Fase `bum` (Bomba) | `changed` | `estouro` |
| Fase `final` | `changed`, antes do `return` de `calm.matches` | `podio` |
| Minha vez | `startVez` com `c.mine`; `gdTela` quando `s.et === 'vez' && s.eu` e a etapa mudou | `vez` |
| Acertaram em mim | `tossed`, quando `m.to === S.st.me` | `pancada` |
| Golpe: `duvida`, `bloq`, `moeda`, `caiu` por morte ou golpe | `gdFx` | `duvido`, `bloqueio`, `moeda`, `tiro` |
| Relógio acabando | intervalo de 200 ms em `sons.js`, usando `restaMs()` só quando `Number.isFinite(S.st?.ms)`, fora de `prova`, `queda` e `efeito` do Golpe | `tempo` |

Na Bomba-Relógio o tempo do pavio é segredo (`light`, em `zoeira.js`): a fase `pavio` fica sempre fora do intervalo, mesmo que um dia passe a mandar `ms`.

- [ ] **Step 4: Rodar e jogar.** Run: `npm test`. Expected: PASS. No navegador, com bots: uma partida de Mais Provável e uma de Golpe, registrando as chamadas de `som`; cada momento da tabela aparece uma vez por acontecimento, sem repetir a cada `render()`.

- [ ] **Step 5: Commit** `git commit -m "Sons na roleta, na vez, no fim do tempo, no pódio, nos arremessos e no Golpe"`

---

### Task 6: Pódio sem nada por cima

**Files:**
- Modify: `public/app.js` (`final`, `hintMore`), `public/style.css` (`.final`, `.podium`), `public/times.js` (`finalT`, mesmo rodapé)

- [ ] **Step 1: Rodapé com um botão só.** "Jogar … de novo" (ou "Esperando …") fica no rodapé. "Ver a retrospectiva da noite" e "Escolher outro jogo" vão para o corpo, logo abaixo do pódio, com classe `depois`.

- [ ] **Step 2: Pódio que cabe.** Em telas de até 860 px de altura, colunas de 60, 92 e 128 px (hoje 90, 136 e 190). `#more` não aparece na fase `final`: o conteúdo cortado embaixo já mostra que há mais. `#emo` fica na faixa livre entre o pódio e o rodapé.

- [ ] **Step 3: Medir no navegador,** em 375 x 812 e 375 x 667, com 3 e com 8 pessoas, com empate e com nomes de 14 letras:

```js
const r = (q) => document.querySelector(q)?.getBoundingClientRect(), bate = (a, b) => a && b && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
[...document.querySelectorAll('.podium .col b')].some((e) => ['#emo', '#more.on', 'main:not(.bye) .cta'].some((q) => bate(e.getBoundingClientRect(), r(q))))
```

Expected: `false` nas oito combinações, sem rolar a tela.

- [ ] **Step 4: Commit** `git commit -m "Pódio cabe na tela, sem botão por cima dos pontos"`

---

### Task 7: Sortear um jogo

**Files:**
- Create: `testes/proximo.test.js`
- Modify: `server.js` (`hostActs`, `view`), `public/app.js` (`lobby`, `changed`, `startShow`, ações)

**Interfaces:**
- Produces, em `server.js`: `minimoDe(r, kind): number`, usando `MIN` de `times`, `zoeira`, `festa` e `turma`, `city.MIN` e `minGente`; `infiltrado` vale 6 com `times2` e 4 sem. `cabem(r): string[]`: jogos de `START` cujo mínimo cabe em quem está conectado (no Cidade Dorme, sem contar café com leite).
- Produces: ação `sorteia` (só quem comanda, só no lobby), que muda `r.kind` e grava `r.sorteio = { id, kind }`; `sorteio` vai na visão do lobby.
- Produces, em `app.js`: `startShow(prev, m, p = plan(prev, m))`.

- [ ] **Step 1: Escrever os testes**

```js
test('com 3 pessoas nunca sai jogo de 4 ou mais', …);  // 200 sorteios: nenhum em ['cidade','agentes','proibida','tempos','infiltrado','mimica','tribunal','maria','dupla','traco','crime','surpresa']
test('não repete o jogo que já estava escolhido', …);   // kind novo !== kind antigo em 50 sorteios seguidos
test('só quem comanda sorteia', …);                     // o convidado recebe 'error' e kind não muda
test('sozinho na sala, avisa em vez de sortear', …);    // error 'Precisa de mais gente para sortear.'
```

- [ ] **Step 2: Rodar e ver falhar.**

- [ ] **Step 3: Implementar o servidor.** O mesmo `minimoDe` passa a valer na mensagem da ação `start`, para não haver duas contas diferentes.

- [ ] **Step 4: Tela.** Na aba Jogo, acima da prateleira, botão `btn alt` "Sortear um jogo", só para quem comanda. Quando `sorteio.id` muda ao vivo, todos veem o rolo: pergunta "O que a mesa vai jogar?", nomes de jogos girando, o sorteado no fim. O gatilho fica em `changed`, antes do `return` de mesma chave. Com movimento reduzido, só um `toast` com o nome.

- [ ] **Step 5: Rodar e conferir** em duas telas ao mesmo tempo que as duas param no mesmo jogo. Run: `npm test`. Expected: PASS.

- [ ] **Step 6: Commit** `git commit -m "Sortear um jogo que caiba na mesa"`

---

### Task 8: Votar no próximo jogo

**Files:**
- Modify: `server.js` (`toFinal`, `toLobby`, `begin`, `acts`, `hostActs`, `view`), `public/app.js` (`final`, ações), `public/times.js` (`finalT`), `public/style.css`
- Test: `testes/proximo.test.js`

**Interfaces:**
- Consumes: `cabem(r)`.
- Produces: `r.prox = { ops: string[], votos: { [idJogador]: kind } }`, criado em `toFinal` e apagado em `toLobby` e `begin`. `ops` tem o jogo atual e até três de `cabem(r)`, com preferência para os que ainda não saíram na noite (`r.night.ordem`).
- Produces: ação `voto { kind }` (qualquer pessoa da sala, só em `final`; votar de novo troca) e ação `prox` (só quem comanda). Na visão de `final`: `prox: { ops, votos }`, contando só quem ainda está na sala.
- Produces, em `app.js`: `votacao(): string`, usada por `final`, `finalT` e pela TV.

- [ ] **Step 1: Escrever os testes**

```js
test('no pódio há até quatro opções, e a primeira é o jogo que acabou', …);
test('voto troca, e kind fora das opções é ignorado', …);
test('vence o mais votado: vai para o lobby com ele escolhido', …); // prox → phase 'lobby', kind certo, notice.kind igual a ele
test('empate: sai um dos empatados', …);                            // 30 vezes, sempre dentro do empate
test('ninguém votou: avisa e continua no pódio', …);                // error 'Ninguém votou ainda.', phase 'final'
test('voto de quem saiu não conta', …);                             // c vota e sai; votos na visão sem c
test('convidado não fecha a votação', …);
```

- [ ] **Step 2: Rodar e ver falhar.**

- [ ] **Step 3: Implementar.** `prox` leva para o lobby em vez de começar direto, para dar tempo de ajustar. Quem comanda continua com "Jogar … de novo" e "Escolher outro jogo".

- [ ] **Step 4: Tela.** Título "O que a gente joga agora?", cartões com o desenho do jogo, o nome e os rostos de quem votou; o meu voto com `aria-pressed`. Para quem comanda, abaixo: "Ir com o mais votado", desligado sem votos. Os nomes dos jogos ficam no cliente (`GAMES`), então `prox` grava `r.notice = { id, kind }`, sem `text`, e `changed` mostra "A mesa escolheu: NOME" quando houver `notice.kind`.

- [ ] **Step 5: Rodar e repetir a medição da Tarefa 6.** Run: `npm test`. Expected: PASS, e a medição continua `false`.

- [ ] **Step 6: Commit** `git commit -m "A mesa vota no próximo jogo"`

---

### Task 8A: Joguinhos da sala de espera: base e dois jogos

Pedido do usuário em 31/12/2026: "jogo simples que as pessoas podem jogar na sala de espera e qualquer um pode entrar no meio, vários".

**Files:**
- Create: `espera.js`, `public/espera.js`, `public/espera.css`, `testes/espera.test.js`
- Modify: `server.js` (repasse da mensagem `esp`, `detach`, `begin`, `FILES`), `public/index.html`, `public/app.js` (`lobby`, `hear`, `SHEETS`)

**Regras que valem para todos os joguinhos:**
- Nenhum tem começo que a pessoa possa perder, vez nem eliminação. Quem entra joga na hora; quem sai não trava ninguém.
- Funciona com uma pessoa só e com 20.
- Pode jogar: todo mundo no lobby e, com uma partida andando, só quem chegou depois e espera a próxima (fora de `r.r.ids`). Quem foi eliminado continua assistindo ao jogo dele.
- Vários joguinhos podem estar abertos ao mesmo tempo na mesma sala, cada um com a sua turma.
- Nada soma no placar nem na retrospectiva. Cada joguinho guarda só o recorde da sala, em memória.
- Quando a partida começa, a tela do joguinho fecha sozinha para quem entrou nela.
- Quem comanda também joga, sem perder os botões do lobby: o joguinho é uma folha com "Voltar".

**Interfaces:**
- Produces, em `espera.js`: `trata(r, p, m, manda)`, `sai(r, id)`, `fecha(r, ids?)` e `JOGOS`. `manda(id, msg)` envia a um jogador. O estado fica num `Map` por código da sala, fora de `r`: não vai para a cópia da sala, não passa por `push(r)` nem por `save()`. Todo relógio usa `unref()` e para quando o último jogador sai.
- Mensagens do celular: `{ t: 'esp', do: 'entra' | 'sai' | 'joga', k, ... }`. Do servidor: `{ t: 'esp', k, ...estado }` só para quem está naquele joguinho, e `{ t: 'esp', gente: { [k]: ids[] } }` para quem pode jogar, só quando muda.
- Limite de 12 mensagens por segundo por conexão. Valor desconhecido ou fora da faixa é ignorado em silêncio.
- Cada jogo é um objeto `{ nasce(), entra(x, id), sai(x, id), joga(x, id, m), visao(x, id) }` em `JOGOS`, e uma função de tela do mesmo nome em `public/espera.js`. Um jogo novo é só mais uma entrada em cada lado.

**Os dois primeiros:**
- **`bola`, Não Deixa Cair:** a mesa contra o chão. Uma bexiga aparece num celular por vez, e a pessoa toca nela antes de cair para mandar a outra ao acaso. O tempo começa em 2,5 s e encurta até 0,9 s. Caiu: mostra quantos toques deu e quem deixou cair, e recomeça sozinha em 2 s. Sozinho, ela volta para a própria pessoa.
- **`cara`, Pega a Cara:** nove buracos, iguais em todas as telas, de onde saem os bonecos de quem está na sala. O primeiro a tocar ganha 1. De vez em quando sai o próprio boneco de quem olha: tocar nele tira 1. Placar da última rodada de 45 s, que emenda na seguinte; quem entra no meio começa com 0.

- [ ] **Step 1: Escrever os testes**

```js
test('entrar no meio: joga na hora, e quem já estava não perde nada', …);
test('sair ou perder a conexão não trava: a bola passa para outro', …);
test('sozinho funciona', …);
test('na partida, só quem chegou depois pode jogar', …);
test('a partida começa: o joguinho fecha para quem entrou nela e continua para quem ficou de fora', …);
test('dois joguinhos abertos ao mesmo tempo não se misturam', …);
test('nada muda no placar, na retrospectiva nem na cópia da sala', …);
test('último sai: nenhum relógio fica rodando', …);
test('Pega a Cara: dois tocam no mesmo boneco, só o primeiro ganha', …);
test('mensagem estranha ou em excesso é ignorada sem derrubar a sala', …);
```

- [ ] **Step 2: Rodar e ver falhar.**

- [ ] **Step 3: Implementar.** Quem cai da conexão sai do joguinho em `detach`, na hora.

- [ ] **Step 4: Tela.** Na aba Mesa do lobby, para todos, uma faixa "Enquanto espera", com um cartão por joguinho: desenho próprio, nome e os rostos de quem está jogando. O mesmo acesso para quem espera a próxima rodada. A folha do joguinho redesenha só a si mesma, não chama `render()`. Emote e arremesso ficam escondidos com ela aberta (`SHEETS`). Alvos de toque de pelo menos 56 px, sem zoom por toque duplo. Com `prefers-reduced-motion`, a bexiga mostra um anel de tempo em vez de cair. Sons: só `pancada`, no próprio celular, e nenhum enquanto a sala estiver no Cidade Dorme.

- [ ] **Step 5: Conferir no navegador**, 375 x 812 e 375 x 667, com três abas: entrar no meio, sair no meio, começar a partida com o joguinho aberto.

- [ ] **Step 6: Commit** `git commit -m "Joguinhos na sala de espera: Não Deixa Cair e Pega a Cara"`

---

### Task 8B: Mais três joguinhos

**Files:**
- Modify: `espera.js`, `public/espera.js`, `public/espera.css`, `testes/espera.test.js`

**Interfaces:**
- Consumes: `JOGOS` e as regras da Tarefa 8A.

**Jogos:**
- **`dedo`, Dedo Rápido:** a tela fica vermelha e, entre 2 e 5 s depois, verde. O celular mede o tempo do verde até o toque; o servidor aceita de 80 a 3000 ms, uma vez por rodada. Tocar antes queima a rodada. Mostra os três mais rápidos por 3 s e emenda na próxima. Quem entra no meio pega a rodada seguinte, no máximo 8 s depois.
- **`pares`, Pares da Mesa:** 20 cartas viradas, iguais em todas as telas, com os desenhos do próprio site. Qualquer um vira, sem vez: cada pessoa tem o seu par de viradas, e a carta que alguém está virando fica com o rosto dessa pessoa e ninguém mais mexe nela. Par certo fica com quem achou. Acabou: mostra quem achou mais e embaralha de novo em 4 s. Quem sai solta as cartas dele.
- **`rabisco`, Rabisco da Mesa:** uma folha só, todos desenham juntos, cada um com a cor do seu boneco. Sem ponto. Traços em coordenadas de 0 a 1, no máximo 400 na folha, saindo o mais antigo. "Folha nova" pede dois toques. Quem entra recebe o desenho como está.

- [ ] **Step 1: Escrever os testes**

```js
test('Dedo Rápido: tocar antes queima, e tempo impossível não vale', …);
test('Dedo Rápido: quem entra no meio pega a rodada seguinte', …);
test('Pares: carta que outro está virando não muda de dono', …);
test('Pares: quem sai com uma carta virada solta a carta', …);
test('Pares: a carta fechada chega ao celular sem dizer qual é', …);
test('Rabisco: quem entra vê o que já foi desenhado', …);
test('Rabisco: traço gigante ou fora da folha é cortado', …);
```

- [ ] **Step 2: Rodar e ver falhar.**

- [ ] **Step 3: Implementar e desenhar as telas**, com as mesmas conferências da Tarefa 8A.

- [ ] **Step 4: Mesa de agentes.** Regra da casa para jogo novo: um grupo de agentes joga os cinco, lê as telas e dá nota de 1 a 10 para graça, clareza sem explicação e facilidade de entrar no meio. Média abaixo de 7 volta para ajuste ou sai.

- [ ] **Step 5: Commit** `git commit -m "Mais três joguinhos de espera: Dedo Rápido, Pares da Mesa e Rabisco"`

---

### Task 9: Modo TV: servidor

**Files:**
- Create: `tv.js`, `testes/tv.test.js`
- Modify: `server.js` (`entry`, `handle`, `detach`, `push`, repasse de `toss` e `emote`, `caixa`, rota `/tv`)

**Interfaces:**
- Produces, em `tv.js`: `visaoTv(r, ferramentas): object`. Começa vazia e copia só o que está na lista:
  - Sempre: `t: 'state'`, `tv: true`, `me: ''`, `code`, `kind`, `phase`, `round`, `rounds`, `game`, `notice`, `url`, `host`, `cfg`, `players`, `caixa: true`, `rew` e, em times, `sides` e a cor de cada pessoa.
  - `vezDe`: id da pessoa da vez em `talk`, `ask`, `play` e `g_jogo`. `ms` e `tempo`: só se a visão de quem está de fora já os tiver, e nunca na fase `pavio`.
  - Fases de `RESULTS` e `final`: a visão completa de quem está de fora (um jogador fictício `{ id: '', name: '' }`), porque ali tudo já é público.
  - `g_jogo`: também a visão de fora do Golpe, em que as cartas fechadas vêm com `c: null`.
- Produces: `entry.tv(ws, { code })`; `tvs: Map<code, Set<ws>>` fora de `r`, para não ir para a cópia da sala; no máximo 4 por sala; resposta inicial `{ t: 'tv', code, ver }`.
- `caixa` de quem comanda passa a ser `!tvs.get(r.code)?.size`.

- [ ] **Step 1: Escrever os testes**

```js
test('a TV não conta como pessoa', …);               // players continua igual, host não muda
test('sala que não existe avisa', …);                // error 'Não achei essa sala. Confira as 4 letras.'
test('com a TV, o som sai dela; sem ela, volta ao celular', …);
test('a TV não manda nada', …);                      // 'start', 'voto', 'kick' e 'toss' pela TV: nada muda
test('nenhum segredo do Impostor vai para a TV', …); // de 'reveal' a 'vote', JSON.stringify(tv.msgs) não contém a palavra nem as chaves word, role, imps, clues
test('Quem Sou Eu?: a TV não mostra os personagens', …); // em 'play', sem a chave names e sem nenhum dos nomes
test('Nota Secreta: sem a nota antes da hora', …);   // sem a chave note até 'rated'
test('Cidade Dorme: de noite não vai papel nem quem morreu', …); // só chaves da lista
test('Golpe: carta fechada chega sem nome', …);      // toda carta com up false tem c null; sem pode, pux e vista
test('fase de jogo que ninguém listou só manda o básico', …); // visaoTv com phase 'inventada': chaves iguais às da lista "Sempre"
test('todo resultado aparece sem erro', …);          // com bots, uma rodada de cada jogo de START até a fase de RESULTS, com visaoTv sem lançar
```

- [ ] **Step 2: Rodar e ver falhar.**

- [ ] **Step 3: Implementar.** Se a visão de fora lançar erro, registrar com `console.error` e mandar só o básico: a TV nunca pode parar a sala. `toss` vai para a TV; `emote` também, menos no Cidade Dorme durante o jogo. `/tv` serve o mesmo `index.html`.

- [ ] **Step 4: Rodar.** Run: `npm test`. Expected: PASS.

- [ ] **Step 5: Commit** `git commit -m "Modo TV: o servidor manda só o que a mesa toda já pode ver"`

---

### Task 10: Modo TV: entrada, sala e espera

**Files:**
- Create: `public/tv.js`, `public/tv.css`
- Modify: `public/app.js` (`connect`, `hear`, `render`, `home`, `lobby`), `public/index.html`, `server.js` (`FILES`)

**Interfaces:**
- Consumes: mensagens `tv` e `state` da Tarefa 9; `votacao()` da Tarefa 8.
- Produces: `S.tv: string | null` (código da sala, ou `''` esperando o código; `null` no celular), definido por `location.pathname === '/tv'`. `telaTv(): string`, chamada por `render` quando `S.tv !== null`. `body` recebe a classe `tv`.

- [ ] **Step 1: Conexão.** Em modo TV, `connect` manda `{ t: 'tv', code }` e ignora `S.sess`. Nenhum caminho do modo TV grava ou apaga `sess`, `copy`, `heard`, `name` ou `here`. Com erro de sala, mostra a mensagem e tenta de novo a cada 5 s; com versão nova, recarrega.

- [ ] **Step 2: Telas**, em paisagem, com texto legível a 3 metros (mínimo de 28 px em 1080p):
  - Sem código: "Digite as 4 letras da sala", com o campo grande.
  - Lobby: QR code de no mínimo 380 px à esquerda, o código, o endereço, e as pessoas em volta da mesa à direita.
  - Durante o jogo: nome do jogo e rodada em cima; no centro, quem está na vez, ou "Cada um no seu celular"; o relógio, se houver; embaixo, todos os bonecos, com marca em quem já terminou.
  - Pódio: pódio grande, placar e `votacao()` sem botões.

- [ ] **Step 3: Som e tela cheia.** O navegador só libera som depois de um toque: botão "Ligar som e tela cheia", que some depois de usado. Manter a tela acesa com `awake()`.

- [ ] **Step 4: Como achar.** Na aba Mesa, para quem comanda: "Na TV ou no computador, abra **endereço/tv** e digite **CÓDIGO**". Na entrada, link "Usar esta tela como TV".

- [ ] **Step 5: Conferir no navegador** em 1920 x 1080 e 1280 x 720, com 3, 8 e 20 pessoas:
  - Nada cortado nem com barra de rolagem.
  - Com uma sessão de jogador no mesmo navegador, abrir `/tv`, fechar e voltar a `/`: a pessoa continua na sala.
  - Derrubar o servidor e subir de novo: a TV volta sozinha em até 10 s depois que um celular restaurar a sala.

- [ ] **Step 6: Commit** `git commit -m "Modo TV: sala com QR code, espera, relógio e pódio"`

---

### Task 11: Modo TV: revelações e Golpe ao vivo

**Files:**
- Modify: `public/tv.js`, `public/tv.css`, `public/golpe.js` (só onde a tela supõe que há um "eu"), `LEIAME.md`
- Test: `testes/tv.test.js`

- [ ] **Step 1: Revelações.** Nas fases de `RESULTS`, `telaTv` usa a tela que o celular já tem (`SCREENS[phase]`), dentro de uma moldura larga, com `.cta`, menu, emotes e botões escondidos por `body.tv`. Roletas, suspense, confete e retrospectiva funcionam como no celular. Se a tela lançar erro, cai na tela de espera da Tarefa 10.

- [ ] **Step 2: Golpe ao vivo.** Em `g_jogo`, `gdSala()` ocupa a tela, sem mão nem painel. Todos ficam no arco, inclusive quem comanda.

- [ ] **Step 3: Arremessos e emotes** caem no boneco certo da TV: os bonecos usam `data-a="toss"` e `data-id`, que `tossed` já procura.

- [ ] **Step 4: Passar por todos os jogos com bots,** uma rodada de cada jogo de `START`, com foto da TV no resultado em 1920 x 1080. Expected: nenhum erro no console, nada cortado, e nenhum texto dirigido a "você".

- [ ] **Step 5: `LEIAME.md`.** Quatro parágrafos curtos: `arquivos.js`, `sons.js` (com a regra mesa/meu), sorteio e votação, e modo TV (com o aviso: fase nova só aparece na TV se for resultado ou entrar na lista de `tv.js`). Citar `npm test`.

- [ ] **Step 6: Rodar tudo.** Run: `npm test`. Expected: PASS.

- [ ] **Step 7: Commit** `git commit -m "Modo TV: revelações, retrospectiva e o Golpe ao vivo"`
