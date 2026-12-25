import { PrintButton } from '@syntelnet/ui-vue/print-button'
import { TextLink } from '@syntelnet/ui-vue/text-link'
import { Notice } from '@syntelnet/ui-vue/notice'
import { Metric } from '@syntelnet/ui-vue/metric'
import { MetricGroup } from '@syntelnet/ui-vue/metric-group'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@syntelnet/ui-vue/table'

export default {
  // Exemplos da página Fundamentos/Impressão (Impressao.mdx); não aparecem sozinhos no menu
  title: 'Interno/Fundamentos/Impressão',
  tags: ['!autodocs', '!dev'],
}

const metrics = [
  { label: 'Pedidos no mês', value: 1284, delta: 6.2, deltaLabel: 'em relação ao mês anterior' },
  { label: 'Prazo médio', value: '2,4 dias' },
  { label: 'Devoluções', value: 18, delta: -12, inverse: true, deltaLabel: 'em relação ao mês anterior' },
]

const rows = [
  ['Norte', 212, '2,9 dias'],
  ['Nordeste', 301, '2,6 dias'],
  ['Centro-Oeste', 168, '2,1 dias'],
  ['Sudeste', 436, '2,0 dias'],
  ['Sul', 167, '2,3 dias'],
]

// Relatório que sai igual no papel: o botão some, o link mostra o endereço, nada se parte ao meio
export const Relatorio = {
  render: () => ({
    components: { PrintButton, TextLink, Notice, Metric, MetricGroup, Table, TableBody, TableCell, TableHead, TableHeader, TableRow },
    setup: () => ({ metrics, rows }),
    template: `
      <article class="max-w-3xl space-y-6">
        <header class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 class="font-heading text-2xl font-semibold">Pedidos de março</h2>
            <p class="text-sm text-muted-foreground">Acme Co. · fechado em 31 de março</p>
          </div>
          <PrintButton />
        </header>
        <MetricGroup :columns="3">
          <Metric v-for="metric in metrics" :key="metric.label" v-bind="metric" />
        </MetricGroup>
        <Notice status="warning" title="Prazo maior no Norte">Duas transportadoras pararam por cinco dias no meio do mês.</Notice>
        <Table>
          <TableHeader>
            <TableRow><TableHead>Região</TableHead><TableHead class="text-right">Pedidos</TableHead><TableHead class="text-right">Prazo médio</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="[region, orders, time] in rows" :key="region">
              <TableCell>{{ region }}</TableCell><TableCell class="text-right tabular-nums">{{ orders }}</TableCell><TableCell class="text-right">{{ time }}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
        <p class="text-sm">Os números completos ficam em <TextLink href="https://example.com/relatorios/marco">example.com/relatorios/marco</TextLink>.</p>
      </article>`,
  }),
}
