'use client'
import { useMemo, type HTMLAttributes, type ReactNode } from 'react'
import { Select as Ark, createListCollection } from '@ark-ui/react/select'
import { Check, ChevronDown } from 'lucide-react'
import { fieldVariants } from '@syntelnet/recipes'
import { ScopeArrival, ScopedPortal } from '../../experimental/identity'
import { cn } from '../../lib/utils'
import { findElements, textOf } from '../../lib/children'
import { positioning, slideIn } from '../../lib/positioning'

export type SelectItemProps = { value: string; disabled?: boolean; className?: string; children?: ReactNode }

type Option = { value: string; label: string; disabled?: boolean }

/**
 * Para escolher uma entre poucas opções conhecidas (de 6 a umas 15): estado, situação, ordem. O field do FormField
 * vai no SelectTrigger.
 *
 *   <Select value={state} onValueChange={setState}>
 *     <SelectTrigger aria-label="Estado"><SelectValue placeholder="Escolha o estado" /></SelectTrigger>
 *     <SelectContent>
 *       <SelectItem value="SP">São Paulo</SelectItem>
 *       <SelectItem value="SC">Santa Catarina</SelectItem>
 *     </SelectContent>
 *   </Select>
 *
 * As opções são lidas dos SelectItem escritos dentro do Select; para opções montadas por outro componente, passe
 * items: [{ value, label, disabled }].
 */
export function Select({ value, defaultValue, onValueChange, open, onOpenChange, disabled, name, items, sideOffset = 4, collisionPadding = 8, children }: {
  value?: string | null
  defaultValue?: string
  onValueChange?: (value: string) => void
  open?: boolean
  onOpenChange?: (open: boolean) => void
  disabled?: boolean
  /** Nome do campo no formulário: o Select envia o valor como um select comum */
  name?: string
  items?: Option[]
  /** Distância entre o campo e a lista */
  sideOffset?: number
  /** Folga mínima entre a lista e a borda da tela */
  collisionPadding?: number
  children?: ReactNode
}) {
  const options = useMemo<Option[]>(
    () => items ?? findElements<SelectItemProps>(children, SelectItem).map(({ props }) => ({ value: props.value, label: textOf(props.children), disabled: props.disabled })),
    [items, children],
  )
  const collection = useMemo(() => createListCollection({ items: options, isItemDisabled: (item) => !!item.disabled }), [options])
  // O id do FormField fica no SelectTrigger, e é por ele que a lista acha onde abrir
  const triggerId = findElements<{ id?: string }>(children, SelectTrigger)[0]?.props.id
  return (
    <Ark.Root
      ids={triggerId ? { trigger: triggerId } : undefined}
      collection={collection}
      // Texto vazio e null valem como nenhuma escolha, para o exemplo (placeholder) aparecer
      value={value === undefined ? undefined : value ? [value] : []}
      defaultValue={defaultValue ? [defaultValue] : undefined}
      onValueChange={(details) => onValueChange?.(details.value[0] ?? '')}
      open={open}
      onOpenChange={(details) => onOpenChange?.(details.open)}
      disabled={disabled}
      name={name}
      lazyMount
      unmountOnExit
      positioning={positioning({ side: 'bottom', align: 'start', sideOffset }, { sameWidth: true, overflowPadding: collisionPadding })}
    >
      {children}
      <Ark.HiddenSelect />
    </Ark.Root>
  )
}

export function SelectTrigger({ size = 'md', className, children, ...rest }: Ark.TriggerProps & { size?: 'md' | 'lg' }) {
  return (
    <Ark.Trigger
        className={cn(fieldVariants({ size }), 'flex items-center justify-between data-[placeholder-shown]:text-placeholder [&>span]:truncate text-start', className)}
        {...rest}
      >
        {children}
        <Ark.Indicator asChild>
          <ChevronDown className="ml-2 h-4 w-4 shrink-0" />
        </Ark.Indicator>
    </Ark.Trigger>
  )
}

export const SelectValue = ({ placeholder }: { placeholder?: string }) => <Ark.ValueText placeholder={placeholder} />

export function SelectContent({ className, children, ...rest }: Ark.ContentProps) {
  return (
    <ScopedPortal>
      <Ark.Positioner>
        <ScopeArrival />
        <Ark.Content
          className={cn(
            'relative z-[200] max-h-96 min-w-32 rounded-surface overflow-y-auto bg-popover py-1 text-popover-foreground shadow-md outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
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

export function SelectItem({ value, disabled, className, children }: SelectItemProps) {
  return (
    <Ark.Item
      item={{ value, label: textOf(children), disabled }}
      className={cn(
        'relative flex w-full cursor-pointer select-none items-center py-2.5 pl-3 pr-8 text-sm outline-none data-[highlighted]:bg-layer-hover data-[state=checked]:font-medium data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        className,
      )}
    >
      <span className="absolute right-3 flex h-3.5 w-3.5 items-center justify-center">
        <Ark.ItemIndicator><Check className="h-4 w-4" /></Ark.ItemIndicator>
      </span>
      <Ark.ItemText>{children}</Ark.ItemText>
    </Ark.Item>
  )
}

export function SelectGroup({ className, ...rest }: Ark.ItemGroupProps) {
  return <Ark.ItemGroup className={cn('p-1 w-full', className)} {...rest} />
}

export function SelectLabel({ className, ...rest }: Ark.ItemGroupLabelProps) {
  return <Ark.ItemGroupLabel className={cn('py-1.5 px-3 text-sm font-semibold', className)} {...rest} />
}

export const SelectSeparator = ({ className, ...rest }: HTMLAttributes<HTMLDivElement>) => <div role="separator" className={cn('my-1 h-px bg-border', className)} {...rest} />
