/**
 * Os exemplos da documentação num projeto de fora: o do tutorial, arquivo por arquivo, e o do design system em pacote próprio.
 *   node examples/check.mjs --out ~/ensaio                 instala, compila, confere os tipos e usa pelo teclado
 *   node examples/check.mjs --out ~/ensaio --registry      o mesmo, com as versões publicadas no npm, como quem começa hoje
 *   … --no-install    reaproveita a instalação; … --only vue
 *   … --packages ~/genesi-pacotes    os tarballs de distribution/pack.mjs, em vez de empacotar este checkout
 *   … --record        grava o resultado em examples/evidence.json: é o que deixa a documentação dizer "testado fora". Pede os dois lados
 * Sempre grava o mesmo em <pasta>/evidencia.json.
 * Antes, sem --registry nem --packages: corepack pnpm build
 */
import { cpSync, existsSync, globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, join, relative } from 'node:path'
import { tarballs } from '../distribution/pack.mjs'
import { integrity, json, npmEnv, option, output, packagesFor, repository, run, save, sha256 } from '../tools/lib.mjs'
import { serve } from '../tools/serve.mjs'
import { FIRST, until, useFirstScreen } from './first-screen.mjs'

const here = import.meta.dirname
const need = createRequire(join(repository, 'apps/docs/package.json'))
const { chromium } = need('playwright')
const AXE = readFileSync(need.resolve('axe-core/axe.min.js'), 'utf8')
const versions = json(join(repository, 'tools/versions.json'))
const registry = process.argv.includes('--registry')
const ICONS = { vue: '@lucide/vue', react: 'lucide-react' }
const NAMES = globSync('*.vue', { cwd: join(here, 'vue') }).map((file) => basename(file, '.vue')).filter((name) => name !== 'FirstScreen').sort()

const out = output()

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
    ? "import { createApp, h } from 'vue'\nimport { genesi } from '@genesi/vue'\nimport './app.css'\n\nconst pages = import.meta.glob('./examples/*.vue', { eager: true })\nconst page = pages[`./examples/${location.hash.slice(1)}.vue`].default\ncreateApp({ render: () => h('div', [h('h1', { class: 'sr-only' }, 'Exemplo'), h(page)]) }).use(genesi({})).mount('#app')\n"
    : "import type { ComponentType } from 'react'\nimport { createRoot } from 'react-dom/client'\nimport { GenesiProvider } from '@genesi/react'\nimport './app.css'\n\nconst pages = import.meta.glob<{ default: ComponentType }>('./examples/*.tsx', { eager: true })\nconst Page = pages[`./examples/${location.hash.slice(1)}.tsx`].default\ncreateRoot(document.getElementById('app')!).render(<GenesiProvider><h1 className=\"sr-only\">Exemplo</h1><Page /></GenesiProvider>)\n")
  writeFileSync(join(dir, 'gallery.config.js'), "import base from './vite.config.js'\n\nexport default { ...base, build: { outDir: 'dist-exemplos', rollupOptions: { input: 'exemplos.html' }, chunkSizeWarningLimit: 5000 } }\n")
}

const npm = (args, dir) => run('npm', args, { cwd: dir, env: npmEnv(out) })

/** Os comandos do tutorial, letra por letra, com o que o npm serve hoje. Sempre numa pasta nova; devolve a do projeto */
async function follow(side) {
  const parent = mkdtempSync(join(out, `npm-${side}-`))
  const done = await run('sh', ['-e', join(here, 'project', side, 'install.sh')], { cwd: parent, env: npmEnv(out) })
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
  const wanted = packagesFor(side).map((name) => [name, `file:${relative(dir, packages[name])}`])
  // Do checkout, o escopo aponta para uma porta fechada: um pacote interno que falte derruba a instalação
  writeFileSync(join(dir, '.gitignore'), 'node_modules\ndist\n')
  writeFileSync(join(dir, '.npmrc'), '@genesi:registry=http://127.0.0.1:9/\n')
  const { 'chart.js': _, playwright: __, ...common } = versions.common
  const { '@tanstack/vue-table': _v, '@tanstack/react-table': _r, ...framework } = versions[side]
  save(join(dir, 'package.json'), {
    name: `primeira-tela-${side}`, private: true, type: 'module', scripts: { dev: 'vite', build: 'vite build' },
    dependencies: { ...Object.fromEntries(wanted), ...framework, ...versions.tw4, ...common, [ICONS[side]]: versions[`${side}-transitive`][ICONS[side]] },
  })
  const done = await npm(['install', '--prefer-offline'], dir)
  if (done.code) throw new Error(`${side}: não instala\n${done.output.trim().split('\n').slice(0, 6).join('\n')}`)
}

