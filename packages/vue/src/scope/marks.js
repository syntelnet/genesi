// Estados à vista por atributo, com os nomes do Ark UI: a mesma receita serve ao Vue e ao React. O reka-ui já põe data-state
// e data-disabled; faltam o erro e o foco pelo teclado. Usado pelos controles de escolha
import { computed, ref } from 'vue'

export const isInvalid = (attrs) => ['true', true, ''].includes(attrs['aria-invalid'])

/** v-bind="marks" em quem mostra o estado, v-on="focusEvents" em quem recebe o foco. invalid: função que diz se há erro */
export function useMarks(invalid) {
  const focused = ref(false)
  return {
    marks: computed(() => ({ 'data-invalid': invalid() ? '' : undefined, 'data-focus-visible': focused.value ? '' : undefined })),
    focusEvents: { focus: ({ target }) => (focused.value = target.matches(':focus-visible')), blur: () => (focused.value = false) },
  }
}
