// O que cada pacote exporta, lido do package.json: é a única lista de caminhos públicos
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
export const PACKAGES = ['brand', 'tokens', 'recipes', 'core', 'ui-vue', 'ui-react']
const manifests = Object.fromEntries(PACKAGES.map((name) => [name, JSON.parse(readFileSync(join(ROOT, 'packages', name, 'package.json'), 'utf8'))]))
export const manifest = (name) => manifests[name]

// O React publica dist; o índice lê o código de onde ele sai, para não depender de um build antigo
const source = (name, target) => {
  if (name !== 'ui-react') return target
  const base = target.replace('./dist/', './src/').replace(/(\.d\.ts|\.js)$/, '')
  return ['.ts', '.tsx'].map((ext) => base + ext).find((file) => existsSync(join(ROOT, 'packages', name, file))) ?? target
}

/** O arquivo de um caminho público (./button), ou null se o pacote não o exporta ou o arquivo não existe */
export const resolveExport = (name, path) => {
  const { exports } = manifests[name] ?? {}
  if (!exports) return null
  // O Node escolhe o caminho exato e, sem ele, o padrão com o começo mais longo
  const key = path in exports ? path : Object.keys(exports).filter((item) => item.includes('*') && path.startsWith(item.split('*')[0]) && path.endsWith(item.split('*')[1])).sort((a, b) => b.indexOf('*') - a.indexOf('*'))[0]
  if (!key) return null
  const entry = exports[key]
  const target = typeof entry === 'string' ? entry : entry?.default ?? entry?.import
  const [before, after] = key.split('*')
  const file = join(ROOT, 'packages', name, source(name, key.includes('*') ? target.replaceAll('*', path.slice(before.length, path.length - after.length)) : target))
  return existsSync(file) ? file : null
}

/** Bibliotecas opcionais que uma entrada alcança, seguindo os imports dentro do pacote */
export const optionalNeeds = (name, entry) => {
  const { peerDependencies = {}, peerDependenciesMeta = {} } = manifests[name]
  const optional = Object.keys(peerDependenciesMeta).filter((item) => peerDependenciesMeta[item].optional)
  const inside = (file) => !relative(join(ROOT, 'packages'), file).startsWith('..')
  const seen = new Set()
  const needs = new Map()
  const visit = (file, lazy) => {
    const mark = `${file}${lazy}`
    if (seen.has(mark)) return
    seen.add(mark)
    // Só comentário de bloco e de linha inteira: "https://" no meio do código fica
    const text = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, '')
    for (const [, fixed, bare, dynamic] of text.matchAll(/(?:\bfrom\s+['"]([^'"]+)['"])|(?:\bimport\s+['"]([^'"]+)['"])|(?:\bimport\(\s*['"]([^'"]+)['"])/g)) {
      const from = fixed ?? bare ?? dynamic
      const later = lazy || Boolean(dynamic)
      const library = optional.find((item) => from === item || from.startsWith(`${item}/`))
      if (library) needs.set(library, (needs.get(library) ?? true) && later)
      else if (from.startsWith('@syntelnet/')) {
        // As regras comuns moram em @syntelnet/core, e uma delas usa uma biblioteca opcional
        const [, owner, ...rest] = from.split('/')
        const target = resolveExport(owner, rest.length ? `./${rest.join('/')}` : '.')
        if (target && /\.(vue|js|tsx?)$/.test(target)) visit(target, later)
      } else if (from.startsWith('.')) {
        const target = [from, `${from}.ts`, `${from}.tsx`, `${from}.js`, `${from}.vue`, `${from}/index.js`, `${from}/index.ts`].map((item) => resolve(dirname(file), item)).find((item) => /\.\w+$/.test(item) && existsSync(item))
        if (target && /\.(vue|js|tsx?)$/.test(target) && inside(target)) visit(target, later)
      }
    }
  }
  visit(entry, false)
  // lazy: só entra quando a peça usa aquele recurso (import dinâmico)
  return [...needs].map(([library, lazy]) => ({ library, version: peerDependencies[library], ...(lazy && { lazy: true }) })).sort((a, b) => a.library.localeCompare(b.library))
}
