import { Breadcrumb, type BreadcrumbItem } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-breadcrumb', title: 'Componentes/Navegação/Breadcrumb', tags: ['stable'], component: Breadcrumb, parameters: reactDocs('Caminho até a tela atual, no cabeçalho, acima do título.') }

const home = { label: 'Início', href: '#' }
const render = (items: BreadcrumbItem[], title: string) => () => (
  <div className="max-w-2xl space-y-1">
    <Breadcrumb items={items} />
    <p className="font-heading text-[28px] font-semibold leading-tight">{title}</p>
  </div>
)

export const UmNivel = { name: 'Um nível', render: render([home], 'Clientes') }
export const DoisNiveis = { name: 'Dois níveis', render: render([home, { label: 'Clientes', href: '#' }], 'Acme Co.') }
export const TresNiveis = { name: 'Três níveis', render: render([home, { label: 'Clientes', href: '#' }, { label: 'Acme Co.', href: '#' }], 'Editar cliente') }
export const Longo = {
  name: 'Caminho longo',
  render: render([home, { label: 'Organizações', href: '#' }, { label: 'Região Sul', href: '#' }, { label: 'Escritório Centro', href: '#' }, { label: 'Membros', href: '#' }], 'Convidar membro'),
}
