# @syntelnet/ui-react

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
