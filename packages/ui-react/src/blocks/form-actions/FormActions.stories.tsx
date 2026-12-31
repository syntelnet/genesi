import type { Meta, StoryObj } from '@storybook/react-vite'
import { FormActions } from '.'
import { reactDocs } from '../../lib/story'

const meta = {
  id: 'padrões-formactions',
  title: 'Padrões e exemplos/Formulários/FormActions',
  tags: ['stable'],
  component: FormActions,
  parameters: reactDocs('Fim do formulário: situação, Cancelar e Salvar. Recebe o `useForm` do Inertia (`form={form}`) e lê dele se há alteração, se está salvando e se acabou de salvar. Com alteração pendente, pergunta antes de sair da tela. `sticky` prende a barra ao pé da janela, para formulários longos.'),
  args: { guard: false, cancelHref: '#' },
  render: (args) => <form onSubmit={(event) => event.preventDefault()}><FormActions {...args} /></form>,
} satisfies Meta<typeof FormActions>
export default meta
type Story = StoryObj<typeof meta>

export const SemAlteracao: Story = { name: 'Sem alteração' }
export const ComAlteracao: Story = { name: 'Com alteração', args: { dirty: true } }
export const Salvando: Story = { args: { dirty: true, loading: true } }
export const Salvo: Story = { args: { saved: true } }
export const Criacao: Story = { name: 'Criação', args: { submitLabel: 'Cadastrar cliente', dirty: true } }
export const Fixa: Story = {
  name: 'Presa ao pé da janela',
  args: { dirty: true, sticky: true },
  render: (args) => (
    <form onSubmit={(event) => event.preventDefault()} className="space-y-4">
      {Array.from({ length: 12 }, (_, i) => <p key={i} className="text-sm text-muted-foreground">{`Campo ${i + 1} do formulário longo.`}</p>)}
      <FormActions {...args} />
    </form>
  ),
}
