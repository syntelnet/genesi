// Peças comuns à bateria: caminhos, comandos, resumo de arquivos e comparação de resultados.
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'

export const here = import.meta.dirname
export const option = (name, fallback) => {
  const at = process.argv.indexOf(`--${name}`)
  return at === -1 ? fallback : process.argv[at + 1]
}
/** Pasta de artefatos, sempre fora de qualquer workspace */
export function artifacts() {
  const dir = option('artifacts', process.env.GENESI_REFERENCE)
  if (!dir) throw new Error('Diga a pasta de artefatos: --artifacts /caminho (ou GENESI_REFERENCE)')
  for (let at = dir; ; at = join(at, '..')) {
    if (existsSync(join(at, 'pnpm-workspace.yaml'))) throw new Error(`${dir} está dentro do workspace ${at}: o ensaio precisa ficar fora`)
    if (at === join(at, '..')) return dir
  }
}
export const PACKAGES = ['brand', 'tokens', 'recipes', 'core', 'ui-vue', 'ui-react']
export const KINDS = ['vue-tw3', 'vue-tw4', 'react-tw3', 'react-tw4']
export const json = (path) => JSON.parse(readFileSync(path, 'utf8'))
export const save = (path, data) => writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`)
export const sha256 = (path) => createHash('sha256').update(readFileSync(path)).digest('hex')
export const integrity = (path) => `sha512-${createHash('sha512').update(readFileSync(path)).digest('base64')}`
export const walk = (dir, root = dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? walk(join(dir, entry.name), root) : [relative(root, join(dir, entry.name))])).sort()

export function run(command, args, { cwd, env = {} } = {}) {
  return new Promise((resolve) => {
    const child = spawn(command, args, { cwd, env: { ...process.env, ...env } })
    let output = ''
    child.stdout.on('data', (data) => (output += data))
    child.stderr.on('data', (data) => (output += data))
    child.on('error', (error) => resolve({ code: 127, output: String(error) }))
    child.on('close', (code) => resolve({ code, output }))
  })
}

/** Diferenças entre o esperado e o encontrado, uma por caminho: "cena.parte.propriedade: antes → agora" */
export function differences(expected, found, path = '') {
  if (Object.is(expected, found)) return []
  const isObject = (value) => value !== null && typeof value === 'object'
  if (isObject(expected) && isObject(found) && Array.isArray(expected) === Array.isArray(found)) {
    return [...new Set([...Object.keys(expected), ...Object.keys(found)])].flatMap((key) => differences(expected[key], found[key], path ? `${path}.${key}` : key))
  }
  return [`${path}: ${JSON.stringify(expected)} → ${JSON.stringify(found)}`]
}

/** Grava só o que ainda não existe; o que existe se compara, nunca se regrava */
export function compareOrRecord(file, found, { record }) {
  if (!existsSync(file)) {
    if (!record) return [`falta a referência ${file}: grave com --record`]
    save(file, found)
    return []
  }
  return differences(json(file), JSON.parse(JSON.stringify(found)))
}
