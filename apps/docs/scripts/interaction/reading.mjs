// O texto que some quando a pessoa aumenta a letra ou o espaço entre elas (WCAG 1.4.4 e 1.4.12). Roda dentro da página.

/** As duas leituras: só o texto em 200%, e os espaços que a 1.4.12 pede para aguentar */
export const READINGS = {
  'texto em 200%': 'html { font-size: 200% !important }',
  'espaço no texto': '* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important } p { margin-bottom: 2em !important }',
}

/**
 * As linhas de texto cortadas por um bloco que esconde o que passa dele. Reticências e número fixo de linhas são corte escolhido, e não entram;
 * o que rola também não. Cada linha de texto é reconhecida pelo elemento, para comparar com a leitura normal
 */
export const cutTexts = (drawing) => {
  window.__texts ??= new Map()
  const found = []
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const styles = new Map()
  const style = (node) => styles.get(node) ?? styles.set(node, getComputedStyle(node)).get(node)
  while (walker.nextNode()) {
    const text = walker.currentNode
    const owner = text.parentElement
    if (!text.data.trim() || owner.closest('script, style, [hidden]') || style(owner).visibility === 'hidden') continue
    if (drawing && owner.matches(drawing.selector) && text.data.trim() === drawing.text) continue
    const range = document.createRange()
    range.selectNodeContents(text)
    const lines = [...range.getClientRects()].filter(({ width, height }) => width > 1 && height > 1)
    if (!lines.length) continue
    // A letra ocupa menos que a linha: o que passa dela é folga
    const slack = parseFloat(style(owner).fontSize) * 0.3
    for (let box = owner; box && box !== document.body; box = box.parentElement) {
      const { overflowX, overflowY, textOverflow, webkitLineClamp, position, opacity } = style(box)
      const { left, right, top, bottom, width, height } = box.getBoundingClientRect()
      // Texto só para o leitor de tela, e o que está escondido de propósito
      if (opacity === '0' || (width <= 2 && height <= 2)) break
      if (textOverflow === 'ellipsis' || (webkitLineClamp && webkitLineClamp !== 'none')) break
      if (/auto|scroll/.test(overflowX + overflowY)) break
      const hides = (value) => value === 'hidden' || value === 'clip'
      if (lines.some((line) => (hides(overflowY) && (line.bottom > bottom + slack || line.top < top - slack)) || (hides(overflowX) && (line.right > right + slack || line.left < left - slack)))) {
        if (!window.__texts.has(text)) window.__texts.set(text, window.__texts.size)
        found.push([window.__texts.get(text), text.data.trim().replace(/\s+/g, ' ').slice(0, 40)])
        break
      }
      if (position === 'fixed') break
    }
  }
  return found
}
