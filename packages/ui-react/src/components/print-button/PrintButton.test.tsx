import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render } from '@testing-library/react'
import { PrintButton } from '.'

afterEach(() => vi.restoreAllMocks())
const flush = () => act(() => new Promise((resolve) => setTimeout(resolve, 0)))

describe('PrintButton', () => {
  it('abre a impressão do navegador e some no papel', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {})
    const button = render(<PrintButton />).getByRole('button')
    expect(button.textContent).toBe('Imprimir')
    expect(button.className).toContain('print:hidden')
    fireEvent.click(button)
    await flush()
    expect(print).toHaveBeenCalledOnce()
  })

  it('espera o before (que pode ser assíncrono) antes de imprimir', async () => {
    const order: string[] = []
    vi.spyOn(window, 'print').mockImplementation(() => void order.push('print'))
    const before = () => new Promise<void>((resolve) => setTimeout(() => { order.push('before'); resolve() }, 10))
    fireEvent.click(render(<PrintButton before={before} />).getByRole('button'))
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)))
    expect(order).toEqual(['before', 'print'])
  })

  it('só com ícone, o nome vai para o leitor de tela', () => {
    const button = render(<PrintButton iconOnly label="Imprimir currículo" />).getByRole('button')
    expect(button.getAttribute('aria-label')).toBe('Imprimir currículo')
    expect(button.textContent).toBe('')
  })
})
