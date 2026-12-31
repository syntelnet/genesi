/**
 * Os exemplos da documentação num projeto de fora: o do tutorial, arquivo por arquivo, com os pacotes deste checkout.
 *   node examples/check.mjs --out ~/ensaio                 instala, compila (com os tipos, no React) e usa pelo teclado
 *   node examples/check.mjs --out ~/ensaio --registry      o mesmo, com as versões publicadas no npm, como quem começa hoje
 *   … --experimental  com --registry, inclui os exemplos de entrada experimental, que a versão do npm pode não ter
 *   … --no-install    reaproveita a instalação; … --only vue
 * Antes, sem --registry: corepack pnpm build
 */
import { cpSync, existsSync, globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { PACKAGES, json, option, run, save } from '../reference/lib.mjs'
import { serve } from '../reference/contract.mjs'

const here = import.meta.dirname
const repository = join(here, '..')
const need = createRequire(join(repository, 'apps/docs/package.json'))
const { chromium } = need('playwright')
const AXE = readFileSync(need.resolve('axe-core/axe.min.js'), 'utf8')
const versions = json(join(repository, 'reference/versions.json'))
const registry = process.argv.includes('--registry')
const ICONS = { vue: 'lucide-vue-next', react: 'lucide-react' }
const EXPERIMENTAL = (name) => readFileSync(join(here, 'vue', `${name}.vue`), 'utf8').includes('/experimental')
// Com --registry, a entrada experimental só entra depois de publicada
const published = registry && !process.argv.includes('--experimental')
const NAMES = globSync('*.vue', { cwd: join(here, 'vue') }).map((file) => basename(file, '.vue')).filter((name) => name !== 'FirstScreen' && !(published && EXPERIMENTAL(name))).sort()

function output() {
  if (!option('out')) throw new Error('Diga a pasta do ensaio: --out /caminho')
  const dir = resolve(option('out'))
  for (let at = dir; at !== dirname(at); at = dirname(at)) if (existsSync(join(at, 'pnpm-workspace.yaml'))) throw new Error(`${dir} está dentro do workspace ${at}`)
  mkdirSync(dir, { recursive: true })
  return dir
}
const out = output()

async function pack() {
  const folder = join(out, 'pacotes')
  rmSync(folder, { recursive: true, force: true })
  mkdirSync(folder)
  return Object.fromEntries(await Promise.all(PACKAGES.map(async (name) => {
    const cwd = join(repository, 'packages', name)
    const { code, output } = await run('corepack', ['pnpm', 'pack', '--pack-destination', folder], { cwd })
    if (code) throw new Error(output)
    return [`@syntelnet/${name}`, join(folder, `syntelnet-${name}-${json(join(cwd, 'package.json')).version}.tgz`)]
  })))
}

/** O projeto do tutorial e, ao lado, uma página que abre um exemplo de cada vez */
function files(side, dir) {
  const ext = side === 'vue' ? 'vue' : 'tsx'
  cpSync(join(here, 'project', side), dir, { recursive: true, filter: (file) => !file.endsWith('install.sh') })
  cpSync(join(here, side, `FirstScreen.${ext}`), join(dir, `src/FirstScreen.${ext}`))
  rmSync(join(dir, 'src/examples'), { recursive: true, force: true })
  mkdirSync(join(dir, 'src/examples'))
  for (const name of NAMES) cpSync(join(here, side, `${name}.${ext}`), join(dir, 'src/examples', `${name}.${ext}`))
  const page = readFileSync(join(dir, 'index.html'), 'utf8')
  writeFileSync(join(dir, 'exemplos.html'), page.replace(/\/src\/main\.\w+/, `/src/examples.${side === 'vue' ? 'js' : 'tsx'}`).replace('<body>', '<body><main style="padding: 2rem">').replace('</div>', '</div></main>').replace('<title>Novo projeto', '<title>Exemplos'))
  writeFileSync(join(dir, `src/examples.${side === 'vue' ? 'js' : 'tsx'}`), side === 'vue'
    ? "import { createApp, h } from 'vue'\nimport { genesi } from '@syntelnet/ui-vue'\nimport './app.css'\n\nconst pages = import.meta.glob('./examples/*.vue', { eager: true })\nconst page = pages[`./examples/${location.hash.slice(1)}.vue`].default\ncreateApp({ render: () => h('div', [h('h1', { class: 'sr-only' }, 'Exemplo'), h(page)]) }).use(genesi({})).mount('#app')\n"
    : "import type { ComponentType } from 'react'\nimport { createRoot } from 'react-dom/client'\nimport { GenesiProvider } from '@syntelnet/ui-react'\nimport './app.css'\n\nconst pages = import.meta.glob<{ default: ComponentType }>('./examples/*.tsx', { eager: true })\nconst Page = pages[`./examples/${location.hash.slice(1)}.tsx`].default\ncreateRoot(document.getElementById('app')!).render(<GenesiProvider><h1 className=\"sr-only\">Exemplo</h1><Page /></GenesiProvider>)\n")
  writeFileSync(join(dir, 'gallery.config.js'), "import base from './vite.config.js'\n\nexport default { ...base, build: { outDir: 'dist-exemplos', rollupOptions: { input: 'exemplos.html' }, chunkSizeWarningLimit: 5000 } }\n")
}

const npm = (args, dir) => run('npm', args, { cwd: dir, env: { npm_config_userconfig: '/dev/null', npm_config_cache: option('cache', join(out, 'npm-cache')), npm_config_audit: 'false', npm_config_fund: 'false', npm_config_update_notifier: 'false' } })

/** Os comandos do tutorial, letra por letra, com o que o npm serve hoje. Sempre numa pasta nova; devolve a do projeto */
async function follow(side) {
  const parent = mkdtempSync(join(out, `npm-${side}-`))
  const env = { npm_config_userconfig: '/dev/null', npm_config_cache: option('cache', join(out, 'npm-cache')), npm_config_audit: 'false', npm_config_fund: 'false', npm_config_update_notifier: 'false' }
  const done = await run('sh', ['-e', join(here, 'project', side, 'install.sh')], { cwd: parent, env })
  if (done.code) throw new Error(`${side}: os comandos do tutorial falham\n${done.output.trim().split('\n').slice(-12).join('\n')}`)
  const dir = join(parent, 'primeira-tela')
  // Só para os exemplos com ícone, que não fazem parte do tutorial
  const icons = await npm(['install', ICONS[side]], dir)
  if (icons.code) throw new Error(`${side}: ${icons.output.slice(0, 600)}`)
  return dir
}

async function install(side, dir, packages) {
  rmSync(dir, { recursive: true, force: true })
  mkdirSync(join(dir, 'src'), { recursive: true })
  const wanted = Object.entries(packages).filter(([name]) => name !== `@syntelnet/ui-${side === 'vue' ? 'react' : 'vue'}`).map(([name, file]) => [name, `file:${relative(dir, file)}`])
  // Do checkout, o escopo aponta para uma porta fechada: um pacote interno que falte derruba a instalação
  writeFileSync(join(dir, '.gitignore'), 'node_modules\ndist\n')
  writeFileSync(join(dir, '.npmrc'), '@syntelnet:registry=http://127.0.0.1:9/\n')
  const { 'chart.js': _, playwright: __, ...common } = versions.common
  const { '@tanstack/vue-table': _v, '@tanstack/react-table': _r, ...framework } = versions[side]
  save(join(dir, 'package.json'), {
    name: `primeira-tela-${side}`, private: true, type: 'module', scripts: { dev: 'vite', build: 'vite build' },
    dependencies: { ...Object.fromEntries(wanted), ...framework, ...versions.tw4, ...common, [ICONS[side]]: versions[`${side}-transitive`][ICONS[side]] },
    overrides: Object.fromEntries(wanted.map(([name]) => [name, `$${name}`])),
  })
  const done = await npm(['install', '--prefer-offline'], dir)
  if (done.code) throw new Error(`${side}: não instala\n${done.output.trim().split('\n').slice(0, 6).join('\n')}`)
}

async function compile(side, dir) {
  const jobs = [['npx', ['vite', 'build', '--logLevel', 'error']], ['npx', ['vite', 'build', '--logLevel', 'error', '--config', 'gallery.config.js']], ...(side === 'react' ? [['npx', ['tsc', '-p', '.']]] : [])]
  for (const [command, args] of jobs) {
    const { code, output } = await run(command, args, { cwd: dir })
    if (code) throw new Error(`${side}: ${args.join(' ')}\n${output.slice(0, 1500)}`)
  }
}

/** O erro comum do tutorial, provocado de verdade: a tabela pede uma biblioteca que o projeto não instalou */
async function missingLibrary(side, dir) {
  const library = `@tanstack/${side}-table`
  if (existsSync(join(dir, 'node_modules', library))) return `${library} já estava instalada: o erro não se reproduz`
  for (const path of ['data-table', 'inertia']) {
    writeFileSync(join(dir, `src/falta-${path}.js`), `import * as all from '@syntelnet/ui-${side}/${path}'\nconsole.log(all)\n`)
    // O Inertia em si fica de fora: o que se prova é que o adaptador dele também pede a tabela
    writeFileSync(join(dir, `falta-${path}.config.js`), `import base from './vite.config.js'\n\nexport default { ...base, build: { write: false, rollupOptions: { input: 'src/falta-${path}.js', external: [/^@inertiajs/] } } }\n`)
    const { code, output } = await run('npx', ['vite', 'build', '--logLevel', 'error', '--config', `falta-${path}.config.js`], { cwd: dir })
    rmSync(join(dir, `src/falta-${path}.js`))
    if (!code) return `${path}: compilou sem ${library}`
    if (!output.includes(library)) return `${path}: falhou por outro motivo: ${output.slice(0, 300)}`
    writeFileSync(join(dir, `falta-${path}.log`), output)
  }
  return ''
}

const until = async (job) => { for (let left = 40; left; left--) { if (await job()) return true; await new Promise((done) => setTimeout(done, 25)) } return false }
/** O erro comum de quem desenha: o nome da parte. Sem a conferência, a receita some em silêncio */
async function wrongPart(dir) {
  const { output } = await run('node', ['--input-type=module', '-e', "import { validateRecipes } from '@syntelnet/recipes/experimental-check'\nconsole.log(validateRecipes({ name: 'cartoes', recipes: { radioGroup: { itens: () => 'p-4' } } }).errors.join())"], { cwd: dir })
  return output.trim() === 'radioGroup.itens: não existe; você quis dizer "item"?' ? '' : output.trim().slice(0, 300)
}

const focused = (page) => page.evaluate(() => document.activeElement?.getAttribute('aria-label') || document.activeElement?.textContent?.trim() || document.activeElement?.id || document.activeElement?.tagName)
const audit = async (page) => {
  await page.evaluate(AXE)
  return (await page.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }))).violations.map((item) => `${item.id}: ${item.nodes[0].html.slice(0, 120)}`)
}

