import { Table, TableBody, TableCaption, TableCell, TableEmpty, TableFooter, TableHead, TableHeader, TableRow } from '.'
import { cn } from '../../lib/utils'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-table', title: 'Componentes/Dados/Table', tags: ['stable'], component: Table, parameters: reactDocs('Tabela simples, para poucos dados prontos: conferência de uma importação, documentos, um resumo.') }

const rows = [
  { line: 2, name: 'Ana Souza', email: 'ana@example.com', city: 'Belo Horizonte', ok: true },
  { line: 3, name: 'Bruno Lima', email: 'bruno@example.com', city: 'Contagem', ok: true },
  { line: 4, name: 'Carla Mendes', email: 'carla@exemplo', city: 'Betim', ok: false },
]

export const Conferencia = {
  name: 'Conferência de importação',
  render: () => (
    <div className="max-w-3xl"><Table>
      <TableCaption>Primeiras linhas do arquivo enviado</TableCaption>
      <TableHeader><TableRow><TableHead className="w-16 text-right">Linha</TableHead><TableHead>Nome</TableHead><TableHead>E-mail</TableHead><TableHead>Cidade</TableHead><TableHead>Conferência</TableHead></TableRow></TableHeader>
      <TableBody>{rows.map((row) => (
        <TableRow key={row.line}>
          <TableCell className="text-right tabular-nums text-muted-foreground">{row.line}</TableCell><TableCell>{row.name}</TableCell><TableCell className="whitespace-nowrap">{row.email}</TableCell><TableCell>{row.city}</TableCell>
          <TableCell className={cn(row.ok ? 'text-muted-foreground' : 'text-error')}>{row.ok ? 'Pronta' : 'E-mail inválido'}</TableCell>
        </TableRow>
      ))}</TableBody>
      <TableFooter><TableRow><TableCell colSpan={4}>Total</TableCell><TableCell>2 prontas, 1 com problema</TableCell></TableRow></TableFooter>
    </Table></div>
  ),
}

export const Vazia = {
  render: () => (
    <div className="max-w-3xl"><Table>
      <TableHeader><TableRow><TableHead>Documento</TableHead><TableHead>Enviado em</TableHead></TableRow></TableHeader>
      <TableBody><TableEmpty colSpan={2}>Nenhum documento enviado.</TableEmpty></TableBody>
    </Table></div>
  ),
}
