# Mesa Cheia

Jogos para jogar em volta da mesa, cada um no seu celular, em salas de 3 a 20 pessoas: Cidade Dorme (a partir de 4), Impostor, Nota Secreta, Quem Sou Eu?, Mais Provável, Eu Nunca, Isso ou Aquilo, Quem Disse Isso?, Ordem Secreta, Desenho sem Fio, Mata-mata, Nem que a Vaca Tussa, Mentira Deslavada, Duvido!, Bomba-Relógio, Tribunal da Mesa (a partir de 4) e os jogos de times: Agentes na Mesa, Palavra Proibida e Três Tempos (a partir de 4) e Infiltrado (a partir de 6).

Para incluir um jogo: uma entrada em `START` e as fases em `server.js`, e uma entrada em `GAMES` e as telas em `public/app.js`.

- Rodar no computador: `npm install` e `npm start`, depois abrir http://localhost:3000
- Publicar: no Render, New > Blueprint, escolher este repositório (usa o `render.yaml`)

O servidor (`server.js`) guarda os segredos; cada celular recebe só a própria visão, mais uma cópia cifrada da sala que serve para recuperar a partida se o servidor reiniciar. As telas ficam em `public/`.

Cidade Dorme tem arquivo próprio: regras em `cidade.js` e telas em `public/cidade.js`. Quem Disse Isso?, Ordem Secreta e Desenho sem Fio ficam juntos: regras em `novos.js`, telas em `public/novos.js` e conteúdo em `frases.js`. Cada frase famosa diz quem falou, os rivais possíveis, onde foi dita e se é adulta (o grupo Crianças tira as adultas). O retrato de cada famoso está em `FACES`, em `public/skins.js`. As frases foram conferidas no Wikiquote; ao incluir uma, confira a fonte. O que dá para jogar nos outros fica em `public/throws.js`.

Os jogos de times e o Mata-mata têm regras em `times.js`, telas em `public/times.js` e conteúdo em `cultura.js` (palavras, cartas proibidas, perguntas, filmes, séries). Cada time escolhe a própria cor na sala; as cores ficam em `COLORS` (servidor) e `TINTAS` (telas).

Nem que a Vaca Tussa, Mentira Deslavada, Duvido!, Bomba-Relógio e Tribunal da Mesa têm regras em `zoeira.js`, telas em `public/zoeira.js` e conteúdo em `papos.js` (perguntas com número, fatos, temas, crimes e sentenças; uma linha que começa com `+` é só para mesa sem crianças). Os fatos precisam ser verdadeiros: confira antes de incluir um.

Os bonecos (pessoas e fantasias) ficam em `public/skins.js`: cada um é uma linha com nome, seção e peças do desenho.

O modo Prendas (desligado por padrão) fica no bloco "prendas" de cada arquivo: `PAYS` diz quem paga em cada jogo e `DARES`, as prendas prontas.

Os temas prontos ficam em `temas.js`, em pacotes por tipo de grupo (Natal, Família, Crianças...). Quem comanda marca os pacotes no lobby, e eles valem para os jogos que usam temas prontos.
