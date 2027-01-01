import type { Meta, StoryObj } from '@storybook/react-vite'
import { Building2, Rocket, SlidersHorizontal } from 'lucide-react'
import { ContentSection } from '.'
import { Button } from '../../components/button'
import { Card, CardDescription, CardHeader, CardTitle } from '../../components/card'
import { reactDocs } from '../../lib/story'
import { GenesiScope } from '../../scope'

const meta = {
  id: 'padrões-contentsection',
  title: 'Padrões e exemplos/Site/ContentSection',
  tags: ['preview'],
  component: ContentSection,
  parameters: { layout: 'fullscreen', ...reactDocs('Parte de uma página de site, de ponta a ponta.') },
  args: {
    eyebrow: 'Para quem é',
    title: 'Feito para equipes de todos os tamanhos',
    description: 'Do primeiro projeto à operação inteira, o mesmo lugar para planejar e acompanhar.',
    tone: 'default',
    align: 'start',
  },
  argTypes: { tone: { control: 'inline-radio', options: ['default', 'layer'] }, align: { control: 'inline-radio', options: ['start', 'center'] } },
} satisfies Meta<typeof ContentSection>
export default meta
type Story = StoryObj<typeof meta>

const items = [
  { icon: Rocket, title: 'Equipes pequenas', body: 'Que precisam se organizar rápido, sem configurar nada.' },
  { icon: SlidersHorizontal, title: 'Gestores', body: 'Que acompanham prazos e resultados de várias frentes ao mesmo tempo.' },
  { icon: Building2, title: 'Organizações', body: 'Que precisam de permissões, relatórios e integrações com outros sistemas.' },
]

const grid = (
  <ul className="grid gap-4 md:grid-cols-3">
    {items.map(({ icon: Icon, title, body }) => (
      <li key={title}><Card className="h-full"><CardHeader className="gap-3 p-6">
        <span className="flex size-10 items-center justify-center bg-layer text-link"><Icon className="size-5" aria-hidden="true" /></span>
        <CardTitle>{title}</CardTitle><CardDescription>{body}</CardDescription></CardHeader></Card></li>
    ))}
  </ul>
)

export const Padrao: Story = { name: 'Padrão, com grade de cards', render: (args) => <ContentSection {...args} actions={<Button variant="outline" size="sm">Ver planos</Button>}>{grid}</ContentSection> }
export const Faixa: Story = { name: 'Faixa cinza, centrada', args: { tone: 'layer', align: 'center' }, render: Padrao.render }
export const Dividida: Story = {
  name: 'Dividida, com argumento em texto',
  args: { eyebrow: 'O problema', title: 'Informação espalhada atrasa todo mundo.', description: '' },
  render: (args) => (
    <ContentSection {...args} split>
      <div className="max-w-prose space-y-4 text-lg text-muted-foreground">
        <p>Prazos numa planilha, decisões no e-mail, arquivos em pastas que ninguém encontra.</p>
        <p>Funciona, até a equipe crescer. Cada pergunta vira uma reunião.</p>
        <p className="font-semibold text-foreground">Com tudo num só lugar, a resposta já está lá.</p>
      </div>
    </ContentSection>
  ),
}
export const ChamadaFinal: Story = {
  name: 'Chamada para ação no escuro',
  args: { eyebrow: 'Próximo passo', title: 'Comece hoje, sem custo', description: 'Crie a conta em poucos minutos e convide a equipe quando quiser.', align: 'center' },
  render: (args) => <GenesiScope mode="dark"><ContentSection {...args} actions={<><Button size="lg">Criar conta</Button><Button size="lg" variant="outline">Falar com a equipe</Button></>} /></GenesiScope>,
}
