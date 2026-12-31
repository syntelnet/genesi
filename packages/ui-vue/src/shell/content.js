import { Comment, Fragment, Text } from 'vue'

/** Pedido da casca publicada: guardar o lugar do logotipo e do rodapé mesmo vazios. A casca neutra não guarda */
export const KEEP_SPACE = Symbol('genesi-keep-space')

const visible = (node) => {
  if (Array.isArray(node)) return node.some(visible)
  if (node == null || typeof node === 'boolean') return false
  if (typeof node !== 'object') return String(node).trim() !== ''
  if (node.type === Comment) return false
  return node.type === Text || node.type === Fragment ? visible(node.children) : true
}
/** Se o slot tem o que mostrar: um v-if falso, um texto vazio ou um slot repassado sem conteúdo não contam */
export const filled = (slot, props) => !!slot && visible(slot(props))
