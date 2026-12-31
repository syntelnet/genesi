import { useLocalStorage } from '@vueuse/core'
import { computed } from 'vue'
import { useBrowserValue } from '../lib/hydration.js'

// Preferência deste navegador; não depende da conta nem da organização.
const collapsed = useLocalStorage('sidebar-collapsed', false)

export function useSidebar() {
  const shown = useBrowserValue(() => collapsed.value, false)
  return { collapsed: computed({ get: () => shown.value, set: (value) => (collapsed.value = value) }), toggle: () => (collapsed.value = !collapsed.value) }
}
