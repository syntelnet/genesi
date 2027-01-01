import { FileArchive, FileText, Paperclip } from 'lucide-react'
import { attachmentThumbnailVariants } from '@syntelnet/recipes'
import { cn, formatBytes } from '../../lib/utils'
import { useMessages } from '../../lib/messages'

const ICONS: Record<string, typeof FileText> = { PDF: FileText, DOC: FileText, DOCX: FileText, ZIP: FileArchive, RAR: FileArchive }

export type AttachmentProps = {
  name: string
  url: string
  /** 'PNG', 'PDF' */
  type?: string
  /** Tamanho do arquivo em bytes, como o servidor manda */
  size?: number | null
  image?: boolean
  detail?: string
  /** sm (40 px, para listas) ou lg (miniatura grande, para o anexo dentro da mensagem) */
  thumbnailSize?: 'sm' | 'lg'
  onPreview?: () => void
  className?: string
}

/**
 * Um anexo: imagem com miniatura, que amplia no Lightbox (onPreview); outro arquivo com o ícone do tipo, que abre
 * em nova aba. O item inteiro é um só botão ou link.
 *   <Attachment {...attachment} detail="Ana Lima, 21/12/2026" onPreview={() => open(attachment)} />
 */
export function Attachment({ name, url, type = '', size = null, image = false, detail = '', thumbnailSize = 'sm', onPreview, className: extra }: AttachmentProps) {
  const m = useMessages()
  const Icon = ICONS[type] ?? Paperclip
  const meta = [type, formatBytes(size, m.locale)].filter(Boolean).join(' · ')
  const className = cn('group flex w-full min-w-0 items-center gap-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring', extra)
  const content = (
    <>
      <span className={attachmentThumbnailVariants({ thumbnailSize })}>
        {image ? <img src={url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105" /> : <Icon className="h-5 w-5 text-muted-foreground" aria-hidden="true" />}
      </span>
      <span className="min-w-0">
        <span className="block break-words text-sm text-link group-hover:underline">{name}</span>
        {(meta || detail) && <span className="block text-xs text-muted-foreground">{meta}{meta && detail && ' · '}{detail}</span>}
        <span className="sr-only">{image ? m.attachment.preview : m.attachment.newTab}</span>
      </span>
    </>
  )
  return image ? (
    <button type="button" className={className} onClick={onPreview}>{content}</button>
  ) : (
    <a href={url} target="_blank" rel="noopener" className={className}>{content}</a>
  )
}
