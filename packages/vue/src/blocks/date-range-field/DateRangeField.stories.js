import { ref } from 'vue'
import DateRangeField from './DateRangeField.vue'
import { addDays, todayIso } from '@genesi/core/date'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Período com início e fim: filtro de uma lista, relatório, exportação. Cada data limita a outra.',
  avoid: 'Para uma data só, `DatePicker`. Para hora, `TimeInput`.',
  keyboard: [
    ['Tab', 'Passa do início ao fim'],
    ['Alt + Seta para baixo', 'Abre o calendário'],
    ['Esc', 'Fecha e devolve o foco a quem abriu'],
  ],
  content: 'Legenda diz o que o período filtra (**Data do cadastro**). Atalhos com nomes comuns: **Últimos 7 dias**, **Este mês**.',
}

export default {
  id: 'padrões-daterangefield',
  title: 'Componentes/Formulários/DateRangeField',
  tags: ['stable'],
  component: DateRangeField,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Período com "de" e "até". Cada data limita a outra: não dá para escolher um fim antes do início. Valores em `AAAA-MM-DD`, no fuso configurado no plugin (`timeZone`); o servidor filtra no mesmo fuso. `presets` são atalhos calculados pela tela (`todayIso` e `addDays`, de `@genesi/core/date`). Usado nos filtros das listas, em relatórios e em exportações.',
      },
    },
  },
}

const today = todayIso()
const presets = [
  { label: 'Hoje', from: today, to: today },
  { label: 'Últimos 7 dias', from: addDays(today, -6), to: today },
  { label: 'Últimos 30 dias', from: addDays(today, -29), to: today },
]

const render = (props = '', from = '', to = '') => () => ({
  components: { DateRangeField },
  setup: () => ({ from: ref(from), to: ref(to), presets, today }),
  template: `<div class="max-w-sm"><DateRangeField v-model:from="from" v-model:to="to" ${props} />
    <p class="mt-4 text-xs text-muted-foreground">Valor: {{ from || '—' }} até {{ to || '—' }}</p></div>`,
})

export const Vazio = { render: render('legend="Cadastro"') }
export const ComAtalhos = {
  name: 'Com atalhos',
  parameters: { docs: { description: { story: 'O atalho escolhido fica marcado (`aria-pressed`) enquanto as datas forem as dele.' } } },
  render: render('legend="Cadastro" :presets="presets" :max="today"', addDays(today, -6), today),
}
export const AteHoje = { name: 'Só até hoje', render: render('legend="Período" :max="today"') }
export const ComErro = { name: 'Com erro do servidor', render: render('legend="Período do relatório" error="Escolha um período de até 90 dias."', '2026-01-01', '2026-12-01') }
export const Desativado = { render: render('legend="Cadastro" disabled', '2026-12-01', '2026-12-15') }

export const NoFiltroDaLista = {
  name: 'No filtro da lista',
  parameters: { docs: { description: { story: 'Como aparece no painel de filtros da `ListToolbar`, ao lado de outros campos.' } } },
  render: () => ({
    components: { DateRangeField },
    setup: () => ({ from: ref(''), to: ref(''), presets, today }),
    template: `<div class="grid max-w-3xl gap-6 bg-layer p-4 sm:grid-cols-2">
      <DateRangeField v-model:from="from" v-model:to="to" legend="Cadastro" :max="today" :presets="presets" />
      <DateRangeField legend="Última atualização" :max="today" />
    </div>`,
  }),
}
