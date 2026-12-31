import { useState } from 'react'
import { FormField } from '../../blocks/form-field'
import { ColorPicker } from '../../neutral/color-picker'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-colorpicker', title: 'Componentes/Formulários/ColorPicker', tags: ['stable'], component: ColorPicker, parameters: reactDocs('Cor de categoria ou destaque.') }

function Demo({ initial = '', error, disabled }: { initial?: string; error?: string; disabled?: boolean }) {
  const [value, setValue] = useState(initial)
  return (
    <div className="max-w-sm">
      <FormField label="Cor da categoria" error={error}>{(field) => <ColorPicker {...field} value={value} onValueChange={setValue} disabled={disabled} />}</FormField>
      <p className="mt-3 text-xs text-muted-foreground">{`Valor: ${value || 'vazio'}`}</p>
    </div>
  )
}

export const Vazio = { render: () => <Demo /> }
export const Escolhida = { render: () => <Demo initial="#1F4FB8" /> }
export const PoucoContraste = { name: 'Pouco contraste', render: () => <Demo initial="#F1C21B" /> }
export const ComErro = { name: 'Com erro', render: () => <Demo error="Escolha uma cor." /> }
export const Desabilitado = { render: () => <Demo initial="#198038" disabled /> }
