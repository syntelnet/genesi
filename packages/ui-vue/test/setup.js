// Ambiente dos testes de componente (vitest + jsdom)
// Um teste pode pedir o servidor (@vitest-environment node): lá não há o que completar
if (typeof window !== 'undefined') {
  // O jsdom não responde a quem pergunta por "menos movimento"
  window.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} })
  // Nem rola até um elemento
  Element.prototype.scrollIntoView ??= () => {}
  // Nem mede a seleção de texto: o editor de texto rico (ProseMirror) pede as caixas dela ao rolar até o cursor
  const noRect = () => ({ x: 0, y: 0, width: 0, height: 0, top: 0, right: 0, bottom: 0, left: 0, toJSON() {} })
  Range.prototype.getClientRects ??= () => ({ length: 0, item: () => null, [Symbol.iterator]: [][Symbol.iterator] })
  Range.prototype.getBoundingClientRect ??= noRect
}
