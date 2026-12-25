'use client'
import { useEffect, useId, useReducer, useRef, useState, type ReactNode } from 'react'
import { BarController, BarElement, CategoryScale, Chart, Filler, Legend, LinearScale, LineController, LineElement, PointElement, Tooltip, type ChartConfiguration } from 'chart.js'
import { reducedMotion } from '@syntelnet/core/motion'
import { Button } from '../../components/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/select'
import { useMessages } from '../../lib/messages'

Chart.register(LineController, BarController, LineElement, BarElement, PointElement, LinearScale, CategoryScale, Filler, Tooltip, Legend)

export type ChartSeries = { name: string; data: number[] }
export type ChartPeriod = { value: number; label: string }

/**
 * Gráfico com título, escolha de período e os estados de carregando, erro e vazio, sempre na mesma altura. Cores
 * (chart-1 a chart-5), letras e linhas vêm do tema e mudam junto com claro e escuro. "Ver como tabela" mostra os
 * mesmos números, para o leitor de tela e para conferir. Depende do chart.js, instalado pelo projeto.
 *
 *   <ChartPanel title="Cadastros por dia" unit="cadastros" period={period} onPeriodChange={setPeriod}
 *     categories={['14/12', '15/12']} series={[{ name: 'Manual', data: [3, 5] }]} />
 *
 * series: no máximo cinco. period: com ele (e periods), aparece a escolha de período.
 */
export function ChartPanel({ title, description = '', headingLevel = 2, type = 'line', categories = [], series = [], unit = '', stacked = false, loading = false, error = '', periods, height = 280, period = null, onPeriodChange, empty: emptySlot, onRetry }: {
  title: string
  description?: string
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6
  type?: 'line' | 'area' | 'bar'
  categories?: string[]
  series?: ChartSeries[]
  unit?: string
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
  const withUnit = (value: number) => `${number.format(value)}${unit ? ` ${unit}` : ''}`
  const empty = !series.length || series.every((item) => !item.data?.some((value) => Number(value) > 0))
  const total = (item: ChartSeries) => item.data.reduce((sum, value) => sum + Number(value || 0), 0)
  const summary = m.chart.summary(series.map((item) => `${item.name}: ${withUnit(total(item))}`).join('; '))
  const drawing = !loading && !error && !empty && !asTable
  const Heading = `h${headingLevel}` as const

  // Desenha de novo quando o tema muda (classe no <html>)
  const [theme, retheme] = useReducer((count: number) => count + 1, 0)
  useEffect(() => {
    const observer = new MutationObserver(retheme)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    return () => observer.disconnect()
  }, [])

  const canvas = useRef<HTMLCanvasElement>(null)
  const key = JSON.stringify([type, stacked, categories, series, unit, m.locale])
  useEffect(() => {
    if (!drawing || !canvas.current) return
    // Tema lido do CSS (os tokens são "R G B")
    const css = getComputedStyle(canvas.current)
    const color = (name: string, alpha = 1) => `rgb(${css.getPropertyValue(`--${name}`).trim()} / ${alpha})`
    const font = css.fontFamily
    const area = type === 'area'
    const bar = type === 'bar'
    const config = {
      type: bar ? 'bar' : 'line',
      data: {
        labels: categories,
        datasets: series.slice(0, 5).map((item, index) => {
          const tone = `chart-${index + 1}`
          return {
            label: item.name,
            data: item.data,
            borderColor: bar ? color('card') : color(tone),
            backgroundColor: color(tone, area ? 0.12 : 1),
            // Linha fina; barras com 2 px de fundo entre as partes empilhadas
            borderWidth: bar ? (stacked ? { top: 2 } : 0) : 2,
            fill: area,
            tension: 0,
            pointRadius: 0,
            pointHoverRadius: 4,
            pointHoverBackgroundColor: color(tone),
            pointHoverBorderColor: color('card'),
            pointHoverBorderWidth: 2,
            categoryPercentage: 0.7,
            barPercentage: stacked ? 1 : 0.9,
          }
        }),
      },
      options: {
        maintainAspectRatio: false,
        animation: reducedMotion() ? false : { duration: 250 },
        interaction: { mode: 'index', intersect: false },
        font: { family: font },
        scales: {
          x: {
            stacked,
            grid: { display: false },
            border: { color: color('border') },
            ticks: { color: color('muted-foreground'), font: { family: font, size: 12 }, maxRotation: 0, autoSkipPadding: 12 },
          },
          y: {
            stacked,
            beginAtZero: true,
            grid: { color: color('border') },
            border: { display: false },
            ticks: { color: color('muted-foreground'), font: { family: font, size: 12 }, precision: 0, callback: (value: number | string) => number.format(Number(value)) },
          },
        },
        plugins: {
          legend: {
            display: series.length > 1,
            position: 'top',
            align: 'start',
            labels: { color: color('foreground'), font: { family: font, size: 13 }, boxWidth: 8, boxHeight: 8, padding: 16 },
          },
          tooltip: {
            backgroundColor: color('popover'),
            titleColor: color('foreground'),
            bodyColor: color('foreground'),
            borderColor: color('border-strong'),
            borderWidth: 1,
            cornerRadius: 0,
            padding: 10,
            boxWidth: 8,
            boxHeight: 8,
            titleFont: { family: font, size: 12, weight: '600' },
            bodyFont: { family: font, size: 12 },
            callbacks: { label: (item: { dataset: { label?: string }; parsed: { y: number } }) => ` ${item.dataset.label}: ${withUnit(item.parsed.y)}` },
          },
        },
      },
    } as unknown as ChartConfiguration
    const chart = new Chart(canvas.current, config)
    return () => chart.destroy()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawing, key, theme])

  return (
    <section className="flex flex-col border border-border bg-card" aria-labelledby={`${id}-title`}>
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

      <div className="relative px-2 pb-2 pt-3 sm:px-3" style={{ height: `${height + 20}px` }}>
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
          <div className="h-full overflow-auto px-2">
            <table className="w-full text-sm tabular-nums">
              <caption className="sr-only">{title}</caption>
              <thead className="sticky top-0 bg-card">
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th scope="col" className="py-2 pr-4 font-normal">{m.chart.category}</th>
                  {series.map((item) => <th key={item.name} scope="col" className="py-2 pr-4 text-right font-normal">{item.name}</th>)}
                </tr>
              </thead>
              <tbody>
                {categories.map((label, index) => (
                  <tr key={label} className="border-b border-border">
                    <th scope="row" className="py-1.5 pr-4 text-left font-normal">{label}</th>
                    {series.map((item) => <td key={item.name} className="py-1.5 pr-4 text-right">{number.format(item.data[index] ?? 0)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <>
            <p className="sr-only">{summary}</p>
            <div className="relative h-full"><canvas ref={canvas} aria-hidden="true" /></div>
          </>
        )}
      </div>

      {!loading && !error && !empty && (
        <footer className="flex justify-end border-t border-border px-2 py-1">
          <Button variant="ghost" size="sm" aria-pressed={asTable} onClick={() => setAsTable(!asTable)}>
            {asTable ? m.chart.showChart : m.chart.showTable}
          </Button>
        </footer>
      )}
    </section>
  )
}
