'use client'
import { createContext, useContext, useLayoutEffect, useState, type HTMLAttributes, type ReactNode } from 'react'
import { Dialog as Ark, useDialogContext } from '@ark-ui/react/dialog'
import { Portal } from '@ark-ui/react/portal'
import { X } from 'lucide-react'
import { dialogWidth } from '@syntelnet/recipes'
import { cn } from '../../lib/utils'
import { useLayer } from '../../lib/layers'
import { useMessages } from '../../lib/messages'

export type DialogProps = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** false: a página atrás continua usável */
  modal?: boolean
  /** false: clicar fora não fecha (só o X ou o Esc) */
  closeOnInteractOutside?: boolean
  /** O que recebe o foco ao abrir; sem ele, o primeiro campo */
  initialFocusEl?: () => HTMLElement | null
  children?: ReactNode
}

/**
 * Janela sobre a tela, para uma tarefa curta: confirmar, preencher um formulário pequeno, ver um detalhe.
 *
 *   <Dialog>
 *     <DialogTrigger asChild><Button>Editar</Button></DialogTrigger>
 *     <DialogContent>
 *       <DialogHeader><DialogTitle>Editar cliente</DialogTitle></DialogHeader>
 *       …
 *       <DialogFooter><Button>Salvar</Button></DialogFooter>
 *     </DialogContent>
 *   </Dialog>
 */
export function Dialog({ open, defaultOpen, onOpenChange, modal, closeOnInteractOutside, initialFocusEl, children }: DialogProps) {
  return (
    <Ark.Root open={open} defaultOpen={defaultOpen} onOpenChange={(details) => onOpenChange?.(details.open)} modal={modal} closeOnInteractOutside={closeOnInteractOutside} initialFocusEl={initialFocusEl} lazyMount unmountOnExit>
      {children}
    </Ark.Root>
  )
}

export const DialogTrigger = Ark.Trigger
export const DialogClose = Ark.CloseTrigger

// A janela sabe se tem corpo (DialogBody): com ele, só o corpo rola, e cabeçalho e rodapé ficam à vista
const Layout = createContext<((body: boolean) => void) | null>(null)

const closeButton =
  'absolute flex items-center justify-center text-foreground transition-colors hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring'

export function DialogContent({ size = 'md', closable = true, className, style, children, ...rest }: Ark.ContentProps & {
  /** sm: confirmação; md: formulário curto; lg: formulário ou conteúdo largo */
  size?: 'sm' | 'md' | 'lg'
  /** false esconde o X: a janela não fecha enquanto algo está em andamento */
  closable?: boolean
}) {
  const m = useMessages()
  const { open } = useDialogContext()
  // A janela que abre fica acima das que já estão abertas (lib/layers)
  const zIndex = useLayer(open)
  const [body, setBody] = useState(false)
  return (
    <Portal>
      <Ark.Backdrop
        style={{ zIndex }}
        className="fixed inset-0 z-50 bg-overlay/60 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
      />
      <Ark.Positioner>
        {/* Centrada pelas margens, não por translate: a animação de entrada usa transform, e com translate a janela
            vinha da diagonal. Assim ela cresce do centro da tela */}
        <Ark.Content
          style={{ zIndex, ...style }}
          className={cn(
            'fixed inset-0 z-50 m-auto grid h-fit max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] gap-4 overflow-y-auto rounded-window bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-90 data-[state=open]:ease-[cubic-bezier(0,0,0.38,0.9)] data-[state=closed]:ease-[cubic-bezier(0.2,0,1,0.9)]',
            dialogWidth({ size }),
            body && 'flex flex-col overflow-hidden',
            className,
          )}
          {...rest}
        >
          <Layout.Provider value={setBody}>{children}</Layout.Provider>
          {closable && (
            <Ark.CloseTrigger className={cn(closeButton, 'right-3 top-4 h-10 w-10')}>
              <X className="h-5 w-5" aria-hidden="true" />
              <span className="sr-only">{m.dialog.close}</span>
            </Ark.CloseTrigger>
          )}
        </Ark.Content>
      </Ark.Positioner>
    </Portal>
  )
}

/** Janela que rola junto com a página, para conteúdo mais alto que a tela */
export function DialogScrollContent({ className, children, ...rest }: Ark.ContentProps) {
  const m = useMessages()
  return (
    <Portal>
      <Ark.Backdrop className="fixed inset-0 z-50 bg-overlay/60 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
      <Ark.Positioner className="fixed inset-0 z-50 grid place-items-center overflow-y-auto">
        <Ark.Content className={cn('relative z-50 grid w-full max-w-lg my-8 gap-4 border border-border bg-background p-6 shadow-lg duration-200 md:w-full', className)} {...rest}>
          {children}
          <Ark.CloseTrigger className={cn(closeButton, 'right-0 top-0 h-12 w-12')}>
            <X className="h-5 w-5" aria-hidden="true" />
            <span className="sr-only">{m.dialog.close}</span>
          </Ark.CloseTrigger>
        </Ark.Content>
      </Ark.Positioner>
    </Portal>
  )
}

/** Cabeçalho da janela: o título na altura do X. divider põe uma linha embaixo, de uma borda à outra */
export function DialogHeader({ divider = false, className, ...rest }: HTMLAttributes<HTMLDivElement> & { divider?: boolean }) {
  return <div className={cn('flex flex-col gap-y-1.5 text-left', divider && '-mx-6 border-b border-border px-6 pb-6', className)} {...rest} />
}

/** Corpo da janela, entre o cabeçalho e o rodapé: é a única parte que rola. flush tira a margem dos lados */
export function DialogBody({ flush = false, className, ...rest }: HTMLAttributes<HTMLDivElement> & { flush?: boolean }) {
  const setBody = useContext(Layout)
  useLayoutEffect(() => {
    setBody?.(true)
    return () => setBody?.(false)
  }, [setBody])
  return <div className={cn('-mx-6 min-h-0 flex-1 overflow-y-auto', !flush && 'px-6', className)} {...rest} />
}

/**
 * Rodapé da janela, com os botões de ação à direita (no celular, empilhados, o principal no alto). divider põe uma
 * linha em cima, de uma borda à outra
 */
export function DialogFooter({ divider = false, className, ...rest }: HTMLAttributes<HTMLDivElement> & { divider?: boolean }) {
  return <div className={cn('flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end', divider && '-mx-6 border-t border-border px-6 pt-6', className)} {...rest} />
}

export function DialogTitle({ className, ...rest }: Ark.TitleProps) {
  return <Ark.Title className={cn('font-heading text-xl font-semibold leading-tight text-foreground pr-8', className)} {...rest} />
}

export function DialogDescription({ className, ...rest }: Ark.DescriptionProps) {
  return <Ark.Description className={cn('text-sm text-muted-foreground', className)} {...rest} />
}
