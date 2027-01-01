'use client'
import { useContext, useEffect, useId, useReducer, useRef, useState, type ReactNode } from 'react'
import { BarController, BarElement, CategoryScale, Chart, Filler, Legend, LinearScale, LineController, LineElement, PointElement, Tooltip } from 'chart.js'
import { SERIES_LIMIT, chartConfig, fontArrived, chartValue, hasData, paperSize, seriesTotal } from '@genesi/core/chart'
import { reducedMotion } from '@genesi/core/motion'
import { Button } from '../../components/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/select'
import { ScopeContext } from '../../scope/scope'
import { useMessages } from '../../lib/messages'

Chart.register(LineController, BarController, LineElement, BarElement, PointElement, LinearScale, CategoryScale, Filler, Tooltip, Legend)

/** null: sem dado. Zero e negativo são valores */
export type ChartSeries = { name: string; data: Array<number | null | undefined> }
export type ChartPeriod = { value: number; label: string }

/**
 * Gráfico com título, escolha de período e os estados de carregando, erro e vazio, sempre na mesma altura. Cores
 * (chart-1 a chart-5), letras e linhas vêm do tema e mudam junto com claro e escuro. "Ver como tabela" mostra os
 * mesmos números, para o leitor de tela e para conferir. Depende do chart.js, instalado pelo projeto.
 * No papel, o gráfico sai claro, na largura da folha e com traço ou trama em cada série. Dentro de um GenesiScope, as
 * séries têm essa marca também na tela.
 *
 *   <ChartPanel title="Cadastros por dia" unit="cadastros" period={period} onPeriodChange={setPeriod}
 *     categories={['14/12', '15/12']} series={[{ name: 'Manual', data: [3, 5] }]} />
 *
 * series: o desenho mostra as cinco primeiras; as outras, só a tabela. period: com ele (e periods), aparece a escolha de período.
 */
