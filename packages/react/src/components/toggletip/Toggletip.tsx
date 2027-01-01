'use client'
import type { ReactNode } from 'react'
import { Info } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '../popover'
import { useMessages } from '../../lib/messages'
import type { Side } from '../../lib/positioning'

/**
 * Explicação que abre ao tocar no "i", ao lado de um rótulo ou número. Diferente da dica (Tooltip): funciona no
 * toque, pode ter link e fica aberta até fechar.
 *
 *   <Toggletip label="Como a nota é calculada">Média das avaliações dos últimos 90 dias…</Toggletip>
 *
 * label: o assunto; o botão é lido como "Mais sobre: <label>".
 */
export function Toggletip({ label, side = 'top', children }: { label: string; side?: Side; children?: ReactNode }) {
  const m = useMessages()
  return (
    <Popover side={side}>
      <PopoverTrigger
        type="button"
        aria-label={m.toggletip.label(label)}
        className="inline-flex h-6 w-6 shrink-0 items-center justify-center align-middle text-muted-foreground transition-colors duration-100 hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring data-[state=open]:text-foreground"
      >
        <Info className="h-4 w-4" aria-hidden="true" />
      </PopoverTrigger>
      <PopoverContent aria-label={label} className="w-72 max-w-[calc(100vw-2rem)] text-sm leading-5">
        <p className="mb-1 font-medium text-foreground">{label}</p>
        <div className="text-muted-foreground [&_a]:text-link [&_a]:underline-offset-4 hover:[&_a]:underline">{children}</div>
      </PopoverContent>
    </Popover>
  )
}
