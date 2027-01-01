// @vitest-environment jsdom
// O tema do app: quem não usa não perde o modo que escreveu no <html>; quem usa começa por ele e guarda a escolha
import { beforeEach, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'

const html = document.documentElement
beforeEach(() => { vi.resetModules(); localStorage.clear(); html.dataset.genesiMode = 'dark' })

it('importar o pacote não mexe na página', async () => {
  await import('../src')
  expect(html.dataset.genesiMode).toBe('dark')
})
it('começa pelo modo do <html>, troca e guarda', async () => {
  const { useTheme } = await import('../src/composables/useTheme.js')
  const { theme, toggleTheme } = useTheme()
  expect([theme.value, html.dataset.genesiMode]).toEqual(['dark', 'dark'])
  toggleTheme()
  await nextTick()
  expect([html.dataset.genesiMode, localStorage.getItem('theme')]).toEqual(['light', 'light'])
})
it('a escolha guardada vence', async () => {
  localStorage.setItem('theme', 'light')
  const { useTheme } = await import('../src/composables/useTheme.js')
  useTheme()
  expect(html.dataset.genesiMode).toBe('light')
})
