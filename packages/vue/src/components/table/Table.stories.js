import { Table, TableBody, TableCaption, TableCell, TableEmpty, TableFooter, TableHead, TableHeader, TableRow } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Poucos dados prontos para ler: conferência de uma importação, documentos, um resumo em linhas e colunas.',
  avoid: 'Para lista com busca, filtros, ordem e muitas linhas, `DataTable` com `ListToolbar` e `Pagination`, que já traz cartões no celular.',
  content: 'Títulos de coluna curtos. Número alinhado à direita, com a unidade no título (**Valor (R$)**). Célula vazia com traço, nunca em branco.',
}

export default {
  id: 'componentes-table',
  title: 'Componentes/Dados/Table',
  tags: ['stable'],
  component: Table,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Tabela simples, para poucos dados prontos: conferência de uma importação, documentos, um resumo. Número alinhado à direita, com algarismos de mesma largura. `TableCaption` dá nome à tabela e aparece embaixo dela.',
      },
    },
  },
}

const components = { Table, TableBody, TableCaption, TableCell, TableEmpty, TableFooter, TableHead, TableHeader, TableRow }
const rows = [
  { line: 2, name: 'Ana Souza', email: 'ana@example.com', city: 'Belo Horizonte', ok: true },
  { line: 3, name: 'Bruno Lima', email: 'bruno@example.com', city: 'Contagem', ok: true },
  { line: 4, name: 'Carla Mendes', email: 'carla@exemplo', city: 'Betim', ok: false },
]

export const Conferencia = {
  name: 'Conferência de importação',
  render: () => ({
    components,
    setup: () => ({ rows }),
    template: `<div class="max-w-3xl"><Table>
      <TableCaption>Primeiras linhas do arquivo enviado</TableCaption>
      <TableHeader><TableRow><TableHead class="w-16 text-right">Linha</TableHead><TableHead>Nome</TableHead><TableHead>E-mail</TableHead><TableHead>Cidade</TableHead><TableHead>Conferência</TableHead></TableRow></TableHeader>
      <TableBody><TableRow v-for="row in rows" :key="row.line">
        <TableCell class="text-right tabular-nums text-muted-foreground">{{ row.line }}</TableCell><TableCell>{{ row.name }}</TableCell><TableCell class="whitespace-nowrap">{{ row.email }}</TableCell><TableCell>{{ row.city }}</TableCell>
        <TableCell :class="row.ok ? 'text-muted-foreground' : 'text-error'">{{ row.ok ? 'Pronta' : 'E-mail inválido' }}</TableCell>
      </TableRow></TableBody>
      <TableFooter><TableRow><TableCell colspan="4">Total</TableCell><TableCell>2 prontas, 1 com problema</TableCell></TableRow></TableFooter>
    </Table></div>`,
  }),
}
export const Vazia = {
  render: () => ({
    components,
    template: `<div class="max-w-3xl"><Table>
      <TableHeader><TableRow><TableHead>Documento</TableHead><TableHead>Enviado em</TableHead></TableRow></TableHeader>
      <TableBody><TableEmpty :colspan="2">Nenhum documento enviado.</TableEmpty></TableBody>
    </Table></div>`,
  }),
}
