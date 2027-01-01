'use client'
import { createContext, useContext, useLayoutEffect, useState, type HTMLAttributes, type ReactNode } from 'react'
import { Dialog as Ark, useDialogContext } from '@ark-ui/react/dialog'
import { X } from 'lucide-react'
import { structure } from '@syntelnet/recipes/experimental'
import { cn } from '../../lib/utils'
import { useLayer } from '../../lib/layers'
import { useMessages } from '../../lib/messages'
import { ScopeArrival, ScopedPortal, useRecipes } from '../../experimental/identity'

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
  const recipes = useRecipes('dialog')
  const { open } = useDialogContext()
  // A janela que abre fica acima das que já estão abertas (lib/layers)
  const zIndex = useLayer(open)
  const [body, setBody] = useState(false)
  return (
    <ScopedPortal>
      <Ark.Backdrop style={{ zIndex }} className={cn(structure.dialog.overlay, recipes.overlay())} />
      <Ark.Positioner>
        <ScopeArrival />
        <Ark.Content
          style={{ zIndex, ...style }}
          className={cn(structure.dialog.content({ body }), recipes.content({ size }), className)}
          {...rest}
        >
          <Layout.Provider value={setBody}>{children}</Layout.Provider>
          {closable && (
            <Ark.CloseTrigger className={recipes.close()}>
              <X className="h-5 w-5" aria-hidden="true" />
              <span className="sr-only">{m.dialog.close}</span>
            </Ark.CloseTrigger>
          )}
        </Ark.Content>
      </Ark.Positioner>
    </ScopedPortal>
  )
}

/** Janela que rola junto com a página, para conteúdo mais alto que a tela */
export function DialogScrollContent({ className, children, ...rest }: Ark.ContentProps) {
  const m = useMessages()
  return (
    <ScopedPortal>
      <Ark.Backdrop className="fixed inset-0 z-50 bg-overlay/60 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
      <Ark.Positioner className="fixed inset-0 z-50 grid place-items-center overflow-y-auto">
        <ScopeArrival />
        <Ark.Content className={cn('relative z-50 grid w-full max-w-lg my-8 gap-4 border border-border bg-background p-6 shadow-lg duration-200 md:w-full', className)} {...rest}>
          {children}
          <Ark.CloseTrigger className={cn(closeButton, 'right-0 top-0 h-12 w-12')}>
            <X className="h-5 w-5" aria-hidden="true" />
            <span className="sr-only">{m.dialog.close}</span>
          </Ark.CloseTrigger>
        </Ark.Content>
      </Ark.Positioner>
    </ScopedPortal>
  )
}

/** Cabeçalho da janela: o título na altura do X. divider põe uma linha embaixo, de uma borda à outra */
export function DialogHeader({ divider = false, className, ...rest }: HTMLAttributes<HTMLDivElement> & { divider?: boolean }) {
  const recipes = useRecipes('dialog')
  return <div className={cn(recipes.header({ divider }), className)} {...rest} />
}

/** Corpo da janela, entre o cabeçalho e o rodapé: é a única parte que rola. flush tira a margem dos lados */
export function DialogBody({ flush = false, className, ...rest }: HTMLAttributes<HTMLDivElement> & { flush?: boolean }) {
  const recipes = useRecipes('dialog')
  const setBody = useContext(Layout)
  useLayoutEffect(() => {
    setBody?.(true)
    return () => setBody?.(false)
  }, [setBody])
  return <div className={cn(structure.dialog.body, recipes.body({ flush }), className)} {...rest} />
}

/**
 * Rodapé da janela, com os botões de ação à direita (no celular, empilhados, o principal no alto). divider põe uma
 * linha em cima, de uma borda à outra
 */
export function DialogFooter({ divider = false, className, ...rest }: HTMLAttributes<HTMLDivElement> & { divider?: boolean }) {
  const recipes = useRecipes('dialog')
  return <div className={cn(recipes.footer({ divider }), className)} {...rest} />
}

export function DialogTitle({ className, ...rest }: Ark.TitleProps) {
  const recipes = useRecipes('dialog')
  return <Ark.Title className={cn(recipes.title(), className)} {...rest} />
}

export function DialogDescription({ className, ...rest }: Ark.DescriptionProps) {
  const recipes = useRecipes('dialog')
  return <Ark.Description className={cn(recipes.description(), className)} {...rest} />
}
