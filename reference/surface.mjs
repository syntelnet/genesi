// A superfície pública dos pacotes instalados: entradas, nomes exportados em JS e em tipos, variáveis CSS e textos.
// Nome que some reprova; nome novo só aparece no relatório.
//   node reference/surface.mjs --artifacts ~/x [--record]
import { createRequire } from 'node:module'
import { existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { artifacts, json, save, walk } from './lib.mjs'

/** As entradas do manifesto, com cada curinga aberto nos arquivos que ele publica */
function entries(dir) {
  const files = walk(dir).filter((file) => !file.startsWith('node_modules'))
  return Object.entries(json(join(dir, 'package.json')).exports).flatMap(([key, target]) => {
    const to = typeof target === 'string' ? { default: target } : target
    if (!key.includes('*')) return [[key, to]]
    const [before, after] = to.default.slice(2).split('*')
    return files.filter((file) => file.startsWith(before) && file.endsWith(after) && file.length > before.length + after.length).map((file) => {
      const name = file.slice(before.length, file.length - after.length)
      return [key.replace('*', name), Object.fromEntries(Object.entries(to).map(([kind, path]) => [kind, path.replace('*', name)]))]
    })
  }).sort(([a], [b]) => (a < b ? -1 : 1))
}

async function read(app) {
  const need = createRequire(join(app, 'package.json'))
  const esbuild = createRequire(need.resolve('vite'))('esbuild')
  const ts = need('typescript')
  const surface = {}
  for (const name of readdirSync(join(app, 'node_modules/@syntelnet')).sort()) {
    const dir = join(app, 'node_modules/@syntelnet', name)
    const list = entries(dir)
    const scripts = list.filter(([, to]) => /\.m?js$/.test(to.default) && existsSync(join(dir, to.default)))
    // O esbuild só junta os arquivos do próprio pacote e diz o que cada entrada exporta. Nada é executado
    const { metafile } = await esbuild.build({
      entryPoints: scripts.map(([, to]) => join(dir, to.default)), outdir: '/x', outbase: dir, write: false, bundle: true, format: 'esm', metafile: true, logLevel: 'error', absWorkingDir: dir,
      plugins: [{ name: 'pacote', setup(build) {
        // Os pacotes entre si entram: `export *` do core num adaptador também é nome público
        build.onResolve({ filter: /^[^./]/ }, ({ kind, path }) => (kind === 'entry-point' || path.startsWith('@syntelnet/') ? undefined : { external: true }))
        build.onResolve({ filter: /\.(vue|svg|css)$/ }, () => ({ external: true }))
      } }],
    })
    const exported = Object.fromEntries(Object.values(metafile.outputs).filter((output) => output.entryPoint).map((output) => [output.entryPoint.replace(/^\.?\/?/, './'), output.exports.sort()]))
    const typed = list.filter(([, to]) => to.types)
    const program = ts.createProgram(typed.map(([, to]) => join(dir, to.types)), { moduleResolution: ts.ModuleResolutionKind.Bundler, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, types: [], skipLibCheck: true })
    const checker = program.getTypeChecker()
    const types = Object.fromEntries(typed.map(([key, to]) => {
      const symbol = checker.getSymbolAtLocation(program.getSourceFile(join(dir, to.types)))
      return [key, symbol ? checker.getExportsOfModule(symbol).map((item) => item.name).sort() : []]
    }))
    surface[`@syntelnet/${name}`] = Object.fromEntries(list.map(([key, to]) => [key, { file: to.default, missing: !existsSync(join(dir, to.default)) || undefined, names: exported[to.default], types: types[key] }]))
  }
  const tokens = join(app, 'node_modules/@syntelnet/tokens')
  const css = readFileSync(join(tokens, 'dist/tokens.css'), 'utf8')
  const block = (selector) => Object.fromEntries([...css.slice(css.indexOf(`\n${selector} {`)).split('\n}')[0].matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, key, value]) => [key, value]))
  const { defaultMessages } = await import(join(app, 'node_modules/@syntelnet/core/src/messages.js'))
  const plain = (value) => (typeof value === 'function' ? `função(${value.length})` : value && typeof value === 'object' && !Array.isArray(value) ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, plain(item)])) : value)
  return { entries: surface, variables: { light: block(':root'), dark: block('.dark') }, messages: plain(defaultMessages) }
}

/** O que existia e sumiu ou mudou de valor, e o que é novo */
export function compare(expected, found, path = '') {
  const lost = []
  const added = []
  const visit = (before, now, at) => {
    if (now === undefined) return lost.push(`sumiu ${at}`)
    if (Array.isArray(before) && Array.isArray(now) && before.every((item) => typeof item === 'string')) {
      lost.push(...before.filter((item) => !now.includes(item)).map((item) => `sumiu ${at} › ${item}`))
      added.push(...now.filter((item) => !before.includes(item)).map((item) => `novo ${at} › ${item}`))
    } else if (before && typeof before === 'object') {
      for (const key of Object.keys(before)) visit(before[key], now[key], at ? `${at} › ${key}` : key)
      for (const key of Object.keys(now)) if (!(key in before)) added.push(`novo ${at} › ${key}`)
    } else if (before !== now && !at.endsWith('› file')) lost.push(`mudou ${at}: ${JSON.stringify(before)} → ${JSON.stringify(now)}`)
  }
  visit(expected, found, path)
  return { lost, added }
}

export async function surface(root, { apps = ['vue-tw3', 'react-tw3'].map((kind) => join(root, 'consumidores', kind)), record = false } = {}) {
  const [vue, react] = await Promise.all(apps.map(read))
  const found = JSON.parse(JSON.stringify({ ...vue, entries: { ...vue.entries, ...react.entries } }))
  const file = join(root, 'referencia/superficie.json')
  if (!existsSync(file)) {
    if (!record) return { lost: [`falta a referência ${file}: grave com --record`], added: [], found }
    mkdirSync(join(root, 'referencia'), { recursive: true })
    save(file, found)
  }
  return { ...compare(json(file), found), found }
}

if (import.meta.main) {
  const { lost, added, found } = await surface(artifacts(), { record: process.argv.includes('--record') })
  for (const [name, list] of Object.entries(found.entries)) {
    const all = Object.values(list)
    console.log(`${name}: ${all.length} entradas, ${all.reduce((sum, item) => sum + (item.names?.length ?? 0), 0)} exportações, ${all.filter((item) => item.types).length} com tipos${all.some((item) => item.missing) ? ', com arquivo faltando' : ''}`)
  }
  for (const line of added) console.log(`+ ${line}`)
  console.log(lost.length ? `✗ ${lost.length} perdas\n    ${lost.slice(0, 20).join('\n    ')}` : '✓ nada sumiu da superfície pública')
  process.exit(lost.length ? 1 : 0)
}
