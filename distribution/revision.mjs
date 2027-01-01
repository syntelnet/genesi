// A árvore já versionada, levada do trabalho que confere (só leitura) para o que publica. A mesma árvore, ou nada.
//   node distribution/revision.mjs --save pasta     junta os changesets num commit só daqui, e guarda a mudança e o resumo da árvore
//   node distribution/revision.mjs --apply pasta    refaz a árvore, confere o resumo, envia para a main e fica nela
// Retomada: se a main já tem essa árvore, usa o commit que lá está. Se a main andou antes da entrega, para: o que foi conferido não é o que sairia.
import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { json, option, run, save } from '../reference/lib.mjs'

const AUTHOR = ['-c', 'user.name=github-actions[bot]', '-c', 'user.email=41898282+github-actions[bot]@users.noreply.github.com']
const gitIn = (cwd) => async (...args) => { const { code, output } = await run('git', args, { cwd }); if (code) throw new Error(`git ${args[0]}: ${output.trim()}`); return output.trim() }
const pending = (cwd) => existsSync(join(cwd, '.changeset')) && readdirSync(join(cwd, '.changeset')).some((file) => file.endsWith('.md') && file !== 'README.md')

export async function saveRevision(cwd, folder, { version = async () => { const { code, output } = await run('corepack', ['pnpm', 'changeset', 'version'], { cwd }); if (code) throw new Error(output) } } = {}) {
  const git = gitIn(cwd)
  if (await git('status', '--porcelain')) throw new Error('Há mudança não gravada: a entrega sai só do que está na revisão')
  const base = await git('rev-parse', 'HEAD')
  if (pending(cwd)) {
    await version()
    await git('add', '-A')
    await git(...AUTHOR, 'commit', '--quiet', '-m', 'chore: versão dos pacotes')
  }
  mkdirSync(folder, { recursive: true })
  await git('diff', '--binary', '--full-index', `--output=${join(folder, 'versao.patch')}`, base, 'HEAD')
  const revision = { base, tree: await git('rev-parse', 'HEAD^{tree}') }
  save(join(folder, 'revisao.json'), revision)
  return revision
}

export async function applyRevision(cwd, folder, { branch = 'main' } = {}) {
  const git = gitIn(cwd)
  const { base, tree } = json(join(folder, 'revisao.json'))
  await git('fetch', '--quiet', 'origin', branch)
  const head = await git('rev-parse', 'FETCH_HEAD')
  if ((await run('git', ['merge-base', '--is-ancestor', base, head], { cwd })).code) throw new Error(`${base.slice(0, 7)} não está na ${branch}: só sai o que foi revisado nela`)
  // Da conferência até hoje, o commit que já tem a árvore: numa retomada, é ele que foi entregue
  const known = [`${base} ${await git('rev-parse', `${base}^{tree}`)}`, ...(await git('log', '--reverse', '--first-parent', '--format=%H %T', `${base}..${head}`)).split('\n').filter(Boolean)].map((line) => line.split(' ')).find(([, found]) => found === tree)?.[0]
  if (known) { await git('checkout', '--quiet', '--detach', known); return { revision: known, pushed: false } }
  if (head !== base) throw new Error(`a ${branch} andou de ${base.slice(0, 7)} para ${head.slice(0, 7)} desde a conferência: rode o workflow de novo, inteiro`)
  await git('checkout', '--quiet', '--detach', base)
  const patch = join(folder, 'versao.patch')
  if (statSync(patch).size) await git('apply', '--index', '--binary', '--whitespace=nowarn', patch)
  const found = await git('write-tree')
  if (found !== tree) throw new Error(`a árvore refeita é ${found.slice(0, 7)}, e a conferida, ${tree.slice(0, 7)}`)
  await git(...AUTHOR, 'commit', '--quiet', '-m', 'chore: versão dos pacotes')
  await git('push', '--quiet', 'origin', `HEAD:refs/heads/${branch}`)
  return { revision: await git('rev-parse', 'HEAD'), pushed: true }
}

if (import.meta.filename === process.argv[1]) {
  const folder = option('save') ?? option('apply')
  if (!folder) throw new Error('Diga a pasta: --save pasta, ou --apply pasta')
  // As duas coisas mexem no Git: nunca na pasta de trabalho de alguém
  if (process.env.GITHUB_ACTIONS !== 'true') throw new Error('Só no workflow: para ver a próxima versão, use um clone e "pnpm changeset version"')
  const cwd = resolve(import.meta.dirname, '..')
  console.log(JSON.stringify(option('save') ? await saveRevision(cwd, resolve(folder)) : await applyRevision(cwd, resolve(folder)), null, 2))
}