/** Os tipos, no modo estrito: o que existe passa, e a propriedade inventada precisa ser acusada */
async function typecheck(side, dir) {
  const [command, file, wrong] = side === 'react'
    ? ['tsc', 'src/errado.tsx', "import { Button } from '@genesi/react/button'\nexport const Wrong = () => <Button naoExiste=\"x\">x</Button>\n"]
    : ['vue-tsc', 'src/errado.vue', "<script setup lang=\"ts\">\nimport { Button } from '@genesi/vue/button'\n</script>\n<template><Button :loading=\"{ a: 1 }\">x</Button></template>\n"]
  if (side === 'vue') save(join(dir, 'tsconfig.json'), { compilerOptions: { target: 'ES2022', module: 'ESNext', moduleResolution: 'Bundler', lib: ['ES2022', 'DOM', 'DOM.Iterable'], strict: true, noEmit: true, allowJs: true, types: ['vite/client'] }, include: ['src'] })
  const check = () => run('npx', [command, '-p', '.'], { cwd: dir })
  const clean = await check()
  if (clean.code) throw new Error(`${side}: os tipos não fecham\n${clean.output.slice(0, 1500)}`)
  writeFileSync(join(dir, file), wrong)
  const caught = await check()
  rmSync(join(dir, file))
  if (!caught.code || !caught.output.includes('rrado')) throw new Error(`${side}: os tipos não acusam o que não existe`)
}

async function compile(side, dir) {
  for (const more of [[], ['--config', 'gallery.config.js']]) {
    const { code, output } = await run('npx', ['vite', 'build', '--logLevel', 'error', ...more], { cwd: dir })
    if (code) throw new Error(`${side}: vite build\n${output.slice(0, 1500)}`)
  }
  await typecheck(side, dir)
}

