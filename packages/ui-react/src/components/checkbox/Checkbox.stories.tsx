import { Checkbox } from '.'
import { FormField } from '../../blocks/form-field'
import { reactDocs } from '../../lib/story'

export default { title: 'Componentes/Checkbox', tags: ['stable'], component: Checkbox, parameters: reactDocs('Opção que vale ao salvar o formulário.') }

export const Estados = {
  render: () => (
    <div className="space-y-4">
      <FormField label="Receber avisos por e-mail" inline>{(field) => <Checkbox {...field} />}</FormField>
      <FormField label="Mostrar o perfil publicamente" inline>{(field) => <Checkbox {...field} defaultChecked />}</FormField>
      <FormField label="Li e aceito os termos de uso" error="É preciso aceitar o termo para continuar." inline>{(field) => <Checkbox {...field} />}</FormField>
      <FormField label="Opção indisponível" inline>{(field) => <Checkbox {...field} disabled />}</FormField>
    </div>
  ),
}
