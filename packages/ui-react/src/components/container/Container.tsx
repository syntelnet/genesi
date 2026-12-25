import type { ElementType, HTMLAttributes } from 'react'
import { containerVariants } from '@syntelnet/recipes'
import { cn } from '../../lib/utils'

/**
 * Largura máxima e margem lateral das páginas de site (institucional, vitrine, catálogo, artigo): o conteúdo fica
 * centrado, com a mesma margem em todas as partes da página.
 *
 *   <Container>…</Container>                 até 1280 px
 *   <Container size="narrow">…</Container>   até 768 px, para texto corrido
 *
 * size: narrow (texto), default, wide (até 1536 px, para catálogos largos) ou full (só a margem lateral).
 * Telas de sistema usam a largura do layout do app: o Container é para páginas de site.
 */
export type ContainerProps = HTMLAttributes<HTMLElement> & { as?: ElementType; size?: 'narrow' | 'default' | 'wide' | 'full' }

export function Container({ as: Tag = 'div', size = 'default', className, ...rest }: ContainerProps) {
  return <Tag className={cn(containerVariants({ size }), className)} {...rest} />
}
