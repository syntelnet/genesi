import { useState } from 'react'
import { InlineLoading } from '.'
import { Button } from '../button'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-inlineloading', title: 'Componentes/Feedback/InlineLoading', tags: ['stable'], component: InlineLoading, parameters: reactDocs('Situação de uma ação no próprio lugar.') }

export const Estados = {
  render: () => (
    <div className="flex flex-col gap-4">
      <InlineLoading status="active" text="Buscando o endereço pelo CEP…" />
      <InlineLoading status="finished" text="Endereço encontrado" />
      <InlineLoading status="error" text="Não foi possível consultar o CEP. Preencha o endereço à mão." />
    </div>
  ),
}

// Do "Salvando…" ao "Salvo": o ✓ entra com um pequeno salto
function Saving() {
  const [status, setStatus] = useState<'' | 'active' | 'finished'>('')
  const save = () => {
    setStatus('active')
    setTimeout(() => setStatus('finished'), 900)
  }
  return (
    <div className="flex h-10 items-center gap-6">
      <Button onClick={save}>Salvar</Button>
      {status && <InlineLoading status={status} text={status === 'active' ? 'Salvando…' : 'Salvo'} />}
    </div>
  )
}
export const AoSalvar = { name: 'Ao salvar', render: () => <Saving /> }
