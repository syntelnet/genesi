import { useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Button } from '@syntelnet/ui-react/button'

export default function ButtonExample() {
  const [saving, setSaving] = useState(false)
  function save() {
    setSaving(true)
    setTimeout(() => setSaving(false), 800)
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button loading={saving} onClick={save}>Salvar alterações</Button>
      <Button variant="outline">Ver histórico</Button>
      <Button variant="ghost" iconOnly aria-label="Excluir rascunho"><Trash2 aria-hidden="true" /></Button>
      <Button variant="outline" asChild><a href="#planos">Conhecer os planos</a></Button>
    </div>
  )
}
