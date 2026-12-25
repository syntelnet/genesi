'use client'
import type { CSSProperties, ReactNode } from 'react'
import { Accordion as Ark } from '@ark-ui/react/accordion'
import { ChevronDown } from 'lucide-react'
import { cn } from '../../lib/utils'

/**
 * Perguntas e seções que abrem uma de cada vez (ou várias, com multiple). value é a lista das abertas.
 *   <Accordion collapsible defaultValue={['quem']}>
 *     <AccordionItem value="quem"><AccordionTrigger>Quem pode criar uma conta?</AccordionTrigger><AccordionContent>…</AccordionContent></AccordionItem>
 *   </Accordion>
 */
export function Accordion({ onValueChange, ...rest }: Omit<Ark.RootProps, 'onValueChange'> & { onValueChange?: (value: string[]) => void }) {
  return <Ark.Root {...rest} onValueChange={(details) => onValueChange?.(details.value)} />
}

export function AccordionItem({ className, ...rest }: Ark.ItemProps) {
  return <Ark.Item className={cn('border-t border-border last:border-b', className)} {...rest} />
}

export function AccordionTrigger({ className, icon, children, ...rest }: Ark.ItemTriggerProps & { icon?: ReactNode }) {
  return (
    <h3 className="flex">
      <Ark.ItemTrigger
        className={cn(
          'flex min-h-12 flex-1 items-center justify-between gap-4 px-4 py-3 text-left font-sans text-sm text-foreground transition-colors duration-100 hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 [&[data-state=open]>svg]:rotate-180',
          className,
        )}
        {...rest}
      >
        {children}
        {icon ?? <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-200" aria-hidden="true" />}
      </Ark.ItemTrigger>
    </h3>
  )
}

// A animação de abrir usa a altura medida pelo Ark (--height)
const height = { '--reka-accordion-content-height': 'var(--height)' } as CSSProperties

export function AccordionContent({ className, children, ...rest }: Ark.ItemContentProps) {
  return (
    <Ark.ItemContent style={height} className="overflow-hidden text-sm transition-all data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down" {...rest}>
      <div className={cn('px-4 pb-4 pt-1 text-foreground', className)}>{children}</div>
    </Ark.ItemContent>
  )
}
