# @syntelnet/ui-vue

## 0.7.0

### Minor Changes

- f1da289: `Checkbox` parcial num formulário enviado pelo navegador: `:submit-partial="false"` adota a regra do React, em que a caixa parcial com `name` só vai no envio, e só satisfaz `required`, depois de confirmada.
  
  **Nada muda sem essa propriedade:** a parcial continua indo, como se marcada, com um aviso no console. Quem envia por `v-model` não é afetado. Diga `"true"` para manter a regra de hoje sem aviso; numa versão futura, anunciada no CHANGELOG, `false` passa a ser o padrão.
  
  - Limpar o formulário (`reset`) volta a caixa ao estado de abertura. Antes, ela continuava marcada na tela, e o formulário já não a enviava.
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

- f1da289: Importar pela entrada geral (`import { Button } from '@syntelnet/ui-vue'`) pesa o mesmo que pela entrada da peça: eram 6 KB a mais, com gzip, e a marca vinha junto. O pacote passa a dizer que importar um arquivo dele não tem efeito por si, como o do React já dizia. Não há nada a fazer.
- Updated dependencies [f1da289]
- Updated dependencies [f1da289]
  - @syntelnet/core@0.3.0
  - @syntelnet/recipes@0.5.0

## 0.6.0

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

- 7462b24: O aviso de nome antigo no console diz o que usar e não promete mais que o nome "sai na próxima versão". Desde a 0.3.0 ele dizia isso, e nenhum
  nome saiu. Todos continuam aceitos, e a versão em que um deles sair será anunciada aqui antes.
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

## 0.5.0

### Minor Changes

- 5a03988: O canto passa a ter um papel, e o tema de cada projeto decide o valor: `--corner-control` (botão, campo, etiqueta),
  `--corner-surface` (cartão, lista que abre) e `--corner-window` (janela), com as classes `rounded-control`,
  `rounded-surface` e `rounded-window`. No Genesi valem zero: os cantos continuam retos e nada muda para quem não os
  define. Com canto arredondado, `--field-outline: 1px` dá ao campo o contorno inteiro, no lugar da linha embaixo.
- 95e5cf3: `SiteHeader` recebe o fundo da marca (gradiente, textura) na barra e no painel do menu: `surfaceClassName` no React,
  `surfaceClass` no Vue. Entre 1024 e 1280 px, os itens do menu ficam mais próximos, para caber um menu maior em notebook.
- d1fde2d: `Pagination` sem `total` nem `perPage` mostra só as páginas, para a lista que não divulga quantos itens tem.

### Patch Changes

- Updated dependencies [5a03988]
  - @syntelnet/tokens@0.4.0
  - @syntelnet/recipes@0.3.0
  - @syntelnet/core@0.1.1

## 0.4.3

### Patch Changes

- cc0465c: Circuitos do Brain-Red desenhados como num circuito impresso, para o símbolo grande. Nenhuma trilha cruza ou encosta
  em outra: duas do lado direito se cruzavam e duas do lado esquerdo corriam coladas, e um teste agora confere a folga.
  A ponta de cada trilha é um anel vazado (o pad), na proporção dos nós do próprio cérebro, alinhado ao fio, que chega
  pela borda sem entrar no furo. O anel aparece também com o símbolo parado e acende quando a faísca chega. Cada
  trilha ganha `pad`, o centro do anel, e o desenho exporta `PAD_RADIUS` e `PAD_WIDTH`.
- Updated dependencies [cc0465c]
  - @syntelnet/brand@0.4.0

## 0.4.2

### Patch Changes

- 489c016: `Switch` ligado no tema escuro: a bolinha passa a usar `primary-foreground`, a cor feita para ficar sobre o `primary`.
  Antes ela era sempre branca e, no escuro, o trilho também é claro, e a chave ficava toda branca. No tema claro, e em
  temas com o `primary` escuro, nada muda.

## 0.4.1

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
- Updated dependencies [5548340]
  - @syntelnet/core@0.1.0
  - @syntelnet/recipes@0.2.4

## 0.4.0

### Minor Changes

