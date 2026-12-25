// Movimento das listas, em JavaScript porque depende de medir as linhas.
// Curvas e tempos do Carbon, os mesmos de Fundamentos/Movimento. Quem pede menos movimento não vê nada.

export const EXIT = 'cubic-bezier(0.2, 0, 1, 0.9)'
export const STANDARD = 'cubic-bezier(0.2, 0, 0.38, 0.9)'

export const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Saída de um item da lista (gancho `leave` do TransitionGroup): a linha esmaece e desliza para o lado,
 * e as de baixo sobem para o lugar dela. Serve para <li> e <tr>, que não encolhem com altura.
 */
export function leaveItem(el, done) {
  if (reducedMotion() || !el.animate) return done()
  const parent = el.parentElement
  const fade = el.animate(
    [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(2rem)' }],
    { duration: 200, delay: 100, easing: EXIT, fill: 'forwards' },
  )
  fade.onfinish = () => {
    const below = [...(parent?.children ?? [])].filter((item) => item !== el && el.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_FOLLOWING)
    const before = below.map((item) => item.getBoundingClientRect().top)
    done()
    below.forEach((item, index) => {
      const distance = before[index] - item.getBoundingClientRect().top
      if (distance) item.animate([{ transform: `translateY(${distance}px)` }, { transform: 'none' }], { duration: 200, easing: STANDARD })
    })
  }
}
