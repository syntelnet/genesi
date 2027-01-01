import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import BusinessHoursField from './BusinessHoursField.vue'
import { summarizeHours } from '@genesi/core/businessHours'

const monday = { day: 'monday', open: true, opens: '08:00', closes: '12:00' }

const mountField = (value, props = {}) =>
  mount(BusinessHoursField, { props: { modelValue: value, 'onUpdate:modelValue': () => {}, ...props } })

// Copia o horário de segunda para os outros dias úteis e devolve a lista emitida
const copyWeek = async (wrapper) => {
  const button = wrapper.findAll('button').find((b) => b.text().includes('até sexta'))
  await button.trigger('click')
  return wrapper.emitted('update:modelValue').at(-1)[0]
}

describe('BusinessHoursField', () => {
  it('grava um item por intervalo, com os nomes em inglês', async () => {
    const value = await copyWeek(mountField([monday]))
    expect(value).toHaveLength(5)
    expect(value[0]).toEqual(monday)
    expect(value.map((entry) => entry.day)).toEqual(['monday', 'tuesday', 'wednesday', 'thursday', 'friday'])
  })

  it('mostra o erro do servidor no intervalo certo', () => {
    const wrapper = mountField([monday], { errors: { 'hours.0.closes': 'O fechamento precisa ser depois da abertura.' } })
    expect(wrapper.text()).toContain('O fechamento precisa ser depois da abertura.')
  })

  it('resume os dias seguidos com o mesmo horário', () => {
    const week = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'].map((day) => ({ ...monday, day }))
    expect(summarizeHours(week)[0]).toEqual({ days: 'Segunda a sexta', hours: '08:00 às 12:00', closed: false })
  })
})
