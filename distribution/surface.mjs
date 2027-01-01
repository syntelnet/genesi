// Os nomes que uma entrada exporta, lidos dos arquivos de um pacote aberto, sem executar nada e sem instalar o que ele pede
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { json } from '../reference/lib.mjs'

/** O arquivo de uma entrada. Com curinga, o padrão de começo mais longo, como o Node escolhe */
export function fileOf(dir, entry) {
  const { exports } = json(join(dir, 'package.json'))
  const key = entry in exports ? entry : Object.keys(exports).filter((item) => item.includes('*') && entry.startsWith(item.split('*')[0]) && entry.endsWith(item.split('*')[1])).sort((a, b) => b.indexOf('*') - a.indexOf('*'))[0]
  if (!key) return null
  const to = exports[key]
  const target = typeof to === 'string' ? to : to.default ?? to.import
  const [before, after] = key.split('*')
  return join(dir, key.includes('*') ? target.replaceAll('*', entry.slice(before.length, entry.length - after.length)) : target)
}

/** export { a, b as c } from, export * from, export const. null: o arquivo não é JavaScript */
export function namesOf(dir, entry) {
  const visit = (file) => {
    const text = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '')
    const names = [
      ...[...text.matchAll(/\bexport\s*\{([^}]*)\}/g)].flatMap(([, list]) => list.split(',').map((item) => item.trim().split(/\s+as\s+/).pop()).filter(Boolean)),
      ...[...text.matchAll(/\bexport\s+(?:const|let|var|(?:async\s+)?function\*?|class)\s+([\w$]+)/g)].map(([, name]) => name),
    ]
    for (const [, as, from] of text.matchAll(/\bexport\s*\*\s*(?:as\s+(\w+)\s+)?from\s*['"]([^'"]+)['"]/g)) {
      if (as) names.push(as)
      else if (from.startsWith('.')) names.push(...visit([from, `${from}.js`, `${from}/index.js`].map((path) => join(dirname(file), path)).find((path) => /\.js$/.test(path) && existsSync(path))))
    }
    return names
  }
  const file = fileOf(dir, entry)
  return file && /\.m?js$/.test(file) ? [...new Set(visit(file))].filter((name) => name !== 'default').sort() : null
}
