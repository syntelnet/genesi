// O candidato: uma pasta que se leva para outra máquina e se instala sem este repositório. Tarballs, resumos, API em texto,
// dois projetos de exemplo com a trava pronta e as instruções. Nada é publicado, e os manifestos dos pacotes não mudam.
//   node distribution/candidate.mjs --out ~/candidato                      da última revisão gravada
//   … --include packages/ui-react,distribution    soma, dessas pastas, o que ainda não foi gravado, e leva o diff junto
//   … --reference ~/genesi-referencia             anota de qual referência congelada este candidato parte
// Sempre parte de um clone limpo: o que está na pasta de trabalho e não foi pedido fica de fora, e é avisado.
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import { NPM, PACKAGES as PUBLISHED, integrity, json, option, run, save, sha256, walk } from '../reference/lib.mjs'
import { assemble } from './build.mjs'
import { contents } from './contents.mjs'
import { contentOf } from './publish.mjs'
import { readReleases } from './releases.mjs'
import { plan, prepare } from './upgrade.mjs'
import { IDENTITY, NAMES, PACKAGES, rename, repository } from './neutral.mjs'

const own = join(import.meta.dirname, 'candidate')
const must = async (command, args, options) => { const { code, output } = await run(command, args, options); if (code) throw new Error(`${command} ${args.join(' ')}\n${output.trim().split('\n').slice(-15).join('\n')}`); return output.trim() }
const PNPM = json(join(repository, 'package.json')).packageManager
const ENV = { ...NPM, ...(option('cache') && { npm_config_cache: resolve(option('cache')) }) }

/** Pasta nova, fora de qualquer workspace. Nunca apaga o que já existe */
function output() {
  if (!option('out')) throw new Error('Diga a pasta do candidato: --out /caminho')
  const dir = resolve(option('out'))
  if (existsSync(dir) && readdirSync(dir).length) throw new Error(`${dir} não está vazia: use uma pasta nova`)
  for (let at = dir; at !== dirname(at); at = dirname(at)) if (existsSync(join(at, 'pnpm-workspace.yaml'))) throw new Error(`${dir} está dentro do workspace ${at}`)
  mkdirSync(dir, { recursive: true })
  return dir
}

// ——— Na pasta de trabalho: a origem, sem tocar em nada dela

/** O diff das pastas pedidas, com os arquivos novos, feito num índice e num depósito à parte */
async function patch(paths, work) {
  const [index, objects] = [join(work, 'index'), join(work, 'objects')]
  mkdirSync(objects)
  const git = await must('git', ['rev-parse', '--path-format=absolute', '--git-path', 'objects'], { cwd: repository })
  const env = { GIT_INDEX_FILE: index, GIT_OBJECT_DIRECTORY: objects, GIT_ALTERNATE_OBJECT_DIRECTORIES: git }
  await must('git', ['read-tree', 'HEAD'], { cwd: repository, env })
  await must('git', ['add', '-A', '--', ...paths], { cwd: repository, env })
  const file = join(work, 'diff.patch')
  await must('git', ['diff', '--cached', '--binary', '--full-index', `--output=${file}`, 'HEAD'], { cwd: repository, env })
  return file
}

async function origin(work) {
  const git = (...args) => must('git', args, { cwd: repository })
  const [commit, date, status] = await Promise.all([git('rev-parse', 'HEAD'), git('log', '-1', '--format=%cI'), run('git', ['status', '--porcelain', '--untracked-files=all'], { cwd: repository }).then(({ output }) => output)])
  const changed = status.split('\n').filter(Boolean).map((line) => line.slice(3).split(' -> ').pop().replace(/^"|"$/g, ''))
  const paths = (option('include') ?? '').split(',').filter(Boolean).map((path) => path.replace(/\/$/, ''))
  const inside = (file) => paths.some((path) => file === path || file.startsWith(`${path}/`))
  for (const path of paths) if (!changed.some((file) => file === path || file.startsWith(`${path}/`))) throw new Error(`--include ${path}: não há mudança ali`)
  const left = changed.filter((file) => !inside(file))
  if (left.length) console.log(`! ${left.length} arquivos mudados ficam fora do candidato (peça com --include se forem seus):\n    ${left.slice(0, 20).join('\n    ')}`)
  return { commit, date, left: left.length, paths, patch: paths.length ? await patch(paths, work) : null }
}

