import { useRef } from 'react'
import { Button, Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, Input } from '@syntelnet/ui-react'
import { SulButton } from './SulButton'
import { SulField } from './SulField'
import { person, text } from './flow.js'
import { useEdit } from './useEdit'

// Sul põe as ações no alto, uma de cada lado do título, e o foco começa no campo
export function SulEdit({ long }: { long: boolean }) {
  const { open, saved, name, setName, error, saving, setOpen, submit } = useEdit()
  const input = useRef<HTMLInputElement>(null)
  return (
    <>
      <p>Pessoa: <strong data-t="saved">{saved}</strong></p>
      <Dialog open={open} onOpenChange={setOpen} initialFocusEl={() => input.current}>
        <DialogTrigger asChild><Button data-t="trigger">Editar pessoa</Button></DialogTrigger>
        <DialogContent closable={false}>
          <form className="contents" noValidate onSubmit={submit}>
            <DialogHeader>
              <DialogClose asChild><Button variant="link" disabled={saving}>Cancelar</Button></DialogClose>
              <DialogTitle>Editar pessoa</DialogTitle>
              <SulButton type="submit" loading={saving}>Salvar</SulButton>
            </DialogHeader>
            <DialogBody>
              <DialogDescription>{text.description}</DialogDescription>
              <SulField label="Nome" description={text.help} error={error}>
                {(field) => <Input {...field} ref={input} value={name} onChange={(event) => setName(event.target.value)} name="name" autoComplete="off" />}
              </SulField>
              <SulField label="Código">{(field) => <Input {...field} value={person.code} disabled />}</SulField>
              {long && text.long.map((line) => <p key={line}>{line}</p>)}
            </DialogBody>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
