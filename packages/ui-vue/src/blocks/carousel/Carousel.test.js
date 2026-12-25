import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import Carousel from './Carousel.vue'

const mounted = []
// O jsdom não mede: a fileira tem 300 px de largura, e cada um dos quatro itens 300 px
function carousel(props = {}) {
  const wrapper = mount(Carousel, {
    attachTo: document.body,
    props: { label: 'Destaques', ...props },
    slots: { default: '<div v-for="n in 4" :key="n">Item {{ n }}</div>', header: '<h2>Destaques</h2>' },
  })
  mounted.push(wrapper)
  const track = wrapper.find('[tabindex="0"]').element
  Object.defineProperties(track, {
    clientWidth: { value: 300, configurable: true },
    scrollWidth: { value: 1200, configurable: true },
  })
  ;[...track.children].forEach((child, i) => Object.defineProperties(child, { offsetLeft: { value: i * 300 }, offsetWidth: { value: 300 } }))
  track.scrollBy = vi.fn()
  return { wrapper, track }
}
const at = async (wrapper, track, left) => {
  track.scrollLeft = left
  wrapper.vm.measure()
  await nextTick()
}

afterEach(() => mounted.splice(0).forEach((wrapper) => wrapper.unmount()))

describe('Carousel', () => {
  it('é uma região com nome e papel de carrossel, e a fileira recebe o foco do teclado', () => {
    const { wrapper } = carousel()
    expect(wrapper.attributes('role')).toBe('region')
    expect(wrapper.attributes('aria-roledescription')).toBe('carrossel')
    expect(wrapper.attributes('aria-label')).toBe('Destaques')
    expect(wrapper.find('[tabindex="0"]').exists()).toBe(true)
  })

  it('o anterior fica apagado no começo, o próximo no fim, e os botões andam uma página', async () => {
    const { wrapper, track } = carousel()
    await at(wrapper, track, 0)
    const [previous, next] = wrapper.findAll('[data-controls] button')
    expect(previous.attributes('aria-label')).toBe('Anterior')
    expect(previous.attributes('disabled')).toBeDefined()
    expect(next.attributes('disabled')).toBeUndefined()

    await next.trigger('click')
    expect(track.scrollBy).toHaveBeenCalledWith({ left: 300, behavior: 'smooth' })

    await at(wrapper, track, 900)
    expect(previous.attributes('disabled')).toBeUndefined()
    expect(next.attributes('disabled')).toBeDefined()
  })

  it('com counter, mostra a posição e avisa o leitor de tela', async () => {
    const { wrapper, track } = carousel({ counter: true })
    await at(wrapper, track, 600)
    expect(wrapper.find('[data-controls] span').text()).toBe('03 / 04')
    expect(wrapper.find('[aria-live="polite"]').text()).toBe('3 de 4')
  })

  it('sem o que rolar, os botões somem', async () => {
    const { wrapper, track } = carousel()
    Object.defineProperty(track, 'scrollWidth', { value: 300 })
    await at(wrapper, track, 0)
    expect(wrapper.find('[data-controls]').isVisible()).toBe(false)
  })
})
