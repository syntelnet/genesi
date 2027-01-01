import type { CSSProperties } from 'react'
import type { Chart } from './types'

/** Desvio por item, em texto e barra. A barra é só desenho: nome, valor e unidade são texto, na tela, no slide e no papel. full: nome inteiro */
export function Bars({ chart, label, full = false }: { chart: Chart; label: string; full?: boolean }) {
  return (
    <ul className="fmt-bars" aria-label={label} style={{ '--zero': `${chart.zero}%` } as CSSProperties}>
      {chart.items.map((bar) => (
        <li key={bar.id}>
          <span>{full ? bar.item : bar.short}</span>
          <span className="fmt-track" aria-hidden="true"><span className="fmt-fill" style={{ '--start': `${bar.start}%`, '--size': `${bar.size}%` } as CSSProperties} /></span>
          <span className="fmt-value">{bar.deviation}</span>
        </li>
      ))}
    </ul>
  )
}
