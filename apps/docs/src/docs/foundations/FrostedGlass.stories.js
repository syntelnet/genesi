// Exemplos da página Fundamentos/Vidro fosco (VidroFosco.mdx); não aparecem sozinhos no menu. Só componentes públicos do Genesi.
import { Button } from '@syntelnet/ui-vue/button'
import { Surface } from '@syntelnet/ui-vue/surface'
import { TextLink } from '@syntelnet/ui-vue/text-link'
import { ContentSwitcher } from '@syntelnet/ui-vue/content-switcher'
import { SiteHeader } from '@syntelnet/ui-vue/site-header'
import { Tag } from '@syntelnet/ui-vue/tag'
import { ref } from 'vue'

export default {
  title: 'Interno/Fundamentos/Vidro fosco',
  tags: ['!autodocs', '!dev'],
  parameters: { layout: 'fullscreen' },
}

// Marca fictícia dos exemplos
const symbol = './exemplos/logo.svg'
const symbolWhite = './exemplos/logo-branco.svg'
const items = [
  { label: 'Produto', href: '/produto', current: true },
  { label: 'Preços', href: '/precos' },
  { label: 'Blog', href: '/blog' },
  { label: 'Sobre', href: '/sobre' },
]
const brand = `<template #brand><span class="flex items-center gap-2 font-heading text-lg font-semibold"><img :src="symbol" alt="" width="24" height="24" class="dark:hidden" /><img :src="symbolWhite" alt="" width="24" height="24" class="hidden dark:block" />Acme</span></template>`

// Conteúdo variado para passar por trás: foto clara, foto escura, cor da marca, texto
const scroller = `
  <img src="./exemplos/dia.svg" alt="" class="block h-72 w-full object-cover" />
  <div class="space-y-3 bg-background p-6"><p v-for="n in 3" :key="n" class="max-w-prose text-muted-foreground">Texto comum passando por trás da barra. O que está atrás fica perceptível e suave; o que está na barra continua nítido.</p></div>
  <img src="./exemplos/noite.svg" alt="" class="block h-72 w-full object-cover" />
  <div class="h-40 bg-brand"></div>
  <img src="./exemplos/mesa.svg" alt="" class="block h-72 w-full object-cover" />`

export const Cabecalho = {
  name: 'Cabeçalho com a página rolando atrás',
  render: () => ({
    components: { SiteHeader, Button },
    setup: () => ({ items, material: ref('frosted'), symbol, symbolWhite }),
    template: `<div class="h-[460px] overflow-y-auto focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring" tabindex="0" aria-label="Exemplo com rolagem">
      <SiteHeader :items="items" :material="material" bordered>${brand}
        <template #actions><Button size="sm" variant="outline" @click="material = material === 'frosted' ? 'solid' : 'frosted'">{{ material === 'frosted' ? 'Ver sólido' : 'Ver vidro' }}</Button></template>
      </SiteHeader>${scroller}
    </div>`,
  }),
}

const card = (title) => `<Surface material="frosted" bordered class="relative p-5">
  <p class="font-semibold">${title}</p>
  <p class="mt-1 text-sm text-muted-foreground">Texto secundário sobre o vidro.</p>
  <div class="mt-3 flex flex-wrap items-center gap-3"><Button size="sm">Ação</Button><TextLink href="#" standalone>Saiba mais</TextLink></div>
</Surface>`

const backgrounds = [
  { name: 'Foto clara', layer: `<img src="./exemplos/dia.svg" alt="" class="absolute inset-0 h-full w-full object-cover" />` },
  { name: 'Foto escura', layer: `<img src="./exemplos/noite.svg" alt="" class="absolute inset-0 h-full w-full object-cover" />` },
  { name: 'Cor da marca', layer: `<div class="absolute inset-0 bg-brand"></div>` },
  { name: 'Misturado: foto e texto', layer: `<img src="./exemplos/mesa.svg" alt="" class="absolute inset-0 h-1/2 w-full object-cover" /><p class="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden bg-background p-3 text-3xl font-semibold leading-tight text-foreground">Texto grande de fundo, com letras que cruzam a superfície</p>` },
]
const grid = (theme) => `<div class="${theme} grid gap-4 bg-background p-4 sm:grid-cols-2 xl:grid-cols-4">
  ${backgrounds.map((b) => `<div class="relative isolate flex min-h-56 items-center overflow-hidden p-4"><div class="absolute inset-0 -z-10" aria-hidden="true">${b.layer}</div>${card(b.name)}</div>`).join('')}
</div>`

export const Fundos = {
  name: 'Sobre fundos variados, nos dois temas',
  render: () => ({
    components: { Surface, Button, TextLink },
    template: `<div><p class="px-4 pt-4 text-sm font-semibold">Tema da página (troque no alto do Storybook)</p>${grid('')}<p class="px-4 pt-4 text-sm font-semibold">Trecho com a classe dark, escuro em qualquer tema</p>${grid('dark')}</div>`,
  }),
}

export const Contingencia = {
  name: 'Sem suporte ou com menos transparência',
  render: () => ({
    components: { Surface, Button, TextLink },
    template: `<div class="grid gap-4 p-4 sm:grid-cols-2">
      <div class="relative isolate flex min-h-56 items-center p-4"><img src="./exemplos/noite.svg" alt="" class="absolute inset-0 -z-10 h-full w-full object-cover" />${card('Vidro')}</div>
      <!-- O que o navegador sem backdrop-filter, ou com "menos transparência", mostra: a superfície sólida -->
      <div class="relative isolate flex min-h-56 items-center p-4 [&_.material-frosted]:![backdrop-filter:none] [--glass-alpha:1]"><img src="./exemplos/noite.svg" alt="" class="absolute inset-0 -z-10 h-full w-full object-cover" />${card('Contingência opaca')}</div>
    </div>`,
  }),
}

export const BarraDeFiltros = {
  name: 'Barra de filtros que acompanha a rolagem',
  render: () => ({
    components: { Surface, ContentSwitcher, Tag },
    setup: () => ({
      filter: ref('all'),
      options: [{ value: 'all', label: 'Todos' }, { value: 'm', label: 'Modelos' }, { value: 'g', label: 'Guias' }, { value: 'f', label: 'Ferramentas' }],
      covers: ['painel', 'agenda', 'mapa', 'relatorio', 'apresentacao', 'calculadora'],
    }),
    template: `<div class="h-[420px] overflow-y-auto bg-background focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring" tabindex="0" aria-label="Catálogo de exemplo">
      <Surface material="frosted" class="sticky top-0 z-10 border-b border-border px-4 py-3"><ContentSwitcher v-model="filter" label="Tipo" :options="options" size="sm" /></Surface>
      <ul class="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3"><li v-for="cover in covers" :key="cover"><img :src="'./exemplos/capas/' + cover + '.svg'" alt="" class="aspect-video w-full object-cover" /><Tag class="mt-2">Exemplo</Tag></li></ul>
    </div>`,
  }),
}
