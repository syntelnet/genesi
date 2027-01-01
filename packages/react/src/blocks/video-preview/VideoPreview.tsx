'use client'
import { useState, type ReactNode } from 'react'
import { Play } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '../../components/dialog'
import { cn } from '../../lib/utils'

/**
 * Vídeo do YouTube como miniatura com título; o clique abre o vídeo numa janela. O player só carrega quando a
 * pessoa pede, e a miniatura tem proporção fixa (nada pula ao carregar).
 *
 *   <VideoPreview videoId="CODIGO_DO_VIDEO" title="Veja como cadastrar" description="Vídeo de instruções" />
 *
 * compact: só a miniatura, pequena, para ficar ao lado de um título. Sem videoId, a miniatura vem em thumbnail e
 * a janela mostra children, que pode ser uma função que recebe close (uma animação explicativa no MotionPlayer
 * closable). aspect é a proporção dela (largura / altura): em pé (menor que 1), a janela fica da largura da
 * animação na altura da tela, como um story.
 */
export function VideoPreview({ videoId = '', title, description = '', compact = false, aspect = 16 / 9, thumbnail, children }: {
  videoId?: string
  title: string
  description?: string
  compact?: boolean
  aspect?: number
  thumbnail?: ReactNode
  children?: ReactNode | ((close: () => void) => ReactNode)
}) {
  const [open, setOpen] = useState(false)
  const portrait = aspect < 1
  const close = () => setOpen(false)
  const content = typeof children === 'function' ? children(close) : children
  return (
    <div>
      <button
        type="button"
        className={cn('group flex items-center gap-4 text-left transition-colors duration-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring', compact ? 'border border-border' : 'w-full border border-border bg-layer p-2 hover:bg-layer-hover')}
        title={compact ? title : undefined}
        onClick={() => setOpen(true)}
      >
        <span className={cn('relative aspect-video shrink-0 overflow-hidden bg-layer-accent', compact ? 'w-20 sm:w-24' : 'w-28 sm:w-36')}>
          {thumbnail ?? <img src={`https://img.youtube.com/vi/${videoId}/mqdefault.jpg`} alt="" width="320" height="180" loading="lazy" className="h-full w-full object-cover" />}
          <span className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
            <span className={cn('flex items-center justify-center bg-primary text-primary-foreground transition-transform duration-100 group-hover:scale-110', compact ? 'h-7 w-7' : 'h-9 w-9')}>
              <Play className="ml-0.5 h-4 w-4 fill-current" />
            </span>
          </span>
        </span>
        {/* Compacto, o título fica só para o leitor de tela; o que está à vista na miniatura entra no nome */}
        {compact ? <span className="sr-only">{title}</span> : (
          <span className="min-w-0">
            <span className="block text-sm font-semibold text-foreground group-hover:underline">{title}</span>
            {description && <span className="mt-0.5 block text-xs text-muted-foreground">{description}</span>}
          </span>
        )}
      </button>
      {videoId ? (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="w-full max-w-5xl gap-0 overflow-hidden p-0 sm:max-w-[80vw]">
            <DialogTitle className="sr-only">{title}</DialogTitle>
            <div className="aspect-video w-full bg-layer">
              {open && (
                <iframe
                  src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`}
                  title={title}
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              )}
            </div>
          </DialogContent>
        </Dialog>
      ) : (
        // Animação do painel: só o vídeo, com o player e o X por cima da imagem
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent closable={false} className={cn('gap-0 overflow-hidden bg-overlay p-0', portrait ? 'w-fit max-w-[calc(100vw-2rem)]' : 'w-full max-w-5xl sm:max-w-[80vw]')}>
            <DialogTitle className="sr-only">{title}</DialogTitle>
            {description && <DialogDescription className="sr-only">{description}</DialogDescription>}
            {portrait ? <div className="max-w-[calc(100vw-2rem)]" style={{ width: `calc((100dvh - 2rem) * ${aspect})` }}>{content}</div> : content}
          </DialogContent>
        </Dialog>
      )}
    </div>
  )
}
