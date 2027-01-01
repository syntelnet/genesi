import { useState } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { IconPicker } from '.'
import { FormField } from '../form-field'
import { reactDocs } from '../../lib/story'

const meta = {
  id: 'extras-iconpicker',
  title: 'Componentes/Formulários/IconPicker',
  tags: ['stable'],
  component: IconPicker,
  parameters: reactDocs('Escolha de ícone para categoria ou botão. Busca pelo nome; a lista vem de `configureIcons` e só carrega ao abrir.'),
} satisfies Meta<typeof IconPicker>
export default meta
type Story = StoryObj<typeof meta>

const render = (props: { value?: string; clearable?: boolean; disabled?: boolean; error?: string } = {}): Story => ({
  render: function Render() {
    const [value, setValue] = useState(props.value ?? '')
    return (
      <div className="max-w-sm">
        <FormField label="Ícone da categoria" error={props.error}>{(field) => <IconPicker {...field} value={value} onValueChange={setValue} clearable={props.clearable} disabled={props.disabled} />}</FormField>
        <p className="mt-3 text-xs text-muted-foreground">{`Valor: ${value || 'vazio'}`}</p>
      </div>
    )
  },
})

export const Vazio: Story = render()
export const Escolhido: Story = render({ value: 'Store', clearable: true })
export const ComErro: Story = { name: 'Com erro', ...render({ error: 'Escolha um ícone.' }) }
export const Desabilitado: Story = render({ value: 'ShoppingBag', disabled: true })
