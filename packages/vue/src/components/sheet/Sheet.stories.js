import { ref } from 'vue'
import { Button } from '../button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Painel que desliza da borda da tela: menu no celular, filtros, detalhe de um item sem sair da lista.',
  avoid: 'Para uma tarefa curta que interrompe, `Dialog`. Para formulário ao lado da lista, `FormDialog` com `panel`, que já traz botões e confirmação.',
  keyboard: [
    ['Esc', 'Fecha e devolve o foco a quem abriu'],
    ['Tab', 'Passa pelos controles, sem sair do painel'],
    ['Shift + Tab', 'Volta'],
  ],
  content: 'Título diz o que o painel mostra (**Filtros**). Ao fechar, o foco volta a quem abriu.',
}

export default {
  id: 'componentes-sheet',
  title: 'Componentes/Janelas e dicas/Sheet',
  tags: ['stable'],
  component: Sheet,
  parameters: { docs: { guide, description: { component: 'Painel que entra pela lateral: menu da conta, menu no celular, detalhes rápidos sem sair da lista. Fecha com Esc, com o X ou tocando fora.' } } },
}

const render = (side) => () => ({
  components: { Button, Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle },
  setup: () => ({ open: ref(false), side }),
  template: `
    <Button variant="outline" @click="open = true">Abrir pela {{ side === 'left' ? 'esquerda' : 'direita' }}</Button>
    <Sheet v-model:open="open">
      <SheetContent :side="side">
        <SheetHeader><SheetTitle>Acme Co.</SheetTitle><SheetDescription>Cliente desde 2024 · Campinas/SP</SheetDescription></SheetHeader>
        <p class="mt-6 text-sm">Conteúdo do painel.</p>
      </SheetContent>
    </Sheet>`,
})

export const Direita = { render: render('right') }
export const Esquerda = { render: render('left') }
