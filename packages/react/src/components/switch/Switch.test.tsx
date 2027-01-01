import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { Switch } from '.'

describe('Switch', () => {
  it('dentro de um <label>, a caixa escondida leva o nome dele, sem apontar para um rótulo que não existe', () => {
    const { container } = render(<label><Switch /> Aberto</label>)
    const input = container.querySelector('input')!
    const labelledby = input.getAttribute('aria-labelledby')
    expect(labelledby === null || document.getElementById(labelledby) !== null).toBe(true)
  })

  it('o nome dado (aria-labelledby) chega à caixa', () => {
    const { container } = render(<><span id="nome">Inscrições</span><Switch aria-labelledby="nome" /></>)
    expect(container.querySelector('input')!.getAttribute('aria-labelledby')).toBe('nome')
  })
})
