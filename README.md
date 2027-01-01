<h1 align="center">Genesi.</h1>

<p align="center">
  <strong>Construa seu design system com React ou Vue.</strong><br>
  Duas identidades podem compartilhar o comportamento e mudar a aparência e a composição.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@syntelnet/ui-vue"><img src="https://img.shields.io/npm/v/@syntelnet/ui-vue?label=ui-vue" alt="Versão do @syntelnet/ui-vue no npm"></a>
  <a href="https://www.npmjs.com/package/@syntelnet/ui-react"><img src="https://img.shields.io/npm/v/@syntelnet/ui-react?label=ui-react" alt="Versão do @syntelnet/ui-react no npm"></a>
  <a href="https://github.com/syntelnet/genesi/actions/workflows/docs.yml"><img src="https://github.com/syntelnet/genesi/actions/workflows/docs.yml/badge.svg" alt="Documentação"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/licen%C3%A7a-MIT-blue" alt="Licença MIT"></a>
  <img src="https://img.shields.io/badge/Vue-3.5-42b883" alt="Vue 3.5">
  <img src="https://img.shields.io/badge/React-19-58c4dc" alt="React 19">
  <img src="https://img.shields.io/badge/Tailwind-3.4%20%7C%204-38bdf8" alt="Tailwind 3.4 e 4">
  <img src="https://img.shields.io/badge/meta-WCAG%202.2%20AA-5a3fc0" alt="Meta: WCAG 2.2 AA">
</p>

<p align="center">
  <a href="https://syntelnet.github.io/genesi/"><strong>Documentação</strong></a> ·
  <a href="https://syntelnet.github.io/genesi/?path=/story/framework-playground-laborat%C3%B3rio--playground">Playground</a> ·
  <a href="https://syntelnet.github.io/genesi/?path=/docs/primeiros-passos-comece-aqui--vis%C3%A3o-geral">Comece aqui</a> ·
  <a href="https://syntelnet.github.io/genesi/?path=/docs/componentes-qual-controle-usar--vis%C3%A3o-geral">Qual controle usar</a> ·
  <a href="https://syntelnet.github.io/genesi/?path=/docs/refer%C3%AAncia-novidades--vis%C3%A3o-geral">Novidades</a> ·
  <a href="CONTRIBUTING.md">Contribuir</a>
</p>

---

## Sumário

