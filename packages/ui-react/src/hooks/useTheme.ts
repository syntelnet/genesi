'use client'
import { useEffect, useSyncExternalStore } from 'react'
import { createStore } from './store'

type Theme = 'light' | 'dark'

// Compartilhado entre as telas: a escolha vale para o app todo
const theme = createStore<Theme>('theme', 'light', (raw) => (raw === 'dark' ? 'dark' : 'light'))
// Tela sem versão escura desliga com setSupported(false); a escolha fica guardada e volta a valer quando a tela permitir
let supported = true
const listeners = new Set<() => void>()
const apply = () => document.documentElement.classList.toggle('dark', supported && theme.get() === 'dark')

/**
 * Tema claro ou escuro, guardado no navegador:
 *   const { theme, toggleTheme } = useTheme()
 */
export function useTheme() {
  const current = theme.use()
  const isSupported = useSyncExternalStore(
    (listener) => (listeners.add(listener), () => listeners.delete(listener)),
    () => supported,
    () => true,
  )
  useEffect(() => {
    apply()
  }, [current, isSupported])
  return {
    theme: current,
    supported: isSupported,
    setSupported(value: boolean) {
      supported = value
      listeners.forEach((listener) => listener())
    },
    toggleTheme: () => theme.set(theme.get() === 'light' ? 'dark' : 'light'),
  }
}
