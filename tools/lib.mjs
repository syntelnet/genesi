// O que as conferências de fora têm em comum (distribution/, examples/, consumers/, quality/): comandos, arquivos e comparação.
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'

export const repository = resolve(import.meta.dirname, '..')

export const option = (name, fallback) => {
  const at = process.argv.indexOf(`--${name}`)
  return at === -1 ? fallback : process.argv[at + 1]
}
export const PACKAGES = ['tokens', 'recipes', 'core', 'vue', 'react']
export const KINDS = ['vue-tw3', 'vue-tw4', 'react-tw3', 'react-tw4']
export const json = (path) => JSON.parse(readFileSync(path, 'utf8'))
export const save = (path, data) => writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`)
export const sha256 = (path) => createHash('sha256').update(readFileSync(path)).digest('hex')
export const integrity = (path) => `sha512-${createHash('sha512').update(readFileSync(path)).digest('base64')}`
export const walk = (dir, root = dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? walk(join(dir, entry.name), root) : [relative(root, join(dir, entry.name))])).sort()

/** A pasta de um ensaio: fora de qualquer workspace, para o projeto de prova não achar nada deste checkout */
export function output() {
  if (!option('out')) throw new Error('Diga a pasta do ensaio: --out /caminho')
  const dir = resolve(option('out'))
  for (let at = dir; at !== dirname(at); at = dirname(at)) if (existsSync(join(at, 'pnpm-workspace.yaml'))) throw new Error(`${dir} está dentro do workspace ${at}`)
  mkdirSync(dir, { recursive: true })
  return dir
}

/**
 * O npm de todo ensaio: sem a configuração de quem roda e sem avisos. O npm espera 5 minutos por uma conexão travada antes de tentar de
 * novo; aqui, um, e tenta mais uma vez
 */
export const NPM = { npm_config_userconfig: '/dev/null', npm_config_audit: 'false', npm_config_fund: 'false', npm_config_update_notifier: 'false', npm_config_fetch_timeout: '60000', npm_config_fetch_retries: '3' }

export const npmEnv = (out) => ({ ...NPM, npm_config_cache: resolve(option('cache', join(out, 'npm-cache'))) })
/** Os pacotes que um projeto de um lado instala: todos, menos o da outra tecnologia */
export const packagesFor = (side) => PACKAGES.filter((name) => name !== (side === 'vue' ? 'react' : 'vue')).map((name) => `@genesi/${name}`)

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
