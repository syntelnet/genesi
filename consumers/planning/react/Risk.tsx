import { css, risks } from '../shared/looks.js'
import type { View } from './types'

/** A situação por desenho e nome. A cor só reforça */
export function Risk({ risk }: { risk: View['changed']['risk'] }) {
  const { path, color } = risks[risk.level]
  return (
    <span className={css.risk}>
      <svg viewBox="0 0 24 24" className={`${css.icon} ${color}`} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path} /></svg>
      {risk.label}
    </span>
  )
}
