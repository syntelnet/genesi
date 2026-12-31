import { BrainRed } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'O símbolo da Syntel animado, em aberturas e telas de espera, com o símbolo em destaque.',
  avoid: 'Ao lado de texto ou em barras e rodapés: lá vai o símbolo parado ou o `SyntelCredit`.',
  content: 'É decorativo: o nome da Syntel vai no texto ao lado. Com menos movimento pedido no sistema, fica parado.',
}

export default {
  id: 'extras-brainred',
  title: 'Compatibilidade/BrainRed',
  tags: ['stable'],
  component: BrainRed,
  args: { size: 64, animated: true },
  argTypes: {
    size: { control: { type: 'range', min: 16, max: 160, step: 4 } },
    circuitColor: { control: 'color' },
  },
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'O símbolo da Syntel, o Brain-Red, animado no centro de um processador: a cada disparo sorteado, o impulso nasce no centro do cérebro, corre até a borda e segue pelos circuitos; uma luz percorre o contorno. Para aberturas e telas de espera, com o símbolo em destaque. É decorativo: o nome da Syntel vai no texto ao lado. Com "menos movimento" pedido no sistema, fica parado. O desenho e o ritmo vêm de `@syntelnet/brand/brain-red`, sem dependência de framework.',
      },
    },
  },
}

export const Padrao = { name: 'Padrão' }

export const Parado = { name: 'Parado', args: { animated: false } }

export const CorUnica = { name: 'Circuitos de uma cor', args: { circuitColor: '#960018' } }

export const Tamanhos = {
  name: 'Tamanhos',
  render: (args) => ({
    components: { BrainRed },
    setup: () => ({ args, sizes: [24, 48, 96] }),
    template: `<div class="flex flex-wrap items-center gap-4 overflow-hidden">
      <BrainRed v-for="size in sizes" :key="size" v-bind="args" :size="size" />
    </div>`,
  }),
}

export const ComONome = {
  name: 'Com o nome',
  render: (args) => ({
    components: { BrainRed },
    setup: () => ({ args }),
    template: `<div class="flex items-center gap-1">
      <BrainRed v-bind="args" :size="40" />
      <span class="font-heading text-2xl font-semibold text-foreground">Syntel</span>
    </div>`,
  }),
}
