# @syntelnet/recipes

## 0.5.0

### Minor Changes

- f1da289: `Button` em espera (`loading`) fica com o foco. Antes ele recebia `disabled`, o navegador tirava o foco dele, e quem usa o teclado voltava ao começo da página. Agora recebe `aria-disabled` e barra o clique, o Enter, o espaço e o envio do formulário.
  
  **O que fazer:** seletor, CSS ou teste que procura o botão em espera por `:disabled` passa a procurar por `[aria-busy="true"]`. Receita própria de botão que só trata `disabled:` ganha também `aria-busy:opacity-50 aria-busy:focus-visible:opacity-100` (pela metade, o contorno do foco perde contraste). Em CSS próprio, `[aria-busy='true']:not(:focus-visible)`. Quem só usa o componente não precisa fazer nada.
  
  - `disabled` pedido pela tela continua desligando o botão. No Vue, `:disabled="false"` junto de `loading` deixava o botão ativo; não deixa mais.
  - O mesmo vale em `ButtonRoot`, `ConfirmDialog`, `FormDialog`, `FormActions`, `MessageComposer` e na troca de organização e no Sair do `AccountMenu`.
  - Com `asChild`, o link em espera também não age.
  - O cursor em cima do botão em espera volta a mostrar a cor de `hover`, mais clara pela espera: ele precisa receber o clique para não perder o foco.

## 0.4.0

### Minor Changes

- 0c6a794: `Checkbox`, `RadioGroup` e `Switch`: correções de acessibilidade e a forma aberta às identidades experimentais.
  
  Muda para todos:
  
  - **`Checkbox` parcial (`'indeterminate'`) mostra um traço.** Antes aparecia o mesmo ✓ de marcada. No Vue, ganha também a cor de marcada.
  - **No React, `Switch` é anunciado como chave** (`role="switch"`), e não como caixa de seleção. Em testes, troque
    `getByRole('checkbox')` por `getByRole('switch')`. No Vue já era assim.
  
    ```js
    screen.getByRole('checkbox', { name: 'Receber avisos' }) // antes
    screen.getByRole('switch', { name: 'Receber avisos' })   // depois
    ```
  
  - No Vue, o nome da opção em `RadioGroupItem` é só o rótulo. A descrição era lida duas vezes.
  - No React, `Checkbox` já parcial ao abrir se declara parcial ao leitor de tela, e `Checkbox` e `RadioGroup` não citam mais um rótulo que não existe.
  
  Novo no React: `ref`, `onFocus` e `onBlur` nos tipos de `Checkbox` e `Switch`, `ref` e `onBlur` em `RadioGroup`, e `className` e os outros
  atributos em `RadioGroupItem`, que antes eram descartados.
  
  Experimental: as três peças leem as receitas da identidade em uso. A opção inteira mostra o estado em atributos, e uma identidade pode fazer
  dela um cartão. As partes e os estados estão no README do `@syntelnet/recipes`.
- 0c6a794: Foco sempre visível, telas de 320 px, "menos movimento" e servidor: o que quatro conferências novas encontraram, nos dois frameworks.
  
  Muda para todos, sem trocar nada no seu código:
  
  - **Campo com erro mostra o foco.** O contorno vermelho engrossa de 2 para 4 px. No `NumberInput` e no `PinInput` nada mudava, e no tema
    escuro as duas cores eram iguais.
  - **Item cheio ou escolhido mostra o foco** em `ContentSwitcher`, `Calendar`, `IconPicker`, `SwatchPicker` e `AppMenu`. Links de `Prose`, `ListToolbar`,
    `DetailList`, `FileUpload` e `SyntelCredit` têm o contorno do Genesi também no Safari.
  - **O foco não fica atrás do cabeçalho nem do rodapé** no `AppLayout`: a página rola um pouco mais ao chegar pelo teclado.
  - **A área dos avisos rápidos não engole mais cliques.** No React, 420 px do canto da tela ficavam sem resposta mesmo sem aviso.
  - **Com "menos movimento" ligado, a animação infinita roda uma vez e para.** Antes piscava.
  - **`Tabs` e `Metric` cabem em 320 px,** sem rolar a página para o lado.
  - **`RichTextEditor`: o primeiro clique na barra funciona no Safari.** Com o texto terminando em lista, ele se perdia.
  - **No React, a linha excluída sai da `DataTable` e da `SortableList`.** Ela voltava e deslizava de novo, sem parar. Com "menos movimento" ligado, a exclusão
    derrubava a tela (`Maximum update depth exceeded`), e o mesmo acontecia em testes com jsdom.
  - **`ChartPanel` se redesenha quando a fonte da identidade chega.**
  
  No servidor (Nuxt, Next e outros, ainda experimental): `TextLink`, `Lightbox`, `DataTable`, `InfiniteTable`, `AppLayout`, `AppMenu`, `FormActions`,
  `MessageComposer` e `MotionPlayer` desenham sem `window` nem `document` e montam no navegador sem aviso. Uma janela aberta no servidor não muda mais a camada do
  pedido seguinte. A preferência guardada no navegador (menu recolhido, colunas) aparece logo depois de montar.
  
  Novo em `@syntelnet/core`: `formatDate` e `formatTime` aceitam o idioma como segundo argumento. Sem ele, vale o de `configureDates`.
  
  **Confira se você usa `MessageThread`:** as datas seguem o idioma dos textos (`messages`, no `GenesiProvider` do React, no plugin do Vue ou em `configureMessages`), como já fazia o `DatePicker`, e não o de
  `configureDates`. Quem só chamou `configureDates({ locale })` passa a ver as datas no idioma dos textos. O fuso continua em `configureDates`.
  
  ```js
  configureDates({ locale: 'en-US', timeZone })                                   // antes
  genesi({ messages: { locale: 'en-US' }, timeZone })                             // depois, no Vue
  <GenesiProvider messages={{ locale: 'en-US' }} timeZone={timeZone}>…            // depois, no React
  ```
