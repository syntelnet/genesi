import { ref } from 'vue'
import { ChartPanel } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Para acompanhar números: linha para a evolução no tempo, barras para comparar categorias (`horizontal` para nome comprido), `stacked` para as partes de um total. Até cinco séries, nas cores `chart-1` a `chart-5`, sempre nessa ordem.',
  avoid: 'Para um número só, `Metric`. Para comparar posições, `RankingList`. Para mais de cinco séries, agrupe as menores em "Outros" ou divida em dois gráficos: o desenho mostra as cinco primeiras e avisa quais ficaram só na tabela. Nunca dois eixos de escala diferente no mesmo gráfico.',
  keyboard: [
    ['Tab', 'Passa pela escolha do período e por "Ver como tabela"'],
    ['Enter', 'Troca entre gráfico e tabela'],
  ],
  content: 'O título diz o que é contado e por quê (**Cadastros por dia**); a unidade (`unit`) vai no plural e aparece na dica e no resumo para o leitor de tela. Sem número em cada ponto: a dica e a tabela mostram os valores. Zero é um valor; o que falta é `null`, e aparece como "Sem dado". Para saldo, taxa ou desvio, escreva `summary`: a soma das séries não diz nada.',
}

export default {
  id: 'padrões-chartpanel',
  title: 'Outros formatos/ChartPanel',
  tags: ['preview'],
  component: ChartPanel,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Gráfico com título, período e os estados de carregando, erro e vazio, sempre na mesma altura. Cores, letras e linhas vêm do tema e mudam com claro e escuro; nenhuma série usa cor de situação. "Ver como tabela" mostra os mesmos números, para o leitor de tela e para conferir. No papel, sai claro, numa folha só, com traço ou trama em cada série. Instale o `chart.js` no projeto.',
      },
    },
  },
}

const days = ['15/12', '16/12', '17/12', '18/12', '19/12', '20/12', '21/12']
const series = [
  { name: 'Cadastro manual', data: [14, 10, 22, 18, 9, 4, 27] },
  { name: 'Importação', data: [0, 120, 0, 45, 0, 0, 80] },
]
const channels = [
  { name: 'Site', data: [42, 38, 51, 47, 40, 22, 55] },
  { name: 'Aplicativo', data: [30, 34, 29, 41, 37, 18, 44] },
  { name: 'Telefone', data: [12, 9, 14, 11, 10, 3, 13] },
  { name: 'E-mail', data: [8, 11, 7, 9, 12, 2, 10] },
  { name: 'Presencial', data: [5, 4, 6, 7, 3, 1, 6] },
]

const steps = ['Projeto', 'Montagem', 'Treinamento de quem vai atender no primeiro dia', 'Contagem do estoque']
const deviation = [{ name: 'Desvio', data: [0, 7, -3, null] }]

const render = (props, data = 'series', title = 'title="Cadastros por dia" unit="cadastros"') => () => ({
  components: { ChartPanel },
  setup: () => ({ period: ref(7), days, series, channels }),
  template: `<div class="max-w-3xl"><ChartPanel ${title} v-model:period="period" :categories="days" :series="${data}" ${props} /></div>`,
})

export const Linha = { render: render('') }
export const Area = { name: 'Área', render: render('type="area" description="Somente cadastros feitos pelo painel."', '[series[0]]') }
export const Barras = { render: render('type="bar" stacked') }
export const CincoSeries = { name: 'Cinco séries', render: render('', 'channels', 'title="Pedidos por canal" unit="pedidos"') }
export const Carregando = { render: render('loading') }
export const Erro = { render: render('error="Não foi possível carregar o gráfico. Tente de novo em instantes."') }
export const Vazio = { render: render('', '[]') }
export const Desvio = {
  name: 'Deitado, com negativo, zero e ausente',
  render: () => ({
    components: { ChartPanel },
    setup: () => ({ steps, deviation, days: (value) => (value === null ? 'Sem previsão' : `${value} dias`) }),
    template: '<div class="max-w-3xl"><ChartPanel title="Desvio por etapa" type="bar" horizontal category-label="Etapa" :categories="steps" :series="deviation" :format="days" summary="Desvio por etapa, em dias. Só a montagem atrasou, 7 dias." /></div>',
  }),
}
export const SemPeriodo = {
  name: 'Sem escolha de período',
  render: () => ({
    components: { ChartPanel },
    setup: () => ({ days, series }),
    template: '<div class="max-w-3xl"><ChartPanel title="Cadastros por dia" unit="cadastros" :categories="days" :series="series" /></div>',
  }),
}
