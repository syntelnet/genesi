import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { SwatchPicker } from '.'
import { PALETTE } from '@genesi/core/palette'

const mountPicker = (props = {}) => mount(SwatchPicker, { props: { options: PALETTE, modelValue: 'pink', ...props } })

describe('SwatchPicker', () => {
  it('é um grupo de opções com o nome de cada cor para o leitor de tela', () => {
    const wrapper = mountPicker({ 'aria-describedby': 'cor-help' })
    const group = wrapper.find('[role=radiogroup]')
    expect(group.attributes('aria-describedby')).toBe('cor-help')
    const radios = wrapper.findAll('input[type=radio]')
    expect(radios).toHaveLength(PALETTE.length)
    // Todas no mesmo grupo: as setas passam de uma para outra
    expect(new Set(radios.map((r) => r.attributes('name'))).size).toBe(1)
    expect(wrapper.findAll('label').map((l) => l.text())).toEqual(PALETTE.map((c) => c.label))
  })

  it('marca a cor salva e mostra o nome dela', () => {
    const wrapper = mountPicker({ modelValue: 'emerald' })
    expect(wrapper.find('input:checked').element.value).toBe('emerald')
    expect(wrapper.text()).toContain('Esmeralda')
  })

  it('escolher troca o valor pelo nome que o servidor aceita', async () => {
    const wrapper = mountPicker()
    await wrapper.find('input[value=teal]').setValue()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['teal'])
  })

  it('cor desconhecida (cadastro antigo) não marca nenhuma', () => {
    const wrapper = mountPicker({ modelValue: 'black' })
    expect(wrapper.find('input:checked').exists()).toBe(false)
  })

  it('desativado não deixa escolher', () => {
    const wrapper = mountPicker({ disabled: true })
    expect(wrapper.findAll('input').every((input) => input.element.disabled)).toBe(true)
  })
})
