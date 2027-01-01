# @syntelnet/ui-react

## 0.4.0

### Minor Changes

- f1da289: Tudo o que abre fora do lugar leva a identidade, o modo e a densidade do `GenesiScope` de onde foi aberto: `Select`, `DropdownMenu` e o submenu, `Popover`, `Tooltip`, `Sheet`, `DialogScrollContent` e o que se monta com eles (`Combobox`, `DatePicker`, `Toggletip`). Antes, só a janela comum levava: uma lista aberta num trecho escuro saía clara.
  
  - `Stepper` e `RichTextEditor` seguem o modo do escopo, não só o da página.
  - Fora de um escopo, nada muda.
- f1da289: Idioma, fuso e lista de ícones ficam presos ao app, no plugin `genesi` e no `GenesiProvider`. Antes, o último app criado mudava a data dos outros: no servidor, um pedido em inglês trocava o formato do pedido seguinte.
  
  **O que fazer:** se o projeto passa `timeZone` ou `messages.locale` ao Genesi. **e** usa `formatDate`, `formatTime`, `formatDay` ou `todayIso` direto, essas funções soltas voltam ao padrão (pt-BR, horário de Brasília). Dentro dos componentes, troque por `const { formatDate } = useDates()`. Num app só no navegador, também serve chamar `configureDates({ timeZone, locale })` uma vez, no início. Quem usa o padrão não precisa fazer nada.
  
  - `useDates()`, novo, no Vue e no React: as mesmas funções de data, com o idioma e o fuso do app.
  - `createDates({ locale, timeZone })`, novo, em `@syntelnet/core/date`, para rotinas e servidores. `formatDate`, `formatTime` e `todayIso` aceitam o fuso como último parâmetro; `formatBytes`, o idioma.
  - Números seguem o idioma do app em `Metric`, `CountFilter`, `RankingList`, `FormField`, `MessageComposer`, `Lightbox`, `Combobox` e `Attachment`: antes, sempre no formato brasileiro.
  - No Vue, `messages` e `timeZone` aceitam um `ref`, e o dia marcado como hoje no `Calendar` é o do fuso do app, não o do navegador.
  - "Hoje", no `DatePicker`, é o dia do clique, mesmo numa tela que passou da meia-noite aberta.
  - `toast()` chamado durante a renderização no servidor não guarda mais o aviso: no React, ele aparecia na página do pedido seguinte.
- f1da289: `Button` em espera (`loading`) fica com o foco. Antes ele recebia `disabled`, o navegador tirava o foco dele, e quem usa o teclado voltava ao começo da página. Agora recebe `aria-disabled` e barra o clique, o Enter, o espaço e o envio do formulário.
  
  **O que fazer:** seletor, CSS ou teste que procura o botão em espera por `:disabled` passa a procurar por `[aria-busy="true"]`. Receita própria de botão que só trata `disabled:` ganha também `aria-busy:opacity-50 aria-busy:focus-visible:opacity-100` (pela metade, o contorno do foco perde contraste). Em CSS próprio, `[aria-busy='true']:not(:focus-visible)`. Quem só usa o componente não precisa fazer nada.
  
  - `disabled` pedido pela tela continua desligando o botão. No Vue, `:disabled="false"` junto de `loading` deixava o botão ativo; não deixa mais.
  - O mesmo vale em `ButtonRoot`, `ConfirmDialog`, `FormDialog`, `FormActions`, `MessageComposer` e na troca de organização e no Sair do `AccountMenu`.
  - Com `asChild`, o link em espera também não age.
  - O cursor em cima do botão em espera volta a mostrar a cor de `hover`, mais clara pela espera: ele precisa receber o clique para não perder o foco.

### Patch Changes

- Updated dependencies [f1da289]
- Updated dependencies [f1da289]
  - @syntelnet/core@0.3.0
  - @syntelnet/recipes@0.5.0

## 0.3.0

### Minor Changes

- 0c6a794: `AppLayout` aceita a assinatura do projeto no rodapé, à direita: `#brand` no Vue e `brand` no React, com o mesmo nome do
  `AuthLayout`. Com ela, o crédito de `credit` não aparece. Quem usa `credit` não precisa mudar nada.
  
  Muda para todos: no `AuthLayout`, um lugar preenchido com nada (um `v-if` falso, um texto vazio, uma lista vazia) não deixa mais
  uma faixa ou caixa vazia.
  
  As entradas, os nomes e o visual continuam os mesmos, inclusive `SyntelCredit`, `BrainRed`, as fontes e o tema. Por dentro, as peças foram
  separadas da marca, para o Genesi poder ser distribuído também sem ela. Essa outra distribuição ainda não está publicada.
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
- 6c467fa: `SortableList`: botões **Subir** e **Descer** em cada linha, para quem usa clique ou toque e não consegue arrastar (WCAG 2.5.7).
  
  Aparecem em toda lista, ao lado da alça, sem nada a mudar no seu código. Cada linha ganha 32 px à esquerda (40 px onde se toca, com a linha um pouco mais
  alta). Arrastar e as setas do teclado continuam iguais, e o Tab ainda para uma vez só por linha. Os botões não saem no papel.
  
  Os textos são `sortableList.moveUp` e `sortableList.moveDown`, funções que recebem o nome do item. Se o seu projeto está em outro idioma, traduza os dois. Em
  testes que contam os botões de uma linha, some dois.