- [O que dá para usar hoje](#o-que-dá-para-usar-hoje)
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

## O que dá para usar hoje

| Parte | Situação |
|---|---|
| **97 peças** em Vue e em React, com cores, cantos e fontes configuráveis | **Publicado** no npm, na série 0.x, como `@syntelnet/ui-vue` e `@syntelnet/ui-react` |
| Identidade em dados, e receitas que trocam a forma e a composição de **8 peças** | **Experimental**: está no npm, nas entradas com `experimental` no nome, e pode mudar em qualquer versão |
| Pacotes sem nenhuma marca, para ser a base do seu design system | **Candidato local**: [gere e experimente](distribution/RELEASE.md). São os `@genesi/*`, cuja primeira versão, a 0.1.0, ainda não está no npm |

Os pacotes publicados vêm com um tema próprio, com botão preto, links em carmim e as fontes Inter e Archivo. A documentação usa outra aparência, neutra. Para ter as
cores dela, ou as suas, veja [O que instalar hoje](https://syntelnet.github.io/genesi/?path=/docs/primeiros-passos-o-que-instalar-hoje--vis%C3%A3o-geral).

O destino e as fronteiras do projeto estão na [visão](VISION.md), e as fases, no [roteiro](ROADMAP.md).

## Destaques

- **A identidade é sua.** As cores são papéis (`primary`, `layer`, `muted-foreground`), não tons: redefina meia dúzia de variáveis no CSS, sem mexer em componente. Cantos
  e fontes também são papéis.
- **A forma também, onde já chegou.** Em oito peças, uma identidade troca o desenho e a disposição de cada parte, e o teclado, o foco e a validação ficam iguais. Veja Norte e Sul,
  duas empresas fictícias, no [Playground](https://syntelnet.github.io/genesi/?path=/story/framework-playground-composi%C3%A7%C3%A3o--playground).
- **Acessibilidade conferida, com a WCAG 2.2 AA como meta.** Cada história passa pelo axe nos dois temas, e é percorrida só com o teclado, em 320 px e com o texto em 200%, a
  cada pull request. Falta a escuta com leitor de tela, por uma pessoa: o que já se confere e o que não está em [quality/](quality/README.md).
- **Componentes, padrões e extras.** De botões e campos a tabelas com rolagem infinita, horário de
  funcionamento, linha do tempo, editor de texto e a casca completa de um app, cada uma com seus estados e o guia
  de quando usar.
- **Vue e React, com a mesma API.** A forma de cada variação vive em funções (cva) que devolvem classes, e as
  regras sem framework (datas, máscaras, textos, linha do tempo) num pacote comum: as duas versões partem delas, e
  cada história do React é comparada, imagem por imagem, com a mesma do Vue. As poucas diferenças conhecidas ficam
  [escritas, uma a uma](inventory/CATALOG.md#exceções).
- **Leve no projeto.** Os componentes vão em código-fonte e entram um a um, pelo próprio caminho: uma tela de
  formulário acrescenta cerca de 18 KB (gzip) ao Vue.
- **Do celular ao papel.** Densidade de documento, impressão e conferência em preto e branco fazem parte dos
  fundamentos.
- **Textos traduzíveis.** Português por padrão, com cada texto fixo trocável pelo plugin, e datas no formato do
  idioma.

## Pacotes

| Pacote | No npm | O que tem |
|---|---|---|
| [`@syntelnet/ui-vue`](packages/ui-vue) | 0.7.0 | Componentes, padrões e extras para Vue 3, sobre o [reka-ui](https://reka-ui.com) |
| [`@syntelnet/ui-react`](packages/ui-react) | 0.4.0 | Os mesmos componentes, padrões e extras para React 19, sobre o [Ark UI](https://ark-ui.com) |
| [`@syntelnet/core`](packages/core) | 0.3.0 | As regras sem framework que o Vue e o React dividem: datas, máscaras, horário de funcionamento, linha do tempo e os textos fixos |
| [`@syntelnet/tokens`](packages/tokens) | 0.5.0 | Paleta e papéis de cor, forma e movimento: CSS, JavaScript com tipos, preset do Tailwind 3 e `theme.css` do Tailwind 4 |
| [`@syntelnet/recipes`](packages/recipes) | 0.5.0 | A forma de cada componente com variação (variantes, tamanhos, tons), em funções que devolvem classes |
| [`@genesi/vue`](distribution) | não publicado | Os componentes em Vue, sem a marca de ninguém: a base de um design system seu |
| [`@genesi/react`](distribution) | não publicado | Os mesmos, em React |
| [`@genesi/base`](distribution) | não publicado | Papéis, receitas, textos e regras. Vem com os dois acima |
| [`@syntelnet/brand`](packages/brand) | 0.4.0 | Os logotipos de quem mantém o Genesi., com licença própria. Os componentes publicados o trazem por compatibilidade; não é preciso usá-lo |

O histórico de cada pacote fica no `CHANGELOG.md` da pasta dele.

## Começando

**Requisitos:** Vue 3.5+ (ou React 19+), Tailwind CSS 4 (ou 3.4) e um bundler, como o Vite; no Vue, que compile `.vue`.

### 1. Instale

```sh
npm install @syntelnet/ui-vue
```

O pacote traz junto os tokens, as receitas, as fontes, o pacote de marca e as bibliotecas de base (reka-ui, Lucide, VueUse).

### 2. Importe os estilos

```css
/* app.css */
@import 'tailwindcss';
@import '@syntelnet/ui-vue/styles.css';
```

Essa linha traz o tema claro e escuro, as fontes Inter e Archivo, os plugins do Tailwind e as pastas que ele precisa
ler.

<details>
<summary>Com o Tailwind 3</summary>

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

E as fontes, no `main.js`: `import '@syntelnet/tokens/fonts.css'`.

</details>

### 3. Registre o plugin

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
[Comece aqui](https://syntelnet.github.io/genesi/?path=/docs/primeiros-passos-comece-aqui--vis%C3%A3o-geral).

<details>
<summary>Com React</summary>

```sh
npm install @syntelnet/ui-react
```

```css
/* app.css */
@import 'tailwindcss';
@import '@syntelnet/ui-react/styles.css';
```

```tsx
import { GenesiProvider } from '@syntelnet/ui-react'
import { Button } from '@syntelnet/ui-react/button'
import { FormField } from '@syntelnet/ui-react/form-field'
import { Input } from '@syntelnet/ui-react/input'

<GenesiProvider timeZone="America/Sao_Paulo">
  <FormField label="Nome">{(field) => <Input {...field} />}</FormField>
  <Button>Salvar</Button>
</GenesiProvider>
```

Os nomes, as propriedades e o visual são os do Vue: `v-model` vira `value` e `onValueChange`, e um slot vira uma
propriedade ou uma função. A tabela completa e as peças com biblioteca própria estão no
[README do pacote](packages/ui-react).

</details>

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

## Temas

O tema escuro vale com a classe `dark` no `<html>`. As cores da sua organização não ficam no Genesi., e sim no seu projeto:
basta redefinir os papéis no CSS, depois do Tailwind.

```css
:root {
  --primary: 15 98 254;
  --primary-hover: 0 80 230;
  --link: 15 98 254;
  --ring: 15 98 254;
}
.dark {
  --primary: 120 169 255;
  --primary-hover: 166 200 255;
  --primary-foreground: 22 22 22;
  --link: 120 169 255;
  --ring: 120 169 255;
}
```

Não ponha essas regras dentro de `@layer`: o tema do pacote está fora de camada e venceria.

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
cadastro estão em Padrões e exemplos › Telas do app, no Storybook.

**Sites.** `Container`, `Surface` (com o material de vidro fosco), `SiteHeader`, `Hero`, `ContentSection` e
`Carousel` montam sites institucionais e vitrines. Duas páginas inteiras de exemplo estão em Padrões e exemplos ›
Site › Páginas de site, na documentação em Vue.

## Documentação

A documentação é publicada junto com cada versão dos pacotes em **[syntelnet.github.io/genesi](https://syntelnet.github.io/genesi/)**. Escolha React ou Vue
na abertura ou no alto do menu: dali em diante, o código, a busca e o catálogo são só os da sua escolha, e trocar mantém a página aberta. São dois Storybooks com as
mesmas páginas, na mesma ordem:

| Seção | O que tem |
|---|---|
| Introdução | O que é o Genesi., o que já dá para usar e os princípios |
| Primeiros passos | Instalar, configurar e montar a primeira tela |
| Fundamentos | Cores, tipografia, espaçamento e densidade, camadas, movimento, ícones, acessibilidade e escrita |
| Criar seu design system | Tema, identidade, receitas e composição, com o que é **experimental** e os limites de hoje |
| Componentes | O catálogo com busca, qual controle usar e cada peça, por função: ações, formulários, navegação, dados |
| Padrões e exemplos | Peças combinadas para uma tarefa, e telas montadas para servir de partida |
| Playground | Duas identidades fictícias para mudar e comparar. **Experimental** |
| Outros formatos | Slide, documento, impressão e animação, com o que já existe de cada um |
| Referência | A API em comum, a orientação para agentes e as novidades de cada versão |
| Contribuir | A arquitetura do repositório e o que se confere |

Cada componente traz quando usar e quando não usar, o teclado, os textos e todos os estados, no tema claro e no
escuro.

Três caminhos curtos, com a saída esperada de cada passo: **Primeira tela**, para quem desenvolve; **Do desenho à peça**, para quem
desenha; **Da tela ao slide**, para quem comunica. Os [exemplos](examples/README.md) deles compilam num projeto de fora a cada pull request.

Agentes e scripts leem o mesmo conteúdo sem navegador: `llms.txt`, na raiz do Storybook, aponta a ficha de cada peça em Markdown, e `catalog.json` traz
tudo em dados. Os dois são gerados dos `exports`, dos tipos e das histórias, e separam o que está publicado, o que é experimental e o que é legado.

## Arquitetura

```
tokens  →  recipes  →  componentes  →  padrões  →  peças de um tipo de projeto  →  telas
```

Cada camada usa só as de baixo, e um teste confere. Os tokens, as receitas e o `core` não dependem de framework. Os
componentes e padrões existem em Vue 3, sobre o reka-ui, e em React 19, sobre o Ark UI; as duas bibliotecas cuidam
do teclado, do foco e dos atributos ARIA. A explicação
completa, com a regra de idioma, está em
[Contribuir › Arquitetura](https://syntelnet.github.io/genesi/?path=/docs/contribuir-arquitetura--vis%C3%A3o-geral).

## Desenvolvimento

Node 24 (`.nvmrc`) e pnpm pelo Corepack.

```sh
nvm use
corepack pnpm install
corepack pnpm storybook          # http://localhost:6006 (Vue)
corepack pnpm storybook:react    # http://localhost:6007 (React). Um não precisa do outro; com os dois, o seletor troca entre eles
corepack pnpm test               # testes de todos os pacotes
corepack pnpm build              # tokens, logotipos e tipos
corepack pnpm build-storybook && corepack pnpm --filter @syntelnet/docs a11y   # acessibilidade de todas as histórias
```

| Pasta | O que tem |
|---|---|
| `packages/tokens` | Paleta e papéis de cor dos temas |
| `packages/recipes` | Receitas (cva) de cada variação |
| `packages/core` | Regras sem framework, comuns ao Vue e ao React |
| `packages/ui-vue` | Componentes, padrões, extras, casca e adaptador do Inertia |
| `packages/ui-react` | Os mesmos, em React |
| `packages/brand` | Logotipos de quem mantém o Genesi.; os originais ficam em `source/` |
| `distribution` | A montagem dos pacotes sem marca e o candidato local |
| `apps/docs` | A documentação em Vue, na raiz do site, e as páginas de texto das duas |
| `apps/docs-react` | A documentação em React, publicada em `/react`: as mesmas páginas, com as histórias em React |

## Versionamento

O Genesi. segue o [SemVer](https://semver.org/lang/pt-BR/) e ainda está na série 0.x: uma versão menor pode trazer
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

O código do Genesi. está sob a [licença MIT](LICENSE).

O nome Syntel, os logotipos e o símbolo Brain-Red, incluindo o pacote `@syntelnet/brand`, são marcas da Syntel
Soluções e não fazem parte da licença MIT: veja [`packages/brand/LICENSE`](packages/brand/LICENSE).

A forma dos componentes se inspira no [IBM Carbon Design System](https://carbondesignsystem.com), que não é afiliado
a este projeto.
