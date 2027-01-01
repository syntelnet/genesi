import { useState } from 'react'
import { Checkbox } from '.'
import { FormField } from '../../blocks/form-field'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-checkbox', title: 'Componentes/Formulários/Checkbox', tags: ['stable'], component: Checkbox, parameters: reactDocs('Opção que vale ao salvar o formulário.') }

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

const channels = ['E-mail', 'Mensagem no celular', 'Aviso dentro do aplicativo, também quando ele está fechado']
function Channels() {
  const [chosen, setChosen] = useState([channels[0]!])
  const all = chosen.length === channels.length ? true : chosen.length ? ('indeterminate' as const) : false
  return (
    <div className="max-w-72 space-y-3">
      <FormField label="Todos os canais" inline>{(field) => <Checkbox {...field} checked={all} onCheckedChange={(on) => setChosen(on ? [...channels] : [])} />}</FormField>
      <div className="space-y-3 pl-7">
        {channels.map((name) => (
          <FormField key={name} label={name} inline>
            {(field) => <Checkbox {...field} checked={chosen.includes(name)} onCheckedChange={(on) => setChosen(channels.filter((item) => (item === name ? on : chosen.includes(item))))} />}
          </FormField>
        ))}
      </div>
    </div>
  )
}
export const Parcial = {
  parameters: { docs: { description: { story: "A caixa que resume uma lista usa `'indeterminate'` quando só parte está marcada: mostra um traço, e o leitor de tela diz \"parcialmente marcada\"." } } },
  render: () => <Channels />,
}
