'use client'
import { createContext, useContext, useEffect, useRef, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react'
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react'
import { toastVariants } from '@genesi/recipes'
import { cn } from '../../lib/utils'
import { useMessages } from '../../lib/messages'
import { useToast, type ToastVariant } from './use-toast'

const CloseContext = createContext<() => void>(() => {})

/**
 * Um aviso. Fecha sozinho depois de duration (parado enquanto o ponteiro ou o foco estão nele) e com o X.
 * Normalmente não se usa direto: toast({ title }) e o Toaster cuidam disso.
 */
export function Toast({ open = true, onOpenChange, duration = 5000, variant, className, children, ...rest }: HTMLAttributes<HTMLDivElement> & {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  duration?: number
  variant?: ToastVariant
}) {
  const close = () => onOpenChange?.(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const left = useRef(duration)
  const started = useRef(0)
  const start = () => {
    clearTimeout(timer.current)
    started.current = Date.now()
    timer.current = setTimeout(close, left.current)
  }
  const pause = () => {
    clearTimeout(timer.current)
    left.current -= Date.now() - started.current
  }
  useEffect(() => {
    if (!open || duration === Infinity) return
    start()
    return () => clearTimeout(timer.current)
  }, [open])
  return (
    <CloseContext.Provider value={close}>
      <div
        role="status"
        aria-live="off"
        aria-atomic="true"
        tabIndex={0}
        data-state={open ? 'open' : 'closed'}
        className={cn(toastVariants({ variant }), className)}
        onMouseEnter={pause}
        onMouseLeave={start}
        onFocus={pause}
        onBlur={start}
        onKeyDown={(event) => event.key === 'Escape' && close()}
        {...rest}
      >
        {children}
      </div>
    </CloseContext.Provider>
  )
}

export const ToastTitle = ({ className, ...rest }: HTMLAttributes<HTMLDivElement>) => <div className={cn('text-sm font-semibold', className)} {...rest} />
export const ToastDescription = ({ className, ...rest }: HTMLAttributes<HTMLDivElement>) => <div className={cn('text-sm text-muted-foreground', className)} {...rest} />

export function ToastClose({ className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  const m = useMessages()
  const close = useContext(CloseContext)
  return (
    <button
      type="button"
      className={cn('absolute right-0 top-0 flex h-12 w-12 items-center justify-center transition-colors duration-100 hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring', className)}
      onClick={close}
      {...rest}
    >
      <X className="h-4 w-4" />
      <span className="sr-only">{m.dialog.close}</span>
    </button>
  )
}

/** Ação dentro do aviso, como "Desfazer". altText diz ao leitor de tela como fazer o mesmo sem o aviso. */
export function ToastAction({ altText, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { altText: string }) {
  return (
    <button
      type="button"
      aria-description={altText}
      className={cn('inline-flex h-8 shrink-0 items-center justify-center border bg-transparent px-3 text-sm font-medium ring-offset-background transition-colors hover:bg-layer-hover focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50', className)}
      {...rest}
    />
  )
}

// O lugar dos avisos não recebe o ponteiro, só os avisos: vazio, ele cobria o canto da tela e engolia o clique
// div, não ol: cada aviso tem role="status", e um <li> com outro papel deixa a lista inválida para o leitor de tela
export function ToastViewport({ className, label, children }: { className?: string; label?: string; children?: ReactNode }) {
  const m = useMessages()
  return (
    <div role="region" aria-label={label ?? m.toast.label} aria-live="polite" tabIndex={-1} className={cn('pointer-events-none fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse gap-2 p-4 sm:bottom-20 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px] [&>*]:pointer-events-auto print:hidden', className)}>
      {children}
    </div>
  )
}

const icons = { success: [CircleCheck, 'text-success'], warning: [TriangleAlert, 'text-warning'], destructive: [CircleAlert, 'text-error'] } as const
const iconOf = (variant?: ToastVariant) => (variant && variant !== 'default' ? icons[variant] : ([Info, 'text-info'] as const))
// Erro precisa de mais tempo para ser lido
const durationOf = (variant?: ToastVariant) => (variant === 'destructive' ? 10000 : 5000)

/** Lugar dos avisos de toast(): um por página, já incluído no AppLayout. */
export function Toaster() {
  const { toasts, dismiss } = useToast()
  return (
    <ToastViewport>
      {toasts.map(({ id, title, description, variant, action, open }) => {
        const [Icon, color] = iconOf(variant)
        return (
          <Toast key={id} open={open} variant={variant} duration={durationOf(variant)} onOpenChange={(next) => !next && dismiss(id)}>
            <Icon className={cn('mt-px h-5 w-5 shrink-0', color)} aria-hidden="true" />
            <div className="grid min-w-0 gap-1">
              {title && <ToastTitle>{title}</ToastTitle>}
              {description && <ToastDescription>{description}</ToastDescription>}
              <ToastClose />
            </div>
            {action}
          </Toast>
        )
      })}
    </ToastViewport>
  )
}
