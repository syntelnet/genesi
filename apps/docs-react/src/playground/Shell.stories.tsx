import { Shell } from './Shell'

export default {
  id: 'framework-playground-casca',
  title: 'Playground/Casca',
  component: Shell,
  tags: ['!autodocs', 'preview'],
  parameters: { layout: 'fullscreen', controls: { disable: true }, docs: { description: { component: 'A casca do app sem marca, com logotipo, rodapé e assinatura que se ligam e desligam, ao lado da casca publicada.' } } },
}

export const Playground = { name: 'Casca' }
