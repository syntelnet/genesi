// Nomes antigos de propriedade, ainda aceitos. Avisam uma vez no console, só no desenvolvimento, e dizem o nome novo.
// O aviso não promete quando saem: a versão de saída só é anunciada com um substituto publicado e a volta ensaiada.
import { computed } from 'vue'

const warned = new Set()
const dev = import.meta.env ? import.meta.env.DEV !== false : true

export function warnOnce(key, text) {
  if (!dev || warned.has(key)) return
  warned.add(key)
  console.warn(`[Genesi] ${text}`)
}
export const warnDeprecated = (component, old, replacement) =>
  warnOnce(`${component}.${old}`, `${component}: "${old}" foi descontinuado. Use "${replacement}". O nome antigo vale até a versão que o CHANGELOG anunciar.`)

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
