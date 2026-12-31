// Fecha a referência: manifesto com ambiente e resumo de cada arquivo, inventário da marca e uma cópia da bateria.
//   node reference/freeze.mjs --artifacts ~/x --repository ~/genesi     fecha (uma vez)
//   node reference/freeze.mjs --artifacts ~/x --verify                  confere que nada mudou desde então
import { cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { arch, platform, release } from 'node:os'
import { join } from 'node:path'
import { artifacts, here, json, option, run, save, sha256, walk } from './lib.mjs'

const root = artifacts()
const file = join(root, 'manifesto.json')
// O que é a referência (dos registros, os da base: os outros mudam a cada conferência). O resto da pasta se refaz a partir disto: checkout, consumidores, navegador e cache
const FROZEN = ['pacotes', 'pacotes.json', 'travas', 'arvores', 'referencia', 'fotos', 'marca', 'bateria', 'registros']
const hashes = () => Object.fromEntries(FROZEN.filter((name) => existsSync(join(root, name))).flatMap((name) => (name.endsWith('.json') ? [name] : walk(join(root, name)).map((path) => join(name, path)))).filter((path) => !/^registros\/(?!base-|a11y-|fotos-)/.test(path)).map((path) => [path, sha256(join(root, path))]))

if (process.argv.includes('--verify')) {
  const before = json(file).files
  const now = hashes()
  const changed = [...new Set([...Object.keys(before), ...Object.keys(now)])].filter((path) => before[path] !== now[path])
  console.log(changed.length ? `✗ ${changed.length} arquivos mudaram desde o manifesto\n    ${changed.slice(0, 20).join('\n    ')}` : `✓ ${Object.keys(before).length} arquivos iguais ao manifesto`)
  process.exit(changed.length ? 1 : 0)
}
if (existsSync(file)) throw new Error('A referência já está fechada: um manifesto não se regrava. Confira com --verify')

const checkout = join(root, 'checkout')
const git = async (cwd, ...args) => (await run('git', args, { cwd })).output.trim()
const repository = option('repository')
const { commit, packages } = json(join(root, 'pacotes.json'))
const { browser, unstable } = json(join(root, 'fotos/fotos.json'))
const modules = join(root, 'consumidores/vue-tw3/node_modules')

// Marca: o que é, onde está e o resumo de cada arquivo, para a transferência autorizada. Lista, sem copiar
const sources = (await git(checkout, 'ls-files', 'packages/brand')).split('\n').filter((path) => !/CHANGELOG|package\.json|tsconfig|\.test\./.test(path))
const uses = (await git(checkout, 'grep', '-lE', '@syntelnet/brand|SyntelCredit|BrainRed|syntel-credit|brain-red', '--', 'packages/*/src/*', 'packages/*/package.json', 'packages/*/test/*', 'apps/*')).split('\n')
save(join(root, 'marca/inventario.json'), {
  about: 'Arquivos da marca Syntel na revisão de referência. Licença própria, fora da MIT: a transferência depende de autorização da mantenedora, e o aviso de licença acompanha os arquivos.',
  license: { file: 'packages/brand/LICENSE', sha256: sha256(join(checkout, 'packages/brand/LICENSE')) },
  package: packages.find((item) => item.name === '@syntelnet/brand'),
  files: sources.map((path) => ({ path, sha256: sha256(join(checkout, path)) })),
  used_by: uses,
  values: { note: 'Papéis com valor da marca nos tokens; os valores estão em referencia/superficie.json', roles: ['--link', '--ring', '--accent-foreground', '--brand', '--brand-symbol'].filter((name) => name in json(join(root, 'referencia/superficie.json')).variables.light) },
  photos: walk(join(root, 'fotos/marca')).length,
})
cpSync(here, join(root, 'bateria'), { recursive: true })

save(file, {
  id: '05A',
  created: new Date().toISOString(),
  source: {
    commit, date: await git(checkout, 'show', '-s', '--format=%cI', commit), tags: (await git(checkout, 'tag', '--points-at', commit)).split('\n').filter(Boolean),
    lockfile_sha256: sha256(join(checkout, 'pnpm-lock.yaml')),
    published: 'O conteúdo dos seis tarballs é igual ao dos publicados no npm nas mesmas versões: diff -r, arquivo por arquivo, sem diferença',
  },
  // O que estava no repositório de trabalho e não faz parte da referência
  local_state: repository ? { head: await git(repository, 'rev-parse', 'HEAD'), uncommitted: (await git(repository, 'status', '--porcelain')).split('\n').filter(Boolean) } : null,
  packages,
  environment: {
    system: `${platform()} ${release()} ${arch()}`, node: process.version, pnpm: json(join(checkout, 'package.json')).packageManager, npm: (await run('npm', ['--version'])).output.trim(),
    browser, playwright: json(join(modules, 'playwright/package.json')).version, locale: 'pt-BR', timezone: 'America/Sao_Paulo', scale: 1,
  },
  fonts: ['inter', 'archivo'].map((name) => {
    const dir = join(modules, '@fontsource-variable', name)
    return { name: `@fontsource-variable/${name}`, version: json(join(dir, 'package.json')).version, files: Object.fromEntries(walk(join(dir, 'files')).filter((path) => /-latin-(wght|wdth|standard|full)-normal/.test(path)).map((path) => [path, sha256(join(dir, 'files', path))])) }
  }),
  dimensions: { contract: '1280x800, e 390x844 nas cenas de celular', photos: '1024x768, página inteira, movimento reduzido', paper: 'A4' },
  data: 'reference/consumers/shared/data.js: nomes e números fictícios e fixos',
  unstable_photos: unstable,
  files: hashes(),
})
writeFileSync(join(root, 'LEIA.md'), readFileSync(join(here, 'ARTIFACTS.md')))
console.log(`Referência fechada: ${Object.keys(json(file).files).length} arquivos\nmanifesto.json  sha256 ${sha256(file)}`)
