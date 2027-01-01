// @vitest-environment jsdom
// O tema do app: quem não usa não perde o modo que escreveu no <html>; quem usa começa por ele e guarda a escolha
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

const html = document.documentElement
beforeEach(() => { vi.resetModules(); localStorage.clear(); html.dataset.genesiMode = 'dark' })
afterEach(cleanup)
const use = async () => {
  const { useTheme } = await import('../src/hooks/useTheme')
  let now: ReturnType<typeof useTheme>
  const Page = () => { now = useTheme(); return null }
  render(<Page />)
  return () => now
}

it('importar o pacote não mexe na página', async () => {
  await import('../src')
  expect(html.dataset.genesiMode).toBe('dark')
})
it('começa pelo modo do <html>, troca e guarda', async () => {
  const now = await use()
  expect([now().theme, html.dataset.genesiMode]).toEqual(['dark', 'dark'])
  act(() => now().toggleTheme())
  expect([html.dataset.genesiMode, localStorage.getItem('theme')]).toEqual(['light', 'light'])
})
it('a escolha guardada vence', async () => {
  localStorage.setItem('theme', 'light')
  await use()
  expect(html.dataset.genesiMode).toBe('light')
})
