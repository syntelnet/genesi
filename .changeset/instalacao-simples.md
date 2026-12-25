---
'@syntelnet/ui-vue': minor
'@syntelnet/tokens': minor
'@syntelnet/recipes': patch
---

Instalação em um comando e uma linha de CSS: `npm install @syntelnet/ui-vue` traz junto os tokens, as receitas, a marca, as fontes, o reka-ui, o Lucide e o VueUse, e `@import '@syntelnet/ui-vue/styles.css'`, depois do Tailwind 4, liga o tema, as fontes, os plugins e as pastas que ele precisa ler. Novas entradas: `@syntelnet/ui-vue/styles.css`, `@syntelnet/tokens/fonts.css` e `@syntelnet/recipes/source.css`.

O `theme.css` do Tailwind 4 passa a carregar os mesmos plugins do preset do Tailwind 3 (campos, texto longo e as entradas e saídas das janelas) e as classes que faltavam (`prose-genesi`, `sortable-dragging`, `loading-bar` e a abertura do acordeão). Antes, com o Tailwind 4, as janelas abriam sem animação e o `Prose` ficava sem estilo.

**Ação no projeto (opcional):** no Tailwind 4, troque o `@import '@syntelnet/tokens/theme.css'`, os `@source` e os `@import` das fontes por `@import '@syntelnet/ui-vue/styles.css'`. As dependências `reka-ui`, `lucide-vue-next`, `@vueuse/core`, `@syntelnet/tokens`, `@syntelnet/recipes` e as fontes podem sair do `package.json` do projeto, se ele não as usar direto.
