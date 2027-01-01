import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { maskPattern } from '@genesi/core/mask'
import { MaskedInput } from '../components/masked-input'

describe('maskPattern', () => {
  it('encaixa números e letras no padrão, com os separadores entrando ao chegar neles', () => {
    const card = maskPattern('0000 0000 0000 0000')
    expect(card('4111111111111111')).toBe('4111 1111 1111 1111')
    expect(card('4111 11')).toBe('4111 11')
    expect(card('4111')).toBe('4111')
    expect(maskPattern('(00) 0000')('121234')).toBe('(12) 1234')
  })

  it('letra em maiúscula; o que não cabe na posição é ignorado', () => {
    const order = maskPattern('AAA-0000')
    expect(order('abc1234')).toBe('ABC-1234')
    expect(order('ab1c234')).toBe('ABC-234')
    expect(maskPattern('**-**')('a1b2')).toBe('A1-B2')
    expect(order('')).toBe('')
  })
})

describe('MaskedInput', () => {
  it('formata o que chega, entrega o texto formatado e limita o tamanho ao do padrão', async () => {
    const wrapper = mount(MaskedInput, { props: { mask: 'AAA-0000', modelValue: 'abc1234' } })
    const input = wrapper.find('input')
    expect(input.element.value).toBe('ABC-1234')
    expect(input.attributes('maxlength')).toBe('8')

    await input.setValue('xyz98')
    await nextTick()
    expect(wrapper.emitted('update:modelValue').at(-1)).toEqual(['XYZ-98'])
  })

  it('aceita a função do projeto, sem limite de tamanho', () => {
    const wrapper = mount(MaskedInput, { props: { mask: (text) => text.toUpperCase(), modelValue: 'abc' } })
    expect(wrapper.find('input').element.value).toBe('ABC')
    expect(wrapper.find('input').attributes('maxlength')).toBeUndefined()
  })
})
