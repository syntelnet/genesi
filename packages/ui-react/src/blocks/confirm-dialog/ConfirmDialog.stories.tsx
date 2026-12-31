import { useState } from 'react'
import { ConfirmDialog } from '.'
import { Button } from '../../components/button'
import { reactDocs } from '../../lib/story'

export default { id: 'padrões-confirmdialog', title: 'Componentes/Janelas e dicas/ConfirmDialog', tags: ['stable'], component: ConfirmDialog, parameters: reactDocs('Confirmação de uma ação que não se desfaz ou que mexe em muita coisa.') }

export const Remover = {
  render: () => {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button variant="destructive" onClick={() => setOpen(true)}>Excluir cliente</Button>
        <ConfirmDialog open={open} onOpenChange={setOpen} title="Excluir cliente?" confirmLabel="Excluir cliente" destructive onConfirm={() => setOpen(false)}>
          O cliente Acme Co. sai da lista, e as pessoas dele perdem o acesso.
        </ConfirmDialog>
      </>
    )
  },
}

const items: [string, number][] = [['Contatos', 13], ['Contatos novos', 12], ['Atualizados', 1], ['Convites', 11]]

export const ComDetalhes = {
  name: 'Com detalhes',
  render: () => {
    const [open, setOpen] = useState(false)
    return (
      <>
        <Button onClick={() => setOpen(true)}>Importar 13 contatos</Button>
        <ConfirmDialog
          open={open}
          onOpenChange={setOpen}
          title="Importar 13 contatos?"
          confirmLabel="Importar 13 contatos"
          onConfirm={() => setOpen(false)}
          details={
            <dl className="grid grid-cols-2 gap-px border border-border bg-border">
              {items.map(([label, value]) => (
                <div key={label} className="bg-card p-3">
                  <dt className="text-xs text-muted-foreground">{label}</dt>
                  <dd className="font-heading text-2xl font-semibold tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          }
        >
          Confira o que será criado.
        </ConfirmDialog>
      </>
    )
  },
}
