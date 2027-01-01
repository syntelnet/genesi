import Hero from './Hero.vue'
import Tag from '../tag/Tag.vue'
import { Button } from '../../components/button'
import { GenesiScope } from '../../scope/index.js'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Abertura de uma página de site: chamada, o único `h1`, explicação e até duas ações, com imagem ou vídeo.',
  avoid: 'Nas telas de sistema, em que o título fica no cabeçalho do `AppLayout`. Para as outras partes da página, `ContentSection`.',
  content: 'Título que diz o benefício em poucas palavras; explicação de uma ou duas frases. Uma ação principal e, se precisar, uma secundária.',
}

export default {
  id: 'padrões-hero',
  title: 'Padrões e exemplos/Site/Hero',
  tags: ['preview'],
  component: Hero,
  parameters: {
    layout: 'fullscreen',
    docs: {
      guide,
      description: {
        component:
          'Abertura de uma página de site: chamada, título (o único h1), explicação e ações, com imagem ao lado (`#media`) ou foto e vídeo ao fundo (`#background`). Com mídia ao fundo, uma película do fundo do tema cobre o lado do texto, para manter o contraste; com mídia escura, a classe `dark` no Hero põe o trecho no tema escuro. `offset` começa embaixo de um `SiteHeader` fixo; `fill` ocupa quase a altura da tela.',
      },
    },
  },
  args: {
    eyebrow: 'Planejamento e gestão',
    title: 'Todo o trabalho da equipe num só lugar',
    description: 'Projetos, prazos e relatórios no mesmo painel, do primeiro dia à entrega.',
    align: 'start',
  },
  argTypes: { align: { control: 'inline-radio', options: ['start', 'center'] } },
}

const actions = `<template #actions><Button size="lg">Começar agora</Button><Button size="lg" variant="outline">Ver como funciona</Button></template>`

export const ComImagem = {
  name: 'Com imagem ao lado',
  render: (args) => ({
    components: { Hero, Button, Tag },
    setup: () => ({ args, tags: ['Projetos', 'Relatórios', 'Equipes', 'Integrações'] }),
    template: `<Hero v-bind="args">${actions}
      <template #meta><ul class="flex flex-wrap gap-2" aria-label="Áreas"><li v-for="tag in tags" :key="tag"><Tag tone="outline">{{ tag }}</Tag></li></ul></template>
      <template #media><img src="./exemplos/mesa.svg" alt="Mesa de trabalho com um painel de indicadores na tela" class="aspect-[4/3] w-full object-cover" /></template>
    </Hero>`,
  }),
}

export const MidiaAoFundo = {
  name: 'Mídia ao fundo, no escuro',
  args: { eyebrow: 'Biblioteca', title: 'Modelos e guias para começar mais rápido', description: 'Planilhas, roteiros e ferramentas prontos para adaptar ao seu trabalho.' },
  render: (args) => ({
    components: { Hero, Button, GenesiScope },
    setup: () => ({ args }),
    template: `<GenesiScope mode="dark"><Hero v-bind="args" fill>
      <template #background><img src="./exemplos/noite.svg" alt="" class="h-full w-full object-cover object-right" /></template>
      <template #actions><Button size="lg">Explorar</Button><Button size="lg" variant="outline">Saiba mais</Button></template>
    </Hero></GenesiScope>`,
  }),
}

export const Centrada = {
  name: 'Centrada, sem mídia',
  args: { align: 'center' },
  render: (args) => ({ components: { Hero, Button }, setup: () => ({ args }), template: `<Hero v-bind="args">${actions}</Hero>` }),
}
