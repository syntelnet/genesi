import { Button } from '../button'
import { Popover, PopoverContent, PopoverTrigger } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-popover', title: 'Componentes/Janelas e dicas/Popover', tags: ['stable'], component: Popover, parameters: reactDocs('Base do que abre preso a um botão: calendário, lista com busca, explicação com "i".') }

export const Padrao = {
  name: 'Padrão',
  render: () => (
    <Popover align="start">
      <PopoverTrigger asChild><Button variant="outline">Abrir</Button></PopoverTrigger>
      <PopoverContent aria-label="Exemplo" className="text-sm">Conteúdo preso ao botão. Esc fecha.</PopoverContent>
    </Popover>
  ),
}
