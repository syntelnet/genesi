import { MapPin } from 'lucide-react'
import { Tag } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'padrões-tag', title: 'Componentes/Dados/Tag', tags: ['stable'], component: Tag, parameters: reactDocs('Classifica: tipo de organização, categoria, papel.') }

export const Tons = { render: () => <div className="flex flex-wrap gap-2"><Tag>Cliente</Tag><Tag tone="brand">Parceiro</Tag><Tag tone="outline">Administrador</Tag></div> }

// sm: a densidade de documento (currículo, relatório impresso)
export const Tamanhos = {
  render: () => (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2"><Tag>Cliente</Tag><Tag><MapPin aria-hidden="true" />São Paulo, SP</Tag></div>
      <div className="flex flex-wrap items-center gap-1"><Tag size="sm">Cliente</Tag><Tag size="sm"><MapPin aria-hidden="true" />São Paulo, SP</Tag></div>
    </div>
  ),
}
