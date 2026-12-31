// Empacota os seis pacotes de um checkout já construído e registra o que cada um contém.
//   node reference/pack.mjs --checkout ~/x/checkout --artifacts ~/x
import { existsSync, mkdirSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { PACKAGES, artifacts, integrity, json, option, run, save, sha256 } from './lib.mjs'

const out = artifacts()
const checkout = option('checkout', join(out, 'checkout'))
const commit = (await run('git', ['rev-parse', 'HEAD'], { cwd: checkout })).output.trim()
const dirty = (await run('git', ['status', '--porcelain'], { cwd: checkout })).output.trim()
if (dirty) throw new Error(`O checkout tem mudanças: a referência precisa de uma revisão imutável\n${dirty}`)

// A marca vai para uma pasta própria: tem licença própria e só segue adiante com autorização
const folder = (name) => join(out, name === 'brand' ? 'marca/pacote' : 'pacotes')
if (PACKAGES.some((name) => existsSync(folder(name)) && readdirSync(folder(name)).some((file) => file.startsWith(`syntelnet-${name}-`)))) {
  throw new Error('Os pacotes da referência já existem. Eles não se regravam: use outra pasta de artefatos')
}
const packages = await Promise.all(PACKAGES.map(async (name) => {
  mkdirSync(folder(name), { recursive: true })
  const cwd = join(checkout, 'packages', name)
  const { version } = json(join(cwd, 'package.json'))
  const { code, output } = await run('corepack', ['pnpm', 'pack', '--pack-destination', folder(name)], { cwd })
  if (code) throw new Error(output)
  const file = join(folder(name), `syntelnet-${name}-${version}.tgz`)
  return { name: `@syntelnet/${name}`, version, file: file.slice(out.length + 1), sha256: sha256(file), integrity: integrity(file) }
}))
save(join(out, 'pacotes.json'), { commit, packages })
console.log(packages.map((item) => `${item.name}@${item.version}  ${item.sha256.slice(0, 12)}`).join('\n'))
