// Medidas comuns das animações explicativas ("Como funciona"): a cena tem 960 × 540 e, nela, um navegador
// com a tela do app em 82%. A tela é desenhada nas medidas reais (960 × 540, ou 1136 × 540 no
// navegador largo) e encolhida dentro da janela.
import { ease, mix, path, progress } from './timeline.js'

export const SCALE = 0.82
/**
 * @typedef {{ window: { left: number, top: number, width: number, chrome: number, page: number }, origin: { x: number, y: number }, scale: number }} BrowserFrame
 * @typedef {{ origin: { x: number, y: number }, scale: number }} Frame
 */
/**
 * Navegador centrado na cena para uma tela de `page` px de largura (a altura é sempre 540): a janela
 * (window), o canto da tela abaixo das abas e do endereço (origin) e a escala. Serve de `frame` para pointer().
 * @param {number} [page]
 * @returns {BrowserFrame}
 */
export function browserFrame(page = 960) {
  const width = page * SCALE
  const box = { left: (960 - width) / 2, top: 14, width, chrome: 70, page }
  return { window: box, origin: { x: box.left, y: box.top + box.chrome }, scale: SCALE }
}
/** @type {BrowserFrame} */
export const BROWSER = browserFrame()
// Navegador largo: a mesma margem (14 px) nos quatro lados da cena
/** @type {BrowserFrame} */
export const WIDE_BROWSER = browserFrame(1136)
export const WINDOW = BROWSER.window
// Canto da tela do app, abaixo das abas e da barra de endereço
export const ORIGIN = BROWSER.origin

// Ponto da cena (como a barra do navegador) nas medidas da tela, e o contrário
/** @param {number} x @param {number} y */
export const toPage = (x, y) => ({ x: (x - ORIGIN.x) / SCALE, y: (y - ORIGIN.y) / SCALE })
/** @param {{ x: number, y: number }} point @param {Frame} [frame] */
export const toScene = ({ x, y }, frame = { origin: ORIGIN, scale: SCALE }) => ({ x: frame.origin.x + x * frame.scale, y: frame.origin.y + y * frame.scale })

// Versão para celular: cena em pé (540 × 960) com um celular; a tela tem 390 px de largura, como um iPhone
export const PORTRAIT = { width: 540, height: 960 }
// O celular no meio da cena, na vertical e na horizontal
const PHONE_SIZE = { width: 420, height: 820 }
export const PHONE = { left: (PORTRAIT.width - PHONE_SIZE.width) / 2, top: (PORTRAIT.height - PHONE_SIZE.height) / 2, ...PHONE_SIZE, bezel: 10, status: 28, address: 48 }
const SCREEN_WIDTH = PHONE.width - 2 * PHONE.bezel
export const PHONE_FRAME = {
  origin: { x: PHONE.left + PHONE.bezel, y: PHONE.top + PHONE.bezel + PHONE.status + PHONE.address },
  scale: SCREEN_WIDTH / 390,
}
// Altura da tela do celular abaixo da barra de endereço, nas medidas da página
export const PHONE_PAGE_HEIGHT = (PHONE.height - 2 * PHONE.bezel - PHONE.status - PHONE.address) / PHONE_FRAME.scale

/**
 * Cursor que anda por pontos (nas medidas da tela; `arc` curva o trajeto) e aperta nos cliques.
 * drag: [início, fim] em que o botão fica apertado (arrastar). frame: onde fica a tela na cena e a
 * escala dela (padrão: o navegador; no celular, PHONE_FRAME). Devolve a posição na cena, o ponto
 * na tela (page), se está apertado e a onda do clique (anel que abre e some), ou null.
 * @param {number} time
 * @param {Parameters<typeof path>[1]} points
 * @param {number[]} clicks
 * @param {{ drag?: [number, number], frame?: Frame }} [options]
 */
export function pointer(time, points, clicks, { drag, frame } = {}) {
  const page = path(time, points)
  const between = (start, end) => time >= start && time < end
  const pressed = (drag && between(drag[0], drag[1])) || clicks.some((click) => between(click, click + 0.15))
  const click = clicks.find((start) => between(start, start + 0.45))
  /** @type {{ opacity: number, transform: string } | null} */
  let ripple = null
  if (click != null) {
    const amount = progress(time, click, 0.45, ease.entrance)
    ripple = { opacity: 0.6 * (1 - amount), transform: `translate(-50%, -50%) scale(${mix(0.4, 1.6, amount)})` }
  }
  return { ...toScene(page, frame), page, pressed, ripple }
}
