import Planning from './Planning.vue'

export default {
  id: 'framework-playground-planejamento',
  title: 'Outros formatos/Planejamento',
  component: Planning,
  tags: ['!autodocs', 'preview'],
  parameters: { layout: 'fullscreen', controls: { disable: true }, docs: { description: { component: 'Uma mudança de prazo em gráfico, tabela, animação, slides, memorando e folha A4, com as duas identidades.' } } },
}

export const Playground = { name: 'Planejamento' }
