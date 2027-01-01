import { ref } from 'vue'
import { ChipGroup } from '.'
import FieldGroup from '../../blocks/field-group/FieldGroup.vue'

const categories = [
  'Atendimento', 'Comunicação', 'Dados', 'Design', 'Educação', 'Finanças',
  'Jurídico', 'Logística', 'Marketing', 'Operações', 'Pessoas', 'Tecnologia',
].map((label, index) => ({ value: index + 1, label }))

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Várias opções curtas à vista, quando cabem em uma ou duas palavras: categorias, assuntos, dias da semana.',
  avoid: 'Para poucas opções com texto longo, `Checkbox`. Para muitas (mais de 20), `Combobox` com `multiple`. Para escolher só uma, `RadioGroup` ou `ContentSwitcher`.',
  keyboard: [
    ['Tab', 'Passa pelos chips'],
    ['Espaço', 'Marca ou desmarca'],
  ],
  content: 'Rótulos curtos e paralelos, sem ponto. A pergunta vai na legenda do `FieldGroup`: **Assuntos de interesse**.',
}

export default {
  id: 'componentes-chipgroup',
  title: 'Componentes/Formulários/ChipGroup',
  tags: ['stable'],
  component: ChipGroup,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Escolha de várias opções curtas à vista, em chips que quebram linha (assuntos, etiquetas). Ocupa menos altura que uma coluna de caixas de seleção. ' +
          'Com `grid`, as opções ficam em colunas iguais, para listas maiores. A lista guarda a ordem em que as opções foram marcadas. Para poucas opções com texto longo, use `Checkbox`; para muitas, `Combobox` com `multiple`.',
      },
    },
  },
}

const story = (template, initial = []) => ({
  render: () => ({
    components: { ChipGroup, FieldGroup },
    setup: () => ({ categories, chosen: ref(initial) }),
    template,
  }),
})

export const Padrao = story(
  `<FieldGroup legend="Assuntos de interesse" description="O primeiro escolhido é o principal." v-slot="{ field }">
    <ChipGroup v-bind="field" v-model="chosen" :options="categories" />
  </FieldGroup>
  <p class="mt-4 text-xs text-muted-foreground">Escolhidos, na ordem: {{ chosen.join(', ') || 'nenhum' }}</p>`,
  [5, 2],
)

export const EmGrade = story(
  `<FieldGroup legend="Assuntos de interesse" description="O primeiro escolhido é o principal." v-slot="{ field }">
    <ChipGroup v-bind="field" v-model="chosen" :options="categories" grid />
  </FieldGroup>`,
  [5, 2],
)
EmGrade.name = 'Em grade'

export const ComErro = story(
  `<FieldGroup legend="Assuntos de interesse" error="Escolha ao menos um assunto." v-slot="{ field }">
    <ChipGroup v-bind="field" v-model="chosen" :options="categories" />
  </FieldGroup>`,
)

export const Desabilitado = story(
  `<FieldGroup legend="Assuntos de interesse" v-slot="{ field }">
    <ChipGroup v-bind="field" v-model="chosen" :options="categories" disabled />
  </FieldGroup>`,
  [1],
)
