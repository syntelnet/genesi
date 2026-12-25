import type { CSSProperties } from 'react'

/**
 * Cursor das animações explicativas, na posição da cena; aperta ao clicar e mostra a onda do clique. touch: o dedo
 * no celular (um círculo), em vez da seta. Recebe o que pointer() (@syntelnet/core/explainer) devolve.
 */
export function ExplainerCursor({ x, y, pressed = false, ripple = null, opacity = 1, touch = false }: {
  x: number
  y: number
  pressed?: boolean
  ripple?: CSSProperties | null
  opacity?: number
  /** No celular: o toque, um círculo no lugar da seta */
  touch?: boolean
}) {
  return (
    <div className="pointer-events-none absolute left-0 top-0" style={{ transform: `translate(${x}px, ${y}px)`, opacity }}>
      {ripple && <span className="absolute left-0 top-0 h-10 w-10 rounded-full border-2 border-on-color" style={ripple} />}
      {touch ? (
        <span className="absolute left-0 top-0 h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-on-color bg-foreground/30 shadow" style={{ scale: pressed ? 0.8 : 1 }} />
      ) : (
        <svg width="20" height="28" viewBox="0 0 15 21" className="drop-shadow" style={{ transform: `scale(${pressed ? 0.88 : 1})`, transformOrigin: '0 0' }}>
          <path d="M1 1v16.2l4.1-3.9 2.8 6.4 2.9-1.3-2.8-6.3H14z" className="fill-foreground stroke-background" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  )
}
