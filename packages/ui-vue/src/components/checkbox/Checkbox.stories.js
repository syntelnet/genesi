import { Checkbox } from '.'
import FormField from '../../blocks/form-field/FormField.vue'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Uma opção que vale quando o formulário é salvo, ou várias opções independentes numa lista.',
  avoid: 'Se a mudança vale na hora, sem salvar, `Switch`. Para uma escolha entre opções que se excluem, `RadioGroup`.',
  keyboard: [
    ['Tab', 'Chega à opção'],
    ['Espaço', 'Marca e desmarca'],
  ],
  content: 'O rótulo diz o que fica valendo quando marcado: **Receber o resumo por e-mail**. Sem negação ("Não receber...").',
}

export default {
  title: 'Componentes/Checkbox',
  tags: ['stable'],
  component: Checkbox,
  parameters: {
    docs: { guide, description: { component: 'Vale quando o formulário é salvo. Se a mudança vale na hora, use `Switch`.' } },
  },
}

export const Estados = {
  render: () => ({
    components: { Checkbox, FormField },
    template: `<div class="space-y-4">
      <FormField label="Receber avisos por e-mail" inline v-slot="{ field }"><Checkbox v-bind="field" /></FormField>
      <FormField label="Mostrar o perfil publicamente" inline v-slot="{ field }"><Checkbox v-bind="field" :default-value="true" /></FormField>
      <FormField label="Li e aceito os termos de uso" error="É preciso aceitar o termo para continuar." inline v-slot="{ field }"><Checkbox v-bind="field" /></FormField>
      <FormField label="Opção indisponível" inline v-slot="{ field }"><Checkbox v-bind="field" disabled /></FormField>
    </div>`,
  }),
}
