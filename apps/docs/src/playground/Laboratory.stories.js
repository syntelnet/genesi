import Laboratory from './Laboratory.vue'

export default {
  id: 'framework-playground-laboratório',
  title: 'Playground/Laboratório',
  component: Laboratory,
  tags: ['!autodocs', 'preview'],
  parameters: { layout: 'fullscreen', controls: { disable: true }, docs: { description: { component: 'Duas identidades com os mesmos componentes, e um editor que muda cada valor na hora.' } } },
}

export const Playground = { name: 'Laboratório' }
