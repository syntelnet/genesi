import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { FormField } from '.'
import { Checkbox } from '../../components/checkbox'
import { Input } from '../../components/input'
import { Textarea } from '../../components/textarea'
import { reactDocs } from '../../lib/story'

const meta = {
  id: 'padrões-formfield',
  title: 'Componentes/Formulários/FormField',
  tags: ['stable'],
  component: FormField,
  args: { label: 'Nome de exibição', description: 'Como as outras pessoas veem você.', error: '', optional: false },
  argTypes: { id: { table: { disable: true } }, children: { table: { disable: true } } },
  parameters: reactDocs('Campo com rótulo, ajuda e erro, já ligados ao controle para quem usa leitor de tela.'),
} satisfies Meta<typeof FormField>
export default meta

export const Livre: StoryObj<typeof meta> = { render: (args) => <FormField {...args} className="max-w-md">{(field) => <Input {...field} />}</FormField> }

export const Estados = {
  render: () => (
    <div className="grid max-w-3xl gap-6 sm:grid-cols-2">
      <FormField label="Nome completo">{(field) => <Input {...field} />}</FormField>
      <FormField label="Site" optional description="Comece com https://">{(field) => <Input {...field} />}</FormField>
      <FormField label="E-mail" error="Falta o @. Confira o endereço.">{(field) => <Input {...field} defaultValue="maria.example.com" />}</FormField>
      <FormField label="Mostrar o perfil publicamente" inline className="self-center">{(field) => <Checkbox {...field} defaultChecked />}</FormField>
    </div>
  ),
}

export const Contador = {
  render: () => {
    const [text, setText] = useState('Pães artesanais, bolos e cafés especiais desde 1998.')
    return (
      <FormField label="Apresentação" description="Aparece no perfil, abaixo do nome." limit={120} count={text.length} className="max-w-md">
        {(field) => <Textarea {...field} value={text} onChange={(event) => setText(event.target.value)} rows={3} />}
      </FormField>
    )
  },
}
