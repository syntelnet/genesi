'use client'
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import Sortable from 'sortablejs'
import { ChevronDown, ChevronUp, GripVertical } from 'lucide-react'
import { reducedMotion } from '@syntelnet/core/motion'
import { useListMotion } from '../../hooks/useListMotion'
import { cn } from '../../lib/utils'
import { useMessages } from '../../lib/messages'

type Key = string | number

/**
 * Lista em que a ordem importa (categorias, perguntas frequentes, destaques): arrastar pela alça ou, pelo teclado,
 * focar a alça e usar as setas para cima e para baixo. Quem não arrasta usa os botões Subir e Descer, ao lado da alça;
 * eles ficam fora do Tab, porque a alça já faz o mesmo com as setas. Cada troca é anunciada ao leitor de tela e chama
 * onValueChange com a lista nova, para salvar. O arrasto é desenhado pela própria lista (forceFallback): funciona
 * igual no Chrome, no Safari, no Firefox e no toque. Item excluído sai deslizando, e os de baixo sobem; highlight
 * (a chave do item) acende em verde a linha recém-salva e a traz para a vista.
 *
 *   <SortableList value={categories} onValueChange={saveOrder} label="Ordem das categorias" itemLabel={(c) => c.name}>
 *     {(item) => item.name}
 *   </SortableList>
 *
 * Em tela de lista (AppLayout flush), flush leva as linhas até a borda, com a alça na margem do título, e header
 * dá o título das colunas, preso no alto ao rolar, como no DataTable.
 */
