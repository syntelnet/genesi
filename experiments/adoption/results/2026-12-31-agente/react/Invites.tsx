import { useState } from 'react'
import { Button } from '@syntelnet/ui-react/button'
import { Checkbox } from '@syntelnet/ui-react/checkbox'
import { FieldGroup } from '@syntelnet/ui-react/field-group'
import { FormDialog } from '@syntelnet/ui-react/form-dialog'
import { FormField } from '@syntelnet/ui-react/form-field'
import { Input } from '@syntelnet/ui-react/input'
import { PageHeader } from '@syntelnet/ui-react/page-header'
import { RadioGroup, RadioGroupItem } from '@syntelnet/ui-react/radio-group'
import { SwitchField } from '@syntelnet/ui-react/switch-field'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@syntelnet/ui-react/table'
import { Tag } from '@syntelnet/ui-react/tag'
import { Toaster, toast } from '@syntelnet/ui-react/toast'

const roles = [
  { value: 'read', label: 'Leitura', description: 'Vê os projetos, sem alterar nada' },
  { value: 'edit', label: 'Edição', description: 'Cria e altera projetos' },
  { value: 'admin', label: 'Administração', description: 'Altera projetos e convida pessoas' },
]
const roleLabel = (value: string) => roles.find((role) => role.value === value)?.label

const blank = { email: '', role: 'read', notify: false }

export default function Invites() {
  const [invites, setInvites] = useState([
    { id: 1, email: 'marta.oliveira@example.com', role: 'admin', notify: false },
    { id: 2, email: 'joao.lima@example.com', role: 'read', notify: false },
  ])
  const [acceptRequests, setAcceptRequests] = useState(true)
  const [form, setForm] = useState(blank)
  const [open, setOpen] = useState(false)
  const [error, setError] = useState('')
  const dirty = form.email !== blank.email || form.role !== blank.role || form.notify !== blank.notify

  function start() {
    setForm(blank)
    setError('')
    setOpen(true)
  }
  function send() {
    const email = form.email.trim()
    const problem = !email ? 'Escreva o e-mail da pessoa.' : email.includes('@') ? '' : 'E-mail inválido. Confira o endereço: falta o @.'
    setError(problem)
    if (problem) {
      document.getElementById('invite-email')?.focus()
      return
    }
    setInvites([...invites, { ...form, id: invites.length + 1, email }])
    setForm(blank)
    setOpen(false)
    toast({ variant: 'success', title: 'Convite enviado', description: `${email} já aparece na lista.` })
  }

  return (
    <main className="mx-auto grid max-w-3xl gap-6 p-4 py-10">
      <h1 className="font-heading text-4xl font-semibold">Convites</h1>
      <PageHeader description="Quem já foi convidado e o papel de cada pessoa." actions={<Button onClick={start}>Convidar pessoa</Button>} />

      <SwitchField checked={acceptRequests} onCheckedChange={setAcceptRequests} label="Aceitar pedidos de convite" description="Quem tem o link da equipe pode pedir para participar." />

      <Table>
        <TableCaption>Pessoas convidadas</TableCaption>
        <TableHeader><TableRow><TableHead>E-mail</TableHead><TableHead>Papel</TableHead></TableRow></TableHeader>
        <TableBody>
          {invites.map((invite) => (
            <TableRow key={invite.id}>
              <TableCell>{invite.email}</TableCell>
              <TableCell><Tag tone="outline">{roleLabel(invite.role)}</Tag></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <FormDialog open={open} onOpenChange={setOpen} title="Convidar pessoa" submitLabel="Enviar convite" cancelLabel="Cancelar" dirty={dirty} onSubmit={send}>
        <FormField id="invite-email" label="E-mail" error={error}>
          {(field) => <Input {...field} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} type="email" autoComplete="off" required />}
        </FormField>
        <FieldGroup legend="Papel">
          {(field) => (
            <RadioGroup {...field} value={form.role} onValueChange={(role) => setForm({ ...form, role })}>
              {roles.map((role) => <RadioGroupItem key={role.value} {...role} />)}
            </RadioGroup>
          )}
        </FieldGroup>
        <FormField label="Avisar por e-mail quando aceitar" inline>
          {(field) => <Checkbox {...field} checked={form.notify} onCheckedChange={(checked) => setForm({ ...form, notify: checked === true })} />}
        </FormField>
      </FormDialog>
      <Toaster />
    </main>
  )
}
