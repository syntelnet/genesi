// Nomes antigos de propriedade, aceitos por uma versão depois da troca. Avisam uma vez no console, só no
// desenvolvimento, e dizem o nome novo. A regra: avisar numa versão e remover na seguinte.
import { computed } from 'vue'

const warned = new Set()
const dev = import.meta.env ? import.meta.env.DEV !== false : true

export function warnDeprecated(component, old, replacement) {
  const key = `${component}.${old}`
  if (!dev || warned.has(key)) return
  warned.add(key)
  console.warn(`[Genesi] ${component}: "${old}" foi descontinuado e sai na próxima versão. Use "${replacement}".`)
}

/**
 * Valor de uma propriedade que trocou de nome: o antigo, se ainda vier (com aviso), ou o novo.
 * O antigo precisa de default: undefined, para se saber se veio.
 *   const loading = renamed(props, 'processing', 'loading', 'ConfirmDialog')
 *   const level = renamed(props, 'heading', 'headingLevel', 'ContentSection', (tag) => Number(tag.slice(1)))
 */
export function renamed(props, old, current, component, convert = (value) => value) {
  return computed(() => {
    if (props[old] === undefined) return props[current]
    warnDeprecated(component, old, current)
    return convert(props[old])
  })
}
