import { useState } from 'react'
import { PinInput } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-pininput', title: 'Componentes/Formulários/PinInput', tags: ['stable'], component: PinInput, parameters: reactDocs('Código de verificação: autenticação em dois fatores, confirmação por e-mail.') }

function Demo({ initial = '', invalid, disabled }: { initial?: string; invalid?: boolean; disabled?: boolean }) {
  const [value, setValue] = useState(initial)
  const [done, setDone] = useState('')
  return (
    <div className="space-y-3">
      <p className="text-xs text-muted-foreground" aria-hidden="true">Código do aplicativo autenticador</p>
      <PinInput value={value} onValueChange={setValue} invalid={invalid} disabled={disabled} label="Código do aplicativo autenticador" onComplete={setDone} />
      {invalid && <p className="text-xs text-error">Código incorreto ou vencido. Gere um novo no aplicativo.</p>}
      <p className="text-xs text-muted-foreground" role="status">{done ? 'Enviado: ' + done : 'Valor: ' + (value || 'vazio')}</p>
    </div>
  )
}

export const Vazio = { render: () => <Demo /> }
export const Preenchido = { render: () => <Demo initial="482913" /> }
export const ComErro = { name: 'Com erro', render: () => <Demo initial="111111" invalid /> }
export const Desabilitado = { render: () => <Demo initial="48" disabled /> }
