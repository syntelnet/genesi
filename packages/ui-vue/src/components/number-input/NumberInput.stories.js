import { ref } from 'vue'
import FormField from '../../blocks/form-field/FormField.vue'
import { NumberInput } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Um número com limites ou passos: quantidade, porcentagem, prazo em dias. Botões de mais e menos para ajustar sem digitar.',
  avoid: 'Para número que não é quantidade (documento, telefone, código), `MaskedInput`. Para um intervalo visual, um controle deslizante.',
  keyboard: [
    ['Seta para cima', 'Aumenta um passo'],
    ['Seta para baixo', 'Diminui um passo'],
    ['Page Up', 'Aumenta dez passos'],
    ['Page Down', 'Diminui dez passos'],
    ['Home', 'Vai ao mínimo'],
    ['End', 'Vai ao máximo'],
  ],
  content: 'Unidade no rótulo ou no formato (**Prazo (dias)**). Com limite, a ajuda diz qual é: **De 1 a 90 dias.**',
}

export default {
  id: 'componentes-numberinput',
  title: 'Componentes/Formulários/NumberInput',
  tags: ['stable'],
  component: NumberInput,
  parameters: { docs: { guide, description: { component: 'Número com menos e mais. Digitar, setas e PageUp/PageDown também mudam o valor, sempre dentro de `min` e `max`. Formato brasileiro. Para documento, telefone ou CEP, que não são quantidades, use `MaskedInput`.' } } },
}

const render = (props = {}) => () => ({
  components: { NumberInput, FormField },
  setup: () => ({ value: ref('value' in props ? props.value : 1), props }),
  template: `
    <div class="max-w-xs">
      <FormField :label="props.label ?? 'Ordem no site'" :description="props.description" :error="props.error" v-slot="{ field }">
        <NumberInput v-bind="field" v-model="value" :min="props.min ?? 0" :max="props.max ?? 99" :step="props.step ?? 1" :format="props.format" :disabled="props.disabled" />
      </FormField>
      <p class="mt-3 text-xs text-muted-foreground">Valor: {{ value === null ? 'vazio' : value }}</p>
    </div>`,
})

export const Padrao = { name: 'Padrão', render: render({ description: 'De 0 a 99. Menor aparece primeiro.' }) }
export const Porcentagem = { render: render({ label: 'Meta de adesão', value: 0.25, min: 0, max: 1, step: 0.05, format: { style: 'percent' } }) }
export const Vazio = { render: render({ value: null }) }
export const NoLimite = { name: 'No limite', render: render({ value: 99, description: 'O botão de mais fica desabilitado.' }) }
export const ComErro = { name: 'Com erro', render: render({ value: null, error: 'Informe a ordem.' }) }
export const Desabilitado = { render: render({ value: 3, disabled: true }) }
