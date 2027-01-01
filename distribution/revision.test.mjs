// A árvore versionada, entre dois clones e um servidor de mentira, tudo em pastas temporárias
import assert from 'node:assert/strict'
import { appendFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { run } from '../reference/lib.mjs'
import { applyRevision, saveRevision } from './revision.mjs'

const git = async (cwd, ...args) => { const { code, output } = await run('git', ['-c', 'user.name=t', '-c', 'user.email=t@t', ...args], { cwd }); assert.equal(code, 0, output); return output.trim() }
const version = (cwd) => async () => { writeFileSync(join(cwd, 'package.json'), '{"version":"0.2.0"}\n'); rmSync(join(cwd, '.changeset/a.md')) }

async function setup(context, { changeset = true } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'genesi-revisao-'))
  context.after(() => rmSync(root, { recursive: true, force: true }))
  const [server, check, publish] = ['servidor', 'confere', 'publica'].map((name) => join(root, name))
  await git(root, 'init', '--quiet', '--bare', '-b', 'main', server)
  await git(root, 'clone', '--quiet', server, check)
  await git(check, 'checkout', '--quiet', '-B', 'main')
  mkdirSync(join(check, '.changeset'))
  writeFileSync(join(check, '.changeset/README.md'), 'x\n')
  if (changeset) writeFileSync(join(check, '.changeset/a.md'), 'x\n')
  writeFileSync(join(check, 'package.json'), '{"version":"0.1.0"}\n')
  await git(check, 'add', '-A')
  await git(check, 'commit', '--quiet', '-m', 'a')
  await git(check, 'push', '--quiet', 'origin', 'main')
  await git(root, 'clone', '--quiet', server, publish)
  return { root, server, check, publish, folder: join(root, 'guardado') }
}

test('a árvore conferida é a enviada, e a retomada usa o mesmo commit', async (context) => {
  const at = await setup(context)
  const { tree } = await saveRevision(at.check, at.folder, { version: version(at.check) })
  const first = await applyRevision(at.publish, at.folder)
  assert.equal(first.pushed, true)
  assert.equal(await git(at.server, 'rev-parse', 'main^{tree}'), tree)
  assert.equal(readFileSync(join(at.publish, 'package.json'), 'utf8'), '{"version":"0.2.0"}\n')
  // Alguém grava depois, e a entrega é retomada: nada de commit novo
  appendFileSync(join(at.publish, 'outro'), 'x')
  await git(at.publish, 'add', '-A')
  await git(at.publish, 'commit', '--quiet', '-m', 'depois')
  await git(at.publish, 'push', '--quiet', 'origin', 'HEAD:main')
  assert.deepEqual(await applyRevision(at.publish, at.folder), { revision: first.revision, pushed: false })
})
test('sem changeset, a revisão é a que já está lá', async (context) => {
  const at = await setup(context, { changeset: false })
  const { base } = await saveRevision(at.check, at.folder)
  assert.deepEqual(await applyRevision(at.publish, at.folder), { revision: base, pushed: false })
})
test('a main andou, a mudança foi trocada, ou a revisão não é da main: para sem enviar', async (context) => {
  const at = await setup(context)
  await saveRevision(at.check, at.folder, { version: version(at.check) })
  const before = await git(at.server, 'rev-parse', 'main')
  const patch = readFileSync(join(at.folder, 'versao.patch'), 'utf8')
  writeFileSync(join(at.folder, 'versao.patch'), patch.replace('+{"version":"0.2.0"}', '+{"version":"9.9.9"}'))
  await assert.rejects(applyRevision(at.publish, at.folder), /árvore refeita|git apply/)
  assert.equal(await git(at.server, 'rev-parse', 'main'), before)
  writeFileSync(join(at.folder, 'versao.patch'), patch)
  await git(at.publish, 'reset', '--quiet', '--hard', before)
  writeFileSync(join(at.publish, 'outro'), 'x')
  await git(at.publish, 'add', '-A')
  await git(at.publish, 'commit', '--quiet', '-m', 'outra pessoa')
  await git(at.publish, 'push', '--quiet', 'origin', 'HEAD:main')
  await assert.rejects(applyRevision(at.publish, at.folder), /andou/)
  const other = await setup(context)
  await git(other.check, 'commit', '--quiet', '--allow-empty', '-m', 'só aqui')
  await saveRevision(other.check, other.folder, { version: version(other.check) })
  await assert.rejects(applyRevision(other.publish, other.folder), /não está na main|merge-base/)
})
test('com mudança não gravada, nem começa', async (context) => {
  const at = await setup(context)
  writeFileSync(join(at.check, 'solto'), 'x')
  await assert.rejects(saveRevision(at.check, at.folder), /não gravada/)
})
