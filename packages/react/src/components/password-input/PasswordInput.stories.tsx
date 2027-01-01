import { useState } from 'react'
import { Lock } from 'lucide-react'
import { FormField } from '../../blocks/form-field'
import { PasswordInput } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-passwordinput', title: 'Componentes/Formulários/PasswordInput', tags: ['stable'], component: PasswordInput, parameters: reactDocs('Senha com o botão de mostrar e ocultar.') }

function Demo({ initial = '', description, error, autoComplete = 'current-password', disabled, icon }: { initial?: string; description?: string; error?: string; autoComplete?: string; disabled?: boolean; icon?: boolean }) {
  const [value, setValue] = useState(initial)
  return (
    <div className="max-w-sm">
      <FormField label="Senha" description={description} error={error}>
        {(field) => <PasswordInput {...field} value={value} onValueChange={setValue} autoComplete={autoComplete} disabled={disabled} icon={icon ? Lock : undefined} />}
      </FormField>
    </div>
  )
}

export const Entrar = { render: () => <Demo /> }
export const CriarSenha = { name: 'Criar senha', render: () => <Demo autoComplete="new-password" description="Pelo menos 8 caracteres, com letras e números." /> }
export const ComErro = { name: 'Com erro', render: () => <Demo initial="abc" error="A senha precisa ter pelo menos 8 caracteres." /> }
export const Desabilitado = { render: () => <Demo initial="segredo123" disabled /> }
export const ComIcone = { name: 'Com ícone', render: () => <Demo icon /> }
