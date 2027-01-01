// O que está no npm, num arquivo do repositório (releases.json): versões, resumo de cada tarball e, da mais nova, as entradas que ela
// entrega. A documentação lê daqui, e não da pasta de trabalho, que pode estar à frente do que se instala. Ninguém o edita à mão.
//   node distribution/releases.mjs --sync      lê o npm, regrava releases.json e a tabela de versões do README, e guarda a troca nova em upgrades.json
//   node distribution/releases.mjs --verify    compara o arquivo com o npm, sem gravar. Sai com 1 se diferir e com 2 se não deu para consultar
// As outras conferências leem só o arquivo: nenhuma precisa de rede.
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { PACKAGES, json, run, save, walk } from '../reference/lib.mjs'
import { NAMES } from './neutral.mjs'
import { namesOf } from './surface.mjs'

const repository = resolve(import.meta.dirname, '..')
const FILE = join(import.meta.dirname, 'releases.json')
export const REGISTRY = 'https://registry.npmjs.org'
export const readReleases = (file = FILE) => json(file)
export const isExperimental = (entry) => /\/experimental(?:-check|\.css|\/.+)?$/.test(entry)

/** a maior que b? Só números: o registro não guarda prévia */
const newer = (a, b) => { const [x, y] = [a, b].map((version) => version.split('.').map(Number)); const at = x.findIndex((part, index) => part !== y[index]); return at >= 0 && x[at] > y[at] }

/** Consulta ao registro. O 404 é uma resposta (o pacote não existe); qualquer outra falha é um erro, e nunca vale como "não publicado" */
export async function fetchPackage(name, { registry = REGISTRY, get = fetch } = {}) {
  let answer
  try { answer = await get(`${registry}/${name.replace('/', '%2f')}`, { signal: AbortSignal.timeout(20_000) }) } catch (error) { throw Object.assign(new Error(`${name}: o registro não respondeu (${error.message})`), { code: 'REGISTRY_UNAVAILABLE' }) }
  if (answer.status === 404) return null
  if (!answer.ok) throw Object.assign(new Error(`${name}: o registro respondeu ${answer.status}`), { code: 'REGISTRY_UNAVAILABLE' })
  return answer.json()
}

/** Os caminhos públicos de um pacote aberto, com os curingas trocados pelos arquivos que foram: ['.', './button', …] */
export function entriesOf(dir) {
  const { exports } = json(join(dir, 'package.json'))
  const files = walk(dir)
  const target = (to) => (typeof to === 'string' ? to : to.default ?? to.import).slice(2)
  const fixed = Object.entries(exports).filter(([key]) => !key.includes('*'))
  const open = Object.entries(exports).filter(([key]) => key.includes('*')).flatMap(([key, to]) => {
    const [before, after] = target(to).split('*')
    return files.filter((file) => file.startsWith(before) && file.endsWith(after) && file.length >= before.length + after.length).map((file) => key.replace('*', file.slice(before.length, file.length - after.length)))
  })
  return [...new Set([...fixed.filter(([, to]) => files.includes(target(to))).map(([key]) => key), ...open])].sort()
}

/** Um tarball do registro, conferido pelo resumo e aberto: as entradas e os nomes de cada uma que é experimental */
async function surface({ tarball, integrity }, get) {
  const bytes = Buffer.from(await (await get(tarball)).arrayBuffer())
  const found = `sha512-${createHash('sha512').update(bytes).digest('base64')}`
  if (found !== integrity) throw new Error(`${tarball}: os bytes não têm o resumo que o registro anuncia`)
  const dir = mkdtempSync(join(tmpdir(), 'genesi-registro-'))
  try {
    writeFileSync(join(dir, '.tgz'), bytes)
    const { code, output } = await run('tar', ['-xzf', '.tgz', '--strip-components', '1'], { cwd: dir })
    if (code) throw new Error(output)
    rmSync(join(dir, '.tgz'))
    const entries = entriesOf(dir)
    const experimental = entries.filter((entry) => isExperimental(entry))
    return { entries, experimental: Object.fromEntries(experimental.map((entry) => [entry, namesOf(dir, entry)])) }
  } finally { rmSync(dir, { recursive: true, force: true }) }
}

/** O registro lido agora. `known` evita baixar de novo a versão que já está no arquivo com o mesmo resumo */
export async function collect({ names = [...PACKAGES.map((name) => `@syntelnet/${name}`), ...Object.values(NAMES)], known, get = fetch, registry } = {}) {
  const packages = {}
  for (const name of names) {
    const data = await fetchPackage(name, { get, registry })
    if (!data) continue
    const stable = Object.entries(data.versions).filter(([version]) => /^(?!0\.0\.0$)\d+\.\d+\.\d+$/.test(version))
    const latest = data['dist-tags'].latest
    const before = known?.packages[name]
    const same = before?.latest === latest && before.versions[latest]?.integrity === data.versions[latest].dist.integrity
    packages[name] = {
      latest,
      versions: Object.fromEntries(stable.map(([version, { dist }]) => [version, { published: data.time[version], integrity: dist.integrity, provenance: Boolean(dist.attestations) }])),
      ...(same ? { entries: before.entries, experimental: before.experimental } : await surface(data.versions[latest].dist, get)),
    }
  }
  return { schema: 1, registry: registry ?? REGISTRY, packages }
}

