'use client'
import { useId, useState, type ReactNode } from 'react'
import { Button } from '../../components/button'
import { cn } from '../../lib/utils'
import { useMessages } from '../../lib/messages'
import { useNavigation } from '../../lib/navigation'

export type RankingRow = { key?: string | number; position?: number | null; name: string; code?: string; value?: number | null; current?: boolean; href?: string }

/**
 * Ranking pronto para mostrar: equipes, regiões, pessoas. Só desenha; quem decide a posição é o servidor, com a
 * regra única coberta por teste. A tela não ordena nem numera: usa position de cada linha.
 *
 *   <RankingList title="Ranking de equipes" unit="vendas" rows={rows} limit={10} allHref="/ranking" />
 *
 * position: posição calculada no servidor (empates repetem o número). current: a organização de quem está vendo;
 * fica marcada e, se estiver além do limite, aparece no fim. A barra é proporcional ao maior valor da lista e só
 * ilustra: o número é a informação.
 */
export function RankingList({ title, description = '', rows = [], unit = '', currentLabel, limit = 0, allHref = '', loading = false, error = '', emptyText, empty, actions, onRetry }: {
  title: string
  description?: string
  rows?: RankingRow[]
  unit?: string
  currentLabel?: string
  limit?: number
  allHref?: string
  loading?: boolean
  error?: string
  emptyText?: string
  empty?: ReactNode
  actions?: ReactNode
  onRetry?: () => void
}) {
  const m = useMessages()
  const number = new Intl.NumberFormat(m.locale)
  const { link: Link } = useNavigation()
  const id = useId()
  const [expanded, setExpanded] = useState(false)
  const max = Math.max(0, ...rows.map((row) => Number(row.value) || 0))
  const cut = limit > 0 && !expanded && rows.length > limit
  // Além do limite, a linha de quem está vendo aparece no fim, depois de um ⋯
  const pinned = cut ? rows.slice(limit).find((row) => row.current) : undefined
  const visible: (RankingRow | { gap: true; key: string })[] = cut ? [...rows.slice(0, limit), ...(pinned ? [{ gap: true as const, key: '⋯' }, pinned] : [])] : rows
  const width = (row: RankingRow) => (max ? `${Math.max(1, ((Number(row.value) || 0) / max) * 100)}%` : '0')
  const position = (row: RankingRow) => (row.position == null ? '—' : `${row.position}º`)

  return (
    <section className="flex flex-col border border-border bg-card" aria-labelledby={`${id}-title`} aria-busy={loading || undefined}>
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-4 pb-3 pt-4 sm:px-5">
        <div className="min-w-0">
          <h2 id={`${id}-title`} className="text-base font-semibold">{title}</h2>
          {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
      </header>

      {loading ? (
        <>
          <div className="grid gap-px" aria-hidden="true">
            {Array.from({ length: Math.min(limit || 5, 8) }, (_, i) => i + 1).map((n) => (
              <div key={n} className="flex items-center gap-3 border-t border-border px-4 py-3 sm:px-5">
                <span className="h-4 w-6 animate-pulse bg-layer-accent" />
                <span className="h-4 flex-1 animate-pulse bg-layer-accent" style={{ maxWidth: `${80 - n * 7}%` }} />
                <span className="h-4 w-10 animate-pulse bg-layer-accent" />
              </div>
            ))}
          </div>
          <p className="sr-only" role="status">{m.rankingList.loading}</p>
        </>
      ) : error ? (
        <div className="flex flex-col items-center gap-3 border-t border-border px-4 py-10 text-center" role="alert">
          <p className="text-sm text-error">{error}</p>
          <Button variant="outline" size="sm" onClick={onRetry}>{m.rankingList.retry}</Button>
        </div>
      ) : !rows.length ? (
        empty ?? <p className="border-t border-border px-4 py-10 text-center text-sm text-muted-foreground">{emptyText ?? m.rankingList.empty}</p>
      ) : (
        <>
          <ol className="border-t border-border" aria-labelledby={`${id}-title`}>
            {visible.map((row) => 'gap' in row ? (
              <li key="⋯" className="border-b border-border px-4 py-1 text-center text-xs text-muted-foreground sm:px-5" aria-hidden="true">⋯</li>
            ) : (
              <li
                key={row.key ?? row.code ?? row.name}
                aria-current={row.current ? 'true' : undefined}
                className={cn('relative flex items-center gap-3 border-b border-border px-4 py-2.5 last:border-b-0 sm:px-5', row.current ? 'bg-accent text-accent-foreground' : 'hover:bg-layer-hover')}
              >
                <span className={cn('w-8 shrink-0 text-right font-heading text-sm tabular-nums', !row.current && 'text-muted-foreground')}>{position(row)}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-2">
                    {row.code && <abbr title={row.name} className="w-7 shrink-0 text-xs font-semibold no-underline">{row.code}</abbr>}
                    {row.href ? (
                      <Link href={row.href} className="truncate text-sm underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">{row.name}</Link>
                    ) : (
                      <span className="truncate text-sm">{row.name}</span>
                    )}
                    {row.current && <span className="shrink-0 bg-primary px-1.5 text-xs leading-5 text-primary-foreground">{currentLabel ?? m.rankingList.current}</span>}
                  </span>
                  <span className="mt-1.5 block h-1 bg-layer-accent" aria-hidden="true"><span className="block h-full bg-primary" style={{ width: width(row) }} /></span>
                </span>
                <span className="w-16 shrink-0 text-right font-heading text-base font-semibold tabular-nums">
                  {number.format(row.value ?? 0)}{unit && <span className="sr-only">{` ${unit}`}</span>}
                </span>
              </li>
            ))}
          </ol>

          <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border py-1 pl-4 pr-2 text-xs text-muted-foreground sm:pl-5">
            <span>{`${rows.length} ${rows.length === 1 ? 'posição' : 'posições'}`}{unit && ` · valores em ${unit}`}</span>
            {cut && allHref ? (
              <Button variant="ghost" size="sm" asChild><Link href={allHref}>{m.rankingList.all}</Link></Button>
            ) : limit > 0 && rows.length > limit ? (
              <Button variant="ghost" size="sm" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
                {expanded ? `Mostrar só os ${limit} primeiros` : `Ver todos (${rows.length})`}
              </Button>
            ) : null}
          </footer>
        </>
      )}
    </section>
  )
}
