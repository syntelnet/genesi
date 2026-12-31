import { useState } from 'react'
import { PALETTE } from '@syntelnet/core/palette'
import { SwatchPicker } from '.'
import { FieldGroup } from '../../blocks/field-group'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-swatchpicker', title: 'Componentes/Formulários/SwatchPicker', tags: ['stable'], component: SwatchPicker, parameters: reactDocs('Escolha de uma cor numa paleta fixa, por nome, como a cor da categoria.') }

function Demo({ initial, error }: { initial: string; error?: string }) {
  const [color, setColor] = useState(initial)
  return (
    <div className="max-w-md">
      <FieldGroup legend="Cor" error={error}>{(field) => <SwatchPicker {...field} value={color} onValueChange={setColor} options={PALETTE} />}</FieldGroup>
    </div>
  )
}

export const CorDaCategoria = { name: 'Cor da categoria', render: () => <Demo initial="pink" /> }
export const ComErro = { name: 'Com erro', render: () => <Demo initial="" error="Escolha a cor da categoria." /> }
export const Desabilitada = { render: () => <SwatchPicker defaultValue="blue" options={PALETTE} disabled aria-label="Cor" /> }
