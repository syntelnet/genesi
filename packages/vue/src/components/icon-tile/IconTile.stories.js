import { IconTile } from '.'
import { PALETTE } from '@genesi/core/palette'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Reconhecer um item de relance numa lista pela cor e pelo ícone: categoria, etiqueta, tipo.',
  avoid: 'Para situação, `StatusIndicator`: a cor aqui é identidade. Como único jeito de dizer o que é o item, nunca: o nome vai ao lado.',
  content: 'O ícone repete o sentido do nome (uma sacola para Compras), sem inventar metáfora. É decorativo: o leitor de tela lê o nome.',
}

export default {
  id: 'componentes-icontile',
  title: 'Componentes/Estrutura/IconTile',
  tags: ['preview'],
  component: IconTile,
  argTypes: {
    size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] },
    color: { control: 'select', options: PALETTE.map((color) => color.value) },
  },
  args: { icon: 'Utensils', color: 'orange', size: 'md' },
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Ícone em branco sobre um quadrado da cor de um item (categoria, etiqueta), para reconhecer de relance numa lista. A cor é identidade, nunca situação: vem da mesma paleta do `SwatchPicker`. O nome do item fica sempre ao lado, em texto.',
      },
    },
  },
}

export const Padrao = { name: 'Padrão' }

export const Tamanhos = {
  render: () => ({
    components: { IconTile },
    template: `<div class="flex items-end gap-4"><IconTile icon="Utensils" color="orange" size="sm" /><IconTile icon="Utensils" color="orange" /><IconTile icon="Utensils" color="orange" size="lg" /></div>`,
  }),
}

export const NaLista = {
  name: 'Na lista',
  render: () => ({
    components: { IconTile },
    setup: () => ({
      items: [
        { name: 'Alimentação', icon: 'Utensils', color: 'orange' },
        { name: 'Saúde e beleza', icon: 'HeartPulse', color: 'pink' },
        { name: 'Tecnologia', icon: 'Laptop', color: 'blue' },
        { name: 'Casa e decoração', icon: 'Sofa', color: 'teal' },
      ],
    }),
    template: `
      <ul class="max-w-sm divide-y divide-border border-y border-border">
        <li v-for="item in items" :key="item.name" class="flex items-center gap-3 py-2"><IconTile :icon="item.icon" :color="item.color" size="sm" /><span class="text-sm">{{ item.name }}</span></li>
      </ul>`,
  }),
}
