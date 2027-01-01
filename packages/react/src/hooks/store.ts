import { useSyncExternalStore } from 'react'

/** Valor guardado neste navegador e compartilhado entre os componentes: muda em um, muda em todos */
export function createStore<T>(key: string, fallback: T, read: (raw: string | null) => T = (raw) => (raw === null ? fallback : JSON.parse(raw))) {
  const browser = typeof window !== 'undefined'
  let value: T = browser ? read(localStorage.getItem(key)) : fallback
  const listeners = new Set<() => void>()
  return {
    get: () => value,
    set(next: T) {
      value = next
      if (browser) localStorage.setItem(key, typeof next === 'string' ? next : JSON.stringify(next))
      listeners.forEach((listener) => listener())
    },
    use: (): T =>
      useSyncExternalStore(
        (listener) => (listeners.add(listener), () => listeners.delete(listener)),
        () => value,
        () => fallback,
      ),
  }
}
