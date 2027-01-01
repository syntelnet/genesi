import { Badge } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-badge', title: 'Componentes/Dados/Badge', tags: ['stable'], component: Badge, parameters: reactDocs('Contagem ao lado de um nome.') }

export const Variantes = {
  render: () => (
    <div className="flex flex-wrap items-center gap-6 text-sm">
      <span className="inline-flex items-center gap-2">Filtros <Badge>2</Badge></span>
      <span className="inline-flex items-center gap-2">Respondidos <Badge variant="secondary">128</Badge></span>
      <span className="inline-flex items-center gap-2">Com erro <Badge variant="destructive">3</Badge></span>
      <span className="inline-flex items-center gap-2">Rascunhos <Badge variant="outline">7</Badge></span>
    </div>
  ),
}
