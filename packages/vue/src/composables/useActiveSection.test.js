import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { useActiveSection } from './useActiveSection.js'

// Seções de 600 px empilhadas; a rolagem da janela desloca o topo de cada uma
const ids = ['intro', 'method', 'end']
let scroll = 0
const place = () => ids.forEach((id, index) => {
  document.getElementById(id).getBoundingClientRect = () => ({ top: index * 600 - scroll })
})
const scrollTo = async (y) => {
  scroll = y
  window.scrollY = y
  place()
  window.dispatchEvent(new Event('scroll'))
  await vi.runAllTimersAsync()
  await nextTick()
}

const Probe = defineComponent({
  props: { offset: { type: Number, default: 0 } },
  setup(props) {
    const active = useActiveSection(ids, { offset: props.offset })
    return () => h('p', { 'data-active': active.value ?? '' })
  },
})

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('requestAnimationFrame', (fn) => setTimeout(fn, 16))
  document.body.innerHTML = ids.map((id) => `<section id="${id}"></section>`).join('')
  Object.defineProperty(document.documentElement, 'scrollHeight', { configurable: true, value: 3000 })
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: 800 })
  scroll = 0
  window.scrollY = 0
  place()
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('useActiveSection', () => {
  it('marca a seção cujo início passou da linha do offset', async () => {
    const wrapper = mount(Probe, { props: { offset: 100 } })
    await nextTick()
    expect(wrapper.find('p').attributes('data-active')).toBe('intro')
    await scrollTo(550)
    expect(wrapper.find('p').attributes('data-active')).toBe('method')
    await scrollTo(400)
    expect(wrapper.find('p').attributes('data-active')).toBe('intro')
  })

  it('antes da primeira seção não marca nenhuma', async () => {
    document.getElementById('intro').getBoundingClientRect = () => ({ top: 300 })
    const wrapper = mount(Probe)
    expect(wrapper.find('p').attributes('data-active')).toBe('')
  })

  it('no fim da página vale a última, mesmo curta', async () => {
    // A última começa a 1500 px e a página acaba a 2000: ela nunca chega ao alto
    Object.defineProperty(document.documentElement, 'scrollHeight', { configurable: true, value: 2000 })
    const wrapper = mount(Probe)
    const tops = { intro: 0, method: 600, end: 1500 }
    const at = async (y) => {
      await scrollTo(y)
      ids.forEach((id) => { document.getElementById(id).getBoundingClientRect = () => ({ top: tops[id] - y }) })
      window.dispatchEvent(new Event('scroll'))
      await vi.runAllTimersAsync()
    }
    await at(1000)
    expect(wrapper.find('p').attributes('data-active')).toBe('method')
    await at(1200)
    expect(wrapper.find('p').attributes('data-active')).toBe('end')
  })
})
