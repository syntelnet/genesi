import type { Meta, StoryObj } from '@storybook/react-vite'
import { MapPin } from 'lucide-react'
import { Timeline, type TimelineItem } from '.'
import { Tag } from '../tag'
import { reactDocs } from '../../lib/story'

const jobs: TimelineItem[] = [
  {
    key: 'acme',
    title: 'Coordenadora de produto',
    subtitle: 'Acme Co.',
    place: 'São Paulo, SP',
    period: '2023 – atual',
    current: true,
    body: 'Coordena a equipe que cuida do portal do cliente: pesquisa, prioridades e entregas a cada duas semanas.',
    tags: ['Produto', 'Pesquisa', 'Indicadores'],
  },
  {
    key: 'norte',
    title: 'Analista de produto',
    subtitle: 'Norte Logística',
    place: 'Recife, PE',
    period: '2020 – 2023',
    body: ['Levou o rastreio de entregas para o celular.', 'Reduziu pela metade os chamados sobre prazo, com avisos a cada etapa.'],
    tags: ['Logística', 'Aplicativo'],
  },
  {
    key: 'vale',
    title: 'Estagiária de projetos',
    subtitle: 'Vale Engenharia',
    place: 'Belo Horizonte, MG',
    period: '2019 – 2020',
    body: 'Acompanhou cronogramas e relatórios de obra.',
  },
]

const meta = {
  id: 'padrões-timeline',
  title: 'Componentes/Dados/Timeline',
  tags: ['preview'],
  component: Timeline,
  parameters: reactDocs('Acontecimentos em ordem: experiência num currículo, histórico de um pedido, marcos de um projeto.'),
  args: { label: 'Experiência', items: jobs },
} satisfies Meta<typeof Timeline>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = { name: 'Padrão' }
// Densidade de documento: espaços menores e texto em 12 px, para currículo e relatório
export const Compacta: Story = { name: 'Compacta', args: { size: 'sm' } }
export const Empilhada: Story = { name: 'Período acima do título', args: { layout: 'stacked' } }
export const Historico: Story = {
  name: 'Histórico de um pedido',
  args: {
    label: 'Histórico do pedido',
    layout: 'stacked',
    items: [
      { key: '4', title: 'Saiu para entrega', period: '12/03 às 08:10', current: true },
      { key: '3', title: 'Chegou ao centro de distribuição', period: '11/03 às 19:42', place: 'Contagem, MG' },
      { key: '2', title: 'Pagamento aprovado', period: '10/03 às 14:05' },
      { key: '1', title: 'Pedido feito', period: '10/03 às 14:01', body: 'Três itens, com entrega em até cinco dias úteis.' },
    ],
  },
}
export const ComLink: Story = {
  name: 'Com link no título',
  args: {
    label: 'Marcos do projeto',
    items: [
      { key: 'b', title: 'Lançamento da primeira fase', period: 'mar. 2027', href: '#fase-1', current: true },
      { key: 'a', title: 'Aprovação do escopo', period: 'jan. 2027', href: '#escopo' },
    ],
  },
}

type Job = TimelineItem & { role?: string; location?: string }
// side: cargo e período na coluna ao lado; meta: local numa etiqueta ao lado do título
export const CargoAoLado: Story = {
  name: 'Cargo ao lado, local no título',
  render: (args) => {
    const items: Job[] = (args.items ?? []).map(({ subtitle, place, title, ...item }) => ({ ...item, title: subtitle ?? '', role: title, location: place }))
    return (
      <Timeline
        items={items}
        label={args.label}
        side={(item) => <><p className="font-semibold leading-snug">{item.role}</p><Tag className="mt-1.5 uppercase">{item.period}</Tag></>}
        meta={(item) => <Tag><MapPin aria-hidden="true" />{item.location}</Tag>}
      />
    )
  },
}
// No celular, o período sobe para cima do título
export const Celular: Story = { globals: { viewport: { value: 'mobile', isRotated: false } } }
