import { onMounted, ref, toValue, watch } from 'vue'
import { defaultWindow, useEventListener } from '@vueuse/core'

/**
 * A seção que está sendo lida: o índice de um artigo ("Neste artigo") e a barra de âncoras de uma página longa
 * marcam o link dela com aria-current.
 *
 *   const active = useActiveSection(() => headings.map((h) => h.id), { offset: 96 })
 *   <a :href="`#${h.id}`" :aria-current="active === h.id ? 'location' : undefined">…</a>
 *
 * ids: lista (ou ref, ou função) dos ids das seções, na ordem da página.
 * offset: distância do topo, em pixels, em que a seção passa a valer (a altura do cabeçalho fixo e da barra).
 * root: elemento que rola, quando não é a janela (uma caixa com rolagem própria).
 * Vale a última seção cujo início já passou da linha do offset; no fim da página, a última da lista, mesmo
 * curta. Antes da primeira, nenhuma (null).
 */
export function useActiveSection(ids, { offset = 0, root = null } = {}) {
  const active = ref(null)
  let frame = 0

  function measure() {
    frame = 0
    const list = toValue(ids) ?? []
    const box = toValue(root)
    const top = box ? box.getBoundingClientRect().top : 0
    const line = top + toValue(offset) + 1
    let current = null
    for (const id of list) {
      const el = document.getElementById(id)
      if (el && el.getBoundingClientRect().top <= line) current = id
    }
    // No fim da rolagem, a última seção vale mesmo que não chegue ao alto
    const scroller = box ?? document.scrollingElement ?? document.documentElement
    const height = box ? box.clientHeight : window.innerHeight
    const scrolled = box ? box.scrollTop : window.scrollY
    if (list.length && scrolled > 0 && scrolled + height >= scroller.scrollHeight - 2) current = list.at(-1)
    active.value = current
  }
  // Uma medida por quadro, por mais eventos de rolagem que cheguem
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(measure)
  }

  useEventListener(() => toValue(root) ?? defaultWindow, 'scroll', schedule, { passive: true })
  useEventListener(defaultWindow, 'resize', schedule, { passive: true })
  watch(() => toValue(ids), schedule, { deep: true })
  onMounted(measure)

  return active
}
