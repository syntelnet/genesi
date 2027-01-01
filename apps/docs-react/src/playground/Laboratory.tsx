import type { ChangeEvent } from 'react'
import { Button, ContentSwitcher } from '@syntelnet/ui-react'
import { GenesiScope } from '@syntelnet/ui-react/experimental'
import { MODES, css } from '../../../docs/src/playground/ui.js'
import { Editor } from './Editor'
import { Specimen } from './Specimen'
import { usePlayground } from './usePlayground'

/** Uma identidade: o que se escolhe para o trecho e o trecho */
function IdentityColumn({ id }: { id: string }) {
  const { lab, state } = usePlayground()
  const slot = state.slots[id]
  const choose = (name: string) => (event: ChangeEvent<HTMLSelectElement>) => lab.set(id, { [name]: event.target.value })
  return (
    <section className={css.column} aria-label={slot.label}>
      <div className={css.head}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className={css.title}>{slot.label}</h2>
          <ContentSwitcher value={slot.mode} label={`Tema de ${slot.label}`} size="sm" options={MODES} onValueChange={(mode) => lab.set(id, { mode })} />
        </div>
        <div className={css.options}>
          <label className={css.option}>Densidade
            <select className={css.select} value={slot.density} onChange={choose('density')}><option value="">Normal</option>{lab.densities(id).map((name) => <option key={name}>{name}</option>)}</select>
          </label>
          <label className={css.option}>Forma (receitas)
            <select className={css.select} value={slot.form} onChange={choose('form')}>{Object.entries(lab.forms).map(([value, form]) => <option key={value} value={value}>{(form as { label: string }).label}</option>)}</select>
          </label>
          <label className={css.option}>Composição da janela
            <select className={css.select} value={slot.structure} onChange={choose('structure')}>{lab.structures.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select>
          </label>
        </div>
      </div>
      <GenesiScope identity={slot.identity} mode={lab.modeOf(id) as 'light' | 'dark'} density={slot.density || undefined} className={css.scope} data-column={id}>
        <Specimen structure={slot.structure} status={'success' in slot.valid.modes.light} />
      </GenesiScope>
    </section>
  )
}

export function Laboratory() {
  const { lab, state } = usePlayground()
  return (
    <div className={css.lab}>
      <Editor />
      <main className={css.main}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className={css.title}>Identidades lado a lado</h1>
          <Button size="sm" variant="outline" aria-pressed={state.compare} onClick={() => lab.view({ compare: !state.compare })}>{state.compare ? 'Ocultar o padrão' : 'Comparar com o padrão'}</Button>
        </div>
        <div className={state.compare ? css.three : css.columns}>
          {lab.ids.map((id) => <IdentityColumn key={id} id={id} />)}
          {state.compare && (
            <section className={css.column} aria-label="Padrão do Genesi.">
              <div className={css.head}><h2 className={css.title}>Padrão do Genesi<span className="genesi-dot">.</span></h2><p className={css.note}>Sem identidade própria: as peças do pacote, nas cores desta página.</p></div>
              <div className={css.scope} data-column="padrao"><Specimen /></div>
            </section>
          )}
        </div>
      </main>
    </div>
  )
}
