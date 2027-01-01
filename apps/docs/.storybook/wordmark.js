// O nome se escreve "Genesi.": o ponto faz parte dele e leva a cor primary (CONTRIBUTING.md, O nome Genesi). Nas páginas, escreva só o texto: este
// arquivo separa o ponto, e docs.css o pinta.
export const DOT = 'genesi-dot'

/** "Conheça o Genesi. hoje" → ['Conheça o Genesi', '.', ' hoje']: os pedaços ímpares são o ponto do nome */
export const split = (text) => text.split(/(?<=(?<![\w/@])Genesi)(\.)(?![\w])/)

const dot = () => ({ type: 'mdxJsxTextElement', name: 'span', attributes: [{ type: 'mdxJsxAttribute', name: 'className', value: DOT }], children: [{ type: 'text', value: '.' }] })
const paint = (node) => {
  if (!node.children) return
  node.children = node.children.flatMap((child) => {
    if (child.type !== 'text') { paint(child); return [child] }
    return split(child.value).flatMap((part, index) => (index % 2 ? [dot()] : part ? [{ ...child, value: part }] : []))
  })
}

/** Plugin do remark: o ponto do nome no texto das páginas .mdx. Código não muda */
export const wordmark = () => paint
