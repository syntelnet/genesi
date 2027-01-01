'use client'
import type { ReactNode } from 'react'
import { Button } from '../../components/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../../components/dialog'
import { useMessages } from '../../lib/messages'

/**
 * Confirmação de uma ação, com o que ela faz em children. details: o que a ação vai fazer, em números ou itens,
 * abaixo da frase (fora da descrição lida pelo leitor de tela). Enquanto loading, a janela não fecha: quem
 * confirmou acompanha até o fim.
 */
export function ConfirmDialog({ open, onOpenChange, title, confirmLabel, destructive = false, loading = false, onConfirm, details, children }: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  confirmLabel: string
  destructive?: boolean
  loading?: boolean
  onConfirm?: () => void
  details?: ReactNode
  children?: ReactNode
}) {
  const m = useMessages()
  return (
    <Dialog open={open} onOpenChange={(value) => !loading && onOpenChange(value)}>
      <DialogContent closable={!loading}>
        <DialogHeader className="text-left">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{children}</DialogDescription>
        </DialogHeader>
        {details && <div>{details}</div>}
        <DialogFooter>
          <Button variant="outline" size="lg" disabled={loading} onClick={() => onOpenChange(false)}>{m.common.cancel}</Button>
          <Button variant={destructive ? 'destructive' : 'default'} size="lg" loading={loading} onClick={onConfirm}>{confirmLabel}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
