# O que é conferido, e o que ainda não é

Cada proteção do Genesi., com o risco que ela cobre, o comando que a roda, onde está a evidência e até onde ela vai. O objetivo de avaliação é a WCAG
2.2 no nível AA. **Nenhuma linha desta página afirma conformidade.** Uma conferência automática encontra defeitos; não prova que eles
não existem. O que só uma pessoa decide está em [Falta uma pessoa](#falta-uma-pessoa).

## Duas perguntas diferentes

| | Regressão | Paridade |
|---|---|---|
| Pergunta | A mudança alterou o que já existia? | O React desenha o mesmo que o Vue? |
| Compara | O pull request com a main | Os dois lados da mesma revisão |
| Comando | `visual.mjs compare --base … --head … --fail` | `visual.mjs parity --vue … --react …` |
| Diferença | Reprova até alguém conferir as fotos e pôr o rótulo `mudança visual` | Reprova sempre. O rótulo não vale aqui |
| Exceção | Não há | Caso a caso, em [exceptions.mjs](../apps/docs/scripts/visual/exceptions.mjs) |

Uma mudança igual nos dois lados passa na paridade e reprova na regressão. Uma mudança só em um deles reprova nas duas.

## Em cada pull request

Workflow [Conferência](../.github/workflows/ci.yml). Os comandos com `pnpm --filter @syntelnet/docs` rodam depois de `pnpm build` e `pnpm build-storybook`.
Para o React, `--dir storybook-static/react`.

| Risco | Proteção | Comando | Evidência | Limitação |
|---|---|---|---|---|
| A peça deixa de fazer o que promete; a marcação perde nome, papel ou erro associado | Testes dos pacotes, no Vue e no React, e o contrato publicado | `pnpm test` | `packages/*/src/**/*.test.*` e `packages/*/test` | DOM simulado: não mede foco visível, tamanho nem cor |
| Uma conferência fica verde sem conferir nada | Uso, servidor, fotos e peso são testados com um defeito de propósito em cada regra. Zero casos reprova, também no axe | `… test:browser` e `node --test quality/*.test.mjs` | `apps/docs/scripts/*/*.browser-test.mjs` e `quality/size-rules.test.mjs` | Cobre as regras listadas aqui, não as que ninguém escreveu |
| Contraste, nome acessível, estrutura e tamanho de alvo (24 px) | axe com as regras A e AA, até a 2.2, em toda história, nos dois temas | `… a11y` | Artefatos `acessibilidade-*` | Página parada, no estado inicial. Só reprova o que é grave ou crítico. O axe não vê a maior parte dos critérios |
| Foco invisível, fraco ou encoberto; teclado preso; Esc que não fecha; foco perdido; página que rola para o lado em 320 px; texto que some em 200% ou com mais espaço; movimento que ignora a preferência; erro ao usar | Cada história percorrida com Tab e Shift+Tab, com foto de cada parada, e cada botão aberto e fechado | `… interaction --side vue` | Artefatos `uso-vue` e `uso-react`: cada problema, por história | Chromium, tema claro. Até 40 paradas por história. Só o primeiro nível de cada janela. Não julga se a ordem do foco faz sentido. O texto cortado é o que um bloco esconde: letra por cima de letra não é vista |
| O React e o Vue se afastam; uma história fica sem par | Paridade, pixel a pixel, sem tolerância | `… visual parity --vue … --react …` | Resumo da execução e artefato `paridade` | Tema claro, 1024 px, no estado inicial |
| Mudança visual sem querer, para quem já usa os pacotes | Regressão contra a main, com o tema publicado | `… visual compare … --fail` | Resumo e artefato `diferencas-visuais` | Tema claro, 1024 px, no estado inicial. A aparência neutra do site não é comparada com a main, só entre Vue e React |
| O site volta a mostrar uma marca: título, ícone, página, fonte, logotipo dentro de um arquivo, crédito fora do rodapé. A moldura muda um exemplo, ou um exemplo muda a página | Índice, arquivos, pedidos e texto de cada página; a mesma peça medida sozinha e dentro da página | `… site` | Saída do passo `site-publico` | Uma peça serve de amostra da herança de estilo. Não julga se o texto convence |
| Quem escolhe React encontra Vue, ou o contrário; a troca de tecnologia perde a página, a seção ou o tema; um endereço antigo não abre | Um percurso no site montado numa subpasta: entrar, escolher, buscar, ler, trocar, voltar, sem armazenamento, no celular e só com o teclado | `… navigation` | Saída do passo `navegacao`; `apps/docs/scripts/navigation.mjs` | Chromium. Button e Dialog são a amostra das páginas de peça; o pacote do outro lado é procurado em todas, no `site` |
| O que saiu do site deixa de funcionar para quem já instalou: tema, fontes, crédito, lugares guardados da casca, símbolo animado, páginas da marca | Um segundo Storybook, com o tema publicado: roteiro próprio, axe em toda história, teclado e paridade nas que o site não tem | `pnpm build-storybook:compat` e `… compat` | Trabalhos `compat-*` | Não vai para o site |
| Usar `window` no servidor; HTML que o navegador refaz; o idioma ou o estado de um pedido passar para outro | Cada história desenhada no Node, sem DOM, junto com as outras e em dois idiomas, e depois hidratada | `… server --side vue` | Saída do passo, por história | Passa pelo Vite. O `.vue` não abre direto no Node. Fusos diferentes lado a lado se conferem nos testes `isolation` dos dois pacotes |
| Uma peça fica pesada; uma biblioteca opcional, uma fonte ou a marca vem sem ninguém pedir | Projeto de fora, com os pacotes deste checkout, contra a linha de base | `node quality/size.mjs --out ~/peso` | [size.json](size.json), a linha de base | Vite e Tailwind 4. Sete casos por lado; as outras peças não têm limite |
| O exemplo não compila, os tipos quebram, o que devia dar erro passa | Os exemplos e os tutoriais instalados fora do repositório | `node examples/check.mjs --out ~/exemplos` | [examples/](../examples/README.md) | Oito peças. Os componentes Vue ainda não têm tipos |
| A documentação cita o que não existe | Páginas contra os exports, os tipos e as histórias | `… catalog --check` | Saída do passo; `apps/docs/scripts/catalog/` | Não julga se o texto é claro |
| Uma identidade vaza para a outra, no trecho ou na janela | Roteiro do Framework Playground, nos dois lados | `… playground` | `apps/docs/scripts/playground.mjs` | Só as oito peças que leem receitas |
| Um nome antigo some sem aviso, ou a saída é prometida antes da hora | O registro das depreciações contra o código | `node --test architecture/*.test.mjs` | [deprecations.json](../architecture/deprecations.json) | Não sabe quem usa cada nome fora deste repositório |

## À mão, antes de publicar

Workflow [Qualidade](../.github/workflows/quality.yml), em qualquer branch, por *Run workflow*. São as combinações caras, e não têm agenda: rode
antes de publicar e ao mexer em foco, janelas, identidade, entradas ou impressão.

| Risco | Proteção | Comando | Evidência | Limitação |
|---|---|---|---|---|
| Foco e contraste do contorno no tema escuro | O mesmo uso com o teclado | `… interaction --theme dark` | Artefatos `uso-*-dark` | A mesma do claro |
| Firefox e WebKit se comportam de outro jeito | O mesmo uso com o teclado | `… interaction --browser firefox` ou `webkit` | Artefatos `uso-*-firefox-*` e `uso-*-webkit-*` | O WebKit do Playwright não é o Safari, e aqui o Tab usa Option para passar por botões e links |
| A distribuição neutra traz marca; a publicada muda de contrato | As duas instaladas de fora, e uma terceira com uma marca plantada | `node distribution/check.mjs --out ~/ensaio` | [distribution/](../distribution/README.md) | Chromium |
| O pacote leva o que não devia, falta um arquivo ou só funciona dentro deste repositório | Uma pasta entregue, instalada em Vue e React sem acesso a ele; a atualização e a volta; um design system em pacote próprio, com npm e pnpm; catorze controles | `node distribution/candidate-check.mjs --from ~/candidato --out ~/prova` | [distribution/RELEASE.md](../distribution/RELEASE.md) | O bloqueio de leitura só existe no macOS |
| Next.js ou Nuxt param de funcionar | Um projeto de cada, instalado do candidato, com dez pedidos e uso pelo teclado | `node distribution/servers.mjs --from ~/candidato --out ~/servidores` | A mesma | Uma tela, uma versão de cada |
| Identidades fictícias, portais, densidade, Tailwind 3 e 4, entrada neutra | Quatro consumidores de fora, o mesmo roteiro | `node experiments/identity/check.mjs --out ~/ensaio` | [experiments/identity/](../experiments/identity/README.md) | Só as peças com receita |
| Uma versão antiga, que o pacote diz aceitar, não funciona | Os mesmos roteiros, com a menor versão aceita de cada biblioteca | `node experiments/identity/install.mjs --minimum --out ~/minimos`, e `check.mjs --minimum` | [Versões mínimas](../distribution/RELEASE.md#versões-mínimas) | À mão, antes de publicar. O Node mínimo não é conferido |
| O botão em espera perde o foco; a caixa parcial vai no envio; a camada aberta num escopo sai sem a identidade, ou some do leitor de tela dentro de outra janela; um app muda o idioma e o fuso do outro | As mesmas cenas nos quatro consumidores, com as duas bases | `node experiments/behavior/check.mjs --out ~/ensaio --browser webkit` | [experiments/behavior/](../experiments/behavior/README.md) | Passou no Chromium e no WebKit. O Firefox está no workflow e ainda não rodou |
| Idioma, daltonismo, cinza e papel do gráfico, da tabela e da cena | O PDF lido, e o valor comparado em cada saída | `node experiments/planning/check.mjs --out ~/ensaio` | [experiments/planning/](../experiments/planning/README.md) | A4 em pé, Chromium |
| Slides e memorando | O PDF lido, página a página | `node experiments/formats/check.mjs --out ~/ensaio` | [experiments/formats/](../experiments/formats/README.md) | Chromium |

As combinações seguem o risco, sem multiplicar tudo por tudo. O tema escuro usa as mesmas peças com outras cores, e por isso só repete o que
depende de cor. O navegador muda foco e teclado, e por isso só repete o uso. A identidade só alcança quem lê receitas.

Fora do CI, por serem de uma fase: `reference/`, que congela o que estava publicado antes do framework.

## Onde cada item foi olhado

| Item | Onde |
|---|---|
| Teclado, Escape, foco visível e não encoberto, 320 px, movimento reduzido | `interaction`, em toda história |
| Nome acessível, contraste, tamanho do alvo | `a11y`, em toda história e nos dois temas |
| Erro associado ao campo | Testes do `FormField` e de cada campo, nos dois lados: `aria-invalid` e `aria-describedby` |
| Alternativa ao arrastar | Testes da `SortableList`, nos dois lados: setas na alça, e cliques em Subir e Descer |
| Portais, também um dentro do outro | Janelas abertas pelo teclado em `interaction`; identidade na janela em `playground` e `experiments/identity`; as oito camadas, e lista dentro de janela, em `experiments/behavior` |
| Texto em 200% e espaçamento do texto | `interaction`, em toda história, nos dois lados |
| Localização | `server` desenha toda história em dois idiomas; `experiments/planning` confere o inglês na tela e no papel |
| Impressão | PDF lido em `experiments/planning` e `experiments/formats` |

## Exceções

Cada conferência tem a sua lista, e nela só entra um caso, nunca uma regra ou um componente inteiro. Todo item diz **por que** não é defeito e **quando rever**. Exceção
que não explica mais nada reprova: apague.

| Lista | Hoje |
|---|---|
| [Paridade](../apps/docs/scripts/visual/exceptions.mjs) | O botão de menos do `NumberInput` vazio, o código que o Playground mostra e as páginas que só existem no Storybook do Vue. O trecho fica escondido, e o resto da foto é comparado |
| [Uso](../apps/docs/scripts/interaction/exceptions.mjs) | O palco solto da animação, de 960 px, que não cabe em 320 px; a tela desenhada do celular na animação com a letra em 200%. No fundo atrás do vidro e na miniatura em pé, só o texto decorativo indicado pode ser cortado, e sua ausência reprova; o 404 da história em que a imagem não carrega; e, só no WebKit, o aviso de `ResizeObserver` do carrossel ao alargar a janela |
| [Servidor](../apps/docs/scripts/server/exceptions.mjs) | Quatro exemplos do `FileUpload` que desenham a imagem de teste num canvas, e o aviso de botão dentro de botão na miniatura animada do React |

Um defeito conhecido não vira exceção: ou é corrigido, ou fica em [Lacunas abertas](#lacunas-abertas).

## Peso

| Vite + Tailwind 4, em KB com gzip | JS, Vue | CSS, Vue | JS, React | CSS, React |
|---|---|---|---|---|
| Projeto vazio, só com o Tailwind | 25,6 | 1,4 | 69,1 | 1,4 |
| Mais a folha do Genesi., sem peça | 25,6 | 20,5 | 69,1 | 20,4 |
| Um botão | 40,0 | 20,5 | 83,4 | 20,4 |
| Um botão, importado da entrada geral | 40,0 | 20,5 | 83,4 | 20,4 |
| Uma tabela | 91,8 | 20,5 | 136,3 | 20,4 |
| Um gráfico | 148,1 | 20,5 | 191,8 | 20,4 |
| Um botão com a folha neutra | 40,2 | 19,5 | 83,6 | 19,3 |

O limite é o medido mais 5 %, ou 1 KB quando 5 % é menos que isso. A medida não varia, porque as versões são fixas e o Tailwind não lê o compilado dos outros casos (até a 05L lia, e os números de CSS daqui para trás são maiores por isso): a folga existe para o código crescer
um pouco sem burocracia. Biblioteca, fonte ou arquivo a mais reprova com qualquer tamanho. Para aceitar um valor novo, use `--record` e
diga no pull request o que cresceu e por quê.

- **A folha pesa mais que a peça.** São 19 KB de CSS, iguais para uma peça ou para todas: 3 são valores e fontes, 8 são as classes das receitas e 8 as das peças. Com
  o Tailwind lendo só as do botão, a folha toda teria 5,6 KB. Não há caminho público para isso: a pasta de uma peça dentro do pacote não é contrato, e uma peça usa
  classes de outras. É o custo de não ter de dizer quais peças se usa.
- **Entrada geral e entrada da peça pesam o mesmo,** nos dois. No Vue, a geral trazia 6 KB a mais e a marca, porque o pacote não dizia que importar não tem efeito.
  Prefira a da peça mesmo assim: ela não carrega o resto durante o desenvolvimento.
- **Tabela e gráfico trazem a própria biblioteca,** e só eles.
- **A folha neutra não baixa fonte nem marca.** A da Syntel baixa só o arquivo de fonte que a página usa.

## O que esta rodada encontrou

As conferências novas reprovaram o que já existia. Quase todos os defeitos eram dos dois lados. Todos os da tabela foram corrigidos.

| Conferência | Antes | Depois | O que era |
|---|---|---|---|
| Uso, Chromium claro | 97 no Vue, 88 no React | 0 e 0 | Campo com erro sem foco visível, foco atrás do cabeçalho e do rodapé, página larga demais em 320 px, área invisível dos avisos engolindo cliques |
| Uso, lendo também o console | 1 no Vue, 2 no React | 0 e 0 | No React, a linha excluída de `DataTable` e `SortableList` voltava sem parar e, com "menos movimento", derrubava a tela. Nos dois, o primeiro clique na barra do editor se perdia no Safari |
| Uso, WebKit | 35 no Vue | 0 e 0 | Links sem o contorno do Genesi., porque o Safari não desenha o dele com contraste suficiente |
| Servidor | 52 no Vue, 24 no React | 0 e 0 | `window` ao montar, HTML diferente no navegador, camada presa entre pedidos, data de um idioma no pedido de outro |
| Movimento | Animação infinita piscava com "menos movimento" | Roda uma vez e para | A regra encurtava a duração e não limitava as repetições |

Três conferências que já existiam passavam sem conferir nada: `a11y` com um filtro sem histórias, `compare` com pastas vazias e `shoot` com um Storybook quebrado. Hoje as três reprovam.

## Lacunas abertas

Em ordem de risco. A primeira é um defeito conhecido.

1. **O controle que se desativa ao chegar ao limite perde o foco:** a seta da última página, da última foto, do mês final. É outro caso, e não o do botão em espera, que já
   guarda o foco.
2. **A caixa parcial no Vue ainda vai no envio do formulário,** por compatibilidade, com aviso no console ([E03](../inventory/CATALOG.md#exceções)).
3. **Oito peças têm receita.** As outras não respondem à forma de uma identidade, e nenhuma conferência de identidade as alcança.
4. **O Vue não tem tipos dos componentes.** Propriedade inventada só é acusada aqui dentro, pela documentação.
5. **Da direita para a esquerda** não tem suporte nem conferência.

Fechadas na revisão depois da 06C, com o teste escrito antes: o foco do botão em espera, o fuso do módulo inteiro, o segundo nível de uma janela e o texto em 200%.
Importar o React direto no Node funciona desde a 05K; o Vue distribui `.vue`, por decisão.

## Falta uma pessoa

Nada disto foi feito, e nenhuma automação substitui. Falta definir quem responde por acessibilidade.

- **Leitor de tela:** VoiceOver com Safari e NVDA com Firefox ou Chrome, em formulário com erro, tabela, janela, aviso, gráfico e lista ordenável. O teste confere o texto que o gráfico oferece,
  mas não se alguém o entende.
- **Ordem do foco e textos:** se a sequência, os nomes e as mensagens de erro fazem sentido.
- **Toque, voz e ampliação:** celular de verdade, controle por voz, lente do sistema, alto contraste do Windows.
- **Movimento e legenda** da animação narrada: se dá para acompanhar.

Registre cada sessão com data, versão, navegador, leitor e o que falhou.

### Roteiros curtos

Cada um cabe em 15 minutos. Abra o Storybook publicado, ou `corepack pnpm storybook`. Anote o que ouviu ou fez, e não só se passou.

**Leitor de tela,** com VoiceOver e Safari, e de novo com NVDA e Firefox:

1. `Dialog`, aberto pelo botão: diz o título da janela? O que está atrás fica mudo? Esc volta ao botão?
2. `FormField` com erro: ao chegar ao campo, diz o nome, que é obrigatório e o erro, uma vez cada?
3. `Button` em espera: diz que está ocupado ou indisponível? Ao terminar, o foco continua ali?
4. `Select` dentro de uma janela: as opções são lidas, com a posição?
5. `Checkbox` parcial: diz "parcialmente marcada", ou o equivalente?
6. `ChartPanel`: dá para dizer, sem ver, qual é o maior valor?

**Celular de verdade,** um iPhone e um Android:

1. Preencher o formulário do modelo de tela: o teclado cobre o campo? A página aumenta sozinha ao focar?
2. Abrir menu, lista e janela com o polegar: algum alvo pede duas tentativas?
3. Aumentar o texto do sistema ao máximo e repetir.

**Primeira vez, quem programa:** projeto vazio e a página [Primeira tela](https://syntelnet.github.io/genesi/), sem ajuda. Anote o tempo até a tela abrir, a primeira parada e o que a
pessoa procurou e não achou.

**Primeira vez, quem desenha:** a página "Do desenho à peça". Peça para mudar o canto e a ordem de uma opção, e para dizer o que **não** dá para mudar. Anote em que palavra travou.
