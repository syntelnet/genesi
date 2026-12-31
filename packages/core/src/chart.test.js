import { describe, expect, it } from 'vitest'
import { chartConfig, chartValue, hasData, paperSize, seriesTotal, wrapLabel } from './chart.js'

const theme = { '--foreground': '1 1 1', '--card': '255 255 255', '--border': '200 200 200', '--border-strong': '90 90 90', '--chart-1': ' 10 20 30', '--chart-2': '40 50 60' }
const config = (options = {}) => chartConfig({ categories: ['a', 'b', 'c'], series: [{ name: 'X', data: [1, 2, 3] }, { name: 'Y', data: [3, 2, 1] }], format: (value) => (value === null ? 'falta' : `${value} un`), number: String, read: (name) => theme[name] ?? '', font: 'Arial', ...options })

describe('o que é valor', () => {
  it('zero, negativo e número em texto são; vazio, nulo e texto não', () => {
    expect([0, -2, '3', null, undefined, '', 'x', NaN].map(chartValue)).toEqual([0, -2, 3, null, null, null, null, null])
  })
  it('há dado quando algum ponto tem valor, mesmo zero', () => {
    expect([[], [{ data: [] }], [{}], [{ data: [null] }], [{ data: [null, 0] }]].map(hasData)).toEqual([false, false, false, false, true])
  })
  it('o total ignora o que falta', () => expect(seriesTotal({ data: [2, null, -5] })).toBe(-3))
})

describe('nome comprido', () => {
  it('quebra entre palavras e corta com reticências só depois da última linha', () => {
    expect(wrapLabel('Contagem do estoque', 12)).toEqual(['Contagem do', 'estoque'])
    expect(wrapLabel('um dois, três quatro', 5, 2)).toEqual(['um', 'dois…'])
  })
})

describe('configuração', () => {
  it('fora de um escopo, as séries são como sempre: só a cor, linha lisa e sem ponto', () => {
    const [first, second] = config().data.datasets
    expect([first.borderColor, second.borderColor, first.borderDash, second.pointStyle]).toEqual(['rgb(10 20 30 / 1)', 'rgb(40 50 60 / 1)', undefined, undefined])
    expect(first.pointRadius({ dataIndex: 1 })).toBe(0)
  })
  it('marcadas, e sempre no papel, as séries têm traço e ponto próprios', () => {
    for (const options of [{ marked: true }, { paper: true }]) {
      const { data, options: { plugins } } = config(options)
      expect(new Set(data.datasets.map(({ borderDash, pointStyle }) => `${borderDash} ${pointStyle}`)).size).toBe(2)
      expect(plugins.legend.labels.usePointStyle).toBe(true)
    }
  })
  it('um valor sozinho entre dois que faltam ganha o ponto', () => {
    const [line] = config({ series: [{ name: 'X', data: [null, 4] }] }).data.datasets
    expect([line.data, line.pointRadius({ dataIndex: 1 }), line.pointRadius({ dataIndex: 0 })]).toEqual([[null, 4, null], 3, 0])
  })
  it('identidade sem cores de gráfico: vale a do texto', () => {
    expect(config({ series: [1, 2, 3].map((n) => ({ name: `${n}`, data: [n] })) }).data.datasets[2].borderColor).toBe('rgb(1 1 1 / 1)')
  })
  it('no papel, tamanho fixo e sem animação', () => {
    expect(config({ paper: true }).options).toMatchObject({ responsive: false, animation: false })
    expect(config().options).toMatchObject({ animation: { duration: 250 } })
  })
  it('no papel, o desenho cabe numa folha: o navegador não divide um canvas entre duas', () => {
    expect([280, 1920].map(paperSize)).toEqual([{ width: 640, height: 280 }, { width: 640, height: 820 }])
  })
  it('com muitas barras, cada nome fica com as linhas que cabem', () => {
    const categories = Array.from({ length: 40 }, () => 'Treinamento da equipe de atendimento no turno da noite')
    const lines = (height) => config({ horizontal: true, height, categories }).options.scales.y.ticks.callback(0, 0).length
    expect([lines(1920), lines(820)]).toEqual([3, 1])
  })
  it('com negativo, a linha do zero se destaca', () => {
    const { grid } = config({ series: [{ name: 'X', data: [-1, 1] }] }).options.scales.y
    expect([0, 1].map((value) => grid.color({ tick: { value } }))).toEqual(['rgb(90 90 90 / 1)', 'rgb(200 200 200 / 1)'])
  })
  it('deitado, todo nome aparece e cada valor é escrito: o zero e o que falta se distinguem', () => {
    const { options, plugins: [labels] } = config({ horizontal: true, series: [{ name: 'X', data: [4, 0, null] }] })
    expect([options.indexAxis, options.scales.y.ticks.autoSkip]).toEqual(['y', false])
    const written = []
    labels.afterDatasetsDraw({ ctx: { save() {}, restore() {}, fillText: (text) => written.push(text) }, scales: { x: { getPixelForValue: Number }, y: { getPixelForValue: Number } } })
    expect(written).toEqual(['4 un', '0 un', 'falta'])
  })
})
