---
'@syntelnet/tokens': minor
'@syntelnet/recipes': minor
'@syntelnet/ui-react': minor
'@syntelnet/ui-vue': minor
'@syntelnet/core': patch
---

O canto passa a ter um papel, e o tema de cada projeto decide o valor: `--corner-control` (botão, campo, etiqueta),
`--corner-surface` (cartão, lista que abre) e `--corner-window` (janela), com as classes `rounded-control`,
`rounded-surface` e `rounded-window`. No Genesi valem zero: os cantos continuam retos e nada muda para quem não os
define. Com canto arredondado, `--field-outline: 1px` dá ao campo o contorno inteiro, no lugar da linha embaixo.
