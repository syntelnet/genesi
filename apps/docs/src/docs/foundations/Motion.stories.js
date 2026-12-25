import { ref } from 'vue'
import { Button } from '@syntelnet/ui-vue/button'
import { InlineLoading } from '@syntelnet/ui-vue/inline-loading'
import { useHighlight } from '@syntelnet/ui-vue/composables/useHighlight'
import { ConfirmDialog } from '@syntelnet/ui-vue/confirm-dialog'
import { SortableList } from '@syntelnet/ui-vue/sortable-list'

export default {
  // Exemplos da página Fundamentos/Movimento (Movimento.mdx); não aparecem sozinhos no menu
  title: 'Interno/Fundamentos/Movimento',
  tags: ['!autodocs', '!dev'],
}

const speeds = [
  ['duration-100', '100 ms', 'Cor ao passar o mouse, foco, troca de ícone'],
  ['duration-200', '200 ms', 'Abrir menu, lista, janela e painel lateral'],
]

export const Velocidades = {
  render: () => ({
    components: { Button },
    setup: () => ({ speeds, moved: ref(false) }),
    template: `
      <div class="max-w-3xl space-y-4">
        <Button @click="moved = !moved">Mover</Button>
        <div v-for="[name, ms, use] in speeds" :key="name" class="grid items-center gap-2 sm:grid-cols-[9rem_1fr]">
          <div><code class="text-sm">{{ name }}</code><p class="text-xs text-muted-foreground">{{ use }}</p></div>
          <div class="h-8 bg-layer"><div class="h-8 w-8 bg-primary transition-transform" :class="[name, moved && 'translate-x-[min(20rem,60vw)]']" /></div>
        </div>
      </div>`,
  }),
}

const questions = () => [
  { id: 1, name: 'Como crio uma conta?' },
  { id: 2, name: 'Posso convidar outras pessoas?' },
  { id: 3, name: 'Onde encontro as faturas?' },
  { id: 4, name: 'Como cancelo a assinatura?' },
]

// Retorno das ações: salvar acende a linha e mostra o ✓; excluir confirma no centro e a linha sai deslizando
export const Retorno = {
  render: () => ({
    components: { Button, ConfirmDialog, SortableList, InlineLoading },
    setup() {
      const items = ref(questions())
      const { highlighted, highlight } = useHighlight()
      const status = ref('')
      const removing = ref(null)
      const confirming = ref(false)
      const processing = ref(false)
      // Pedido ao servidor, fingido: meio segundo
      const request = (done) => setTimeout(done, 500)
      const save = (item) => {
        status.value = 'active'
        request(() => {
          status.value = 'finished'
          highlight(item.id)
        })
      }
      const ask = (item) => {
        removing.value = item
        confirming.value = true
      }
      const remove = () => {
        processing.value = true
        request(() => {
          processing.value = false
          confirming.value = false
          items.value = items.value.filter((item) => item !== removing.value)
        })
      }
      const restart = () => (items.value = questions())
      return { items, highlighted, status, removing, confirming, processing, save, ask, remove, restart }
    },
    template: `
      <div class="max-w-2xl">
        <div class="mb-3 flex h-5 items-center">
          <InlineLoading v-if="status" :status="status" :text="status === 'active' ? 'Salvando…' : 'Salvo'" />
        </div>
        <SortableList v-model="items" label="Perguntas" :highlight="highlighted">
          <template #item="{ item }">
            <span class="flex flex-col gap-2 py-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <span>{{ item.name }}</span>
              <span class="flex shrink-0 gap-2">
                <Button variant="outline" size="sm" @click="save(item)">Salvar<span class="sr-only"> {{ item.name }}</span></Button>
                <Button variant="outline" size="sm" @click="ask(item)">Excluir<span class="sr-only"> {{ item.name }}</span></Button>
              </span>
            </span>
          </template>
        </SortableList>
        <Button v-if="items.length < 4" variant="ghost" size="sm" class="mt-3" @click="restart">Recomeçar</Button>
        <ConfirmDialog v-model:open="confirming" title="Excluir pergunta?" confirm-label="Excluir pergunta" destructive :loading="processing" @confirm="remove">
          <strong class="font-semibold text-foreground">{{ removing?.name }}</strong> sai da lista.
        </ConfirmDialog>
      </div>`,
  }),
}
