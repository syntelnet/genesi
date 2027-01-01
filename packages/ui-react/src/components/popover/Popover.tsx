'use client'
import type { ReactNode } from 'react'
import { Popover as Ark } from '@ark-ui/react/popover'
import { ScopeArrival, ScopedPortal } from '../../experimental/identity'
import { cn } from '../../lib/utils'
import { positioning, slideIn, type PositionProps } from '../../lib/positioning'

/**
 * Base do que abre preso a um botão: calendário, lista com busca, explicação com "i". Use as peças prontas
 * (DatePicker, Combobox, Toggletip) antes de montar um novo.
 *
 *   <Popover align="start">
 *     <PopoverTrigger asChild><Button variant="outline">Abrir</Button></PopoverTrigger>
 *     <PopoverContent aria-label="Exemplo">Conteúdo preso ao botão. Esc fecha.</PopoverContent>
 *   </Popover>
 *
 * side e align dizem onde abre (o padrão: embaixo, no centro). Botão com id próprio: diga em ids ({ trigger: id } ou
 * { anchor: id }), senão o Popover não o encontra e abre fora da tela.
 */
export function Popover({ open, defaultOpen, onOpenChange, modal, side, align, sideOffset, alignOffset, children, ...rest }: PositionProps &
  Pick<Ark.RootProps, 'ids' | 'initialFocusEl' | 'finalFocusEl' | 'onInteractOutside' | 'autoFocus' | 'closeOnInteractOutside' | 'closeOnEscape'> & {
    open?: boolean
    defaultOpen?: boolean
    onOpenChange?: (open: boolean) => void
    modal?: boolean
    children?: ReactNode
  }) {
  return (
    <Ark.Root
      {...rest}
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(details) => onOpenChange?.(details.open)}
      modal={modal}
      lazyMount
      unmountOnExit
      positioning={positioning({ side, align, sideOffset, alignOffset })}
    >
      {children}
    </Ark.Root>
  )
}

export const PopoverTrigger = Ark.Trigger
export const PopoverAnchor = Ark.Anchor
export const PopoverClose = Ark.CloseTrigger

export function PopoverContent({ className, children, ...rest }: Ark.ContentProps) {
  return (
    <ScopedPortal>
      <Ark.Positioner>
        <ScopeArrival />
        <Ark.Content
          className={cn(
            'z-[200] w-72 rounded-surface border bg-popover p-4 text-popover-foreground shadow-md outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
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
