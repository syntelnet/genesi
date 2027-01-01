import { useState } from 'react'
import { FormField } from '@genesi/react/form-field'
import { Switch } from '@genesi/react/switch'

export default function SwitchExample() {
  const [open, setOpen] = useState(true)

  return (
    <FormField label="Inscrições abertas" description={open ? 'Qualquer pessoa com o link pode se inscrever.' : 'O formulário mostra que as inscrições acabaram.'} inline>
      {(field) => <Switch {...field} checked={open} onCheckedChange={setOpen} />}
    </FormField>
  )
}
