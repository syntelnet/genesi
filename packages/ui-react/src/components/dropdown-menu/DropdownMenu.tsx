'use client'
import { useId, type HTMLAttributes, type ReactNode } from 'react'
import { Menu as Ark } from '@ark-ui/react/menu'
import { Check, ChevronRight, Circle } from 'lucide-react'
import { ScopeArrival, ScopedPortal } from '../../experimental/identity'
import { cn } from '../../lib/utils'
import { positioning, slideIn, type PositionProps } from '../../lib/positioning'

/**
 * Menu de ações preso a um botão (⋯, a conta, o idioma). side e align dizem onde abre (o padrão: embaixo, no
 * centro do botão).
 *
 *   <DropdownMenu align="end">
 *     <DropdownMenuTrigger asChild><Button iconOnly aria-label="Mais ações"><EllipsisVertical /></Button></DropdownMenuTrigger>
 *     <DropdownMenuContent>
 *       <DropdownMenuItem onSelect={edit}><Pencil /> Editar</DropdownMenuItem>
 *     </DropdownMenuContent>
 *   </DropdownMenu>
 */
export function DropdownMenu({ open, defaultOpen, onOpenChange, side, align, sideOffset, alignOffset, children }: PositionProps & {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  children?: ReactNode
}) {
  return (
    <Ark.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(details) => onOpenChange?.(details.open)}
      lazyMount
      unmountOnExit
      positioning={positioning({ side, align, sideOffset, alignOffset })}
    >
      {children}
    </Ark.Root>
  )
}

export function DropdownMenuTrigger({ className, ...rest }: Ark.TriggerProps) {
  return <Ark.Trigger className={cn('outline-none', className)} {...rest} />
}

const content =
  'z-[200] min-w-32 overflow-hidden bg-popover text-popover-foreground outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95'

export function DropdownMenuContent({ className, ...rest }: Ark.ContentProps) {
  return (
    <ScopedPortal>
      <Ark.Positioner>
        <ScopeArrival />
        <Ark.Content className={cn(content, 'py-1 shadow-md', slideIn, className)} {...rest} />
      </Ark.Positioner>
    </ScopedPortal>
  )
}

const item =
  'relative flex cursor-pointer select-none items-center text-sm outline-none transition-colors duration-100 data-[highlighted]:bg-layer-hover data-[disabled]:pointer-events-none data-[disabled]:opacity-50'

/** Uma ação do menu. onSelect: o que acontece ao escolher. value: o nome dela, quando o menu avisa a escolha */
export function DropdownMenuItem({ value, inset = false, className, ...rest }: Omit<Ark.ItemProps, 'value'> & { value?: string; inset?: boolean }) {
  const id = useId()
  return <Ark.Item value={value ?? id} className={cn(item, 'gap-3 px-4 py-2.5 [&>svg]:size-4 [&>svg]:shrink-0', inset && 'pl-8', className)} {...rest} />
}

export function DropdownMenuCheckboxItem({ value, className, children, ...rest }: Omit<Ark.CheckboxItemProps, 'value'> & { value?: string }) {
  const id = useId()
  return (
    <Ark.CheckboxItem value={value ?? id} className={cn(item, 'py-2.5 pl-10 pr-4', className)} {...rest}>
      <span className="absolute left-4 flex h-4 w-4 items-center justify-center" aria-hidden="true">
        <Ark.ItemIndicator><Check className="w-4 h-4" /></Ark.ItemIndicator>
      </span>
      {children}
    </Ark.CheckboxItem>
  )
}

/** Opções em que só uma vale (o idioma, a ordem): value e onValueChange no grupo */
export function DropdownMenuRadioGroup({ onValueChange, ...rest }: Omit<Ark.RadioItemGroupProps, 'onValueChange'> & { onValueChange?: (value: string) => void }) {
  return <Ark.RadioItemGroup onValueChange={(details) => onValueChange?.(details.value)} {...rest} />
}

export function DropdownMenuRadioItem({ className, children, ...rest }: Ark.RadioItemProps) {
  return (
    <Ark.RadioItem className={cn(item, 'py-2.5 pl-10 pr-4', className)} {...rest}>
      <span className="absolute left-4 flex h-4 w-4 items-center justify-center" aria-hidden="true">
        <Ark.ItemIndicator><Circle className="h-2 w-2 fill-current" /></Ark.ItemIndicator>
      </span>
      {children}
    </Ark.RadioItem>
  )
}

export function DropdownMenuGroup({ id, ...rest }: Omit<Ark.ItemGroupProps, 'id'> & { id?: string }) {
  const own = useId()
  return <Ark.ItemGroup id={id ?? own} {...rest} />
}

export function DropdownMenuLabel({ inset = false, className, ...rest }: HTMLAttributes<HTMLDivElement> & { inset?: boolean }) {
  return <div className={cn('px-4 py-2.5 text-sm font-semibold', inset && 'pl-8', className)} {...rest} />
}

export function DropdownMenuSeparator({ className, ...rest }: Ark.SeparatorProps) {
  return <Ark.Separator className={cn('my-1 h-px border-0 bg-border', className)} {...rest} />
}

export function DropdownMenuShortcut({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn('ml-auto text-xs tracking-widest opacity-60', className)} {...rest} />
}

/** Submenu: o gatilho fica no menu de cima e o conteúdo abre ao lado */
export function DropdownMenuSub({ children }: { children?: ReactNode }) {
  return (
    <Ark.Root lazyMount unmountOnExit positioning={positioning({ side: 'right', align: 'start' })}>
      {children}
    </Ark.Root>
  )
}

export function DropdownMenuSubTrigger({ className, children, ...rest }: Ark.TriggerItemProps) {
  return (
    <Ark.TriggerItem className={cn('flex cursor-default select-none items-center px-2 py-1.5 text-sm outline-none data-[highlighted]:bg-accent data-[state=open]:bg-accent', className)} {...rest}>
      {children}
      <ChevronRight className="ml-auto h-4 w-4" />
    </Ark.TriggerItem>
  )
}

export function DropdownMenuSubContent({ className, ...rest }: Ark.ContentProps) {
  return (
    <ScopedPortal>
      <Ark.Positioner>
        <ScopeArrival />
        <Ark.Content className={cn(content, 'border p-1 shadow-lg', slideIn, className)} {...rest} />
      </Ark.Positioner>
    </ScopedPortal>
  )
}
