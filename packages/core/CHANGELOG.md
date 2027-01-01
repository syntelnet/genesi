# @syntelnet/core

## 0.3.0

### Minor Changes

- f1da289: Idioma, fuso e lista de ícones ficam presos ao app, no plugin `genesi` e no `GenesiProvider`. Antes, o último app criado mudava a data dos outros: no servidor, um pedido em inglês trocava o formato do pedido seguinte.
  
  **O que fazer:** se o projeto passa `timeZone` ou `messages.locale` ao Genesi. **e** usa `formatDate`, `formatTime`, `formatDay` ou `todayIso` direto, essas funções soltas voltam ao padrão (pt-BR, horário de Brasília). Dentro dos componentes, troque por `const { formatDate } = useDates()`. Num app só no navegador, também serve chamar `configureDates({ timeZone, locale })` uma vez, no início. Quem usa o padrão não precisa fazer nada.
  
  - `useDates()`, novo, no Vue e no React: as mesmas funções de data, com o idioma e o fuso do app.
  - `createDates({ locale, timeZone })`, novo, em `@syntelnet/core/date`, para rotinas e servidores. `formatDate`, `formatTime` e `todayIso` aceitam o fuso como último parâmetro; `formatBytes`, o idioma.
  - Números seguem o idioma do app em `Metric`, `CountFilter`, `RankingList`, `FormField`, `MessageComposer`, `Lightbox`, `Combobox` e `Attachment`: antes, sempre no formato brasileiro.
  - No Vue, `messages` e `timeZone` aceitam um `ref`, e o dia marcado como hoje no `Calendar` é o do fuso do app, não o do navegador.
  - "Hoje", no `DatePicker`, é o dia do clique, mesmo numa tela que passou da meia-noite aberta.
  - `toast()` chamado durante a renderização no servidor não guarda mais o aviso: no React, ele aparecia na página do pedido seguinte.

## 0.2.0

### Minor Changes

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
- 6c467fa: `SortableList`: botões **Subir** e **Descer** em cada linha, para quem usa clique ou toque e não consegue arrastar (WCAG 2.5.7).
  
  Aparecem em toda lista, ao lado da alça, sem nada a mudar no seu código. Cada linha ganha 32 px à esquerda (40 px onde se toca, com a linha um pouco mais
  alta). Arrastar e as setas do teclado continuam iguais, e o Tab ainda para uma vez só por linha. Os botões não saem no papel.
  
  Os textos são `sortableList.moveUp` e `sortableList.moveDown`, funções que recebem o nome do item. Se o seu projeto está em outro idioma, traduza os dois. Em
  testes que contam os botões de uma linha, some dois.

### Patch Changes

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

## 0.1.1

### Patch Changes

- 5a03988: O canto passa a ter um papel, e o tema de cada projeto decide o valor: `--corner-control` (botão, campo, etiqueta),
  `--corner-surface` (cartão, lista que abre) e `--corner-window` (janela), com as classes `rounded-control`,
  `rounded-surface` e `rounded-window`. No Genesi valem zero: os cantos continuam retos e nada muda para quem não os
  define. Com canto arredondado, `--field-outline: 1px` dá ao campo o contorno inteiro, no lugar da linha embaixo.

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
