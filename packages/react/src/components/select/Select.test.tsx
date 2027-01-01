import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { FormField } from '../../blocks/form-field'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '.'

describe('Select', () => {
  it('dentro do FormField, a lista abre presa ao campo e a opção clicada vale', async () => {
    const change = vi.fn()
    render(
      <FormField label="Estado">
        {(field) => (
          <Select onValueChange={change}>
            <SelectTrigger {...field}><SelectValue placeholder="Estados" /></SelectTrigger>
            <SelectContent><SelectItem value="SP">SP</SelectItem><SelectItem value="RJ">RJ</SelectItem></SelectContent>
          </Select>
        )}
      </FormField>,
    )
    fireEvent.click(document.querySelector('[data-part=trigger]')!)
    const list = await screen.findByRole('listbox')
    await waitFor(() => expect(list.closest<HTMLElement>('[data-part=positioner]')!.style.getPropertyValue('--x')).not.toBe(''))
    fireEvent.click(screen.getByRole('option', { name: 'RJ' }))
    await waitFor(() => expect(change).toHaveBeenCalledWith('RJ'))
  })
})
