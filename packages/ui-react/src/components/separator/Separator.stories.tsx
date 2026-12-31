import { Separator } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-separator', title: 'Componentes/Estrutura/Separator', tags: ['stable'], component: Separator, parameters: reactDocs('Linha fina entre dois grupos.') }

export const Horizontal = { render: () => <div className="max-w-sm text-sm"><p>Dados pessoais</p><Separator className="my-4" /><p>Endereço</p></div> }
export const Vertical = {
  render: () => (
    <div className="flex h-6 items-center gap-4 text-sm"><span>Cliente</span><Separator orientation="vertical" /><span>Serviços</span><Separator orientation="vertical" /><span>Belo Horizonte</span></div>
  ),
}