- Instalação em um comando e uma linha de CSS: `npm install @syntelnet/ui-vue` traz junto os tokens, as receitas, a marca, as fontes, o reka-ui, o Lucide e o VueUse, e `@import '@syntelnet/ui-vue/styles.css'`, depois do Tailwind 4, liga o tema, as fontes, os plugins e as pastas que ele precisa ler. Novas entradas: `@syntelnet/ui-vue/styles.css`, `@syntelnet/tokens/fonts.css` e `@syntelnet/recipes/source.css`.
  
  O `theme.css` do Tailwind 4 passa a carregar os mesmos plugins do preset do Tailwind 3 (campos, texto longo e as entradas e saídas das janelas) e as classes que faltavam (`prose-genesi`, `sortable-dragging`, `loading-bar` e a abertura do acordeão). Antes, com o Tailwind 4, as janelas abriam sem animação e o `Prose` ficava sem estilo.
  
  **Ação no projeto (opcional):** no Tailwind 4, troque o `@import '@syntelnet/tokens/theme.css'`, os `@source` e os `@import` das fontes por `@import '@syntelnet/ui-vue/styles.css'`. As dependências `reka-ui`, `lucide-vue-next`, `@vueuse/core`, `@syntelnet/tokens`, `@syntelnet/recipes` e as fontes podem sair do `package.json` do projeto, se ele não as usar direto.

### Patch Changes

- Updated dependencies
  - @syntelnet/tokens@0.3.0
  - @syntelnet/recipes@0.2.3

## 0.3.2

### Patch Changes

- Os pacotes passam a sair no npm público, sem token nem `.npmrc`: `pnpm add @syntelnet/ui-vue`. Cada um ganha um README. As versões anteriores continuam no GitHub Packages, que não recebe as novas.
  
  **Ação no projeto:** tire a linha `@syntelnet:registry=https://npm.pkg.github.com` (e o token do GitHub Packages) do `.npmrc`.
- Updated dependencies
  - @syntelnet/brand@0.3.1
  - @syntelnet/recipes@0.2.2

## 0.3.1

### Patch Changes

- b643c21: Licença MIT em `tokens`, `recipes` e `ui-vue`. O `brand` (nome, logotipos e Brain-Red da Syntel) segue com todos os direitos reservados, com uso permitido para identificar a Syntel: veja `packages/brand/LICENSE`.
- b643c21: Os dados inventados das histórias da casca (`shell/examples.js`) não vão mais no pacote.
- Updated dependencies [b643c21]
- Updated dependencies [b643c21]
  - @syntelnet/recipes@0.2.1
  - @syntelnet/brand@0.3.0

## 0.3.0

### Minor Changes

- Adaptador do Inertia em `@syntelnet/ui-vue/inertia`, com `@inertiajs/vue3` (2.x) como dependência opcional: `InfiniteTable` (rolagem infinita com paginação), `useServerList` (filtro e ordem no servidor, recebe o endereço em `url`), `showFlashAsToast` (mensagem do servidor como aviso rápido), `useExpiredRetry` (reenvio depois de página expirada), `NewPasswordForm` e `inertiaNavigation()` (link, visita e guarda de saída para o plugin `genesi`).
  
  - `requireFields`, `enterToNext`, `focusField` e `focusOnDesktop` (em `lib/form`), sem Inertia, também na raiz do pacote.
  - Só o adaptador importa o Inertia: um teste confere.
- Casca do app em `@syntelnet/ui-vue/shell`: `AppLayout` (cabeçalho, menu lateral que minimiza, conteúdo e rodapé fixo), `AppHeader`, `AppSidebar`, `AppMenu`, `AccountMenu` e `AuthLayout` (telas de entrada). Itens do menu, conta, logotipo e fundo vêm do projeto por propriedades e slots; o link é o do plugin `genesi`. Nada depende do Inertia.
  
  - `IconTile`: ícone em branco sobre um quadrado da cor de um item, da paleta do `SwatchPicker` (receita `iconTileVariants`).
  - Modelos de tela (Modelos/Telas do app): lista, detalhe, configurações, cadastro em etapas e números.
  - "(opcional)" do `FormField` e do `FieldGroup` agora vem dos textos (`common.optional`).
- `ChartPanel`: gráfico de linha, área ou barras com título, período, carregando, erro, vazio e "Ver como tabela", em `@syntelnet/ui-vue/chart-panel`. Usa o Chart.js (licença MIT), que o projeto instala.
  
  - Cores de gráfico novas (`chart-1` a `chart-5`): vermelho, ciano, laranja, roxo e verde-azulado, conferidas para daltonismo, contraste e distância entre vizinhas, nos dois temas. Nenhuma é cor de situação (erro, aviso).
  - Paleta com mais cinco tons: `cyan-50`, `purple-50`, `teal-50`, `orange-50` e `orange-60`.
