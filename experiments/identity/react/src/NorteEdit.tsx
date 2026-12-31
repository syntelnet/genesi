import { Button, Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, FormField, Input } from '@syntelnet/ui-react'
import { person, text } from './flow.js'
import { useEdit } from './useEdit'

// Norte usa os componentes prontos: ajuda embaixo do campo, trocada pelo erro, e ações no rodapé
export function NorteEdit({ long }: { long: boolean }) {
  const { open, saved, name, setName, error, saving, setOpen, submit } = useEdit()
  return (
    <>
      <p>Pessoa: <strong data-t="saved">{saved}</strong></p>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild><Button data-t="trigger">Editar pessoa</Button></DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar pessoa</DialogTitle>
            <DialogDescription>{text.description}</DialogDescription>
          </DialogHeader>
          <form className="contents" noValidate onSubmit={submit}>
            <DialogBody className="grid gap-3">
              <FormField label="Nome" description={text.help} error={error}>
                {(field) => <Input {...field} value={name} onChange={(event) => setName(event.target.value)} name="name" autoComplete="off" />}
              </FormField>
              <FormField label="Código">{(field) => <Input {...field} value={person.code} disabled />}</FormField>
              {long && text.long.map((line) => <p key={line}>{line}</p>)}
            </DialogBody>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline" disabled={saving}>Cancelar</Button></DialogClose>
              <Button type="submit" loading={saving}>Salvar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
