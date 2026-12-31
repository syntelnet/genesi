import { ref } from 'vue'
import FormField from '../form-field/FormField.vue'
import IconPicker from './IconPicker.vue'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Escolher um ícone pelo nome, numa janela com busca: ícone de categoria, de um botão.',
  avoid: 'Para escolher entre poucos ícones fixos, `RadioGroup` com o ícone e o nome em cada opção.',
  keyboard: [
    ['Tab', 'Chega ao botão; na janela, passa da busca aos ícones'],
    ['Enter', 'Abre a janela; nela, escolhe o ícone'],
    ['Esc', 'Fecha e devolve o foco a quem abriu'],
  ],
  content: 'A busca aceita nomes em português. O ícone escolhido aparece com o nome ao lado.',
}

export default {
  id: 'extras-iconpicker',
  title: 'Componentes/Formulários/IconPicker',
  tags: ['stable'],
  component: IconPicker,
  parameters: { docs: { guide, description: { component: 'Escolha de ícone para categoria ou botão. Busca em português ou inglês; a lista vem de `public/lucide-icons-valid.json` e só carrega ao abrir.' } } },
}

const render = (props = {}) => () => ({
  components: { IconPicker, FormField },
  setup: () => ({ value: ref(props.value ?? ''), props }),
  template: `
    <div class="max-w-sm">
      <FormField label="Ícone da categoria" :error="props.error" v-slot="{ field }"><IconPicker v-bind="field" v-model="value" :clearable="props.clearable" :disabled="props.disabled" /></FormField>
      <p class="mt-3 text-xs text-muted-foreground">Valor: {{ value || 'vazio' }}</p>
    </div>`,
})

export const Vazio = { render: render() }
export const Escolhido = { render: render({ value: 'Store', clearable: true }) }
export const ComErro = { name: 'Com erro', render: render({ error: 'Escolha um ícone.' }) }
export const Desabilitado = { render: render({ value: 'ShoppingBag', disabled: true }) }
