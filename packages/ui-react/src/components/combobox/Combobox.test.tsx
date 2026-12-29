import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { FormField } from '../../blocks/form-field'
import { Combobox } from '.'

const cities = [{ value: '35', label: 'São Paulo' }, { value: '33', label: 'Rio de Janeiro' }]

describe('Combobox', () => {
  it('dentro do FormField, a lista abre presa ao campo e a opção clicada vale', async () => {
    const change = vi.fn()
    render(<FormField label="Cidade">{(field) => <Combobox {...field} options={cities} onValueChange={change} />}</FormField>)
    const button = screen.getByLabelText('Cidade')
    fireEvent.click(button)
    const list = await screen.findByRole('listbox')
    // Sem achar o campo, a posição não é calculada e a lista fica fora da tela
    await waitFor(() => expect(list.closest<HTMLElement>('[data-part=positioner]')!.style.getPropertyValue('--x')).not.toBe(''))
    fireEvent.click(screen.getByRole('option', { name: 'Rio de Janeiro' }))
    expect(change).toHaveBeenCalledWith('33')
    expect(button.textContent).toContain('Rio de Janeiro')
  })
})
