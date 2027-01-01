// O que existe, onde e com qual prova. Três perguntas separadas: está no npm (distribution/releases.json)? Quanto pode mudar (maturity)?
// Foi usado fora daqui (examples/evidence.json)? Nada aqui consulta a rede
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { checkReadme, checkReleases, pendingOf, stateOf } from '../../../../distribution/releases.mjs'
import { run } from '../../../../tools/lib.mjs'
import { PACKAGES, ROOT, manifest } from './packages.mjs'

const json = (file) => JSON.parse(readFileSync(join(ROOT, file), 'utf8'))
const split = (spec) => { const [scope, name, ...rest] = spec.split('/'); return [`${scope}/${name}`, rest.length ? `./${rest.join('/')}` : '.'] }

export const loadReleases = () => json('distribution/releases.json')
export const loadEvidence = () => (existsSync(join(ROOT, 'examples/evidence.json')) ? json('examples/evidence.json') : null)
export const packageStates = (releases) => stateOf(releases, Object.fromEntries(PACKAGES.map((name) => [name, manifest(name).version])), pendingOf(readdirSync(join(ROOT, '.changeset')).filter((file) => file.endsWith('.md') && file !== 'README.md').map((file) => readFileSync(join(ROOT, '.changeset', file), 'utf8'))))

/** Onde um arquivo daquele tipo roda */
const environmentOf = (spec) => (/\.css$|\/tailwind$/.test(spec) ? 'Tailwind CSS' : spec.startsWith('@genesi/vue') ? 'empacotador que compile .vue, como o Vite' : 'Node 22.13 ou mais novo, ou qualquer empacotador')

/** Uma entrada, contra a versão do npm: o que já se instala e o que só existe aqui */
export const availabilityOf = (spec, releases) => {
  const [name, entry] = split(spec)
  const item = releases.packages[name]
  const published = Boolean(item?.entries.includes(entry))
  return { published, version: published ? item.latest : null, environment: environmentOf(spec) }
}

const hash = (text) => createHash('sha256').update(text).digest('hex')
/** A prova de um exemplo: rodou nos dois lados, passou, e o código é o mesmo que está aqui. Sem qualquer uma das três, não há prova */
export const evidenceOf = (name, sources, evidence) => {
  const found = evidence?.examples?.[name]
  if (!found || !evidence.revision || !evidence.date || !sources) return null
  const good = ['vue', 'react'].every((side) => sources[side] && found[side]?.passed && found[side].checks > 0 && found[side].source === hash(sources[side]))
  return good ? { revision: evidence.revision, changes: evidence.changes, date: evidence.date, origin: evidence.origin, versions: Object.fromEntries(['vue', 'react'].map((side) => [side, evidence.packages[`@genesi/${side}`]?.version])) } : null
}

/** Os arquivos que cada pacote entrega, perguntados ao npm sem empacotar. Pede o build do React */
export async function packedFiles() {
  return Object.fromEntries(await Promise.all(PACKAGES.map(async (name) => {
    const { code, output } = await run('npm', ['pack', '--dry-run', '--json', '--ignore-scripts', '--loglevel', 'silent'], { cwd: join(ROOT, 'packages', name), env: { npm_config_userconfig: '/dev/null' } })
    if (code) throw new Error(`npm pack em ${name}: ${output.slice(0, 300)}`)
    return [`@genesi/${name}`, { dir: join(ROOT, 'packages', name), files: new Set(Object.values(JSON.parse(output))[0].files.map(({ path }) => path)) }]
  })))
}

/** O arquivo de uma entrada do pacote. Com curinga, o padrão de começo mais longo, como o Node escolhe */
function fileOf(dir, entry) {
  const { exports } = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
  const key = entry in exports ? entry : Object.keys(exports).filter((item) => item.includes('*') && entry.startsWith(item.split('*')[0]) && entry.endsWith(item.split('*')[1])).sort((a, b) => b.indexOf('*') - a.indexOf('*'))[0]
  if (!key) return null
  const to = exports[key]
  const target = typeof to === 'string' ? to : to.default ?? to.import
  const [before, after] = key.split('*')
  return join(dir, key.includes('*') ? target.replaceAll('*', entry.slice(before.length, entry.length - after.length)) : target)
}

/** Caminho público cujo arquivo fica fora do pacote */
export const checkDelivered = (specs, packed) => specs.flatMap((spec) => {
  const [name, entry] = split(spec)
  const { dir, files } = packed[name] ?? {}
  const file = dir && fileOf(dir, entry)
  return file && !files.has(relative(dir, file)) ? [`${spec}: aponta para ${relative(dir, file)}, que não vai no pacote`] : []
})

/** Dado do índice que não bate com as provas. `index` é o catalog.json pronto */
export const checkIndex = (index, evidence, examples) => [
  ...index.pieces.filter((piece) => piece.testedOutside && !evidenceOf(piece.name, examples[piece.name], evidence)).map((piece) => `catalog.json: ${piece.name} diz "testado fora" sem execução registrada do exemplo que está aqui`),
]

export { checkReadme, checkReleases }
