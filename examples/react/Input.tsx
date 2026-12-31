import { useState } from 'react'
import { Mail } from 'lucide-react'
import { FormField } from '@syntelnet/ui-react/form-field'
import { Input } from '@syntelnet/ui-react/input'

export default function InputExample() {
  const [email, setEmail] = useState('')
  const [nickname, setNickname] = useState('')

  return (
    <div className="grid max-w-md gap-5">
      <FormField label="E-mail">
        {(field) => <Input {...field} value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoComplete="email" icon={Mail} />}
      </FormField>
      <FormField label="Apelido" optional>
        {(field) => <Input {...field} value={nickname} onChange={(event) => setNickname(event.target.value)} size="lg" placeholder="Ex.: Mari" />}
      </FormField>
    </div>
  )
}
