import { useState } from 'react'
import { SearchInput, type SearchInputProps } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-searchinput', title: 'Componentes/Formulários/SearchInput', tags: ['stable'], component: SearchInput, parameters: reactDocs('Busca dentro de uma janela, de um painel ou de uma lista curta.') }

function Demo({ initial = '', label = 'Buscar cliente', ...props }: Partial<SearchInputProps> & { initial?: string }) {
  const [value, setValue] = useState(initial)
  return <div className="max-w-md"><SearchInput {...props} value={value} onValueChange={setValue} label={label} /></div>
}

export const Padrao = { name: 'Padrão', render: () => <Demo /> }
export const Preenchido = { render: () => <Demo initial="acme co" /> }
export const Grande = { render: () => <Demo size="lg" label="Buscar ícone" /> }
export const Desabilitado = { render: () => <Demo disabled /> }
export const SobreUmaCamada = {
  name: 'Sobre uma camada',
  render: () => {
    const [value, setValue] = useState('')
    return <div className="on-layer max-w-md bg-layer p-4"><SearchInput value={value} onValueChange={setValue} label="Buscar pessoa" /></div>
  },
}
