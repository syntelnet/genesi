import type { ReactNode } from 'react'
import {
  timelineBodyVariants, timelineContentVariants, timelineInlineVariants, timelineItemVariants, timelineMarkerVariants,
  timelinePeriodVariants, timelineSubtitleVariants, timelineTagsVariants, timelineTitleVariants,
} from '@syntelnet/recipes'
import { useNavigation } from '../../lib/navigation'
import { Tag } from '../tag'

export type TimelineItem = { key?: string; title: string; period?: string; subtitle?: string; place?: string; body?: string | string[]; tags?: string[]; href?: string; current?: boolean }

/**
 * Acontecimentos em ordem: experiência num currículo, histórico de um pedido, marcos de um projeto.
 *   <Timeline items={jobs} label="Experiência" />
 *
 * items: [{ key, title, period?, subtitle?, place?, body?, tags?, href?, current? }]. body: um texto ou uma lista
 * de parágrafos. tags: palavras curtas. current: o que ainda está acontecendo, com a marca cheia.
 * layout: 'split' põe o período numa coluna à esquerda (a partir de md e no papel); 'stacked', acima do título.
 * size: 'md' nas telas; 'sm' na densidade de documento. headingLevel: nível do título de cada item.
 * Funções que recebem o item: side (no lugar do período, ao lado da linha), meta (ao lado do título) e body.
 */
export function Timeline<T extends TimelineItem>({ items = [], label = '', layout = 'split', headingLevel = 3, size = 'md', side, meta, body }: {
  items?: T[]
  label?: string
  layout?: 'split' | 'stacked'
  headingLevel?: 2 | 3 | 4 | 5
  size?: 'md' | 'sm'
  side?: (item: T) => ReactNode
  meta?: (item: T) => ReactNode
  body?: (item: T) => ReactNode
}) {
  const { link: Link } = useNavigation()
  const Heading = `h${headingLevel}` as const
  const paragraphs = (text?: string | string[]) => (Array.isArray(text) ? text : text ? [text] : [])
  const period = (item: T) => (side ? side(item) : item.period && <p className={timelinePeriodVariants({ size })}>{item.period}</p>)
  return (
    <ol aria-label={label || undefined}>
      {items.map((item) => (
        <li key={item.key ?? item.title} className={timelineItemVariants({ layout, size })}>
          {layout === 'split' && <div className="hidden min-w-0 md:block print:block">{period(item)}</div>}
          {/* A linha passa pela margem do conteúdo; o espaço de baixo fica dentro dela, para não ter vão entre os itens.
              A margem de 5 px deixa a marca dentro da caixa: no papel, o que passa da margem da folha é cortado */}
          <div className={timelineContentVariants({ size })}>
            <span className={timelineMarkerVariants({ current: Boolean(item.current) })} aria-hidden="true" />
            <div className={timelineInlineVariants({ layout, size })}>{period(item)}</div>
            <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
              <Heading className={timelineTitleVariants({ size })}>
                {item.href ? <Link href={item.href} className="underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">{item.title}</Link> : item.title}
              </Heading>
              {meta?.(item)}
            </div>
            {(item.subtitle || item.place) && (
              <p className={timelineSubtitleVariants({ size })}>
                {item.subtitle && <span className="font-medium">{item.subtitle}</span>}
                {item.subtitle && item.place && <span className="text-muted-foreground" aria-hidden="true"> · </span>}
                {item.place && <span className="text-muted-foreground">{item.place}</span>}
              </p>
            )}
            {(body || item.body) && (
              <div className={timelineBodyVariants({ size })}>{body ? body(item) : paragraphs(item.body).map((text, index) => <p key={index}>{text}</p>)}</div>
            )}
            {item.tags?.length ? <ul className={timelineTagsVariants({ size })}>{item.tags.map((tag) => <li key={tag}><Tag size={size}>{tag}</Tag></li>)}</ul> : null}
          </div>
        </li>
      ))}
    </ol>
  )
}
