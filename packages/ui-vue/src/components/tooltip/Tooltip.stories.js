import { PanelLeftClose } from 'lucide-vue-next'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '.'
import { Button } from '../button'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'O nome de um botão só com ícone, ao passar o mouse ou chegar pelo teclado.',
  avoid: 'Para informação que a pessoa precisa ler, texto à vista ou `Toggletip`, que funciona no toque. Nunca com link ou botão dentro.',
  keyboard: [
    ['Tab', 'Mostra a dica ao chegar ao controle'],
    ['Esc', 'Esconde a dica'],
  ],
  content: 'O mesmo texto do `aria-label` do botão, sem ponto final: **Editar**, **Baixar planilha**.',
}

export default {
  id: 'componentes-tooltip',
  title: 'Componentes/Janelas e dicas/Tooltip',
  tags: ['stable'],
  component: Tooltip,
  parameters: {
    docs: { guide, description: { component: 'Dá nome a um botão só com ícone. Não aparece no celular: nada importante pode ficar só aqui.' } },
  },
}

export const Padrao = {
  name: 'Padrão',
  render: () => ({
    components: { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, Button, PanelLeftClose },
    template: `<TooltipProvider :delay-duration="0"><Tooltip>
      <TooltipTrigger as-child><Button variant="ghost" icon-only aria-label="Minimizar menu"><PanelLeftClose /></Button></TooltipTrigger>
      <TooltipContent side="right">Minimizar menu</TooltipContent>
    </Tooltip></TooltipProvider>`,
  }),
}
