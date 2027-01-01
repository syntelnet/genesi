// A entrega de todos os pacotes, os @syntelnet/* e os @genesi/*: os tarballs que a prova usou são os que vão para o npm, sem empacotar de novo. Só o workflow Pacotes publica.
//   node distribution/publish.mjs --from ~/candidato --plan       diz o que faria: lê o npm, e não escreve nada
//   node distribution/publish.mjs --from ~/candidato --deliver    publica, marca e registra. Recusa fora do GitHub Actions
//   … --report entrega.json    grava o que aconteceu com cada pacote
// Retomar é rodar de novo: o que já saiu com os mesmos bytes é aceito, e a marca ou a nota que faltar é criada. Com outros bytes, para antes de
// publicar qualquer coisa. Sai com 2 quando o npm não responde: silêncio nunca vale como "não publicado".
import { existsSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join, resolve } from 'node:path'
import { gunzipSync } from 'node:zlib'
import { integrity, json, option, run, save, sha256 } from '../reference/lib.mjs'
import { NAMES } from './neutral.mjs'
import { REGISTRY, fetchPackage, readReleases } from './releases.mjs'

/** Quem é pedido vem antes de quem pede */
export const ORDER = [...['brand', 'tokens', 'recipes', 'core', 'ui-vue', 'ui-react'].map((name) => `@syntelnet/${name}`), NAMES.base, NAMES.vue, NAMES.react]
/** A pasta com o CHANGELOG.md de um pacote */
export const folderOf = (name) => `${Object.values(NAMES).includes(name) ? 'distribution/packages' : 'packages'}/${name.split('/')[1]}`
/** O conteúdo sem a compressão: o mesmo pacote, feito em outro sistema, tem outro resumo de arquivo e este igual */
export const contentOf = (file) => createHash('sha256').update(gunzipSync(readFileSync(file))).digest('hex')

/** A versão que o npm tem: null se não há, { integrity, provenance } se há; `absent` se nem o pacote existe lá. Falha de consulta sobe como erro */
export const published = async (name, version, registry) => {
  const data = await registry.read(name)
  if (!data) return { absent: true }
  const found = data.versions?.[version]
  return found ? { integrity: found.dist.integrity, provenance: Boolean(found.dist.attestations), tarball: found.dist.tarball } : null
}

/** Os arquivos entregues contra o manifesto, antes de falar com o npm */
export function checkFiles(from, packages) {
  return packages.flatMap(({ name, version, file, sha256: sum, integrity: sri }) => {
    const path = join(from, file)
    if (!existsSync(path)) return [`${name}@${version}: falta ${file}`]
    return sha256(path) === sum && integrity(path) === sri ? [] : [`${name}@${version}: ${file} não é o arquivo do manifesto`]
  })
}

/**
 * O que fazer com cada pacote, decidido antes de publicar o primeiro. `releases` é o que estava no npm antes desta entrega: versão que já
 * estava lá não faz parte dela, e quem compara o conteúdo é a prova do candidato
 */
export async function planDelivery({ packages, releases, registry }) {
  const rows = []
  for (const name of ORDER) {
    const item = packages.find((one) => one.name === name)
    if (!item) { rows.push({ name, action: 'stop', reason: 'não está no candidato' }); continue }
    const row = { name, version: item.version, file: item.file, integrity: item.integrity }
    const before = releases.packages[name]?.versions[item.version]
    const now = await published(name, item.version, registry)
    // O npm só liga o publicador confiável a um pacote que já existe: o primeiro envio é de uma pessoa, e os outros pacotes não esperam por ele
    if (now?.absent && !releases.packages[name]) rows.push({ ...row, action: 'first', reason: 'ainda não existe no npm' })
    else if (now?.absent) rows.push({ ...row, action: 'stop', reason: 'o pacote está em releases.json e não está no npm' })
    else if (before) rows.push(now?.integrity === before.integrity ? { ...row, integrity: before.integrity, action: 'keep' } : { ...row, action: 'stop', reason: now ? 'o npm tem outro resumo para uma versão já registrada' : 'está em releases.json e não está no npm' })
    else if (!now) rows.push({ ...row, action: 'publish' })
    else if (now.integrity === item.integrity) rows.push({ ...row, action: 'resume' })
    else rows.push({ ...row, action: 'stop', reason: 'o npm já tem esta versão com outros bytes: retome com os arquivos da execução que a publicou, ou suba o número' })
  }
  return rows
}