- Datas no formato do idioma do projeto: o `locale` dos textos (`genesi({ messages: { locale } })` ou `configureMessages`) dá a ordem, o separador e o exemplo do `DatePicker` e do `Calendar` (dd/mm/aaaa em pt-BR, mm/dd/yyyy em en-US, TT.MM.JJJJ em de-DE, aaaa/mm/dd em ja-JP). O valor continua `AAAA-MM-DD`.
  
  - `formatDay`, `maskDay` e `parseDay` recebem o idioma; sem ele, vale o do projeto (`configureDates({ locale })`, pt-BR por padrão). Novos: `dayPattern` e `dayPlaceholder`.
  - `parseDay` aceita dia e mês com um algarismo (5/3/2027).
  - `formatDate` e `formatTime` seguem o idioma do projeto.
  - Textos novos: `datePicker.letters` (as letras do exemplo) e `messageThread.at` ("12/01/2027 às 14:30"). `datePicker.invalid` agora é uma função que recebe o formato; um texto fixo, como antes, continua valendo.
- `BusinessHoursField` e `BusinessHoursSummary`: o valor passa a ter nomes em inglês, `{ day: 'monday', open: true, opens: '08:00', closes: '12:00' }`, e os erros do servidor vêm em `hours.N.opens`. `DAYS`, em `lib/businessHours`, usa `monday` a `sunday`.
  
  O formato antigo, em português (`{ dia: 'segunda', aberto, abertura, fechamento }`, erros em `horarios.N.abertura`), vale até a próxima versão: é lido do mesmo jeito, e o campo devolve a lista no formato em que a recebeu. `normalizeHours` e `toLegacyHours` convertem de um para o outro.
- Impressão: toda tela sai no papel só com o conteúdo, no tema claro.
  
  - Regras de impressão no preset e no `tokens.css`: tema escuro volta ao claro, fundo da página branco, margens da folha, títulos presos ao texto seguinte, linhas, imagens e citações sem partir, cabeçalho da tabela em cada folha, vidro fosco sólido e animações paradas.
  - Classes `print-url` (link mostra o endereço; já vale no `TextLink` externo e no `Prose`) e `print-color-exact` (imprime a cor de fundo).
  - Casca do app, cabeçalho do site, avisos rápidos, paginação, barra da lista, ações da linha, botões de formulário, carrossel e botão de copiar somem do papel; avisos, cartões, painéis e números não se dividem entre folhas, e o `MetricGroup` mantém as colunas do computador.
  - `PrintButton`, em `@syntelnet/ui-vue/print-button`: abre a impressão do navegador e some do papel; `before` espera algo antes de abrir.
  - Página Fundamentos/Impressão.
