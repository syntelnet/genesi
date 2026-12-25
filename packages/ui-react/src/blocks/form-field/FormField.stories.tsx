import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { FormField } from '.'
import { Input } from '../../components/input'
import { Textarea } from '../../components/textarea'
import { reactDocs } from '../../lib/story'

const meta = {
  title: 'Padrões/FormField',
  tags: ['stable'],
  component: FormField,
  args: { label: 'Nome de exibição', description: 'Como as outras pessoas veem você.', error: '', optional: false },
  argTypes: { id: { table: { disable: true } }, children: { table: { disable: true } } },
  parameters: reactDocs('Campo com rótulo, ajuda e erro, já ligados ao controle para quem usa leitor de tela.'),
} satisfies Meta<typeof FormField>
export default meta

export const Livre: StoryObj<typeof meta> = { render: (args) => <FormField {...args} className="max-w-md">{(field) => <Input {...field} />}</FormField> }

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