export function SortableList<T extends Record<string, unknown>>({ value, onValueChange, label, itemKey = 'id', itemLabel = (item) => String(item.name ?? item.id), disabled = false, highlight = null, animate = true, flush = false, header, children }: {
  value: T[]
  onValueChange?: (items: T[]) => void
  label: string
  itemKey?: string
  itemLabel?: (item: T) => string
  disabled?: boolean
  /** Chave do item que acabou de ser salvo: a linha acende em verde e volta à cor dela */
  highlight?: Key | null
  /** Anima a saída de itens. Desligue durante a busca, em que os itens somem só por não combinar */
  animate?: boolean
  /** Linhas de ponta a ponta, com a margem da página (--gutter) por dentro */
  flush?: boolean
  header?: ReactNode
  children?: (item: T, index: number) => ReactNode
}) {
  const m = useMessages()
  const id = useId()
  const list = useRef<HTMLUListElement>(null)
  const [announcement, setAnnouncement] = useState('')
  const keyOf = (item: T) => item[itemKey] as Key
  const { items: shown, hold } = useListMotion(value, keyOf, { container: list, animate })
  // Com flush, o ícone da alça (no meio do botão de 40 px) cai na margem do título
  const inset = flush ? 'pl-[calc(var(--gutter)-0.75rem)] pr-[var(--gutter)] scroll-mt-12' : 'pr-4'

  const reorder = (from: number, to: number) => {
    const next = [...value]
    const [item] = next.splice(from, 1)
    next.splice(to, 0, item)
    onValueChange?.(next)
    setAnnouncement(`${itemLabel(item)}: posição ${to + 1} de ${next.length}.`)
  }
  const focusAt = useRef<{ index: number; button?: 'up' | 'down' } | null>(null)
  useEffect(() => {
    if (focusAt.current === null) return
    const { index, button } = focusAt.current
    const row = list.current?.querySelectorAll(':scope > li')[index]
    // O foco segue o item. Na ponta, o botão usado desliga, e o foco passa para o outro
    const target = button && (row?.querySelector<HTMLElement>(`[data-move="${button}"]:not(:disabled)`) ?? row?.querySelector<HTMLElement>('[data-move]:not(:disabled)'))
    ;(target || row?.querySelector<HTMLElement>('[data-handle]'))?.focus()
    focusAt.current = null
  })
  const move = (from: number, to: number, button?: 'up' | 'down') => {
    if (to < 0 || to >= value.length) return
    reorder(from, to)
    focusAt.current = { index: to, button }
  }
  const steps = [
    { key: 'up', by: -1, icon: ChevronUp, label: m.sortableList.moveUp },
    { key: 'down', by: 1, icon: ChevronDown, label: m.sortableList.moveDown },
  ] as const
  const onKeyDown = (event: KeyboardEvent, index: number) => {
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      move(index, index - 1)
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      move(index, index + 1)
    }
  }

  // O Sortable chama a versão mais nova de reorder
  const latest = useRef({ reorder, hold })
  latest.current = { reorder, hold }
  const sortable = useRef<Sortable | null>(null)
  useEffect(() => {
    if (!list.current) return
    sortable.current = Sortable.create(list.current, {
      handle: '[data-handle]',
      disabled,
      animation: 150,
      forceFallback: true,
      fallbackClass: 'sortable-dragging',
      ghostClass: 'opacity-40',
      onEnd: ({ item, from, oldIndex, newIndex }) => {
        if (oldIndex === undefined || newIndex === undefined || oldIndex === newIndex) return
        // Devolve o item ao lugar de antes: quem muda a ordem na tela é o React, a partir da lista
        item.remove()
        from.insertBefore(item, from.children[oldIndex] ?? null)
        latest.current.hold()
        latest.current.reorder(oldIndex, newIndex)
      },
    })
    return () => sortable.current?.destroy()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => {
    sortable.current?.option('disabled', disabled)
  }, [disabled])

  useEffect(() => {
    if (highlight == null) return
    let cancelled = false
    ;(async () => {
      // A janela ou o painel que salvou pode estar fechando, com a rolagem da página travada
      for (let tries = 0; document.body.style.overflow === 'hidden' && tries < 20; tries++) await new Promise((resolve) => setTimeout(resolve, 50))
      if (!cancelled) list.current?.querySelector(`[data-key="${highlight}"]`)?.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' })
    })()
    return () => {
      cancelled = true
    }
  }, [highlight])

  return (
    // relative: os textos só para leitor de tela (sr-only) ficam presos à lista, sem esticar a página
    <div className="relative">
      {/* Título das colunas: só visual; cada linha já diz o que é */}
      {header && (
        <div aria-hidden="true" className={cn('sticky top-[var(--sticky-top,0px)] z-10 flex h-12 items-center gap-2 bg-layer-accent text-sm font-semibold text-foreground', inset)}>
          <span className="w-[4.5rem] shrink-0 [@media(pointer:coarse)]:w-20" />
          <div className="min-w-0 flex-1">{header}</div>
        </div>
      )}
      <p id={`${id}-help`} className="sr-only">{m.sortableList.help}</p>
      <ul ref={list} aria-label={label} className="border-t border-border">
        {shown.map((item) => {
          const key = keyOf(item)
          const index = value.indexOf(item)
          return (
            <li key={key} data-key={key} className={cn('flex min-h-12 scroll-mb-14 items-center gap-2 border-b border-border bg-background', inset, highlight != null && key === highlight && 'animate-saved')}>
              <button
                type="button"
                data-handle
                disabled={disabled}
                aria-label={`Mover ${itemLabel(item)}, posição ${index + 1} de ${value.length}`}
                aria-describedby={`${id}-help`}
                className="flex h-12 w-10 shrink-0 cursor-grab items-center justify-center text-muted-foreground hover:bg-layer-hover hover:text-foreground active:cursor-grabbing disabled:cursor-default disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                onKeyDown={(event) => onKeyDown(event, index)}
              >
                <GripVertical className="h-4 w-4" aria-hidden="true" />
              </button>
              <div className="-ml-2 shrink-0 print:hidden">
                {steps.map(({ key: step, by, icon: Icon, label: name }) => (
                  <button
                    key={step}
                    type="button"
                    tabIndex={-1}
                    data-move={step}
                    disabled={disabled || index < 0 || index + by < 0 || index + by >= value.length}
                    aria-label={name(itemLabel(item))}
                    className="flex h-6 w-8 items-center justify-center text-muted-foreground hover:bg-layer-hover hover:text-foreground disabled:pointer-events-none disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring [@media(pointer:coarse)]:h-8 [@media(pointer:coarse)]:w-10"
                    onClick={() => move(index, index + by, step)}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </button>
                ))}
              </div>
              <div className="min-w-0 flex-1 py-2 text-sm">{children?.(item, index)}</div>
            </li>
          )
        })}
      </ul>
      <p className="sr-only" aria-live="assertive">{announcement}</p>
    </div>
  )
}
