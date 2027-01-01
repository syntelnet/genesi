# @genesi/vue

Os componentes, padrões e extras do [Genesi.](https://github.com/syntelnet/genesi) para Vue 3: 97 peças acessíveis, sem marca, prontas para
receber a identidade do seu projeto. O comportamento (teclado, foco, ARIA) vem do [reka-ui](https://reka-ui.com); a forma, das receitas de
`@genesi/recipes`.

```sh
npm install @genesi/vue
```

```css
/* app.css, no Tailwind 4 */
@import 'tailwindcss';
@import '@genesi/vue/styles.css';
```

```html
<html data-genesi-scope="neutral" data-genesi-mode="light">
```

```vue
<script setup>
import { Button } from '@genesi/vue/button'
</script>

<template>
  <Button>Salvar</Button>
</template>
```

O tema vale onde estiver o atributo. `neutral` é a identidade que vem pronta; para a sua, veja
[@genesi/tokens](https://github.com/syntelnet/genesi/tree/main/packages/tokens#uma-identidade-própria).

Os componentes vão em código-fonte (`.vue`), compilados pelo bundler do projeto, e trazem os tipos. **No Nuxt**, acrescente
`build: { transpile: ['@genesi/vue'] }`: sem isso, o servidor responde 500.

<details>
<summary>Com o Tailwind 3</summary>

```js
// tailwind.config.js
import genesi from '@genesi/tokens/tailwind'

export default {
  presets: [genesi],
  content: ['./src/**/*.{vue,js,ts}', './node_modules/@genesi/vue/src/**/*.{vue,js}', './node_modules/@genesi/recipes/src/**/*.js'],
}
```

No ponto de entrada, depois do CSS do Tailwind: `import '@genesi/tokens/scope.css'` e `import '@genesi/tokens/neutral.css'`.

</details>

## Caminhos

Cada peça entra pelo próprio caminho (`@genesi/vue/button`), e só ela vai para o pacote final.

| Caminho | O que tem |
|---|---|
| `@genesi/vue` | O plugin `genesi`, as peças que não pedem biblioteca a mais e os composables (`useDates`, `useTheme`) |
| `@genesi/vue/scope` | `GenesiScope`: outra identidade, modo ou densidade num trecho da página |
| `@genesi/vue/parts` | O botão e o campo em partes, para montar outra composição |
| `@genesi/vue/shell` | A casca do app: `AppLayout`, `AuthLayout`, `AccountMenu` |
| `@genesi/vue/explainer` | A animação explicativa: `MotionPlayer` e as molduras das cenas |
| `@genesi/vue/inertia` | O adaptador do Inertia: `InfiniteTable`, `useServerList`, `inertiaNavigation`, `showFlashAsToast`, `useExpiredRetry`, `NewPasswordForm` |

Algumas peças pedem uma biblioteca a mais, só quando usadas: a lista está no
[README do repositório](https://github.com/syntelnet/genesi#peças-com-biblioteca-própria). O guia de cada uma (quando usar, teclado, textos) está
na [documentação](https://syntelnet.github.io/genesi/).

Licença [MIT](LICENSE).
