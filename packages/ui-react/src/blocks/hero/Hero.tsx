import type { ReactNode } from 'react'
import { Container, type ContainerProps } from '../../components/container'
import { cn } from '../../lib/utils'

/**
 * Abertura de uma página de site: chamada, título, explicação e ações, com imagem ao lado ou mídia ao fundo.
 *
 *   <Hero eyebrow="Engenharia de software" title="Software sob medida" description="…"
 *     actions={<Button size="lg">Fale conosco</Button>} media={<img src="…" alt="…" className="aspect-[4/3] w-full object-cover" />} />
 *
 * media: imagem ou vídeo ao lado do texto (abaixo dele no celular). background: foto ou vídeo atrás de tudo; uma
 * película do fundo do tema cobre a mídia do lado do texto, para o texto manter o contraste. Com mídia escura ao
 * fundo, ponha a classe dark no Hero. meta: abaixo das ações. offset: começa embaixo de um SiteHeader
 * position="fixed". fill: ocupa quase a altura da tela. Uma por página, com o único h1 (headingLevel muda o nível).
 */
export function Hero({ title, eyebrow = '', description = '', headingLevel = 1, align = 'start', offset = false, fill = false, size = 'default', actions, media, background, meta, className }: {
  title: string
  eyebrow?: ReactNode
  description?: string
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6
  align?: 'start' | 'center'
  offset?: boolean
  fill?: boolean
  size?: ContainerProps['size']
  actions?: ReactNode
  media?: ReactNode
  background?: ReactNode
  meta?: ReactNode
  className?: string
}) {
  const Heading = `h${headingLevel}` as const
  return (
    <section className={cn('relative isolate overflow-hidden bg-background text-foreground', fill && 'flex min-h-[min(88svh,56rem)] items-center', className)}>
      {background && (
        <>
          <div className="absolute inset-0 -z-20" aria-hidden="true">{background}</div>
          {/* Película de legibilidade: o fundo do tema cobre a mídia do lado do texto e no pé da abertura */}
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-background via-transparent to-transparent" aria-hidden="true" />
          <div className={cn('absolute inset-0 -z-10 from-background', align === 'center' ? 'bg-background/70' : 'bg-gradient-to-r via-background/80 to-background/10')} aria-hidden="true" />
        </>
      )}
      <Container
        size={size}
        className={cn('relative w-full', offset ? 'pb-16 pt-32 lg:pb-24 lg:pt-40' : 'py-16 lg:py-24', media && 'grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:gap-14')}
      >
        <div className={cn('flex flex-col', align === 'center' ? 'mx-auto max-w-3xl items-center text-center' : 'items-start')}>
          {typeof eyebrow === 'string' ? eyebrow && <p className="mb-4 text-sm font-medium text-link">{eyebrow}</p> : eyebrow}
          <Heading className="max-w-[18ch] text-balance font-heading text-4xl font-semibold leading-[1.05] sm:text-5xl lg:text-6xl">{title}</Heading>
          {description && <p className="mt-5 max-w-xl text-pretty text-lg text-muted-foreground">{description}</p>}
          {actions && <div className={cn('mt-8 flex w-full flex-wrap gap-3 sm:w-auto [&>*]:flex-1 sm:[&>*]:flex-none', align === 'center' && 'justify-center')}>{actions}</div>}
          {meta && <div className="mt-8">{meta}</div>}
        </div>
        {media && <div className="min-w-0">{media}</div>}
      </Container>
    </section>
  )
}
