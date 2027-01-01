import type { ReactNode } from 'react'
import { cn } from '../lib/utils'

/**
 * Palco das animações explicativas: a cena em tamanho fixo, 960 × 540 (ou 540 × 960, em pé), sobre o fundo do
 * projeto. O fundo é a marca de quem usa: uma classe (className="bg-primary") ou backdrop, uma função do instante e
 * da escala, para um fundo que anda com o tempo ou que precisa ficar em px de tela (uma textura). Sem nada, o fundo
 * é a camada de destaque do tema. A cena vem em children, por cima do fundo.
 *
 *   <ExplainerStage time={time} scale={scale} className="bg-primary">
 *     <ExplainerBrowser tab="Projetos" host="app.example.com">…</ExplainerBrowser>
 *   </ExplainerStage>
 */
export function ExplainerStage({ time, scale = 1, width = 960, height = 540, className, backdrop, children }: {
  time: number
  /** Quanto o player (ou a miniatura) amplia ou reduz a cena, para o fundo compensar o que fica em px de tela */
  scale?: number
  width?: number
  height?: number
  className?: string
  backdrop?: (time: number, scale: number) => ReactNode
  children?: ReactNode
}) {
  return (
    <div className={cn('relative isolate overflow-hidden bg-layer-accent text-sm text-foreground', className)} style={{ width: `${width}px`, height: `${height}px` }}>
      {backdrop?.(time, scale)}
      {children}
    </div>
  )
}
