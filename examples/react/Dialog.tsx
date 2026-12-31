import { useState } from 'react'
import { Button } from '@syntelnet/ui-react/button'
import { Dialog, DialogBody, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@syntelnet/ui-react/dialog'

const topics = ['Prazos', 'Orçamento', 'Equipe', 'Riscos', 'Próximos passos']

export default function DialogExample() {
  const [open, setOpen] = useState(false)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button variant="outline">Ver a pauta</Button></DialogTrigger>
      <DialogContent size="sm">
        <DialogHeader divider>
          <DialogTitle>Pauta da reunião</DialogTitle>
          <DialogDescription>Cinco assuntos, 40 minutos.</DialogDescription>
        </DialogHeader>
        <DialogBody>
          <ol className="list-decimal space-y-2 pl-5">{topics.map((topic) => <li key={topic}>{topic}</li>)}</ol>
        </DialogBody>
        <DialogFooter divider><Button size="lg" onClick={() => setOpen(false)}>Fechar pauta</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
