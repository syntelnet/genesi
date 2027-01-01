'use client'
import { useEffect } from 'react'
import { createStore } from './store'

type Theme = 'light' | 'dark'

// Compartilhado entre as telas: a escolha vale para o app todo
const theme = createStore<Theme>('theme', 'light', (raw) => ((raw ?? document.documentElement.dataset.genesiMode) === 'dark' ? 'dark' : 'light'))

/**
 * Tema claro ou escuro do app, guardado no navegador. Escreve data-genesi-mode no <html>, que também leva data-genesi-scope:
 *   const { theme, toggleTheme } = useTheme()
 * Sem escolha guardada, começa pelo modo que já está no <html>.
 */
export function useTheme() {
  const current = theme.use()
  // theme.get(), e não current: ao assumir a página do servidor, o primeiro desenho ainda é o claro
  useEffect(() => { document.documentElement.dataset.genesiMode = theme.get() }, [current])
  return { theme: current, toggleTheme: () => theme.set(theme.get() === 'light' ? 'dark' : 'light') }
}
