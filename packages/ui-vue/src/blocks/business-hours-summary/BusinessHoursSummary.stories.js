import BusinessHoursSummary from './BusinessHoursSummary.vue'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Horário de funcionamento para ler, com os dias seguidos de mesmo horário juntos (**Segunda a sexta**).',
  avoid: 'Para editar, `BusinessHoursField`.',
  content: 'Sem horário cadastrado, mostra o texto de `emptyText` ou o conteúdo que você passar em `empty`.',
}

export default {
  id: 'extras-businesshourssummary',
  title: 'Componentes/Dados/BusinessHoursSummary',
  tags: ['stable'],
  component: BusinessHoursSummary,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Horário de funcionamento para ler, com os dias seguidos de mesmo horário juntos ("Segunda a sexta"). Recebe o mesmo valor que o `BusinessHoursField` edita e o servidor grava (`hours`). A regra fica em `lib/businessHours.js` (`summarizeHours`), para a página e a exportação dizerem o mesmo. `inline` cabe numa linha de lista ou cartão.',
      },
    },
  },
}

const week = (days, periods) => days.flatMap((day) => periods.map(([opens, closes]) => ({ day, open: true, opens, closes })))
const business = [
  ...week(['monday', 'tuesday', 'wednesday', 'thursday', 'friday'], [['08:00', '12:00'], ['14:00', '18:00']]),
  ...week(['saturday'], [['08:00', '12:00']]),
]

export const Comercial = { args: { hours: business } }
export const TodosOsDias = { name: 'Todos os dias', args: { hours: week(['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'], [['07:00', '22:00']]) } }
export const Variado = {
  args: {
    hours: [
      ...week(['monday', 'tuesday'], [['09:00', '18:00']]),
      ...week(['wednesday'], [['09:00', '20:00']]),
      ...week(['thursday', 'friday'], [['09:00', '18:00']]),
      ...week(['saturday', 'sunday'], [['10:00', '14:00']]),
    ],
  },
}
export const EmUmaLinha = { name: 'Em uma linha', args: { hours: business, inline: true } }
export const NaoInformado = { name: 'Não informado', args: { hours: [] } }
