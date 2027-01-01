'use client'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Download, ExternalLink, ImageOff } from 'lucide-react'
import { DetailList, type DetailItem } from '../detail-list'
import { Button } from '../../components/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../../components/dialog'
import { InlineLoading } from '../../components/inline-loading'
import { cn } from '../../lib/utils'
import { useMessages } from '../../lib/messages'

export type LightboxImage = { src: string; name: string; alt?: string; download?: string; details?: DetailItem[] }

/**
 * Imagem ampliada, com os dados dela ao lado (embaixo, no celular) e as setas para as outras.
 *
 *   <Lightbox index={viewing} onIndexChange={setViewing} images={images} />
 *
 * details: os dados que a tela conhece (tipo, tamanho, quem enviou, quando); as dimensões vêm da própria imagem, ao
 * carregar. download: endereço que baixa o arquivo. index: a imagem aberta; null fecha. Setas do teclado passam de
 * uma para outra; fecha pelo X ou pelo Esc, não ao clicar fora. actions(image, index): o que se faz com a imagem
 * aberta (editar, excluir), acima de Baixar e Abrir em nova aba.
 */
export function Lightbox({ images, index = null, onIndexChange, actions }: {
  images: LightboxImage[]
  index?: number | null
  onIndexChange?: (index: number | null) => void
  actions?: (image: LightboxImage, index: number) => ReactNode
}) {
  const m = useMessages()
  const image = index === null ? null : images[index] ?? null
  const open = Boolean(image)
  const many = images.length > 1
  const go = (step: number) => many && index !== null && onIndexChange?.((index + step + images.length) % images.length)

  // Cada imagem carrega de novo; as dimensões e a falha são dela
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [size, setSize] = useState<{ width: number; height: number } | null>(null)
  useEffect(() => {
    setState('loading')
    setSize(null)
  }, [image?.src])

  const dimensions = size ? `${size.width.toLocaleString(m.locale)} × ${size.height.toLocaleString(m.locale)} px` : 'Carregando…'
  const details: DetailItem[] = [...(image?.details ?? []), ...(state === 'error' ? [] : [{ key: 'dimensions', label: 'Dimensões', value: dimensions }])]

  // A janela vai para o fim da página (portal): as setas valem só com o foco nela
  const figure = useRef<HTMLElement>(null)
  const goRef = useRef(go)
  goRef.current = go
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      if (!figure.current?.closest('[role=dialog]')?.contains(event.target as Node)) return
      if (event.key === 'ArrowLeft') goRef.current(-1)
      if (event.key === 'ArrowRight') goRef.current(1)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    // Fecha só pelo X ou pelo Esc: clicar fora (no fundo, num aviso) não perde a imagem que se está vendo
    <Dialog open={open} onOpenChange={(value) => !value && onIndexChange?.(null)} closeOnInteractOutside={false}>
      <DialogContent className="max-w-6xl gap-0 overflow-y-auto p-0 md:grid-cols-[minmax(0,1fr)_18rem] md:overflow-hidden lg:grid-cols-[minmax(0,1fr)_20rem]">
        {image && index !== null && (
          <>
            <figure ref={figure} className={cn('relative flex min-h-64 items-center justify-center bg-layer py-12 md:h-[min(80dvh,48rem)]', many ? 'px-16' : 'px-4 sm:px-8')}>
              <img
                key={image.src}
                src={image.src}
                alt={image.alt ?? ''}
                className={cn('max-h-[50dvh] max-w-full border border-border bg-card object-contain shadow-float md:max-h-full', state !== 'ready' && 'invisible absolute')}
                onLoad={(event) => {
                  setState('ready')
                  setSize({ width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight })
                }}
                onError={() => setState('error')}
              />
              {state === 'loading' ? <InlineLoading text="Carregando a imagem…" /> : state === 'error' ? (
                <p className="flex flex-col items-center gap-2 text-center text-sm text-muted-foreground">
                  <ImageOff className="h-8 w-8" aria-hidden="true" />
                  Não foi possível mostrar a imagem. Tente abrir em nova aba.
                </p>
              ) : null}

              {many && (
                <>
                  {[-1, 1].map((step) => {
                    const Icon = step < 0 ? ChevronLeft : ChevronRight
                    return (
                      <button
                        key={step}
                        type="button"
                        className={cn('absolute top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center border border-border bg-card text-foreground shadow-float transition-colors hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring', step < 0 ? 'left-2 sm:left-4' : 'right-2 sm:right-4')}
                        onClick={() => go(step)}
                      >
                        <Icon className="h-5 w-5" aria-hidden="true" />
                        <span className="sr-only">{step < 0 ? m.lightbox.previous : m.lightbox.next}</span>
                      </button>
                    )
                  })}
                  <figcaption className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-card px-2 py-0.5 text-xs text-muted-foreground shadow-float sm:bottom-4">{`${index + 1} de ${images.length}`}</figcaption>
                </>
              )}
            </figure>

            <div className="grid content-start gap-6 border-t border-border p-6 md:overflow-y-auto md:border-l md:border-t-0">
              <div className="grid gap-1">
                <DialogTitle className="text-lg [overflow-wrap:anywhere]">{image.name}</DialogTitle>
                {/* Com uma imagem só, a descrição fica para o leitor de tela: na tela ela não diria nada */}
                <DialogDescription className={cn('text-sm text-muted-foreground', !many && 'sr-only')}>
                  {many ? `Imagem ${index + 1} de ${images.length}. As setas do teclado passam de uma para outra.` : 'Imagem ampliada, com os dados ao lado.'}
                </DialogDescription>
              </div>
              <DetailList columns={1} items={details} />
              {actions && <div className="grid gap-2">{actions(image, index)}</div>}
              <div className="grid gap-2">
                {image.download && <Button asChild><a href={image.download} download><Download aria-hidden="true" /> Baixar</a></Button>}
                <Button asChild variant="outline"><a href={image.src} target="_blank" rel="noopener"><ExternalLink aria-hidden="true" /> Abrir em nova aba</a></Button>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
