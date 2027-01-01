// Empacota os pacotes deste checkout e monta o exemplo fora do workspace, só com os tarballs.
//   node experiments/identity/install.mjs --out ~/ensaio            instala do zero (Vue e React, Tailwind 3 e 4)
//   node experiments/identity/install.mjs --out ~/ensaio --serve vue-tw3    monta e abre um deles no navegador
//   … --minimum    com a menor versão aceita de cada biblioteca (reference/minimum.json), em outra pasta; a prova leva a mesma opção
//   … --serve vue-tw3 --base neutra    o mesmo, sobre a entrada neutra: a página também é uma identidade em dados
// Antes, com o checkout construído: corepack pnpm build
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { KINDS, NPM, PACKAGES, json, option, run, save } from '../../reference/lib.mjs'

const here = import.meta.dirname
const repository = join(here, '../..')
const shared = join(repository, 'reference/consumers/shared')
/** Sobre o que a página é montada: o tema de hoje, ou a entrada neutra com os valores de distribution/identity.json */
export const BASES = { atual: 'dist', neutra: 'dist-neutra' }
const minimum = process.argv.includes('--minimum') ? json(join(repository, 'reference/minimum.json')) : {}
const versions = Object.fromEntries(Object.entries(json(join(repository, 'reference/versions.json'))).map(([group, list]) => [group, { ...list, ...minimum[group] }]))
/** O editor de texto é opcional no pacote, e só a página de comportamento o usa */
const editor = (adapter) => Object.fromEntries(['core', 'pm', 'extensions', 'starter-kit', adapter === 'vue' ? 'vue-3' : 'react'].map((name) => [`@tiptap/${name}`, minimum.editor ?? '3.35.3']))

/** Pasta do ensaio: fora de qualquer workspace, e nunca a da referência congelada */
export function output() {
  const dir = resolve(option('out') ?? '')
  if (!option('out')) throw new Error('Diga a pasta do ensaio: --out /caminho')
  if (existsSync(join(dir, 'manifesto.json'))) throw new Error(`${dir} é a referência congelada: use outra pasta`)
  for (let at = dir; at !== dirname(at); at = dirname(at)) if (existsSync(join(at, 'pnpm-workspace.yaml'))) throw new Error(`${dir} está dentro do workspace ${at}`)
  return dir
}

async function pack(out) {
  const folder = join(out, 'pacotes')
  rmSync(folder, { recursive: true, force: true })
  mkdirSync(folder, { recursive: true })
  return Promise.all(PACKAGES.map(async (name) => {
    const cwd = join(repository, 'packages', name)
    const { code, output } = await run('corepack', ['pnpm', 'pack', '--pack-destination', folder], { cwd })
    if (code) throw new Error(output)
    return { name: `@syntelnet/${name}`, file: join(folder, `syntelnet-${name}-${json(join(cwd, 'package.json')).version}.tgz`) }
  }))
}

async function install(kind, out, packages) {
  const [adapter, tailwind] = kind.split('-')
  const dir = join(out, kind)
  rmSync(dir, { recursive: true, force: true })
  cpSync(join(here, adapter), dir, { recursive: true })
  cpSync(join(here, 'shared'), join(dir, 'src'), { recursive: true })
  // O exemplo de planejamento (gráfico, cena e folha) usa as mesmas identidades
  // o de formatos (slides e memorando) parte do mesmo conteúdo, e o de comportamento precisa de duas identidades na página
  for (const example of ['planning', 'formats', 'behavior']) for (const part of ['shared', adapter]) cpSync(join(here, '..', example, part), join(dir, 'src', example, part), { recursive: true })
  // Os valores neutros são os da distribuição, com o nome que as cenas usam
  save(join(dir, 'src/neutro.json'), { ...json(join(repository, 'distribution/identity.json')), name: 'neutro' })
  // O escopo aponta para uma porta fechada: um pacote interno que falte derruba a instalação
  writeFileSync(join(dir, '.npmrc'), '@syntelnet:registry=http://127.0.0.1:9/\n')
  const wanted = packages.filter((item) => item.name !== `@syntelnet/ui-${adapter === 'vue' ? 'react' : 'vue'}`)
  save(join(dir, 'package.json'), {
    name: `identidades-${kind}`, private: true, type: 'module',
    dependencies: { ...Object.fromEntries(wanted.map((item) => [item.name, `file:${relative(dir, item.file)}`])), ...versions[adapter], ...versions[tailwind], ...versions.common, ...editor(adapter) },
    overrides: { ...Object.fromEntries(wanted.map((item) => [item.name, `$${item.name}`])), ...versions[`${adapter}-transitive`], ...versions.transitive },
  })
  const env = { ...NPM, npm_config_cache: option('cache', join(out, 'npm-cache')) }
  const done = await run('npm', ['install', '--prefer-offline'], { cwd: dir, env })
  if (done.code) return `✗ ${kind}: ${done.output.trim().split('\n').slice(0, 5).join('\n    ')}`
  const outside = Object.entries(json(join(dir, 'package-lock.json')).packages).filter(([path, entry]) => path.includes('@syntelnet/') && !entry.resolved?.startsWith('file:'))
  if (outside.length) return `✗ ${kind}: ${outside.map(([path]) => path).join(', ')} não veio dos tarballs`
  return build(kind, out)
}

