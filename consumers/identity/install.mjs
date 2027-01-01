// Empacota os pacotes deste checkout e monta o exemplo fora do workspace, só com os tarballs.
//   node consumers/identity/install.mjs --out ~/ensaio            instala do zero (Vue e React, Tailwind 3 e 4)
//   node consumers/identity/install.mjs --out ~/ensaio --serve vue-tw3    monta e abre um deles no navegador
//   … --minimum    com a menor versão aceita de cada biblioteca (tools/minimum.json), em outra pasta; a prova leva a mesma opção
//   … --packages ~/genesi-pacotes    os tarballs de distribution/pack.mjs, em vez de empacotar este checkout
// Antes, com o checkout construído: corepack pnpm build
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { tarballs } from '../../distribution/pack.mjs'
import { KINDS, json, npmEnv, option, output, packagesFor, repository, run, save } from '../../tools/lib.mjs'

const here = import.meta.dirname
const minimum = process.argv.includes('--minimum') ? json(join(repository, 'tools/minimum.json')) : {}
const versions = Object.fromEntries(Object.entries(json(join(repository, 'tools/versions.json'))).map(([group, list]) => [group, { ...list, ...minimum[group] }]))
/** O editor de texto é opcional no pacote, e só a página de comportamento o usa */
const editor = (adapter) => Object.fromEntries(['core', 'pm', 'extensions', 'starter-kit', adapter === 'vue' ? 'vue-3' : 'react'].map((name) => [`@tiptap/${name}`, minimum.editor ?? '3.35.3']))

async function install(kind, out, packages) {
  const [adapter, tailwind] = kind.split('-')
  const dir = join(out, kind)
  rmSync(dir, { recursive: true, force: true })
  cpSync(join(here, adapter), dir, { recursive: true })
  cpSync(join(here, 'shared'), join(dir, 'src'), { recursive: true })
  // O exemplo de planejamento (gráfico, cena e folha) usa as mesmas identidades
  // o de formatos (slides e memorando) parte do mesmo conteúdo, e o de comportamento precisa de duas identidades na página
  for (const example of ['planning', 'formats', 'behavior']) for (const part of ['shared', adapter]) cpSync(join(here, '..', example, part), join(dir, 'src', example, part), { recursive: true })
  cpSync(join(here, `setup/tailwind-${tailwind}.js`), join(dir, 'tailwind.js'))
  writeFileSync(join(dir, 'src/app.css'), readFileSync(join(here, `setup/app-${tailwind}.css`), 'utf8').replace('@genesi/vue', `@genesi/${adapter}`))
  // O escopo aponta para uma porta fechada: um pacote interno que falte derruba a instalação
  writeFileSync(join(dir, '.npmrc'), '@genesi:registry=http://127.0.0.1:9/\n')
  const wanted = Object.fromEntries(packagesFor(adapter).map((name) => [name, `file:${relative(dir, packages[name])}`]))
  save(join(dir, 'package.json'), {
    name: `identidades-${kind}`, private: true, type: 'module',
    dependencies: { ...wanted, ...versions[adapter], ...versions[tailwind], ...versions.common, ...editor(adapter) },
    overrides: { ...versions[`${adapter}-transitive`], ...versions.transitive },
  })
  const done = await run('npm', ['install', '--prefer-offline'], { cwd: dir, env: npmEnv(out) })
  if (done.code) return `✗ ${kind}: ${done.output.trim().split('\n').slice(0, 5).join('\n    ')}`
  const outside = Object.entries(json(join(dir, 'package-lock.json')).packages).filter(([path, entry]) => path.includes('@genesi/') && !entry.resolved?.startsWith('file:'))
  if (outside.length) return `✗ ${kind}: ${outside.map(([path]) => path).join(', ')} não veio dos tarballs`
  return build(kind, out)
}

export async function build(kind, out) {
  const dir = join(out, kind)
  const generated = await run('node', ['src/identities.mjs'], { cwd: dir })
  if (generated.code) return `✗ ${kind}: a identidade não foi gerada\n${generated.output.slice(0, 900)}`
  const policies = await run('node', ['--test', 'src/policies.test.mjs', ...['content', 'palette', 'scene'].map((name) => `src/planning/shared/${name}.test.mjs`), 'src/formats/shared/compose.test.mjs'], { cwd: dir })
  if (policies.code) return `✗ ${kind}: a preferência de uma identidade ou o conteúdo do exemplo foi quebrado\n${policies.output.slice(0, 1500)}`
  const built = await run('npx', ['vite', 'build', '--logLevel', 'error'], { cwd: dir })
  if (built.code) return `✗ ${kind}: não compila\n${built.output.slice(0, 900)}`
  if (kind.startsWith('react')) {
    const types = await run('npx', ['tsc', '-p', '.'], { cwd: dir })
    if (types.code) return `✗ ${kind}: tipos\n${types.output.slice(0, 1500)}`
  }
  return `✓ ${kind}: instalado dos tarballs e montado${kind.startsWith('react') ? ', com os tipos conferidos' : ''}`
}

if (import.meta.main) {
  const out = output()
  const only = option('serve') ?? option('only')
  const kinds = only ? [only] : KINDS
  if (!option('serve') || !existsSync(join(out, only, 'dist'))) {
    const packages = await tarballs(out)
    const results = await Promise.all(kinds.map((kind) => install(kind, out, packages)))
    console.log(results.join('\n'))
    if (results.some((line) => line.startsWith('✗'))) process.exit(1)
  }
  if (option('serve')) {
    const { serve } = await import('../../tools/serve.mjs')
    console.log(`${(await serve(join(out, only, 'dist'))).url}   (Ctrl+C encerra)`)
  }
}