- 0c6a794: `ChartPanel`: zero, negativo e ausente deixam de se confundir, e o gráfico sai inteiro no papel.
  
  Muda para todos:
  
  - **Série só de zeros ou de negativos é desenhada.** Antes aparecia "Nenhum registro no período". Para continuar com o aviso, passe `series`
    vazia, ou `null` em cada valor.
  
    ```js
    series: [{ name: 'Pedidos', data: [0, 0, 0] }]          // antes, o aviso; depois, o gráfico em zero
    series: [{ name: 'Pedidos', data: [null, null, null] }] // depois, o aviso
    ```
  
  - **`null`, `undefined` e valor que falta aparecem como "Sem dado"** na tabela, e não como zero. A mensagem é `chart.missing`.
  - **Com mais de cinco séries, um aviso diz quais ficaram só na tabela** (`chart.omitted`).
  - **Impresso, o gráfico é redesenhado** em cores claras, na largura da folha, sem os botões, numa folha só, com traço ou trama em cada série.
  - Dentro de uma grade, o gráfico encolhe com a janela.
  - **`Checkbox`, `RadioGroup` e `Switch` mantêm no papel o que mostra se estão ligados.** O navegador tirava o fundo, e todos pareciam desligados.
  
  Novo no `ChartPanel`: `format` (escreve cada valor), `summary` (o texto para o leitor de tela, no lugar da soma), `horizontal` (barras deitadas,
  com o valor ao lado) e `categoryLabel` (o título da primeira coluna da tabela).
  
  Novo em `@syntelnet/core`: `chart`, com os dados e a configuração do gráfico, sem importar o Chart.js; em `timeline`, `parseCurve` e a opção
  `curves` de `presence`, para a cena usar as curvas da identidade.
  
  Experimental: dentro de um `GenesiScope`, as séries têm traço, ponto ou trama também na tela, e o gráfico acompanha o tema do trecho. A
  conferência da identidade avisa quando uma cor de gráfico tem menos de 3:1 sobre o painel.
- 0c6a794: Experimental: uma identidade visual própria num trecho da página, inclusive na janela que ele abre. **Pode mudar ou sair em
  qualquer versão, sem manter o nome antigo: não use em produto.**
  
  - **Valores em dados.** `@syntelnet/tokens/experimental` confere um arquivo com cores, medidas, sombras, tempos e fontes, diz o
    que está errado e gera o CSS. `@syntelnet/tokens/experimental.css` é a folha que os trechos precisam. O formato e um exemplo
    mínimo estão em `experimental/README.md`, no pacote.
  - **Forma em receitas.** `GenesiScope`, em `@syntelnet/ui-vue/experimental` e `@syntelnet/ui-react/experimental`, recebe a
    identidade, o tema e a densidade. `Button`, `Input`, `FormField`, `Surface` e `Dialog` usam as receitas dela
    (`@syntelnet/recipes/experimental`): cor, espaço, canto, sombra, material e lado do ícone. A classe do uso vence a da identidade, que
    vence a padrão. O guia está no README do `@syntelnet/recipes`.
  - **Peças em partes.** `FieldRoot`, `FieldLabel`, `FieldDescription`, `FieldError` e `FieldCount` montam o campo em outra ordem;
    `ButtonRoot` e `ButtonSpinner` põem a espera em outro lugar. Nome, erro e foco continuam ligados.
  - **Conferência.** `@syntelnet/recipes/experimental-check` acusa receita com nome errado e lista as classes de uma identidade, para a
    organização testar as próprias preferências.
  - **Entrada neutra.** `@syntelnet/tokens/experimental/theme.css` (Tailwind 4) e `@syntelnet/tokens/experimental/tailwind`
    (Tailwind 3) trazem os nomes, sem cor, fonte nem regra global da Syntel.
  - **Troca no formato DTCG 2025.10.** `toDtcg` e `fromDtcg` cobrem um subconjunto e listam o que se perde.
  
  Quem não usa essas entradas não precisa fazer nada: as variáveis publicadas têm o mesmo nome e o mesmo valor. Muda para todos:
  
  - O tema passa a consultar `--font-text`, `--font-heading`, `--font-heading-variation`, `--font-heading-word-spacing`,
    `--curve-standard`, `--curve-entrance`, `--curve-exit` e `--duration-normal`. Sem eles, valem a Inter, a Archivo e os tempos de hoje. **Se
    o projeto já define um desses nomes para outra coisa, troque o nome no projeto**, ou o Genesi passa a usar esse valor.
  - No Tailwind 3, a janela passa a abrir e fechar com as curvas do Genesi. Antes, a classe da curva não gerava CSS e valia `ease`.
    A duração é a mesma, e no Tailwind 4 já era assim.
  - No React, os arquivos de `Button`, `Input` e `Surface` passam a levar `'use client'`, porque leem a identidade em uso. Continuam funcionando
    dentro de um componente de servidor.
  - `cn` reconhece `h-control`, `w-control`, `duration-fast`, `duration-normal`, `ease-standard`, `ease-entrance` e `ease-exit`, para a
    classe do uso continuar substituindo a da peça.

