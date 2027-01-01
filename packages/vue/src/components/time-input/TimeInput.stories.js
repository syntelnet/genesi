import { ref } from 'vue'
import FormField from '../../blocks/form-field/FormField.vue'
import { TimeInput } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Hora de 00:00 a 23:59, digitada: abertura e fechamento, horário de um evento. Completa ao sair do campo ("8" vira 08:00).',
  avoid: 'Para data, `DatePicker`. Para horário de funcionamento da semana, `BusinessHoursField`, que já monta os dias e intervalos.',
  keyboard: [
    ['Tab', 'Chega ao controle'],
    ['Enter', 'Completa a hora digitada'],
  ],
  content: 'Exemplo no formato **08:00**. Com `min` ou `max`, o erro diz o limite: **O fechamento precisa ser depois da abertura.**',
}

export default {
  id: 'componentes-timeinput',
  title: 'Componentes/Formulários/TimeInput',
  tags: ['stable'],
  component: TimeInput,
  parameters: { docs: { guide, description: { component: 'Hora digitada, de 00:00 a 23:59, no fuso de Brasília. Completa ao sair: "8" vira 08:00 e "1830" vira 18:30. `min` e `max` limitam (fechamento depois da abertura). Para o horário de funcionamento completo, use o bloco `BusinessHoursField`.' } } },
}

const render = (props = {}) => () => ({
  components: { TimeInput, FormField },
  setup: () => ({ value: ref(props.value ?? ''), props }),
  template: `
    <div class="max-w-xs">
      <FormField :label="props.label ?? 'Abre às'" :description="props.description" :error="props.error" v-slot="{ field }">
        <TimeInput v-bind="field" v-model="value" :min="props.min" :disabled="props.disabled" />
      </FormField>
      <p class="mt-3 text-xs text-muted-foreground">Valor: {{ value || 'vazio' }}</p>
    </div>`,
})

export const Vazio = { render: render({ description: 'Digite só os números: 0830.' }) }
export const Preenchido = { render: render({ value: '08:00' }) }
export const ComLimite = { name: 'Com limite', render: render({ label: 'Fecha às', value: '07:00', min: '08:00', description: 'Depois da abertura, 08:00. Saia do campo para ver o aviso.' }) }
export const ComErro = { name: 'Com erro', render: render({ error: 'Informe a hora de abertura.' }) }
export const Desabilitado = { render: render({ value: '18:00', disabled: true }) }
