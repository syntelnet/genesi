import { Mail, MapPin } from 'lucide-vue-next'
import SiteHeader from './SiteHeader.vue'
import { Button } from '../../components/button'

// Marca fictícia dos exemplos
const symbol = './exemplos/logo.svg'
const symbolWhite = './exemplos/logo-branco.svg'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Cabeçalho de site: marca, navegação principal e ações. No celular, os links vão para um painel.',
  avoid: 'Nas telas de sistema, `AppLayout`, que tem cabeçalho e menu lateral.',
  keyboard: [
    ['Tab', 'Passa pela marca, links e ações'],
    ['Enter', 'Abre o link ou o menu, no celular'],
    ['Esc', 'Fecha e devolve o foco a quem abriu'],
  ],
  content: 'Até seis links, com uma ou duas palavras. Uma ação de destaque, no máximo (**Fale conosco**).',
}

export default {
  id: 'padrões-siteheader',
  title: 'Padrões e exemplos/Site/SiteHeader',
  tags: ['preview'],
  component: SiteHeader,
  parameters: {
    layout: 'fullscreen',
    docs: {
      guide,
      description: {
        component:
          'Cabeçalho de site (institucional, vitrine, catálogo): marca, navegação principal e ações. No computador, os links ficam na barra, e o atual leva a linha de baixo, como as abas; abaixo de 1024 px, ficam num painel aberto pelo botão de menu (Esc fecha e devolve o foco). `material="frosted"` deixa a barra de vidro fosco: a página passa por trás, desfocada. `position`: `sticky` (padrão), `fixed` (sobre a abertura) ou `static`. A linha de baixo aparece quando a página rola, separando a barra do conteúdo. `#top` põe uma faixa estreita acima da navegação (contato, idioma), na mesma superfície e só no computador; `#panel` acrescenta conteúdo no fim do painel do celular.',
      },
    },
  },
  args: {
    material: 'frosted',
    position: 'sticky',
    items: [
      { label: 'Produto', href: '/produto', current: true },
      { label: 'Preços', href: '/precos' },
      { label: 'Clientes', href: '/clientes' },
      { label: 'Blog', href: '/blog' },
      { label: 'Sobre', href: '/sobre' },
    ],
  },
  argTypes: {
    material: { control: 'inline-radio', options: ['solid', 'frosted'] },
    position: { control: 'inline-radio', options: ['sticky', 'fixed', 'static'] },
  },
}

const brand = `<template #brand><a href="#" class="flex items-center gap-2 font-heading text-lg font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"><img :src="symbol" alt="" width="26" height="26" class="dark:hidden" /><img :src="symbolWhite" alt="" width="26" height="26" class="hidden dark:block" /><span>Acme</span></a></template>`
const actions = `<template #actions><Button size="sm">Fale conosco</Button></template>`
// Conteúdo que rola por trás da barra, numa caixa com rolagem própria
const content = `<img src="./exemplos/dia.svg" alt="" class="block h-[640px] w-full object-cover" />
  <div class="space-y-4 p-6"><p v-for="n in 8" :key="n" class="max-w-prose text-muted-foreground">Parágrafo de exemplo para rolar por trás do cabeçalho. A barra continua legível sobre a foto, o texto e as cores.</p></div>`

export const Padrao = {
  name: 'Vidro sobre conteúdo rolando',
  parameters: { docs: { description: { story: 'Role a caixa: a foto passa por trás da barra, desfocada. Aqui a linha de baixo está sempre visível (`bordered`), porque quem rola é a caixa, não a página.' } } },
  render: (args) => ({
    components: { SiteHeader, Button },
    setup: () => ({ args, symbol, symbolWhite }),
    template: `<div class="h-[420px] overflow-y-auto"><SiteHeader v-bind="args" bordered>${brand}${actions}</SiteHeader>${content}</div>`,
  }),
}

export const Solido = {
  name: 'Sólido',
  args: { material: 'solid' },
  render: Padrao.render,
}

export const Celular = {
  name: 'No celular, com o menu aberto',
  parameters: { docs: { description: { story: 'Abaixo de 1024 px, os links e as ações vão para o painel do botão de menu.' } } },
  globals: { viewport: { value: 'mobile', isRotated: false } },
  play: async ({ canvasElement }) => canvasElement.querySelector('button[aria-controls]')?.click(),
  render: Padrao.render,
}

export const ComFaixa = {
  name: 'Com faixa de informações',
  parameters: { docs: { description: { story: 'A faixa `#top` fica dentro da mesma superfície (um vidro só) e some abaixo de 1024 px; o que precisa existir no celular vai também em `#panel`.' } } },
  render: (args) => ({
    components: { SiteHeader, Button, Mail, MapPin },
    setup: () => ({ args, symbol, symbolWhite }),
    template: `<div class="h-[420px] overflow-y-auto"><SiteHeader v-bind="args" bordered>${brand}${actions}
      <template #top>
        <span class="flex items-center gap-4"><a href="mailto:contato@example.com" class="inline-flex items-center gap-1.5 hover:text-foreground hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"><Mail class="size-3.5" aria-hidden="true" /> contato@example.com</a><span class="inline-flex items-center gap-1.5"><MapPin class="size-3.5" aria-hidden="true" /> Brasil</span></span>
        <span>Atendimento de segunda a sexta, das 9h às 18h</span>
      </template>
      <template #panel><a href="mailto:contato@example.com" class="text-sm text-muted-foreground hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">contato@example.com</a></template>
    </SiteHeader>${content}</div>`,
  }),
}
