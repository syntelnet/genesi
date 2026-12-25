import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { PATHS, TRACKS } from '@syntelnet/brand/brain-red'
import BrainRed from './BrainRed.vue'

const mounted = []
const brainRed = (props = {}) => {
  const wrapper = mount(BrainRed, { props: { size: 48, ...props } })
  mounted.push(wrapper)
  return wrapper
}

afterEach(() => mounted.splice(0).forEach((wrapper) => wrapper.unmount()))

describe('BrainRed', () => {
  it('desenha o símbolo e as trilhas, fora da leitura de tela', () => {
    const wrapper = brainRed()
    expect(wrapper.attributes('aria-hidden')).toBe('true')
    const [circuits, logo] = wrapper.findAll('svg')
    expect(logo.findAll(':scope > path')).toHaveLength(PATHS.length)
    expect(circuits.findAll(':scope > path')).toHaveLength(TRACKS.length)
    expect(circuits.findAll('g')).toHaveLength(TRACKS.length)
  })

  it('parado, não tem luz, faísca nem relógio', () => {
    const frame = vi.spyOn(window, 'requestAnimationFrame')
    const wrapper = brainRed({ animated: false })
    expect(wrapper.find('clipPath').exists()).toBe(false)
    expect(wrapper.findAll('g')).toHaveLength(0)
    expect(frame).not.toHaveBeenCalled()
  })

  it('a caixa dos circuitos acompanha o tamanho do símbolo', () => {
    const wrapper = brainRed({ size: 18 })
    expect(wrapper.attributes('style')).toContain('width: 72px')
  })

  it('dois símbolos na página não dividem degradê nem recorte', () => {
    const wrapper = mount({ components: { BrainRed }, template: '<BrainRed :size="24" /><BrainRed :size="24" />' })
    mounted.push(wrapper)
    const ids = wrapper.findAll('radialGradient').map((gradient) => gradient.attributes('id'))
    expect(new Set(ids).size).toBe(2)
  })

  it('em apps separados, cores diferentes não dividem o degradê', () => {
    const ids = [brainRed(), brainRed({ circuitColor: '#960018' })].map((wrapper) => wrapper.find('radialGradient').attributes('id'))
    expect(ids[0]).not.toBe(ids[1])
  })

  it('para o relógio ao sair da página', () => {
    const cancel = vi.spyOn(window, 'cancelAnimationFrame')
    brainRed()
    mounted.pop().unmount()
    expect(cancel).toHaveBeenCalled()
  })
})
