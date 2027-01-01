<h1 align="center">Genesi.</h1>

<p align="center">
  <strong>Um framework para construir o seu design system, em React ou em Vue.</strong><br>
  O comportamento e a acessibilidade vêm prontos. A aparência e a composição são suas.
</p>

<p align="center">
  <a href="https://github.com/syntelnet/genesi/actions/workflows/docs.yml"><img src="https://github.com/syntelnet/genesi/actions/workflows/docs.yml/badge.svg" alt="Documentação"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licen%C3%A7a-MIT-blue" alt="Licença MIT"></a>
  <img src="https://img.shields.io/badge/Vue-3.5-42b883" alt="Vue 3.5">
  <img src="https://img.shields.io/badge/React-19-58c4dc" alt="React 19">
  <img src="https://img.shields.io/badge/Tailwind-3.4%20%7C%204-38bdf8" alt="Tailwind 3.4 e 4">
  <img src="https://img.shields.io/badge/meta-WCAG%202.2%20AA-5a3fc0" alt="Meta: WCAG 2.2 AA">
</p>

<p align="center">
  <a href="https://syntelnet.github.io/genesi/"><strong>Documentação</strong></a> ·
  <a href="https://syntelnet.github.io/genesi/?path=/docs/primeiros-passos-comece-aqui--vis%C3%A3o-geral">Comece aqui</a> ·
  <a href="https://syntelnet.github.io/genesi/?path=/story/framework-playground-laborat%C3%B3rio--playground">Playground</a> ·
  <a href="CONTRIBUTING.md">Contribuir</a>
</p>

---

