'use client'
import { useEffect } from 'react'
import { CircleCheck } from 'lucide-react'
import { Button } from '../../components/button'
import { cn } from '../../lib/utils'
import { useMessages } from '../../lib/messages'
import { useNavigation } from '../../lib/navigation'

const QUESTION = 'Há alterações não salvas. Sair mesmo assim?'

/**
 * Fim do formulário: situação, Cancelar e o botão de salvar (type="submit"). Liga direto num formulário com
 * isDirty, processing e recentlySuccessful (o useForm do Inertia):
 *
 *   <FormActions form={form} cancelHref="/clientes" />
 *
 * Com alterações não salvas, pergunta antes de sair da tela: ao fechar ou recarregar a aba sempre; nos links e no
 * voltar do app, com o beforeLeave do GenesiProvider. sticky: preso ao pé da janela, para formulários longos.
 */
export function FormActions({ form = null, dirty = false, loading = false, saved = false, submitLabel, cancelHref = '', cancelLabel, onCancel, sticky = false, guard = true, className }: {
  form?: { isDirty?: boolean; processing?: boolean; recentlySuccessful?: boolean } | null
  dirty?: boolean
  loading?: boolean
  saved?: boolean
  submitLabel?: string
  cancelHref?: string
  cancelLabel?: string
  onCancel?: () => void
  sticky?: boolean
  className?: string
  guard?: boolean
}) {
  const m = useMessages()
  const { link: Link, beforeLeave } = useNavigation()
  const isDirty = form?.isDirty ?? dirty
  const isProcessing = form?.processing ?? loading
  const isSaved = form?.recentlySuccessful ?? saved
  const status = isProcessing ? 'Salvando…' : isSaved ? 'Salvo' : isDirty ? m.formActions.unsaved : ''
  const watching = guard && isDirty && !isProcessing

  useEffect(() => {
    if (!watching) return
    const onUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', onUnload)
    // Navegação dentro do app: a que foi configurada (beforeLeave)
    const stopRouter = beforeLeave?.(() => window.confirm(QUESTION)) ?? null
    return () => {
      window.removeEventListener('beforeunload', onUnload)
      stopRouter?.()
    }
  }, [watching, beforeLeave])

  return (
    <div className={cn('flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end print:!hidden', sticky && 'sticky bottom-10 z-10 -mx-4 border-t border-border bg-background px-4 py-3 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8', className)}>
      <p className={cn('min-h-5 text-sm sm:mr-auto', isSaved && !isProcessing ? 'text-success' : 'text-muted-foreground')} role="status" aria-live="polite">
        {status && (
          <span className="inline-flex items-center gap-1.5">
            {status === 'Salvo' && <CircleCheck className="h-4 w-4" aria-hidden="true" />}
            {status}
          </span>
        )}
      </p>
      <div className="flex flex-col-reverse gap-2 sm:flex-row">
        {cancelHref ? (
          <Button asChild variant="outline" size="lg"><Link href={cancelHref}>{cancelLabel ?? m.common.cancel}</Link></Button>
        ) : onCancel ? (
          <Button type="button" variant="outline" size="lg" disabled={isProcessing} onClick={onCancel}>{cancelLabel ?? m.common.cancel}</Button>
        ) : null}
        <Button type="submit" size="lg" loading={isProcessing}>{submitLabel ?? m.formActions.submit}</Button>
      </div>
    </div>
  )
}
