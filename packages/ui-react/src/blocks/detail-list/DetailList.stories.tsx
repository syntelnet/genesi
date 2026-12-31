import type { Meta, StoryObj } from '@storybook/react-vite'
import { Building2, CircleDot, Clock, Flag } from 'lucide-react'
import { DetailList, type DetailItem } from '.'
import { Section } from '../section'
import { StatusIndicator } from '../status-indicator'
import { reactDocs } from '../../lib/story'

const items: DetailItem[] = [
  { key: 'name', label: 'Nome', value: 'Acme Co.' },
  { key: 'code', label: 'Código', value: 'CLI-2048', copy: true },
  { key: 'status', label: 'Situação', value: 'active' },
  { key: 'category', label: 'Categoria', value: 'Serviços' },
  { key: 'phone', label: 'Telefone', value: '(11) 5550-0101', copy: true },
  { key: 'site', label: 'Site', value: 'acme.example.com', href: 'https://acme.example.com' },
  { key: 'instagram', label: 'Instagram', value: '' },
  { key: 'about', label: 'Sobre', value: 'Consultoria em projetos e processos desde 2014.\nAtende de segunda a sexta.', wide: true },
]

const meta = {
  id: 'padrões-detaillist',
  title: 'Componentes/Dados/DetailList',
  tags: ['stable'],
  component: DetailList,
  parameters: reactDocs('Pares rótulo e valor, para telas e janelas de detalhe. `copy` põe um botão de copiar; `href` vira link; `wide` ocupa a linha inteira; `icon` põe um ícone antes do rótulo. `bar` desenha uma faixa de resumo; `rows`, uma linha por item. Para desenhar um valor, `render` com a chave do item.'),
  args: { items },
} satisfies Meta<typeof DetailList>
export default meta
type Story = StoryObj<typeof meta>

export const DuasColunas: Story = {
  name: 'Duas colunas',
  render: () => <DetailList items={items} render={{ status: () => <StatusIndicator status="success">Ativa</StatusIndicator> }} />,
}

export const TresColunas: Story = {
  name: 'Três colunas',
  render: () => <DetailList items={items.filter((i) => i.key !== 'status')} columns={3} />,
}

export const UmaColuna: Story = {
  name: 'Uma coluna (janela ou painel lateral)',
  render: () => <div className="max-w-sm"><DetailList items={items.slice(0, 5).filter((i) => i.key !== 'status')} columns={1} /></div>,
}

export const EmSecao: Story = {
  name: 'Dentro de uma seção',
  render: () => <Section split title="Contato" description="Como falar com o cliente."><DetailList items={items.slice(4, 8)} /></Section>,
}

export const Faixa: Story = {
  name: 'Faixa de resumo (bar)',
  render: () => (
    <DetailList
      bar
      items={[
        { key: 'status', label: 'Situação', icon: CircleDot },
        { key: 'handler', label: 'Com quem está', icon: Building2, value: 'Unidade Campinas' },
        { key: 'priority', label: 'Prioridade', icon: Flag, value: 'Alta' },
        { key: 'last', label: 'Última mensagem', icon: Clock, value: '18/12/2026 às 12:02' },
      ]}
      render={{ status: () => <StatusIndicator status="info">Em andamento</StatusIndicator> }}
    />
  ),
}

export const EmLinhas: Story = {
  name: 'Em linhas (rows)',
  render: () => (
    <div className="max-w-xs border border-border bg-card p-4">
      <DetailList
        rows
        items={[
          { key: 'status', label: 'Situação', icon: CircleDot },
          { key: 'handler', label: 'Com quem está', icon: Building2, value: 'Unidade Campinas' },
          { key: 'priority', label: 'Prioridade', icon: Flag },
          { key: 'last', label: 'Última mensagem', icon: Clock, value: '18/12/2026 às 12:02' },
        ]}
        render={{
          status: () => <StatusIndicator status="info">Em andamento</StatusIndicator>,
          priority: () => <StatusIndicator status="error" icon={Flag}>Alta</StatusIndicator>,
        }}
      />
    </div>
  ),
}