- **97 peças, iguais em Vue e em React:** de botões e campos a tabela, gráfico, editor de texto e a casca de um app. O teclado, o foco e os atributos
  ARIA vêm do [reka-ui](https://reka-ui.com) e do [Ark UI](https://ark-ui.com).
- **A identidade é um arquivo de dados.** Cores, cantos, medidas, sombras, tempos e fontes são papéis com nome. O pacote confere o arquivo, mede o
  contraste e gera o CSS, com claro, escuro e densidade.
- **A forma também é sua.** Em oito peças, uma receita troca o desenho e a disposição de cada parte, sem copiar o componente.
- **Nada de ninguém vem junto:** nem logotipo, nem fonte, nem imagem. Vem uma identidade neutra, para começar.
- **Acessibilidade conferida a cada mudança,** com a WCAG 2.2 AA como meta. O que se confere, e o que ainda falta, está em [quality/](quality/README.md).
- **Textos traduzíveis.** Português por padrão, com cada texto fixo trocável, e datas no formato do idioma.

## Pacotes

| Pacote | No npm | O que tem |
|---|---|---|
| [`@genesi/vue`](packages/vue) | ainda não publicado | As peças para Vue 3 |
| [`@genesi/react`](packages/react) | ainda não publicado | As mesmas peças para React 19 |
| [`@genesi/tokens`](packages/tokens) | ainda não publicado | Os papéis, a identidade neutra e as ferramentas para escrever a sua, com CSS e os nomes para o Tailwind 3 e 4 |
| [`@genesi/recipes`](packages/recipes) | ainda não publicado | A forma de cada peça, em funções que devolvem classes, e a conferência das receitas de uma identidade |
| [`@genesi/core`](packages/core) | ainda não publicado | As regras sem tela que o Vue e o React dividem: datas, máscaras, horários, textos |

Um projeto instala só `@genesi/vue` ou `@genesi/react`: os outros vêm junto.

## Começar

Tailwind CSS 4 (ou 3.4) e um bundler, como o Vite.

```sh
npm install @genesi/vue        # ou @genesi/react
```

```css
/* app.css */
@import 'tailwindcss';
@import '@genesi/vue/styles.css';
```

```html
<html data-genesi-scope="neutral" data-genesi-mode="light">
```

```vue
<script setup>
import { Button } from '@genesi/vue/button'
import { FormField } from '@genesi/vue/form-field'
import { Input } from '@genesi/vue/input'
</script>

<template>
  <FormField label="Nome" v-slot="{ field }">
    <Input v-bind="field" />
  </FormField>
  <Button>Salvar</Button>
</template>
```

```tsx
import { Button } from '@genesi/react/button'
import { FormField } from '@genesi/react/form-field'
import { Input } from '@genesi/react/input'

export const Form = () => (
  <>
    <FormField label="Nome">{(field) => <Input {...field} />}</FormField>
    <Button>Salvar</Button>
  </>
)
```

O guia até a primeira tela, também com o Tailwind 3, está em
[Comece aqui](https://syntelnet.github.io/genesi/?path=/docs/primeiros-passos-comece-aqui--vis%C3%A3o-geral).

### Enquanto não está no npm

Gere os pacotes aqui e instale os arquivos no seu projeto:

```sh
# neste repositório
corepack pnpm install && corepack pnpm build
node distribution/pack.mjs --out ~/genesi-pacotes

# no projeto
npm install ~/genesi-pacotes/genesi-{tokens,recipes,core,vue}-*.tgz
```

Peça os quatro juntos: um pede o outro, e assim o npm não os procura na internet. Em React, troque `vue` por `react`.

### Peças com biblioteca própria

Estas pedem uma biblioteca a mais, que só o projeto que as usa instala:

| Peça | Instale |
|---|---|
| `data-table` | `npm install @tanstack/vue-table` |
| `sortable-list` | `npm install sortablejs` |
| `date-picker`, `calendar`, `date-range-field` | `npm install @internationalized/date` |
| `rich-text-editor`, `message-composer` | `npm install @tiptap/vue-3 @tiptap/starter-kit @tiptap/extensions` |
| `code-snippet` com `language="auto"` | `npm install highlight.js` |
| `chart-panel` | `npm install chart.js` |
| `inertia` (adaptador, com a lista) | `npm install @inertiajs/vue3 @tanstack/vue-table` |

As do React estão no [README do pacote](packages/react).

## A sua identidade

Escreva os valores num arquivo de dados e gere o CSS:

```js
import { writeFileSync } from 'node:fs'
import { identityCss } from '@genesi/tokens'
import mar from './mar.json' with { type: 'json' }

writeFileSync('src/identidade.css', identityCss(mar)) // com erro nos dados, para aqui e diz quais são
```

Importe o CSS e troque `neutral` por `mar` no `<html>`. O formato do arquivo está em [`@genesi/tokens`](packages/tokens#uma-identidade-própria); as receitas,
em [`@genesi/recipes`](packages/recipes).

Para um design system usado por vários projetos, comece pelo modelo em [examples/design-system](examples/design-system): um pacote pequeno, com os valores, as
receitas e os testes, que depende do Genesi. e não copia nada dele.

## Documentação

A documentação em **[syntelnet.github.io/genesi](https://syntelnet.github.io/genesi/)** pergunta se você usa React ou Vue, e dali em diante só mostra a sua escolha.
Cada peça diz quando usar e quando não usar, o teclado, os textos e todos os estados, no claro e no escuro.

Agentes e scripts leem o mesmo conteúdo sem navegador: `llms.txt`, na raiz do site, aponta a ficha de cada peça em Markdown, e `catalog.json` traz tudo em dados.

## Desenvolvimento

Node 24 (`.nvmrc`) e pnpm pelo Corepack.

```sh
corepack pnpm install
corepack pnpm storybook          # http://localhost:6006 (Vue)
corepack pnpm storybook:react    # http://localhost:6007 (React)
corepack pnpm test
corepack pnpm build
```

| Pasta | O que tem |
|---|---|
| `packages/` | Os cinco pacotes |
| `apps/docs`, `apps/docs-react` | A documentação: as histórias em Vue e as páginas de texto das duas; as histórias em React |
| `examples/` | Os exemplos da documentação e o modelo de design system em pacote próprio |
| `consumers/` | Projetos de fora, com identidades fictícias, que instalam os pacotes e conferem tela, papel e slide |
| `distribution/` | Empacotar, conferir e publicar |
| `quality/` | O que é conferido, e o limite de peso |

O Genesi. segue o [SemVer](https://semver.org/lang/pt-BR/) e está na série 0.x: uma versão menor pode trazer mudança incompatível, sempre descrita no `CHANGELOG.md`.
Como uma versão sai está em [distribution/RELEASE.md](distribution/RELEASE.md).

Para contribuir, leia o [CONTRIBUTING.md](CONTRIBUTING.md). O destino e as fronteiras do projeto estão na [visão](VISION.md), e o que vem a seguir, no [roteiro](ROADMAP.md).

## Licença

[MIT](LICENSE). A forma dos componentes se inspira no [IBM Carbon Design System](https://carbondesignsystem.com), que não é afiliado a este projeto.
