import { useState } from 'react'
import { FieldGroup } from '../../blocks/field-group'
import { RadioGroup, RadioGroupItem } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-radiogroup', title: 'Componentes/Formulários/RadioGroup', tags: ['stable'], component: RadioGroup, parameters: reactDocs('Escolha de uma opção entre poucas, todas à vista.') }

function Demo({ initial = 'team', description, error, orientation, disabled, descriptions, oneDisabled }: {
  initial?: string; description?: string; error?: string; orientation?: 'horizontal'; disabled?: boolean; descriptions?: boolean; oneDisabled?: boolean
}) {
  const [value, setValue] = useState(initial)
  return (
    <FieldGroup legend="Tipo de conta" description={description} error={error}>
      {(field) => (
        <RadioGroup {...field} value={value} onValueChange={setValue} orientation={orientation} disabled={disabled}>
          <RadioGroupItem value="personal" label="Pessoal" description={descriptions ? 'Só você usa' : ''} />
          <RadioGroupItem value="team" label="Equipe" description={descriptions ? 'Até 20 pessoas' : ''} />
          <RadioGroupItem value="organization" label="Organização" description={descriptions ? 'Várias equipes, com permissões' : ''} disabled={oneDisabled} />
        </RadioGroup>
      )}
    </FieldGroup>
  )
}

export const Padrao = { name: 'Padrão', render: () => <Demo /> }
export const ComDescricao = { name: 'Com descrição', render: () => <Demo descriptions description="Define o que a organização vê no painel." /> }
export const Horizontal = { render: () => <Demo orientation="horizontal" /> }
export const ComErro = { name: 'Com erro', render: () => <Demo initial="" error="Escolha o tipo de conta." /> }
export const Desabilitado = { render: () => <Demo disabled /> }
export const OpcaoDesabilitada = { name: 'Uma opção desabilitada', render: () => <Demo oneDisabled descriptions /> }
export const TextoComprido = {
  name: 'Texto comprido, em coluna estreita',
  render: () => (
    <div className="max-w-64">
      <FieldGroup legend="Quem recebe os avisos">
        {(field) => (
          <RadioGroup {...field} defaultValue="all">
            <RadioGroupItem value="all" label="Todas as pessoas da organização, inclusive convidadas" description="Quem entrou por convite também recebe, até o acesso terminar." />
            <RadioGroupItem value="admins" label="Só administradores" />
          </RadioGroup>
        )}
      </FieldGroup>
    </div>
  ),
}
