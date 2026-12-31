import { useState } from 'react'
import { AppLayout as PublishedLayout, ContentSwitcher, Panel, SwitchField } from '@syntelnet/ui-react'
import { GenesiScope } from '@syntelnet/ui-react/experimental'
// O que a distribuição neutra entrega em ./shell. Ainda sem nome público: por isso o caminho do código
import { AppLayout } from '../../../../packages/ui-react/src/neutral/shell'
import { menu } from '../../../../packages/ui-react/src/shell/examples'
import { places, routes, text } from '../../../docs/src/playground/ui.js'
import { usePlayground } from './usePlayground'

export function Shell() {
  const { lab, state } = usePlayground()
  const [route, setRoute] = useState('neutral')
  const [values, setValues] = useState(lab.ids[0])
  const [shown, setShown] = useState<Record<string, boolean>>({ logo: false, footer: false, brand: false })
  const common = {
    title: 'Projetos',
    menu: menu(),
    logo: (collapsed: boolean) => shown.logo && <span className="font-heading text-2xl font-semibold text-foreground">{collapsed ? 'A' : 'Acme'}</span>,
    footer: shown.footer && 'Acme Co. · Administradora',
    children: (
      <Panel title="O que esta casca mostra" className="max-w-2xl">
        <div className="grid gap-5 p-4">
          <div className="flex flex-wrap gap-4">
            <ContentSwitcher value={route} onValueChange={setRoute} label="Qual casca" size="sm" options={routes} />
            <ContentSwitcher value={values} onValueChange={setValues} label="Valores de qual identidade" size="sm" options={lab.ids.map((id) => ({ value: id, label: state.slots[id].label }))} />
          </div>
          <p className="text-sm text-muted-foreground">{route === 'neutral' ? text.shell : text.published}</p>
          {places.map(({ key, label, description }) => <SwitchField key={key} checked={shown[key]} onCheckedChange={(on) => setShown((now) => ({ ...now, [key]: on }))} label={label} description={description} />)}
        </div>
      </Panel>
    ),
  }
  return (
    <GenesiScope identity={{ name: values }} mode={lab.modeOf(values)}>
      {route === 'neutral'
        ? <AppLayout {...common} brand={shown.brand && <a href="#" className="hover:text-foreground">Feito pela Acme</a>} />
        // Na publicada, a assinatura é o crédito, pelo nome do projeto
        : <PublishedLayout {...common} credit={shown.brand ? 'genesi' : ''} />}
    </GenesiScope>
  )
}
