import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import PrintButton from './PrintButton.vue'

afterEach(() => vi.restoreAllMocks())

describe('PrintButton', () => {
  it('abre a impressão do navegador e some no papel', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {})
    const wrapper = mount(PrintButton)
    expect(wrapper.text()).toBe('Imprimir')
    expect(wrapper.classes()).toContain('print:hidden')
    await wrapper.trigger('click')
    await flushPromises()
    expect(print).toHaveBeenCalledOnce()
  })

  it('espera o before (que pode ser assíncrono) antes de imprimir', async () => {
    const order = []
    vi.spyOn(window, 'print').mockImplementation(() => order.push('print'))
    const before = () => new Promise((resolve) => setTimeout(() => { order.push('before'); resolve() }, 10))
    await mount(PrintButton, { props: { before } }).trigger('click')
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(order).toEqual(['before', 'print'])
  })

  it('só com ícone, o nome vai para o leitor de tela', () => {
    const wrapper = mount(PrintButton, { props: { iconOnly: true, label: 'Imprimir currículo' } })
    expect(wrapper.attributes('aria-label')).toBe('Imprimir currículo')
    expect(wrapper.text()).toBe('')
  })
})
