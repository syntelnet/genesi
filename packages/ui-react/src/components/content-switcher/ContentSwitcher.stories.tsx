import { useState } from 'react'
import { List, Map } from 'lucide-react'
import { ContentSwitcher, type SwitcherOption } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-contentswitcher', title: 'Componentes/Navegação/ContentSwitcher', tags: ['stable'], component: ContentSwitcher, parameters: reactDocs('Troca entre visões do mesmo conteúdo: "Dia | Semana | Mês" num gráfico, "Lista | Mapa".') }

const periods: SwitcherOption[] = [{ value: 'day', label: 'Dia' }, { value: 'week', label: 'Semana' }, { value: 'month', label: 'Mês' }]
const views: SwitcherOption[] = [{ value: 'list', label: 'Lista', icon: List }, { value: 'map', label: 'Mapa', icon: Map }]

export const Periodo = {
  name: 'Período',
  render: () => {
    const [value, setValue] = useState('week')
    return <div className="space-y-3"><ContentSwitcher value={value} onValueChange={setValue} label="Período do gráfico" options={periods} /><p className="text-xs text-muted-foreground">{`Escolhido: ${value}`}</p></div>
  },
}
export const Pequeno = { render: () => <ContentSwitcher defaultValue="day" label="Período" size="sm" options={periods} /> }
export const SoIcones = { name: 'Só ícones', render: () => <ContentSwitcher defaultValue="list" label="Ver endereços como" hideLabels options={views} /> }
export const ComIcones = { name: 'Com ícones', render: () => <ContentSwitcher defaultValue="list" label="Ver endereços como" options={views} /> }
