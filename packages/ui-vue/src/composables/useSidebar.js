import { useLocalStorage } from '@vueuse/core'

// Preferência deste navegador; não depende da conta nem da organização.
const collapsed = useLocalStorage('sidebar-collapsed', false)

export function useSidebar() {
  return { collapsed, toggle: () => (collapsed.value = !collapsed.value) }
}
