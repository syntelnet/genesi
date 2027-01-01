// O que existe, onde e com qual prova. Três perguntas separadas: está no npm (distribution/releases.json)? Quanto pode mudar (maturity)?
// Foi usado fora daqui (examples/evidence.json)? Nada aqui consulta a rede
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join, relative } from 'node:path'
import { checkReadme, checkReleases, pendingOf, stateOf } from '../../../../distribution/releases.mjs'
import { fileOf } from '../../../../distribution/surface.mjs'
import { run } from '../../../../reference/lib.mjs'
import { PACKAGES, ROOT, manifest } from './packages.mjs'

const json = (file) => JSON.parse(readFileSync(join(ROOT, file), 'utf8'))
const split = (spec) => { const [scope, name, ...rest] = spec.split('/'); return [`${scope}/${name}`, rest.length ? `./${rest.join('/')}` : '.'] }

export const loadReleases = () => json('distribution/releases.json')
export const loadEvidence = () => (existsSync(join(ROOT, 'examples/evidence.json')) ? json('examples/evidence.json') : null)
export const packageStates = (releases) => stateOf(releases, Object.fromEntries(PACKAGES.map((name) => [name, manifest(name).version])), pendingOf(readdirSync(join(ROOT, '.changeset')).filter((file) => file.endsWith('.md') && file !== 'README.md').map((file) => readFileSync(join(ROOT, '.changeset', file), 'utf8'))))

/** Onde um arquivo daquele tipo roda */
const environmentOf = (spec) => (/\.css$|\/theme\.css$|\/tailwind$/.test(spec) ? 'Tailwind CSS' : spec.startsWith('@syntelnet/ui-vue') ? 'empacotador que compile .vue, como o Vite' : 'Node 22.13 ou mais novo, ou qualquer empacotador')

/** Uma entrada e os nomes dela, contra a versão do npm: o que já se instala e o que só existe aqui */
export const availabilityOf = (spec, names, releases) => {
  const [name, entry] = split(spec)
  const item = releases.packages[name]
  const published = Boolean(item?.entries.includes(entry))
  const delivered = published ? item.experimental?.[entry] : undefined
  const missing = delivered ? names.filter((one) => !delivered.includes(one)) : []
  return { published, version: published ? item.latest : null, environment: environmentOf(spec), ...(missing.length && { unpublished: missing }) }
}

const hash = (text) => createHash('sha256').update(text).digest('hex')
/** A prova de um exemplo: rodou nos dois lados, passou, e o código é o mesmo que está aqui. Sem qualquer uma das três, não há prova */
export const evidenceOf = (name, sources, evidence) => {
  const found = evidence?.examples?.[name]
  if (!found || !evidence.revision || !evidence.date || !sources) return null
  const good = ['vue', 'react'].every((side) => sources[side] && found[side]?.passed && found[side].checks > 0 && found[side].source === hash(sources[side]))
  return good ? { revision: evidence.revision, changes: evidence.changes, date: evidence.date, origin: evidence.origin, versions: Object.fromEntries(['vue', 'react'].map((side) => [side, evidence.packages[`@syntelnet/ui-${side}`]?.version])) } : null
}

/** Os arquivos que cada pacote entrega, perguntados ao npm sem empacotar. Pede o build do React */
export async function packedFiles() {
  return Object.fromEntries(await Promise.all(PACKAGES.map(async (name) => {
    const { code, output } = await run('npm', ['pack', '--dry-run', '--json', '--ignore-scripts', '--loglevel', 'silent'], { cwd: join(ROOT, 'packages', name), env: { npm_config_userconfig: '/dev/null' } })
    if (code) throw new Error(`npm pack em ${name}: ${output.slice(0, 300)}`)
    return [`@syntelnet/${name}`, { dir: join(ROOT, 'packages', name), files: new Set(Object.values(JSON.parse(output))[0].files.map(({ path }) => path)) }]
  })))
}

/** Caminho público cujo arquivo fica fora do pacote */
export const checkDelivered = (specs, packed) => specs.flatMap((spec) => {
  const [name, entry] = split(spec)
  const { dir, files } = packed[name] ?? {}
  const file = dir && fileOf(dir, entry)
  return file && !files.has(relative(dir, file)) ? [`${spec}: aponta para ${relative(dir, file)}, que não vai no pacote`] : []
})

/** Frase que dá por inédito o experimental que já está no npm */
export const checkClaims = (text, experimental, where) => {
  if (!experimental.length || experimental.some(({ published }) => !published)) return []
  const wrong = /experimenta(?:l|is)\b[^\n|]{0,140}?(?:não (?:está|estão|foi|foram)(?: ainda)? (?:no npm|publicad)|ainda não publicad|não no npm|neste repositório)/i
  return text.split('\n').flatMap((line, at) => (wrong.test(line) ? [`${where}:${at + 1}: diz que o experimental não está no npm, e ele está: ${line.trim().slice(0, 110)}`] : []))
}

/** Dados do índice que não batem com o registro nem com as provas. `index` é o catalog.json pronto */
export const checkIndex = (index, releases, evidence, examples) => [
  ...index.experimental.flatMap(({ import: spec, published, version }) => {
    const [name, entry] = split(spec)
    const real = Boolean(releases.packages[name]?.entries.includes(entry))
    return real === published && (!published || version === releases.packages[name].latest) ? [] : [`catalog.json: ${spec} está ${real ? `no npm desde a ${releases.packages[name].latest}` : 'fora do npm'}, e o índice diz ${published ? `publicada na ${version}` : 'não publicada'}`]
  }),
  ...index.pieces.filter((piece) => piece.testedOutside && !evidenceOf(piece.name, examples[piece.name], evidence)).map((piece) => `catalog.json: ${piece.name} diz "testado fora" sem execução registrada do exemplo que está aqui`),
]

export { checkReadme, checkReleases }
