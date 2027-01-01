import { useSyncExternalStore, type ReactNode } from 'react'

export type ToastVariant = 'default' | 'success' | 'warning' | 'destructive'
export type ToastInput = { title?: ReactNode; description?: ReactNode; variant?: ToastVariant; action?: ReactNode }
export type ToastItem = ToastInput & { id: string; open: boolean }

const LIMIT = 3
// Tempo da animação de saída
const REMOVE_DELAY = 300

const NONE: ToastItem[] = []
let toasts = NONE
let count = 0
const listeners = new Set<() => void>()
const removing = new Map<string, ReturnType<typeof setTimeout>>()

const set = (next: ToastItem[]) => {
  toasts = next
  listeners.forEach((listener) => listener())
}

function dismiss(id?: string) {
  toasts.filter((item) => id === undefined || item.id === id).forEach((item) => {
    if (removing.has(item.id)) return
    removing.set(item.id, setTimeout(() => {
      removing.delete(item.id)
      set(toasts.filter((other) => other.id !== item.id))
    }, REMOVE_DELAY))
  })
  set(toasts.map((item) => (id === undefined || item.id === id ? { ...item, open: false } : item)))
}

/** Aviso rápido no canto da tela. Precisa de um Toaster na página (o AppLayout já tem). No servidor não faz nada: a lista é da página, e lá o processo atende a mais gente. */
export function toast(input: ToastInput) {
  count += 1
  const id = String(count)
  if (typeof window !== 'undefined') set([{ ...input, id, open: true }, ...toasts].slice(0, LIMIT))
  return {
    id,
    dismiss: () => dismiss(id),
    update: (next: ToastInput) => set(toasts.map((item) => (item.id === id ? { ...item, ...next } : item))),
  }
}

export function useToast() {
  const list = useSyncExternalStore(
    (listener) => (listeners.add(listener), () => listeners.delete(listener)),
    () => toasts,
    () => NONE,
  )
  return { toasts: list, toast, dismiss }
}
