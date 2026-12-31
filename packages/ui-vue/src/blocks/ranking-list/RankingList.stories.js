import RankingList from './RankingList.vue'
import { Button } from '../../components/button'
import { Download } from 'lucide-vue-next'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Ranking pronto para mostrar, com a posição calculada no servidor e a sua organização marcada.',
  avoid: 'Para comparar valores sem posição, `ChartPanel` com barras. A tela não ordena nem numera.',
  content: 'Empates repetem a posição. A linha de quem está vendo leva o texto **Você**, não só a cor.',
}

export default {
  id: 'extras-rankinglist',
  title: 'Componentes/Dados/RankingList',
  tags: ['stable'],
  component: RankingList,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Ranking pronto para mostrar. **Só desenha:** a posição vem do servidor em cada linha (`position`), calculada pela regra única do ranking, coberta por teste e igual em todas as telas. A tela não ordena nem numera. Empates repetem a posição. `current` marca a organização de quem está vendo (com texto, não só cor); se ela estiver além de `limit`, aparece no fim, depois de um ⋯. A barra é proporcional ao maior valor e só ilustra. Números fictícios nos exemplos.',
      },
    },
  },
}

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

export const Equipes = {
  args: { title: 'Ranking de equipes', description: 'Vendas fechadas no trimestre.', unit: 'vendas', rows: teams, limit: 5 },
}
export const ComExportar = {
  name: 'Com ação no cabeçalho',
  render: () => ({
    components: { RankingList, Button, Download },
    setup: () => ({ teams }),
    template: `<div class="max-w-xl"><RankingList title="Ranking de equipes" unit="vendas" :rows="teams" :limit="5" all-href="#ranking">
      <template #actions><Button variant="ghost" size="sm" as-child><a href="#exportar"><Download class="h-4 w-4" aria-hidden="true" /> Exportar</a></Button></template>
    </RankingList></div>`,
  }),
}
export const ComAPropriaOrganizacao = {
  name: 'Com a própria organização',
  parameters: { docs: { description: { story: 'Visão de quem está numa equipe: a própria fica marcada. Como está além das 5 primeiras, aparece no fim.' } } },
  args: { title: 'Ranking de equipes', unit: 'vendas', rows: teams.map((row) => ({ ...row, current: row.key === 'interior' })), limit: 5, currentLabel: 'Sua equipe' },
}
export const ProprioNoTopo = { name: 'Própria organização no topo', args: { title: 'Ranking de equipes', unit: 'vendas', rows: teams.map((row) => ({ ...row, current: row.key === 'sul' })), limit: 5, currentLabel: 'Sua equipe' } }
export const Empate = { parameters: { docs: { description: { story: 'Interior e Online empatam: as duas linhas mostram a posição que o servidor mandou.' } } }, args: { title: 'Ranking de equipes', unit: 'vendas', rows: teams.slice(7, 11) } }
export const Carregando = { args: { title: 'Ranking de equipes', loading: true, limit: 5 } }
export const Erro = { args: { title: 'Ranking de equipes', error: 'Não foi possível carregar o ranking.' } }
export const Vazio = { args: { title: 'Ranking de equipes', rows: [], emptyText: 'Nenhuma venda registrada ainda.' } }
