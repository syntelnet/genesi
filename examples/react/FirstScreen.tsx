import { useState, type FormEvent } from 'react'
import { Button } from '@genesi/react/button'
import { Checkbox } from '@genesi/react/checkbox'
import { ConfirmDialog } from '@genesi/react/confirm-dialog'
import { FieldGroup } from '@genesi/react/field-group'
import { FormField } from '@genesi/react/form-field'
import { Input } from '@genesi/react/input'
import { Notice } from '@genesi/react/notice'
import { RadioGroup, RadioGroupItem } from '@genesi/react/radio-group'

const blank = { name: '', access: 'team', summary: false }

export default function FirstScreen() {
  const [form, setForm] = useState(blank)
  const [error, setError] = useState('')
  const [created, setCreated] = useState('')
  const [discarding, setDiscarding] = useState(false)

  function create(event: FormEvent) {
    event.preventDefault()
    if (!form.name.trim()) {
      setError('Escreva o nome do projeto.')
      document.getElementById('project-name')?.focus()
      return
    }
    setError('')
    setCreated(form.name.trim())
    setForm(blank)
  }
  function discard() {
    setForm(blank)
    setError('')
    setDiscarding(false)
  }

  return (
    <main className="mx-auto grid max-w-lg gap-6 p-4 py-10">
      <h1 className="font-heading text-4xl font-semibold">Novo projeto</h1>
      {created && <Notice status="success" title="Projeto criado">{created} já aparece na lista da equipe.</Notice>}

      <form className="grid gap-6" noValidate onSubmit={create}>
        <FormField id="project-name" label="Nome do projeto" description="Aparece na lista e nos relatórios." error={error}>
          {(field) => <Input {...field} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />}
        </FormField>
        <FieldGroup legend="Quem pode ver">
          {(field) => (
            <RadioGroup {...field} value={form.access} onValueChange={(access) => setForm({ ...form, access })}>
              <RadioGroupItem value="private" label="Só eu" />
              <RadioGroupItem value="team" label="Minha equipe" />
            </RadioGroup>
          )}
        </FieldGroup>
        <FormField label="Receber o resumo da semana por e-mail" inline>
          {(field) => <Checkbox {...field} checked={form.summary} onCheckedChange={(checked) => setForm({ ...form, summary: checked === true })} />}
        </FormField>
        <div className="flex flex-wrap gap-3">
          <Button type="submit">Criar projeto</Button>
          <Button type="button" variant="outline" onClick={() => setDiscarding(true)}>Descartar rascunho</Button>
        </div>
      </form>

      <ConfirmDialog open={discarding} onOpenChange={setDiscarding} title="Descartar o rascunho?" confirmLabel="Descartar rascunho" destructive onConfirm={discard}>
        O que você preencheu será apagado.
      </ConfirmDialog>
    </main>
  )
}
