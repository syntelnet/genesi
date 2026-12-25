'use client'
import { useEffect, useState, type RefObject } from 'react'

/**
 * A seção que está sendo lida: o índice de um artigo ("Neste artigo") e a barra de âncoras de uma página longa
 * marcam o link dela com aria-current.
 *
 *   const active = useActiveSection(headings.map((h) => h.id), { offset: 96 })
 *   <a href={`#${h.id}`} aria-current={active === h.id ? 'location' : undefined}>…</a>
 *
 * offset: distância do topo, em pixels, em que a seção passa a valer (a altura do cabeçalho fixo e da barra).
 * root: elemento que rola, quando não é a janela. Vale a última seção cujo início já passou da linha do offset; no
 * fim da página, a última da lista, mesmo curta. Antes da primeira, nenhuma (null).
 */
export function useActiveSection(ids: string[], { offset = 0, root }: { offset?: number; root?: RefObject<HTMLElement | null> } = {}) {
  const [active, setActive] = useState<string | null>(null)
  const key = ids.join('\n')

  useEffect(() => {
    const list = key ? key.split('\n') : []
    const box = root?.current ?? null
    let frame = 0
    const measure = () => {
      frame = 0
      const top = box ? box.getBoundingClientRect().top : 0
      const line = top + offset + 1
      let current: string | null = null
      for (const id of list) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) current = id
      }
      // No fim da rolagem, a última seção vale mesmo que não chegue ao alto
      const scroller = box ?? document.scrollingElement ?? document.documentElement
      const height = box ? box.clientHeight : window.innerHeight
      const scrolled = box ? box.scrollTop : window.scrollY
      if (list.length && scrolled > 0 && scrolled + height >= scroller.scrollHeight - 2) current = list.at(-1) ?? null
      setActive(current)
    }
    // Uma medida por quadro, por mais eventos de rolagem que cheguem
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    const target: HTMLElement | Window = box ?? window
    target.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    measure()
    return () => {
      cancelAnimationFrame(frame)
      target.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [key, offset, root])

  return active
}
