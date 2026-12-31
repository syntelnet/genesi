import { Plus, SearchX, Upload, Users } from 'lucide-vue-next'
import EmptyState from './EmptyState.vue'
import { Button } from '../../components/button'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Quando não há o que mostrar: lista vazia, busca sem resultado, etapa ainda não começada.',
  avoid: 'Para um erro ao carregar, `Notice` com o que fazer. Enquanto carrega, `Skeleton` ou `InlineLoading`.',
  content: 'Diz por que está vazio e o próximo passo: Nenhum projeto com esses filtros, com o botão **Limpar busca e filtros**. Sem "Não há registros para exibir".',
}

export default {
  id: 'padrões-emptystate',
  title: 'Componentes/Feedback/EmptyState',
  tags: ['stable'],
  component: EmptyState,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Quando não há o que mostrar: o que aconteceu e o que fazer, com o botão da saída mais provável. Sempre ocupa a área livre e fica no meio dela, na horizontal e na vertical; `icon` ajuda a reconhecer o assunto. Busca sem resultado leva a limpar os filtros; lista sem nada leva a cadastrar (se o perfil puder).',
      },
    },
  },
  args: { title: 'Nenhum cliente com esses filtros', description: 'Confira se o nome está certo ou remova algum filtro.' },
}

export const Padrao = {
  name: 'Padrão',
  render: (args) => ({
    components: { EmptyState, Button },
    setup: () => ({ args }),
    template: '<EmptyState v-bind="args"><Button variant="outline">Limpar filtros</Button></EmptyState>',
  }),
}

export const ListaVazia = {
  name: 'Lista vazia',
  render: () => ({
    components: { EmptyState, Button, Plus, Upload },
    setup: () => ({ Users }),
    template: `<div class="flex h-[32rem] flex-col border border-border">
      <EmptyState :icon="Users" title="Nenhum cliente cadastrado" description="Cadastre o primeiro cliente ou importe uma lista de contatos.">
        <Button size="lg">Cadastrar cliente <Plus class="ml-4" /></Button>
        <Button variant="outline" size="lg"><Upload /> Importar contatos</Button>
      </EmptyState>
    </div>`,
  }),
}

export const BuscaSemResultado = {
  name: 'Busca sem resultado',
  render: () => ({
    components: { EmptyState, Button },
    setup: () => ({ SearchX }),
    template: `<div class="flex h-[28rem] flex-col border border-border">
      <EmptyState :icon="SearchX" title="Nenhum cliente com esses filtros" description="Confira se o nome está certo ou remova algum filtro para ver mais resultados.">
        <Button variant="outline" size="lg">Limpar busca e filtros</Button>
      </EmptyState>
    </div>`,
  }),
}
