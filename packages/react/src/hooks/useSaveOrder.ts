'use client'
import { useRef, useState } from 'react'

/**
 * Salva a ordem de uma lista (SortableList onValueChange) um pedido por vez, sempre com a ordem mais recente.
 * Com as setas, cada toque muda a ordem; dois pedidos ao mesmo tempo podiam chegar fora de ordem e deixar a
 * antiga no site.
 *
 *   const { state, save } = useSaveOrder((list) => fetch(url, { method: 'POST', body: ... }), { onError })
 *   <SortableList value={items} onValueChange={(list) => { setItems(list); save(list) }} />
 *
 * send(list) devolve uma promessa; se ela falhar, o que estava na fila é descartado e onError é chamado.
 * state: '' (nada a mostrar), 'saving' ou 'saved'.
 */
export function useSaveOrder<T>(send: (list: T) => Promise<unknown>, { onError }: { onError?: () => void } = {}) {
  const [state, setState] = useState<'' | 'saving' | 'saved'>('')
  const queue = useRef<{ pending: T | null; running: boolean }>({ pending: null, running: false })
  const latest = useRef({ send, onError })
  latest.current = { send, onError }

  const run = async () => {
    const q = queue.current
    q.running = true
    while (q.pending !== null) {
      const list = q.pending
      q.pending = null
      try {
        await latest.current.send(list)
      } catch {
        q.pending = null
        q.running = false
        setState('')
        latest.current.onError?.()
        return
      }
    }
    q.running = false
    setState('saved')
  }

  const save = (list: T) => {
    queue.current.pending = list
    setState('saving')
    if (!queue.current.running) run()
  }
  return { state, save }
}
