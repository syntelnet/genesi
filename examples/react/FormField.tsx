import { useState } from 'react'
import { Checkbox } from '@genesi/react/checkbox'
import { FormField } from '@genesi/react/form-field'
import { Input } from '@genesi/react/input'
import { Textarea } from '@genesi/react/textarea'

export default function FormFieldExample() {
  const [name, setName] = useState('')
  const [about, setAbout] = useState('')
  const [notify, setNotify] = useState(false)
  const [touched, setTouched] = useState(false)
  const error = touched && !name.trim() ? 'Escreva o nome do projeto.' : ''

  return (
    <div className="grid max-w-md gap-5">
      <FormField label="Nome do projeto" description="Aparece na lista e nos relatórios." error={error}>
        {(field) => <Input {...field} value={name} onChange={(event) => setName(event.target.value)} required onBlur={() => setTouched(true)} />}
      </FormField>
      <FormField label="Resumo" optional count={about.length} limit={120}>
        {(field) => <Textarea {...field} value={about} onChange={(event) => setAbout(event.target.value)} />}
      </FormField>
      <FormField label="Avisar a equipe por e-mail" inline>
        {(field) => <Checkbox {...field} checked={notify} onCheckedChange={(checked) => setNotify(checked === true)} />}
      </FormField>
    </div>
  )
}
