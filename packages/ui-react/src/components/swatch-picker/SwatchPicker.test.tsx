import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render } from '@testing-library/react'
import { PALETTE } from '@syntelnet/core/palette'
import { SwatchPicker } from '.'

const renderPicker = (props: Partial<React.ComponentProps<typeof SwatchPicker>> = {}) => render(<SwatchPicker options={PALETTE} value="pink" {...props} />).container

describe('SwatchPicker', () => {
  it('é um grupo de opções com o nome de cada cor para o leitor de tela', () => {
    const container = renderPicker({ 'aria-describedby': 'cor-help' })
    expect(container.querySelector('[role=radiogroup]')!.getAttribute('aria-describedby')).toBe('cor-help')
    const radios = [...container.querySelectorAll('input[type=radio]')]
    expect(radios).toHaveLength(PALETTE.length)
    // Todas no mesmo grupo: as setas passam de uma para outra
    expect(new Set(radios.map((radio) => radio.getAttribute('name'))).size).toBe(1)
    expect([...container.querySelectorAll('label')].map((label) => label.textContent)).toEqual(PALETTE.map((color) => color.label))
  })

  it('marca a cor salva e mostra o nome dela', () => {
    const container = renderPicker({ value: 'emerald' })
    expect(container.querySelector<HTMLInputElement>('input:checked')!.value).toBe('emerald')
    expect(container.textContent).toContain('Esmeralda')
  })

  it('escolher troca o valor pelo nome que o servidor aceita', () => {
    const onValueChange = vi.fn()
    const container = renderPicker({ onValueChange })
    fireEvent.click(container.querySelector('input[value=teal]')!)
    expect(onValueChange.mock.calls.at(-1)).toEqual(['teal'])
  })

  it('cor desconhecida (cadastro antigo) não marca nenhuma', () => {
    expect(renderPicker({ value: 'black' }).querySelector('input:checked')).toBeNull()
  })

  it('desativado não deixa escolher', () => {
    expect([...renderPicker({ disabled: true }).querySelectorAll<HTMLInputElement>('input')].every((input) => input.disabled)).toBe(true)
  })
})
