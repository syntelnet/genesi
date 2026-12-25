# @syntelnet/recipes

Receitas do [Genesi](https://github.com/syntelnet/genesi), o design system da Syntel: a forma de cada componente com
variação (variantes, tamanhos, tons) em funções que devolvem classes do Tailwind, feitas com
[cva](https://cva.style). Não dependem de framework: o `@syntelnet/ui-vue` usa hoje, e um pacote React pode partir
das mesmas.

```sh
npm install @syntelnet/recipes
```

```js
import { buttonVariants } from '@syntelnet/recipes'

buttonVariants({ variant: 'outline', size: 'sm' }) // classes do botão com borda, pequeno
```

O Tailwind do projeto precisa ler as classes das receitas: no Tailwind 4, `@import '@syntelnet/recipes/source.css'`;
no 3, `node_modules/@syntelnet/recipes/src` em `content`. Com o `@syntelnet/ui-vue`, isso já vem em `styles.css`.

Licença [MIT](LICENSE).
