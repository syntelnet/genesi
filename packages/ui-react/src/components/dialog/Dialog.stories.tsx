import { useState } from 'react'
import { Button } from '../button'
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-dialog', title: 'Componentes/Janelas e dicas/Dialog', tags: ['stable'], component: Dialog, parameters: reactDocs('Base das janelas.') }

function Demo({ size, text }: { size: 'sm' | 'md' | 'lg'; text: string }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>{`Abrir janela ${size}`}</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent size={size}>
          <DialogHeader><DialogTitle>Exportar contatos</DialogTitle><DialogDescription>{text}</DialogDescription></DialogHeader>
          <DialogFooter><Button variant="outline" size="lg" onClick={() => setOpen(false)}>Fechar</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}

export const Pequena = { render: () => <Demo size="sm" text="A planilha fica pronta em alguns minutos." /> }
export const Media = { name: 'Média', render: () => <Demo size="md" text="A planilha sai na ordem e com os filtros da lista. Avisamos por e-mail quando estiver pronta para baixar." /> }
export const Grande = { render: () => <Demo size="lg" text="Janela larga, para conteúdo que precisa de espaço: prévia de uma tabela, escolha de ícone." /> }

// Cabeçalho só com o título, a explicação parada e a lista, que é a única parte que rola
const items = ['Administração', 'Atendimento', 'Comercial', 'Compras', 'Comunicação', 'Dados', 'Design', 'Financeiro', 'Jurídico', 'Logística', 'Marketing', 'Operações', 'Pessoas', 'Tecnologia']

export const CabecalhoCorpoRodape = {
  name: 'Cabeçalho, corpo e rodapé',
  render: () => {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button onClick={() => setOpen(true)}>Abrir o catálogo</Button>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="max-h-[32rem]">
            <DialogHeader divider><DialogTitle>Catálogo de categorias</DialogTitle></DialogHeader>
            <DialogDescription>Na coluna Categoria, somente estes códigos são aceitos.</DialogDescription>
            <DialogBody flush>
              <ul className="divide-y divide-border">{items.map((item) => <li key={item} className="px-6 py-2.5 text-sm">{item}</li>)}</ul>
            </DialogBody>
            <DialogFooter>
              <Button variant="outline" size="lg" onClick={() => setOpen(false)}>Fechar</Button>
              <Button size="lg" onClick={() => setOpen(false)}>Copiar lista</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </>
    )
  },
}
