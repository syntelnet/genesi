// O que um arquivo importa, sem contar comentários. Serve a quem monta e a quem confere.
import { existsSync, readFileSync, statSync } from 'node:fs'
import { dirname, join, normalize } from 'node:path'

export const withoutComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/(^|\s)\/\/.*$/gm, '$1')
export const imports = (file, text) => {
  const code = withoutComments(text)
  const patterns = file.endsWith('.css') ? [/@(?:import|plugin)\s+['"]([^'"]+)['"]/g] : [/(?<!['"`])(?:\bfrom|\bimport)\s*\(?\s*['"]([^'"\n]+)['"]/g]
  return [...new Set(patterns.flatMap((pattern) => [...code.matchAll(pattern)].map(([, name]) => name)))]
}
export const packageOf = (name) => name.split('/').slice(0, name.startsWith('@') ? 2 : 1).join('/')

const isFile = (path) => existsSync(path) && statSync(path).isFile()
/** O arquivo de um import relativo, como o empacotador acha: com extensão, sem ela, ou a pasta */
export function locate(root, from, name) {
  const at = normalize(join(dirname(from), name))
  return [at, ...['.js', '.vue', '.ts', '.tsx', '/index.js', '/index.ts'].map((end) => at + end)].find((path) => isFile(join(root, path)))
}

/** Tudo o que se alcança a partir das entradas, com os pacotes de fora que cada arquivo pede */
export function reach(root, entries) {
  const files = new Set()
  const outside = new Map()
  const missing = []
  const queue = [...entries]
  while (queue.length) {
    const file = queue.pop()
    if (files.has(file)) continue
    files.add(file)
    const declaration = file.replace(/\.js$/, '.d.ts')
    if (declaration !== file && isFile(join(root, declaration))) queue.push(declaration)
    for (const name of imports(file, readFileSync(join(root, file), 'utf8'))) {
      if (!name.startsWith('.')) { outside.set(packageOf(name), [...(outside.get(packageOf(name)) ?? []), file]); continue }
      // Um tipo importa ./x.js e ./X.vue, e o que existe ao lado é x.d.ts e X.vue.d.ts
      const declared = file.endsWith('.d.ts') && [`${name}.d.ts`, name.replace(/\.js$/, '.d.ts')].map((path) => normalize(join(dirname(file), path))).find((path) => path.endsWith('.d.ts') && isFile(join(root, path)))
      const found = locate(root, file, name) ?? declared
      if (found) queue.push(found)
      else missing.push(`${file}: ${name}`)
    }
  }
  return { files, outside, missing }
}
