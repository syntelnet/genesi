import type { Meta, StoryObj } from '@storybook/react-vite'
import { Carousel } from '.'
import { Tag } from '../tag'
import { Card } from '../../components/card'
import { reactDocs } from '../../lib/story'

const meta = {
  id: 'padrões-carousel',
  title: 'Componentes/Mídia/Carousel',
  tags: ['preview'],
  component: Carousel,
  parameters: reactDocs('Fileira que rola para o lado: cards de um catálogo, depoimentos, uma imagem por vez. A rolagem é a do navegador, com parada em cada item; os botões andam uma página e se apagam nas pontas, e só aparecem quando há o que rolar. `counter` mostra a posição ("01 / 04") e avisa o leitor de tela. Nada roda sozinho.'),
  args: { label: 'Modelos', counter: false },
} satisfies Meta<typeof Carousel>
export default meta
type Story = StoryObj<typeof meta>

const items = [
  { title: 'Painel de indicadores', type: 'Modelo', image: 'painel', badge: 'Novo' },
  { title: 'Agenda da equipe', type: 'Modelo', image: 'agenda' },
  { title: 'Mapa de processos', type: 'Guia', image: 'mapa' },
  { title: 'Relatório mensal', type: 'Modelo', image: 'relatorio' },
  { title: 'Apresentação de resultados', type: 'Guia', image: 'apresentacao' },
  { title: 'Calculadora de prazos', type: 'Ferramenta', image: 'calculadora' },
]

export const Padrao: Story = {
  name: 'Fileira de cards',
  render: (args) => (
    <Carousel {...args} header={<h2 className="font-heading text-2xl font-semibold">Modelos</h2>}>
      {items.map((item) => (
        <Card key={item.title} href="#" className="group w-72 overflow-hidden">
          <div className="relative aspect-video overflow-hidden bg-layer"><img src={`./exemplos/capas/${item.image}.svg`} alt="" className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]" />
            {item.badge && <Tag tone="brand" className="absolute right-2 top-2">{item.badge}</Tag>}</div>
          <div className="p-4"><Tag>{item.type}</Tag><p className="mt-2 font-semibold">{item.title}</p></div>
        </Card>
      ))}
    </Carousel>
  ),
}

export const UmPorVez: Story = {
  name: 'Um por vez, com posição',
  args: { label: 'Destaques', counter: true },
  render: (args) => (
    <Carousel {...args}>
      {items.slice(0, 4).map((item) => (
        <figure key={item.title} className="w-full"><img src={`./exemplos/capas/${item.image}.svg`} alt={item.title} className="aspect-video w-full object-cover" /><figcaption className="mt-2 text-sm text-muted-foreground">{item.title}</figcaption></figure>
      ))}
    </Carousel>
  ),
}
