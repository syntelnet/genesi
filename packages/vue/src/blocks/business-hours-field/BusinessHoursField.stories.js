import { ref } from 'vue'
import BusinessHoursField from './BusinessHoursField.vue'
import FieldGroup from '../field-group/FieldGroup.vue'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Horário de funcionamento da semana, dia a dia, com até três intervalos por dia.',
  avoid: 'Para uma hora só, `TimeInput`. Para mostrar o horário salvo, `BusinessHoursSummary`.',
  keyboard: [
    ['Tab', 'Passa pelos dias, horas e botões'],
    ['Espaço', 'Marca o dia como aberto ou fechado'],
  ],
  content: 'Os erros aparecem no intervalo certo: **O fechamento precisa ser depois da abertura.**',
}

export default {
  id: 'extras-businesshoursfield',
  title: 'Componentes/Formulários/BusinessHoursField',
  tags: ['stable'],
  component: BusinessHoursField,
  parameters: { docs: { guide, description: { component: 'Horário de funcionamento, dia a dia, com até três intervalos por dia. O valor é o que o servidor grava em `hours`: `{ day: "monday", open: true, opens: "08:00", closes: "12:00" }`, um item por intervalo, dias fechados de fora. Erros do servidor (`hours.N.opens`) aparecem no intervalo certo; `errorKey` troca `hours` pelo nome do campo. O formato antigo, em português (`dia`, `abertura`, `fechamento`), ainda é aceito nesta versão e volta como chegou.' } } },
}

const week = (opens, closes) => ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'].map((day) => ({ day, open: true, opens, closes }))

const render = (initial, errors = {}) => () => ({
  components: { BusinessHoursField, FieldGroup },
  setup: () => ({ value: ref(initial), errors }),
  template: `
    <div class="max-w-3xl">
      <FieldGroup legend="Horário de funcionamento" optional description="Aparece no perfil público.">
        <BusinessHoursField v-model="value" :errors="errors" />
      </FieldGroup>
      <pre tabindex="0" aria-label="Valor enviado" class="mt-4 max-h-40 overflow-auto bg-layer p-3 text-xs focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">{{ JSON.stringify(value) }}</pre>
    </div>`,
})

export const Vazio = { render: render([]) }
export const Comercial = {
  name: 'Horário comercial',
  render: render([
    ...week('08:00', '12:00').flatMap((entry) => [entry, { ...entry, opens: '14:00', closes: '18:00' }]),
    { day: 'saturday', open: true, opens: '08:00', closes: '12:00' },
  ]),
}
export const ComErro = { name: 'Com erro', render: render(week('08:00', '07:00'), { 'hours.0.closes': 'O fechamento precisa ser depois da abertura.' }) }
