import { BusinessHoursSummary } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'extras-businesshourssummary', title: 'Componentes/Dados/BusinessHoursSummary', tags: ['stable'], component: BusinessHoursSummary, parameters: reactDocs('Horário de funcionamento para ler: junta os dias seguidos com o mesmo horário.') }

const week = (days: string[], periods: [string, string][]) => days.flatMap((day) => periods.map(([opens, closes]) => ({ day, open: true, opens, closes })))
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
