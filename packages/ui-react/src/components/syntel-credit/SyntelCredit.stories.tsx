import type { Meta, StoryObj } from '@storybook/react-vite'
import { SyntelCredit } from '.'
import { reactDocs } from '../../lib/story'

const meta = {
  id: 'extras-syntelcredit',
  title: 'Compatibilidade/SyntelCredit',
  tags: ['stable'],
  component: SyntelCredit,
  args: { source: 'painel-exemplo', campaign: 'rodape' },
  parameters: reactDocs('"Tecnologia Syntel" com o Brain-Red, nos rodapés.'),
} satisfies Meta<typeof SyntelCredit>
export default meta

export const Padrao: StoryObj<typeof meta> = { name: 'Padrão' }
export const NoRodape: StoryObj<typeof meta> = {
  name: 'No rodapé',
  render: (args) => (
    <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3 text-xs text-muted-foreground">
      <span>© 2027 Projeto de exemplo</span>
      <SyntelCredit {...args} />
    </footer>
  ),
}
