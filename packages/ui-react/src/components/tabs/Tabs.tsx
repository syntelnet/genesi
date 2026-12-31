'use client'
import { Tabs as Ark } from '@ark-ui/react/tabs'
import { cn } from '../../lib/utils'

/**
 * Abas: assuntos diferentes na mesma tela. Para visões do mesmo conteúdo (Dia | Semana), ContentSwitcher.
 *   <Tabs defaultValue="dados">
 *     <TabsList aria-label="Dados do perfil"><TabsTrigger value="dados">Dados básicos</TabsTrigger>…</TabsList>
 *     <TabsContent value="dados">…</TabsContent>
 *   </Tabs>
 */
export function Tabs({ onValueChange, ...rest }: Omit<Ark.RootProps, 'onValueChange'> & { onValueChange?: (value: string) => void }) {
  return <Ark.Root {...rest} onValueChange={(details) => onValueChange?.(details.value)} />
}

export function TabsList({ className, ...rest }: Ark.ListProps) {
  return <Ark.List className={cn('relative flex items-stretch overflow-x-auto border-b border-border text-muted-foreground', className)} {...rest} />
}

export function TabsTrigger({ className, children, ...rest }: Ark.TriggerProps) {
  return (
    <Ark.Trigger
      className={cn(
        '-mb-px inline-flex h-12 shrink-0 items-center whitespace-nowrap border-b-2 border-transparent px-4 text-sm transition-colors duration-100 hover:border-border-strong hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 data-[selected]:border-link data-[selected]:font-semibold data-[selected]:text-foreground',
        className,
      )}
      {...rest}
    >
      <span className="truncate">{children}</span>
    </Ark.Trigger>
  )
}

export function TabsContent({ className, ...rest }: Ark.ContentProps) {
  return <Ark.Content className={cn('mt-6 [&[hidden]]:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring', className)} {...rest} />
}
