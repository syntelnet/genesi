import { MapPin } from 'lucide-vue-next'
import Timeline from './Timeline.vue'
import { Tag } from '../tag'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Acontecimentos em ordem, cada um com período e descrição: experiência e formação num currículo, histórico de um pedido, marcos de um projeto.',
  avoid: 'Etapas de um fluxo que a pessoa percorre, `Stepper`. Mensagens trocadas, `MessageThread`. Lista sem datas, `DetailList`.',
  keyboard: [['Tab', 'Chega ao título, quando ele é um link']],
  content: 'Período no mesmo formato em todos os itens (**2022 – atual**, **mar. 2021 – dez. 2023**). Título diz o quê (cargo, marco); a linha de baixo, onde. Texto curto, alinhado à esquerda, nunca justificado.',
}

export default {
  id: 'padrões-timeline',
  title: 'Componentes/Dados/Timeline',
  tags: ['preview'],
  component: Timeline,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Linha do tempo: acontecimentos em ordem, com período, título, onde, texto e etiquetas. No computador e no papel, o período fica numa coluna à esquerda da linha; no celular, acima do título. `size="sm"` é a densidade de documento, para currículo e relatório. O slot `side` troca o que vai nessa coluna (cargo e período, por exemplo) e o `meta` põe algo ao lado do título, como o local. Cada item não se divide entre duas folhas na impressão, e o que ainda acontece tem a marca cheia.',
      },
    },
  },
  args: {
    label: 'Experiência',
    items: [
      {
        key: 'acme',
        title: 'Coordenadora de produto',
        subtitle: 'Acme Co.',
        place: 'São Paulo, SP',
        period: '2023 – atual',
        current: true,
        body: 'Coordena a equipe que cuida do portal do cliente: pesquisa, prioridades e entregas a cada duas semanas.',
        tags: ['Produto', 'Pesquisa', 'Indicadores'],
      },
      {
        key: 'norte',
        title: 'Analista de produto',
        subtitle: 'Norte Logística',
        place: 'Recife, PE',
        period: '2020 – 2023',
        body: ['Levou o rastreio de entregas para o celular.', 'Reduziu pela metade os chamados sobre prazo, com avisos a cada etapa.'],
        tags: ['Logística', 'Aplicativo'],
      },
      {
        key: 'vale',
        title: 'Estagiária de projetos',
        subtitle: 'Vale Engenharia',
        place: 'Belo Horizonte, MG',
        period: '2019 – 2020',
        body: 'Acompanhou cronogramas e relatórios de obra.',
      },
    ],
  },
}

export const Padrao = { name: 'Padrão' }
// Densidade de documento: espaços menores e texto em 12 px, para currículo e relatório
export const Compacta = { name: 'Compacta', args: { size: 'sm' } }
export const Empilhada = { name: 'Período acima do título', args: { layout: 'stacked' } }
export const Historico = {
  name: 'Histórico de um pedido',
  args: {
    label: 'Histórico do pedido',
    layout: 'stacked',
    items: [
      { key: 4, title: 'Saiu para entrega', period: '12/03 às 08:10', current: true },
      { key: 3, title: 'Chegou ao centro de distribuição', period: '11/03 às 19:42', place: 'Contagem, MG' },
      { key: 2, title: 'Pagamento aprovado', period: '10/03 às 14:05' },
      { key: 1, title: 'Pedido feito', period: '10/03 às 14:01', body: 'Três itens, com entrega em até cinco dias úteis.' },
    ],
  },
}
export const ComLink = {
  name: 'Com link no título',
  args: {
    label: 'Marcos do projeto',
    items: [
      { key: 'b', title: 'Lançamento da primeira fase', period: 'mar. 2027', href: '#fase-1', current: true },
      { key: 'a', title: 'Aprovação do escopo', period: 'jan. 2027', href: '#escopo' },
    ],
  },
}
// Slots: cargo e período na coluna ao lado (side), local numa etiqueta ao lado do título (meta)
export const CargoAoLado = {
  name: 'Cargo ao lado, local no título',
  render: (args) => ({
    components: { Timeline, Tag, MapPin },
    setup: () => ({ args, items: args.items.map(({ subtitle, place, title, ...item }) => ({ ...item, title: subtitle, role: title, location: place })) }),
    template: `
      <Timeline :items="items" :label="args.label">
        <template #side="{ item }">
          <p class="font-semibold leading-snug">{{ item.role }}</p>
          <Tag class="mt-1.5 uppercase">{{ item.period }}</Tag>
        </template>
        <template #meta="{ item }"><Tag><MapPin aria-hidden="true" />{{ item.location }}</Tag></template>
      </Timeline>`,
  }),
}

// No celular, o período sobe para cima do título
export const Celular = { globals: { viewport: { value: 'mobile', isRotated: false } } }
