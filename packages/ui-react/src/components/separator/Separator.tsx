import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

/** Linha fina entre dois grupos. decorative (o padrão): só visual, some do leitor de tela */
export function Separator({ orientation = 'horizontal', decorative = true, className, ...rest }: HTMLAttributes<HTMLDivElement> & { orientation?: 'horizontal' | 'vertical'; decorative?: boolean }) {
  return (
    <div
      role={decorative ? 'none' : 'separator'}
      aria-orientation={decorative || orientation === 'horizontal' ? undefined : orientation}
      data-orientation={orientation}
      className={cn('shrink-0 bg-border', orientation === 'horizontal' ? 'h-px w-full' : 'w-px h-full', className)}
      {...rest}
    />
  )
}
