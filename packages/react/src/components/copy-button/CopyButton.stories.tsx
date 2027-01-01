import { CopyButton } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-copybutton', title: 'Componentes/Ações/CopyButton', tags: ['stable'], component: CopyButton, parameters: reactDocs('Copiar um valor ao lado dele: código, link de convite, chave.') }

export const Padrao = {
  name: 'Padrão',
  render: () => <div className="flex items-center gap-1 text-sm"><span className="tabular-nums">PED-2048-7731</span><CopyButton value="PED-2048-7731" label="Copiar código do pedido" /></div>,
}