/** Cada passo do tutorial, só com o teclado, e o que ele promete na tela */
const FIRST = {
  'enviar vazio mostra o erro e leva ao campo': async (page) => {
    await page.getByLabel('Nome do projeto').focus()
    await page.keyboard.press('Enter')
    const field = page.getByLabel('Nome do projeto')
    await page.getByText('Escreva o nome do projeto.').waitFor()
    return (await field.getAttribute('aria-invalid')) === 'true' && (await field.evaluate((element) => document.getElementById(element.getAttribute('aria-describedby'))?.textContent.includes('Escreva o nome') && document.activeElement === element))
  },
  'preencher e enviar mostra o aviso': async (page) => {
    await page.getByLabel('Nome do projeto').focus()
    await page.keyboard.type('Portal de atendimento')
    await page.keyboard.press('Tab')
    await page.keyboard.press('ArrowUp')
    if (!(await until(() => page.getByRole('radio', { name: 'Só eu' }).isChecked()))) return 'a seta não trocou a escolha'
    await page.keyboard.press('Tab')
    await page.keyboard.press('Space')
    if (!(await until(() => page.getByRole('checkbox').isChecked()))) return 'o espaço não marcou a caixa'
    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')
    await page.getByRole('status').filter({ hasText: 'Portal de atendimento já aparece' }).waitFor()
    return (await page.getByLabel('Nome do projeto').inputValue()) === ''
  },
  'a janela prende o foco, fecha com Esc e devolve o foco': async (page) => {
    const opener = page.getByRole('button', { name: 'Descartar rascunho' })
    await opener.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'Descartar o rascunho?' }).or(page.getByRole('alertdialog', { name: 'Descartar o rascunho?' }))
    await dialog.waitFor()
    for (let step = 0; step < 5; step++) {
      await page.waitForFunction(() => document.activeElement?.closest('[role=dialog],[role=alertdialog]'))
      await page.keyboard.press('Tab')
    }
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    return page.waitForFunction(() => document.activeElement?.textContent.includes('Descartar rascunho')).then(() => true)
  },
  'confirmar apaga o que foi preenchido': async (page) => {
    await page.getByLabel('Nome do projeto').fill('Rascunho')
    await page.getByRole('button', { name: 'Descartar rascunho' }).click()
    const dialog = page.locator('[role=dialog],[role=alertdialog]')
    await dialog.getByRole('button', { name: 'Descartar rascunho' }).click()
    await dialog.waitFor({ state: 'hidden' })
    return (await page.getByLabel('Nome do projeto').inputValue()) === ''
  },
}

