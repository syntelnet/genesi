<p align="center">
  <img src="packages/brand/svg/syntel-symbol.svg" width="64" height="64" alt="">
</p>

<h1 align="center">Genesi</h1>

<p align="center">
  O design system da Syntel: tokens, receitas e componentes Vue acessíveis,<br>
  com a forma do IBM Carbon, temas claro e escuro e um tema por cliente.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@syntelnet/ui-vue"><img src="https://img.shields.io/npm/v/@syntelnet/ui-vue?label=ui-vue" alt="Versão do @syntelnet/ui-vue no npm"></a>
  <a href="https://github.com/syntelnet/genesi/actions/workflows/docs.yml"><img src="https://github.com/syntelnet/genesi/actions/workflows/docs.yml/badge.svg" alt="Documentação"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licen%C3%A7a-MIT-blue" alt="Licença MIT"></a>
  <img src="https://img.shields.io/badge/Vue-3.5-42b883" alt="Vue 3.5">
  <img src="https://img.shields.io/badge/Tailwind-3.4%20%7C%204-38bdf8" alt="Tailwind 3.4 e 4">
  <img src="https://img.shields.io/badge/WCAG-2.1%20AA-5a3fc0" alt="WCAG 2.1 AA">
</p>

<p align="center">
  <a href="https://syntelnet.github.io/genesi/"><strong>Documentação</strong></a> ·
  <a href="https://syntelnet.github.io/genesi/?path=/docs/introdu%C3%A7%C3%A3o-comece-aqui--vis%C3%A3o-geral">Comece aqui</a> ·
  <a href="https://syntelnet.github.io/genesi/?path=/docs/introdu%C3%A7%C3%A3o-qual-controle-usar--vis%C3%A3o-geral">Qual controle usar</a> ·
  <a href="https://syntelnet.github.io/genesi/?path=/docs/introdu%C3%A7%C3%A3o-novidades--vis%C3%A3o-geral">Novidades</a> ·
  <a href="CONTRIBUTING.md">Contribuir</a>
</p>

---

## Sumário

