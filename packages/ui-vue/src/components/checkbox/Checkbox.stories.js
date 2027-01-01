import { computed, ref } from 'vue'
import { Checkbox } from '.'
import FormField from '../../blocks/form-field/FormField.vue'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Uma opção que vale quando o formulário é salvo, ou várias opções independentes numa lista.',
  avoid: 'Se a mudança vale na hora, sem salvar, `Switch`. Para uma escolha entre opções que se excluem, `RadioGroup`.',
  keyboard: [
    ['Tab', 'Chega à opção'],
    ['Espaço', 'Marca e desmarca. Na parcial, marca tudo'],
  ],
  content: 'O rótulo diz o que fica valendo quando marcado: **Receber o resumo por e-mail**. Sem negação ("Não receber...").',
  recipe: 'checkbox',
  anatomy: {
    root: 'A caixa: fundo, contorno e o anel de foco.',
    icon: 'O sinal de marcada e o traço de parcial.',
  },
  limits: 'Um tamanho e uma forma. O estado parcial é o valor `indeterminate`, e não uma propriedade: quem o calcula é a tela. Com `name`, num formulário enviado pelo navegador, a parcial do React não vai; a do Vue ainda vai, como se marcada, até `:submit-partial="false"`. O rótulo não vem junto: use `FormField` com `inline`. Cor, canto e sinal mudam pela identidade, não por propriedade.',
}

export default {
  id: 'componentes-checkbox',
  title: 'Componentes/Formulários/Checkbox',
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

const channels = ['E-mail', 'Mensagem no celular', 'Aviso dentro do aplicativo, também quando ele está fechado']
export const Parcial = {
  parameters: { docs: { description: { story: "A caixa que resume uma lista usa `'indeterminate'` quando só parte está marcada: mostra um traço, e o leitor de tela diz \"parcialmente marcada\"." } } },
  render: () => ({
    components: { Checkbox, FormField },
    setup: () => {
      const chosen = ref([channels[0]])
      const all = computed({
        get: () => (chosen.value.length === channels.length ? true : chosen.value.length ? 'indeterminate' : false),
        set: (on) => (chosen.value = on ? [...channels] : []),
      })
      const toggle = (name, on) => (chosen.value = channels.filter((item) => (item === name ? on : chosen.value.includes(item))))
      return { channels, chosen, all, toggle }
    },
    template: `<div class="max-w-72 space-y-3">
      <FormField label="Todos os canais" inline v-slot="{ field }"><Checkbox v-bind="field" v-model="all" /></FormField>
      <div class="space-y-3 pl-7">
        <FormField v-for="name in channels" :key="name" :label="name" inline v-slot="{ field }"><Checkbox v-bind="field" :model-value="chosen.includes(name)" @update:model-value="toggle(name, $event)" /></FormField>
      </div>
    </div>`,
  }),
}