async function main() {
  const out = output()
  const work = mkdtempSync(join(tmpdir(), 'genesi-candidato-'))
  try {
    const source = await origin(work)
    const clone = join(work, 'genesi')
    await must('git', ['clone', '--quiet', '--no-hardlinks', '--no-checkout', repository, clone])
    await must('git', ['checkout', '--quiet', '--detach', source.commit], { cwd: clone })
    if (source.patch) {
      await must('git', ['apply', '--whitespace=nowarn', source.patch], { cwd: clone })
      mkdirSync(join(out, 'origem'))
      cpSync(source.patch, join(out, 'origem/diff.patch'))
    }
    if (!existsSync(join(clone, 'distribution/candidate.mjs'))) throw new Error('Esta revisão ainda não tem o gerador: --include distribution')
    await must('corepack', ['pnpm', 'install', '--frozen-lockfile', '--prefer-offline'], { cwd: clone })
    await must('corepack', ['pnpm', 'build'], { cwd: clone })
    const reference = option('reference') && resolve(option('reference'))
    save(join(work, 'origem.json'), {
      commit: source.commit, date: source.date,
      diff: source.patch ? { file: 'origem/diff.patch', sha256: sha256(source.patch), paths: source.paths } : null,
      leftOut: source.left,
      reference: reference ? { folder: basename(reference), variable: 'GENESI_REFERENCE', commit: json(join(reference, 'manifesto.json')).source.commit, manifest_sha256: sha256(join(reference, 'manifesto.json')) } : null,
    })
    // Daqui em diante roda o código do clone: o candidato sai só do que está nele
    const { code, output: said } = await run('node', [join(clone, 'distribution/candidate.mjs'), '--stage', join(work, 'origem.json'), '--out', out, ...(option('cache') ? ['--cache', resolve(option('cache'))] : [])])
    console.log(said.trim())
    if (code) process.exitCode = 1
  } finally { rmSync(work, { recursive: true, force: true }) }
}

// ——— No clone

/** A versão sai do conteúdo: dois candidatos diferentes nunca têm o mesmo número, e o mesmo conteúdo dá o mesmo */
function stamp(folders) {
  const hash = createHash('sha256')
  for (const [kind, dir] of Object.entries(folders)) for (const file of walk(dir)) hash.update(`${kind}/${file}\0`).update(readFileSync(join(dir, file)))
  const version = `0.0.0-candidate-${hash.digest('hex').slice(0, 8)}`
  for (const dir of Object.values(folders)) {
    const manifest = json(join(dir, 'package.json'))
    if (manifest.dependencies[NAMES.base]) manifest.dependencies[NAMES.base] = version
    save(join(dir, 'package.json'), { ...manifest, version })
  }
  return version
}

/** Sempre pelo pnpm do projeto: é ele que troca workspace:* pela versão */
async function pack(dir, to) {
  mkdirSync(to, { recursive: true })
  const { name, version } = json(join(dir, 'package.json'))
  await must('corepack', [PNPM, 'pack', '--pack-destination', to], { cwd: dir, env: { npm_config_userconfig: '/dev/null' } })
  return join(to, `${name.slice(1).replace('/', '-')}-${version}.tgz`)
}

