# @syntelnet/ui-vue

Componentes, padrões e extras do [Genesi.](https://github.com/syntelnet/genesi), o design system da Syntel, para
Vue 3: acessíveis, com a forma do IBM Carbon e temas claro e escuro. O comportamento (teclado, foco, ARIA) vem do
[reka-ui](https://reka-ui.com); a forma, das receitas de `@syntelnet/recipes`.

```sh
npm install @syntelnet/ui-vue
```

```css
/* app.css */
@import 'tailwindcss';
@import '@syntelnet/ui-vue/styles.css';
```

```vue
<script setup>
import { Button } from '@syntelnet/ui-vue/button'
</script>

<template>
  <Button>Salvar</Button>
</template>
```

O pacote traz junto os tokens, as receitas, a marca e as fontes, e os componentes vão em código-fonte (`.vue`),
compilados pelo bundler do projeto. No Nuxt, acrescente `build: { transpile: ['@syntelnet/ui-vue'] }`: sem isso, o servidor
responde 500. O passo a passo, com o Tailwind 3, o plugin `genesi` e as peças que pedem uma
biblioteca a mais, está no
[README do repositório](https://github.com/syntelnet/genesi#começando) e na
[documentação](https://syntelnet.github.io/genesi/).

Licença [MIT](LICENSE).
