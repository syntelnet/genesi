import { Mail } from 'lucide-react'
import { Input } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-input', title: 'Componentes/Formulários/Input', tags: ['stable'], component: Input, parameters: reactDocs('Campo de uma linha.') }

export const Estados = {
  render: () => (
    <div className="grid max-w-3xl gap-6 sm:grid-cols-2">
      <Input aria-label="Vazio" placeholder="Ex.: Maria Souza" />
      <Input aria-label="Preenchido" defaultValue="Maria Souza" />
      <Input aria-label="Com erro" defaultValue="Maria" aria-invalid="true" />
      <Input aria-label="Desabilitado" defaultValue="Não pode mudar" disabled />
      <Input aria-label="Número" type="number" defaultValue="12" />
    </div>
  ),
}
export const SobreUmaCamada = {
  name: 'Sobre uma camada',
  render: () => <div className="on-layer max-w-md bg-layer p-4"><Input aria-label="Nome" placeholder="Nome completo" /></div>,
}
export const ComIcone = {
  name: 'Com ícone',
  render: () => (
    <div className="grid max-w-3xl gap-6 sm:grid-cols-2">
      <Input icon={Mail} aria-label="E-mail" type="email" placeholder="nome@example.com" />
      <Input icon={Mail} aria-label="E-mail com erro" defaultValue="nome@" aria-invalid="true" />
    </div>
  ),
}
export const Grande = {
  name: 'Grande (telas de entrada)',
  render: () => (
    <div className="grid max-w-md gap-6">
      <Input size="lg" icon={Mail} aria-label="E-mail" type="email" placeholder="nome@example.com" />
      <Input size="lg" aria-label="Código de recuperação" placeholder="abcd-efgh" />
    </div>
  ),
}
