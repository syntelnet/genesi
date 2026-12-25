import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import SortableList from './SortableList.vue'

const items = [
  { id: 1, name: 'Moda' },
  { id: 2, name: 'Calçados' },
  { id: 3, name: 'Beleza' },
]
const mountList = (props = {}) =>
  mount(SortableList, {
    attachTo: document.body,
    global: { stubs: { 'transition-group': false } },
    props: { modelValue: items, label: 'Ordem das categorias no site', 'onUpdate:modelValue': () => {}, ...props },
    slots: { item: '<template #item="{ item }">{{ item.name }}</template>' },
  })
const handles = (wrapper) => wrapper.findAll('[data-handle]')

describe('SortableList', () => {
  it('lista com nome, cada alça diz o item e a posição', () => {
    const wrapper = mountList()
    expect(wrapper.find('ul').attributes('aria-label')).toBe('Ordem das categorias no site')
    expect(handles(wrapper).map((h) => h.attributes('aria-label'))).toEqual([
      'Mover Moda, posição 1 de 3',
      'Mover Calçados, posição 2 de 3',
      'Mover Beleza, posição 3 de 3',
    ])
  })

  it('seta para baixo troca a ordem, emite a lista nova e anuncia', async () => {
    const wrapper = mountList({ itemLabel: (item) => item.name })
    await handles(wrapper)[0].trigger('keydown', { key: 'ArrowDown' })
    const [next] = wrapper.emitted('change')[0]
    expect(next.map((item) => item.id)).toEqual([2, 1, 3])
    expect(wrapper.emitted('update:modelValue')[0][0].map((item) => item.id)).toEqual([2, 1, 3])
    expect(wrapper.find('[aria-live]').text()).toBe('Moda: posição 2 de 3.')
    wrapper.unmount()
  })

  it('não passa das pontas', async () => {
    const wrapper = mountList()
    await handles(wrapper)[0].trigger('keydown', { key: 'ArrowUp' })
    await handles(wrapper)[2].trigger('keydown', { key: 'ArrowDown' })
    expect(wrapper.emitted('change')).toBeUndefined()
  })

  it('desativada (busca ou outra ordem) desliga as alças', () => {
    const wrapper = mountList({ disabled: true })
    expect(handles(wrapper).every((h) => h.element.disabled)).toBe(true)
  })

  it('acende a linha recém-salva', async () => {
    const wrapper = mountList()
    await wrapper.setProps({ highlight: 2 })
    await nextTick()
    expect(wrapper.findAll('li').map((li) => li.classes().includes('animate-saved'))).toEqual([false, true, false])
  })

  it('prende os textos do leitor de tela à própria lista, para não esticarem a página', () => {
    const wrapper = mountList()
    expect(wrapper.classes()).toContain('relative')
    expect(wrapper.findAll('.sr-only').every((p) => wrapper.element.contains(p.element))).toBe(true)
  })
})
