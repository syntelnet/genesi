import { useState } from 'react'
import { Button, FormField, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@syntelnet/ui-react'
import { GenesiScope } from '@syntelnet/ui-react/experimental'
import { Nested } from '../../../../experiments/identity/react/src/Nested'
import { css, modeName, text, transports } from '../../../docs/src/playground/ui.js'
import { usePlayground } from './usePlayground'

const both = ['light', 'dark'] as const

function Save() {
  const [saving, setSaving] = useState(false)
  return <Button className="justify-self-start" loading={saving} onClick={() => { setSaving(true); setTimeout(() => setSaving(false), 1500) }}>Guardar</Button>
}

export function Isolation() {
  const { lab, state } = usePlayground()
  return (
    <main className={css.main}>
      <div className="max-w-2xl"><h1 className={css.title}>Temas, densidades e isolamento</h1><p className={css.note}>{text.themes}</p></div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {lab.ids.flatMap((id) => ['', ...lab.densities(id)].flatMap((density) => both.map((mode) => (
          <GenesiScope key={`${id}-${density}-${mode}`} identity={state.slots[id].identity} mode={mode} density={density || undefined} className="grid content-start gap-4 border border-border p-6" data-tile={`${id}-${mode}-${density || 'normal'}`}>
            <h2 className="font-heading font-semibold">{`${state.slots[id].label}, ${modeName[mode]}, ${density || 'normal'}`}</h2>
            <FormField label="Observação">{(field) => <Input {...field} autoComplete="off" />}</FormField>
            <Select defaultValue="rodoviario"><SelectTrigger aria-label="Transporte"><SelectValue /></SelectTrigger><SelectContent>{transports.map((item) => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent></Select>
            <Save />
          </GenesiScope>
        ))))}
      </div>
      <section className={css.column} aria-label="Uma identidade dentro da outra">
        <div className={css.head}><h2 className={css.title}>Uma identidade dentro da outra</h2><p className={css.note}>{text.nested}</p></div>
        <div className="p-6"><Nested /></div>
      </section>
    </main>
  )
}
