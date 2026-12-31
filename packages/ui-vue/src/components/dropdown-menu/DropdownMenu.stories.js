import { EllipsisVertical, Eye, Pencil, Trash2 } from 'lucide-vue-next'
import { ref } from 'vue'
import { Columns3 } from 'lucide-vue-next'
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from '.'
import { Button } from '../button'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Ações a mais que não cabem à vista, abertas por um botão: as ações de um item, as opções de exportar.',
  avoid: 'Para a ação principal, um botão à vista. Para escolher um valor de formulário, `Select` ou `Combobox`. Para navegação do site, o menu principal.',
  keyboard: [
    ['Enter', 'Abre o menu, no botão; no menu, executa a ação'],
    ['Seta para baixo', 'Próxima ação'],
    ['Seta para cima', 'Ação anterior'],
    ['Letra', 'Vai para a ação que começa com ela'],
    ['Esc', 'Fecha e devolve o foco a quem abriu'],
  ],
  content: 'Cada ação começa com o verbo (**Duplicar**, **Baixar planilha**). Ação que apaga fica por último, separada, e pede confirmação.',
}

export default {
  id: 'componentes-dropdownmenu',
  title: 'Componentes/Ações/DropdownMenu',
  tags: ['stable'],
  component: DropdownMenu,
  parameters: { docs: { guide, description: { component: 'Ações de uma linha ou de um item. A que apaga fica por último, em vermelho. Nas listas, prefira `RowActions`, que já decide entre botões e menu ⋯ pela largura. Grupos com título, escolha única e marcação servem para opções de visualização (colunas, ordem).' } } },
}

export const AcoesDaLinha = {
  name: 'Ações da linha',
  render: () => ({
    components: { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger, Button, EllipsisVertical, Eye, Pencil, Trash2 },
    template: `<div class="h-56"><DropdownMenu>
      <DropdownMenuTrigger as-child><Button variant="ghost" icon-only aria-label="Ações do cliente"><EllipsisVertical /></Button></DropdownMenuTrigger>
      <DropdownMenuContent align="start" class="w-48">
        <DropdownMenuItem><Eye /> Ver detalhes</DropdownMenuItem><DropdownMenuItem><Pencil /> Editar</DropdownMenuItem>
        <DropdownMenuSeparator /><DropdownMenuItem class="text-error"><Trash2 /> Remover</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu></div>`,
  }),
}

export const ComGrupos = {
  name: 'Com grupos e escolhas',
  parameters: { docs: { description: { story: 'Opções de visualização de uma lista: colunas que aparecem (marcação) e densidade (escolha única). O menu fica aberto enquanto se marca.' } } },
  render: () => ({
    components: { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger, Button, Columns3 },
    setup: () => ({ email: ref(true), phone: ref(false), density: ref('normal') }),
    template: `<div class="h-80"><DropdownMenu>
      <DropdownMenuTrigger as-child><Button variant="outline"><Columns3 class="h-4 w-4" aria-hidden="true" /> Exibição</Button></DropdownMenuTrigger>
      <DropdownMenuContent align="start" class="w-56">
        <DropdownMenuLabel>Colunas</DropdownMenuLabel>
        <DropdownMenuGroup>
          <DropdownMenuCheckboxItem v-model="email" @select.prevent>E-mail</DropdownMenuCheckboxItem>
          <DropdownMenuCheckboxItem v-model="phone" @select.prevent>Contato</DropdownMenuCheckboxItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Densidade</DropdownMenuLabel>
        <DropdownMenuRadioGroup v-model="density">
          <DropdownMenuRadioItem value="normal">Normal</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="compact">Compacta</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu></div>`,
  }),
}
