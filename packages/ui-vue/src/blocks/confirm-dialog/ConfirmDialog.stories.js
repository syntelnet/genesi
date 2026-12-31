import { ref } from 'vue'
import ConfirmDialog from './ConfirmDialog.vue'
import { Button } from '../../components/button'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Antes de uma ação que não dá para desfazer: excluir, enviar para todos, encerrar.',
  avoid: 'Para o que dá para desfazer, faça e ofereça **Desfazer** no aviso rápido. Para pedir dados, `FormDialog`.',
  keyboard: [
    ['Esc', 'Cancela'],
    ['Tab', 'Passa entre Cancelar e a ação'],
    ['Enter', 'Aciona o botão com foco'],
  ],
  content: 'Pergunta com o nome da coisa e a consequência: Excluir **Projeto Acme**? Ele sai da lista e dos relatórios. O botão repete a ação (**Excluir projeto**), nunca "Sim" ou "OK".',
}

export default {
  id: 'padrões-confirmdialog',
  title: 'Componentes/Janelas e dicas/ConfirmDialog',
  tags: ['stable'],
  component: ConfirmDialog,
  parameters: {
    docs: { guide, description: { component: 'Só para o que não dá para desfazer. O botão repete a ação ("Excluir cliente"), nunca "Sim" ou "OK". O slot `details` mostra o que a ação vai fazer, abaixo da frase.' } },
  },
}

export const Remover = {
  render: () => ({
    components: { ConfirmDialog, Button },
    setup: () => ({ open: ref(false) }),
    template: `<Button variant="destructive" @click="open = true">Excluir cliente</Button>
      <ConfirmDialog v-model:open="open" title="Excluir cliente?" confirm-label="Excluir cliente" destructive @confirm="open = false">
        O cliente Acme Co. sai da lista, e as pessoas dele perdem o acesso.
      </ConfirmDialog>`,
  }),
}

export const ComDetalhes = {
  name: 'Com detalhes',
  render: () => ({
    components: { ConfirmDialog, Button },
    setup: () => ({ open: ref(false), items: [['Contatos', 13], ['Contatos novos', 12], ['Atualizados', 1], ['Convites', 11]] }),
    template: `<Button @click="open = true">Importar 13 contatos</Button>
      <ConfirmDialog v-model:open="open" title="Importar 13 contatos?" confirm-label="Importar 13 contatos" @confirm="open = false">
        Confira o que será criado.
        <template #details>
          <dl class="grid grid-cols-2 gap-px border border-border bg-border">
            <div v-for="[label, value] in items" :key="label" class="bg-card p-3">
              <dt class="text-xs text-muted-foreground">{{ label }}</dt>
              <dd class="font-heading text-2xl font-semibold tabular-nums">{{ value }}</dd>
            </div>
          </dl>
        </template>
      </ConfirmDialog>`,
  }),
}
