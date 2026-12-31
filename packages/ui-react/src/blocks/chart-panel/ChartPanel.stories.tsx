import { useState, type ComponentProps } from 'react'
import type { Meta, StoryObj } from '@storybook/react-vite'
import { ChartPanel, type ChartSeries } from '.'
import { reactDocs } from '../../lib/story'

const meta = {
  id: 'padrões-chartpanel',
  title: 'Outros formatos/ChartPanel',
  tags: ['preview'],
  component: ChartPanel,
  parameters: reactDocs('Gráfico com título, período e os estados de carregando, erro e vazio, sempre na mesma altura. Cores, letras e linhas vêm do tema e mudam com claro e escuro. "Ver como tabela" mostra os mesmos números, para o leitor de tela e para conferir. Zero é um valor; o que falta é `null`, e aparece como "Sem dado". No papel, sai claro, numa folha só, com traço ou trama em cada série. Instale o `chart.js` no projeto.'),
  args: { title: 'Cadastros por dia' },
} satisfies Meta<typeof ChartPanel>
export default meta
type Story = StoryObj<typeof meta>

const days = ['15/12', '16/12', '17/12', '18/12', '19/12', '20/12', '21/12']
const series: ChartSeries[] = [
  { name: 'Cadastro manual', data: [14, 10, 22, 18, 9, 4, 27] },
  { name: 'Importação', data: [0, 120, 0, 45, 0, 0, 80] },
]
const channels: ChartSeries[] = [
  { name: 'Site', data: [42, 38, 51, 47, 40, 22, 55] },
  { name: 'Aplicativo', data: [30, 34, 29, 41, 37, 18, 44] },
  { name: 'Telefone', data: [12, 9, 14, 11, 10, 3, 13] },
  { name: 'E-mail', data: [8, 11, 7, 9, 12, 2, 10] },
  { name: 'Presencial', data: [5, 4, 6, 7, 3, 1, 6] },
]

const steps = ['Projeto', 'Montagem', 'Treinamento de quem vai atender no primeiro dia', 'Contagem do estoque']
const deviation: ChartSeries[] = [{ name: 'Desvio', data: [0, 7, -3, null] }]

const render = (props: Partial<ComponentProps<typeof ChartPanel>> = {}, data = series): Story => ({
  render: function Render() {
    const [period, setPeriod] = useState(7)
    return <div className="max-w-3xl"><ChartPanel title="Cadastros por dia" unit="cadastros" period={period} onPeriodChange={setPeriod} categories={days} series={data} {...props} /></div>
  },
})

export const Linha: Story = render()
export const Area: Story = { name: 'Área', ...render({ type: 'area', description: 'Somente cadastros feitos pelo painel.' }, [series[0]]) }
export const Barras: Story = render({ type: 'bar', stacked: true })
export const CincoSeries: Story = { name: 'Cinco séries', ...render({ title: 'Pedidos por canal', unit: 'pedidos' }, channels) }
export const Carregando: Story = render({ loading: true })
export const Erro: Story = render({ error: 'Não foi possível carregar o gráfico. Tente de novo em instantes.' })
export const Vazio: Story = render({}, [])
export const Desvio: Story = {
  name: 'Deitado, com negativo, zero e ausente',
  render: () => <div className="max-w-3xl"><ChartPanel title="Desvio por etapa" type="bar" horizontal categoryLabel="Etapa" categories={steps} series={deviation} format={(value) => (value === null ? 'Sem previsão' : `${value} dias`)} summary="Desvio por etapa, em dias. Só a montagem atrasou, 7 dias." /></div>,
}
export const SemPeriodo: Story = {
  name: 'Sem escolha de período',
  render: () => <div className="max-w-3xl"><ChartPanel title="Cadastros por dia" unit="cadastros" categories={days} series={series} /></div>,
}