/** Espera o npm mostrar o que acabou de receber, e compara. Consulta que falha conta como "ainda não" só aqui, e o prazo acaba em erro */
async function confirm(row, { registry, wait, attempts = 12 }) {
  for (let at = 0; at < attempts; at++) {
    const found = await published(row.name, row.version, registry).catch(() => null)
    if (found && !found.absent) {
      if (found.integrity !== row.integrity) throw new Error(`${row.name}@${row.version}: o npm devolveu outro resumo (${found.integrity})`)
      return found
    }
    await wait(at)
  }
  throw new Error(`${row.name}@${row.version}: enviado, e o npm ainda não o mostra. Rode de novo para conferir`)
}

/**
 * Publica na ordem, e cada um termina antes do seguinte: enviar, conferir, marcar, escrever a nota. Uma falha deixa os de trás inteiros.
 * `git.tag` e `notes.create` só criam o que falta; marca que existe nunca se move
 */
export async function deliver({ rows, registry, git, notes, wait = () => {}, log = () => {} }) {
  const stopped = rows.filter(({ action }) => action === 'stop')
  const report = rows.map((row) => ({ ...row, done: row.action === 'keep' }))
  if (stopped.length) return { ok: false, report, error: stopped.map(({ name, version, reason }) => `${name}${version ? `@${version}` : ''}: ${reason}`).join('\n') }
  try {
    for (const row of report) {
      const tag = `${row.name}@${row.version}`
      if (row.action === 'keep') {
        // Publicada numa entrega anterior: a marca que faltar não se inventa, porque a revisão de então não é esta
        row.tag = (await git.find(tag)) ?? null
        if (!row.tag) row.warning = `falta a marca ${tag}: crie-a à mão, na revisão que publicou essa versão`
        else if (!(await notes.exists(tag))) { await notes.create(row, tag); row.note = 'criada agora' }
        if (row.warning) log(`! ${row.warning}`)
        continue
      }
      if (row.action === 'first') {
        row.warning = `${tag} não foi enviado: a primeira vez é à mão, com este mesmo arquivo (distribution/RELEASE.md, "A primeira vez de um pacote")`
        log(`! ${row.warning}`)
        continue
      }
      if (row.action === 'publish') { await registry.publish(row); log(`${tag} enviado`) }
      const found = await confirm(row, { registry, wait })
      Object.assign(row, { tarball: found.tarball, provenance: found.provenance })
      const at = await git.find(tag)
      if (at && at !== git.revision) { row.warning = `a marca ${tag} está em ${at.slice(0, 7)}, e a entrega é da ${git.revision.slice(0, 7)}: ficou onde estava`; log(`! ${row.warning}`) } else if (!at) await git.tag(tag)
      row.tag = at ?? git.revision
      if (!(await notes.exists(tag))) await notes.create(row, tag)
      row.done = true
      log(`${tag} confere com o npm${row.provenance ? ', com prova de origem' : ', SEM prova de origem'}`)
    }
    return { ok: true, report }
  } catch (error) { return { ok: false, report, error: error.message, unavailable: error.code === 'REGISTRY_UNAVAILABLE' } }
}

