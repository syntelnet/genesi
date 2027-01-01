import { useState } from 'react'
import { Button } from '../button'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-sheet', title: 'Componentes/Janelas e dicas/Sheet', tags: ['stable'], component: Sheet, parameters: reactDocs('Painel que entra pela lateral: menu da conta, menu no celular, detalhes rápidos sem sair da lista.') }

function Demo({ side }: { side: 'left' | 'right' }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>{`Abrir pela ${side === 'left' ? 'esquerda' : 'direita'}`}</Button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side={side}>
          <SheetHeader><SheetTitle>Acme Co.</SheetTitle><SheetDescription>Cliente desde 2024 · Campinas/SP</SheetDescription></SheetHeader>
          <p className="mt-6 text-sm">Conteúdo do painel.</p>
        </SheetContent>
      </Sheet>
    </>
  )
}

export const Direita = { render: () => <Demo side="right" /> }
export const Esquerda = { render: () => <Demo side="left" /> }
