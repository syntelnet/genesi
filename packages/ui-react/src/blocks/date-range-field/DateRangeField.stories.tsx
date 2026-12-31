import { useState, type ComponentProps } from 'react'
import { addDays, todayIso } from '@syntelnet/core/date'
import { DateRangeField } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'padrões-daterangefield', title: 'Componentes/Formulários/DateRangeField', tags: ['stable'], component: DateRangeField, parameters: reactDocs('Período de datas: "de" e "até", cada um limitando o outro.') }

const today = todayIso()
const presets = [
  { label: 'Hoje', from: today, to: today },
  { label: 'Últimos 7 dias', from: addDays(today, -6), to: today },
  { label: 'Últimos 30 dias', from: addDays(today, -29), to: today },
]

function Demo({ initialFrom = '', initialTo = '', ...props }: { initialFrom?: string; initialTo?: string } & ComponentProps<typeof DateRangeField>) {
  const [from, setFrom] = useState(initialFrom)
  const [to, setTo] = useState(initialTo)
  return (
    <div className="max-w-sm">
      <DateRangeField {...props} from={from} to={to} onFromChange={setFrom} onToChange={setTo} />
      <p className="mt-4 text-xs text-muted-foreground">{`Valor: ${from || '—'} até ${to || '—'}`}</p>
    </div>
  )
}

export const Vazio = { render: () => <Demo legend="Cadastro" /> }
export const ComAtalhos = { name: 'Com atalhos', render: () => <Demo legend="Cadastro" presets={presets} max={today} initialFrom={addDays(today, -6)} initialTo={today} /> }
export const AteHoje = { name: 'Só até hoje', render: () => <Demo legend="Período" max={today} /> }
export const ComErro = { name: 'Com erro do servidor', render: () => <Demo legend="Período do relatório" error="Escolha um período de até 90 dias." initialFrom="2026-01-01" initialTo="2026-12-01" /> }
export const Desativado = { render: () => <Demo legend="Cadastro" disabled initialFrom="2026-12-01" initialTo="2026-12-15" /> }
export const NoFiltroDaLista = {
  name: 'No filtro da lista',
  render: () => (
    <div className="grid max-w-3xl gap-6 bg-layer p-4 sm:grid-cols-2">
      <DateRangeField legend="Cadastro" max={today} presets={presets} />
      <DateRangeField legend="Última atualização" max={today} />
    </div>
  ),
}
