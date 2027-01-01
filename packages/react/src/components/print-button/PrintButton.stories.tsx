import { PrintButton } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-printbutton', title: 'Outros formatos/PrintButton', tags: ['preview'], component: PrintButton, parameters: reactDocs('Abre a impressão do navegador e some no próprio papel.') }

export const Padrao = { name: 'Padrão', render: () => <PrintButton /> }

export const SoIcone = { name: 'Só ícone', render: () => <PrintButton iconOnly label="Imprimir currículo" /> }

export const Discreto = {
  render: () => <div className="flex max-w-xl items-center justify-between border-b border-border pb-3"><h2 className="font-heading text-2xl font-semibold">Relatório de dezembro</h2><PrintButton variant="ghost" size="sm" /></div>,
}
