import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { FormField } from '.'
import { FieldGroup } from '../field-group'

describe('campo opcional', () => {
  it('o rótulo leva "(opcional)" separado por espaço', () => {
    const field = render(<FormField label="Telefone" optional><input /></FormField>)
    expect(field.container.querySelector('label')!.textContent).toBe('Telefone (opcional)')
    const group = render(<FieldGroup legend="Contato" optional><input /></FieldGroup>)
    expect(group.container.querySelector('legend')!.textContent).toBe('Contato (opcional)')
  })
})
