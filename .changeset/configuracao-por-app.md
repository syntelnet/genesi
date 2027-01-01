---
'@syntelnet/core': minor
'@syntelnet/ui-vue': minor
'@syntelnet/ui-react': minor
---

Idioma, fuso e lista de ícones ficam presos ao app, no plugin `genesi` e no `GenesiProvider`. Antes, o último app criado mudava a data dos outros: no servidor, um pedido em inglês trocava o formato do pedido seguinte.

**O que fazer:** se o projeto passa `timeZone` ou `messages.locale` ao Genesi. **e** usa `formatDate`, `formatTime`, `formatDay` ou `todayIso` direto, essas funções soltas voltam ao padrão (pt-BR, horário de Brasília). Dentro dos componentes, troque por `const { formatDate } = useDates()`. Num app só no navegador, também serve chamar `configureDates({ timeZone, locale })` uma vez, no início. Quem usa o padrão não precisa fazer nada.

- `useDates()`, novo, no Vue e no React: as mesmas funções de data, com o idioma e o fuso do app.
- `createDates({ locale, timeZone })`, novo, em `@syntelnet/core/date`, para rotinas e servidores. `formatDate`, `formatTime` e `todayIso` aceitam o fuso como último parâmetro; `formatBytes`, o idioma.
- Números seguem o idioma do app em `Metric`, `CountFilter`, `RankingList`, `FormField`, `MessageComposer`, `Lightbox`, `Combobox` e `Attachment`: antes, sempre no formato brasileiro.
- No Vue, `messages` e `timeZone` aceitam um `ref`, e o dia marcado como hoje no `Calendar` é o do fuso do app, não o do navegador.
- "Hoje", no `DatePicker`, é o dia do clique, mesmo numa tela que passou da meia-noite aberta.
- `toast()` chamado durante a renderização no servidor não guarda mais o aviso: no React, ele aparecia na página do pedido seguinte.
