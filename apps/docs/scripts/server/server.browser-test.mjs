// A conferência de servidor precisa acusar cada defeito, e só ele
import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdtemp, readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { EXCEPTIONS } from './exceptions.mjs'

const run = (...args) => new Promise((done) => execFile(process.execPath, [join(import.meta.dirname, '../server.mjs'), '--entry', join(import.meta.dirname, 'broken.js'), ...args], (error, stdout, stderr) => done({ code: error?.code ?? 0, stdout: stdout + stderr })))

test('acusa o que não importa, não desenha, não bate e vaza entre pedidos', async () => {
  const report = join(await mkdtemp(join(tmpdir(), 'servidor-')), 'servidor.json')
  const { code, stdout } = await run('--report', report)
  assert.equal(code, 1, stdout)
  const found = JSON.parse(await readFile(report, 'utf8')).map(({ id, rule }) => `${id}: ${rule}`).sort()
  // O contador também não bate: no navegador, a conta recomeça
  assert.deepEqual(found.filter((item) => item !== 'quebradas--vaza: hidratação'), ['nao-importa.js: não importa', 'quebradas--nao-bate: hidratação', 'quebradas--nao-desenha: não desenha', 'quebradas--vaza: vaza'])
})

test('nada conferido reprova', async () => {
  const { code, stdout } = await run('--only', 'nao-existe')
  assert.equal(code, 1)
  assert.match(stdout, /nenhuma história hidratada/)
})

test('toda exceção diz por quê e quando rever', () => {
  for (const { story, rule, why, review } of EXCEPTIONS) assert.ok(story && rule && why?.length > 30 && review, `${story}: exceção sem explicação`)
})
