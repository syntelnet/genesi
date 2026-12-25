import type { ReactNode } from 'react'
import { tagVariants } from '@syntelnet/recipes'
import { cn } from '../../lib/utils'

/** Classifica: tipo de organização, categoria, papel. Para ativo/pendente/inativo, use StatusIndicator. size sm: a densidade de documento (currículo, relatório). */
export function Tag({ tone = 'neutral', size = 'md', className, children }: { tone?: 'neutral' | 'brand' | 'outline'; size?: 'md' | 'sm'; className?: string; children?: ReactNode }) {
  return <span className={cn(tagVariants({ tone, size }), className)}>{children}</span>
}