/** O que muda entre as duas bases: a configuração do Tailwind, a fonte e o atributo no <html> */
function use(base, kind, dir) {
  const [adapter, tailwind] = kind.split('-')
  const neutral = base === 'neutra'
  cpSync(neutral && tailwind === 'tw3' ? join(here, 'shared/tailwind-tw3-neutral.js') : join(shared, `tailwind-${tailwind}.js`), join(dir, 'tailwind.js'))
  const sheet = tailwind === 'tw3' ? join(shared, 'tw3.css') : neutral ? join(here, adapter, 'tw4-neutral.css') : join(repository, 'reference/consumers', adapter, 'tw4.css')
  // A forma das identidades entra no próprio arquivo do Tailwind, para a camada components dele valer nela. @import vem antes de tudo
  const lines = readFileSync(sheet, 'utf8').split('\n')
  lines.splice(lines.findLastIndex((line) => line.startsWith('@import')) + 1, 0, "@import './norte.css';", "@import './sul.css';")
  writeFileSync(join(dir, 'src/tailwind.css'), lines.join('\n'))
  // A folha do escopo e os valores vêm depois. No Tailwind 4 de hoje, as fontes já vêm em styles.css
  const fonts = !neutral && tailwind === 'tw3' ? "import '@syntelnet/tokens/fonts.css'\n" : ''
  writeFileSync(join(dir, 'src/styles.js'), `import './tailwind.css'\n${fonts}import '@syntelnet/tokens/experimental.css'\nimport './identities.css'\n`)
  const page = readFileSync(join(here, adapter, 'index.html'), 'utf8')
  writeFileSync(join(dir, 'index.html'), neutral ? page.replace('<html', "<html data-genesi-scope=\"neutro\" data-genesi-mode=\"light\"") : page)
}

export async function build(kind, out) {
  const dir = join(out, kind)
  const generated = await run('node', ['src/identities.mjs'], { cwd: dir })
  if (generated.code) return `✗ ${kind}: a identidade não foi gerada\n${generated.output.slice(0, 900)}`
  const policies = await run('node', ['--test', 'src/policies.test.mjs', ...['content', 'palette', 'scene'].map((name) => `src/planning/shared/${name}.test.mjs`), 'src/formats/shared/compose.test.mjs'], { cwd: dir })
  if (policies.code) return `✗ ${kind}: a preferência de uma identidade ou o conteúdo do exemplo foi quebrado\n${policies.output.slice(0, 1500)}`
  for (const [base, folder] of Object.entries(BASES)) {
    use(base, kind, dir)
    const built = await run('npx', ['vite', 'build', '--logLevel', 'error', '--outDir', folder], { cwd: dir })
    if (built.code) return `✗ ${kind}, base ${base}: não compila\n${built.output.slice(0, 900)}`
  }
  if (kind.startsWith('react')) {
    const types = await run('npx', ['tsc', '-p', '.'], { cwd: dir })
    if (types.code) return `✗ ${kind}: tipos\n${types.output.slice(0, 1500)}`
  }
  return `✓ ${kind}: instalado dos tarballs, montado nas duas bases${kind.startsWith('react') ? ' e com os tipos conferidos' : ''}`
}

if (import.meta.main) {
  const out = output()
  const only = option('serve') ?? option('only')
  const kinds = only ? [only] : KINDS
  if (!option('serve') || !existsSync(join(out, only, 'dist'))) {
    const packages = await pack(out)
    const results = await Promise.all(kinds.map((kind) => install(kind, out, packages)))
    console.log(results.join('\n'))
    if (results.some((line) => line.startsWith('✗'))) process.exit(1)
  }
  if (option('serve')) {
    const { serve } = await import('../../reference/contract.mjs')
    console.log(`${(await serve(join(out, only, BASES[option('base', 'atual')]))).url}   (Ctrl+C encerra)`)
  }
}
