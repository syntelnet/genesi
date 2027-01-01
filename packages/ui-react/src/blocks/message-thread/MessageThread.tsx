import type { ComponentType } from 'react'
import { statusColor } from '@syntelnet/recipes'
import { Attachment, type AttachmentProps } from '../attachment'
import { Avatar, AvatarFallback, AvatarImage, initials } from '../../components/avatar'
import { Prose } from '../../components/prose'
import { cn } from '../../lib/utils'
import { useDates } from '../../lib/dates'
import { useMessages } from '../../lib/messages'

export type ThreadMessage = {
  id: string | number
  author?: { name: string; photo?: string } | null
  body: string
  format?: 'text' | 'html'
  created_at: string
  staff?: boolean
  team?: string
  attachment?: Omit<AttachmentProps, 'onPreview' | 'className' | 'thumbnailSize'> | null
}
export type ThreadEvent = {
  id: string | number
  who: string
  what: string
  created_at: string
  icon?: ComponentType<{ className?: string }>
  tone?: 'success' | 'warning' | 'error' | 'info'
}
type Item = (ThreadMessage & { kind: 'message' }) | (ThreadEvent & { kind: 'event' })

// O traço de cada item vai do centro do nó dele ao do próximo: começa no primeiro e termina no último
const CENTER = '1.1875rem' // metade da faixa do nó (38 px)

/**
 * Linha do tempo de um atendimento, da mais antiga para a mais nova: um traço contínuo liga os avatares das
 * mensagens e os ícones das ações, do primeiro ao último item. Cada mensagem é um cartão com quem escreveu, a
 * equipe e a hora no cabeçalho.
 *
 * format 'html': corpo já limpo no servidor, mostrado com Prose; 'text' (padrão): como foi escrito. Cor só onde
 * diz algo: quem atende tem o cabeçalho e o avatar no tom de destaque; quem é atendido, neutros. staff: mensagem
 * de quem atende, marcada com o nome da equipe (team, ou o team da própria mensagem, quando a conversa foi
 * encaminhada). events: uma linha com ícone no traço, "Ana encaminhou para o Escritório Campinas"; tone 'success'
 * ou 'warning' colore o ícone. Anexo de imagem aparece em miniatura e, ao clicar, chama onPreview com a mensagem
 * (a tela abre o Lightbox). Fica dentro de uma moldura de fundo card (Panel): os nós cobrem o traço com essa cor.
 */
export function MessageThread({ messages, events = [], label, team, onPreview }: {
  messages: ThreadMessage[]
  events?: ThreadEvent[]
  label?: string
  team: string
  onPreview?: (message: ThreadMessage) => void
}) {
  const m = useMessages()
  const { formatDate, formatTime } = useDates()
  // Na ordem em que aconteceram; no mesmo instante, a mensagem antes da ação (a resposta que resolveu vem antes do "resolvida")
  const items: Item[] = [...messages.map((message) => ({ ...message, kind: 'message' as const })), ...events.map((event) => ({ ...event, kind: 'event' as const }))]
    .map((item, index) => ({ item, index }))
    .sort((a, b) => new Date(a.item.created_at).getTime() - new Date(b.item.created_at).getTime() || (a.item.kind === b.item.kind ? a.index - b.index : a.item.kind === 'message' ? -1 : 1))
    .map(({ item }) => item)
  const last = items.length - 1
  const when = (date: string) => m.messageThread.at(formatDate(date), formatTime(date))
  return (
    <ol aria-label={label ?? m.messageThread.label} className="grid">
      {items.map((item, index) => (
        <li key={`${item.kind}-${item.id}`} className="relative flex gap-3 pb-6 last:pb-0">
          {last >= 1 && <span className="absolute left-5 -ml-px w-0.5 bg-border" style={{ top: index === 0 ? CENTER : '0', bottom: index === last ? `calc(100% - ${CENTER})` : '0' }} aria-hidden="true" />}

          <span className="relative flex h-[2.375rem] w-10 shrink-0 items-center justify-center">
            {item.kind === 'event' ? (
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-border-strong bg-card" aria-hidden="true">
                {item.icon ? <item.icon className={cn('h-4 w-4', item.tone ? statusColor({ status: item.tone }) : 'text-muted-foreground')} /> : <span className="h-1.5 w-1.5 rounded-full bg-border-strong" />}
              </span>
            ) : (
              <Avatar size="xs" className="ring-4 ring-card">
                {item.author?.photo && <AvatarImage src={item.author.photo} alt="" />}
                <AvatarFallback className={cn(!item.staff && 'bg-layer-accent text-foreground')}>{initials(item.author?.name)}</AvatarFallback>
              </Avatar>
            )}
          </span>

          {item.kind === 'event' ? (
            <p className="flex min-h-[2.375rem] min-w-0 flex-1 flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
              <span><span className="font-medium text-foreground">{item.who}</span>{` ${item.what}`}</span>
              <time dateTime={item.created_at} className="ml-auto whitespace-nowrap text-xs">{when(item.created_at)}</time>
            </p>
          ) : (
            <article className="min-w-0 flex-1 border border-border bg-card" aria-label={`Mensagem de ${item.author?.name ?? 'pessoa removida'}`}>
              <header className={cn('flex min-h-9 flex-wrap items-center gap-x-2 gap-y-1 border-b border-border px-4 py-1.5 text-sm', item.staff && 'bg-accent')}>
                <span className="font-medium text-foreground">{item.author?.name ?? m.messageThread.removedPerson}</span>
                {item.staff && <span className="text-xs font-medium text-accent-foreground">{item.team || team}</span>}
                <time dateTime={item.created_at} className="ml-auto whitespace-nowrap text-xs text-muted-foreground">{when(item.created_at)}</time>
              </header>
              <div className="px-4 py-3">
                {item.format === 'html' ? (
                  <Prose html={item.body} size="sm" className="max-w-none break-words text-foreground [&>:first-child]:mt-0 [&>:last-child]:mb-0 [&_li>p]:my-0 [&_li]:my-0.5 [&_ol]:my-2 [&_ul]:my-2" />
                ) : (
                  <div className="whitespace-pre-line break-words text-sm leading-6 text-foreground">{item.body}</div>
                )}
              </div>
              {item.attachment && (
                <footer className="border-t border-border px-4 py-3">
                  <Attachment {...item.attachment} thumbnailSize={item.attachment.image ? 'lg' : 'sm'} className="w-auto max-w-full" onPreview={() => onPreview?.(item)} />
                </footer>
              )}
            </article>
          )}
        </li>
      ))}
    </ol>
  )
}
