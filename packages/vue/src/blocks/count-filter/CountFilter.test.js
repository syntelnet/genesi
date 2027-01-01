import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import CountFilter from './CountFilter.vue'

const options = [
  { value: 'all', label: 'Todas', count: 1607 },
  { value: 'no_cep', label: 'Sem CEP', count: 58 },
  { value: 'no_email', label: 'Sem e-mail', count: null },
]
const mountFilter = (modelValue = 'all') => mount(CountFilter, { props: { options, modelValue, label: 'Cadastros incompletos', unit: 'clientes' } })

describe('CountFilter', () => {
  it('um botão por opção, com o número formatado e o que se conta para o leitor de tela', () => {
    const wrapper = mountFilter()
    expect(wrapper.find('[role=group]').attributes('aria-label')).toBe('Cadastros incompletos')
    expect(wrapper.findAll('button').map((b) => b.text())).toEqual(['Todas1.607 clientes', 'Sem CEP58 clientes', 'Sem e-mail– clientes'])
  })

  it('a faixa rola sozinha: o texto do leitor de tela (sr-only, absoluto) não escapa e não alarga a página no celular', () => {
    const group = mountFilter().find('[role=group]')
    expect(group.classes()).toEqual(expect.arrayContaining(['relative', 'overflow-x-auto']))
  })

  it('a opção escolhida fica acesa; outra combinação nos filtros não acende nenhuma', async () => {
    const wrapper = mountFilter('no_cep')
    expect(wrapper.findAll('button').map((b) => b.attributes('aria-pressed'))).toEqual(['false', 'true', 'false'])
    await wrapper.setProps({ modelValue: null })
    expect(wrapper.findAll('[aria-pressed=true]')).toHaveLength(0)
  })

  it('clicar escolhe a opção', async () => {
    const wrapper = mountFilter()
    await wrapper.findAll('button')[1].trigger('click')
    expect(wrapper.emitted('update:modelValue')).toEqual([['no_cep']])
  })
})
