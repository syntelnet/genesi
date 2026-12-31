import { MessagesSquare, Paperclip, UserRound } from 'lucide-vue-next'
import DetailList from '../detail-list/DetailList.vue'
import Panel from './Panel.vue'
import { Button } from '../../components/button'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Área de uma tela de detalhe com começo e fim claros: conversa, dados ao lado, histórico, com cabeçalho e rodapé.',
  avoid: 'Partes de um formulário ou de configurações, `Section`. Itens repetidos lado a lado, `Card`.',
  content: 'Título curto do que o painel mostra (**Histórico**), com a contagem quando ajuda.',
}

export default {
  id: 'padrões-panel',
  title: 'Componentes/Estrutura/Panel',
  tags: ['stable'],
  component: Panel,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Área de uma tela de detalhe com começo e fim claros: moldura fina, cabeçalho com título, ícone, contagem e ações, e rodapé opcional, separados por linhas. Serve para a conversa e para os dados ao lado de um detalhe. `flush` tira o espaço interno, para listas de borda a borda. `fill` ocupa a altura que sobra numa coluna de altura fixa e rola só o conteúdo, com o cabeçalho à vista (uma lista longa ao lado do conteúdo).',
      },
    },
  },
}

export const Padrao = {
  name: 'Padrão',
  render: () => ({
    components: { Panel, DetailList },
    setup: () => ({ UserRound }),
    template: `<div class="max-w-sm"><Panel title="Solicitante" :icon="UserRound">
      <div class="grid gap-4"><div><p class="text-sm font-medium">Marta Oliveira</p><p class="text-xs text-muted-foreground">Vale Engenharia</p></div>
      <DetailList :columns="1" :items="[{ key: 'city', label: 'Cidade', value: 'Campinas (SP)' }, { key: 'requests', label: 'Solicitações', value: '3 abertas' }]" /></div>
    </Panel></div>`,
  }),
}

export const ListaComContagem = {
  name: 'Lista de borda a borda (flush)',
  render: () => ({
    components: { Panel, Paperclip },
    setup: () => ({ Paperclip, files: ['contrato.pdf', 'tela-do-erro.png', 'contatos.xlsx'] }),
    template: `<div class="max-w-sm"><Panel title="Anexos" :icon="Paperclip" :count="files.length" flush>
      <ul class="divide-y divide-border"><li v-for="file in files" :key="file"><a href="#" class="flex items-center gap-2 px-4 py-3 text-sm text-link hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"><Paperclip class="h-4 w-4 text-muted-foreground" />{{ file }}</a></li></ul>
    </Panel></div>`,
  }),
}

export const PreencheAColuna = {
  name: 'Preenche a coluna (fill)',
  parameters: { docs: { description: { story: 'Numa coluna de altura fixa, o último painel ocupa o que sobra e a lista rola por dentro: a coluna em si não rola, e o que está acima continua à vista.' } } },
  render: () => ({
    components: { Panel },
    setup: () => ({ Paperclip, files: Array.from({ length: 12 }, (_, index) => `anexo-${index + 1}.pdf`) }),
    template: `<div class="flex h-96 max-w-sm flex-col gap-4 bg-page p-4"><Panel title="Resumo"><p class="text-sm text-muted-foreground">Sempre à vista.</p></Panel>
      <Panel title="Anexos" :icon="Paperclip" :count="files.length" flush fill>
        <ul class="divide-y divide-border"><li v-for="file in files" :key="file" class="px-4 py-2 text-sm">{{ file }}</li></ul>
      </Panel></div>`,
  }),
}

export const ComAcoesERodape = {
  name: 'Com ações e rodapé',
  parameters: { docs: { description: { story: 'As ações ficam no cabeçalho, à direita; o rodapé, separado por uma linha, guarda o que vem depois do conteúdo (numa conversa, a resposta).' } } },
  render: () => ({
    components: { Panel, Button },
    setup: () => ({ MessagesSquare }),
    template: `<div class="max-w-2xl"><Panel title="Conversa" :icon="MessagesSquare" count="4 mensagens">
      <template #actions><Button variant="ghost" size="sm">Ver tudo</Button></template>
      <p class="text-sm text-muted-foreground">Conteúdo do painel.</p>
      <template #footer><p class="text-sm">Rodapé: a resposta, um formulário curto.</p></template>
    </Panel></div>`,
  }),
}
