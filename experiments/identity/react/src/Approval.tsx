import { useState, type FormEvent } from 'react'
import { Input, Surface } from '@syntelnet/ui-react'
import { ButtonRoot, ButtonSpinner, FieldCount, FieldDescription, FieldError, FieldLabel, FieldRoot } from '@syntelnet/ui-react/experimental'
import { AlertIcon, CheckIcon, SearchIcon } from './Icon'
import { words } from './pieces.js'

// Composição de fora: não existe no Genesi. Só ordem e lugar são dela; nome, erro, foco e espera vêm das partes
export function Approval() {
  const [reason, setReason] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [done, setDone] = useState(false)
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const input = event.currentTarget.elements.namedItem('reason') as HTMLInputElement
    const problem = reason.trim() ? '' : words.empty
    setError(problem)
    if (problem) return input.focus()
    setSaving(true)
    await new Promise((resolve) => setTimeout(resolve, 500))
    setSaving(false)
    setDone(true)
  }
  return (
    <form aria-label="Aprovar remessa" data-part="approval" noValidate onSubmit={submit}>
      <Surface tone="card" bordered className="grid gap-4 p-4">
        {/* Sem FieldLabel: a lupa basta na tela, e o nome continua no campo */}
        <FieldRoot label="Buscar remessa">{(field) => <Input {...field} icon={SearchIcon} type="search" />}</FieldRoot>
        <FieldRoot label="Motivo" description={words.reason} error={error} count={reason.length} limit={words.limit}>
          {(field) => (
            <>
              <FieldDescription />
              <Input {...field} value={reason} onChange={(event) => setReason(event.target.value)} name="reason" autoComplete="off" />
              <div className="flex items-center justify-between gap-4"><FieldLabel /><FieldCount /></div>
              <FieldError>{(message) => <>{message}<AlertIcon className="h-4 w-4 shrink-0" /></>}</FieldError>
            </>
          )}
        </FieldRoot>
        <div className="flex items-center gap-4">
          <ButtonRoot type="submit" loading={saving}>Aprovar<ButtonSpinner><CheckIcon /></ButtonSpinner></ButtonRoot>
          <p role="status">{done ? words.done : ''}</p>
        </div>
      </Surface>
    </form>
  )
}
