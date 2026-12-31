import { Children, Fragment, createContext, isValidElement, type ReactNode } from 'react'

/** Pedido da casca publicada: guardar o lugar do logotipo e do rodapé mesmo vazios. A casca neutra não guarda */
export const KeepSpace = createContext(false)

/** Se há o que mostrar: null, false, texto vazio e lista ou fragmento sem conteúdo não contam. Um componente conta sempre */
export const filled = (node: ReactNode): boolean => Children.toArray(node).some((child) => {
  if (typeof child === 'string') return child.trim() !== ''
  return isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment ? filled(child.props.children) : true
})
