'use client'
import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Destaque da linha que acabou de ser salva (SortableList `highlight`): acende em verde e se apaga sozinho.
 * Salvar a mesma linha de novo acende outra vez.
 *
 *   const { highlighted, highlight } = useHighlight()
 *   form.put(url, { onSuccess: () => highlight(item.id) })
 */
export function useHighlight<T = string | number>(duration = 1600) {
  const [highlighted, setHighlighted] = useState<T | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const highlight = useCallback(
    async (key: T) => {
      clearTimeout(timer.current)
      setHighlighted(null)
      // Espera o navegador desenhar a linha sem o destaque, senão a animação não recomeça
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      setHighlighted(key)
      timer.current = setTimeout(() => setHighlighted(null), duration)
    },
    [duration],
  )
  return { highlighted, highlight }
}
