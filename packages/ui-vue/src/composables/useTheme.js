import { ref, watchEffect } from 'vue'

const STORAGE_KEY = 'theme'
const browser = typeof window !== 'undefined'

// Compartilhado entre as telas: a escolha vale para o app todo.
const theme = ref(browser && localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light')
// Tela sem versão escura (ex.: antiga, ainda não migrada) desliga com supported.value = false;
// a escolha fica guardada e volta a valer quando a tela permitir.
const supported = ref(true)

if (browser) {
  watchEffect(() => {
    document.documentElement.classList.toggle('dark', supported.value && theme.value === 'dark')
  })
}

export function useTheme() {
  const toggleTheme = () => {
    theme.value = theme.value === 'light' ? 'dark' : 'light'
    localStorage.setItem(STORAGE_KEY, theme.value)
  }

  return { theme, supported, toggleTheme }
}