/** O erro comum do tutorial, provocado de verdade: a tabela pede uma biblioteca que o projeto não instalou */
async function missingLibrary(side, dir) {
  const library = `@tanstack/${side}-table`
  if (existsSync(join(dir, 'node_modules', library))) return `${library} já estava instalada: o erro não se reproduz`
  for (const path of ['data-table', 'inertia']) {
    writeFileSync(join(dir, `src/falta-${path}.js`), `import * as all from '@genesi/${side}/${path}'\nconsole.log(all)\n`)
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

/** O erro comum de quem desenha: o nome da parte. Sem a conferência, a receita some em silêncio */
async function wrongPart(dir) {
  const { output } = await run('node', ['--input-type=module', '-e', "import { validateRecipes } from '@genesi/recipes/check'\nconsole.log(validateRecipes({ recipes: { radioGroup: { itens: () => 'p-4' } } }).errors.join())"], { cwd: dir })
  return output.trim() === 'radioGroup.itens: não existe; você quis dizer "item"?' ? '' : output.trim().slice(0, 300)
}

/** Passa a página para o escuro. Com movimento reduzido a transição ainda dura um instante: lê depois dela */
const darken = async () => {
  document.documentElement.dataset.genesiMode = 'dark'
  await new Promise((done) => setTimeout(done, 100))
}

const focused = (page) => page.evaluate(() => document.activeElement?.getAttribute('aria-label') || document.activeElement?.textContent?.trim() || document.activeElement?.id || document.activeElement?.tagName)
const audit = async (page) => {
  await page.evaluate(AXE)
  return (await page.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }))).violations.map((item) => `${item.id}: ${item.nodes[0].html.slice(0, 120)}`)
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
  Textarea: async (page) => {
    await page.keyboard.press('Tab')
    await page.keyboard.type('Portaria')
    await page.keyboard.press('Enter')
    await page.keyboard.type('dos fundos')
    await page.getByText('19/200').waitFor()
    return (await page.getByLabel('Observações').inputValue()) === 'Portaria\ndos fundos'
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

/** O modelo de design system em pacote próprio (design-system/): instala, testa e empacota como quem o mantém. Devolve o tarball */
async function designSystem() {
  const dir = join(out, 'design-system')
  rmSync(dir, { recursive: true, force: true })
  cpSync(join(here, 'design-system'), dir, { recursive: true, filter: (file) => !/\/(?:node_modules|dist)$/.test(file) })
  const manifest = json(join(dir, 'package.json'))
  const { version } = json(join(repository, 'packages/recipes/package.json'))
  const local = Object.fromEntries(Object.keys(manifest.devDependencies).map((name) => [name, `file:${relative(dir, packages[name])}`]))
  save(join(dir, 'package.json'), { ...manifest, peerDependencies: { '@genesi/recipes': version }, devDependencies: local })
  writeFileSync(join(dir, '.npmrc'), '@genesi:registry=http://127.0.0.1:9/\n')
  for (const args of [['install', '--prefer-offline'], ['test'], ['pack']]) {
    const done = await npm(args, dir)
    if (done.code) throw new Error(`design system, npm ${args[0]}: ${done.output.trim().split('\n').slice(-12).join('\n')}`)
  }
  return join(dir, `exemplo-design-system-${manifest.version}.tgz`)
}

/** Um projeto que instala esse design system: os valores e a forma chegam às peças, na página e na janela, nos dois modos */
async function design(side, browser) {
  const dir = join(out, `com-design-system-${side}`)
  await install(side, dir, packages)
  files(side, dir)
  const manifest = json(join(dir, 'package.json'))
  save(join(dir, 'package.json'), { ...manifest, dependencies: { ...manifest.dependencies, '@exemplo/design-system': `file:${relative(dir, system)}` } })
  const added = await npm(['install', '--prefer-offline'], dir)
  if (added.code) throw new Error(`${side}: o design system não instala\n${added.output.slice(0, 600)}`)
  const edit = (file, change) => writeFileSync(join(dir, file), change(readFileSync(join(dir, file), 'utf8')))
  edit('index.html', (text) => text.replace('data-genesi-scope="neutral"', 'data-genesi-scope="mar"'))
  edit('src/app.css', (text) => `${text}@import '@exemplo/design-system/styles.css';\n`)
  const imports = `import { GenesiScope } from '@genesi/${side}/scope'\nimport { mar } from '@exemplo/design-system'\n`
  edit(side === 'vue' ? 'src/main.js' : 'src/main.tsx', (text) => imports + (side === 'vue' ? text.replace("{ createApp }", '{ createApp, h }').replace('createApp(FirstScreen)', 'createApp({ render: () => h(GenesiScope, { identity: mar }, () => h(FirstScreen)) })') : text.replace('<FirstScreen />', '<GenesiScope identity={mar}><FirstScreen /></GenesiScope>')))
  for (const command of [['vite', 'build', '--logLevel', 'error'], ...(side === 'react' ? [['tsc', '-p', '.']] : [])]) {
    const { code, output: said } = await run('npx', command, { cwd: dir })
    if (code) throw new Error(`${side}, com o design system: ${command[0]}\n${said.slice(0, 900)}`)
  }
  const copies = Object.keys(json(join(dir, 'package-lock.json')).packages).filter((path) => path.endsWith('node_modules/@genesi/recipes'))
  const { url, close } = await serve(join(dir, 'dist'))
  const { problems } = await useFirstScreen(browser, url)
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  await page.goto(url)
  const read = () => page.evaluate(() => {
    const style = (element) => getComputedStyle(element)
    const button = [...document.querySelectorAll('button')].find((item) => item.textContent.trim() === 'Criar projeto')
    const card = [...document.querySelectorAll('label')].find((item) => item.textContent.includes('Só eu')).closest('.rounded-control')
    return [style(button).backgroundColor, style(button).borderRadius, style(button).fontFamily.split(',')[0], card ? style(card).borderTopWidth : 'sem cartão']
  })
  const light = await read()
  await page.getByRole('button', { name: 'Descartar rascunho' }).click()
  const window_ = await page.getByRole('alertdialog').or(page.getByRole('dialog')).evaluate((element) => getComputedStyle(element).fontFamily.split(',')[0])
  // Só no <html>, como faz useTheme: o GenesiScope sem mode acompanha
  await page.evaluate(darken)
  const [dark] = await read()
  await page.close()
  close()
  const wrong = JSON.stringify([...light, window_, dark]) === JSON.stringify(['rgb(11, 85, 99)', '8px', 'Georgia', '1px', 'Georgia', 'rgb(143, 211, 224)']) ? [] : [`na tela: ${JSON.stringify([...light, window_, dark])}`]
  const failed = [...problems, ...wrong, ...(copies.length === 1 ? [] : [`${copies.length} cópias das receitas`])]
  return [`${failed.length ? '✗' : '✓'} ${side}: com o design system em pacote próprio, valores e forma na tela, na janela e no escuro${failed.length ? `: ${failed.join(' | ')}` : ''}`]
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
    if (dark) await page.evaluate(darken)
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
const packages = registry || process.argv.includes('--no-install') ? {} : await tarballs(out)
const system = Object.keys(packages).length ? await designSystem() : ''
const browser = await chromium.launch()
const lines = (await Promise.all(sides.map(async (side) => {
  let dir = join(out, side)
  try {
    if (registry) dir = await follow(side)
    else if (!process.argv.includes('--no-install')) await install(side, dir, packages)
    files(side, dir)
    await compile(side, dir)
    const wrong = await missingLibrary(side, dir)
    const part = await wrongPart(dir)
    const { version } = json(join(dir, `node_modules/@genesi/${side}/package.json`))
    return [`✓ ${side}: instalado (${version}${registry ? ', do npm' : ', deste checkout'}) e compilado, com os tipos`, `${wrong ? '✗' : '✓'} ${side}: sem a biblioteca da tabela, o build acusa${wrong ? `: ${wrong}` : ''}`, `${part ? '✗' : '✓'} ${side}: nome de parte errado é acusado, com o certo${part ? `: ${part}` : ''}`, ...(await use(side, dir, browser)), ...(system ? await design(side, browser) : [])]
  } catch (error) { return [`✗ ${error.message}`] }
}))).flat()
const version = browser.version()
await browser.close()
console.log(lines.join('\n'))

/** Cada exemplo com o resumo do código que rodou: mudou o arquivo, a prova deixa de valer para ele */
const names = ['FirstScreen', ...NAMES]
/** A versão que foi instalada: a do tarball */
const versionOf = async (file) => JSON.parse((await run('tar', ['-xzOf', file, 'package/package.json'])).output).version
const git = async (...args) => (await run('git', args, { cwd: repository })).output.trim()
const resultOf = (name, side) => {
  const own = lines.filter((line) => line.slice(2).startsWith(`${side}: ${name === 'FirstScreen' ? 'primeira tela' : name}, `))
  return { source: sha256(join(here, side, `${name}.${side === 'vue' ? 'vue' : 'tsx'}`)), checks: own.length, passed: own.length > 0 && own.every((line) => line.startsWith('✓')) }
}
const evidence = {
  schema: 1, origin: registry ? 'npm' : 'checkout', revision: await git('rev-parse', 'HEAD'), changes: Boolean(await git('status', '--porcelain', '--', 'packages', 'examples/vue', 'examples/react', 'examples/project')),
  date: new Date().toISOString(), command: `node examples/check.mjs${registry ? ' --registry' : option('packages') ? ' --packages <pacotes>' : ''}`, environment: { node: process.version, system: `${process.platform} ${process.arch}`, chromium: version },
  packages: Object.fromEntries(await Promise.all(Object.entries(packages).map(async ([name, file]) => [name, { version: await versionOf(file), integrity: integrity(file) }]))),
  examples: Object.fromEntries(names.map((name) => [name, Object.fromEntries(sides.map((side) => [side, resultOf(name, side)]))])),
}
save(join(out, 'evidencia.json'), evidence)
if (process.argv.includes('--record')) {
  if (sides.length < 2 || !Object.keys(packages).length) throw new Error('--record pede os dois lados e os pacotes montados agora: sem --only, --registry nem --no-install')
  save(join(here, 'evidence.json'), evidence)
}
const failed = lines.filter((line) => line.startsWith('✗')).length
console.log(failed ? `${failed} de ${lines.length} falharam` : `${lines.length} conferências, nenhuma falha`)
process.exitCode = failed ? 1 : 0
