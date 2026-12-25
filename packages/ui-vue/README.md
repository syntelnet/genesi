# @syntelnet/ui-vue

Componentes, padrões e extras do [Genesi](https://github.com/syntelnet/genesi), o design system da Syntel, para
Vue 3: acessíveis, com a forma do IBM Carbon e temas claro e escuro. O comportamento (teclado, foco, ARIA) vem do
[reka-ui](https://reka-ui.com); a forma, das receitas de `@syntelnet/recipes`.

```sh
pnpm add @syntelnet/ui-vue @syntelnet/tokens @syntelnet/recipes reka-ui lucide-vue-next @vueuse/core
```

```vue
<script setup>
import { Button } from '@syntelnet/ui-vue/button'
</script>

<template>
  <Button>Salvar</Button>
</template>
```

Os componentes vão em código-fonte (`.vue`), compilados pelo bundler do projeto, e o Tailwind precisa ler
`node_modules/@syntelnet/ui-vue/src` e `node_modules/@syntelnet/recipes/src`. O passo a passo, com o Tailwind 3 ou 4,
o plugin `genesi` e as dependências opcionais, está no
[README do repositório](https://github.com/syntelnet/genesi#começando) e na
[documentação](https://syntelnet.github.io/genesi/).

Licença [MIT](LICENSE).
