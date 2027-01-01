import { Textarea } from '.'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-textarea', title: 'Componentes/Formulários/Textarea', tags: ['stable'], component: Textarea, parameters: reactDocs('Campo de várias linhas.') }

export const Estados = {
  render: () => (
    <div className="grid max-w-3xl gap-6 sm:grid-cols-2">
      <Textarea aria-label="Vazio" placeholder="Conte o que aconteceu" />
      <Textarea aria-label="Preenchido" defaultValue="Pães, bolos e salgados feitos no dia." />
      <Textarea aria-label="Com erro" aria-invalid="true" />
      <Textarea aria-label="Desabilitado" defaultValue="Não pode mudar" disabled />
    </div>
  ),
}
