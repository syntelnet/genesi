'use client'
import { createStore } from './store'

// Preferência deste navegador; não depende da conta nem da organização
const collapsed = createStore('sidebar-collapsed', false)

export function useSidebar() {
  return { collapsed: collapsed.use(), toggle: () => collapsed.set(!collapsed.get()) }
}
