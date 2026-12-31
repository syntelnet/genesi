import { Fragment, useMemo } from 'react'
import { describe, type LOCALES, type Plan } from '../../planning/shared/content.js'
import { Risk } from '../../planning/react/Risk'
import { compose } from '../shared/compose.js'
import '../shared/formats.css'
import { Bars } from './Bars'

/** Um memorando A4: a conclusão primeiro, depois motivo, pedido, figura e a lista completa. Uma folha; com muitos itens, só a tabela continua */
export function Memo({ plan, locale = 'pt-BR' }: { plan: Plan; locale?: keyof typeof LOCALES }) {
  const { words, memo } = useMemo(() => compose(describe(plan, locale)), [plan, locale])
  return (
    <article className="fmt-memo" lang={locale} data-memo>
      <header><p className="fmt-memo-label">{words.memo}</p><h2>{memo.title}</h2></header>
      <dl className="fmt-meta">{memo.meta.map(([term, value]) => <Fragment key={term}><dt>{term}</dt><dd>{value}</dd></Fragment>)}</dl>
      <p className="fmt-memo-lead">{memo.lead}</p>
      {memo.reason && <section><h3>{words.why}</h3><p>{memo.reason}</p></section>}
      {memo.actions.length > 0 && <section><h3>{words.request}</h3><ol className="fmt-actions">{memo.actions.map((item) => <li key={item.id}>{item.action}, <span className="fmt-due">{item.by}</span> ({item.item}).</li>)}</ol></section>}
      {memo.chart ? <figure><Bars chart={memo.chart} label={words.figure} full /><figcaption>{words.figure}. {memo.missing} {memo.left}</figcaption></figure> : <p>{words.noFigure}</p>}
      <section>
        <h3>{words.table}</h3>
        <div className="fmt-memo-table" tabIndex={0} role="region" aria-label={words.table}>
          <table>
            <thead><tr>{memo.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
            <tbody>{memo.lines.map((line) => <tr key={line.id}><th scope="row">{line.item}</th><td>{line.due}</td><td>{line.forecast}</td><td>{line.deviation}</td><td><Risk risk={line.risk} /></td></tr>)}</tbody>
          </table>
        </div>
      </section>
      <p className="fmt-memo-label">{memo.note}</p>
    </article>
  )
}
