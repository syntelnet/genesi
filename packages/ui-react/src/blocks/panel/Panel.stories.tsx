import type { Meta, StoryObj } from '@storybook/react-vite'
import { MessagesSquare, Paperclip, UserRound } from 'lucide-react'
import { Panel } from '.'
import { DetailList } from '../detail-list'
import { Button } from '../../components/button'
import { reactDocs } from '../../lib/story'

const meta = {
  id: 'padrões-panel',
  title: 'Componentes/Estrutura/Panel',
  tags: ['stable'],
  component: Panel,
  parameters: reactDocs('Área de uma tela de detalhe com começo e fim claros: moldura fina, cabeçalho com título, ícone, contagem e ações, e rodapé opcional. `flush` tira o espaço interno, para listas de borda a borda; `fill` ocupa a altura que sobra e rola só o conteúdo.'),
  args: { title: 'Solicitante' },
} satisfies Meta<typeof Panel>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {
  name: 'Padrão',
  render: () => (
    <div className="max-w-sm"><Panel title="Solicitante" icon={UserRound}>
      <div className="grid gap-4"><div><p className="text-sm font-medium">Marta Oliveira</p><p className="text-xs text-muted-foreground">Vale Engenharia</p></div>
        <DetailList columns={1} items={[{ key: 'city', label: 'Cidade', value: 'Campinas (SP)' }, { key: 'requests', label: 'Solicitações', value: '3 abertas' }]} /></div>
    </Panel></div>
  ),
}

const files = ['contrato.pdf', 'tela-do-erro.png', 'contatos.xlsx']
export const ListaComContagem: Story = {
  name: 'Lista de borda a borda (flush)',
  render: () => (
    <div className="max-w-sm"><Panel title="Anexos" icon={Paperclip} count={files.length} flush>
      <ul className="divide-y divide-border">{files.map((file) => <li key={file}><a href="#" className="flex items-center gap-2 px-4 py-3 text-sm text-link hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"><Paperclip className="h-4 w-4 text-muted-foreground" />{file}</a></li>)}</ul>
    </Panel></div>
  ),
}

export const PreencheAColuna: Story = {
  name: 'Preenche a coluna (fill)',
  render: () => (
    <div className="flex h-96 max-w-sm flex-col gap-4 bg-page p-4"><Panel title="Resumo"><p className="text-sm text-muted-foreground">Sempre à vista.</p></Panel>
      <Panel title="Anexos" icon={Paperclip} count={12} flush fill>
        <ul className="divide-y divide-border">{Array.from({ length: 12 }, (_, index) => `anexo-${index + 1}.pdf`).map((file) => <li key={file} className="px-4 py-2 text-sm">{file}</li>)}</ul>
      </Panel></div>
  ),
}

export const ComAcoesERodape: Story = {
  name: 'Com ações e rodapé',
  render: () => (
    <div className="max-w-2xl"><Panel title="Conversa" icon={MessagesSquare} count="4 mensagens" actions={<Button variant="ghost" size="sm">Ver tudo</Button>} footer={<p className="text-sm">Rodapé: a resposta, um formulário curto.</p>}>
      <p className="text-sm text-muted-foreground">Conteúdo do painel.</p>
    </Panel></div>
  ),
}
