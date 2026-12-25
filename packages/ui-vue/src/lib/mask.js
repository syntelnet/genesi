// Máscara enquanto digita: o formato vem do projeto (uma função ou um padrão); aqui fica só o comportamento do campo

const DIGIT = /[0-9]/
const LETTER = /[A-Za-z]/
const SIGNIFICANT = /[0-9A-Za-z]/

/**
 * Função de máscara a partir de um padrão: 0 é um número, A uma letra, * número ou letra; o resto (espaço,
 * ponto, traço, barra, parênteses) entra sozinho quando a pessoa chega nele. Letras ficam em maiúsculas.
 *
 *   maskPattern('0000 0000 0000 0000')  // "4111111111111111" → "4111 1111 1111 1111"
 *   maskPattern('AAA-0000')             // "abc1234" → "ABC-1234"
 */
export function maskPattern(pattern) {
  return (value) => {
    const chars = [...(value || '').toUpperCase()].filter((c) => SIGNIFICANT.test(c))
    let text = ''
    let pending = ''
    for (const slot of pattern) {
      if (!chars.length) break
      const accepts = slot === '0' ? DIGIT : slot === 'A' ? LETTER : slot === '*' ? SIGNIFICANT : null
      if (!accepts) {
        pending += slot
        continue
      }
      // Pula o que não cabe nesta posição (letra onde vai número)
      while (chars.length && !accepts.test(chars[0])) chars.shift()
      if (!chars.length) break
      text += pending + chars.shift()
      pending = ''
    }
    return text
  }
}

/**
 * Aplica a máscara no próprio campo, sem jogar o cursor para o fim quando a pessoa
 * corrige no meio. Usar depois do nextTick: senão o Vue repõe o texto antigo.
 */
export const maskInPlace = (input, text) => {
  const atEnd = input.selectionStart === input.value.length
  const before = [...input.value.slice(0, input.selectionStart)].filter((c) => SIGNIFICANT.test(c)).length
  input.value = text
  if (atEnd || document.activeElement !== input) return
  let position = 0
  for (let left = before; left > 0 && position < text.length; position++) if (SIGNIFICANT.test(text[position])) left--
  input.setSelectionRange(position, position)
}
