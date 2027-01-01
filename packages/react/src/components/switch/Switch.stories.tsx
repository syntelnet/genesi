import { Switch } from '.'
import { FormField } from '../../blocks/form-field'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-switch', title: 'Componentes/Formulários/Switch', tags: ['stable'], component: Switch, parameters: reactDocs('Liga e desliga algo que vale na hora, sem botão de salvar.') }

export const Estados = {
  render: () => (
    <div className="space-y-5">
      <FormField label="Inscrições abertas" inline>{(field) => <Switch {...field} defaultChecked />}</FormField>
      <FormField label="Convites por link" description="Desligado, o botão some para toda a equipe." inline>{(field) => <Switch {...field} />}</FormField>
      <FormField label="Sem permissão para mudar" inline>{(field) => <Switch {...field} disabled />}</FormField>
    </div>
  ),
}