- [Destaques](#destaques)
- [Pacotes](#pacotes)
- [Começando](#começando)
- [Temas](#temas)
- [Integrações](#integrações)
- [Documentação](#documentação)
- [Arquitetura](#arquitetura)
- [Desenvolvimento](#desenvolvimento)
- [Versionamento](#versionamento)
- [Contribuir](#contribuir)
- [Licença](#licença)

## Destaques

- **Forma do IBM Carbon.** Cantos retos, linhas finas, cinzas frios e uma grade de 4 px, com a identidade de cada
  projeto por cima.
- **Temas claro e escuro, e um tema por cliente.** As cores são papéis (`primary`, `layer`, `muted-foreground`),
  não tons: um cliente redefine meia dúzia de variáveis no CSS dele, sem mexer em componente.
- **Acessível por padrão.** Cada história do Storybook passa pelo axe (WCAG 2.1 A e AA) nos dois temas a cada pull
  request, e cada peça documenta o teclado, o foco e os textos para leitor de tela.
- **Componentes, padrões e extras.** Mais de 90 peças, de botões e campos a tabelas com rolagem infinita, horário de
  funcionamento, linha do tempo, editor de texto e a casca completa de um app, cada uma com seus estados e o guia
  de quando usar.
- **Receitas independentes de framework.** A forma de cada variação vive em funções (cva) que devolvem classes: o
  Vue usa hoje, e o React partirá das mesmas.
- **Leve no projeto.** Os componentes vão em código-fonte e entram um a um, pelo próprio caminho: uma tela de
  formulário acrescenta cerca de 18 KB (gzip) ao Vue.
- **Do celular ao papel.** Densidade de documento, impressão e conferência em preto e branco fazem parte dos
  fundamentos.
- **Textos traduzíveis.** Português por padrão, com cada texto fixo trocável pelo plugin, e datas no formato do
  idioma.

## Pacotes

| Pacote | Versão | O que tem |
|---|---|---|
| [`@syntelnet/ui-vue`](packages/ui-vue) | 0.3 | Componentes, padrões e extras para Vue 3, sobre o [reka-ui](https://reka-ui.com) |
| [`@syntelnet/tokens`](packages/tokens) | 0.2 | Paleta e papéis de cor, forma e movimento: CSS, JavaScript com tipos, preset do Tailwind 3 e `theme.css` do Tailwind 4 |
| [`@syntelnet/recipes`](packages/recipes) | 0.2 | A forma de cada componente com variação (variantes, tamanhos, tons), em funções que devolvem classes |
| [`@syntelnet/brand`](packages/brand) | 0.2 | Logotipos da Syntel em SVG, cores da identidade e o Brain-Red animado, sem framework |
| `@syntelnet/ui-react` | — | Os mesmos componentes em React (Ark UI). Planejado |

O histórico de cada pacote fica no `CHANGELOG.md` da pasta dele.

## Começando

**Requisitos:** Vue 3.5+, Tailwind CSS 3.4 ou 4 e um bundler que compile `.vue` (Vite, por exemplo).

### 1. Instale

Os pacotes ficam no [npm](https://www.npmjs.com/org/syntelnet), no escopo `@syntelnet`:

```sh
pnpm add @syntelnet/ui-vue @syntelnet/tokens @syntelnet/recipes reka-ui lucide-vue-next @vueuse/core
pnpm add @fontsource-variable/inter @fontsource-variable/archivo
```

### 2. Ligue os estilos

O Tailwind precisa ler os componentes e as receitas, porque é de lá que vem a forma de cada peça.

Com o Tailwind 4:

```css
/* app.css */
@import 'tailwindcss';
@import '@syntelnet/tokens/theme.css';
@source '../node_modules/@syntelnet/ui-vue/src';
@source '../node_modules/@syntelnet/recipes/src';
```

Com o Tailwind 3:

```js
// tailwind.config.js
import genesi from '@syntelnet/tokens/tailwind'

export default {
  presets: [genesi],
  content: [
    './src/**/*.{vue,js}',
    './node_modules/@syntelnet/ui-vue/src/**/*.{vue,js}',
    './node_modules/@syntelnet/recipes/src/**/*.js',
  ],
}
```

As fontes são a Inter, no texto, e a Archivo, em títulos e números:

```js
import '@fontsource-variable/inter'
import '@fontsource-variable/archivo/wdth.css'
```

### 3. Configure o app

```js
// main.js
import { createApp } from 'vue'
import { genesi } from '@syntelnet/ui-vue'
import App from './App.vue'

createApp(App)
  .use(genesi({
    timeZone: 'America/Sao_Paulo',               // dia e hora mostrados
    messages: { dialog: { close: 'Fechar' } },   // só os textos que mudam
  }))
  .mount('#app')
```

### 4. Use

Cada peça entra pelo próprio caminho, e só ela vai para o pacote final:

```vue
<script setup>
import { Button } from '@syntelnet/ui-vue/button'
import { FormField } from '@syntelnet/ui-vue/form-field'
import { Input } from '@syntelnet/ui-vue/input'
</script>

<template>
  <FormField label="Nome" v-slot="{ field }">
    <Input v-bind="field" />
  </FormField>
  <Button>Salvar</Button>
</template>
```

O guia completo, até a primeira tela, está em
[Comece aqui](https://syntelnet.github.io/genesi/?path=/docs/introdu%C3%A7%C3%A3o-comece-aqui--vis%C3%A3o-geral).

### Dependências opcionais

Algumas peças dependem de uma biblioteca a mais, instalada só pelo projeto que as usa:

| Peça | Instalar |
|---|---|
| `data-table` | `@tanstack/vue-table` |
| `sortable-list` | `sortablejs` |
| `date-picker`, `calendar`, `date-range-field` | `@internationalized/date` |
| `rich-text-editor`, `message-composer` | `@tiptap/vue-3`, `@tiptap/starter-kit` e `@tiptap/extensions` |
| `code-snippet` com `language="auto"` | `highlight.js` |
| `chart-panel` | `chart.js` 4.4+ |
| `inertia` (adaptador) | `@inertiajs/vue3` 2.x |

## Temas

O tema escuro vale com a classe `dark` no `<html>`. O tema de um cliente fica no projeto dele, não no Genesi:
basta redefinir os papéis no CSS, depois do Tailwind.

```css
@layer base {
  :root {
    --primary: 15 98 254;
    --primary-hover: 0 80 230;
    --link: 15 98 254;
    --ring: 15 98 254;
  }
}
```

Os papéis apontam para a paleta de [`packages/tokens/src/palette.json`](packages/tokens/src/palette.json), com os
tons do Carbon. Os nomes de todas as variáveis estão em
[Fundamentos › Cores](https://syntelnet.github.io/genesi/?path=/docs/fundamentos-cores--vis%C3%A3o-geral).

## Integrações

**Roteador.** Os componentes com endereço usam um `<a>` comum. Num app com roteador, passe o link e a navegação
dele ao plugin:

```js
import { Link, router } from '@inertiajs/vue3'

app.use(genesi({ link: Link, visit: (href) => router.visit(href) }))
```

**Inertia.** O que depende do Inertia fica em `@syntelnet/ui-vue/inertia`, e o resto do pacote segue sem ele:
`inertiaNavigation()` (link, visita e aviso de alterações não salvas), `InfiniteTable` com `useServerList` (lista
com rolagem infinita, filtro e ordem no servidor), `showFlashAsToast` e `useExpiredRetry`.

**Casca do app.** `@syntelnet/ui-vue/shell` traz o `AppLayout` (cabeçalho, menu lateral que minimiza, conteúdo e
rodapé), o `AuthLayout` das telas de entrada e o `AccountMenu`. Os modelos de lista, detalhe, configurações e
cadastro estão em Modelos › Telas do app, no Storybook.

**Sites.** `Container`, `Surface` (com o material de vidro fosco), `SiteHeader`, `Hero`, `ContentSection` e
`Carousel` montam sites institucionais e vitrines. Duas páginas inteiras de exemplo estão em Modelos › Páginas de
site.

## Documentação

A documentação é um Storybook, publicado junto com cada versão dos pacotes em
**[syntelnet.github.io/genesi](https://syntelnet.github.io/genesi/)**:

| Seção | O que tem |
|---|---|
| Introdução | Comece aqui, princípios, arquitetura, qual controle usar e novidades |
| Fundamentos | Cores, tipografia, espaçamento e densidade, camadas, movimento, ícones, impressão, acessibilidade e escrita |
| Componentes | As peças básicas, cada uma com uma função |
| Padrões | Componentes combinados para uma tarefa: formulário, lista, cabeçalho de página |
| Extras | Peças para um tipo de projeto: horário de funcionamento, animação explicativa, gráficos |
| Modelos | Telas e páginas montadas, prontas para servir de partida |

Cada componente traz quando usar e quando não usar, o teclado, os textos e todos os estados, no tema claro e no
escuro.

## Arquitetura

```
tokens  →  recipes  →  componentes  →  padrões  →  extras  →  modelos
```

Cada camada usa só as de baixo, e um teste confere. Os tokens e as receitas não dependem de framework. Os
componentes e padrões são Vue 3 sobre o reka-ui, que cuida do teclado, do foco e dos atributos ARIA. A explicação
completa, com a regra de idioma e o glossário de propriedades, está em
[Introdução › Arquitetura](https://syntelnet.github.io/genesi/?path=/docs/introdu%C3%A7%C3%A3o-arquitetura--vis%C3%A3o-geral).

## Desenvolvimento

Node 24 (`.nvmrc`) e pnpm pelo Corepack.

```sh
nvm use
corepack pnpm install
corepack pnpm storybook          # http://localhost:6006
corepack pnpm test               # testes de todos os pacotes
corepack pnpm build              # tokens, logotipos e tipos
corepack pnpm build-storybook && corepack pnpm --filter @syntelnet/docs a11y   # acessibilidade de todas as histórias
```

| Pasta | O que tem |
|---|---|
| `packages/tokens` | Paleta e papéis de cor dos temas |
| `packages/recipes` | Receitas (cva) de cada variação |
| `packages/ui-vue` | Componentes, padrões, extras, casca e adaptador do Inertia |
| `packages/brand` | Logotipos e Brain-Red; os originais ficam em `source/` |
| `apps/docs` | Storybook, páginas de fundamentos e modelos |

## Versionamento

O Genesi segue o [SemVer](https://semver.org/lang/pt-BR/) e ainda está na série 0.x: uma versão menor pode trazer
mudanças incompatíveis, sempre descritas no `CHANGELOG.md`. Um nome que muda continua valendo por uma versão, com
um aviso no console durante o desenvolvimento, antes de sair.

As mudanças são registradas com o [Changesets](https://github.com/changesets/changesets). Os pacotes saem pelo
workflow Pacotes, disparado à mão: com os testes passando, ele junta os changesets pendentes numa versão, publica no
npm com a prova de origem (provenance), cria uma tag e uma release por pacote, com o texto do `CHANGELOG.md`, e publica a documentação, que
assim descreve sempre a versão que se instala.

## Contribuir

Pull requests são bem-vindos. Antes de abrir um, leia o [CONTRIBUTING.md](CONTRIBUTING.md): onde cada coisa mora,
como se chama e o que precisa estar pronto (histórias com todos os estados, guia de uso, testes e acessibilidade
sem violações). Mudança que alguém de fora vai notar leva um changeset (`corepack pnpm changeset`).

## Licença

O código do Genesi está sob a [licença MIT](LICENSE).

O nome Syntel, os logotipos e o símbolo Brain-Red, incluindo o pacote `@syntelnet/brand`, são marcas da Syntel
Soluções e não fazem parte da licença MIT: veja [`packages/brand/LICENSE`](packages/brand/LICENSE).

A forma dos componentes se inspira no [IBM Carbon Design System](https://carbondesignsystem.com), que não é afiliado
a este projeto.
