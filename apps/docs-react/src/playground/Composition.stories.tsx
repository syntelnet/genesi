import { Composition } from './Composition'

export default {
  id: 'framework-playground-composição',
  title: 'Playground/Composição',
  component: Composition,
  tags: ['!autodocs', 'preview'],
  parameters: { layout: 'fullscreen', controls: { disable: true }, docs: { description: { component: 'A mesma tarefa com as mesmas primitivas, montada em duas estruturas.' } } },
}

export const Playground = { name: 'Composição' }
// As duas telas, sem o código: é a demonstração da abertura da documentação
export const LadoALado = { name: 'Lado a lado', args: { compact: true } }
