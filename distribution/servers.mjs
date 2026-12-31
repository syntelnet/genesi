// O candidato num projeto com servidor de verdade: Next.js e Nuxt, da instalação ao uso pelo teclado. Roda à mão: baixa os dois.
//   node distribution/servers.mjs --from ~/candidato --out ~/servidores [--cache ~/npm-cache]
import { cpSync, existsSync, mkdirSync, readdirSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { createServer } from 'node:net'
import { join, resolve } from 'node:path'
import { json, option, run, save } from '../reference/lib.mjs'
import { NAMES, repository } from './neutral.mjs'

if (!option('from') || !option('out')) throw new Error('Diga o candidato e a pasta do ensaio: --from /candidato --out /ensaio')
const [from, out] = [resolve(option('from')), resolve(option('out'))]
if (existsSync(out) && readdirSync(out).length) throw new Error(`${out} não está vazia: use uma pasta nova`)
mkdirSync(out, { recursive: true })
const { packages } = json(join(from, 'manifesto.json'))
const versions = json(join(repository, 'reference/versions.json'))
const { chromium } = createRequire(join(repository, 'apps/docs/package.json'))('playwright')
const env = { npm_config_userconfig: '/dev/null', npm_config_cache: resolve(option('cache', join(out, 'npm-cache'))), npm_config_audit: 'false', npm_config_fund: 'false', NEXT_TELEMETRY_DISABLED: '1', NUXT_TELEMETRY_DISABLED: '1' }
const { react, 'react-dom': dom, '@types/react': types } = versions.react
const { tailwindcss, '@tailwindcss/vite': tailwind } = versions.tw4
const SIDES = {
  next: { adapter: NAMES.react, others: { next: '16.5.3', react, 'react-dom': dom, '@types/react': types, '@types/node': '24', typescript: versions.common.typescript, tailwindcss, '@tailwindcss/postcss': tailwind }, build: ['next', 'build'], start: (port) => ['node_modules/next/dist/bin/next', 'start', '-p', port] },
  nuxt: { adapter: NAMES.vue, others: { nuxt: '4.2.0', vue: versions.vue.vue, tailwindcss, '@tailwindcss/vite': tailwind }, build: ['nuxt', 'build'], start: () => ['.output/server/index.mjs'] },
}
let failures = 0
const report = (title, problems) => { failures += problems.length ? 1 : 0; console.log(problems.length ? `✗ ${title}\n    ${problems.join('\n    ')}` : `✓ ${title}`) }
const must = async (command, args, cwd, more) => { const { code, output } = await run(command, args, { cwd, env: { ...env, ...more } }); if (code) throw new Error(`${args.join(' ')}: ${output.trim().split('\n').slice(-12).join('\n    ')}`) }
const free = () => new Promise((done) => { const probe = createServer().listen(0, () => { const { port } = probe.address(); probe.close(() => done(String(port))) }) })

async function up(dir, args, use) {
  const port = await free()
  const child = spawn(process.execPath, args(port), { cwd: dir, env: { ...process.env, ...env, PORT: port, NODE_ENV: 'production' }, stdio: 'ignore' })
  const url = `http://localhost:${port}/`
  try {
    for (let left = 80; left; left--) { if (await fetch(url).then(() => true, () => false)) return await use(url); await new Promise((done) => setTimeout(done, 250)) }
    throw new Error('o servidor não respondeu')
  } finally { child.kill() }
}

const browser = await chromium.launch()
async function use(url) {
  const problems = []
  // Dez pedidos ao mesmo tempo: nada de um passa para o outro. Os scripts do próprio framework ficam de fora
  const answers = await Promise.all(Array.from({ length: 10 }, () => fetch(url).then(async (answer) => ({ status: answer.status, html: (await answer.text()).replace(/<script[\s\S]*?<\/script>/g, '') }))))
  if (answers[0].status !== 200) return [`o servidor responde ${answers[0].status}`]
  if (new Set(answers.map(({ html }) => html)).size > 1) problems.push('dez pedidos deram páginas diferentes')
  for (const text of ['Desenhado no servidor.', 'Como aparece na lista.', 'Abrir']) if (!answers[0].html.includes(text)) problems.push(`"${text}" não veio no HTML`)
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  page.setDefaultTimeout(8000)
  page.on('console', (message) => ['error', 'warning'].includes(message.type()) && problems.push(`console: ${message.text().slice(0, 200)}`))
  page.on('pageerror', (error) => problems.push(`erro: ${error.message.slice(0, 200)}`))
  await page.goto(url, { waitUntil: 'networkidle' })
  if (!await page.getByRole('textbox', { name: 'Nome' }).count()) problems.push('o campo ficou sem nome')
  const button = page.getByRole('button', { name: 'Abrir' })
  await button.press('Enter')
  const dialog = page.getByRole('alertdialog').or(page.getByRole('dialog'))
  await dialog.waitFor()
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  await page.waitForFunction(() => document.activeElement?.textContent.trim() === 'Abrir').catch(() => problems.push('o foco não voltou'))
  if (await button.evaluate((element) => getComputedStyle(element).backgroundColor) !== 'rgb(31, 79, 184)') problems.push('o botão está sem a cor da identidade')
  await page.close()
  return problems
}

await Promise.all(Object.entries(SIDES).map(async ([name, { adapter, others, build, start }]) => {
  const dir = join(out, name)
  try {
    cpSync(join(import.meta.dirname, 'servers', name), dir, { recursive: true })
    const files = Object.fromEntries(packages.filter((item) => [NAMES.base, adapter].includes(item.name)).map((item) => [item.name, `file:${join(from, item.file)}`]))
    save(join(dir, 'package.json'), { name: `servidor-${name}`, private: true, type: 'module', dependencies: { ...files, ...others } })
    await must('npm', ['install', '--prefer-offline'], dir)
    if (name === 'nuxt') {
      await must('npx', build, dir, { SEM_TRANSPILE: '1' })
      const [known] = await up(dir, start, use)
      report('nuxt sem build.transpile: compila e responde 500, como está escrito no guia', known === 'o servidor responde 500' ? [] : [`agora: ${known ?? 'funciona'}. Atualize o guia`])
    }
    await must('npx', build, dir)
    report(`${name}: dez pedidos iguais, HTML com o conteúdo, montagem sem aviso, janela e foco`, await up(dir, start, use))
  } catch (error) { report(name, [error.message]) }
}))
await browser.close()
console.log(failures ? `\n${failures} conferências falharam` : '\nTudo confere')
process.exit(failures ? 1 : 0)
