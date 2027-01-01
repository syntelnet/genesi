import { useState } from 'react'
import { ChipGroup } from '.'
import { FieldGroup } from '../../blocks/field-group'
import { reactDocs } from '../../lib/story'

const categories = [
  'Atendimento', 'Comunicação', 'Dados', 'Design', 'Educação', 'Finanças',
  'Jurídico', 'Logística', 'Marketing', 'Operações', 'Pessoas', 'Tecnologia',
].map((label, index) => ({ value: index + 1, label }))

export default { id: 'componentes-chipgroup', title: 'Componentes/Formulários/ChipGroup', tags: ['stable'], component: ChipGroup, parameters: reactDocs('Escolha de várias opções curtas à vista, em chips que quebram linha (assuntos, etiquetas).') }

function Demo({ initial = [], description, error, grid, disabled, showChosen }: { initial?: number[]; description?: string; error?: string; grid?: boolean; disabled?: boolean; showChosen?: boolean }) {
  const [chosen, setChosen] = useState(initial)
  return (
    <>
      <FieldGroup legend="Assuntos de interesse" description={description} error={error}>
        {(field) => <ChipGroup {...field} value={chosen} onValueChange={setChosen} options={categories} grid={grid} disabled={disabled} />}
      </FieldGroup>
      {showChosen && <p className="mt-4 text-xs text-muted-foreground">{`Escolhidos, na ordem: ${chosen.join(', ') || 'nenhum'}`}</p>}
    </>
  )
}

export const Padrao = { name: 'Padrão', render: () => <Demo initial={[5, 2]} description="O primeiro escolhido é o principal." showChosen /> }
export const EmGrade = { name: 'Em grade', render: () => <Demo initial={[5, 2]} description="O primeiro escolhido é o principal." grid /> }
export const ComErro = { name: 'Com erro', render: () => <Demo error="Escolha ao menos um assunto." /> }
export const Desabilitado = { render: () => <Demo initial={[1]} disabled /> }
