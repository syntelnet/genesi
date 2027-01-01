import type { Meta, StoryObj } from '@storybook/react-vite'
import { Hero } from '.'
import { Tag } from '../tag'
import { Button } from '../../components/button'
import { reactDocs } from '../../lib/story'
import { GenesiScope } from '../../scope'

const meta = {
  id: 'padrões-hero',
  title: 'Padrões e exemplos/Site/Hero',
  tags: ['preview'],
  component: Hero,
  parameters: { layout: 'fullscreen', ...reactDocs('Abertura de uma página de site: chamada, título, explicação e ações.') },
  args: {
    eyebrow: 'Planejamento e gestão',
    title: 'Todo o trabalho da equipe num só lugar',
    description: 'Projetos, prazos e relatórios no mesmo painel, do primeiro dia à entrega.',
    align: 'start',
  },
  argTypes: { align: { control: 'inline-radio', options: ['start', 'center'] } },
} satisfies Meta<typeof Hero>
export default meta
type Story = StoryObj<typeof meta>

const actions = <><Button size="lg">Começar agora</Button><Button size="lg" variant="outline">Ver como funciona</Button></>
const tags = ['Projetos', 'Relatórios', 'Equipes', 'Integrações']

export const ComImagem: Story = {
  name: 'Com imagem ao lado',
  render: (args) => (
    <Hero
      {...args}
      actions={actions}
      meta={<ul className="flex flex-wrap gap-2" aria-label="Áreas">{tags.map((tag) => <li key={tag}><Tag tone="outline">{tag}</Tag></li>)}</ul>}
      media={<img src="./exemplos/mesa.svg" alt="Mesa de trabalho com um painel de indicadores na tela" className="aspect-[4/3] w-full object-cover" />}
    />
  ),
}

export const MidiaAoFundo: Story = {
  name: 'Mídia ao fundo, no escuro',
  args: { eyebrow: 'Biblioteca', title: 'Modelos e guias para começar mais rápido', description: 'Planilhas, roteiros e ferramentas prontos para adaptar ao seu trabalho.' },
  render: (args) => (
    <GenesiScope mode="dark"><Hero
      {...args}
      fill
      background={<img src="./exemplos/noite.svg" alt="" className="h-full w-full object-cover object-right" />}
      actions={<><Button size="lg">Explorar</Button><Button size="lg" variant="outline">Saiba mais</Button></>}
    /></GenesiScope>
  ),
}

export const Centrada: Story = { name: 'Centrada, sem mídia', args: { align: 'center' }, render: (args) => <Hero {...args} actions={actions} /> }
