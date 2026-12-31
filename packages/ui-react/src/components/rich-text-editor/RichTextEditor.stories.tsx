import { useState } from 'react'
import { RichTextEditor } from '.'
import { FormField } from '../../blocks/form-field'
import { reactDocs } from '../../lib/story'

export default { id: 'componentes-richtexteditor', title: 'Componentes/Formulários/RichTextEditor', tags: ['stable'], component: RichTextEditor, parameters: reactDocs('Texto com formatação simples: negrito, títulos, listas, links.') }

const answer = '<p>Sim. O relatório pode ser exportado em <strong>PDF ou planilha</strong>, com os filtros da tela.</p><ul><li>Escolha o período no alto da página.</li><li>Use o botão Exportar, ao lado da busca.</li></ul>'

function Demo({ initial = '', label, error, basic, minHeight, placeholder }: { initial?: string; label: string; error?: string; basic?: boolean; minHeight?: string; placeholder?: string }) {
  const [value, setValue] = useState(initial)
  return (
    <div className="max-w-2xl">
      <FormField label={label} error={error}>
        {(field) => <RichTextEditor {...field} value={value} onValueChange={setValue} basic={basic} minHeight={minHeight} placeholder={placeholder} aria-label={label} />}
      </FormField>
    </div>
  )
}

export const Padrao = { name: 'Padrão', render: () => <Demo initial={answer} label="Resposta" /> }
export const ComErro = { name: 'Com erro', render: () => <Demo label="Resposta" error="Escreva a resposta." /> }
export const Basica = { name: 'Básica (mensagens)', render: () => <Demo label="Mensagem" basic minHeight="6rem" placeholder="Escreva a mensagem" /> }
