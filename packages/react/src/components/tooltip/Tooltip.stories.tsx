import { PanelLeftClose } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipTrigger } from '.'
import { Button } from '../button'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-tooltip', title: 'Componentes/Janelas e dicas/Tooltip', tags: ['stable'], component: Tooltip, parameters: reactDocs('Dá nome a um botão só com ícone.') }

export const Padrao = {
  name: 'Padrão',
  render: () => (
    <Tooltip delay={0} side="right">
      <TooltipTrigger asChild><Button variant="ghost" iconOnly aria-label="Minimizar menu"><PanelLeftClose /></Button></TooltipTrigger>
      <TooltipContent>Minimizar menu</TooltipContent>
    </Tooltip>
  ),
}
