import { useState } from 'react'
import { FieldGroup } from '@syntelnet/ui-react/field-group'
import { RadioGroup, RadioGroupItem } from '@syntelnet/ui-react/radio-group'

export default function RadioGroupExample() {
  const [access, setAccess] = useState('team')

  return (
    <FieldGroup legend="Quem pode ver">
      {(field) => (
        <RadioGroup {...field} value={access} onValueChange={setAccess}>
          <RadioGroupItem value="private" label="Só eu" description="Você pode convidar pessoas depois" />
          <RadioGroupItem value="team" label="Minha equipe" description="Quem já participa dos seus projetos" />
          <RadioGroupItem value="everyone" label="Toda a organização" />
        </RadioGroup>
      )}
    </FieldGroup>
  )
}