/** O comportamento que a ficha de cada peça descreve */
const PIECES = {
  Button: async (page) => {
    const save = page.getByRole('button', { name: 'Salvar alterações' })
    await save.click()
    return (await save.getAttribute('aria-busy')) === 'true' && (await page.getByRole('button', { name: 'Excluir rascunho' }).count()) === 1 && (await page.getByRole('link', { name: 'Conhecer os planos' }).getAttribute('href')) === '#planos'
  },
  Input: async (page) => {
    await page.keyboard.press('Tab')
    await page.keyboard.type('ana@exemplo.com')
    return (await page.getByLabel('E-mail').inputValue()) === 'ana@exemplo.com' && (await page.getByLabel('Apelido').evaluate((element) => element.offsetHeight)) === 56
  },
  FormField: async (page) => {
    const name = page.getByLabel('Nome do projeto')
    const help = () => name.evaluate((element) => document.getElementById(element.getAttribute('aria-describedby').split(' ')[0]).textContent.trim())
    const before = await help()
    await name.focus()
    await name.blur()
    await page.getByText('Escreva o nome do projeto.').waitFor()
    await page.getByLabel('Resumo').fill('Doze letras.')
    await page.getByText('12/120').waitFor()
    return before.startsWith('Aparece na lista') && (await help()).startsWith('Escreva')
  },
  Surface: async (page) => (await page.getByRole('heading', { name: 'Pedidos' }).locator('xpath=ancestor::header').evaluate((element) => getComputedStyle(element).backdropFilter)).includes('blur'),
  Checkbox: async (page) => {
    const all = page.getByRole('checkbox', { name: 'Todos os relatórios' })
    const state = () => all.evaluate((element) => (element.indeterminate || element.getAttribute('aria-checked') === 'mixed' ? 'parcial' : element.checked || element.getAttribute('aria-checked') === 'true' ? 'marcada' : 'desmarcada'))
    const before = await state()
    await all.focus()
    await page.keyboard.press('Space')
    return before === 'parcial' && (await until(async () => (await state()) === 'marcada')) && (await page.getByRole('checkbox', { name: 'Prazos do mês' }).isChecked())
  },
  RadioGroup: async (page) => {
    await page.keyboard.press('Tab')
    const start = await page.getByRole('radio', { name: 'Minha equipe' }).isChecked()
    await page.keyboard.press('ArrowDown')
    return start && until(() => page.getByRole('radio', { name: 'Toda a organização' }).isChecked())
  },
  OptionCard: async (page) => {
    const card = (name) => page.locator('label', { hasText: name })
    const border = (name) => card(name).evaluate((element) => getComputedStyle(element).borderTopColor)
    await page.keyboard.press('Tab')
    await page.keyboard.press('ArrowUp')
    if (!(await until(() => page.getByRole('radio', { name: 'Individual' }).isChecked()))) return 'a seta não trocou o cartão'
    // O cartão inteiro responde ao clique, e só o escolhido tem o contorno da cor principal
    await card('Equipe').click({ position: { x: 6, y: 6 } })
    if (!(await until(() => page.getByRole('radio', { name: 'Equipe' }).isChecked()))) return 'clicar no cartão não escolheu'
    return (await until(async () => (await border('Equipe')) !== (await border('Individual')))) && (await page.getByRole('radio', { name: 'Organização' }).isDisabled())
  },
  Switch: async (page) => {
    await page.keyboard.press('Tab')
    await page.keyboard.press('Space')
    await page.getByText('O formulário mostra que as inscrições acabaram.').waitFor()
    return true
  },
  Dialog: async (page) => {
    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'Pauta da reunião' })
    await dialog.waitFor()
    await page.waitForFunction(() => document.activeElement?.closest('[role=dialog]'))
    const violations = await audit(page)
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    return violations.length ? `com a janela aberta: ${violations.join('; ')}` : page.waitForFunction(() => document.activeElement?.textContent.includes('Ver a pauta')).then(() => true)
  },
}

