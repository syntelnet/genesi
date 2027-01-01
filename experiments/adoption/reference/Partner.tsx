import { useState } from 'react'
import { Button } from '@syntelnet/ui-react/button'
import { FieldGroup } from '@syntelnet/ui-react/field-group'
import { RadioGroup, RadioGroupItem } from '@syntelnet/ui-react/radio-group'
import { GenesiScope } from '@syntelnet/ui-react/experimental'
import { recipes, type Identity } from '@syntelnet/recipes/experimental'

// Soma à receita do botão e troca a da opção. O resto da página fica com a padrão
const partner: Identity = {
  name: 'parceiro',
  recipes: {
    button: { root: (variants) => `${recipes.button.root(variants)} rounded-full px-6` },
    radioGroup: { root: () => 'grid gap-2', item: () => 'flex cursor-pointer gap-3 border border-border p-4 data-[state=checked]:border-primary' },
  },
}

export function Partner() {
  const [role, setRole] = useState('read')
  return (
    <section aria-labelledby="parceiro" className="mt-8 grid max-w-md gap-4">
      <h2 id="parceiro" className="text-xl">Como fica no parceiro</h2>
      <GenesiScope identity={partner} className="grid justify-items-start gap-4">
        <FieldGroup legend="Papel">
          {(field) => (
            <RadioGroup {...field} value={role} onValueChange={setRole}>
              <RadioGroupItem value="read" label="Leitura" description="Vê os projetos, sem alterar" />
              <RadioGroupItem value="edit" label="Edição" description="Altera os projetos" />
              <RadioGroupItem value="admin" label="Administração" description="Também convida e remove pessoas" />
            </RadioGroup>
          )}
        </FieldGroup>
        <Button>Aceitar convite</Button>
      </GenesiScope>
    </section>
  )
}
