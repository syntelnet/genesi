import { cn } from '../../lib/utils'

/**
 * Forma cinza no lugar do conteúdo que ainda vem, com a mesma altura dele: assim nada pula quando o conteúdo chega
 * (meta de CLS abaixo de 0,1). lines: parágrafo com essa quantidade de linhas, a última mais curta. Sem lines, um
 * bloco: dê altura e largura pela classe. Some do leitor de tela; quem envolve o trecho marca aria-busy="true".
 */
export function Skeleton({ lines = 0, className }: { lines?: number; className?: string }) {
  if (!lines) return <div className={cn('animate-pulse bg-layer-accent', className)} aria-hidden="true" />
  return (
    <div className={cn('space-y-2.5 py-0.5', className)} aria-hidden="true">
      {Array.from({ length: lines }, (_, index) => (
        <div key={index} className={`h-3.5 animate-pulse bg-layer-accent ${index === lines - 1 && lines > 1 ? 'w-3/5' : 'w-full'}`} />
      ))}
    </div>
  )
}
