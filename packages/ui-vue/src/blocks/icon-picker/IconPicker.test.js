import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import IconPicker from './IconPicker.vue'
import { configureIcons } from '../../lib/icons'

// O catálogo de verdade repete ícones (um por assunto)
const catalog = [
  { icon: 'Store', name: 'comércio', tags: 'Compras, Comércio' },
  { icon: 'PawPrint', name: 'pata', tags: 'Pet, Animal' },
  { icon: 'Store', name: 'store', tags: 'Compras, Varejo' },
  { icon: 'NaoExisteNoLucide', name: 'fantasma', tags: '' },
]

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(async () => ({ json: async () => catalog })))
  configureIcons({ list: '/icones.json' })
})
afterEach(() => {
  document.body.innerHTML = ''
})

const open = async (props = {}) => {
  const wrapper = mount(IconPicker, { attachTo: document.body, props: { modelValue: '', ...props } })
  await wrapper.find('button').trigger('click')
  await flushPromises()
  await vi.waitFor(() => expect(document.querySelector('ul[aria-label="Ícones"]')).not.toBeNull())
  return wrapper
}
const icons = () => [...document.querySelectorAll('ul[aria-label="Ícones"] button')].map((b) => b.getAttribute('aria-label'))

describe('IconPicker', () => {
  it('mostra cada ícone uma vez e só os que existem no pacote', async () => {
    await open()
    expect(icons()).toEqual(['Store', 'PawPrint'])
  })

  it('busca pelos termos de todas as repetições, sem acento', async () => {
    await open()
    const search = document.querySelector('input[aria-label="Buscar ícone"]')
    search.value = 'comercio'
    search.dispatchEvent(new Event('input'))
    await flushPromises()
    expect(icons()).toEqual(['Store'])
    search.value = 'varejo'
    search.dispatchEvent(new Event('input'))
    await flushPromises()
    expect(icons()).toEqual(['Store'])
  })

  it('escolher grava o nome do ícone e fecha', async () => {
    const wrapper = await open()
    document.querySelector('ul[aria-label="Ícones"] button[aria-label="PawPrint"]').click()
    await flushPromises()
    expect(wrapper.emitted('update:modelValue')?.at(-1)).toEqual(['PawPrint'])
  })

  it('o botão mostra o ícone salvo e recebe os atributos do campo', async () => {
    const wrapper = mount(IconPicker, { props: { modelValue: 'PawPrint', id: 'icone', 'aria-invalid': 'true' } })
    await flushPromises()
    const button = wrapper.find('button')
    expect(button.text()).toBe('PawPrint')
    expect(button.attributes('id')).toBe('icone')
    expect(button.attributes('aria-invalid')).toBe('true')
  })
})
