import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, render } from '@testing-library/react'
import { useActiveSection } from './useActiveSection'

// Seções de 600 px empilhadas; a rolagem da janela desloca o topo de cada uma
const ids = ['intro', 'method', 'end']
let scroll = 0
const rect = (top: number) => () => ({ top }) as DOMRect
const place = () => ids.forEach((id, index) => {
  document.getElementById(id)!.getBoundingClientRect = rect(index * 600 - scroll)
})
const scrollTo = async (y: number) => {
  scroll = y
  Object.defineProperty(window, 'scrollY', { configurable: true, value: y })
  place()
  window.dispatchEvent(new Event('scroll'))
  await act(() => vi.runAllTimersAsync())
}

function Probe({ offset = 0 }: { offset?: number }) {
  const active = useActiveSection(ids, { offset })
  return <p data-active={active ?? ''} />
}
const active = (container: HTMLElement) => container.querySelector('p')!.getAttribute('data-active')

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('requestAnimationFrame', (fn: FrameRequestCallback) => setTimeout(fn, 16))
  document.body.innerHTML = ids.map((id) => `<section id="${id}"></section>`).join('')
  Object.defineProperty(document.documentElement, 'scrollHeight', { configurable: true, value: 3000 })
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: 800 })
  scroll = 0
  Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 })
  place()
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('useActiveSection', () => {
  it('marca a seção cujo início passou da linha do offset', async () => {
    const { container } = render(<Probe offset={100} />)
    await act(() => vi.runAllTimersAsync())
    expect(active(container)).toBe('intro')
    await scrollTo(550)
    expect(active(container)).toBe('method')
    await scrollTo(400)
    expect(active(container)).toBe('intro')
  })

  it('antes da primeira seção não marca nenhuma', () => {
    document.getElementById('intro')!.getBoundingClientRect = rect(300)
    expect(active(render(<Probe />).container)).toBe('')
  })

  it('no fim da página vale a última, mesmo curta', async () => {
    // A última começa a 1500 px e a página acaba a 2000: ela nunca chega ao alto
    Object.defineProperty(document.documentElement, 'scrollHeight', { configurable: true, value: 2000 })
    const { container } = render(<Probe />)
    const tops: Record<string, number> = { intro: 0, method: 600, end: 1500 }
    const at = async (y: number) => {
      await scrollTo(y)
      ids.forEach((id) => { document.getElementById(id)!.getBoundingClientRect = rect(tops[id] - y) })
      window.dispatchEvent(new Event('scroll'))
      await act(() => vi.runAllTimersAsync())
    }
    await at(1000)
    expect(active(container)).toBe('method')
    await at(1200)
    expect(active(container)).toBe('end')
  })
})