/** O que mudou entre o arquivo e o registro, uma frase por diferença */
export function compare(ours, theirs) {
  return [...new Set([...Object.keys(ours.packages), ...Object.keys(theirs.packages)])].flatMap((name) => {
    const [a, b] = [ours.packages[name], theirs.packages[name]]
    if (!a || !b) return [`${name} ${a ? 'está no arquivo, e não no npm' : 'está no npm, e não no arquivo'}`]
    return [
      ...(a.latest === b.latest ? [] : [`${name}: o arquivo diz ${a.latest}, e o npm, ${b.latest}`]),
      ...Object.keys({ ...a.versions, ...b.versions }).flatMap((version) => {
        const [x, y] = [a.versions[version], b.versions[version]]
        if (!x || !y) return [`${name}@${version} ${x ? 'está no arquivo, e não no npm' : 'está no npm, e não no arquivo'}`]
        return x.integrity === y.integrity ? [] : [`${name}@${version}: o resumo do arquivo não é o do npm`]
      }),
    ]
  })
}

/** Onde cada pacote está: a versão do npm, a desta pasta e se ela está à frente. `pending`: há changeset que o muda */
export const stateOf = (releases, versions, pending = []) => Object.fromEntries(Object.entries(versions).map(([name, version]) => {
  const latest = releases.packages[`@syntelnet/${name}`]?.latest ?? null
  return [name, { published: latest, development: version, ahead: version !== latest || pending.includes(`@syntelnet/${name}`) }]
}))

/** Os pacotes que os changesets pendentes mudam */
export const pendingOf = (texts) => [...new Set(texts.flatMap((text) => [...(text.match(/^---\n([\s\S]*?)\n---/)?.[1] ?? '').matchAll(/^['"]?(@[\w-]+\/[\w-]+)['"]?:/gm)].map(([, name]) => name)))].sort()

/** O arquivo por dentro, e contra a pasta: versão menor que a do npm é checkout velho ou arquivo escrito à mão */
export function checkReleases(releases, versions) {
  return Object.entries(versions).flatMap(([short, version]) => {
    const name = `@syntelnet/${short}`
    const item = releases.packages[name]
    if (!item) return [`releases.json: falta ${name}`]
    return [
      ...(item.versions[item.latest] ? [] : [`releases.json: ${name} diz ${item.latest}, e não tem o resumo dela`]),
      ...Object.entries(item.versions).filter(([, { integrity }]) => !/^sha512-[\w+/]{86}==$/.test(integrity)).map(([number]) => `releases.json: ${name}@${number} sem resumo válido`),
      ...(newer(item.latest, version) ? [`releases.json: ${name} está na ${item.latest} no npm, e esta pasta, na ${version}`] : []),
      ...(item.entries?.length ? [] : [`releases.json: ${name} sem a lista de entradas`]),
    ]
  })
}

const NONE = 'não publicado'
const ROW = /^(\| \[`(@(?:syntelnet|genesi)\/[\w-]+)`\]\([^)]+\) \| )([^|]+)( \|)/gm
/** A tabela de pacotes do README, com as versões do arquivo */
export const readmeWith = (text, releases) => text.replace(ROW, (_, before, name, __, after) => `${before}${releases.packages[name]?.latest ?? NONE}${after}`)
export const checkReadme = (text, releases) => {
  const rows = [...text.matchAll(ROW)]
  const told = new Set(rows.map(([, , name]) => name))
  return [
    ...rows.filter(([, , name, version]) => version !== (releases.packages[name]?.latest ?? NONE)).map(([, , name, version]) => `README.md: ${name} ${releases.packages[name] ? `está na ${releases.packages[name].latest}` : 'não está'} no npm, e a tabela diz ${version}`),
    ...Object.keys(releases.packages).filter((name) => !told.has(name)).map((name) => `README.md: ${name} não está na tabela de pacotes`),
  ]
}

/** A troca que uma publicação acabou de criar entra no histórico: daí em diante, a prova a repete para sempre (upgrades.json) */
export const historyWith = (history, before, after) => ({
  ...history,
  published: [...history.published, ...['react', 'vue'].map((side) => ({ side, from: before?.packages[`@syntelnet/ui-${side}`]?.latest, to: after.packages[`@syntelnet/ui-${side}`]?.latest }))
    .filter(({ side, from, to }) => from && to && newer(to, from) && !history.published.some((row) => row.side === side && row.from === from && row.to === to))],
})

if (import.meta.filename === process.argv[1]) {
  const readme = join(repository, 'README.md')
  try {
    const ours = (() => { try { return readReleases() } catch { return undefined } })()
    const theirs = await collect({ known: ours })
    if (process.argv.includes('--sync')) {
      const history = join(import.meta.dirname, 'upgrades.json')
      const grown = historyWith(json(history), ours, theirs)
      writeFileSync(history, `{\n  "note": ${JSON.stringify(grown.note)},\n  "published": [\n${grown.published.map((row) => `    { ${Object.entries(row).map(([key, value]) => `"${key}": "${value}"`).join(', ')} }`).join(',\n')}\n  ]\n}\n`)
      save(FILE, theirs)
      writeFileSync(readme, readmeWith(readFileSync(readme, 'utf8'), theirs))
      console.log(Object.entries(theirs.packages).map(([name, { latest, entries }]) => `${name}@${latest}  ${entries.length} entradas`).join('\n'))
    } else if (process.argv.includes('--verify')) {
      const found = compare(ours, theirs)
      console.log(found.length ? found.join('\n') : `releases.json confere com o npm: ${Object.values(theirs.packages).reduce((sum, { versions }) => sum + Object.keys(versions).length, 0)} versões`)
      process.exitCode = found.length ? 1 : 0
    } else throw new Error('Diga o que fazer: --sync ou --verify')
  } catch (error) { console.error(error.message); process.exitCode = error.code === 'REGISTRY_UNAVAILABLE' ? 2 : 1 }
}
