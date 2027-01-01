# @syntelnet/ui-react

Componentes, padrões e extras do [Genesi.](https://github.com/syntelnet/genesi), o design system da Syntel, para
React 19: os mesmos do `@syntelnet/ui-vue`, com o mesmo visual, acessíveis, com a forma do IBM Carbon e temas claro e
escuro. O comportamento (teclado, foco, ARIA) vem do [Ark UI](https://ark-ui.com); a forma, das receitas de
`@syntelnet/recipes`; as regras sem framework (datas, máscaras, linha do tempo, textos), de `@syntelnet/core`.

```sh
npm install @syntelnet/ui-react
```

```css
/* app.css */
@import 'tailwindcss';
@import '@syntelnet/ui-react/styles.css';
```

```tsx
import { Button } from '@syntelnet/ui-react/button'
import { FormField } from '@syntelnet/ui-react/form-field'
import { Input } from '@syntelnet/ui-react/input'

export function Perfil() {
  return (
    <>
      <FormField label="Nome">{(field) => <Input {...field} />}</FormField>
      <Button>Salvar</Button>
    </>
  )
}
```

<details>
<summary>Com o Tailwind 3</summary>

```js
// tailwind.config.js
import genesi from '@syntelnet/tokens/tailwind'

export default {
  presets: [genesi],
  content: ['./src/**/*.{ts,tsx}', './node_modules/@syntelnet/ui-react/dist/**/*.js', './node_modules/@syntelnet/recipes/src/**/*.js'],
}
```

E as fontes e o estilo do texto rico, no ponto de entrada: `import '@syntelnet/tokens/fonts.css'` e
`import '@syntelnet/ui-react/rich-text.css'`.

</details>

## Textos, fuso e roteador

O `GenesiProvider` recebe só o que muda: os textos fixos (português por padrão), o fuso dos dias e horas mostrados
e o link e a navegação do roteador do projeto.

```tsx
import { GenesiProvider } from '@syntelnet/ui-react'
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

Cada peça entra pelo próprio caminho (`@syntelnet/ui-react/button`), e só ela vai para o pacote final. Também:
`@syntelnet/ui-react/shell` (casca do app: `AppLayout`, `AuthLayout`, `AccountMenu`),
`@syntelnet/ui-react/explainer` (animação explicativa: `MotionPlayer` e as molduras das cenas) e
`@syntelnet/ui-react/inertia` (adaptador do Inertia: `InfiniteTable`, `useServerList`, `inertiaNavigation`,
`showFlashAsToast`, `useExpiredRetry`, `NewPasswordForm`).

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

O guia de cada componente (quando usar, teclado, textos) é o mesmo do Vue, na
[documentação](https://syntelnet.github.io/genesi/), que mostra as histórias React ao lado.

Licença [MIT](LICENSE).