## 0.3.0

### Minor Changes

- 5a03988: O canto passa a ter um papel, e o tema de cada projeto decide o valor: `--corner-control` (botão, campo, etiqueta),
  `--corner-surface` (cartão, lista que abre) e `--corner-window` (janela), com as classes `rounded-control`,
  `rounded-surface` e `rounded-window`. No Genesi valem zero: os cantos continuam retos e nada muda para quem não os
  define. Com canto arredondado, `--field-outline: 1px` dá ao campo o contorno inteiro, no lugar da linha embaixo.

## 0.2.4

### Patch Changes

- 5548340: Os componentes do Genesi em React 19: `npm install @syntelnet/ui-react` e `@import '@syntelnet/ui-react/styles.css'`,
  depois do Tailwind 4. São as mesmas peças do Vue, com os mesmos nomes e o mesmo visual: os componentes, os padrões e
  os extras, a casca do app (`@syntelnet/ui-react/shell`), a animação explicativa (`@syntelnet/ui-react/explainer`) e o
  adaptador do Inertia (`@syntelnet/ui-react/inertia`). O comportamento vem do Ark UI, e cada história React é
  comparada, imagem por imagem, com a mesma do Vue. A documentação mostra as histórias React no mesmo menu.
  
  As regras que o Vue e o React dividem (datas, máscaras, horário de funcionamento, linha do tempo, paleta, busca, as
  medidas da animação explicativa e os textos fixos dos componentes) passam para um pacote sem framework,
  `@syntelnet/core`, que o `ui-vue` e o `ui-react` já trazem. No `ui-vue` nada muda para quem usa: os caminhos antigos
  (`@syntelnet/ui-vue/lib/date` e os demais) continuam valendo. As receitas ganham os tipos ao lado.

## 0.2.3

### Patch Changes

- Instalação em um comando e uma linha de CSS: `npm install @syntelnet/ui-vue` traz junto os tokens, as receitas, a marca, as fontes, o reka-ui, o Lucide e o VueUse, e `@import '@syntelnet/ui-vue/styles.css'`, depois do Tailwind 4, liga o tema, as fontes, os plugins e as pastas que ele precisa ler. Novas entradas: `@syntelnet/ui-vue/styles.css`, `@syntelnet/tokens/fonts.css` e `@syntelnet/recipes/source.css`.
  
  O `theme.css` do Tailwind 4 passa a carregar os mesmos plugins do preset do Tailwind 3 (campos, texto longo e as entradas e saídas das janelas) e as classes que faltavam (`prose-genesi`, `sortable-dragging`, `loading-bar` e a abertura do acordeão). Antes, com o Tailwind 4, as janelas abriam sem animação e o `Prose` ficava sem estilo.
  
  **Ação no projeto (opcional):** no Tailwind 4, troque o `@import '@syntelnet/tokens/theme.css'`, os `@source` e os `@import` das fontes por `@import '@syntelnet/ui-vue/styles.css'`. As dependências `reka-ui`, `lucide-vue-next`, `@vueuse/core`, `@syntelnet/tokens`, `@syntelnet/recipes` e as fontes podem sair do `package.json` do projeto, se ele não as usar direto.

## 0.2.2

### Patch Changes