const sizeOf = (dir) => walk(dir).reduce((sum, file) => sum + readFileSync(join(dir, file)).length, 0)
async function describe(file, kind, out) {
  const dir = mkdtempSync(join(tmpdir(), 'genesi-aberto-'))
  try {
    await must('tar', ['-xzf', file, '-C', dir, '--strip-components', '1'])
    const problems = contents(dir)
    if (problems.length) throw new Error(`Conteúdo recusado, ${problems.length} problemas:\n${problems.slice(0, 12).join('\n')}`)
    const { name, version, license, engines, sideEffects, exports, dependencies = {}, peerDependencies = {}, peerDependenciesMeta = {} } = json(join(dir, 'package.json'))
    const ours = (list) => Object.fromEntries(Object.entries(list).filter(([id]) => /^@(syntelnet|framework)\//.test(id)))
    return {
      name, version, kind, file: file.slice(out.length + 1), sha256: sha256(file), integrity: integrity(file), content_sha256: contentOf(file), files: walk(dir).length, unpacked: sizeOf(dir),
      license, engines: engines ?? null, sideEffects: sideEffects ?? null, entries: Object.keys(exports).length,
      internal: ours(dependencies), dependencies: Object.fromEntries(Object.entries(dependencies).filter(([id]) => !ours(dependencies)[id])),
      peers: Object.fromEntries(Object.entries(peerDependencies).filter(([id]) => !peerDependenciesMeta[id]?.optional)), optional: Object.fromEntries(Object.entries(peerDependencies).filter(([id]) => peerDependenciesMeta[id]?.optional)),
    }
  } finally { rmSync(dir, { recursive: true, force: true }) }
}

/** O que cada entrada exporta, lido do arquivo que vai no pacote, e a ficha de cada peça com os nomes neutros */
async function api(folders, version, out) {
  const docs = createRequire(join(repository, 'apps/docs/package.json'))
  const esbuild = createRequire(docs.resolve('vite'))('esbuild')
  const surface = {}
  for (const [kind, dir] of Object.entries(folders)) {
    const entries = Object.entries(PACKAGES[kind].exports).map(([key, to]) => [key, typeof to === 'string' ? { default: to } : to])
    const scripts = entries.filter(([, to]) => to.default.endsWith('.js'))
    const { metafile } = await esbuild.build({
      entryPoints: scripts.map(([, to]) => join(dir, to.default)), outdir: '/x', outbase: dir, write: false, bundle: true, format: 'esm', metafile: true, logLevel: 'error', absWorkingDir: dir,
      plugins: [{ name: 'pacote', setup(build) { build.onResolve({ filter: /^[^./]/ }, ({ kind: how }) => (how === 'entry-point' ? undefined : { external: true })); build.onResolve({ filter: /\.vue$/ }, () => ({ external: true })) } }],
    })
    const names = Object.fromEntries(Object.values(metafile.outputs).filter((item) => item.entryPoint).map((item) => [`./${item.entryPoint}`, item.exports.sort()]))
    surface[NAMES[kind]] = Object.fromEntries(entries.map(([key, to]) => [key, { names: names[to.default] ?? null, types: Boolean(to.types) }]))
  }
  mkdirSync(join(out, 'api/pecas'), { recursive: true })
  save(join(out, 'api/entradas.json'), surface)

  await must('node', ['scripts/catalog.mjs'], { cwd: join(repository, 'apps/docs') })
  const catalog = join(repository, 'apps/docs/.catalog')
  const pieces = json(join(catalog, 'catalog.json')).pieces.filter((piece) => !IDENTITY.includes(piece.slug))
  for (const { slug } of pieces) {
    const text = rename(readFileSync(join(catalog, 'llms', `${slug}.md`), 'utf8'))
      .replace(/^Versão [\d.]+ de (`@framework\/\w+`)\.$/gm, `Versão ${version} de $1.`)
      // O que está no npm é a outra distribuição: aqui, a versão é a deste candidato
      .replace(/^No npm: .*\n\n/gm, '')
      // O crédito da distribuição publicada não existe na neutra: ali o lugar é `brand`, que cada um preenche
      .replace(/^\| `credit` \|.*\n/gm, '').replace(/^.*<template #brand><SyntelCredit.*\n/gm, '').replace(/ brand=\{<SyntelCredit[^>]*>\}/g, '')
    writeFileSync(join(out, 'api/pecas', `${slug}.md`), text)
  }
  const groups = Map.groupBy(pieces, ({ section, group }) => (section === group ? section : `${section} · ${group}`))
  writeFileSync(join(out, 'api/LEIA.md'), `# API pública\n\n\`entradas.json\` diz o que cada entrada exporta e se tem tipos. Abaixo, a ficha de cada peça: partes, propriedades, teclado, limites e um exemplo em Vue e em React.\n\n${[...groups].map(([group, list]) => `## ${group}\n\n${list.map((piece) => `- [${piece.name}](pecas/${piece.slug}.md)${piece.status === 'stable' ? '' : ' (prévia)'}: ${rename(piece.summary)}`).join('\n')}`).join('\n\n')}\n`)
  return { entries: Object.fromEntries(Object.entries(surface).map(([name, list]) => [name, Object.keys(list).length])), pieces: pieces.length }
}

/** Os dois projetos: a tela do tutorial, com nomes neutros, dentro de uma identidade fictícia, e a trava pronta */
async function example(side, packages, out) {
  const dir = join(out, 'exemplos', side)
  const versions = json(join(repository, 'reference/versions.json'))
  cpSync(join(own, side), dir, { recursive: true })
  cpSync(join(own, 'shared'), dir, { recursive: true })
  const screen = `FirstScreen.${side === 'vue' ? 'vue' : 'tsx'}`
  writeFileSync(join(dir, 'src', screen), rename(readFileSync(join(repository, 'examples', side, screen), 'utf8')))
  writeFileSync(join(dir, 'src/app.css'), `@import 'tailwindcss';\n@import '${NAMES[side]}/styles.css';\n@source './recipes.js';\n`)
  // Só na prova: o escopo aponta para uma porta fechada, e um pacote nosso que falte derruba a instalação
  writeFileSync(join(dir, '.npmrc'), `${NAMES.base.split('/')[0]}:registry=http://127.0.0.1:9/\n`)
  const { 'chart.js': _, playwright, typescript, vite } = versions.common
  const { '@tanstack/vue-table': _v, '@tanstack/react-table': _r, ...framework } = versions[side]
  const runtime = side === 'vue' ? ['vue'] : ['react', 'react-dom']
  save(join(dir, 'package.json'), {
    name: `exemplo-${side}`, private: true, type: 'module',
    scripts: { identity: 'node identity.mjs', build: 'npm run identity && vite build', typecheck: side === 'vue' ? 'vue-tsc -p .' : 'tsc -p .', test: 'node --test use.test.mjs', dev: 'npm run identity && vite' },
    dependencies: {
      ...Object.fromEntries(packages.filter(({ name }) => [NAMES.base, NAMES[side]].includes(name)).map(({ name, file }) => [name, `file:../../${file}`])),
      ...Object.fromEntries(runtime.map((name) => [name, framework[name]])),
    },
    devDependencies: { ...Object.fromEntries(Object.entries(framework).filter(([name]) => !runtime.includes(name))), ...versions.tw4, vite, typescript, playwright, ...(side === 'vue' && { 'vue-tsc': '3.1.5' }) },
  })
  await must('npm', ['install', '--package-lock-only', '--prefer-offline'], { cwd: dir, env: ENV })
}

async function stage() {
  const out = resolve(option('out'))
  const source = json(option('stage'))
  const folders = assemble(join(repository, 'candidato'))
  const version = stamp(folders)
  // Os publicados saem com a versão que os changesets pendentes pedem: com a de hoje, o mesmo número teria outro conteúdo no npm
  const pending = readdirSync(join(repository, '.changeset')).filter((file) => file.endsWith('.md') && file !== 'README.md')
  if (pending.length) await must('corepack', ['pnpm', 'changeset', 'version'], { cwd: repository })
  const [neutral, published, surface, pnpm, npm] = await Promise.all([
    Promise.all(Object.values(folders).map(async (dir) => describe(await pack(dir, join(out, 'pacotes')), 'neutro', out))),
    Promise.all(PUBLISHED.map(async (name) => describe(await pack(join(repository, 'packages', name), join(out, 'publicados')), 'publicado', out))),
    api(folders, version, out), must('corepack', ['pnpm', '--version'], { cwd: repository }), must('npm', ['--version']),
  ])
  await Promise.all(['vue', 'react'].map((side) => example(side, neutral, out)))
  // As trocas de versão que a prova repete, cada estado com a própria trava: nenhum pergunta ao npm qual é a mais nova
  const releases = readReleases()
  const upgrades = await prepare({ out, repository, releases, packages: published, rows: plan(json(join(repository, 'distribution/upgrades.json')), releases, published), npm: (args, cwd) => must('npm', args, { cwd, env: ENV }) })
  // O tarball não leva o CHANGELOG, e quem atualiza precisa dele antes
  for (const name of PUBLISHED) cpSync(join(repository, 'packages', name, 'CHANGELOG.md'), join(out, 'publicados/notas', `${name}.md`))
  cpSync(join(own, 'verify.mjs'), join(out, 'conferir.mjs'))
  const row = ({ name, version: number, file, sha256: sum }) => `| \`${name}\` | ${number} | \`${file}\` | \`${sum.slice(0, 12)}\` |`
  writeFileSync(join(out, 'LEIA.md'), readFileSync(join(own, 'README.md'), 'utf8')
    .replaceAll('{{versao}}', version).replace('{{pacotes}}', [...neutral, ...published].map(row).join('\n')).replace('{{origem}}', `\`${source.commit}\`${source.diff ? `, mais \`${source.diff.file}\` (${source.diff.paths.map((path) => `\`${path}\``).join(', ')})` : ', sem nenhuma mudança por cima'}`)
    .replace('{{referencia}}', source.reference ? `Pasta \`${source.reference.folder}\`, congelada na revisão \`${source.reference.commit.slice(0, 7)}\`. O \`manifesto.json\` dela tem o SHA-256 \`${source.reference.manifest_sha256}\`.` : 'Não foi informada ao montar este candidato.'))
  save(join(out, 'manifesto.json'), {
    id: 'genesi-candidato', version, status: 'experimento: não publicado, nomes provisórios',
    source: { repository: json(join(repository, 'packages/core/package.json')).repository.url, ...source },
    environment: { node: process.version, npm, pnpm, system: `${process.platform} ${process.arch}`, lockfile_sha256: sha256(join(repository, 'pnpm-lock.yaml')) },
    packages: [...neutral, ...published], api: { ...surface, file: 'api/entradas.json' },
    examples: ['exemplos/vue', 'exemplos/react'], upgrades, migration: 'LEIA.md#cenários-de-migração', gaps: 'LEIA.md#lacunas',
    files: Object.fromEntries(walk(out).map((file) => [file, sha256(join(out, file))])),
  })
  console.log([...neutral, ...published].map((item) => `${item.name}@${item.version}  ${item.files} arquivos  ${item.sha256.slice(0, 12)}`).join('\n'))
  console.log(`\nCandidato ${version} em ${out}`)
}

await (option('stage') ? stage() : main())