/** A nota de uma versão, tirada do CHANGELOG.md do pacote */
export const noteOf = (changelog, version) => changelog.split(/^(?=## )/m).find((part) => part.startsWith(`## ${version}\n`))?.replace(/^## .*\n/, '').trim() ?? ''

// ——— O npm, o git e o GitHub de verdade

const must = async (command, args, options) => { const { code, output } = await run(command, args, options); if (code) throw new Error(`${command} ${args.slice(0, 3).join(' ')}: ${output.trim().split('\n').slice(-6).join('\n')}`); return output.trim() }
const npm = (from) => ({
  read: (name) => fetchPackage(name),
  publish: (row) => must('npm', ['publish', resolve(from, row.file), '--access', 'public', '--provenance', '--registry', REGISTRY]),
})
const repository = resolve(import.meta.dirname, '..')
const git = async () => {
  const revision = await must('git', ['rev-parse', 'HEAD'], { cwd: repository })
  return {
    revision,
    /** A revisão de uma marca no servidor, e não na cópia local, que pode não a ter */
    find: async (tag) => { const lines = (await must('git', ['ls-remote', '--tags', 'origin', `refs/tags/${tag}`, `refs/tags/${tag}^{}`], { cwd: repository })).split('\n').filter(Boolean); return (lines.find((line) => line.endsWith('^{}')) ?? lines[0])?.split('\t')[0] ?? null },
    tag: async (tag) => { await must('git', ['tag', tag, revision], { cwd: repository }); await must('git', ['push', 'origin', `refs/tags/${tag}`], { cwd: repository }) },
  }
}
const github = {
  exists: async (tag) => { const { code, output } = await run('gh', ['release', 'view', tag], { cwd: repository }); if (code && !/not found/i.test(output)) throw new Error(`gh release view ${tag}: ${output.trim()}`); return !code },
  create: async (row, tag) => must('gh', ['release', 'create', tag, '--verify-tag', '--title', tag, '--notes', noteOf(readFileSync(join(repository, folderOf(row.name), 'CHANGELOG.md'), 'utf8'), row.version) || 'Sem nota nesta versão.'], { cwd: repository }),
}

if (import.meta.filename === process.argv[1]) {
  const from = option('from') && resolve(option('from'))
  const write = process.argv.includes('--deliver')
  if (!from || (!write && !process.argv.includes('--plan'))) throw new Error('Diga o candidato e o que fazer: --from /candidato --plan (ou --deliver, só no workflow)')
  if (write && process.env.GITHUB_ACTIONS !== 'true') throw new Error('--deliver só roda no workflow Pacotes: é ele que tem a permissão, e a prova de origem aponta para ele')
  const manifest = json(join(from, 'manifesto.json'))
  const { packages } = manifest
  try {
    const broken = checkFiles(from, packages)
    if (broken.length) throw new Error(broken.join('\n'))
    const registry = npm(from)
    const rows = await planDelivery({ packages, releases: readReleases(), registry })
    const SAY = { keep: 'já estava no npm, sem mudança', publish: 'a publicar', resume: 'já no npm com estes bytes: retoma', first: 'primeira vez, à mão', stop: 'PARA' }
    console.log(rows.map(({ name, version, action, reason }) => `${name}@${version}  ${SAY[action]}${reason ? `: ${reason}` : ''}`).join('\n'))
    const result = write ? await deliver({ rows, registry, git: await git(), notes: github, wait: (at) => new Promise((done) => setTimeout(done, Math.min(5000 * (at + 1), 20_000))), log: console.log }) : { ok: rows.every(({ action }) => action !== 'stop'), report: rows }
    if (option('report')) save(resolve(option('report')), {
      candidate: manifest.content, source: manifest.source, registry: REGISTRY, ok: result.ok, delivered: write,
      run: process.env.GITHUB_RUN_ID ? `${process.env.GITHUB_SERVER_URL}/${process.env.GITHUB_REPOSITORY}/actions/runs/${process.env.GITHUB_RUN_ID}/attempts/${process.env.GITHUB_RUN_ATTEMPT}` : null,
      packages: result.report.map((row) => ({ ...row, ...(({ sha256: sum, content_sha256: content }) => ({ sha256: sum, content_sha256: content }))(packages.find((item) => item.name === row.name) ?? {}) })),
    })
    // A execução termina verde sem eles: o aviso aparece no alto da página dela
    if (write) for (const { action, warning } of result.report) if (action === 'first' && warning) console.log(`::warning::${warning}`)
    if (!result.ok) { if (result.error) console.error(result.error); process.exitCode = result.unavailable ? 2 : 1 }
  } catch (error) { console.error(error.message); process.exitCode = error.code === 'REGISTRY_UNAVAILABLE' ? 2 : 1 }
}
