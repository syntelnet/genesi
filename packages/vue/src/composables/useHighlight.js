import { ref } from 'vue'

/**
 * Destaque da linha que acabou de ser salva (SortableList `highlight`): acende em verde e se apaga sozinho.
 * Salvar a mesma linha de novo acende outra vez.
 *
 *   const { highlighted, highlight } = useHighlight()
 *   form.put(url, { onSuccess: () => highlight(item.id) })
 */
export function useHighlight(duration = 1600) {
  const highlighted = ref(null)
  let timer

  const highlight = async (key) => {
    clearTimeout(timer)
    highlighted.value = null
    // Espera o navegador desenhar a linha sem o destaque, senão a animação não recomeça
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    highlighted.value = key
    timer = setTimeout(() => (highlighted.value = null), duration)
  }

  return { highlighted, highlight }
}
