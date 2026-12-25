import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { FormField } from '.'
import { FieldGroup } from '../field-group'

describe('campo opcional', () => {
  it('o rótulo leva "(opcional)" separado por espaço', () => {
    const field = mount(FormField, { props: { label: 'Telefone', optional: true }, slots: { default: '<input />' } })
    expect(field.find('label').text()).toBe('Telefone (opcional)')
    const group = mount(FieldGroup, { props: { legend: 'Contato', optional: true }, slots: { default: '<input />' } })
    expect(group.find('legend').text()).toBe('Contato (opcional)')
  })
})
