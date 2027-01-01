import { effectScope, ref, watchEffect } from 'vue'

const STORAGE_KEY = 'theme'
const browser = typeof window !== 'undefined'
const start = () => localStorage.getItem(STORAGE_KEY) ?? document.documentElement.dataset.genesiMode

// Compartilhado entre as telas: a escolha vale para o app todo
const theme = ref(browser && start() === 'dark' ? 'dark' : 'light')
let writing

/**
 * Tema claro ou escuro do app, guardado no navegador. Escreve data-genesi-mode no <html>, que também leva data-genesi-scope:
 *   const { theme, toggleTheme } = useTheme()
 * Sem escolha guardada, começa pelo modo que já está no <html>.
 */
export function useTheme() {
  // Só quando alguém usa, e fora do componente: quem não usa fica com o modo que escreveu no <html>
  if (browser && !writing) (writing = effectScope(true)).run(() => watchEffect(() => { document.documentElement.dataset.genesiMode = theme.value }))
  const toggleTheme = () => {
    theme.value = theme.value === 'light' ? 'dark' : 'light'
    localStorage.setItem(STORAGE_KEY, theme.value)
  }

  return { theme, toggleTheme }
}
