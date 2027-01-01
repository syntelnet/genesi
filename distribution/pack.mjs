// Os cinco pacotes em tarballs, como o npm os recebe. Toda prova de fora usa o que sai daqui, e um projeto pode instalar destes arquivos
// enquanto não há versão no npm.
//   corepack pnpm build && node distribution/pack.mjs --out ~/genesi-pacotes
// A pasta leva um manifesto.json: de que revisão saiu, se havia mudança não gravada, e a versão e o resumo de cada arquivo.
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { gunzipSync } from 'node:zlib'
import { PACKAGES, integrity, json, option, output, repository, run, save, sha256, walk } from '../tools/lib.mjs'
import { contents } from './contents.mjs'

const must = async (command, args, options) => { const { code, output: said } = await run(command, args, options); if (code) throw new Error(`${command} ${args.join(' ')}\n${said.trim().split('\n').slice(-15).join('\n')}`); return said.trim() }
/** O conteúdo sem a compressão: o mesmo pacote, feito em outro sistema, tem outro resumo de arquivo e este igual */
export const contentOf = (file) => createHash('sha256').update(gunzipSync(readFileSync(file))).digest('hex')

/** Um tarball aberto em `to` */
export async function open(file, to) {
  mkdirSync(to, { recursive: true })
  await must('tar', ['-xzf', file, '-C', to, '--strip-components', '1'])
  return to
}

async function packOne(short, folder) {
  const cwd = join(repository, 'packages', short)
  const { name, version } = json(join(cwd, 'package.json'))
  // Sempre pelo pnpm: é ele que troca workspace:* pela versão
  await must('corepack', ['pnpm', 'pack', '--pack-destination', folder], { cwd, env: { npm_config_userconfig: '/dev/null' } })
  const file = `genesi-${short}-${version}.tgz`
  const path = join(folder, file)
  const dir = mkdtempSync(join(tmpdir(), 'genesi-aberto-'))
  try {
    const problems = contents(await open(path, dir))
    if (problems.length) throw new Error(`Conteúdo recusado, ${problems.length} problemas:\n${problems.slice(0, 12).join('\n')}`)
    return { name, version, file, sha256: sha256(path), integrity: integrity(path), content_sha256: contentOf(path), files: walk(dir).length }
  } finally { rmSync(dir, { recursive: true, force: true }) }
}

/** Empacota o checkout em `folder`, que é refeita, e grava o manifesto. Devolve o manifesto */
export async function pack(folder) {
  rmSync(folder, { recursive: true, force: true })
  mkdirSync(folder, { recursive: true })
  const git = (...args) => must('git', args, { cwd: repository })
  const [commit, status, packages] = await Promise.all([git('rev-parse', 'HEAD'), git('status', '--porcelain', '--', 'packages'), Promise.all(PACKAGES.map((short) => packOne(short, folder)))])
  const manifest = {
    source: { repository: json(join(repository, 'packages/core/package.json')).repository.url, commit, changes: Boolean(status) },
    environment: { node: process.version, system: `${process.platform} ${process.arch}` }, packages,
  }
  save(join(folder, 'manifesto.json'), manifest)
  return manifest
}

/** Os tarballs de uma prova: os de --packages, ou os deste checkout, feitos agora em <out>/pacotes. { '@genesi/vue': '/…/genesi-vue-….tgz' } */
export async function tarballs(out) {
  const ready = option('packages') && resolve(option('packages'))
  const folder = ready || join(out, 'pacotes')
  const { packages } = ready ? json(join(ready, 'manifesto.json')) : await pack(folder)
  return Object.fromEntries(packages.map(({ name, file, sha256: sum }) => {
    const path = join(folder, file)
    if (!existsSync(path) || sha256(path) !== sum) throw new Error(`${path} não é o arquivo do manifesto`)
    return [name, path]
  }))
}

if (import.meta.main) {
  const folder = output()
  if (walk(folder).some((file) => !/^(?:genesi-[\w.-]+\.tgz|manifesto\.json)$/.test(file))) throw new Error(`${folder} tem outros arquivos: use uma pasta nova`)
  const { source, packages } = await pack(folder)
  console.log(`${packages.map((item) => `${item.name}@${item.version}  ${item.files} arquivos  ${item.sha256.slice(0, 12)}`).join('\n')}\n\nRevisão ${source.commit.slice(0, 7)}${source.changes ? ', com mudança não gravada' : ''}, em ${folder}`)
}
