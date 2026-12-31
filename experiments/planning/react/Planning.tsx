import { useEffect, useMemo, useRef, useState } from 'react'
import { Button, Checkbox, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@syntelnet/ui-react'
import { ChartPanel } from '@syntelnet/ui-react/chart-panel'
import { ExplainerStage, MotionPlayer } from '@syntelnet/ui-react/explainer'
import { PLAN, describe, type LOCALES, type Plan } from '../shared/content.js'
import { css } from '../shared/looks.js'
import { BEATS, curvesOf, timing } from '../shared/scene.js'
import { Risk } from './Risk'
import { Scene } from './Scene'
import type { Look } from './types'

/** Uma mudança de prazo, em gráfico, tabela, animação e papel. sheet: como sai na folha A4. A identidade vem do GenesiScope em volta */
export function Planning({ plan = PLAN, locale = 'pt-BR', look, sheet = false }: { plan?: Plan; locale?: keyof typeof LOCALES; look: Look; sheet?: boolean }) {
  const view = useMemo(() => describe(plan, locale), [plan, locale])
  const told = useMemo(() => timing(view), [view])
  const { words, changed, chart, story, lines } = view
  const [frames, setFrames] = useState(false)
  const [checked, setChecked] = useState<Record<string, boolean>>({ roteiro: true })
  const root = useRef<HTMLElement>(null)
  const [curves, setCurves] = useState<ReturnType<typeof curvesOf>>()
  useEffect(() => setCurves(curvesOf(root.current!)), [])
  return (
    <article ref={root} className={`${css.root} ${sheet ? css.sheet : ''}`} lang={locale} data-planning>
      <header>
        <h2 className={css.title}>{view.title}</h2>
        <p className={css.note} data-at>{view.measured}</p>
      </header>

      <section className={css.section} data-change>
        <h3 className={css.heading}>{`${words.change}: ${changed.item}`}</h3>
        <dl className={css.facts}>
          <div><dt className={css.term}>{words.due}</dt><dd className={css.value}>{changed.due}</dd></div>
          <div><dt className={css.term}>{words.forecast}</dt><dd className={css.value}>{changed.forecast}</dd></div>
          <div><dt className={css.term}>{words.deviation}</dt><dd className={css.value} data-deviation>{changed.deviation}</dd></div>
          <div><dt className={css.term}>{words.risk}</dt><dd className={css.value}><Risk risk={changed.risk} /></dd></div>
        </dl>
      </section>

      <ChartPanel title={words.chart} headingLevel={3} horizontal type="bar" categories={chart.categories} series={chart.series} format={view.format} summary={chart.summary} categoryLabel={words.item} height={Math.max(280, lines.length * 48)} empty={words.none} />

      <section className={css.section} data-story>
        <div className={css.head}>
          <h3 className={css.heading}>{words.explanation}</h3>
          {!sheet && <Button variant="outline" size="sm" className="print:hidden" onClick={() => setFrames(!frames)}>{frames ? words.player : words.frames}</Button>}
        </div>
        {!sheet && !frames && (
          <div className="print:hidden" data-player>
            <MotionPlayer key={locale} duration={told.duration} chapters={told.chapters} captions={told.captions} label={words.video(changed.item)} autoplay={false}>
              {(time, scale) => <ExplainerStage time={time} scale={scale} className={look.stage}><Scene time={told.sceneTime(time)} view={view} look={look} curves={curves} /></ExplainerStage>}
            </MotionPlayer>
          </div>
        )}
        {/* A mesma explicação, parada: no papel, sempre; na tela, para quem preferir */}
        <ol className={`${css.steps} ${!sheet && !frames ? 'hidden print:grid' : ''}`} data-steps>
          {BEATS.map((beat, index) => (
            <li key={beat.start} className={css.step}>
              <div className={`border border-border ${look.stage}`}><Scene time={beat.hold} view={view} look={look} still /></div>
              <p className={css.stepText}>{index + 1}. {story[index]}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className={css.section} data-table>
        <h3 className={css.heading}>{words.table}</h3>
        <Table>
          <TableHeader>
            <TableRow>{(['item', 'due', 'forecast', 'deviation', 'risk', 'checked'] as const).map((word) => <TableHead key={word} scope="col" className={css.column}>{words[word]}</TableHead>)}</TableRow>
          </TableHeader>
          <TableBody>
            {lines.map((line) => (
              <TableRow key={line.id}>
                <TableCell className={css.item}><span className="font-medium">{line.item}</span><span className={css.action}>{`${words.action}: ${line.action}${line.by ? `, ${line.by}` : ''}.`}</span></TableCell>
                <TableCell className={css.cell}>{line.due}</TableCell>
                <TableCell className={css.cell}>{line.forecast}</TableCell>
                <TableCell className={css.cell}>{line.deviation}</TableCell>
                <TableCell className={css.cell}><Risk risk={line.risk} /></TableCell>
                <TableCell className={css.cell}><Checkbox checked={checked[line.id] ?? false} onCheckedChange={(value) => setChecked({ ...checked, [line.id]: value === true })} aria-label={words.check(line.item)} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <p className={css.note}>{words.note}</p>
      </section>
    </article>
  )
}
