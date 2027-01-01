// A troca de versão de quem já usa o Genesi, e a volta. Origem e destino são versões exatas, cada uma com a própria trava, gravada junto do
// candidato: o ensaio não pergunta ao npm qual é a mais nova, e dá o mesmo antes e depois de publicar.
//   prepare()  no gerador do candidato: monta um projeto por troca, com origem/ e destino/
//   trial()    na prova: origem, destino e origem de novo; cada estado instala com npm ci, compila, confere tipos e é usado no navegador
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { json, save, sha256, walk } from '../reference/lib.mjs'

const STATE = ['package.json', 'package-lock.json']
const ours = (side) => ['brand', 'tokens', 'recipes', 'core', `ui-${side}`].map((name) => `@syntelnet/${name}`)

/** As trocas a ensaiar. `candidate`: os pacotes publicáveis do candidato. Sem versão nova num lado, só as históricas dele */
export function plan({ published }, releases, candidate) {
  const rows = published.map((row) => ({ ...row, kind: 'published' }))
  for (const side of ['react', 'vue']) {
    const name = `@syntelnet/ui-${side}`
    const [from, to] = [releases.packages[name].latest, candidate.find((item) => item.name === name).version]
    if (from !== to) rows.push({ side, from, to, kind: 'candidate' })
  }
  return rows.map((row) => ({ id: `${row.side}-${row.from}-${row.to}`, ...row }))
}

/** O que invalida uma troca antes de instalar: nada mudaria, ou a versão não está no registro guardado */
export function checkPlan(rows, releases) {
  return rows.flatMap(({ id, side, from, to, kind }) => {
    const { versions } = releases.packages[`@syntelnet/ui-${side}`]
    return [
      ...(from === to ? [`${id}: origem e destino são a mesma versão`] : []),
      ...[from, ...(kind === 'published' ? [to] : [])].filter((version) => !versions[version]).map((version) => `${id}: a ${version} não está em releases.json`),
      ...[from, to].filter((version) => !/^\d+\.\d+\.\d+$/.test(version)).map((version) => `${id}: "${version}" não é uma versão exata`),
    ]
  })
}

