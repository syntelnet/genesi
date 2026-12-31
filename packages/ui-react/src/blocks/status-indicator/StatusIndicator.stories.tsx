import { StatusIndicator, type Status } from '.'
import { reactDocs } from '../../lib/story'

// Como um projeto guarda as situações: um mapa por assunto, num arquivo só, para a lista, o detalhe, o filtro e a
// exportação dizerem a mesma coisa
const ORDER_STATUS: Record<string, { label: string; status: Status }> = {
  active: { label: 'Ativo', status: 'success' },
  pending: { label: 'Pendente', status: 'warning' },
  review: { label: 'Em análise', status: 'info' },
  refused: { label: 'Recusado', status: 'error' },
  inactive: { label: 'Inativo', status: 'neutral' },
}
const statusOf = (map: typeof ORDER_STATUS, value?: string | null) => (value == null || value === '' ? { label: 'Não informado', status: 'neutral' as Status } : map[value] ?? { label: value, status: 'neutral' as Status })

export default { id: 'padrões-statusindicator', title: 'Componentes/Dados/StatusIndicator', tags: ['stable'], component: StatusIndicator, parameters: reactDocs('Situação com ícone e texto: a cor nunca é a única pista.') }

export const Situacoes = {
  name: 'Situações',
  render: () => (
    <div className="flex flex-wrap gap-8"><StatusIndicator status="success">Ativa</StatusIndicator><StatusIndicator status="warning">Pendente</StatusIndicator>
      <StatusIndicator status="error">Recusada</StatusIndicator><StatusIndicator status="info">Em análise</StatusIndicator><StatusIndicator>Inativa</StatusIndicator></div>
  ),
}

export const MapaDeSituacoes = {
  name: 'Mapa de situações do projeto',
  render: () => {
    const unknown = statusOf(ORDER_STATUS, 'arquivado')
    const empty = statusOf(ORDER_STATUS, null)
    return (
      <div className="grid max-w-3xl gap-6">
        <div className="flex flex-wrap gap-x-8 gap-y-2">{Object.entries(ORDER_STATUS).map(([key, item]) => <StatusIndicator key={key} status={item.status}>{`${item.label} `}<code className="text-xs text-muted-foreground">{key}</code></StatusIndicator>)}</div>
        <section>
          <h3 className="mb-2 text-xs text-muted-foreground">Fora da lista</h3>
          <div className="flex flex-wrap gap-8"><StatusIndicator status={unknown.status}>{unknown.label}</StatusIndicator><StatusIndicator status={empty.status}>{empty.label}</StatusIndicator></div>
        </section>
      </div>
    )
  },
}

const rows = [{ name: 'Acme Co.', status: 'active' }, { name: 'Vale Engenharia', status: 'pending' }, { name: 'Norte Logística', status: 'inactive' }].map((row) => ({ ...row, s: statusOf(ORDER_STATUS, row.status) }))

export const NaLinhaDaTabela = {
  name: 'Na linha da tabela',
  render: () => (
    <table className="w-full max-w-lg text-sm"><thead><tr className="border-b border-border text-left text-xs text-muted-foreground"><th className="py-2 font-normal">Cliente</th><th className="py-2 font-normal">Situação</th></tr></thead>
      <tbody>{rows.map((row) => <tr key={row.name} className="border-b border-border"><td className="py-3">{row.name}</td><td className="py-3"><StatusIndicator status={row.s.status}>{row.s.label}</StatusIndicator></td></tr>)}</tbody></table>
  ),
}
