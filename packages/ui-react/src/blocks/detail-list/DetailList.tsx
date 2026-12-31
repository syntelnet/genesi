'use client'
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { Check, Copy, X } from 'lucide-react'
import { copyText } from '@syntelnet/core/clipboard'
import { cn } from '../../lib/utils'
import { useMessages } from '../../lib/messages'

export type DetailItem = {
  key: string
  label: string
  value?: ReactNode
  href?: string
  copy?: boolean
  wide?: boolean
  icon?: ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' }>
}

const grid = { 1: '', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-2 lg:grid-cols-3' }
const wide = { 1: '', 2: 'sm:col-span-2', 3: 'sm:col-span-2 lg:col-span-3' }
const empty = (value: unknown) => value === null || value === undefined || value === ''

/**
 * Pares rótulo e valor, para telas e janelas de detalhe.
 *
 *   <DetailList items={[
 *     { key: 'code', label: 'Código', value: 'CLI-2048', copy: true },
 *     { key: 'site', label: 'Site', value: 'https://...', href: 'https://...' },
 *     { key: 'about', label: 'Sobre', value: '...', wide: true },
 *   ]} />
 *
 * Valor vazio aparece como "Não informado". Para desenhar um valor, passe render com a chave:
 * render={{ status: (item) => <StatusIndicator … /> }}. icon no item: ícone antes do rótulo.
 * bar: faixa com moldura, uma célula por item lado a lado (quebra em linhas no celular, sem buraco), para o resumo
 * no alto de um detalhe: situação, com quem está, prioridade.
 * rows: uma linha por item, rótulo à esquerda e valor à direita, separadas por traço; para colunas estreitas, como o
 * painel ao lado de uma conversa.
 */
export function DetailList({ items, columns = 2, bar = false, rows = false, render = {}, className }: {
  items: DetailItem[]
  columns?: 1 | 2 | 3
  bar?: boolean
  rows?: boolean
  render?: Record<string, (item: DetailItem) => ReactNode>
  className?: string
}) {
  const m = useMessages()
  const [copied, setCopied] = useState<string | null>(null)
  const [failed, setFailed] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = async (item: DetailItem) => {
    const done = await copyText(String(item.value))
    setCopied(done ? item.key : null)
    setFailed(done ? null : item.key)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => { setCopied(null); setFailed(null) }, 2500)
  }
  return (
    <div className={className}>
      <dl className={bar ? 'flex flex-wrap gap-px border border-border bg-border' : rows ? 'divide-y divide-border' : cn('grid gap-x-8 gap-y-5', grid[columns])}>
        {items.map((item) => {
          const Icon = item.icon
          const external = item.href?.startsWith('http')
          return (
            <div key={item.key} className={cn('min-w-0', bar ? 'flex-[1_1_10rem] bg-card px-4 py-3' : rows ? 'flex min-h-11 items-center justify-between gap-4 py-2 first:pt-0 last:pb-0' : item.wide && wide[columns])}>
              <dt className={cn('flex items-center gap-1.5 text-muted-foreground', rows ? 'min-w-0 text-sm' : 'shrink-0 text-xs')}>
                {Icon && <Icon className={cn('shrink-0', rows ? 'h-4 w-4' : 'h-3.5 w-3.5')} aria-hidden="true" />}{item.label}
              </dt>
              <dd className={cn('flex min-w-0 items-start gap-1 text-sm text-foreground', rows ? 'max-w-[70%] shrink-0 justify-end text-right' : 'mt-1')}>
                <span className="min-w-0 break-words">
                  {render[item.key] ? render[item.key](item) : empty(item.value) ? (
                    <span className="text-placeholder">{m.common.notInformed}</span>
                  ) : item.href ? (
                    <a href={item.href} className="text-link underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring" target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>{item.value}</a>
                  ) : (
                    <span className="whitespace-pre-line">{item.value}</span>
                  )}
                </span>
                {item.copy && !empty(item.value) && (
                  <button
                    type="button"
                    className="-my-1 inline-flex h-7 w-7 shrink-0 items-center justify-center text-muted-foreground hover:bg-layer-hover hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
                    aria-label={copied === item.key ? `${item.label} copiado` : failed === item.key ? `Não foi possível copiar ${item.label}` : `Copiar ${item.label}`}
                    onClick={() => copy(item)}
                  >
                    {copied === item.key ? <Check className="h-4 w-4 text-success" aria-hidden="true" /> : failed === item.key ? <X className="h-4 w-4 text-error" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                  </button>
                )}
              </dd>
            </div>
          )
        })}
      </dl>
      <span className="sr-only" aria-live="polite">{copied ? 'Copiado' : failed ? 'Não foi possível copiar. Selecione o texto e copie.' : ''}</span>
    </div>
  )
}
