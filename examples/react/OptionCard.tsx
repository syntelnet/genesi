import { useState } from 'react'
import { FieldGroup } from '@syntelnet/ui-react/field-group'
import { RadioGroup, RadioGroupItem } from '@syntelnet/ui-react/radio-group'
import { GenesiScope } from '@syntelnet/ui-react/experimental'

// A decisão, uma parte por linha: a opção inteira vira cartão, e a escolhida ganha contorno forte e fundo
const identity = {
  name: 'cartoes',
  recipes: {
    radioGroup: {
      root: () => 'grid gap-2',
      item: () => 'flex cursor-pointer flex-row-reverse justify-between gap-4 border border-border p-4 data-[state=checked]:border-primary data-[state=checked]:bg-layer data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
      label: () => 'block font-medium',
    },
  },
}

export default function OptionCardExample() {
  const [plan, setPlan] = useState('team')

  return (
    <GenesiScope identity={identity}>
      <FieldGroup legend="Plano">
        {(field) => (
          <RadioGroup {...field} value={plan} onValueChange={setPlan}>
            <RadioGroupItem value="solo" label="Individual" description="Uma pessoa, três projetos" />
            <RadioGroupItem value="team" label="Equipe" description="Até 20 pessoas" />
            <RadioGroupItem value="company" label="Organização" description="Fale com a gente" disabled />
          </RadioGroup>
        )}
      </FieldGroup>
    </GenesiScope>
  )
}
