'use client'
import type { HTMLAttributes, Ref } from 'react'
import type { VariantProps } from 'class-variance-authority'
import { Dialog as Ark, useDialogContext } from '@ark-ui/react/dialog'
import { X } from 'lucide-react'
import { sheetVariants } from '@syntelnet/recipes'
import { ScopeArrival, ScopedPortal } from '../../experimental/identity'
import { cn } from '../../lib/utils'
import { useLayer } from '../../lib/layers'
import { useMessages } from '../../lib/messages'
import { Dialog, type DialogProps } from '../dialog'

/** Painel que entra pela borda da tela (side: right, o padrão; left, top ou bottom) */
export const Sheet = (props: DialogProps) => <Dialog {...props} />
export const SheetTrigger = Ark.Trigger
export const SheetClose = Ark.CloseTrigger

export function SheetContent({ side, className, style, children, ...rest }: Ark.ContentProps & VariantProps<typeof sheetVariants> & { ref?: Ref<HTMLDivElement> }) {
  const m = useMessages()
  const { open } = useDialogContext()
  // A janela que abre fica acima das que já estão abertas (lib/layers)
  const zIndex = useLayer(open)
  return (
    <ScopedPortal>
      <Ark.Backdrop
        style={{ zIndex }}
        className="fixed inset-0 z-50 bg-overlay/60 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
      />
      <Ark.Positioner>
        <ScopeArrival />
        <Ark.Content style={{ zIndex, ...style }} className={cn(sheetVariants({ side }), className)} {...rest}>
          {children}
          <Ark.CloseTrigger className="absolute right-0 top-0 flex h-12 w-12 items-center justify-center text-foreground transition-colors hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
            <X className="h-5 w-5" aria-hidden="true" />
            <span className="sr-only">{m.dialog.close}</span>
          </Ark.CloseTrigger>
        </Ark.Content>
      </Ark.Positioner>
    </ScopedPortal>
  )
}

export const SheetHeader = ({ className, ...rest }: HTMLAttributes<HTMLDivElement>) => <div className={cn('flex flex-col gap-y-2 text-center sm:text-left', className)} {...rest} />
export const SheetFooter = ({ className, ...rest }: HTMLAttributes<HTMLDivElement>) => <div className={cn('flex flex-col-reverse sm:flex-row sm:justify-end sm:gap-x-2', className)} {...rest} />
export const SheetTitle = ({ className, ...rest }: Ark.TitleProps) => <Ark.Title className={cn('font-heading text-xl font-semibold text-foreground', className)} {...rest} />
export const SheetDescription = ({ className, ...rest }: Ark.DescriptionProps) => <Ark.Description className={cn('text-sm text-muted-foreground', className)} {...rest} />
