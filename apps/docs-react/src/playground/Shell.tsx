import { useState } from 'react'
import { ContentSwitcher, Panel, SwitchField } from '@genesi/react'
import { GenesiScope } from '@genesi/react/scope'
import { AppLayout } from '@genesi/react/shell'
import { menu } from '../../../../packages/react/src/shell/examples'
import { places, text } from '../../../docs/src/playground/ui.js'
import { usePlayground } from './usePlayground'

export function Shell() {
  const { lab, state } = usePlayground()
  const [values, setValues] = useState(lab.ids[0])
  const [shown, setShown] = useState<Record<string, boolean>>({ logo: false, footer: false, brand: false })
  return (
    <GenesiScope identity={{ name: values }} mode={lab.modeOf(values)}>
      <AppLayout
        title="Projetos"
        menu={menu()}
        logo={(collapsed: boolean) => shown.logo && <span className="font-heading text-2xl font-semibold text-foreground">{collapsed ? 'A' : 'Acme'}</span>}
        footer={shown.footer && 'Acme Co. · Administradora'}
        brand={shown.brand && <a href="#" className="hover:text-foreground">Feito pela Acme</a>}
      >
        <Panel title="O que esta casca mostra" className="max-w-2xl">
          <div className="grid gap-5 p-4">
            <ContentSwitcher value={values} onValueChange={setValues} label="Valores de qual identidade" size="sm" options={lab.ids.map((id) => ({ value: id, label: state.slots[id].label }))} />
            <p className="text-sm text-muted-foreground">{text.shell}</p>
            {places.map(({ key, label, description }) => <SwitchField key={key} checked={shown[key]} onCheckedChange={(on) => setShown((now) => ({ ...now, [key]: on }))} label={label} description={description} />)}
          </div>
        </Panel>
      </AppLayout>
    </GenesiScope>
  )
}
