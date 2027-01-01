'use client'
import type { ReactNode } from 'react'
import { Button } from '../../components/button'
import { ButtonRoot } from '../../experimental/Button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../../components/dialog'
import { SheetContent } from '../../components/sheet'
import { cn } from '../../lib/utils'
import { useMessages } from '../../lib/messages'

/**
 * Janela com um formulário curto: convidar pessoa, mudar perfil, editar um item da lista. panel: painel lateral,
 * da altura da janela, para um formulário um pouco maior sem sair da lista; o conteúdo rola e os botões ficam
 * presos embaixo. Formulário longo ou com várias partes merece uma tela própria.
 *
 *   <FormDialog open={inviting} onOpenChange={setInviting} title="Convidar pessoa" submitLabel="Enviar convite" form={form} onSubmit={invite}>
 *     <FormField label="E-mail" error={form.errors.email}>{(field) => <Input {...field} … />}</FormField>
 *   </FormDialog>
 *
 * Enter envia. Fechar com alterações não salvas pede confirmação. Durante o envio, nada fecha. form: useForm do
 * Inertia, de onde vêm processing e isDirty (ou passe loading e dirty).
 */
export function FormDialog({ open, onOpenChange, title, description = '', submitLabel, cancelLabel, form = null, loading = false, dirty = false, destructive = false, size = 'md', panel = false, onSubmit, onCancel, children }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  submitLabel?: string
  cancelLabel?: string
  /** O useForm do Inertia: dele saem processing e isDirty */
  form?: { processing?: boolean; isDirty?: boolean } | null
  /** Enviando: trava os botões e não deixa fechar */
  loading?: boolean
  /** Algo mudou: fechar por Esc, X ou Cancelar pergunta antes */
  dirty?: boolean
  /** Botão de enviar na cor de risco, para uma ação sem volta */
  destructive?: boolean
  /** Largura da janela; com panel, não vale */
  size?: 'sm' | 'md' | 'lg'
  /** Painel na lateral, da altura da janela, no lugar da janela no centro */
  panel?: boolean
  /** Enter ou o botão de enviar. Quem confere os campos e fecha é a tela */
  onSubmit?: () => void
  /** Fechou sem enviar */
  onCancel?: () => void
  children?: ReactNode
}) {
  const m = useMessages()
  const busy = loading || Boolean(form?.processing)
  const changed = dirty || Boolean(form?.isDirty)
  const close = (value: boolean) => {
    if (value || busy) return
    if (changed && !window.confirm('Há alterações não salvas. Fechar mesmo assim?')) return
    onOpenChange(false)
    onCancel?.()
  }
  const body = (
    <form
      className={panel ? 'flex min-h-0 flex-1 flex-col' : 'grid gap-6'}
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        if (!busy) onSubmit?.()
      }}
    >
      <DialogHeader className={cn('text-left', panel && 'shrink-0 border-b border-border px-6 py-5 pr-14')}>
        <DialogTitle>{title}</DialogTitle>
        {description && <DialogDescription>{description}</DialogDescription>}
      </DialogHeader>
      <div className={cn('grid gap-5', panel && 'min-h-0 flex-1 content-start overflow-y-auto px-6 py-6')}>{children}</div>
      <DialogFooter className={cn(panel && 'shrink-0 gap-2 border-t border-border px-6 py-4')}>
        <Button type="button" variant="outline" size="lg" disabled={busy} onClick={() => close(false)}>{cancelLabel ?? m.common.cancel}</Button>
        <ButtonRoot type="submit" variant={destructive ? 'destructive' : 'default'} size="lg" loading={busy}>{busy ? 'Enviando…' : submitLabel ?? m.common.save}</ButtonRoot>
      </DialogFooter>
    </form>
  )
  return (
    <Dialog open={open} onOpenChange={close}>
      {panel ? <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-xl lg:max-w-2xl">{body}</SheetContent> : <DialogContent size={size}>{body}</DialogContent>}
    </Dialog>
  )
}
