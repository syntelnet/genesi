import { useState } from 'react'
import { FormField } from '../../blocks/form-field'
import { TimeInput } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-timeinput', title: 'Componentes/Formulários/TimeInput', tags: ['stable'], component: TimeInput, parameters: reactDocs('Hora digitada, de 00:00 a 23:59, no fuso de Brasília.') }

function Demo({ initial = '', label = 'Abre às', description, error, min, disabled }: { initial?: string; label?: string; description?: string; error?: string; min?: string; disabled?: boolean }) {
  const [value, setValue] = useState(initial)
  return (
    <div className="max-w-xs">
      <FormField label={label} description={description} error={error}>
        {(field) => <TimeInput {...field} value={value} onValueChange={setValue} min={min} disabled={disabled} />}
      </FormField>
      <p className="mt-3 text-xs text-muted-foreground">{`Valor: ${value || 'vazio'}`}</p>
    </div>
  )
}

export const Vazio = { render: () => <Demo description="Digite só os números: 0830." /> }
export const Preenchido = { render: () => <Demo initial="08:00" /> }
export const ComLimite = { name: 'Com limite', render: () => <Demo label="Fecha às" initial="07:00" min="08:00" description="Depois da abertura, 08:00. Saia do campo para ver o aviso." /> }
export const ComErro = { name: 'Com erro', render: () => <Demo error="Informe a hora de abertura." /> }
export const Desabilitado = { render: () => <Demo initial="18:00" disabled /> }
