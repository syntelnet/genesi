---
'@syntelnet/core': minor
'@syntelnet/ui-vue': minor
'@syntelnet/ui-react': minor
'@syntelnet/recipes': minor
'@syntelnet/tokens': minor
---

Foco sempre visível, telas de 320 px, "menos movimento" e servidor: o que quatro conferências novas encontraram, nos dois frameworks.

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
