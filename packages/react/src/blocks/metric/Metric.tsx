import { ArrowDownRight, ArrowRight, ArrowUpRight, Minus } from 'lucide-react'
import { cn } from '../../lib/utils'
import { useMessages } from '../../lib/messages'
import { useNavigation } from '../../lib/navigation'

/**
 * Um número da tela: rótulo, valor e, se houver, a variação. Altura fixa, também carregando, para nada pular quando
 * o número chega. Use dentro de MetricGroup.
 *
 * delta: variação em %, positiva ou negativa. inverse: quando cair é bom (ex.: chamados abertos).
 * href: o número inteiro vira link para a lista que ele conta.
 */
export function Metric({ label, value = null, format = 'number', delta = null, deltaLabel = '', inverse = false, description = '', loading = false, href = '' }: {
  label: string
  value?: number | string | null
  format?: 'number' | 'percent' | 'text'
  delta?: number | null
  deltaLabel?: string
  inverse?: boolean
  description?: string
  loading?: boolean
  href?: string
}) {
  const m = useMessages()
  const number = new Intl.NumberFormat(m.locale)
  const percent = new Intl.NumberFormat(m.locale, { maximumFractionDigits: 1 })
  const { link: Link } = useNavigation()
  const shown = value === null || value === undefined || value === '' ? null : format === 'text' || typeof value === 'string' ? String(value) : format === 'percent' ? `${percent.format(value)}%` : number.format(value)
  const trend = delta === null || delta === undefined ? null : {
    Icon: delta > 0 ? ArrowUpRight : delta < 0 ? ArrowDownRight : Minus,
    color: (inverse ? delta < 0 : delta > 0) ? 'text-success' : (inverse ? delta > 0 : delta < 0) ? 'text-error' : 'text-muted-foreground',
    text: `${delta > 0 ? '+' : delta < 0 ? '−' : ''}${percent.format(Math.abs(delta))}%`,
    spoken: delta > 0 ? m.metric.up : delta < 0 ? m.metric.down : m.metric.same,
  }
  const className = cn(
    'group relative flex min-h-[8.5rem] break-inside-avoid flex-col bg-card p-4 sm:p-5',
    href && 'transition-colors duration-100 hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
  )
  const content = (
    <>
      <span className="flex items-start justify-between gap-3 text-sm text-muted-foreground">
        {label}
        {href && <ArrowRight className="h-4 w-4 shrink-0 text-link transition-transform group-hover:translate-x-0.5" aria-hidden="true" />}
      </span>
      {loading ? (
        <>
          <span className="mt-3 block h-10 w-28 animate-pulse bg-layer-accent" aria-hidden="true" />
          <span className="mt-auto block h-4 w-36 max-w-full animate-pulse bg-layer-accent" aria-hidden="true" />
          <span className="sr-only">{m.common.loading}</span>
        </>
      ) : (
        <>
          <span className="mt-2 font-heading text-4xl font-semibold leading-tight tabular-nums text-foreground">
            {shown !== null ? shown : <><span aria-hidden="true">–</span><span className="sr-only">{m.metric.missing}</span></>}
          </span>
          {(trend || description) && (
            <span className="mt-auto flex flex-wrap items-center gap-x-2 pt-2 text-xs">
              {trend && (
                <span className={cn('inline-flex items-center gap-0.5 font-semibold tabular-nums', trend.color)}>
                  <trend.Icon className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only">{trend.spoken}</span>{trend.text}
                </span>
              )}
              <span className="text-muted-foreground">{trend ? deltaLabel : description}</span>
            </span>
          )}
        </>
      )}
    </>
  )
  return href ? <Link href={href} className={className} aria-busy={loading || undefined}>{content}</Link> : <div className={className} aria-busy={loading || undefined}>{content}</div>
}
