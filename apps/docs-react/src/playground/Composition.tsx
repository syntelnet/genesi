import { useState } from 'react'
import { Button, CodeSnippet, FormField, Input } from '@syntelnet/ui-react'
import { GenesiScope } from '@syntelnet/ui-react/experimental'
import { NorteEdit } from '../../../../experiments/identity/react/src/NorteEdit'
import { SulEdit } from '../../../../experiments/identity/react/src/SulEdit'
import { SulField } from '../../../../experiments/identity/react/src/SulField'
import norteCode from '../../../../experiments/identity/react/src/NorteEdit.tsx?raw'
import sulCode from '../../../../experiments/identity/react/src/SulEdit.tsx?raw'
import fieldCode from '../../../../experiments/identity/react/src/SulField.tsx?raw'
import { primitivesOf } from '../../../docs/src/playground/lab.js'
import { anatomy, css, text } from '../../../docs/src/playground/ui.js'
import { usePlayground } from './usePlayground'

const SCREENS = {
  norte: { Edit: NorteEdit, FieldParts: FormField, code: norteCode, uses: primitivesOf(norteCode) },
  sul: { Edit: SulEdit, FieldParts: SulField, code: sulCode, uses: primitivesOf(sulCode + fieldCode) },
}
type Name = keyof typeof SCREENS
const common = SCREENS.norte.uses.filter((name) => SCREENS.sul.uses.includes(name))

/** compact: só as duas telas, para a abertura da documentação */
export function Composition({ compact = false }: { compact?: boolean }) {
  const { lab, state } = usePlayground()
  const [swapped, setSwapped] = useState(false)
  return (
    <main className={css.main}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl"><h1 className={css.title}>Mesmas primitivas, estruturas diferentes</h1><p className={css.note}>{compact ? text.sideBySide : text.composition}</p></div>
        <Button size="sm" variant="outline" aria-pressed={swapped} onClick={() => setSwapped(!swapped)}>Trocar as identidades</Button>
      </div>
      {!compact && <p className={css.note} data-common>Nas duas: <code>{common.join(', ')}</code></p>}
      <div className={css.columns}>
        {(lab.ids as Name[]).map((id, at) => {
          const { Edit, FieldParts, code, uses } = SCREENS[id]
          const identity = swapped ? lab.ids[1 - at] : id
          const slot = state.slots[identity]
          const { label } = state.slots[id]
          return (
            <section key={id} className={css.column} aria-label={`Composição ${label}`}>
              <div className={css.head}>
                <h2 className={css.title}>{`Composição ${label}`}</h2>
                <p className={css.note}>{`Com a identidade ${slot.label}${compact ? '' : `. Só nesta: ${uses.filter((name) => !common.includes(name)).join(', ')}`}`}</p>
              </div>
              <GenesiScope identity={slot.identity} mode={lab.modeOf(identity) as 'light' | 'dark'} className={css.scope} data-composition={id}>
                <FieldParts label="Nome" description={text.help} error={text.missing}>{(field) => <Input {...field} autoComplete="off" />}</FieldParts>
                <div className="grid justify-items-start gap-2"><Edit long={false} /></div>
              </GenesiScope>
              {!compact && <div className="grid gap-3 border-t border-border p-4">
                <h3 className="text-sm font-medium">Ordem na janela</h3>
                <ol className="list-decimal pl-5 text-sm text-muted-foreground">{anatomy[id].map((line) => <li key={line}>{line}</li>)}</ol>
                <CodeSnippet variant="multi" language="javascript" label={`Código da composição ${id}`} code={code} />
              </div>}
            </section>
          )
        })}
      </div>
    </main>
  )
}
