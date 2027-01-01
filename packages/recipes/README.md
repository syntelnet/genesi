# @syntelnet/recipes

Receitas do [Genesi.](https://github.com/syntelnet/genesi), o design system da Syntel: a forma de cada componente com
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

## Experimental: a forma de uma identidade

**Pode mudar ou sair em qualquer versão: não use em produto.** Os valores (cores, medidas, fontes) são dados, e estão no
[guia dos tokens](../tokens/experimental/README.md). Aqui é a forma: que classe cada parte da peça recebe dentro de um
`GenesiScope`. Teclado, foco, nome acessível e estado são da peça, e nenhuma receita precisa refazê-los.

Desça só quando o nível anterior não bastar:

1. **Use a padrão.** Uma identidade só com o nome já funciona: `{ name: 'norte' }`.
2. **Troque uma parte.** A receita recebe as variantes e devolve nomes de classe. O que não for declarado continua o padrão.
3. **Componha.** Monte com `ButtonRoot`, `ButtonSpinner`, `FieldRoot`, `FieldLabel`, `FieldDescription`, `FieldError` e
   `FieldCount`, de `@syntelnet/ui-vue/experimental` ou `@syntelnet/ui-react/experimental`, na ordem que quiser.

```js
import { recipes } from '@syntelnet/recipes/experimental'

export const norte = {
  name: 'norte',
  recipes: {
    // Soma: chama a padrão e acrescenta. A classe que vem depois vence
    button: { root: (variants) => `${recipes.button.root(variants)} rounded-full px-6` },
    // Substitui: a padrão não chega à página. O ícone do campo muda de lado com o recuo do texto
    input: { icon: () => 'right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground', inset: () => 'pr-10' },
    // Troca o material e a elevação de um tom
    surface: { root: (variants) => `${recipes.surface.root({ ...variants, material: variants?.tone === 'layer' ? 'frosted' : variants?.material })} shadow-lg` },
  },
}
```

| Peça | Partes | O que a receita recebe |
|---|---|---|
| `button` | `root`, `spinner` | `root`: `variant`, `size`, `iconOnly` |
| `input` | `root`, `icon`, `inset` | `root`: `size`. `inset` é o recuo que o ícone pede ao texto |
| `field` | `root`, `header`, `label`, `optional`, `count`, `control`, `description`, `error`, `icon` | `root`, `header`, `label` e `control`: `inline`. `count`: `over` |
| `surface` | `root` | `tone`, `material`, `bordered` |
| `checkbox` | `root`, `icon` | Nada. `icon` é o sinal de marcado e o traço de parcial |
| `radioGroup` | `root`, `item`, `control`, `indicator`, `label`, `description` | `root`: `orientation`. `item` é a opção inteira; `control`, o círculo |
| `switch` | `root`, `thumb` | Nada |
| `dialog` | `overlay`, `content`, `close`, `header`, `title`, `description`, `body`, `footer` | `content`: `size`. `header` e `footer`: `divider`. `body`: `flush` |

### Estados

Em botão e campo, escreva o estado como no HTML: `:hover`, `:focus-visible`, `:disabled`, `[aria-invalid='true']`. Na caixa, na
opção e na chave, quem recebe o foco pode ser um campo escondido dentro da peça. Nelas, o estado vem em atributos, os mesmos no Vue e
no React:

| Estado | No CSS | No Tailwind |
|---|---|---|
| Foco pelo teclado | `[data-focus-visible]` | `data-[focus-visible]:` |
| Desabilitado | `[data-disabled]` | `data-[disabled]:` |
| Com erro | `[data-invalid]` | `data-[invalid]:` |
| Marcado, desmarcado, parcial | `[data-state='checked']`, `'unchecked'`, `'indeterminate'` | `data-[state=checked]:` |

O `item` da opção também os tem. Dá para fazer dela um cartão, sem mexer na tela:

```css
.meu-cartao { display: flex; flex-direction: row-reverse; border: 1px solid rgb(var(--border)); }
.meu-cartao[data-state='checked'] { border-color: rgb(var(--primary)); }
```

Quais estados cada parte pode tratar está em `ANATOMY`; como se escrevem, em `STATES` e `MARKS`, todos em `experimental-check`.

### Quem vence

Da mais fraca para a mais forte: a receita padrão, a receita da identidade (que toma o lugar da padrão) e a classe de quem usa
a peça. A estrutura, que é o que a peça precisa para funcionar, como a posição da janela, vem pronta e não tem aparência.

Com classes do Tailwind, isso já acontece. **Com CSS comum, ponha as regras em `@layer components` e importe o arquivo dentro do
arquivo do Tailwind**, nunca pelo JavaScript. Fora dali, `.minha-classe { padding: 0 24px }` vence o `px-10` de quem usa, sem aviso.

```css
/* tailwind.css. No Tailwind 4, depois de @import 'tailwindcss' */
@import './norte.css';
@tailwind base;
@tailwind components;
@tailwind utilities;
```

### Onde o Tailwind procura

- As classes do pacote vêm pelo caminho de instalação acima. O repositório do Genesi. não precisa estar por perto.
- O arquivo de receitas da identidade também precisa ser lido. No projeto, costuma já estar em `content`. Se ela vier de um pacote,
  acrescente `./node_modules/seu-pacote/**/*.js` (Tailwind 3) ou `@source '../node_modules/seu-pacote'` (Tailwind 4).
- **Escreva cada classe inteira.** `botao--${variant}` não é encontrada; use uma tabela de nomes.

### Conferir

```js
import { classesOf, validateRecipes } from '@syntelnet/recipes/experimental-check'

validateRecipes(norte) // { errors: ['button.rot: não existe; você quis dizer "root"?'], warnings: [] }

// Uma preferência da organização é um teste dela, no projeto dela: aqui, "sombra só na janela"
classesOf(norte).filter(({ piece, classes }) => piece !== 'dialog' && /\bshadow-/.test(classes)) // []
```

`validateRecipes` acusa nome errado, receita que não devolve texto e `undefined` no meio das classes. Avisa quando a receita
tira o contorno de foco sem pôr outro. Ela lê só as classes: contraste e contorno retirado em CSS comum se conferem no navegador.

### Limites

- Só estas oito peças leem receitas. As outras seguem cores, cantos e fontes.
- `size="sm"` e `size="lg"` têm altura fixa. Quem muda `control-height` ajusta as duas na receita.
- Variante nova não entra pelo tipo: a identidade dá forma às que existem.
- `data-material`, na superfície, diz o que foi pedido, e não o material que a identidade escolheu.
- O X da janela e o círculo do erro no `FormField` ainda são do Lucide. No campo em partes, o `FieldError` aceita outro ícone.

Licença [MIT](LICENSE).
