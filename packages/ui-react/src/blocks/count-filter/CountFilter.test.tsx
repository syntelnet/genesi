import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@testing-library/react'
import { CountFilter } from '.'

const options = [
  { value: 'all', label: 'Todas', count: 1607 },
  { value: 'no_cep', label: 'Sem CEP', count: 58 },
  { value: 'no_email', label: 'Sem e-mail', count: null },
]
const renderFilter = (value: string | null = 'all', onValueChange = vi.fn()) =>
  render(<CountFilter options={options} value={value} onValueChange={onValueChange} label="Cadastros incompletos" unit="clientes" />)
const buttons = (container: HTMLElement) => [...container.querySelectorAll('button')]

describe('CountFilter', () => {
  it('um botão por opção, com o número formatado e o que se conta para o leitor de tela', () => {
    const { container } = renderFilter()
    expect(container.querySelector('[role=group]')!.getAttribute('aria-label')).toBe('Cadastros incompletos')
    expect(buttons(container).map((button) => button.textContent)).toEqual(['Todas1.607 clientes', 'Sem CEP58 clientes', 'Sem e-mail– clientes'])
  })

  it('a faixa rola sozinha: o texto do leitor de tela (sr-only, absoluto) não escapa e não alarga a página no celular', () => {
    const group = renderFilter().container.querySelector('[role=group]')!
    expect([...group.classList]).toEqual(expect.arrayContaining(['relative', 'overflow-x-auto']))
  })

  it('a opção escolhida fica acesa; outra combinação nos filtros não acende nenhuma', () => {
    const { container, rerender } = renderFilter('no_cep')
    expect(buttons(container).map((button) => button.getAttribute('aria-pressed'))).toEqual(['false', 'true', 'false'])
    rerender(<CountFilter options={options} value={null} label="Cadastros incompletos" unit="clientes" />)
    expect(container.querySelectorAll('[aria-pressed=true]')).toHaveLength(0)
  })

  it('clicar escolhe a opção', () => {
    const onValueChange = vi.fn()
    const { container } = renderFilter('all', onValueChange)
    fireEvent.click(buttons(container)[1])
    expect(onValueChange.mock.calls).toEqual([['no_cep']])
  })
})
