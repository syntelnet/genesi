import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render } from '@testing-library/react'
import { Carousel } from '.'

// O jsdom não mede: a fileira tem 300 px de largura, e cada um dos quatro itens 300 px
function carousel(props: { counter?: boolean } = {}) {
  const ref = createRef<{ measure: () => void }>()
  const result = render(
    <Carousel ref={ref} label="Destaques" header={<h2>Destaques</h2>} {...props}>
      {[1, 2, 3, 4].map((n) => <div key={n}>{`Item ${n}`}</div>)}
    </Carousel>,
  )
  const track = result.container.querySelector<HTMLElement>('[tabindex="0"]')!
  Object.defineProperties(track, {
    clientWidth: { value: 300, configurable: true },
    scrollWidth: { value: 1200, configurable: true },
  })
  ;[...track.children].forEach((child, index) => Object.defineProperties(child, { offsetLeft: { value: index * 300 }, offsetWidth: { value: 300 } }))
  track.scrollBy = vi.fn()
  const at = (left: number) => {
    track.scrollLeft = left
    act(() => ref.current!.measure())
  }
  return { ...result, track, at }
}

describe('Carousel', () => {
  it('é uma região com nome e papel de carrossel, e a fileira recebe o foco do teclado', () => {
    const root = carousel().container.firstElementChild!
    expect(root.getAttribute('role')).toBe('region')
    expect(root.getAttribute('aria-roledescription')).toBe('carrossel')
    expect(root.getAttribute('aria-label')).toBe('Destaques')
    expect(root.querySelector('[tabindex="0"]')).not.toBeNull()
  })

  it('o anterior fica apagado no começo, o próximo no fim, e os botões andam uma página', () => {
    const { container, track, at } = carousel()
    at(0)
    const [previous, next] = container.querySelectorAll<HTMLButtonElement>('[data-controls] button')
    expect(previous.getAttribute('aria-label')).toBe('Anterior')
    expect(previous.disabled).toBe(true)
    expect(next.disabled).toBe(false)

    fireEvent.click(next)
    expect(track.scrollBy).toHaveBeenCalledWith({ left: 300, behavior: 'smooth' })

    at(900)
    expect(previous.disabled).toBe(false)
    expect(next.disabled).toBe(true)
  })

  it('com counter, mostra a posição e avisa o leitor de tela', () => {
    const { container, at } = carousel({ counter: true })
    at(600)
    expect(container.querySelector('[data-controls] span')!.textContent).toBe('03 / 04')
    expect(container.querySelector('[aria-live="polite"]')!.textContent).toBe('3 de 4')
  })

  it('sem o que rolar, os botões somem', () => {
    const { container, track, at } = carousel()
    Object.defineProperty(track, 'scrollWidth', { value: 300 })
    at(0)
    expect(container.querySelector<HTMLElement>('[data-controls]')!.style.display).toBe('none')
  })
})
