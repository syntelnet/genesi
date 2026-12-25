import { ref } from 'vue'
import FormField from './FormField.vue'
import { Checkbox } from '../../components/checkbox'
import { Input } from '../../components/input'
import { Textarea } from '../../components/textarea'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Em todo campo de formulário: rótulo, ajuda e erro, já ligados ao controle para o leitor de tela.',
  avoid: 'Para opções agrupadas sob um título (várias caixas, rádios), `FieldGroup`, que usa `fieldset` e `legend`. Para uma chave que vale na hora, `SwitchField`.',
  content: 'Rótulo curto, sem dois-pontos. O opcional leva **(opcional)**; o resto é obrigatório. A ajuda (`description`) só quando evita um erro. O erro diz o que houve e como resolver.',
}

export default {
  title: 'Padrões/FormField',
  tags: ['stable'],
  component: FormField,
  args: { label: 'Nome de exibição', description: 'Como as outras pessoas veem você.', error: '', optional: false },
  argTypes: { id: { table: { disable: true } } },
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Campo com rótulo, ajuda e erro, já ligados ao controle para quem usa leitor de tela. O slot recebe `field` (`id`, `aria-describedby`, `aria-invalid`) para espalhar no controle. `optional` marca o que não é obrigatório; o erro vem do servidor (`form.errors`).',
      },
    },
  },
}

export const Livre = {
  render: (args) => ({
    components: { FormField, Input },
    setup: () => ({ args }),
    template: '<FormField v-bind="args" class="max-w-md" v-slot="{ field }"><Input v-bind="field" /></FormField>',
  }),
}
export const Estados = {
  render: () => ({
    components: { FormField, Input, Checkbox },
    template: `<div class="grid max-w-3xl gap-6 sm:grid-cols-2">
      <FormField label="Nome completo" v-slot="{ field }"><Input v-bind="field" /></FormField>
      <FormField label="Site" optional description="Comece com https://" v-slot="{ field }"><Input v-bind="field" /></FormField>
      <FormField label="E-mail" error="Falta o @. Confira o endereço." v-slot="{ field }"><Input v-bind="field" default-value="maria.example.com" /></FormField>
      <FormField label="Mostrar o perfil publicamente" inline class="self-center" v-slot="{ field }"><Checkbox v-bind="field" :default-value="true" /></FormField>
    </div>`,
  }),
}
export const Contador = {
  parameters: { docs: { description: { story: '`limit` e `count` mostram quantos caracteres faltam. Acima do limite, o contador fica vermelho; o servidor também valida.' } } },
  render: () => ({
    components: { FormField, Textarea },
    setup: () => ({ text: ref('Pães artesanais, bolos e cafés especiais desde 1998.') }),
    template: `
      <FormField label="Apresentação" description="Aparece no perfil, abaixo do nome." :limit="120" :count="text.length" class="max-w-md" v-slot="{ field }">
        <Textarea v-bind="field" v-model="text" rows="3" />
      </FormField>`,
  }),
}
