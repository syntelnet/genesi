'use client'
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '../../components/button'
import { cn } from '../../lib/utils'
import { useMessages } from '../../lib/messages'
import { useReducedMotion } from '../../hooks/useReducedMotion'

// Largura de um item mais o espaço até o próximo
const stepOf = (track: HTMLElement) => {
  const [first, second] = Array.from(track.children) as HTMLElement[]
  if (!first) return track.clientWidth
  return second ? second.offsetLeft - first.offsetLeft : first.offsetWidth
}
const pad = (value: number) => String(value).padStart(2, '0')

/**
 * Fileira que rola para o lado: cards de um catálogo, depoimentos, uma imagem por vez. A rolagem é a do navegador
 * (dedo, trackpad, teclado), com parada em cada item; os botões andam uma página e se apagam nas pontas.
 *
 *   <Carousel label="Protótipos" header={<h2>Protótipos</h2>}>{items.map((item) => <Card className="w-72">…</Card>)}</Carousel>
 *
 * A largura de cada item vem dele (w-72, w-full para um por vez). counter: mostra "01 / 04" e avisa o leitor de
 * tela, para itens de largura inteira. trackClassName: espaço entre os itens e margem lateral da fileira (padrão
 * gap-4). Nada roda sozinho: quem vê decide quando passar. Os botões só aparecem quando há o que rolar.
 */
export const Carousel = forwardRef<{ measure: () => void }, {
  label: string
  counter?: boolean
  trackClassName?: string
  previousLabel?: string
  nextLabel?: string
  header?: ReactNode
  children?: ReactNode
}>(function Carousel({ label, counter = false, trackClassName = 'gap-4', previousLabel, nextLabel, header, children }, ref) {
  const m = useMessages()
  const track = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [state, setState] = useState({ start: true, end: true, index: 0, total: 0 })
  const overflowing = !(state.start && state.end)
  const measure = useCallback(() => {
    const element = track.current
    if (!element) return
    const step = stepOf(element) || 1
    setState({
      start: element.scrollLeft <= 1,
      end: element.scrollLeft + element.clientWidth >= element.scrollWidth - 1,
      index: Math.min(element.children.length - 1, Math.max(0, Math.round(element.scrollLeft / step))),
      total: element.children.length,
    })
  }, [])
  useImperativeHandle(ref, () => ({ measure }), [measure])
  useEffect(() => {
    measure()
    if (!track.current) return
    const observer = new ResizeObserver(measure)
    observer.observe(track.current)
    return () => observer.disconnect()
  }, [measure])
  const go = (direction: number) => {
    const element = track.current
    if (!element) return
    const step = stepOf(element) || element.clientWidth
    // Uma página: quantos itens inteiros cabem na largura (ao menos um)
    const page = Math.max(1, Math.floor((element.clientWidth + 1) / step)) * step
    element.scrollBy({ left: direction * page, behavior: reduced ? 'auto' : 'smooth' })
  }
  return (
    <section role="region" aria-roledescription="carrossel" aria-label={label}>
      {(header || overflowing) && (
        <div className="mb-4 flex min-h-10 items-end justify-between gap-4">
          <div className="min-w-0">{header}</div>
          <div className="flex shrink-0 items-center gap-2 print:!hidden" data-controls style={overflowing ? undefined : { display: 'none' }}>
            {counter && <span className="min-w-14 text-center text-sm tabular-nums text-muted-foreground" aria-hidden="true">{`${pad(state.index + 1)} / ${pad(state.total)}`}</span>}
            <Button variant="outline" iconOnly aria-label={previousLabel ?? m.carousel.previous} disabled={state.start} onClick={() => go(-1)}><ChevronLeft aria-hidden="true" /></Button>
            <Button variant="outline" iconOnly aria-label={nextLabel ?? m.carousel.next} disabled={state.end} onClick={() => go(1)}><ChevronRight aria-hidden="true" /></Button>
          </div>
        </div>
      )}
      <div
        ref={track}
        tabIndex={0}
        aria-label={label}
        className={cn('scrollbar-none flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring print:flex-wrap print:gap-y-4 print:overflow-visible [&>*]:shrink-0 [&>*]:snap-start', trackClassName)}
        onScroll={measure}
      >
        {children}
      </div>
      {counter && <p className="sr-only" aria-live="polite">{overflowing ? m.common.position(state.index + 1, state.total) : ''}</p>}
    </section>
  )
})