### Patch Changes

- 0c6a794: O editor mostra o que faz cada propriedade do `FormDialog` e, no Vue, o que `toast()` recebe. O README do React diz que o adaptador do Inertia pede também
  `@tanstack/react-table`. Nada muda no comportamento.
- 49bc343: No React, os arquivos do pacote abrem direto no Node, sem empacotador, e os tipos funcionam com `moduleResolution: "NodeNext"`. Antes, o Node recusava toda entrada, e o
  TypeScript acusava os imports internos. Com Vite, Next.js e outros empacotadores nada muda.
  
  No Vue, o README passa a dizer o que o Nuxt precisa: `build: { transpile: ['@syntelnet/ui-vue'] }`. Sem isso, o projeto compila e o servidor responde 500.
- Updated dependencies [0c6a794]
- Updated dependencies [0c6a794]
- Updated dependencies [0c6a794]
- Updated dependencies [0c6a794]
- Updated dependencies [6c467fa]
  - @syntelnet/recipes@0.4.0
  - @syntelnet/core@0.2.0
  - @syntelnet/tokens@0.5.0

## 0.2.1

### Patch Changes

- daa2ebb: `Accordion` responde ao clique e às setas também quando o botão já tinha o foco antes de o JavaScript carregar, e ao clique
  que chega sem foco (leitor de tela, automação). Antes, a pergunta não abria.

## 0.2.0

### Minor Changes

- 5a03988: O canto passa a ter um papel, e o tema de cada projeto decide o valor: `--corner-control` (botão, campo, etiqueta),
  `--corner-surface` (cartão, lista que abre) e `--corner-window` (janela), com as classes `rounded-control`,
  `rounded-surface` e `rounded-window`. No Genesi valem zero: os cantos continuam retos e nada muda para quem não os
  define. Com canto arredondado, `--field-outline: 1px` dá ao campo o contorno inteiro, no lugar da linha embaixo.
- 95e5cf3: `SiteHeader` recebe o fundo da marca (gradiente, textura) na barra e no painel do menu: `surfaceClassName` no React,
  `surfaceClass` no Vue. Entre 1024 e 1280 px, os itens do menu ficam mais próximos, para caber um menu maior em notebook.
- d1fde2d: `Pagination` sem `total` nem `perPage` mostra só as páginas, para a lista que não divulga quantos itens tem.

### Patch Changes

- 4298073: `Select` e `Combobox` dentro do `FormField` abrem presos ao campo. O `id` que o `FormField` dá ao botão escondia o botão da
  lista, e ela abria fora da tela. O `Popover` ganha `ids`, para o botão que tem `id` próprio.
- Updated dependencies [5a03988]
  - @syntelnet/tokens@0.4.0
  - @syntelnet/recipes@0.3.0
  - @syntelnet/core@0.1.1

## 0.1.2

### Patch Changes

- cc0465c: Circuitos do Brain-Red desenhados como num circuito impresso, para o símbolo grande. Nenhuma trilha cruza ou encosta
  em outra: duas do lado direito se cruzavam e duas do lado esquerdo corriam coladas, e um teste agora confere a folga.
  A ponta de cada trilha é um anel vazado (o pad), na proporção dos nós do próprio cérebro, alinhado ao fio, que chega
  pela borda sem entrar no furo. O anel aparece também com o símbolo parado e acende quando a faísca chega. Cada
  trilha ganha `pad`, o centro do anel, e o desenho exporta `PAD_RADIUS` e `PAD_WIDTH`.
- Updated dependencies [cc0465c]
  - @syntelnet/brand@0.4.0

## 0.1.1

### Patch Changes

- 489c016: `Switch` ligado no tema escuro: a bolinha passa a usar `primary-foreground`, a cor feita para ficar sobre o `primary`.
  Antes ela era sempre branca e, no escuro, o trilho também é claro, e a chave ficava toda branca. No tema claro, e em
  temas com o `primary` escuro, nada muda.

## 0.1.0

### Minor Changes

- 5548340: Os componentes do Genesi em React 19: `npm install @syntelnet/ui-react` e `@import '@syntelnet/ui-react/styles.css'`,
  depois do Tailwind 4. São as mesmas peças do Vue, com os mesmos nomes e o mesmo visual: os componentes, os padrões e
  os extras, a casca do app (`@syntelnet/ui-react/shell`), a animação explicativa (`@syntelnet/ui-react/explainer`) e o
  adaptador do Inertia (`@syntelnet/ui-react/inertia`). O comportamento vem do Ark UI, e cada história React é
  comparada, imagem por imagem, com a mesma do Vue. A documentação mostra as histórias React no mesmo menu.
  
  As regras que o Vue e o React dividem (datas, máscaras, horário de funcionamento, linha do tempo, paleta, busca, as
  medidas da animação explicativa e os textos fixos dos componentes) passam para um pacote sem framework,
  `@syntelnet/core`, que o `ui-vue` e o `ui-react` já trazem. No `ui-vue` nada muda para quem usa: os caminhos antigos
  (`@syntelnet/ui-vue/lib/date` e os demais) continuam valendo. As receitas ganham os tipos ao lado.

### Patch Changes

- Updated dependencies [5548340]
  - @syntelnet/core@0.1.0
  - @syntelnet/recipes@0.2.4