- Os pacotes passam a sair no npm público, sem token nem `.npmrc`: `pnpm add @syntelnet/ui-vue`. Cada um ganha um README. As versões anteriores continuam no GitHub Packages, que não recebe as novas.
  
  **Ação no projeto:** tire a linha `@syntelnet:registry=https://npm.pkg.github.com` (e o token do GitHub Packages) do `.npmrc`.

## 0.2.1

### Patch Changes

- b643c21: Licença MIT em `tokens`, `recipes` e `ui-vue`. O `brand` (nome, logotipos e Brain-Red da Syntel) segue com todos os direitos reservados, com uso permitido para identificar a Syntel: veja `packages/brand/LICENSE`.

## 0.2.0

### Minor Changes

- Casca do app em `@syntelnet/ui-vue/shell`: `AppLayout` (cabeçalho, menu lateral que minimiza, conteúdo e rodapé fixo), `AppHeader`, `AppSidebar`, `AppMenu`, `AccountMenu` e `AuthLayout` (telas de entrada). Itens do menu, conta, logotipo e fundo vêm do projeto por propriedades e slots; o link é o do plugin `genesi`. Nada depende do Inertia.
  
  - `IconTile`: ícone em branco sobre um quadrado da cor de um item, da paleta do `SwatchPicker` (receita `iconTileVariants`).
  - Modelos de tela (Modelos/Telas do app): lista, detalhe, configurações, cadastro em etapas e números.
  - "(opcional)" do `FormField` e do `FieldGroup` agora vem dos textos (`common.optional`).
- Receitas de todos os componentes com variação, para o Vue e o React partirem das mesmas classes.
  
  - Novas: `fieldVariants` (e `fieldBase`, a base de todo campo), `searchFieldVariants`, `containerVariants`, `surfaceVariants`, `tagVariants`, `statusColor`, `noticeVariants`, `inlineLoadingIconVariants`, `metricGroupVariants`, `contentSwitcherItemVariants`, `proseVariants`, `dialogWidth`, `attachmentThumbnailVariants` e `codeSnippetVariants`.
  - `buttonVariants`: tamanhos `sm`, `md` (o padrão) e `lg`, e `iconOnly`. `size: 'default'` e `size: 'icon'` ainda valem nesta versão.
  - `avatarVariant` também como `avatarVariants`; tamanho `md` no lugar de `base`, que ainda vale.
  - Cantos retos em todas as receitas.
- `Tag` cresce quando o texto quebra em duas linhas, em vez de passar por cima de si mesma, e ganha `size="sm"` (20 px), para a densidade de documento.
  
  Fundamentos/Espaçamento e grade: seção Densidade, com a padrão (telas de trabalho) e a de documento (currículo, relatório, ficha), na mesma escala de 4 px.
- `Timeline`, em `@syntelnet/ui-vue/timeline`: acontecimentos em ordem, com período, título, onde, texto e etiquetas, para currículo, histórico de pedido ou marcos de projeto. No computador e no papel, o período fica numa coluna à esquerda da linha; no celular, acima do título. Cada item não se divide entre folhas, e o que ainda acontece tem a marca cheia. `size="sm"`: densidade de documento, com espaços menores e texto em 12 px. Slots `side` (o que vai na coluna ao lado, como cargo e período), `meta` (ao lado do título, como o local) e `body`. Receitas `timelineItemVariants`, `timelinePeriodVariants`, `timelineInlineVariants`, `timelineContentVariants`, `timelineTitleVariants`, `timelineSubtitleVariants`, `timelineBodyVariants`, `timelineTagsVariants` e `timelineMarkerVariants`.

### Patch Changes

- Impressão: toda tela sai no papel só com o conteúdo, no tema claro.
  
  - Regras de impressão no preset e no `tokens.css`: tema escuro volta ao claro, fundo da página branco, margens da folha, títulos presos ao texto seguinte, linhas, imagens e citações sem partir, cabeçalho da tabela em cada folha, vidro fosco sólido e animações paradas.
  - Classes `print-url` (link mostra o endereço; já vale no `TextLink` externo e no `Prose`) e `print-color-exact` (imprime a cor de fundo).
  - Casca do app, cabeçalho do site, avisos rápidos, paginação, barra da lista, ações da linha, botões de formulário, carrossel e botão de copiar somem do papel; avisos, cartões, painéis e números não se dividem entre folhas, e o `MetricGroup` mantém as colunas do computador.
  - `PrintButton`, em `@syntelnet/ui-vue/print-button`: abre a impressão do navegador e some do papel; `before` espera algo antes de abrir.
  - Página Fundamentos/Impressão.

## 0.1.0

### Minor Changes

- Receitas das variantes de `Button`, `Badge`, `Avatar`, `Sheet` e `Toast`, em funções (`cva`) que devolvem classes do Tailwind, para o Vue e o React.
