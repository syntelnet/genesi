// Identidade em uso: as receitas chegam por provide, que atravessa o portal; as variáveis CSS, não. Por isso o que sai para
// o fim da página repete os atributos do escopo. Sem escopo, tudo é como sempre foi.
import { computed, defineComponent, h, inject } from 'vue'
import { recipesOf } from '@syntelnet/recipes/experimental'

export const SCOPE = Symbol('genesi-scope')

/** O escopo em volta ({ identity, mode, density, attributes }), ou null */
export const useScope = () => inject(SCOPE, null)

/** As receitas de uma peça: const r = useRecipes('button'); r.value.root({ size }). published: a forma de fora do escopo, se for só daqui */
export const useRecipes = (piece, published) => {
  const scope = useScope()
  return computed(() => recipesOf(scope?.value.identity, piece, published))
}

/** Dentro de um portal: devolve ao conteúdo os atributos do escopo, sem criar caixa. Sem escopo, não põe nada na página */
export const ScopeBoundary = defineComponent({
  name: 'ScopeBoundary',
  setup(_, { slots }) {
    const scope = useScope()
    return () => (scope ? h('div', { ...scope.value.attributes, style: { display: 'contents' } }, slots.default()) : slots.default())
  },
})
