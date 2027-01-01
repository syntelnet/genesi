// Identidade em uso: as receitas chegam por provide, que atravessa o portal; as variáveis CSS, não. Por isso o que sai para
// o fim da página vai para um elemento com os atributos do escopo. Sem escopo, valem as receitas padrão e a identidade do <html>.
import { computed, inject, onUnmounted, toValue, watch } from 'vue'
import { recipesOf } from '@genesi/recipes'

export const SCOPE = Symbol('genesi-scope')
/** A identidade de um trecho. Sem nome, ela só muda a forma: soma as receitas às de fora e fica com o nome, e as cores, de lá */
export const identityWithin = (outer, own) => (own && !own.name ? { name: outer?.name, recipes: { ...outer?.recipes, ...own.recipes } } : own ?? outer ?? {})

/** O escopo em volta ({ identity, mode, density, attributes }), ou null */
export const useScope = () => inject(SCOPE, null)

/** As receitas de uma peça: const r = useRecipes('button'); r.value.root({ size }). */
export const useRecipes = (piece) => {
  const scope = useScope()
  return computed(() => recipesOf(scope?.value.identity, piece))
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
