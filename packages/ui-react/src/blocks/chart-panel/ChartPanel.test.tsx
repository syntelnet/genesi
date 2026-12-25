import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, waitFor } from '@testing-library/react'
import { ChartPanel } from '.'

// O jsdom não desenha em canvas: o Chart.js avisa no console e o teste confere o que fica fora dele
vi.spyOn(console, 'error').mockImplementation(() => {})

const chart = (props: Partial<React.ComponentProps<typeof ChartPanel>> = {}) =>
  render(<ChartPanel title="Cadastros por dia" unit="cadastros" categories={['15/12', '16/12']} series={[{ name: 'Manual', data: [1200, 34] }, { name: 'Importação', data: [0, 5] }]} {...props} />)

describe('ChartPanel', () => {
  it('resume os totais de cada série para o leitor de tela, com a unidade', async () => {
    const { container } = chart()
    await waitFor(() => expect(container.querySelector('.sr-only')!.textContent).toBe('Total no período: Manual: 1.234 cadastros; Importação: 5 cadastros. Use "Ver como tabela" para ler cada valor.'))
    expect(container.querySelector('canvas')!.getAttribute('aria-hidden')).toBe('true')
  })

  it('"Ver como tabela" mostra cada valor por período', () => {
    const { container } = chart()
    fireEvent.click(container.querySelector('footer button')!)
    const rows = [...container.querySelectorAll('tbody tr')].map((row) => [...row.querySelectorAll('th, td')].map((cell) => cell.textContent))
    expect(rows).toEqual([['15/12', '1.200', '0'], ['16/12', '34', '5']])
    expect(container.querySelector('footer button')!.getAttribute('aria-pressed')).toBe('true')
  })

  it('sem valores, mostra o vazio e esconde a troca para tabela', () => {
    const { container } = chart({ series: [{ name: 'Manual', data: [0, 0] }] })
    expect(container.textContent).toContain('Nenhum registro no período.')
    expect(container.querySelector('footer')).toBeNull()
  })

  it('no erro, avisa e pede para tentar de novo', () => {
    const onRetry = vi.fn()
    const { container } = chart({ error: 'Não foi possível carregar o gráfico.', onRetry })
    expect(container.querySelector('[role="alert"]')!.textContent).toContain('Não foi possível carregar o gráfico.')
    fireEvent.click(container.querySelector('[role="alert"] button')!)
    expect(onRetry).toHaveBeenCalledOnce()
  })

  it('o nível do título segue headingLevel', () => {
    expect(chart({ headingLevel: 3 }).container.querySelector('h3')!.textContent).toBe('Cadastros por dia')
  })
})
