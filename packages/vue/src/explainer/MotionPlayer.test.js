import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import MotionPlayer from './MotionPlayer.vue'

const captions = [
  { start: 0, end: 3, text: 'Primeira legenda.' },
  { start: 3, end: 6, text: 'Segunda legenda.' },
]
const chapters = [{ label: 'Início', start: 0 }, { label: 'Fim', start: 3 }]
const mounted = []
const player = (props = {}) => {
  const wrapper = mount(MotionPlayer, {
    attachTo: document.body,
    props: { duration: 6, captions, chapters, label: 'Exemplo', autoplay: false, ...props },
    slots: { default: '<template #default="{ time }"><p data-scene>{{ time.toFixed(1) }}</p></template>' },
  })
  mounted.push(wrapper)
  return wrapper
}
const key = async (wrapper, name) => {
  await wrapper.trigger('keydown', { key: name })
  await nextTick()
}

afterEach(() => mounted.splice(0).forEach((wrapper) => wrapper.unmount()))

describe('MotionPlayer', () => {
  it('é um vídeo com nome, parado no início, e a legenda vai também ao leitor de tela', () => {
    const wrapper = player()
    expect(wrapper.attributes('aria-roledescription')).toBe('vídeo')
    expect(wrapper.attributes('aria-label')).toBe('Exemplo')
    expect(wrapper.find('[data-scene]').text()).toBe('0.0')
    expect(wrapper.find('[aria-live]').text()).toBe('Primeira legenda.')
    expect(wrapper.find('[aria-live]').attributes('aria-live')).toBe('polite')
  })

  it('a cena é só ilustração: fora do leitor de tela e sem foco', () => {
    const scene = player().find('[data-scene]').element.parentElement
    expect(scene.getAttribute('aria-hidden')).toBe('true')
    expect(scene.hasAttribute('inert')).toBe(true)
  })

  it('Page Down vai ao próximo capítulo, com a legenda dele; as setas andam 5 s', async () => {
    const wrapper = player()
    await key(wrapper, 'PageDown')
    expect(wrapper.find('[data-scene]').text()).toBe('3.0')
    expect(wrapper.find('[aria-live]').text()).toBe('Segunda legenda.')
    await key(wrapper, 'ArrowLeft')
    expect(wrapper.find('[data-scene]').text()).toBe('0.0')
    await key(wrapper, 'ArrowRight')
    expect(wrapper.find('[data-scene]').text()).toBe('5.0')
  })

  it('a barra de tempo diz o tempo e o capítulo', async () => {
    const wrapper = player()
    await key(wrapper, 'End')
    const slider = wrapper.find('[role="slider"]')
    expect(slider.attributes('aria-valuetext')).toBe('0:06 de 0:06, Fim')
  })

  it('com narração, a legenda não se repete ao leitor de tela; C esconde a legenda', async () => {
    const wrapper = player({ audio: [{ src: '/fala.webm', type: 'audio/webm; codecs=opus' }] })
    expect(wrapper.find('audio source').attributes('src')).toBe('/fala.webm')
    expect(wrapper.find('[aria-live]').attributes('aria-live')).toBe('off')
    expect(wrapper.text()).toContain('Primeira legenda.')
    await key(wrapper, 'c')
    expect(wrapper.find('p.max-w-\\[46rem\\]').exists()).toBe(false)
  })

  it('closable mostra o X, que avisa a janela', async () => {
    const wrapper = player({ closable: true })
    await wrapper.find('button[aria-label="Fechar"]').trigger('click')
    expect(wrapper.emitted('close')).toHaveLength(1)
  })
})
