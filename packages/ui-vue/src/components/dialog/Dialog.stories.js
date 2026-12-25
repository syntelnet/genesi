import { ref } from 'vue'
import { Button } from '../button'
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Base das janelas: uma tarefa curta que interrompe a tela, com o resto ao fundo. Para confirmar, use `ConfirmDialog`; para um formulário, `FormDialog`.',
  avoid: 'Para mostrar mais detalhes sem interromper, `Panel` ou `Sheet`. Para avisar algo que não pede resposta, `Notice` ou um aviso rápido. Nunca janela sobre janela.',
  keyboard: [
    ['Esc', 'Fecha'],
    ['Tab', 'Passa pelos controles, sem sair da janela'],
    ['Shift + Tab', 'Volta'],
  ],
  content: 'O título diz a tarefa (**Renomear projeto**); a ação principal repete o verbo do título. Ao fechar, o foco volta a quem abriu a janela.',
}

export default {
  title: 'Componentes/Dialog',
  tags: ['stable'],
  component: Dialog,
  parameters: { docs: { guide, description: { component: 'Base das janelas. Para confirmar uma ação, use o bloco `ConfirmDialog`; para um formulário curto, `FormDialog`. Tamanhos: sm (confirmação), md (padrão), lg (conteúdo largo). Foco entra na janela, Esc fecha e o foco volta ao botão. A janela se divide em cabeçalho (`DialogHeader`: o título, alinhado ao X), corpo (`DialogBody`: a única parte que rola; `flush` tira a margem dos lados, para uma lista de uma borda à outra) e rodapé (`DialogFooter`: as ações). `divider` põe uma linha sob o cabeçalho ou sobre o rodapé. `closable: false` tira o X enquanto algo está em andamento (o `ConfirmDialog` faz isso sozinho com `processing`).' } } },
}

const render = (size, text) => () => ({
  components: { Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle },
  setup: () => ({ open: ref(false), size, text }),
  template: `
    <Button @click="open = true">Abrir janela {{ size }}</Button>
    <Dialog v-model:open="open">
      <DialogContent :size="size">
        <DialogHeader><DialogTitle>Exportar contatos</DialogTitle><DialogDescription>{{ text }}</DialogDescription></DialogHeader>
        <DialogFooter><Button variant="outline" size="lg" @click="open = false">Fechar</Button></DialogFooter>
      </DialogContent>
    </Dialog>`,
})

export const Pequena = { render: render('sm', 'A planilha fica pronta em alguns minutos.') }
export const Media = { name: 'Média', render: render('md', 'A planilha sai na ordem e com os filtros da lista. Avisamos por e-mail quando estiver pronta para baixar.') }
export const Grande = { render: render('lg', 'Janela larga, para conteúdo que precisa de espaço: prévia de uma tabela, escolha de ícone.') }

// Cabeçalho só com o título, a explicação parada e a lista, que é a única parte que rola
const items = ['Administração', 'Atendimento', 'Comercial', 'Compras', 'Comunicação', 'Dados', 'Design', 'Financeiro', 'Jurídico', 'Logística', 'Marketing', 'Operações', 'Pessoas', 'Tecnologia']
export const CabecalhoCorpoRodape = {
  name: 'Cabeçalho, corpo e rodapé',
  render: () => ({
    components: { Button, Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle },
    setup: () => ({ open: ref(false), items }),
    template: `
      <Button @click="open = true">Abrir o catálogo</Button>
      <Dialog v-model:open="open">
        <DialogContent class="max-h-[32rem]">
          <DialogHeader divider><DialogTitle>Catálogo de categorias</DialogTitle></DialogHeader>
          <DialogDescription>Na coluna Categoria, somente estes códigos são aceitos.</DialogDescription>
          <DialogBody flush>
            <ul class="divide-y divide-border">
              <li v-for="item in items" :key="item" class="px-6 py-2.5 text-sm">{{ item }}</li>
            </ul>
          </DialogBody>
          <DialogFooter>
            <Button variant="outline" size="lg" @click="open = false">Fechar</Button>
            <Button size="lg" @click="open = false">Copiar lista</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>`,
  }),
}
