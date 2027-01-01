import { Badge } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Contagem curta presa a outro elemento: itens novos no menu, mensagens não lidas, filtros ligados.',
  avoid: 'Para classificar (tipo, categoria), `Tag`. Para situação (ativo, pendente), `StatusIndicator`.',
  content: 'Só o número; acima de 99, **99+**. O leitor de tela precisa do que se conta: ponha o texto completo no elemento (**3 mensagens não lidas**).',
}

export default {
  id: 'componentes-badge',
  title: 'Componentes/Dados/Badge',
  tags: ['stable'],
  component: Badge,
  parameters: { docs: { guide, description: { component: 'Contagem ao lado de um nome: filtros em uso, mensagens novas. Para rótulo de situação ou categoria ("Principal", "Pendente"), use o bloco `Tag` ou `StatusIndicator`.' } } },
}

export const Variantes = {
  render: () => ({
    components: { Badge },
    template: `
      <div class="flex flex-wrap items-center gap-6 text-sm">
        <span class="inline-flex items-center gap-2">Filtros <Badge>2</Badge></span>
        <span class="inline-flex items-center gap-2">Respondidos <Badge variant="secondary">128</Badge></span>
        <span class="inline-flex items-center gap-2">Com erro <Badge variant="destructive">3</Badge></span>
        <span class="inline-flex items-center gap-2">Rascunhos <Badge variant="outline">7</Badge></span>
      </div>`,
  }),
}
