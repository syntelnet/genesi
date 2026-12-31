import { useState } from 'react'
import { Button } from '../../components/button'
import { Input } from '../../components/input'
import { RadioGroup, RadioGroupItem } from '../../components/radio-group'
import { Checkbox } from '../../components/checkbox'
import { RichTextEditor } from '../../components/rich-text-editor'
import { FieldGroup } from '../field-group'
import { FormField } from '../form-field'
import { FormDialog } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'padrões-formdialog', title: 'Padrões e exemplos/Formulários/FormDialog', tags: ['stable'], component: FormDialog, parameters: reactDocs('Janela com um formulário curto: convidar pessoa, mudar perfil, editar um item da lista.') }

// Formulário de exemplo, no formato do useForm do Inertia: valores, erros, enviando e alterado
function useFakeForm<T extends Record<string, unknown>>(fields: T) {
  const [data, setData] = useState(fields)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [processing, setProcessing] = useState(false)
  const set = <K extends keyof T>(key: K, value: T[K]) => setData((old) => ({ ...old, [key]: value }))
  return { data, set, setData, errors, setErrors, processing, setProcessing, isDirty: JSON.stringify(data) !== JSON.stringify(fields) }
}

export const ConvidarPessoa = {
  name: 'Convidar pessoa',
  render: () => {
    const [open, setOpen] = useState(false)
    const [sent, setSent] = useState('')
    const form = useFakeForm({ email: '', role: 'editor' })
    const submit = () => {
      const errors: Record<string, string> = form.data.email.includes('@') ? {} : { email: 'Informe um e-mail válido, como nome@example.com.' }
      form.setErrors(errors)
      if (errors.email) return
      form.setProcessing(true)
      setTimeout(() => {
        form.setProcessing(false)
        setOpen(false)
        setSent(form.data.email)
        form.set('email', '')
      }, 1200)
    }
    return (
      <>
        <Button onClick={() => setOpen(true)}>Convidar pessoa</Button>
        {sent && <p className="mt-3 text-sm" role="status">{`Convite enviado para ${sent}`}</p>}
        <FormDialog open={open} onOpenChange={setOpen} title="Convidar pessoa" description="Ela recebe um e-mail para criar a senha." submitLabel="Enviar convite" form={form} onSubmit={submit}>
          <FormField label="E-mail" error={form.errors.email}>{(field) => <Input {...field} value={form.data.email} onChange={(event) => form.set('email', event.target.value)} type="email" autoComplete="off" />}</FormField>
          <FieldGroup legend="Perfil">
            {(field) => (
              <RadioGroup {...field} value={form.data.role} onValueChange={(role) => form.set('role', role)}>
                <RadioGroupItem value="admin" label="Administrador" description="Cria projetos e convida pessoas" />
                <RadioGroupItem value="editor" label="Editor" description="Cria e edita projetos" />
              </RadioGroup>
            )}
          </FieldGroup>
        </FormDialog>
      </>
    )
  },
}

export const Remover = {
  name: 'Ação de risco',
  render: () => {
    const [open, setOpen] = useState(false)
    const form = useFakeForm({ reason: '' })
    return (
      <>
        <Button variant="outline" onClick={() => setOpen(true)}>Desativar organização</Button>
        <FormDialog open={open} onOpenChange={setOpen} title="Desativar a Vale Engenharia?" description="As pessoas da organização perdem o acesso até a reativação." submitLabel="Desativar" destructive size="sm" form={form} onSubmit={() => setOpen(false)}>
          <FormField label="Motivo" optional>{(field) => <Input {...field} value={form.data.reason} onChange={(event) => form.set('reason', event.target.value)} />}</FormField>
        </FormDialog>
      </>
    )
  },
}

export const PainelLateral = {
  name: 'Painel lateral',
  render: () => {
    const [open, setOpen] = useState(false)
    const form = useFakeForm({ question: 'Posso exportar o relatório?', answer: '<p>Sim, em PDF ou planilha.</p>', isActive: true })
    return (
      <>
        <Button onClick={() => setOpen(true)}>Editar pergunta</Button>
        <FormDialog open={open} onOpenChange={setOpen} panel title="Editar pergunta" submitLabel="Salvar pergunta" form={form} onSubmit={() => setOpen(false)}>
          <FormField label="Pergunta">{(field) => <Input {...field} value={form.data.question} onChange={(event) => form.set('question', event.target.value)} />}</FormField>
          <FormField label="Resposta">{(field) => <RichTextEditor {...field} value={form.data.answer} onValueChange={(answer) => form.set('answer', answer)} aria-label="Resposta" />}</FormField>
          <FormField label="Publicada" inline>{(field) => <Checkbox {...field} checked={form.data.isActive} onCheckedChange={(on) => form.set('isActive', on === true)} />}</FormField>
        </FormDialog>
      </>
    )
  },
}
