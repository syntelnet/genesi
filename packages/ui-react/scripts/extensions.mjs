// O tsc grava os imports como estão no código (`./Button`), e só um empacotador adivinha o resto. Aqui cada import relativo
// de dist/ ganha o arquivo inteiro (`./Button.js`): o Node e o TypeScript em NodeNext leem o pacote sem empacotador.
//   node scripts/extensions.mjs [pasta]
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'

const RELATIVE = /((?:\bfrom|\bimport)\s*\(?\s*)(['"])(\.\.?(?:\/[^'"\n]*)?)\2/g
const isFile = (path) => existsSync(path) && statSync(path).isFile()

/** O texto com os imports completos. Import que não leva a arquivo nenhum é erro, e não silêncio */
export function complete(text, file) {
  return text.replace(RELATIVE, (whole, before, quote, name) => {
    const at = join(dirname(file), name)
    if (isFile(at)) return whole
    // O .d.ts aponta para o .js, que é o nome que o TypeScript espera; o arquivo do lado é o .d.ts
    const ends = [['.js', '.js'], ['.d.ts', '.js'], ['/index.js', '/index.js'], ['/index.d.ts', '/index.js']]
    const end = ends.find(([found]) => isFile(at + found))
    if (!end) throw new Error(`${file}: "${name}" não leva a nenhum arquivo`)
    return `${before}${quote}${name.replace(/\/$/, '')}${end[1]}${quote}`
  })
}

if (import.meta.main) {
  const dist = resolve(process.argv[2] ?? join(import.meta.dirname, '../dist'))
  for (const name of readdirSync(dist, { recursive: true })) {
    if (!/\.(js|d\.ts)$/.test(name)) continue
    const file = join(dist, name)
    const [before, after] = [readFileSync(file, 'utf8'), complete(readFileSync(file, 'utf8'), file)]
    if (after !== before) writeFileSync(file, after)
  }
}
