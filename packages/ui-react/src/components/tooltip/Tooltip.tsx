'use client'
import type { ReactNode } from 'react'
import { Tooltip as Ark } from '@ark-ui/react/tooltip'
import { ScopeArrival, ScopedPortal } from '../../experimental/identity'
import { cn } from '../../lib/utils'
import { positioning, slideIn, type PositionProps } from '../../lib/positioning'

/**
 * O nome de um botão só com ícone, ao passar o mouse ou focar com o teclado. Não leva link nem nada para clicar:
 * para isso, Toggletip.
 *
 *   <Tooltip>
 *     <TooltipTrigger asChild><Button iconOnly aria-label="Editar"><Pencil /></Button></TooltipTrigger>
 *     <TooltipContent>Editar</TooltipContent>
 *   </Tooltip>
 *
 * delay: espera, em milissegundos, antes de abrir. side e align dizem onde abre (o padrão: em cima, no centro).
 */
export function Tooltip({ open, defaultOpen, onOpenChange, delay = 400, disabled, side = 'top', align, sideOffset, alignOffset, children }: PositionProps & {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  delay?: number
  disabled?: boolean
  children?: ReactNode
}) {
  return (
    <Ark.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(details) => onOpenChange?.(details.open)}
      openDelay={delay}
      closeDelay={0}
      disabled={disabled}
      lazyMount
      unmountOnExit
      positioning={positioning({ side, align, sideOffset, alignOffset })}
    >
      {children}
    </Ark.Root>
  )
}

export const TooltipTrigger = Ark.Trigger

export function TooltipContent({ className, children, ...rest }: Ark.ContentProps) {
  return (
    <ScopedPortal>
      <Ark.Positioner>
        <ScopeArrival />
        <Ark.Content
          className={cn(
            'z-[200] overflow-hidden bg-foreground px-3 py-2 text-sm text-background animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
            slideIn,
            className,
          )}
          {...rest}
        >
          {children}
        </Ark.Content>
      </Ark.Positioner>
    </ScopedPortal>
  )
}
