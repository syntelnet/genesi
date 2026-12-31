'use client'
import { useLayoutEffect, useReducer, useRef, type RefObject } from 'react'
import { flushSync } from 'react-dom'
import { leaveItem, reducedMotion } from '@syntelnet/core/motion'

type Key = string | number
type Leaving<T> = { item: T; index: number; started?: boolean }

/**
 * Movimento das linhas de uma lista (SortableList, DataTable), o que o TransitionGroup faz no Vue: o item excluído
 * fica na tela enquanto sai deslizando (leaveItem) e os que mudam de lugar deslizam até o novo. Cada linha precisa
 * de data-key e ser filha direta de container.
 *
 *   const { items: shown, hold } = useListMotion(items, (item) => item.id, { container: list })
 *
 * hold(): a próxima mudança não desliza (o item que se soltou com o mouse já está no lugar).
 * animate false: itens somem na hora (durante a busca, em que somem só por não combinar). move false: só a saída
 * anima; quem muda de lugar pula direto (DataTable).
 */
export function useListMotion<T>(items: T[], keyOf: (item: T) => Key, { container, animate = true, move = true }: { container: RefObject<HTMLElement | null>; animate?: boolean; move?: boolean }) {
  const [, rerender] = useReducer((count: number) => count + 1, 0)
  const shown = useRef<T[]>(items)
  const leaving = useRef(new Map<string, Leaving<T>>())
  const positions = useRef(new Map<string, number>())
  const still = useRef(false)

  // Quem saiu da lista continua desenhado no lugar em que estava, até terminar de sair
  const keys = new Set(items.map((item) => String(keyOf(item))))
  if (animate) {
    shown.current.forEach((item, index) => {
      const key = String(keyOf(item))
      if (!keys.has(key) && !leaving.current.has(key)) leaving.current.set(key, { item, index })
    })
  } else leaving.current.clear()
  for (const key of [...leaving.current.keys()]) if (keys.has(key)) leaving.current.delete(key)
  const list = [...items]
  ;[...leaving.current.values()].sort((a, b) => a.index - b.index).forEach(({ item, index }) => list.splice(Math.min(index, list.length), 0, item))
  shown.current = list

  useLayoutEffect(() => {
    const root = container.current
    if (!root) return
    const rows = [...root.children].filter((child): child is HTMLElement => child instanceof HTMLElement && child.dataset.key != null)
    const now = new Map(rows.map((row) => [row.dataset.key!, row.offsetTop]))
    if (move && !still.current && !reducedMotion()) {
      for (const row of rows) {
        const before = positions.current.get(row.dataset.key!)
        const distance = before == null ? 0 : before - now.get(row.dataset.key!)!
        if (distance && row.animate) row.animate([{ transform: `translateY(${distance}px)` }, { transform: 'none' }], { duration: 200, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' })
      }
    }
    still.current = false
    positions.current = now
    // Sem animação, a saída termina aqui dentro, onde o flushSync não vale: um desenho só, no fim, para todas
    let drawing = true
    let gone = false
    for (const [key, entry] of leaving.current) {
      if (entry.started) continue
      const row = rows.find((candidate) => candidate.dataset.key === key)
      if (!row) {
        leaving.current.delete(key)
        continue
      }
      entry.started = true
      // A linha sai do DOM na hora (flushSync), para leaveItem medir e subir as de baixo
      leaveItem(row, () => {
        leaving.current.delete(key)
        // Sai também do que estava desenhado: senão, o próximo desenho a trata como se acabasse de sair, para sempre
        shown.current = shown.current.filter((item) => String(keyOf(item)) !== key)
        still.current = true
        if (drawing) gone = true
        else flushSync(rerender)
      })
    }
    drawing = false
    if (gone) rerender()
  })

  return {
    items: list,
    isLeaving: (item: T) => leaving.current.has(String(keyOf(item))),
    hold: () => {
      still.current = true
    },
  }
}
