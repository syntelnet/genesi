// Busca na própria tela (listas curtas já carregadas): sem diferenciar acento nem maiúscula,
// com as palavras em qualquer ordem. "plano anual" acha "Anual (plano)".

/** Texto sem acento, em minúsculas e sem espaços nas pontas. */
export const plain = (text) => String(text ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

/** Uma função que diz se um texto tem todas as palavras da busca; busca vazia aceita tudo. */
export const matcher = (query) => {
  const words = plain(query).split(/\s+/).filter(Boolean)
  return (text) => words.every((word) => plain(text).includes(word))
}
