// Monta os consumidores fora do workspace e confere que todo @syntelnet/* veio dos tarballs locais.
//   node reference/install.mjs --artifacts ~/x [--only vue-tw3] [--clean]
// Na primeira vez resolve as versões e guarda o package-lock.json; depois, instala exatamente o que ele diz.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { KINDS, artifacts, here, json, option, run, save } from './lib.mjs'

const npm = (out) => ({ npm_config_userconfig: '/dev/null', npm_config_cache: join(out, 'npm-cache'), npm_config_update_notifier: 'false', npm_config_audit: 'false', npm_config_fund: 'false' })

/** Cada @syntelnet/* instalado: de onde veio, se confere com o tarball e se há mais de uma cópia */
export function verify(dir, out) {
  const { packages } = json(join(out, 'pacotes.json'))
  const lock = json(join(dir, 'package-lock.json'))
  const known = new Map(packages.map((item) => [item.name, item]))
  const problems = []
  const tree = {}
  for (const [path, entry] of Object.entries(lock.packages)) {
    const name = path.split('node_modules/').pop()
    if (!path) continue
    ;(tree[name] ??= []).push(entry.version)
    if (!name.startsWith('@syntelnet/')) continue
    if (!entry.resolved?.startsWith('file:')) problems.push(`${path} veio de ${entry.resolved}, e não de um tarball local`)
    if (entry.integrity !== known.get(name)?.integrity) problems.push(`${path} não confere com o tarball da referência`)
    if (json(join(dir, path, 'package.json')).version !== known.get(name)?.version) problems.push(`${path} instalado em outra versão`)
  }
  for (const [name, found] of Object.entries(tree)) {
    const single = name.startsWith('@syntelnet/') || ['vue', 'react', 'react-dom', 'reka-ui', '@ark-ui/react', 'tailwindcss'].includes(name)
    if (single && found.length > 1) problems.push(`${name} instalado ${found.length} vezes: ${found.join(', ')}`)
  }
  return { problems, tree: Object.fromEntries(Object.entries(tree).sort().map(([name, found]) => [name, found.join(', ')])) }
}

export async function install(kind, out, { dir = join(out, 'consumidores', kind) } = {}) {
  const { packages } = json(join(out, 'pacotes.json'))
  const versions = json(join(here, 'versions.json'))
  const [adapter, tailwind] = kind.split('-')
  const locks = join(out, 'travas')
  mkdirSync(locks, { recursive: true })
  if (process.argv.includes('--clean')) rmSync(join(dir, 'node_modules'), { recursive: true, force: true })
  mkdirSync(join(dir, 'src'), { recursive: true })
  cpSync(join(here, 'consumers', adapter), dir, { recursive: true })
  cpSync(join(here, 'consumers/shared/data.js'), join(dir, 'src/data.js'))
  cpSync(join(here, 'consumers/shared/tw3.css'), join(dir, 'src/tw3.css'))
  cpSync(join(here, 'consumers', adapter, 'tw4.css'), join(dir, 'src/tw4.css'))
  // As duas instalações que o README ensina: no 3, preset e fontes à parte; no 4, uma linha de CSS
  const extra = adapter === 'react' ? "import '@syntelnet/ui-react/rich-text.css'\n" : ''
  writeFileSync(join(dir, 'src/styles.js'), tailwind === 'tw3' ? `import './tw3.css'\nimport '@syntelnet/tokens/fonts.css'\n${extra}` : "import './tw4.css'\n")
  cpSync(join(here, `consumers/shared/tailwind-${tailwind}.js`), join(dir, 'tailwind.js'))
  const file = (item) => `file:${relative(dir, join(out, item.file))}`
  // O registro do escopo aponta para uma porta fechada: se algo escapar dos tarballs, a instalação falha
  writeFileSync(join(dir, '.npmrc'), '@syntelnet:registry=http://127.0.0.1:9/\n')
  const wanted = packages.filter((item) => item.name !== `@syntelnet/ui-${adapter === 'vue' ? 'react' : 'vue'}`)
  save(join(dir, 'package.json'), {
    name: `consumidor-${kind}`,
    private: true,
    type: 'module',
    scripts: { build: 'vite build', types: 'tsc -p tsconfig.json' },
    dependencies: { ...Object.fromEntries(wanted.map((item) => [item.name, file(item)])), ...versions[adapter], ...versions[tailwind], ...versions.common },
    // Para as dependências entre os pacotes também virem dos tarballs, e as externas ficarem nas versões da referência
    overrides: { ...Object.fromEntries(wanted.map((item) => [item.name, `$${item.name}`])), ...versions[`${adapter}-transitive`], ...versions.transitive },
  })
  const lock = join(locks, `${kind}.json`)
  if (existsSync(lock)) cpSync(lock, join(dir, 'package-lock.json'))
  const { code, output } = await run('npm', existsSync(lock) ? ['ci', '--prefer-offline'] : ['install'], { cwd: dir, env: npm(out) })
  if (code) return { kind, problems: [output.trim().split('\n').slice(0, 6).join('\n')] }
  if (!existsSync(lock)) cpSync(join(dir, 'package-lock.json'), lock)
  const { problems, tree } = verify(dir, out)
  mkdirSync(join(out, 'arvores'), { recursive: true })
  save(join(out, 'arvores', `${kind}.json`), tree)
  return { kind, problems, total: Object.keys(tree).length }
}

if (import.meta.main) {
  const out = artifacts()
  const kinds = option('only') ? [option('only')] : KINDS
  const results = await Promise.all(kinds.map((kind) => install(kind, out)))
  for (const { kind, problems, total } of results) console.log(problems.length ? `✗ ${kind}\n    ${problems.join('\n    ')}` : `✓ ${kind}: ${total} pacotes, todos os @syntelnet/* dos tarballs locais, uma versão de cada`)
  process.exit(results.some((result) => result.problems.length) ? 1 : 0)
}
