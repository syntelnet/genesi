import { Children, isValidElement, type ReactElement, type ReactNode } from 'react'

/** O texto de um conteúdo do React, sem as marcas: o nome de uma opção para a busca e para o campo fechado */
export function textOf(node: ReactNode): string {
  if (node == null || typeof node === 'boolean') return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join('')
  if (isValidElement<{ children?: ReactNode }>(node)) return textOf(node.props.children)
  return ''
}

/** Os elementos de um tipo em qualquer nível da árvore (as opções de um Select escritas dentro dele) */
export function findElements<P>(node: ReactNode, type: unknown): ReactElement<P>[] {
  const found: ReactElement<P>[] = []
  Children.forEach(node, (child) => {
    if (!isValidElement<{ children?: ReactNode }>(child)) return
    if (child.type === type) found.push(child as ReactElement<P>)
    else found.push(...findElements<P>(child.props.children, type))
  })
  return found
}
