import StatusIndicator from './StatusIndicator.vue'

// Como um projeto guarda as situações: um mapa por assunto, num arquivo só, para a lista, o detalhe, o filtro e a
// exportação dizerem a mesma coisa
const ORDER_STATUS = {
  active: { label: 'Ativo', status: 'success' },
  pending: { label: 'Pendente', status: 'warning' },
  review: { label: 'Em análise', status: 'info' },
  refused: { label: 'Recusado', status: 'error' },
  inactive: { label: 'Inativo', status: 'neutral' },
}
const statusOf = (map, value) => (value == null || value === '' ? { label: 'Não informado', status: 'neutral' } : map[value] ?? { label: value, status: 'neutral' })

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Situação de um registro com ícone, cor e texto: ativo, pendente, em andamento, falhou.',
  avoid: 'Para classificar (tipo, categoria, papel), `Tag`. Para contagem, `Badge`.',
  content: 'Uma ou duas palavras, as mesmas na lista, no detalhe, no filtro e na exportação. Os nomes ficam num mapa do projeto, nunca na tela.',
}

export default {
  id: 'padrões-statusindicator',
  title: 'Componentes/Dados/StatusIndicator',
  tags: ['stable'],
  component: StatusIndicator,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Situação de um registro: ícone, cor e texto, nunca só a cor.',
      },
    },
  },
}

export const Situacoes = {
  name: 'Situações',
  render: () => ({
    components: { StatusIndicator },
    template: `<div class="flex flex-wrap gap-8"><StatusIndicator status="success">Ativa</StatusIndicator><StatusIndicator status="warning">Pendente</StatusIndicator>
      <StatusIndicator status="error">Recusada</StatusIndicator><StatusIndicator status="info">Em análise</StatusIndicator><StatusIndicator>Inativa</StatusIndicator></div>`,
  }),
}

export const MapaDeSituacoes = {
  name: 'Mapa de situações do projeto',
  parameters: {
    docs: {
      description: { story: 'Cada valor do servidor vira um nome e um tipo. Valor desconhecido fica cinza, com o próprio valor; vazio, "Não informado". Situação nova entra no mapa, nunca na tela.' },
      source: { code: "const ORDER_STATUS = { active: { label: 'Ativo', status: 'success' }, ... }\nconst status = statusOf(ORDER_STATUS, order.status)\n// <StatusIndicator :status=\"status.status\">{{ status.label }}</StatusIndicator>" },
    },
  },
  render: () => ({
    components: { StatusIndicator },
    setup: () => ({ map: ORDER_STATUS, unknown: statusOf(ORDER_STATUS, 'arquivado'), empty: statusOf(ORDER_STATUS, null) }),
    template: `<div class="grid max-w-3xl gap-6">
      <div class="flex flex-wrap gap-x-8 gap-y-2"><StatusIndicator v-for="(item, key) in map" :key="key" :status="item.status">{{ item.label }} <code class="text-xs text-muted-foreground">{{ key }}</code></StatusIndicator></div>
      <section>
        <h3 class="mb-2 text-xs text-muted-foreground">Fora da lista</h3>
        <div class="flex flex-wrap gap-8"><StatusIndicator :status="unknown.status">{{ unknown.label }}</StatusIndicator><StatusIndicator :status="empty.status">{{ empty.label }}</StatusIndicator></div>
      </section>
    </div>`,
  }),
}

export const NaLinhaDaTabela = {
  name: 'Na linha da tabela',
  render: () => ({
    components: { StatusIndicator },
    setup: () => ({ rows: [{ name: 'Acme Co.', status: 'active' }, { name: 'Vale Engenharia', status: 'pending' }, { name: 'Norte Logística', status: 'inactive' }].map((row) => ({ ...row, s: statusOf(ORDER_STATUS, row.status) })) }),
    template: `<table class="w-full max-w-lg text-sm"><thead><tr class="border-b border-border text-left text-xs text-muted-foreground"><th class="py-2 font-normal">Cliente</th><th class="py-2 font-normal">Situação</th></tr></thead>
      <tbody><tr v-for="row in rows" :key="row.name" class="border-b border-border"><td class="py-3">{{ row.name }}</td><td class="py-3"><StatusIndicator :status="row.s.status">{{ row.s.label }}</StatusIndicator></td></tr></tbody></table>`,
  }),
}
