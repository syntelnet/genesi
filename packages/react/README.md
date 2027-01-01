# @genesi/react

Os componentes, padrões e extras do [Genesi.](https://github.com/syntelnet/genesi) para React 19: 97 peças acessíveis, sem marca, prontas
para receber a identidade do seu projeto. São as mesmas do `@genesi/vue`. O comportamento (teclado, foco, ARIA) vem do
[Ark UI](https://ark-ui.com); a forma, das receitas de `@genesi/recipes`.

```sh
npm install @genesi/react
```

```css
/* app.css, no Tailwind 4 */
@import 'tailwindcss';
@import '@genesi/react/styles.css';
```

```html
<html data-genesi-scope="neutral" data-genesi-mode="light">
```

```tsx
import { Button } from '@genesi/react/button'
import { FormField } from '@genesi/react/form-field'
import { Input } from '@genesi/react/input'

export function Perfil() {
  return (
    <>
      <FormField label="Nome">{(field) => <Input {...field} />}</FormField>
      <Button>Salvar</Button>
    </>
  )
}
```

O tema vale onde estiver o atributo. `neutral` é a identidade que vem pronta; para a sua, veja
[@genesi/tokens](https://github.com/syntelnet/genesi/tree/main/packages/tokens#uma-identidade-própria).

<details>
<summary>Com o Tailwind 3</summary>

```js
// tailwind.config.js
import genesi from '@genesi/tokens/tailwind'

export default {
  presets: [genesi],
  content: ['./src/**/*.{ts,tsx}', './node_modules/@genesi/react/dist/**/*.js', './node_modules/@genesi/recipes/src/**/*.js'],
}
```

No ponto de entrada, depois do CSS do Tailwind: `import '@genesi/tokens/scope.css'`, `import '@genesi/tokens/neutral.css'` e, para o texto
rico, `import '@genesi/react/rich-text.css'`.

</details>

## Textos, fuso e roteador

O `GenesiProvider` recebe só o que muda: os textos fixos (português por padrão), o fuso dos dias e horas mostrados
e o link e a navegação do roteador do projeto.

```tsx
import { GenesiProvider } from '@genesi/react'
import Link from 'next/link'

<GenesiProvider link={Link} visit={(href) => router.push(href)} timeZone="America/Sao_Paulo" messages={{ dialog: { close: 'Fechar' } }}>
  <App />
</GenesiProvider>
```

Nas suas telas, `const { formatDate } = useDates()` escreve datas com o idioma e o fuso deste provedor. Dois provedores na mesma página, ou dois pedidos no
servidor, não se misturam.

Cada componente com estado sai com `'use client'`, pronto para o App Router do Next.js.

## Como as propriedades se traduzem do Vue

| No Vue | No React |
|---|---|
| `v-model` | `value` e `onValueChange` (ou `checked` e `onCheckedChange`); sem eles, o componente guarda o próprio valor (`defaultValue`) |
| `class` | `className` |
| Slot com nome (`#actions`) | Propriedade com o conteúdo (`actions={…}`) |
| Slot com dados (`#cell-name="{ row }"`) | Função (`cells={{ name: (row) => … }}`, `children={(item) => …}`) |
| Evento (`@retry`) | Função (`onRetry`) |
| `as-child` | `asChild` |

## Caminhos

Cada peça entra pelo próprio caminho (`@genesi/react/button`), e só ela vai para o pacote final.

| Caminho | O que tem |
|---|---|
| `@genesi/react` | O `GenesiProvider`, as peças que não pedem biblioteca a mais e os hooks (`useDates`, `useTheme`) |
| `@genesi/react/scope` | `GenesiScope`: outra identidade, modo ou densidade num trecho da página |
| `@genesi/react/parts` | O botão e o campo em partes, para montar outra composição |
| `@genesi/react/shell` | A casca do app: `AppLayout`, `AuthLayout`, `AccountMenu` |
| `@genesi/react/explainer` | A animação explicativa: `MotionPlayer` e as molduras das cenas |
| `@genesi/react/inertia` | O adaptador do Inertia: `InfiniteTable`, `useServerList`, `inertiaNavigation`, `showFlashAsToast`, `useExpiredRetry`, `NewPasswordForm` |

## Peças com biblioteca própria

Estas pedem uma biblioteca a mais, que só o projeto que as usa instala. Elas ficam fora do índice do pacote: importe
pelo caminho de cada uma.

| Peça | Instale |
|---|---|
| `data-table` | `npm install @tanstack/react-table` |
| `sortable-list` | `npm install sortablejs` |
| `rich-text-editor`, `message-composer` | `npm install @tiptap/react @tiptap/starter-kit @tiptap/extensions` |
| `code-snippet` com `language="auto"` | `npm install highlight.js` |
| `chart-panel` | `npm install chart.js` |
| `inertia` (adaptador, com a lista) | `npm install @inertiajs/react @tanstack/react-table` |

O guia de cada componente (quando usar, teclado, textos) está na [documentação](https://syntelnet.github.io/genesi/react/).

Licença [MIT](LICENSE).
