import { useState } from 'react'
import { FormField } from '@genesi/react/form-field'
import { Textarea } from '@genesi/react/textarea'

const limit = 200

export default function TextareaExample() {
  const [message, setMessage] = useState('')

  return (
    <FormField
      label="Observações"
      description="Conte o que a equipe precisa saber antes da visita."
      optional
      count={message.length}
      limit={limit}
      className="max-w-md"
    >
      {(field) => <Textarea {...field} value={message} onChange={(event) => setMessage(event.target.value)} maxLength={limit} rows={4} />}
    </FormField>
  )
}
