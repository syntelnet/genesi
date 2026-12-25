import { useId, type ElementType, type ReactNode } from 'react'
import { Container, type ContainerProps } from '../../components/container'
import { cn } from '../../lib/utils'

/**
 * Parte de uma página de site, de ponta a ponta: chamada, título, explicação e o conteúdo (grade de cards, números,
 * texto com imagem, perguntas frequentes, chamada para ação).
 *
 *   <ContentSection eyebrow="Como ajudamos" title="Da ideia à produção" description="…">
 *     <div className="grid gap-4 md:grid-cols-3">…</div>
 *   </ContentSection>
 *
 * tone: default (fundo do tema) ou layer (faixa cinza), para alternar as partes. align: start (título à esquerda,
 * ações à direita) ou center (chamada para ação). split: título à esquerda e conteúdo à direita no computador.
 * description aceita mais de um parágrafo (ReactNode). actions: ao lado do título, ou embaixo dele no centro.
 * Telas de sistema usam Section: esta é para páginas de site, com títulos maiores e espaço generoso.
 */
export function ContentSection({ title = '', eyebrow = '', description, tone = 'default', align = 'start', split = false, as: Tag = 'section', headingLevel = 2, size = 'default', actions, className, children }: {
  title?: string
  eyebrow?: string
  description?: ReactNode
  tone?: 'default' | 'layer'
  align?: 'start' | 'center'
  split?: boolean
  as?: ElementType
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6
  size?: ContainerProps['size']
  actions?: ReactNode
  className?: string
  children?: ReactNode
}) {
  const id = useId()
  const Heading = `h${headingLevel}` as const
  const center = align === 'center'
  return (
    <Tag aria-labelledby={title ? id : undefined} className={cn('py-16 text-foreground lg:py-24', tone === 'layer' ? 'on-layer bg-layer' : 'bg-background', className)}>
      <Container size={size} className={cn(split && 'lg:grid lg:grid-cols-12 lg:gap-12')}>
        {title && (
          <header className={split ? 'lg:col-span-5' : center ? 'mx-auto flex max-w-3xl flex-col items-center text-center' : 'flex flex-wrap items-end justify-between gap-x-8 gap-y-6'}>
            <div className={cn('min-w-0', !split && !center && 'max-w-3xl')}>
              {eyebrow && <p className="mb-3 text-sm font-medium text-link">{eyebrow}</p>}
              <Heading id={id} className="text-balance font-heading text-3xl font-semibold leading-tight sm:text-4xl">{title}</Heading>
              {typeof description === 'string'
                ? description && <p className={cn('mt-4 max-w-prose text-pretty text-lg text-muted-foreground', center && 'mx-auto')}>{description}</p>
                : description && <div className={cn('mt-4 max-w-prose space-y-4 text-pretty text-lg text-muted-foreground', center && 'mx-auto')}>{description}</div>}
            </div>
            {actions && <div className={cn('flex flex-wrap gap-3', center && 'mt-8 justify-center', split && 'mt-8')}>{actions}</div>}
          </header>
        )}
        {children && <div className={cn(title && !split && 'mt-10 lg:mt-12', split && 'mt-8 lg:col-span-7 lg:mt-0')}>{children}</div>}
      </Container>
    </Tag>
  )
}
