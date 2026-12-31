import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { FieldGroup } from '.'
import { FormField } from '../form-field'
import { Checkbox } from '../../components/checkbox'
import { reactDocs } from '../../lib/story'

const meta = {
  id: 'padrões-fieldgroup',
  title: 'Padrões e exemplos/Formulários/FieldGroup',
  tags: ['stable'],
  component: FieldGroup,
  parameters: reactDocs('Título único (legenda) para um grupo de controles: caixas de seleção, escolha única (`RadioGroup`), horário de funcionamento. O leitor de tela anuncia a legenda ao entrar no grupo.'),
  args: { legend: 'Avisos que você recebe' },
} satisfies Meta<typeof FieldGroup>
export default meta
type Story = StoryObj<typeof meta>

function Demo({ description, error, optional }: { description?: string; error?: string; optional?: boolean }) {
  const [form, setForm] = useState({ app: true, email: false, sms: false })
  const channels = [
    { key: 'app', label: 'No aplicativo' },
    { key: 'email', label: 'Por e-mail' },
    { key: 'sms', label: 'Por SMS' },
  ] as const
  return (
    <FieldGroup legend="Avisos que você recebe" description={description} error={error} optional={optional}>
      <div className="grid gap-3">
        {channels.map((channel) => (
          <FormField key={channel.key} label={channel.label} inline>
            {(field) => <Checkbox {...field} checked={form[channel.key]} onCheckedChange={(checked) => setForm({ ...form, [channel.key]: checked === true })} />}
          </FormField>
        ))}
      </div>
    </FieldGroup>
  )
}

export const Padrao: Story = { name: 'Padrão', render: () => <Demo description="Pode mudar depois em Configurações." /> }
export const Opcional: Story = { render: () => <Demo optional /> }
export const ComErro: Story = { name: 'Com erro', render: () => <Demo error="Escolha pelo menos uma forma de aviso." /> }
