import { useMemo, useState } from 'react'
import { ContentSwitcher, PrintButton } from '@syntelnet/ui-react'
import { DatePicker } from '@syntelnet/ui-react/date-picker'
import { GenesiScope } from '@syntelnet/ui-react/experimental'
import { CASES, withForecast } from '../../../../experiments/planning/shared/content.js'
import { looks } from '../../../../experiments/planning/shared/looks.js'
import { VISION, filterValues } from '../../../../experiments/planning/shared/vision.js'
import page from '../../../../experiments/planning/shared/page.css?inline'
import { Planning as Example } from '../../../../experiments/planning/react/Planning'
import { Series } from '../../../../experiments/planning/react/Series'
import { Memo } from '../../../../experiments/formats/react/Memo'
import { Slides } from '../../../../experiments/formats/react/Slides'
import { css, planning, text } from '../../../docs/src/playground/ui.js'
import { usePlayground } from './usePlayground'

export function Planning() {
  const { lab, state } = usePlayground()
  const [locale, setLocale] = useState('pt-BR')
  const [sample, setSample] = useState('exemplo')
  // Sem escolha, vale a data do exemplo; vazia, o item fica sem previsão
  const [forecast, setForecast] = useState<string | null>(null)
  const plan = useMemo(() => (forecast === null ? CASES[sample] : withForecast(CASES[sample], CASES[sample].changed, forecast)), [sample, forecast])
  const shown = plan.entries.find((entry) => entry.id === plan.changed)?.forecast ?? ''
  const [view, setView] = useState('screen')
  const [vision, setVision] = useState('comum')
  return (
    <>
      {/* @page vale para o documento inteiro: só existe enquanto esta página está aberta */}
      <style>{page}</style>
      <svg className="absolute h-0 w-0" aria-hidden="true">{Object.entries(VISION).map(([key, item]) => <filter key={key} id={`visao-${key}`}><feColorMatrix type="matrix" values={filterValues(item.matrix)} /></filter>)}</svg>
      <main className={`${css.main} print:block print:p-0`}>
        <div className="flex flex-wrap items-start justify-between gap-3 print:hidden">
          <div className="max-w-2xl"><h1 className={css.title}>Planejamento</h1><p className={css.note}>{text.planning}</p></div>
          <PrintButton size="sm" />
        </div>
        <div className="flex flex-wrap items-end gap-4 print:hidden">
          <ContentSwitcher value={view} onValueChange={setView} label="Visualização" size="sm" options={planning.views} />
          <ContentSwitcher value={locale} onValueChange={setLocale} label="Idioma" size="sm" options={planning.locales} />
          <label className={`${css.option} w-52`}>Dados<select value={sample} onChange={(event) => { setSample(event.target.value); setForecast(null) }} className={css.select}>{planning.cases.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
          <label className={`${css.option} w-44`}>Nova previsão<DatePicker value={shown} onValueChange={setForecast} /></label>
          <label className={`${css.option} w-40`}>Visão<select value={vision} onChange={(event) => setVision(event.target.value)} className={css.select}>{Object.entries(VISION).map(([key, item]) => <option key={key} value={key}>{item.label}</option>)}</select></label>
        </div>
        <div className={`${['screen', 'slides'].includes(view) ? 'grid gap-4 xl:grid-cols-2' : 'grid gap-4'} print:block`} style={vision === 'comum' ? undefined : { filter: `url(#visao-${vision})` }}>
          {lab.ids.map((id, at) => (
            <section key={id} className={`${css.column} print:block print:border-0 ${at ? 'print:break-before-page' : ''}`} aria-label={state.slots[id].label} data-identity={id}>
              <div className={`${css.head} print:hidden`}><h2 className={css.title}>{state.slots[id].label}</h2></div>
              <GenesiScope identity={state.slots[id].identity} mode={lab.modeOf(id)} className="grid min-w-0 content-start gap-10 bg-background p-4 sm:p-6 print:block print:p-0">
                {view === 'slides' ? <Slides look={looks[id]} plan={plan} locale={locale} /> : view === 'memo' ? <Memo plan={plan} locale={locale} /> : <Example look={looks[id]} plan={plan} locale={locale} sheet={view === 'sheet'} />}
                {view === 'screen' && <div className="grid min-w-0 gap-3 print:hidden"><p className="text-sm text-muted-foreground">{text.weeks}</p><Series /></div>}
              </GenesiScope>
            </section>
          ))}
        </div>
      </main>
    </>
  )
}
