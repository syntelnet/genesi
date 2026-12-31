// A conferência inteira contra a referência: instalação, tipos, superfície, servidor e comportamento no navegador.
//   node reference/check.mjs --artifacts ~/x            compara; não grava nada
//   node reference/check.mjs --artifacts ~/x --record   grava só o que ainda não existe
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { KINDS, artifacts, run } from './lib.mjs'
import { check } from './contract.mjs'
import { verify } from './install.mjs'
import { server } from './server.mjs'
import { surface } from './surface.mjs'

export async function types(app) {
  const { code, output } = await run('npx', ['tsc', '-p', 'tsconfig.json'], { cwd: app })
  return code ? output.trim().split('\n').slice(0, 5) : []
}

if (import.meta.main) {
  const root = artifacts()
  const record = process.argv.includes('--record')
  const app = (kind) => join(root, 'consumidores', kind)
  const missing = KINDS.filter((kind) => !existsSync(join(app(kind), 'package-lock.json')))
  if (missing.length) throw new Error(`Instale antes os consumidores: node reference/install.mjs (faltam ${missing.join(', ')})`)
  let failures = 0
  const report = (name, list) => {
    failures += list.length
    console.log(list.length ? `✗ ${name}: ${list.length}\n    ${list.slice(0, 15).join('\n    ')}` : `✓ ${name}`)
  }
  for (const kind of KINDS) report(`${kind}: pacotes instalados são os da referência`, verify(app(kind), root).problems)
  await Promise.all([
    surface(root, { record }).then(({ lost, added }) => { report('superfície pública', lost); added.forEach((line) => console.log(`+ ${line}`)) }),
    ...['vue-tw3', 'react-tw3'].flatMap((kind) => [
      types(app(kind)).then((list) => report(`${kind}: tipos`, list)),
      server(kind, { root, record }).then((list) => report(`${kind}: servidor`, list)),
    ]),
  ])
  await Promise.all(KINDS.map((kind) => check(kind, { root, record }).then((list) => report(`${kind}: comportamento no navegador`, list))))
  console.log(failures ? `\n${failures} diferenças` : '\nTudo igual à referência')
  process.exit(failures ? 1 : 0)
}
