// O que hoje funciona e o que falha ao desenhar no servidor. As falhas são conhecidas e ficam registradas: se uma
// for corrigida, a conferência acusa a mudança, e a referência daquela falha deixa de valer.
//   node reference/server.mjs --artifacts ~/x [--record]
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { artifacts, compareOrRecord, run } from './lib.mjs'

export async function server(kind, { root, app = join(root, 'consumidores', kind), record = false }) {
  const adapter = kind.split('-')[0]
  const env = { NODE_ENV: 'production' }
  const built = await run('npx', ['vite', 'build', '--logLevel', 'error', '--ssr', `src/server.${adapter === 'vue' ? 'js' : 'tsx'}`, '--outDir', 'dist-ssr'], { cwd: app, env: { ...env, SSR_ALL: '1' } })
  if (built.code) return [`não compila para o servidor: ${built.output.trim().slice(0, 300)}`]
  const probe = `const { pieces, layers } = await import('./dist-ssr/server.js')
    const out = { window: typeof window, pieces: {} }
    for (const [name, render] of Object.entries(pieces)) try { await render(); out.pieces[name] = 'desenha' } catch (error) { out.pieces[name] = 'falha: ' + error.message }
    out.layers = await layers(); console.log('RESULTADO' + JSON.stringify(out))`
  const { output } = await run('node', ['--input-type=module', '-e', probe], { cwd: app, env })
  const line = output.split('\n').find((text) => text.startsWith('RESULTADO'))
  if (!line) return [`o servidor não terminou: ${output.slice(0, 300)}`]
  // Sem empacotador: o Node abre o pacote direto?
  const direct = await run('node', ['--input-type=module', '-e', `await import('@syntelnet/ui-${adapter}')`], { cwd: app, env })
  const found = { ...JSON.parse(line.slice(9)), directImport: direct.code ? `falha: ${direct.output.match(/code: '(\w+)'/)?.[1] ?? 'outro erro'}` : 'abre' }
  mkdirSync(join(root, 'referencia'), { recursive: true })
  return compareOrRecord(join(root, 'referencia', `servidor-${adapter}.json`), found, { record })
}

if (import.meta.main) {
  const root = artifacts()
  let failures = 0
  await Promise.all(['vue-tw3', 'react-tw3'].map(async (kind) => {
    const list = await server(kind, { root, record: process.argv.includes('--record') })
    failures += list.length
    console.log(list.length ? `✗ servidor ${kind}\n    ${list.join('\n    ')}` : `✓ servidor ${kind}: igual à referência`)
  }))
  process.exit(failures ? 1 : 0)
}
