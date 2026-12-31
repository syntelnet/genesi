// A navegação da apresentação, sem tela: a tecla e o lugar atual dão o próximo lugar, ou null quando a tecla não é daqui
const MOVES = {
  ArrowRight: (at) => at + 1, ArrowDown: (at) => at + 1, PageDown: (at) => at + 1, ' ': (at) => at + 1,
  ArrowLeft: (at) => at - 1, ArrowUp: (at) => at - 1, PageUp: (at) => at - 1, Home: () => 0, End: (_, count) => count - 1,
}
export const clamp = (/** @type {number} */ at, /** @type {number} */ count) => Math.min(count - 1, Math.max(0, at))
/** Espaço num botão é do botão; tecla com Ctrl, Alt ou ⌘ é do navegador. @returns {number | null} */
export function moveBy(/** @type {{ key: string, ctrlKey?: boolean, altKey?: boolean, metaKey?: boolean, target?: unknown }} */ event, /** @type {number} */ at, /** @type {number} */ count) {
  const move = /** @type {Record<string, (at: number, count: number) => number>} */ (MOVES)[event.key]
  if (!move || event.ctrlKey || event.altKey || event.metaKey) return null
  if (event.key === ' ' && /** @type {Element | undefined} */ (event.target)?.closest?.('button')) return null
  return clamp(move(at, count), count)
}
