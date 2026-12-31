// O que nunca pode ir num pacote, de marca ou neutro. Lê o tarball já aberto, porque o que conta é o que foi, e não a pasta.
import { existsSync, readFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { json, walk } from '../reference/lib.mjs'

/** Só estes tipos de arquivo, além de LICENSE. O desenho da marca é o único que não é código */
const KINDS = ['.js', '.ts', '.vue', '.css', '.json', '.md', '.svg']
const INTERNAL = /(?:^|\/)(?:node_modules|test|tests|scripts|source|\.git|\.storybook)\/|\.(?:test|spec|stories)\.|(?:^|\/)(?:examples\.|tsconfig|vitest\.|\.env|\.npmrc|pnpm-|\.DS_Store)|\.map$/
const SECRET = /-----BEGIN [A-Z ]*PRIVATE KEY|\b(?:npm_[A-Za-z0-9]{36}|gh[pousr]_[A-Za-z0-9]{36}|github_pat_\w{20}|AKIA[0-9A-Z]{16}|xox[abpr]-[\w-]{10}|sk-[A-Za-z0-9_-]{20})|_authToken/
const PERSONAL = /(?:\/Users\/|\/home\/|[A-Z]:\\Users\\)[\w.-]+/
const LOCAL = /^(?:workspace|link|file|portal|catalog):/

const targets = (entry) => (typeof entry === 'string' ? [entry] : Object.values(entry).flatMap(targets))

/** Frases, uma por problema. `dir` é o pacote aberto */
export function contents(dir) {
  const manifest = json(join(dir, 'package.json'))
  const files = walk(dir)
  const found = []
  const say = (rule, text) => found.push(`${rule}: ${manifest.name}: ${text}`)

  for (const key of ['dependencies', 'peerDependencies', 'optionalDependencies']) for (const [name, range] of Object.entries(manifest[key] ?? {})) if (LOCAL.test(range)) say('versão', `${name} saiu como "${range}"`)
  for (const name of ['preinstall', 'install', 'postinstall', 'prepare']) if (manifest.scripts?.[name]) say('instalação', `roda ${name}`)
  if (!files.includes('LICENSE')) say('licença', 'falta o arquivo LICENSE')
  if (!manifest.license) say('licença', 'falta o campo license')

  for (const [entry, target] of Object.entries(manifest.exports)) for (const path of targets(target)) {
    const [before, after] = path.slice(2).split('*')
    if (after === undefined ? !existsSync(join(dir, path)) : !files.some((file) => file.startsWith(before) && file.endsWith(after))) say('entrada', `${entry} aponta para ${path}, que não foi`)
  }
  for (const file of files) {
    if (file !== 'LICENSE' && !KINDS.includes(extname(file))) say('arquivo', `${file} não é de um tipo esperado`)
    if (INTERNAL.test(file)) say('arquivo', `${file} é interno`)
    const text = readFileSync(join(dir, file), 'utf8')
    if (SECRET.test(text)) say('segredo', `${file} parece trazer uma chave`)
    const personal = text.match(PERSONAL)
    if (personal) say('caminho', `${file} cita ${personal[0]}`)
  }
  return found
}