async function use(side, dir, browser) {
  const results = []
  const step = async (page, name, job) => {
    page.problems.length = 0
    let found
    try { found = await job(page) } catch (error) { found = error.message.split('\n')[0] }
    const failed = found !== true ? found || `o foco ficou em "${await focused(page)}"` : page.problems.join(' | ')
    results.push(`${failed ? '✗' : '✓'} ${side}: ${name}${failed ? `: ${failed}` : ''}`)
  }
  const open = async (url, dark) => {
    const page = await browser.newPage({ viewport: { width: 1024, height: 800 }, reducedMotion: 'reduce' })
    page.setDefaultTimeout(8000)
    page.problems = []
    page.on('console', (message) => ['error', 'warning'].includes(message.type()) && page.problems.push(message.text().slice(0, 200)))
    page.on('pageerror', (error) => page.problems.push(String(error).slice(0, 200)))
    await page.goto(url)
    await page.locator('h1').waitFor({ state: 'attached' })
    if (dark) await page.evaluate(() => document.documentElement.classList.add('dark'))
    return page
  }
  const [site, gallery] = await Promise.all([serve(join(dir, 'dist')), serve(join(dir, 'dist-exemplos'))])
  const first = await open(site.url)
  for (const [name, job] of Object.entries(FIRST)) await step(first, `primeira tela, ${name}`, job)
  await first.screenshot({ path: join(out, `primeira-tela-${side}${registry ? '-npm' : ''}.png`) })
  await Promise.all([site.url, ...NAMES.map((name) => `${gallery.url}/exemplos.html#${name}`)].map(async (url, at) => {
    const name = at ? NAMES[at - 1] : 'primeira tela'
    if (at) { const page = await open(url); await step(page, `${name}, comportamento`, PIECES[name]); await page.close() }
    for (const dark of [false, true]) { const page = await open(url, dark); await step(page, `${name}, acessibilidade no ${dark ? 'escuro' : 'claro'}`, async () => (await audit(page)).join('; ') || true); await page.close() }
  }))
  site.close(); gallery.close()
  return results
}

