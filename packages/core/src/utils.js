import { clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// O tailwind-merge 3 segue o Tailwind 4, em que `outline` e `outline-2` são a mesma coisa.
// Aqui, no 3, `outline` liga o traço: sem ele, somem o foco do teclado e a borda de erro.
const twMerge = extendTailwindMerge({
    override: { classGroups: { 'outline-w': [{ outline: ['0', '1', '2', '4', '8'] }] } },
    // Cantos, altura, tempo e curva por papel, para rounded-none, h-8, duration-500 e afins substituírem.
    // Tamanho de letra com nome próprio é text-size-<nome>: text-<nome> se lê como cor, e some ao lado de outra
    extend: {
        classGroups: {
            'outline-style': ['outline'], rounded: [{ rounded: ['control', 'surface', 'window'] }],
            h: [{ h: ['control'] }], w: [{ w: ['control'] }], duration: [{ duration: ['fast', 'normal'] }], ease: [{ ease: ['standard', 'entrance', 'exit'] }],
            'font-size': [{ text: [{ size: [() => true] }] }],
        },
    },
})

export function cn (...inputs) {
    return twMerge(clsx(inputs))
}

/** Quantos caracteres se leem num HTML do RichTextEditor, sem as marcas; o servidor deve contar do mesmo jeito. */
export function textLength(html) {
  if (!html) return 0
  // No servidor não há DOMParser: sem as marcas e com cada entidade valendo um caractere, a conta é a mesma para o que o editor grava
  if (typeof DOMParser === 'undefined') return html.replace(/<[^>]*>/g, '').replace(/&(?:#\d+|#x[\da-f]+|\w+);/gi, ' ').length
  return new DOMParser().parseFromString(html, 'text/html').body.textContent.length
}

// Tamanho de arquivo como a tela mostra: "240 KB", "1,5 MB" (1.5 MB com locale 'en-US'); vazio quando não se sabe
export function formatBytes(bytes, locale = 'pt-BR') {
  if (bytes == null) return ''
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / 1024 / 1024).toLocaleString(locale, { maximumFractionDigits: 1 })} MB`
}
