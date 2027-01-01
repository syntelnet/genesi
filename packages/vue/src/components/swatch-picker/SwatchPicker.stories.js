import { ref } from 'vue'
import { SwatchPicker } from '.'
import FieldGroup from '../../blocks/field-group/FieldGroup.vue'
import { PALETTE } from '@genesi/core/palette'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Cor de uma paleta fixa, escolhida pelo nome: cor de categoria, etiqueta, agenda.',
  avoid: 'Para uma cor livre em #RRGGBB, `ColorPicker`. Para situação (sucesso, erro), as cores de situação, nunca uma escolha da pessoa.',
  keyboard: [
    ['Tab', 'Chega à cor escolhida'],
    ['Setas', 'Trocam a cor'],
    ['Espaço', 'Escolhe a cor em foco'],
  ],
  content: 'Cada cor com um nome comum (**Azul**, **Verde-azulado**), que o leitor de tela lê e que aparece ao lado da escolhida.',
}

export default {
  id: 'componentes-swatchpicker',
  title: 'Componentes/Formulários/SwatchPicker',
  tags: ['stable'],
  component: SwatchPicker,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Escolha de uma cor numa paleta fixa, por nome, como a cor da categoria. As setas trocam a cor e o leitor de tela ouve o nome de cada uma; o nome da escolhida aparece ao lado. ' +
          'Para uma cor livre em #RRGGBB (destaque, marca), use `ColorPicker`.',
      },
    },
  },
}

export const CorDaCategoria = {
  name: 'Cor da categoria',
  render: () => ({
    components: { SwatchPicker, FieldGroup },
    setup: () => ({ color: ref('pink'), PALETTE }),
    template: `
      <div class="max-w-md">
        <FieldGroup legend="Cor" v-slot="{ field }">
          <SwatchPicker v-bind="field" v-model="color" :options="PALETTE" />
        </FieldGroup>
      </div>`,
  }),
}

export const ComErro = {
  name: 'Com erro',
  render: () => ({
    components: { SwatchPicker, FieldGroup },
    setup: () => ({ color: ref(''), PALETTE }),
    template: `
      <div class="max-w-md">
        <FieldGroup legend="Cor" error="Escolha a cor da categoria." v-slot="{ field }">
          <SwatchPicker v-bind="field" v-model="color" :options="PALETTE" />
        </FieldGroup>
      </div>`,
  }),
}

export const Desabilitada = {
  render: () => ({
    components: { SwatchPicker },
    setup: () => ({ color: ref('blue'), PALETTE }),
    template: '<SwatchPicker v-model="color" :options="PALETTE" disabled aria-label="Cor" />',
  }),
}
