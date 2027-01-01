import { useState } from 'react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-select', title: 'Componentes/Formulários/Select', tags: ['stable'], component: Select, parameters: reactDocs('Para escolher uma entre poucas opções conhecidas (de 6 a umas 15): estado, situação, ordem.') }

export const Estados = {
  render: () => {
    const [state, setState] = useState('SP')
    const [empty, setEmpty] = useState('')
    return (
      <div className="grid max-w-3xl gap-6 sm:grid-cols-2">
        <Select value={empty} onValueChange={setEmpty}><SelectTrigger aria-label="Vazio"><SelectValue placeholder="Escolha o estado" /></SelectTrigger>
          <SelectContent><SelectItem value="SP">São Paulo</SelectItem><SelectItem value="SC">Santa Catarina</SelectItem><SelectItem value="AC" disabled>Acre (indisponível)</SelectItem></SelectContent></Select>
        <Select value={state} onValueChange={setState}><SelectTrigger aria-label="Preenchido"><SelectValue /></SelectTrigger>
          <SelectContent><SelectItem value="SP">São Paulo</SelectItem><SelectItem value="SC">Santa Catarina</SelectItem></SelectContent></Select>
        <Select><SelectTrigger aria-label="Com erro" aria-invalid="true"><SelectValue placeholder="Escolha o estado" /></SelectTrigger><SelectContent /></Select>
        <Select disabled><SelectTrigger aria-label="Desabilitado"><SelectValue placeholder="Escolha o estado antes" /></SelectTrigger><SelectContent /></Select>
      </div>
    )
  },
}
