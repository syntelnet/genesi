import { useState } from 'react'
import { CodeSnippet, ContentSwitcher } from '@syntelnet/ui-react'
import { GenesiScope } from '@syntelnet/ui-react/experimental'
import { Approval } from '../../../../experiments/identity/react/src/Approval'
import { PieceSet } from '../../../../experiments/identity/react/src/PieceSet'
import approvalCode from '../../../../experiments/identity/react/src/Approval.tsx?raw'
import { checkForm } from '../../../docs/src/playground/lab.js'
import { css, text, ways } from '../../../docs/src/playground/ui.js'
import { usePlayground } from './usePlayground'

export function Recipes() {
  const { lab, state } = usePlayground()
  const [values, setValues] = useState(lab.ids[0])
  return (
    <main className={css.main}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl"><h1 className={css.title}>A mesma peça, três receitas</h1><p className={css.note}>{text.recipes}</p></div>
        <ContentSwitcher value={values} onValueChange={setValues} label="Valores de qual identidade" size="sm" options={lab.ids.map((id) => ({ value: id, label: state.slots[id].label }))} />
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        {ways.map(({ form, label, note }) => {
          const { recipes } = lab.forms[form as keyof typeof lab.forms]
          const { total, problems } = checkForm(form, recipes)
          return (
            <section key={form} className={css.column} aria-label={label}>
              <div className={css.head}><h2 className={css.title}>{label}</h2><p className={css.note}>{`${note}. ${total} combinações conferidas, ${problems.length} problemas.`}</p></div>
              <GenesiScope identity={{ name: values, recipes }} mode={lab.modeOf(values)} className={css.scope} data-way={form}><PieceSet /><Approval /></GenesiScope>
            </section>
          )
        })}
      </div>
      <section className={css.column} aria-label="A composição de fora">
        <div className={css.head}><h2 className={css.title}>A composição de fora</h2><p className={css.note}>{text.approval}</p><p className={css.note}>{text.usage}</p></div>
        <div className="p-4"><CodeSnippet variant="multi" language="javascript" label="Código da composição de fora" code={approvalCode} /></div>
      </section>
    </main>
  )
}
