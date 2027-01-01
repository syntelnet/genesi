import { defineComponent, h, provide, ref } from 'vue'
import FormField from '../../blocks/form-field/FormField.vue'
import { Calendar } from '../calendar'
import { DatePicker } from '.'
import { MESSAGES, defaultMessages, mergeMessages } from '../../lib/messages.js'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Uma data: digitada no formato do idioma (dd/mm/aaaa em português) ou escolhida no calendário. O valor é `AAAA-MM-DD`.',
  avoid: 'Para um período, `DateRangeField`. Para hora, `TimeInput`. Nunca `<input type="date">`, que muda de aparência e de formato em cada navegador.',
  keyboard: [
    ['Alt + Seta para baixo', 'Abre o calendário'],
    ['Setas', 'Andam pelos dias, no calendário'],
    ['Page Up', 'Mês anterior'],
    ['Page Down', 'Próximo mês'],
    ['Enter', 'Escolhe o dia'],
    ['Esc', 'Fecha o calendário'],
  ],
  content: 'Erro diz o formato esperado, com as letras do idioma: **Data inválida. Use dd/mm/aaaa.** A data aparece sempre no fuso do projeto.',
}

export default {
  id: 'componentes-datepicker',
  title: 'Componentes/Formulários/DatePicker',
  tags: ['stable'],
  component: DatePicker,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Campo de data: a pessoa digita a data ou escolhe no calendário (botão, ou Alt + seta para baixo). Ordem, separador e exemplo seguem o idioma dos textos (`locale` no plugin `genesi`): dd/mm/aaaa em pt-BR, mm/dd/yyyy em en-US, TT.MM.JJJJ em de-DE. As letras do exemplo vêm de `datePicker.letters`. O valor é `AAAA-MM-DD`, igual ao `<input type="date">`, que não deve mais ser usado. Data que não existe ou fora de `min` e `max` é avisada ao sair do campo.',
      },
    },
  },
}

export const Estados = {
  render: () => ({
    components: { DatePicker, FormField },
    setup: () => ({ value: ref('2027-01-12') }),
    template: `<div class="grid max-w-3xl gap-6 sm:grid-cols-2">
      <FormField label="Vazio" v-slot="{ field }"><DatePicker v-bind="field" /></FormField>
      <FormField label="Preenchido" v-slot="{ field }"><DatePicker v-bind="field" v-model="value" /></FormField>
      <FormField label="Com erro" error="Informe a data." v-slot="{ field }"><DatePicker v-bind="field" /></FormField>
      <FormField label="Desabilitado" v-slot="{ field }"><DatePicker v-bind="field" model-value="2027-01-12" disabled /></FormField>
    </div>`,
  }),
}
export const Periodo = {
  name: 'Período',
  parameters: { docs: { description: { story: 'Dois campos: o fim não aceita data antes do começo, e o começo não aceita data depois do fim.' } } },
  render: () => ({
    components: { DatePicker, FormField },
    setup: () => ({ from: ref('2027-01-05'), to: ref('') }),
    template: `<div class="on-layer grid max-w-xl gap-4 bg-layer p-4 sm:grid-cols-2">
      <FormField label="A partir de" v-slot="{ field }"><DatePicker v-bind="field" v-model="from" :max="to" /></FormField>
      <FormField label="Até" v-slot="{ field }"><DatePicker v-bind="field" v-model="to" :min="from" /></FormField>
    </div>`,
  }),
}
export const Calendario = {
  name: 'Calendário',
  parameters: { docs: { description: { story: 'O calendário sozinho, com limites.' } } },
  render: () => ({
    components: { Calendar },
    setup: () => ({ value: ref('2027-01-12') }),
    template: '<Calendar v-model="value" min="2027-01-04" max="2027-02-20" />',
  }),
}

// Textos de outro idioma só para um trecho da página, como o plugin genesi faz para o app inteiro
const LocaleScope = defineComponent({
  props: { messages: { type: Object, required: true } },
  setup: (props, { slots }) => {
    provide(MESSAGES, mergeMessages(defaultMessages, props.messages))
    return () => h('div', slots.default())
  },
})

const LOCALES = [
  { label: 'Inglês (Estados Unidos)', messages: { locale: 'en-US', datePicker: { letters: { day: 'dd', month: 'mm', year: 'yyyy' }, today: 'Today', clear: 'Clear', invalid: (format) => `Invalid date. Use ${format}.` } } },
  { label: 'Alemão', messages: { locale: 'de-DE', datePicker: { letters: { day: 'TT', month: 'MM', year: 'JJJJ' }, today: 'Heute', clear: 'Löschen', invalid: (format) => `Ungültiges Datum. Verwenden Sie ${format}.` } } },
  { label: 'Japonês', messages: { locale: 'ja-JP', datePicker: { letters: { day: 'dd', month: 'mm', year: 'yyyy' }, today: '今日', clear: 'クリア' } } },
]

export const Idiomas = {
  parameters: {
    docs: {
      description: {
        story: 'O mesmo campo com o `locale` de outros idiomas: a ordem, o separador, o exemplo e os nomes do calendário mudam; o valor continua `AAAA-MM-DD` (aqui, 2027-03-05).',
      },
    },
  },
  render: () => ({
    components: { DatePicker, FormField, LocaleScope },
    setup: () => ({ locales: LOCALES.map((item) => ({ ...item, value: ref('2027-03-05') })) }),
    template: `<div class="grid max-w-3xl gap-6 sm:grid-cols-3">
      <LocaleScope v-for="item in locales" :key="item.label" :messages="item.messages">
        <FormField :label="item.label" :description="item.value.value" v-slot="{ field }"><DatePicker v-bind="field" v-model="item.value.value" /></FormField>
      </LocaleScope>
    </div>`,
  }),
}
