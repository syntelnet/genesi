import { afterEach, describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import Lightbox from './Lightbox.vue'

const images = [
  { id: 1, src: '/a.png', name: 'primeira.png' },
  { id: 2, src: '/b.png', name: 'segunda.png' },
]
const mounted = []
const lightbox = (props = {}, slots = {}) => {
  const wrapper = mount(Lightbox, { attachTo: document.body, props: { images, index: 0, ...props }, slots })
  mounted.push(wrapper)
  return wrapper
}
const arrow = (target) => target.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))

afterEach(() => {
  mounted.splice(0).forEach((wrapper) => wrapper.unmount())
  document.body.innerHTML = ''
})

describe('Lightbox', () => {
  it('a seta passa à próxima com o foco na janela', async () => {
    const wrapper = lightbox()
    await flushPromises()
    document.querySelector('[role=dialog] button').focus()
    arrow(document.activeElement)
    expect(wrapper.emitted('update:index')).toEqual([[1]])
  })

  it('a seta é de quem tem o foco: um campo fora da janela (outra janela por cima) não troca a imagem', async () => {
    const wrapper = lightbox()
    await flushPromises()
    const field = document.createElement('input')
    document.body.append(field)
    arrow(field)
    expect(wrapper.emitted('update:index')).toBeUndefined()
  })

  it('as ações recebem a imagem aberta e ficam acima de Abrir em nova aba', async () => {
    lightbox({ index: 1 }, { actions: '<template #actions="{ image, index }"><button type="button">Editar {{ image.name }} ({{ index }})</button></template>' })
    await flushPromises()
    const labels = [...document.querySelectorAll('[role=dialog] button, [role=dialog] a')].map((b) => b.textContent.trim())
    expect(labels).toContain('Editar segunda.png (1)')
    expect(labels.indexOf('Editar segunda.png (1)')).toBeLessThan(labels.indexOf('Abrir em nova aba'))
  })
})

describe('Lightbox: fechar', () => {
  it('clicar fora não fecha; o Esc fecha', async () => {
    const wrapper = lightbox()
    await flushPromises()
    await new Promise((resolve) => setTimeout(resolve, 10)) // o reka passa a ouvir o clique fora logo depois de abrir
    const outside = document.createElement('button')
    document.body.append(outside)
    outside.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
    outside.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    outside.focus()
    await flushPromises()
    expect(wrapper.emitted('update:index')).toBeUndefined()

    document.querySelector('[role=dialog]').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await flushPromises()
    expect(wrapper.emitted('update:index')).toEqual([[null]])
  })
})
