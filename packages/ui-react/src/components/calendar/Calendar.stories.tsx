import { useState, type ComponentProps } from 'react'
import { Calendar } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-calendar', title: 'Componentes/Formulários/Calendar', tags: ['stable'], component: Calendar, parameters: reactDocs('Mês com escolha de um dia.') }

function Demo({ initial, ...props }: { initial: string } & ComponentProps<typeof Calendar>) {
  const [value, setValue] = useState(initial)
  return (
    <>
      <div className="inline-block border border-border bg-popover"><Calendar {...props} value={value} onValueChange={setValue} /></div>
      <p className="mt-3 text-sm text-muted-foreground">Valor: <code>{value || '(vazio)'}</code></p>
    </>
  )
}

export const Padrao = { name: 'Padrão', render: () => <Demo initial="2027-03-15" /> }
export const Vazio = { render: () => <Demo initial="" /> }
export const ComLimites = { name: 'Com limites', render: () => <Demo initial="2027-03-15" min="2027-03-10" max="2027-03-25" /> }
