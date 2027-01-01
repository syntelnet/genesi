import { useState } from 'react'
import { FormField } from '../../blocks/form-field'
import { NumberInput } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-numberinput', title: 'Componentes/Formulários/NumberInput', tags: ['stable'], component: NumberInput, parameters: reactDocs('Número com botões de menos e mais.') }

function Demo({ initial = 1, label = 'Ordem no site', description, error, min = 0, max = 99, step = 1, format, disabled }: {
  initial?: number | null; label?: string; description?: string; error?: string; min?: number; max?: number; step?: number; format?: Intl.NumberFormatOptions; disabled?: boolean
}) {
  const [value, setValue] = useState(initial)
  return (
    <div className="max-w-xs">
      <FormField label={label} description={description} error={error}>
        {(field) => <NumberInput {...field} value={value} onValueChange={setValue} min={min} max={max} step={step} format={format} disabled={disabled} />}
      </FormField>
      <p className="mt-3 text-xs text-muted-foreground">{`Valor: ${value === null ? 'vazio' : value}`}</p>
    </div>
  )
}

export const Padrao = { name: 'Padrão', render: () => <Demo description="De 0 a 99. Menor aparece primeiro." /> }
export const Porcentagem = { render: () => <Demo label="Meta de adesão" initial={0.25} min={0} max={1} step={0.05} format={{ style: 'percent' }} /> }
export const Vazio = { render: () => <Demo initial={null} /> }
export const NoLimite = { name: 'No limite', render: () => <Demo initial={99} description="O botão de mais fica desabilitado." /> }
export const ComErro = { name: 'Com erro', render: () => <Demo initial={null} error="Informe a ordem." /> }
export const Desabilitado = { render: () => <Demo initial={3} disabled /> }
