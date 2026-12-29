# @syntelnet/core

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
