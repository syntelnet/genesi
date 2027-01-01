// O que é desenhado, com um Chart.js que só anota: na troca de tema do escopo, no papel e na volta à tela
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { render } from '@testing-library/react'
import { GenesiScope } from '../../scope'
import { ChartPanel } from '.'

type Drawn = { config: any; size: number[]; destroyed?: boolean }
const drawn = vi.hoisted((): Drawn[] => [])
vi.mock('chart.js', () => {
  class Chart {
    destroyed?: boolean
    static register() {}
    constructor(canvas: HTMLCanvasElement, config: unknown) { Object.assign(this, { config, size: [canvas.width, canvas.height] }); drawn.push(this as unknown as Drawn) }
    destroy() { this.destroyed = true }
  }
  return { Chart, ...Object.fromEntries(['BarController', 'BarElement', 'CategoryScale', 'Filler', 'Legend', 'LinearScale', 'LineController', 'LineElement', 'PointElement', 'Tooltip'].map((name) => [name, {}])) }
})

const listeners = new Set<(event: { matches: boolean }) => void>()
const print = (matches: boolean) => listeners.forEach((listen) => listen({ matches }))
const last = () => drawn.at(-1)!
const series = [{ name: 'A', data: [1, null] }, { name: 'B', data: [0, 2] }]
const chart = (height = 280) => <ChartPanel title="Peças" categories={['a', 'b']} series={series} height={height} />
const scoped = (mode: 'light' | 'dark') => <GenesiScope identity={{ name: 'norte' }} mode={mode}>{chart()}</GenesiScope>

beforeEach(() => {
  drawn.length = 0
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener: (_: string, listen: () => void) => listeners.add(listen), removeEventListener: (_: string, listen: () => void) => listeners.delete(listen) }))
})
afterEach(() => { vi.unstubAllGlobals(); for (const name of ['genesiMode', 'genesiScope']) delete document.documentElement.dataset[name] })

it('no papel, redesenha parado e na medida da folha; de volta à tela, como antes', () => {
  render(chart())
  expect(last().config.options.animation).toBeTruthy()
  expect(last().config.data.datasets[1].borderDash).toEqual([6, 4])
  print(true)
  expect([last().config.options.responsive, last().config.options.animation, ...last().size]).toEqual([false, false, 640, 280])
  expect(last().config.data.datasets[1].borderDash).toEqual([6, 4])
  print(false)
  expect(last().config.options.responsive).toBeUndefined()
  expect(drawn.map((item) => Boolean(item.destroyed))).toEqual([true, true, false])
})
it('mais alto que a folha, encolhe para caber numa só, e o CSS já guarda essa proporção', () => {
  render(chart(1920))
  expect(document.querySelector('canvas')!.style.aspectRatio).toBe('640 / 820')
  print(true)
  expect(last().size).toEqual([640, 820])
})
it('o tema do escopo muda e o gráfico se redesenha, com a marca de cada série', () => {
  const { rerender } = render(scoped('light'))
  const before = drawn.length
  expect(last().config.data.datasets.map((item: { pointStyle: string }) => item.pointStyle)).toEqual(['circle', 'rect'])
  rerender(scoped('dark'))
  expect(drawn.length).toBe(before + 1)
})
it('o modo ou a identidade da página muda, no <html>, e o gráfico se redesenha', async () => {
  render(chart())
  const before = drawn.length
  document.documentElement.dataset.genesiMode = 'dark'
  await vi.waitFor(() => expect(drawn.length).toBe(before + 1))
  document.documentElement.dataset.genesiScope = 'sul'
  await vi.waitFor(() => expect(drawn.length).toBe(before + 2))
})
it('ao sair, não fica escutando o papel nem deixa gráfico aberto', () => {
  const { unmount } = render(chart())
  expect(listeners.size).toBe(1)
  unmount()
  expect([listeners.size, drawn.every((item) => item.destroyed)]).toEqual([0, true])
})
it('a fonte que chega depois do desenho faz o gráfico se redesenhar, sem repetir a animação; outra fonte, não', () => {
  const fonts = new EventTarget()
  Object.defineProperty(document, 'fonts', { value: fonts, configurable: true })
  const arrive = (family: string) => fonts.dispatchEvent(Object.assign(new Event('loadingdone'), { fontfaces: [{ family }] }))
  document.body.style.fontFamily = '"Inter Variable", sans-serif'
  const { unmount } = render(chart())
  const before = drawn.length
  arrive('Outra')
  expect(drawn.length).toBe(before)
  arrive('"Inter Variable"')
  expect([drawn.length, last().config.options.animation]).toEqual([before + 1, false])
  unmount()
  arrive('"Inter Variable"')
  expect(drawn.length).toBe(before + 1)
  document.body.style.fontFamily = ''
  delete (document as { fonts?: unknown }).fonts
})