/** Um projeto por troca, com as duas travas. `npm` roda na pasta; `packages`: os do candidato, com nome, versão e tarball */
export async function prepare({ out, repository, rows, releases, packages, npm }) {
  const problems = checkPlan(rows, releases)
  if (problems.length) throw new Error(problems.join('\n'))
  const versions = json(join(repository, 'reference/versions.json'))
  return Promise.all(rows.map(async (row) => {
    const { id, side, kind } = row
    const dir = join(out, 'atualizacao', id)
    const screen = `FirstScreen.${side === 'vue' ? 'vue' : 'tsx'}`
    cpSync(join(repository, 'examples/project', side), dir, { recursive: true, filter: (file) => !file.endsWith('.sh') })
    cpSync(join(repository, 'examples', side, screen), join(dir, 'src', screen))
    // Sem isto o Tailwind lê o compilado anterior à procura de classes, e a volta nunca daria o mesmo
    writeFileSync(join(dir, '.gitignore'), 'node_modules\ndist\n')
    // No Vue os componentes não têm tipos; o que tem é conferido como quem importa de um .ts
    if (side === 'vue') { writeFileSync(join(dir, 'tipos.ts'), "import { formatDay, parseDay } from '@syntelnet/ui-vue/lib/date'\n\nexport const day: string = formatDay('2026-12-31')\nexport const iso: string = parseDay(day)\n"); save(join(dir, 'tsconfig.json'), { compilerOptions: { target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', lib: ['ES2022', 'DOM'], strict: true, noEmit: true }, files: ['tipos.ts'] }) }
    const root = `@syntelnet/ui-${side}`
    const project = { name: `atualizacao-${side}`, private: true, type: 'module', dependencies: { [root]: row.from, ...versions[side], ...versions.tw4, vite: versions.common.vite, typescript: versions.common.typescript } }
    const files = Object.fromEntries(ours(side).map((name) => [name, `file:../../${packages.find((item) => item.name === name).file}`]))
    const states = {
      origem: project,
      destino: kind === 'published' ? { ...project, dependencies: { ...project.dependencies, [root]: row.to } } : { ...project, dependencies: { ...project.dependencies, ...files }, overrides: Object.fromEntries(ours(side).map((name) => [name, `$${name}`])) },
    }
    const locks = {}
    for (const [state, manifest] of Object.entries(states)) {
      rmSync(join(dir, 'package-lock.json'), { force: true })
      save(join(dir, 'package.json'), manifest)
      await npm(['install', '--package-lock-only', '--prefer-offline'], dir)
      mkdirSync(join(dir, state))
      for (const file of STATE) cpSync(join(dir, file), join(dir, state, file))
      locks[state] = { lock_sha256: sha256(join(dir, state, 'package-lock.json')), packages: installed(json(join(dir, state, 'package-lock.json')), side) }
    }
    for (const file of STATE) rmSync(join(dir, file))
    return { ...row, folder: `atualizacao/${id}`, ...locks }
  }))
}

/** Os nossos, como a trava os diz: { nome: { version, integrity } }. Duas cópias do mesmo viram erro */
function installed(lock, side) {
  const found = Object.entries(lock.packages).filter(([path]) => /node_modules\/@syntelnet\/[\w-]+$/.test(path))
  return Object.fromEntries(ours(side).filter((name) => found.some(([path]) => path.endsWith(`/${name}`))).map((name) => {
    const copies = found.filter(([path]) => path.endsWith(`/${name}`))
    if (copies.length !== 1) throw new Error(`${name}: ${copies.length} cópias na trava`)
    return [name, { version: copies[0][1].version, integrity: copies[0][1].integrity }]
  }))
}

/** A trava de cada estado contra quem garante os bytes: o registro guardado ou o manifesto do candidato */
export function checkLocks(row, releases, packages) {
  return ['origem', 'destino'].flatMap((state) => Object.entries(row[state].packages).flatMap(([name, { version, integrity }]) => {
    const wanted = state === 'destino' && row.kind === 'candidate' ? packages.find((item) => item.name === name) : releases.packages[name]?.versions[version] && { version, ...releases.packages[name].versions[version] }
    return wanted?.version === version && wanted.integrity === integrity ? [] : [`${row.id}, ${state}: ${name}@${version} não tem o resumo esperado`]
  }))
}

const digest = (dir, wanted = () => true) => createHash('sha256').update(walk(dir).filter(wanted).map((file) => `${file}\0${createHash('sha256').update(readFileSync(join(dir, file))).digest('hex')}`).join('\n')).digest('hex')
/** A árvore instalada, lida da trava que o npm deixa em node_modules */
const treeOf = (dir) => createHash('sha256').update(Object.entries(json(join(dir, 'node_modules/.package-lock.json')).packages).map(([path, { version, integrity }]) => `${path}@${version} ${integrity}`).sort().join('\n')).digest('hex')

/** Um estado inteiro. `away` roda um comando; `use` abre o compilado no navegador e devolve { problems, html } */
async function state(dir, name, side, { away, use }) {
  for (const file of STATE) cpSync(join(dir, name, file), join(dir, file))
  rmSync(join(dir, 'dist'), { recursive: true, force: true })
  for (const [command, args] of [['npm', ['ci', '--prefer-offline']], ['npx', ['vite', 'build', '--logLevel', 'error']], ['npx', ['tsc', '-p', '.']]]) {
    const { code, output } = await away(command, args, dir)
    if (code) throw new Error(`${name}: ${args.slice(0, 2).join(' ')}\n${output.trim().split('\n').slice(-12).join('\n')}`)
  }
  const { problems, html } = await use(join(dir, 'dist'), side)
  return { version: json(join(dir, `node_modules/@syntelnet/ui-${side}/package.json`)).version, tree: treeOf(dir), html, assets: digest(join(dir, 'dist')), css: digest(join(dir, 'dist'), (file) => file.endsWith('.css')), problems: problems.map((text) => `${name}: ${text}`) }
}

/** Ida e volta. A volta devolve os dois arquivos e roda npm ci: tem de dar a mesma árvore, o mesmo HTML e os mesmos arquivos */
export async function trial(dir, row, tools) {
  const before = await state(dir, 'origem', row.side, tools)
  const next = await state(dir, 'destino', row.side, tools)
  const back = await state(dir, 'origem', row.side, tools)
  return { before, next, back, problems: judge(row, { before, next, back }) }
}

export function judge(row, { before, next, back }) {
  return [
    ...before.problems, ...next.problems, ...back.problems.map((text) => `volta, ${text}`),
    ...(before.version === row.from ? [] : [`a origem instalou a ${before.version}, e não a ${row.from}`]),
    ...(next.version === row.to ? [] : [`o destino instalou a ${next.version}, e não a ${row.to}`]),
    ...(next.version === before.version || next.tree === before.tree ? ['a versão não mudou: nada foi ensaiado'] : []),
    ...(back.version === before.version ? [] : [`voltou para a ${back.version}`]),
    ...[['tree', 'a árvore instalada'], ['html', 'o HTML da tela'], ['assets', 'o compilado']].filter(([key]) => back[key] !== before[key]).map(([, text]) => `${text} da volta é outro`),
  ]
}
