import { Pencil, Plus } from 'lucide-react'
import { PageHeader } from '.'
import { StatusIndicator } from '../status-indicator'
import { Tag } from '../tag'
import { Button } from '../../components/button'
import { reactDocs } from '../../lib/story'

export default { id: 'padrões-pageheader', title: 'Componentes/Estrutura/PageHeader', tags: ['stable'], component: PageHeader, parameters: reactDocs('Abertura da tela, logo abaixo do cabeçalho: explicação, etiquetas e ações.') }

export const Detalhe = {
  render: () => (
    <PageHeader
      description="Criado em 21/12/2026 por Maria Souza."
      meta={<><StatusIndicator status="success">Ativo</StatusIndicator><Tag>Principal</Tag></>}
      actions={<><Button variant="outline">Desativar</Button><Button><Pencil /> Editar projeto</Button></>}
    />
  ),
}

export const Lista = {
  render: () => <PageHeader description="Categorias organizam os documentos. A ordem aqui é a ordem do menu." actions={<Button><Plus /> Nova categoria</Button>} />,
}

export const SemLinha = {
  name: 'Sem linha',
  render: () => (
    <div className="grid gap-6">
      <PageHeader divider={false} description="Aberta por Ana Lima em 21/12/2026 às 10:32." actions={<Button variant="outline"><Pencil /> Editar</Button>} />
      <div className="border border-border bg-card px-4 py-3 text-sm text-muted-foreground">Faixa de resumo</div>
    </div>
  ),
}
