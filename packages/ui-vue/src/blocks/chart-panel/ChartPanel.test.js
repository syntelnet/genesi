import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import ChartPanel from './ChartPanel.vue'

// O jsdom não desenha em canvas: o Chart.js avisa no console e o teste confere o que fica fora dele
vi.spyOn(console, 'error').mockImplementation(() => {})

const mounted = []
const chart = (props = {}) => {
  const wrapper = mount(ChartPanel, {
    attachTo: document.body,
    props: {
      title: 'Cadastros por dia',
      unit: 'cadastros',
      categories: ['15/12', '16/12'],
      series: [{ name: 'Manual', data: [1200, 34] }, { name: 'Importação', data: [0, 5] }],
      ...props,
    },
  })
  mounted.push(wrapper)
  return wrapper
}
afterEach(() => mounted.splice(0).forEach((wrapper) => wrapper.unmount()))

describe('ChartPanel', () => {
  it('resume os totais de cada série para o leitor de tela, com a unidade', async () => {
    const wrapper = chart()
    await flushPromises()
    expect(wrapper.find('.sr-only').text()).toBe('Total no período: Manual: 1.234 cadastros; Importação: 5 cadastros. Use "Ver como tabela" para ler cada valor.')
    expect(wrapper.find('canvas').attributes('aria-hidden')).toBe('true')
  })

  it('"Ver como tabela" mostra cada valor por período', async () => {
    const wrapper = chart()
    await wrapper.find('footer button').trigger('click')
    const rows = wrapper.findAll('tbody tr').map((row) => row.findAll('th, td').map((cell) => cell.text()))
    expect(rows).toEqual([['15/12', '1.200', '0'], ['16/12', '34', '5']])
    expect(wrapper.find('footer button').attributes('aria-pressed')).toBe('true')
  })

  it('sem valores, mostra o vazio e esconde a troca para tabela', () => {
    const wrapper = chart({ series: [{ name: 'Manual', data: [0, 0] }] })
    expect(wrapper.text()).toContain('Nenhum registro no período.')
    expect(wrapper.find('footer').exists()).toBe(false)
  })

  it('no erro, avisa e pede para tentar de novo', async () => {
    const wrapper = chart({ error: 'Não foi possível carregar o gráfico.' })
    expect(wrapper.find('[role="alert"]').text()).toContain('Não foi possível carregar o gráfico.')
    await wrapper.find('[role="alert"] button').trigger('click')
    expect(wrapper.emitted('retry')).toHaveLength(1)
  })

  it('o nível do título segue headingLevel', () => {
    expect(chart({ headingLevel: 3 }).find('h3').text()).toBe('Cadastros por dia')
  })
})
