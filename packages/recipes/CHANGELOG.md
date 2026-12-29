# @syntelnet/recipes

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
