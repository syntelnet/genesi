import type { Meta, StoryObj } from '@storybook/react-vite'
import { Download } from 'lucide-react'
import { RankingList } from '.'
import { Button } from '../../components/button'
import { reactDocs } from '../../lib/story'

// Números fictícios, já na ordem e com a posição que viriam do servidor
const teams = [
  { key: 'norte', name: 'Equipe Norte', value: 1284 },
  { key: 'sul', name: 'Equipe Sul', value: 1190 },
  { key: 'leste', name: 'Equipe Leste', value: 845 },
  { key: 'oeste', name: 'Equipe Oeste', value: 802 },
  { key: 'centro', name: 'Equipe Centro', value: 640 },
  { key: 'litoral', name: 'Equipe Litoral', value: 512 },
  { key: 'serra', name: 'Equipe Serra', value: 498 },
  { key: 'capital', name: 'Equipe Capital', value: 431 },
  { key: 'interior', name: 'Equipe Interior', value: 310 },
  { key: 'online', name: 'Equipe Online', value: 310 },
  { key: 'parcerias', name: 'Equipe Parcerias', value: 255 },
  { key: 'corporativo', name: 'Equipe Corporativo', value: 190 },
  { key: 'varejo', name: 'Equipe Varejo', value: 120 },
].map((row, index, list) => ({ ...row, position: index && list[index - 1].value === row.value ? index : index + 1 }))

const meta = {
  id: 'extras-rankinglist',
  title: 'Componentes/Dados/RankingList',
  tags: ['stable'],
  component: RankingList,
  parameters: reactDocs('Ranking pronto para mostrar. **Só desenha:** a posição vem do servidor em cada linha (`position`). Empates repetem a posição. `current` marca a organização de quem está vendo; se ela estiver além de `limit`, aparece no fim, depois de um ⋯.'),
  args: { title: 'Ranking de equipes' },
} satisfies Meta<typeof RankingList>
export default meta
type Story = StoryObj<typeof meta>

export const Equipes: Story = { args: { title: 'Ranking de equipes', description: 'Vendas fechadas no trimestre.', unit: 'vendas', rows: teams, limit: 5 } }
export const ComExportar: Story = {
  name: 'Com ação no cabeçalho',
  render: () => (
    <div className="max-w-xl"><RankingList title="Ranking de equipes" unit="vendas" rows={teams} limit={5} allHref="#ranking"
      actions={<Button variant="ghost" size="sm" asChild><a href="#exportar"><Download className="h-4 w-4" aria-hidden="true" /> Exportar</a></Button>} /></div>
  ),
}
export const ComAPropriaOrganizacao: Story = { name: 'Com a própria organização', args: { title: 'Ranking de equipes', unit: 'vendas', rows: teams.map((row) => ({ ...row, current: row.key === 'interior' })), limit: 5, currentLabel: 'Sua equipe' } }
export const ProprioNoTopo: Story = { name: 'Própria organização no topo', args: { title: 'Ranking de equipes', unit: 'vendas', rows: teams.map((row) => ({ ...row, current: row.key === 'sul' })), limit: 5, currentLabel: 'Sua equipe' } }
export const Empate: Story = { args: { title: 'Ranking de equipes', unit: 'vendas', rows: teams.slice(7, 11) } }
export const Carregando: Story = { args: { title: 'Ranking de equipes', loading: true, limit: 5 } }
export const Erro: Story = { args: { title: 'Ranking de equipes', error: 'Não foi possível carregar o ranking.' } }
export const Vazio: Story = { args: { title: 'Ranking de equipes', rows: [], emptyText: 'Nenhuma venda registrada ainda.' } }
