import { useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Button } from '@syntelnet/ui-react'
import { describe, type LOCALES, type Plan } from '../../planning/shared/content.js'
import type { Look } from '../../planning/react/types'
import { compose, titleSize, valueSize } from '../shared/compose.js'
import { clamp, moveBy } from '../shared/deck.js'
import '../shared/formats.css'
import { Bars } from './Bars'

const kinds = ['opening', 'evidence', 'decision'] as const

/** Três slides 16:9: abertura, evidência e decisão. Impresso, sai um por página. look: o desenho da identidade (planning/shared/looks.js) */
export function Slides({ plan, locale = 'pt-BR', look }: { plan: Plan; locale?: keyof typeof LOCALES; look: Look }) {
  const { words, measured, opening, evidence, decision } = useMemo(() => compose(describe(plan, locale)), [plan, locale])
  const root = useRef<HTMLElement>(null)
  const [at, setAt] = useState(0)
  const [all, setAll] = useState(false)
  const [moved, setMoved] = useState(false)
  const titles = [opening.title, evidence.title, decision.title]
  const go = (next: number) => {
    const target = clamp(next, kinds.length)
    if (target !== at) { setAt(target); setMoved(true) }
  }
  const onKey = (event: KeyboardEvent) => {
    const next = all ? null : moveBy(event, at, kinds.length)
    if (next === null) return
    event.preventDefault()
    go(next)
  }
  const slide = (index: number) => ({
    className: `fmt-slide fmt-${kinds[index]}`, role: 'group', 'aria-roledescription': words.slide, 'aria-label': words.position(index + 1, kinds.length),
    'data-current': index === at || undefined, 'data-moved': (moved && index === at) || undefined,
  })
  const end = (index: number, notes: string[]) => (
    <div className="grid gap-[1em]">
      {notes.length > 0 && <div className="fmt-notes">{notes.map((note) => <p key={note}>{note}</p>)}</div>}
      <div className="fmt-foot"><span>{measured}</span><span>{index + 1}</span></div>
    </div>
  )
  return (
    <section ref={root} className="fmt-deck" role="group" tabIndex={0} lang={locale} aria-roledescription={words.deck} aria-label={opening.kicker} aria-description={all ? undefined : words.keys} data-all={all || undefined} data-slides onKeyDown={onKey}>
      <div className="fmt-stage">
        <div {...slide(0)}>
          <div className="fmt-canvas">
            <div className="fmt-lead">
              <svg className="fmt-mark" viewBox="-26 -26 52 52" aria-hidden="true"><path d={look.forecast} /></svg>
              <div><p className="fmt-kicker">{opening.kicker}</p><h2 data-size={titleSize(opening.title)}>{opening.title}</h2></div>
            </div>
            <div className="fmt-big"><p className="fmt-value" data-size={valueSize(opening.value)}>{opening.value}</p><p className="fmt-kicker">{opening.note}</p></div>
            <div className="fmt-foot"><span>{measured}</span></div>
          </div>
        </div>
        <div {...slide(1)}>
          <div className="fmt-canvas">
            <div className="fmt-head"><h2 data-size={titleSize(evidence.title)}>{evidence.title}</h2>{evidence.item && <p className="fmt-kicker">{evidence.item}</p>}</div>
            {evidence.chart ? <Bars chart={evidence.chart} label={words.figure} /> : <p className="fmt-empty">{evidence.empty}</p>}
            {end(1, evidence.notes)}
          </div>
        </div>
        <div {...slide(2)}>
          <div className="fmt-canvas">
            <div className="fmt-head"><h2 data-size={titleSize(decision.title)}>{decision.title}</h2></div>
            <ul className="fmt-actions">{decision.actions.map((item) => <li key={item.id}><span className="fmt-due">{item.by}</span><span>{item.action}</span><span className="fmt-of">{item.short}</span></li>)}</ul>
            {end(2, decision.notes)}
          </div>
        </div>
      </div>
      <div className="fmt-bar">
        {!all && (
          <>
            <Button size="sm" variant="outline" disabled={at === 0} aria-label={words.previous} onClick={() => go(at - 1)}><span aria-hidden="true">←</span></Button>
            <span className="fmt-count" aria-live="polite">{words.position(at + 1, kinds.length)}<span className="sr-only">: {titles[at]}</span></span>
            <Button size="sm" variant="outline" disabled={at === kinds.length - 1} aria-label={words.next} onClick={() => go(at + 1)}><span aria-hidden="true">→</span></Button>
            <Button size="sm" variant="outline" onClick={() => root.current?.requestFullscreen()}>{words.full}</Button>
          </>
        )}
        <Button size="sm" variant="outline" onClick={() => setAll(!all)}>{all ? words.one : words.all}</Button>
      </div>
    </section>
  )
}
