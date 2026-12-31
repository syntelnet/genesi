import { ref } from 'vue'
import RepeatableList from './RepeatableList.vue'
import FormField from '../form-field/FormField.vue'
import IconPicker from '../icon-picker/IconPicker.vue'
import { Input } from '../../components/input'
import { RadioGroup, RadioGroupItem } from '../../components/radio-group'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Grupo de campos que se repete: telefones, links, botões de um destaque. Adicionar e remover sem sair do formulário.',
  avoid: 'Para só reordenar uma lista pronta, `SortableList`. Para muitos itens com busca e ordem, uma lista com tela própria. Para escolher entre opções prontas, `ChipGroup` ou `Combobox`.',
  keyboard: [
    ['Tab', 'Passa pelos campos e botões'],
    ['Enter', 'Adiciona, no botão de adicionar'],
  ],
  content: '`item-label` dá o nome de cada item (**Telefone 2**), usado nos botões e avisos. O botão de adicionar diz o quê: **Adicionar telefone**.',
}

export default {
  id: 'padrões-repeatablelist',
  title: 'Padrões e exemplos/Formulários/RepeatableList',
  tags: ['stable'],
  component: RepeatableList,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Grupo de campos que se repete: botões de um destaque, telefones, links. Cada item é um objeto e os campos dele vão no slot `item`, editados direto (`v-model="item.text"`), o que funciona com o `useForm` do Inertia. `new-item` cria o item vazio; `item-label` dá o nome de cada um (usado nos botões e nos avisos). `min` e `max` limitam; `sortable` mostra setas para mudar a ordem. Remover não pergunta: nada vale antes de salvar. Ao adicionar, o foco vai para o primeiro campo do item novo; ao remover, para o item vizinho.',
      },
    },
  },
}

const newButton = () => ({ type: 'primary', icon: '', text: '', link: '' })

export const BotoesDoDestaque = {
  name: 'Botões de um destaque',
  parameters: { docs: { description: { story: 'Até 2 botões, com ícone, texto, link e tipo, em ordem. Erros do servidor por item chegam como `errors["buttons.0.text"]`.' } } },
  render: () => ({
    components: { RepeatableList, FormField, IconPicker, Input, RadioGroup, RadioGroupItem },
    setup: () => ({
      buttons: ref([{ type: 'primary', icon: 'Rocket', text: 'Começar agora', link: 'https://example.com/comecar' }]),
      newButton,
    }),
    template: `<div class="max-w-2xl">
      <RepeatableList v-model="buttons" label="Botões do destaque" :new-item="newButton" :item-label="(item, i) => item.text || 'Botão ' + (i + 1)" add-label="Adicionar botão" :max="2" sortable empty-text="O destaque fica sem botões.">
        <template #item="{ item, index }">
          <div class="grid gap-4 sm:grid-cols-2">
            <FormField label="Texto" v-slot="{ field }"><Input v-bind="field" v-model="item.text" placeholder="Ex.: Começar agora" /></FormField>
            <FormField label="Ícone" optional v-slot="{ field }"><IconPicker v-bind="field" v-model="item.icon" /></FormField>
            <FormField label="Link" class="sm:col-span-2" v-slot="{ field }"><Input v-bind="field" v-model="item.link" type="url" placeholder="https://" /></FormField>
            <FormField label="Destaque" class="sm:col-span-2" v-slot="{ field }">
              <RadioGroup v-bind="field" v-model="item.type" orientation="horizontal">
                <RadioGroupItem value="primary" label="Principal (cheio)" />
                <RadioGroupItem value="secondary" label="Secundário (contorno)" />
              </RadioGroup>
            </FormField>
          </div>
        </template>
      </RepeatableList>
      <pre class="mt-6 overflow-x-auto bg-layer p-3 text-xs">{{ buttons }}</pre>
    </div>`,
  }),
}

export const Telefones = {
  parameters: { docs: { description: { story: 'Item pequeno, com um campo só. `min="1"` impede remover o último.' } } },
  render: () => ({
    components: { RepeatableList, FormField, Input },
    setup: () => ({ phones: ref([{ number: '31999990000' }]), newPhone: () => ({ number: '' }) }),
    template: `<div class="max-w-md">
      <RepeatableList v-model="phones" label="Telefones de contato" :new-item="newPhone" :item-label="(item, i) => 'Telefone ' + (i + 1)" add-label="Adicionar telefone" :min="1" :max="3">
        <template #item="{ item }"><FormField label="Número" v-slot="{ field }"><Input v-bind="field" v-model="item.number" type="tel" autocomplete="tel" /></FormField></template>
      </RepeatableList>
    </div>`,
  }),
}

export const Vazia = {
  render: () => ({
    components: { RepeatableList },
    setup: () => ({ items: ref([]) }),
    template: `<div class="max-w-md"><RepeatableList v-model="items" label="Links úteis" :new-item="() => ({})" add-label="Adicionar link" empty-text="Nenhum link. Os links aparecem no rodapé do site." /></div>`,
  }),
}

export const Desativada = {
  render: () => ({
    components: { RepeatableList, FormField, Input },
    setup: () => ({ items: ref([{ text: 'Saiba mais' }, { text: 'Cadastrar' }]) }),
    template: `<div class="max-w-md"><RepeatableList v-model="items" label="Botões" :new-item="() => ({ text: '' })" :item-label="(item) => item.text" sortable disabled>
      <template #item="{ item }"><FormField label="Texto" v-slot="{ field }"><Input v-bind="field" v-model="item.text" disabled /></FormField></template>
    </RepeatableList></div>`,
  }),
}
