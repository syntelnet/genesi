import { Button } from '../button'
import { Popover, PopoverContent, PopoverTrigger } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Base de painéis que abrem sobre a tela, presos a um botão: filtros, sugestões, uma explicação com link.',
  avoid: 'Para só o nome de um botão, `Tooltip`. Para uma explicação curta num ícone de informação, `Toggletip`. Para uma tarefa com formulário, `FormDialog`.',
  keyboard: [
    ['Enter', 'Abre, no botão'],
    ['Tab', 'Passa pelo conteúdo'],
    ['Esc', 'Fecha e devolve o foco a quem abriu'],
  ],
  content: 'Conteúdo curto e direto. Se precisar de título, ações e rolagem, é uma janela, não um painel preso.',
}

export default {
  id: 'componentes-popover',
  title: 'Componentes/Janelas e dicas/Popover',
  tags: ['stable'],
  component: Popover,
  parameters: { docs: { guide, description: { component: 'Base do que abre preso a um botão: calendário, lista com busca, explicação com "i". Use as peças prontas (`DatePicker`, `Combobox`, `Toggletip`) antes de montar um novo.' } } },
}

export const Padrao = {
  name: 'Padrão',
  render: () => ({
    components: { Button, Popover, PopoverContent, PopoverTrigger },
    template: `
      <Popover>
        <PopoverTrigger as-child><Button variant="outline">Abrir</Button></PopoverTrigger>
        <PopoverContent align="start" aria-label="Exemplo" class="text-sm">Conteúdo preso ao botão. Esc fecha.</PopoverContent>
      </Popover>`,
  }),
}
