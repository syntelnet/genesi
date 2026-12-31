import { ref } from 'vue'
import FormField from '../../blocks/form-field/FormField.vue'
import { ColorPicker } from '../../neutral/color-picker'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Uma cor livre em #RRGGBB, digitada ou escolhida entre sugestões: fundo de um destaque, cor de um texto sobre imagem.',
  avoid: 'Para uma cor de uma paleta fixa, escolhida pelo nome (cor de categoria), `SwatchPicker`.',
  keyboard: [
    ['Tab', 'Chega ao controle'],
    ['Enter', 'Abre as sugestões, no botão da cor'],
    ['Esc', 'Fecha e devolve o foco a quem abriu'],
  ],
  content: 'Erro diz o formato: **Use o formato #RRGGBB.** Se a cor vai ter texto por cima, avise na ajuda que o contraste precisa ser conferido.',
}

export default {
  id: 'componentes-colorpicker',
  title: 'Componentes/Formulários/ColorPicker',
  tags: ['stable'],
  component: ColorPicker,
  parameters: { docs: { guide, description: { component: 'Cor de categoria ou destaque. Digitar o código (#RGB ou #RRGGBB), escolher uma sugestão ou "Outra cor". Avisa quando texto branco fica ilegível sobre a cor escolhida.' } } },
}

const render = (props = {}) => () => ({
  components: { ColorPicker, FormField },
  setup: () => ({ value: ref(props.value ?? ''), props }),
  template: `
    <div class="max-w-sm">
      <FormField label="Cor da categoria" :error="props.error" v-slot="{ field }"><ColorPicker v-bind="field" v-model="value" :disabled="props.disabled" /></FormField>
      <p class="mt-3 text-xs text-muted-foreground">Valor: {{ value || 'vazio' }}</p>
    </div>`,
})

export const Vazio = { render: render() }
export const Escolhida = { render: render({ value: '#1F4FB8' }) }
export const PoucoContraste = { name: 'Pouco contraste', render: render({ value: '#F1C21B' }) }
export const ComErro = { name: 'Com erro', render: render({ error: 'Escolha uma cor.' }) }
export const Desabilitado = { render: render({ value: '#198038', disabled: true }) }
