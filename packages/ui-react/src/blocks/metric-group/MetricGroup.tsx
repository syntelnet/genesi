import type { ReactNode } from 'react'
import { metricGroupVariants } from '@syntelnet/recipes'
import { cn } from '../../lib/utils'

/** Faixa de números lado a lado, separados por linha fina. columns: quantos por linha no computador (no celular, dois; com 1, um). */
export function MetricGroup({ columns = 4, label = '', className, children }: { columns?: 1 | 2 | 3 | 4 | 5; label?: string; className?: string; children?: ReactNode }) {
  return <section aria-label={label || undefined} className={cn(metricGroupVariants({ columns }), className)}>{children}</section>
}
