import { Recipes } from './Recipes'

export default {
  id: 'framework-playground-receitas',
  title: 'Playground/Receitas',
  component: Recipes,
  tags: ['!autodocs', 'preview'],
  parameters: { layout: 'fullscreen', controls: { disable: true }, docs: { description: { component: 'Os mesmos componentes com a receita padrão, uma que soma e uma que substitui, e uma composição feita com as partes.' } } },
}

export const Playground = { name: 'Receitas' }
