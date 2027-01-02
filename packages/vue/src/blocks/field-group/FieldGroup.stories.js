import { reactive } from 'vue'
import { Checkbox } from '../../components/checkbox'
import FieldGroup from './FieldGroup.vue'
import FormField from '../form-field/FormField.vue'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Um título para vários controles: escolha única (`RadioGroup`), várias caixas, chips, dias e horários.',
  avoid: 'Para um campo só, `FormField`.',
  content: 'Legenda como pergunta ou assunto (**Tipo de pessoa**), sem dois-pontos. O erro vale para o grupo e diz o que escolher.',
}

export default {
  id: 'padrões-fieldgroup',
  title: 'Padrões e exemplos/Formulários/FieldGroup',
  tags: ['stable'],
  component: FieldGroup,
  parameters: { docs: { guide, description: { component: 'Título único (legenda) para um grupo de controles: caixas de seleção, escolha única (`RadioGroup`), horário de funcionamento. O leitor de tela anuncia a legenda ao entrar no grupo. O título, a ajuda e o erro têm a mesma forma do `FormField`: a receita `field` vale nos dois.' } } },
}

const render = (props = {}) => () => ({
  components: { FieldGroup, FormField, Checkbox },
  setup: () => ({ form: reactive({ app: true, email: false, sms: false }), props }),
  template: `
    <FieldGroup legend="Avisos que você recebe" :description="props.description" :error="props.error" :optional="props.optional">
      <div class="grid gap-3">
        <FormField label="No aplicativo" inline v-slot="{ field }"><Checkbox v-bind="field" v-model="form.app" /></FormField>
        <FormField label="Por e-mail" inline v-slot="{ field }"><Checkbox v-bind="field" v-model="form.email" /></FormField>
        <FormField label="Por SMS" inline v-slot="{ field }"><Checkbox v-bind="field" v-model="form.sms" /></FormField>
      </div>
    </FieldGroup>`,
})

export const Padrao = { name: 'Padrão', render: render({ description: 'Pode mudar depois em Configurações.' }) }
export const Opcional = { render: render({ optional: true }) }
export const ComErro = { name: 'Com erro', render: render({ error: 'Escolha pelo menos uma forma de aviso.' }) }
