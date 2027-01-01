// O que é desenhado, com um Chart.js que só anota: na troca de tema do escopo, no papel e na volta à tela
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { h, reactive } from 'vue'
import { GenesiScope } from '../../scope'
import ChartPanel from './ChartPanel.vue'

const drawn = vi.hoisted(() => [])
vi.mock('chart.js', () => {
  class Chart {
    static register() {}
    constructor(canvas, config) { Object.assign(this, { config, size: [canvas.width, canvas.height] }); drawn.push(this) }
    destroy() { this.destroyed = true }
  }
  return { Chart, ...Object.fromEntries(['BarController', 'BarElement', 'CategoryScale', 'Filler', 'Legend', 'LinearScale', 'LineController', 'LineElement', 'PointElement', 'Tooltip'].map((name) => [name, {}])) }
})

const listeners = new Set()
const print = (matches) => listeners.forEach((listen) => listen({ matches }))
const last = () => drawn.at(-1)
const props = reactive({ mode: 'light', height: 280 })
const series = [{ name: 'A', data: [1, null] }, { name: 'B', data: [0, 2] }]
let mounted
const show = async (scoped) => {
  const chart = () => h(ChartPanel, { title: 'Peças', categories: ['a', 'b'], series, height: props.height })
  mounted = mount({ render: () => (scoped ? h(GenesiScope, { identity: { name: 'norte' }, mode: props.mode }, chart) : chart()) }, { attachTo: document.body })
  await flushPromises()
}
beforeEach(() => {
  drawn.length = 0
  Object.assign(props, { mode: 'light', height: 280 })
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: (_, listen) => listeners.add(listen), removeEventListener: (_, listen) => listeners.delete(listen) }))
})
afterEach(() => { mounted?.unmount(); vi.unstubAllGlobals(); for (const name of ['genesiMode', 'genesiScope']) delete document.documentElement.dataset[name] })

it('no papel, redesenha parado e na medida da folha; de volta à tela, como antes', async () => {
  await show()
  expect(last().config.options.animation).toBeTruthy()
  expect(last().config.data.datasets[1].borderDash).toEqual([6, 4])
  print(true)
  expect([last().config.options.responsive, last().config.options.animation, ...last().size]).toEqual([false, false, 640, 280])
  expect(last().config.data.datasets[1].borderDash).toEqual([6, 4])
  print(false)
  expect(last().config.options.responsive).toBeUndefined()
  expect(drawn.map((chart) => Boolean(chart.destroyed))).toEqual([true, true, false])
})
it('mais alto que a folha, encolhe para caber numa só, e o CSS já guarda essa proporção', async () => {
  props.height = 1920
  await show()
  expect(document.querySelector('canvas').style.aspectRatio).toBe('640 / 820')
  print(true)
  expect(last().size).toEqual([640, 820])
})
it('o tema do escopo muda e o gráfico se redesenha, com a marca de cada série', async () => {
  await show(true)
  const before = drawn.length
  expect(last().config.data.datasets.map(({ pointStyle }) => pointStyle)).toEqual(['circle', 'rect'])
  props.mode = 'dark'
  await flushPromises()
  expect(drawn.length).toBe(before + 1)
})
it('o modo ou a identidade da página muda, no <html>, e o gráfico se redesenha', async () => {
  await show()
  const before = drawn.length
  document.documentElement.dataset.genesiMode = 'dark'
  await vi.waitFor(() => expect(drawn.length).toBe(before + 1))
  document.documentElement.dataset.genesiScope = 'sul'
  await vi.waitFor(() => expect(drawn.length).toBe(before + 2))
})
it('ao sair, não fica escutando o papel nem deixa gráfico aberto', async () => {
  await show()
  expect(listeners.size).toBe(1)
  mounted.unmount()
  mounted = undefined
  expect([listeners.size, drawn.every((chart) => chart.destroyed)]).toEqual([0, true])
})
it('a fonte que chega depois do desenho faz o gráfico se redesenhar, sem repetir a animação; outra fonte, não', async () => {
  const fonts = new EventTarget()
  Object.defineProperty(document, 'fonts', { value: fonts, configurable: true })
  const arrive = (family) => fonts.dispatchEvent(Object.assign(new Event('loadingdone'), { fontfaces: [{ family }] }))
  document.body.style.fontFamily = '"Inter Variable", sans-serif'
  await show()
  const before = drawn.length
  arrive('Outra')
  expect(drawn.length).toBe(before)
  arrive('"Inter Variable"')
  expect([drawn.length, last().config.options.animation]).toEqual([before + 1, false])
  mounted.unmount()
  arrive('"Inter Variable"')
  expect(drawn.length).toBe(before + 1)
  mounted = null
  document.body.style.fontFamily = ''
  delete document.fonts
})
