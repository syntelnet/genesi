import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { BusinessHoursField, type HoursEntry } from '.'
import { FieldGroup } from '../field-group'
import { reactDocs } from '../../lib/story'

const meta = {
  id: 'extras-businesshoursfield',
  title: 'Componentes/Formulários/BusinessHoursField',
  tags: ['stable'],
  component: BusinessHoursField,
  parameters: reactDocs('Horário de funcionamento, dia a dia, com até três intervalos por dia. O valor é o que o servidor grava em `hours`: `{ day: "monday", open: true, opens: "08:00", closes: "12:00" }`, um item por intervalo, dias fechados de fora. Erros do servidor (`hours.N.opens`) aparecem no intervalo certo.'),
} satisfies Meta<typeof BusinessHoursField>
export default meta
type Story = StoryObj<typeof meta>

const week = (opens: string, closes: string): HoursEntry[] => ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'].map((day) => ({ day, open: true, opens, closes }))
const render = (initial: HoursEntry[], errors: Record<string, string> = {}): Story => ({
  render: function Render() {
    const [value, setValue] = useState(initial)
    return (
      <div className="max-w-3xl">
        <FieldGroup legend="Horário de funcionamento" optional description="Aparece no perfil público.">
          <BusinessHoursField value={value} onValueChange={setValue} errors={errors} />
        </FieldGroup>
        <pre tabIndex={0} aria-label="Valor enviado" className="mt-4 max-h-40 overflow-auto bg-layer p-3 text-xs focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">{JSON.stringify(value)}</pre>
      </div>
    )
  },
})

export const Vazio: Story = render([])
export const Comercial: Story = {
  name: 'Horário comercial',
  ...render([
    ...week('08:00', '12:00').flatMap((entry) => [entry, { ...entry, opens: '14:00', closes: '18:00' }]),
    { day: 'saturday', open: true, opens: '08:00', closes: '12:00' },
  ]),
}
export const ComErro: Story = { name: 'Com erro', ...render(week('08:00', '07:00'), { 'hours.0.closes': 'O fechamento precisa ser depois da abertura.' }) }
