import { ref } from 'vue'

/**
 * Salva a ordem de uma lista (SortableList `change`) um pedido por vez, sempre com a ordem mais recente.
 * Com as setas, cada toque muda a ordem; dois pedidos ao mesmo tempo podiam chegar fora de ordem e
 * deixar a antiga no site.
 *
 *   const { state, save } = useSaveOrder((list) => axios.post(url, { items: ... }), { onError })
 *   <SortableList @change="save" />  <InlineLoading v-if="state" :status="state === 'saving' ? 'active' : 'finished'" … />
 *
 * send(list) devolve uma promessa; se ela falhar, o que estava na fila é descartado e onError é chamado.
 * state: '' (nada a mostrar), 'saving' ou 'saved'.
 * @param {(list: any[]) => Promise<unknown>} send
 * @param {{ onError?: () => void }} [options]
 */
export function useSaveOrder(send, { onError } = {}) {
  const state = ref('')
  let pending = null
  let running = false

  const run = async () => {
    running = true
    while (pending) {
      const list = pending
      pending = null
      try {
        await send(list)
      } catch {
        pending = null
        running = false
        state.value = ''
        onError?.()
        return
      }
    }
    running = false
    state.value = 'saved'
  }

  const save = (list) => {
    pending = list
    state.value = 'saving'
    if (!running) run()
  }

  return { state, save }
}
