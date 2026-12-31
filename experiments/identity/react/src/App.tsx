import { useState } from 'react'
import { Button, FormField, Input } from '@syntelnet/ui-react'
import { GenesiScope } from '@syntelnet/ui-react/experimental'
import { Nested } from './Nested'
import { NorteEdit } from './NorteEdit'
import { SulEdit } from './SulEdit'
import { norte } from './norte.js'
import { sul } from './sul.js'

type Mode = 'light' | 'dark'
const query = new URLSearchParams(location.search)
const long = query.has('long')
const area = 'grid content-start justify-items-start gap-3 p-6'

export function App() {
  const [state, setState] = useState({ norte: (query.get('norte') ?? 'light') as Mode, sul: (query.get('sul') ?? 'dark') as Mode, swap: 'norte', density: undefined as string | undefined })
  const change = (next: Partial<typeof state>) => setState((now) => ({ ...now, ...next }))
  const flip = (name: 'norte' | 'sul') => change({ [name]: state[name] === 'light' ? 'dark' : 'light' })
  // O mesmo controle do Vue: window.__lab.sul = 'light'
  Object.assign(window, { __lab: new Proxy(state, { set: (_, name, value) => (change({ [name]: value }), true) }) })
  return (
    <main className="grid gap-6 p-6 md:grid-cols-2">
      <GenesiScope identity={norte} mode={state.norte} density={state.density} className={area} data-t="norte">
        <h2>Norte</h2>
        <NorteEdit long={long} />
        <Button variant="outline" disabled>Arquivar</Button>
      </GenesiScope>
      <GenesiScope identity={sul} mode={state.sul} density={state.density} className={area} data-t="sul">
        <h2>Sul</h2>
        <SulEdit long={long} />
        <Button variant="link" disabled>Arquivar</Button>
      </GenesiScope>
      {/* Os mesmos componentes, com a identidade trocada na hora */}
      <GenesiScope identity={state.swap === 'norte' ? norte : sul} className={area} data-t="swap">
        <h2>Troca</h2>
        <FormField label="Observação">{(field) => <Input {...field} />}</FormField>
        <Button>Guardar</Button>
      </GenesiScope>
      {/* Sem escopo: o Genesi de sempre */}
      <section className={area} data-t="plain">
        <h2>Sem escopo</h2>
        <FormField label="Observação">{(field) => <Input {...field} />}</FormField>
        <Button onClick={() => flip('norte')}>Tema do Norte</Button>
        <Button onClick={() => flip('sul')}>Tema do Sul</Button>
        <Button onClick={() => change({ swap: state.swap === 'norte' ? 'sul' : 'norte' })}>Trocar identidade</Button>
      </section>
      <Nested />
    </main>
  )
}