const sides = option('only') ? [option('only')] : ['vue', 'react']
const missing = NAMES.filter((name) => !PIECES[name])
if (missing.length) throw new Error(`exemplo sem conferência de comportamento: ${missing.join(', ')}`)
const packages = registry || process.argv.includes('--no-install') ? {} : await pack()
const browser = await chromium.launch()
const lines = (await Promise.all(sides.map(async (side) => {
  let dir = join(out, side)
  try {
    if (registry) dir = await follow(side)
    else if (!process.argv.includes('--no-install')) await install(side, dir, packages)
    files(side, dir)
    await compile(side, dir)
    const wrong = await missingLibrary(side, dir)
    const part = published ? '' : await wrongPart(dir)
    const { version } = json(join(dir, `node_modules/@syntelnet/ui-${side}/package.json`))
    return [`✓ ${side}: instalado (${version}${registry ? ', do npm' : ', deste checkout'}) e compilado${side === 'react' ? ', com os tipos' : ''}`, `${wrong ? '✗' : '✓'} ${side}: sem a biblioteca da tabela, o build acusa${wrong ? `: ${wrong}` : ''}`, ...(published ? [] : [`${part ? '✗' : '✓'} ${side}: nome de parte errado é acusado, com o certo${part ? `: ${part}` : ''}`]), ...(await use(side, dir, browser))]
  } catch (error) { return [`✗ ${error.message}`] }
}))).flat()
await browser.close()
console.log(lines.join('\n'))
const failed = lines.filter((line) => line.startsWith('✗')).length
console.log(failed ? `${failed} de ${lines.length} falharam` : `${lines.length} conferências, nenhuma falha`)
process.exitCode = failed ? 1 : 0
