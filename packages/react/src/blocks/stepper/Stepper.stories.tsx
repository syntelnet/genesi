import { useState } from 'react'
import { Stepper, type Step } from '.'
import { Button } from '../../components/button'
import { reactDocs } from '../../lib/story'

export default { id: 'padrões-stepper', title: 'Componentes/Navegação/Stepper', tags: ['stable'], component: Stepper, parameters: reactDocs('Etapas de um fluxo (cadastro, importação), uma faixa por etapa.') }

function Flow({ steps, start = 1 }: { steps: Step[]; start?: number }) {
  const [step, setStep] = useState(start)
  return (
    <div className="max-w-3xl space-y-8">
      <Stepper current={step} onCurrentChange={setStep} steps={steps} label="Etapas do cadastro" />
      <div className="flex gap-2">
        <Button variant="outline" disabled={step === 0} onClick={() => setStep(step - 1)}>Voltar</Button>
        <Button disabled={step === steps.length - 1} onClick={() => setStep(step + 1)}>Continuar</Button>
      </div>
    </div>
  )
}

export const TresEtapas = { name: 'Três etapas', render: () => <Flow steps={['Seus dados', 'Endereço', 'Acesso']} /> }
export const ComDescricao = {
  name: 'Com descrição',
  render: () => (
    <Flow
      start={0}
      steps={[
        { label: 'Arquivo', description: 'Planilha com os contatos' },
        { label: 'Conferência', description: 'Erros e duplicadas' },
        { label: 'Importação', description: 'Envio e resultado' },
      ]}
    />
  ),
}
export const QuatroEtapas = { name: 'Quatro etapas (compacta no celular)', render: () => <Flow steps={['Conta', 'Dados da organização', 'Endereço', 'Fotos']} start={2} /> }