- `LocaleSwitcher`, em `@syntelnet/ui-vue/locale-switcher`: troca o idioma da página. Cada idioma aparece escrito nele mesmo, com `lang` para o leitor de tela, e sem bandeira. Com `href`, são links para a mesma página no outro idioma (com `hreflang` e o atual marcado); sem, a escolha volta por `v-model`. `compact` mostra só a sigla. Some na impressão. Texto novo: `localeSwitcher.label`.
- Componentes, padrões e extras, com uma forma só de importar e os nomes do glossário.
  
  - Cada padrão tem a própria pasta e o caminho sem extensão: `import { SiteHeader } from '@syntelnet/ui-vue/site-header'`. O `MotionPlayer` foi para `@syntelnet/ui-vue/explainer`. Os caminhos antigos (`@syntelnet/ui-vue/blocks/SiteHeader.vue`) continuam valendo.
  - Nomes do glossário, com o antigo aceito por esta versão e um aviso no console: `loading` (era `processing`), `description` (era `hint` e `helper`), `headingLevel` (era `as` no Hero e `heading` no ContentSection), `variant` no Identity (era `kind`), `status` no Notice e no StatusIndicator (era `kind`), `bordered` e `divider` (eram `boxed`, `plain` e `divided`), `thumbnailSize` no Attachment (era `large`), `v-model:page` na Pagination (era `current` e `@go`), `iconOnly` e `size="md"` no Button (eram `size="icon"` e `size="default"`), `size="md"` no Input. O evento do FileUpload é `removeCurrent` (`@remove-current` no template continua igual).
  - `emptyText` e o slot `#empty` em todas as listas (DataTable, RankingList, RepeatableList, BusinessHoursSummary).
  - Plugin `genesi({ link, visit, beforeLeave, timeZone, icons, messages })`: navegação e textos presos ao app. Os textos fixos (Fechar, Página anterior, Abrir calendário…) vêm de `messages`, com o português como padrão; `useMessages()` e `message()` para componentes do projeto. `configureNavigation`, `configureDates` e `configureIcons` continuam valendo.
  - As variantes, tamanhos e tons de Input, Textarea, Select, Combobox, SearchInput, Container, Surface, Tag, Notice, StatusIndicator, InlineLoading, MetricGroup, ContentSwitcher, Prose, Dialog, CodeSnippet e Attachment vêm das receitas (`@syntelnet/recipes`). O Select ganhou `size="lg"`.
  - **Ação no projeto:** a forma dos componentes vem das receitas, então o Tailwind precisa ler também `@syntelnet/recipes`. No Tailwind 3, acrescente `'./node_modules/@syntelnet/recipes/src/**/*.js'` ao `content`; no Tailwind 4, `@source '../node_modules/@syntelnet/recipes/src';`. Sem isso, falta a cor de algumas variantes (o texto do Button `destructive`, por exemplo).
  - Tipos (`.d.ts`) das funções de `lib/` e `composables/`.
  - Novos: `Surface`, `Container`, `SiteHeader`, `Hero`, `ContentSection`, `Carousel` e `useActiveSection`, para páginas de site.
- `grayscale` na `AvatarImage` e no `Identity`: foto ou logo em preto e branco, para fotos de origens diferentes parecerem um conjunto.
- `Tag` cresce quando o texto quebra em duas linhas, em vez de passar por cima de si mesma, e ganha `size="sm"` (20 px), para a densidade de documento.
  
  Fundamentos/Espaçamento e grade: seção Densidade, com a padrão (telas de trabalho) e a de documento (currículo, relatório, ficha), na mesma escala de 4 px.
- `Timeline`, em `@syntelnet/ui-vue/timeline`: acontecimentos em ordem, com período, título, onde, texto e etiquetas, para currículo, histórico de pedido ou marcos de projeto. No computador e no papel, o período fica numa coluna à esquerda da linha; no celular, acima do título. Cada item não se divide entre folhas, e o que ainda acontece tem a marca cheia. `size="sm"`: densidade de documento, com espaços menores e texto em 12 px. Slots `side` (o que vai na coluna ao lado, como cargo e período), `meta` (ao lado do título, como o local) e `body`. Receitas `timelineItemVariants`, `timelinePeriodVariants`, `timelineInlineVariants`, `timelineContentVariants`, `timelineTitleVariants`, `timelineSubtitleVariants`, `timelineBodyVariants`, `timelineTagsVariants` e `timelineMarkerVariants`.

### Patch Changes

- Updated dependencies
  - @syntelnet/recipes@0.2.0
  - @syntelnet/brand@0.2.0

## 0.2.0

### Minor Changes

- `MotionPlayer` e `ExplainerStage`: o player e o palco das animações explicativas, com capítulos, legendas, narração e tela cheia.
- Animação em pé, na proporção do story, e legendas em pedaços curtos para ela.

## 0.1.0

### Minor Changes

- Peças em Vue 3 sobre o reka-ui: botão, campos (texto, número, senha, código, máscara, busca, data, hora, cor), escolha (seleção, lista com busca, opções em chips), janela, menu, abas, calendário, editor de texto formatado e as de retorno (carregando, progresso, aviso rápido).
- Blocos de página, formulário, lista e conversa: `PageHeader`, `Section`, `Panel`, `FormField`, `FieldGroup`, `FormActions`, `FormDialog`, `DataTable`, `ListToolbar`, `DetailList`, `Metric`, `MessageThread`, `MessageComposer` e outros.
- Link e navegação configuráveis (`configureNavigation`), fuso das datas (`configureDates`) e lista de ícones (`configureIcons`).
- Composables (`useTheme`, `useSidebar`, `useHighlight`, `useSaveOrder`), o crédito da Syntel e as peças da animação explicativa.
