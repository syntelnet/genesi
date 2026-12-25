import { Label } from '.'
import { Input } from '../input'
import { reactDocs } from '../../lib/story'

export default { title: 'Componentes/Label', tags: ['stable'], component: Label, parameters: reactDocs('Rótulo de um campo.') }

export const Padrao = { name: 'Padrão', render: () => <div className="grid max-w-sm gap-2"><Label htmlFor="nome-completo">Nome completo</Label><Input id="nome-completo" /></div> }