export function ChartPanel({ title, description = '', headingLevel = 2, type = 'line', categories = [], series = [], unit = '', format, summary = '', horizontal = false, categoryLabel, stacked = false, loading = false, error = '', periods, height = 280, period = null, onPeriodChange, empty: emptySlot, onRetry }: {
  title: string
  description?: string
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6
  type?: 'line' | 'area' | 'bar'
  categories?: string[]
  series?: ChartSeries[]
  unit?: string
  /** Escreve cada valor, no lugar de número e unidade. O que falta chega como null */
  format?: (value: number | null) => string
  /** O que o gráfico diz, para o leitor de tela. Sem ele, o total de cada série, que não serve para saldo, taxa nem desvio */
  summary?: string
  /** Barras deitadas, para nome comprido. Com uma série só, o valor vai escrito ao lado da barra */
  horizontal?: boolean
  /** Título da primeira coluna da tabela */
  categoryLabel?: string
  stacked?: boolean
  loading?: boolean
  error?: string
  periods?: ChartPeriod[]
  height?: number
  period?: number | null
  onPeriodChange?: (period: number) => void
  empty?: ReactNode
  onRetry?: () => void
}) {
  const m = useMessages()
  const id = useId()
  const [asTable, setAsTable] = useState(false)
  const choices: ChartPeriod[] = periods ?? m.chart.periods
  const number = new Intl.NumberFormat(m.locale)
  const written = (value: number | null) => (value === null ? m.chart.missing : number.format(value))
  const withUnit = (value: number | null) => (format ? format(value) : value === null ? m.chart.missing : `${number.format(value)}${unit ? ` ${unit}` : ''}`)
  const cell = (value: unknown) => (format ?? written)(chartValue(value))
  const empty = !hasData(series)
  const spoken = summary || m.chart.summary(series.map((item) => `${item.name}: ${withUnit(seriesTotal(item))}`).join('; '))
  const omitted = series.slice(SERIES_LIMIT).map((item) => item.name)
  const drawing = !loading && !error && !empty && !asTable
  const Heading = `h${headingLevel}` as const

  // Desenha de novo quando o tema muda (atributos no <html>; o do escopo está em key)
  const [theme, retheme] = useReducer((count: number) => count + 1, 0)
  useEffect(() => {
    const observer = new MutationObserver(retheme)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-genesi-scope', 'data-genesi-mode'] })
    return () => observer.disconnect()
  }, [])

  const scope = useContext(ScopeContext)
  const canvas = useRef<HTMLCanvasElement>(null)
  const sheet = paperSize(height)
  // A função de escrever os valores pode ser outra a cada desenho da tela: vale o texto que ela dá
  const texts = series.map((item) => categories.map((_, index) => withUnit(chartValue(item.data?.[index]))))
  const key = JSON.stringify([type, stacked, horizontal, categories, series, texts, height, m.locale, scope?.attributes])
  useEffect(() => {
    const element = canvas.current
    if (!drawing || !element) return
    let chart: Chart | undefined
    const paint = (paper = false, animate = !reducedMotion()) => {
      chart?.destroy()
      // Tema lido do CSS (os tokens são "R G B")
      const css = getComputedStyle(element)
      if (paper) Object.assign(element, sheet)
      chart = new Chart(element, chartConfig({
        type, stacked, horizontal, categories, series,
        height: paper ? sheet.height : height,
        format: withUnit,
        number: (value) => number.format(value),
        read: (name) => css.getPropertyValue(name),
        font: css.fontFamily,
        paper,
        animate,
      }))
    }
    paint()
    // O navegador avisa já com o CSS do papel valendo e espera o desenho terminar. As folhas ele conta antes: por isso
    // a proporção do papel está no CSS do canvas
    const print = window.matchMedia?.('print')
    const onPrint = (event: MediaQueryListEvent) => paint(event.matches)
    print?.addEventListener?.('change', onPrint)
    const onFont = (event: Event) => { if (fontArrived(event, getComputedStyle(element).fontFamily)) paint(Boolean(print?.matches), false) }
    document.fonts?.addEventListener?.('loadingdone', onFont)
    return () => {
      print?.removeEventListener?.('change', onPrint)
      document.fonts?.removeEventListener?.('loadingdone', onFont)
      chart?.destroy()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawing, key, theme])

  return (
    <section className="flex min-w-0 flex-col border border-border bg-card print:break-inside-avoid" aria-labelledby={`${id}-title`}>
      <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2 px-4 pt-4 sm:px-5">
        <div className="min-w-0">
          <Heading id={`${id}-title`} className="text-base font-semibold">{title}</Heading>
          {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
        </div>
        {period !== null && choices.length > 0 && (
          <Select value={String(period)} onValueChange={(value) => onPeriodChange?.(Number(value))}>
            <SelectTrigger className="h-8 w-32 text-sm" aria-label={m.chart.periodOf(title)}><SelectValue /></SelectTrigger>
            <SelectContent>
              {choices.map((option) => <SelectItem key={option.value} value={String(option.value)}>{option.label}</SelectItem>)}
            </SelectContent>
          </Select>
        )}
      </header>

      <div className="relative px-2 pb-2 pt-3 sm:px-3 print:!h-auto" style={{ height: `${height + 20}px` }}>
        {loading ? (
          <div className="flex h-full items-end gap-2 px-3 pb-8" aria-busy="true">
            {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => <span key={n} className="flex-1 animate-pulse bg-layer-accent" style={{ height: `${25 + ((n * 37) % 60)}%` }} aria-hidden="true" />)}
            <span className="sr-only">{m.chart.loading}</span>
          </div>
        ) : error ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-4 text-center" role="alert">
            <p className="text-sm text-error">{error}</p>
            <Button variant="outline" size="sm" onClick={onRetry}>{m.chart.retry}</Button>
          </div>
        ) : empty ? (
          <div className="flex h-full items-center justify-center px-4 text-center text-sm text-muted-foreground">{emptySlot ?? m.chart.empty}</div>
        ) : asTable ? (
          <div className="h-full overflow-auto px-2 print:h-auto print:overflow-visible">
            <table className="w-full text-sm tabular-nums">
              <caption className="sr-only">{title}</caption>
              <thead className="sticky top-0 bg-card">
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th scope="col" className="py-2 pr-4 font-normal">{categoryLabel ?? m.chart.category}</th>
                  {series.map((item) => <th key={item.name} scope="col" className="py-2 pr-4 text-right font-normal">{item.name}</th>)}
                </tr>
              </thead>
              <tbody>
                {categories.map((label, index) => (
                  <tr key={label} className="border-b border-border">
                    <th scope="row" className="py-1.5 pr-4 text-left font-normal">{label}</th>
                    {series.map((item) => <td key={item.name} className="py-1.5 pr-4 text-right">{cell(item.data[index])}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <>
            <p className="sr-only">{spoken}</p>
            <div className="relative h-full print:h-auto"><canvas ref={canvas} className="print:!h-auto print:!w-full" style={{ aspectRatio: `${sheet.width} / ${sheet.height}` }} aria-hidden="true" /></div>
          </>
        )}
      </div>

      {omitted.length > 0 && drawing && <p className="px-4 pb-3 text-xs text-muted-foreground sm:px-5">{m.chart.omitted(omitted)}</p>}
      {!loading && !error && !empty && (
        <footer className="flex justify-end border-t border-border px-2 py-1 print:hidden">
          <Button variant="ghost" size="sm" aria-pressed={asTable} onClick={() => setAsTable(!asTable)}>
            {asTable ? m.chart.showChart : m.chart.showTable}
          </Button>
        </footer>
      )}
    </section>
  )
}
