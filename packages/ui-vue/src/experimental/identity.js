// Identidade em uso: as receitas chegam por provide, que atravessa o portal; as variáveis CSS, não. Por isso o que sai para
// o fim da página vai para um elemento com os atributos do escopo. Sem escopo, tudo é como sempre foi.
import { computed, inject, onUnmounted, toValue, watch } from 'vue'
import { recipesOf } from '@syntelnet/recipes/experimental'

export const SCOPE = Symbol('genesi-scope')

/** O escopo em volta ({ identity, mode, density, attributes }), ou null */
export const useScope = () => inject(SCOPE, null)

/** As receitas de uma peça: const r = useRecipes('button'); r.value.root({ size }). published: a forma de fora do escopo, se for só daqui */
export const useRecipes = (piece, published) => {
  const scope = useScope()
  return computed(() => recipesOf(scope?.value.identity, piece, published))
}

/**
 * A classe que só vale no escuro. Dentro de um escopo, o modo é o dele, e o dark: do Tailwind, que lê a página, erraria nos dois sentidos.
 *   const check = useDarkClass('dark:text-link', 'text-link')
 */
export const useDarkClass = (page, scoped) => {
  const scope = useScope()
  return computed(() => (!scope ? page : scope.value.mode === 'dark' ? scoped : ''))
}

/**
 * Aonde vai o portal de uma camada: <SelectPortal :to="host">. Dentro de um escopo, um elemento com os atributos dele, sem criar caixa;
 * fora, undefined, e o portal é o de sempre. Ele entra na página quando a camada abre e sai quando ela esvazia: parado ali, uma janela
 * aberta antes o esconderia do leitor de tela, com a lista que abre dentro dela.
 */
export const useScopeHost = (open) => {
  const scope = useScope()
  if (!scope || typeof document === 'undefined') return undefined
  const host = document.createElement('div')
  host.style.display = 'contents'
  watch(scope, ({ attributes }) => Object.entries(attributes).forEach(([name, value]) => (value == null ? host.removeAttribute(name) : host.setAttribute(name, value))), { immediate: true, flush: 'sync' })
  // A lista fechada do reka-ui deixa uma caixa vazia no portal: não conta
  const filled = () => [...host.children].some((child) => child.childElementCount || child.textContent)
  const settle = () => {
    if (toValue(open) || filled()) host.isConnected || document.body.append(host)
    else host.remove()
  }
  // sync: o foco e a posição da camada contam com ela já na página. Ao fechar, a animação de saída termina antes
  watch(() => toValue(open), settle, { immediate: true, flush: 'sync' })
  const observer = new MutationObserver(settle)
  observer.observe(host, { childList: true })
  onUnmounted(() => { observer.disconnect(); host.remove() })
  return host
}
