'use client'
import type { ReactNode } from 'react'
import { formatClock } from '@syntelnet/core/timeline'
import { VideoPreview } from '../blocks/video-preview'
import { useBrowserValue } from '../hooks/useBrowserValue'
import { useMediaQuery } from '../hooks/useMediaQuery'

/**
 * Animação explicativa como miniatura de vídeo: um quadro da cena (scene, que recebe a escala) e, ao clicar, a
 * animação numa janela só com o vídeo (children, que recebe close). A cena (width × height, 960 × 540 ou 540 × 960
 * em pé) é encolhida até a largura da miniatura do VideoPreview, que é deitada: da cena em pé aparece a faixa de
 * cima. Em pé, a janela tem a forma de um story.
 */
export function ExplainerPreview({ title, description = '', duration, compact = false, width = 960, height = 540, scene, children }: {
  title: string
  description?: string
  duration: number
  compact?: boolean
  width?: number
  height?: number
  scene?: (scale: number) => ReactNode
  children?: (close: () => void) => ReactNode
}) {
  const wide = useMediaQuery('(min-width: 640px)')
  // A cena pode ter botões, e a miniatura já é um: no HTML do servidor, o navegador fecharia o de fora. Ela entra ao montar
  const mounted = useBrowserValue(() => true, false)
  // Larguras da miniatura no VideoPreview: w-28 sm:w-36; compacta, w-20 sm:w-24
  const scale = (compact ? (wide ? 96 : 80) : wide ? 144 : 112) / width
  return (
    <VideoPreview
      title={title}
      description={description}
      compact={compact}
      aspect={width / height}
      thumbnail={
        <>
          <span className="absolute left-0 top-0 origin-top-left" style={{ transform: `scale(${scale})` }} aria-hidden="true" inert>{mounted && scene?.(scale)}</span>
          <span className="absolute bottom-1 right-1 bg-foreground/80 px-1 text-[10px] tabular-nums text-background" aria-hidden="true">{formatClock(duration)}</span>
        </>
      }
    >
      {children}
    </VideoPreview>
  )
}
