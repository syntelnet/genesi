// Duas instalações, fora do repositório: a neutra, que precisa funcionar sem nada de marca, e a de hoje, que precisa manter a
// dela. A mesma conferência lê as duas, e uma terceira, com uma marca fictícia plantada, prova que ela enxerga.
//   corepack pnpm build && node distribution/check.mjs --out ~/ensaio
//   … --again         só lê de novo o que já está montado, sem empacotar nem instalar
//   … --serve vue-tw4    só abre um dos projetos já montados (legado-vue, legado-react e os quatro neutros)
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { output as folder } from '../experiments/identity/install.mjs'
import { serve } from '../reference/contract.mjs'
import { PACKAGES as PUBLISHED, json, option, run, save } from '../reference/lib.mjs'
import { assemble, pack } from './build.mjs'
import { NAMES, repository } from './neutral.mjs'
import { STATIC, VISIBLE, brand, contaminate } from './plants.mjs'
import * as rules from './rules.mjs'

const out = folder()
const versions = json(join(repository, 'reference/versions.json'))
const consumers = join(import.meta.dirname, 'consumers')
const env = { npm_config_userconfig: '/dev/null', npm_config_cache: option('cache', join(out, 'npm-cache')), npm_config_audit: 'false', npm_config_fund: 'false', npm_config_update_notifier: 'false' }
let failures = 0
const report = (title, problems) => { failures += problems.length ? 1 : 0; console.log(problems.length ? `✗ ${title}\n    ${problems.slice(0, 12).join('\n    ')}` : `✓ ${title}`) }
const pool = async (size, jobs) => { const queue = [...jobs]; await Promise.all(Array.from({ length: size }, async () => { for (let job = queue.shift(); job; job = queue.shift()) await job() })) }

/** Os seis projetos, mais dois contaminados. `root` é o único pacote que o projeto pede */
const PROJECTS = {
  ...Object.fromEntries(['vue-tw3', 'vue-tw4', 'react-tw3', 'react-tw4'].map((name) => [name, { source: 'neutral', adapter: name.split('-')[0], tailwind: name.split('-')[1] }])),
  'legado-vue': { source: 'legacy', adapter: 'vue', tailwind: 'tw4' },
  'legado-react': { source: 'legacy', adapter: 'react', tailwind: 'tw4' },
  'plantado-vue': { source: 'planted', adapter: 'vue', tailwind: 'tw4' },
  'plantado-react': { source: 'planted', adapter: 'react', tailwind: 'tw4' },
}
const rootOf = ({ source, adapter }) => (source === 'legacy' ? `@syntelnet/ui-${adapter}` : NAMES[adapter])

async function legacy(to) {
  mkdirSync(to, { recursive: true })
  return Object.fromEntries(await Promise.all(PUBLISHED.map(async (name) => {
    const cwd = join(repository, 'packages', name)
    const { code, output } = await run('corepack', ['pnpm', 'pack', '--pack-destination', to], { cwd })
    if (code) throw new Error(output)
    return [`@syntelnet/${name}`, join(to, `syntelnet-${name}-${json(join(cwd, 'package.json')).version}.tgz`)]
  })))
}
async function open(files, to) {
  return Object.fromEntries(await Promise.all(Object.entries(NAMES).map(async ([kind, name]) => {
    const dir = join(to, kind)
    rmSync(dir, { recursive: true, force: true })
    mkdirSync(dir, { recursive: true })
    const { code, output } = await run('tar', ['-xzf', files[name], '-C', dir, '--strip-components', '1'])
    if (code) throw new Error(output)
    return [kind, dir]
  })))
}

async function install(name, files) {
  const project = PROJECTS[name]
  const { adapter, tailwind, source } = project
  const [dir, root] = [join(out, name), rootOf(project)]
  rmSync(dir, { recursive: true, force: true })
  cpSync(join(consumers, source === 'legacy' ? `legacy-${adapter}` : adapter), dir, { recursive: true })
  cpSync(join(consumers, 'shared/data.js'), join(dir, 'src/data.js'))
  cpSync(join(consumers, `shared/tailwind-${tailwind}.js`), join(dir, 'tailwind.js'))
  writeFileSync(join(dir, 'src/app.css'), readFileSync(join(consumers, `shared/app-${tailwind}.css`), 'utf8').replaceAll('@framework/vue', root))
  // Os escopos internos apontam para uma porta fechada: um pacote deles que falte no tarball derruba a instalação
  writeFileSync(join(dir, '.npmrc'), ['@syntelnet', '@framework', '@exemplo'].map((scope) => `${scope}:registry=http://127.0.0.1:9/\n`).join(''))
  const file = (id) => `file:${relative(dir, files[id])}`
  const others = Object.keys(files).filter((id) => id !== root && !(id.includes('vue') || id.includes('react')))
  save(join(dir, 'package.json'), {
    name: `consumidor-${name}`, private: true, type: 'module',
    // O projeto pede um pacote só. O resto vem porque ele pede
    dependencies: { [root]: file(root), ...versions[adapter], ...versions[tailwind], ...versions.common },
    overrides: { ...Object.fromEntries(others.map((id) => [id, file(id)])), ...versions[`${adapter}-transitive`], ...versions.transitive },
  })
  for (const [command, args] of [['npm', ['install', '--prefer-offline']], ['npx', ['vite', 'build', '--logLevel', 'error']], ...(adapter === 'react' ? [['npx', ['tsc', '-p', '.']]] : [])]) {
    const done = await run(command, args, { cwd: dir, env })
    if (done.code) throw new Error(`${name}, ${command} ${args[0]}: ${done.output.trim().split('\n').slice(0, 8).join('\n    ')}`)
  }
  return dir
}

/** Lê a tela pronta. Nenhuma regra conhece a marca pelo nome: só o que não deveria estar ali */
const look = (page) => page.evaluate(() => {
  const found = []
  const seen = (element) => { const box = element.getBoundingClientRect(); return box.width > 0 && box.height > 0 && getComputedStyle(element).visibility !== 'hidden' }
  const words = (element) => [...element.childNodes].map((node) => (node.nodeType === 3 ? node.data : node.nodeType === 1 && !node.classList.contains('sr-only') && seen(node) ? words(node) : '')).join('').trim()
  for (const element of document.querySelectorAll('body *')) {
    if (!seen(element)) continue
    const name = `<${element.tagName.toLowerCase()}>`
    if (/^(IMG|PICTURE|VIDEO|AUDIO|IFRAME|OBJECT|EMBED|CANVAS)$/.test(element.tagName)) found.push(`tela: ${name} sem ninguém pedir`)
    // Ícone de comando é da biblioteca de ícones; qualquer outro desenho é símbolo
    if (element.tagName === 'svg' && !element.classList.contains('lucide')) found.push('tela: desenho que não é ícone')
    if (element.tagName === 'A' && new URL(element.href, location.href).origin !== location.origin) found.push(`tela: link para ${new URL(element.href).host}`)
    if (element.tagName === 'A' && !words(element) && !element.querySelector('svg, img')) found.push('tela: link sem nada à vista')
    if (/^(FOOTER|ASIDE|SECTION)$/.test(element.tagName) && !words(element) && !element.querySelector('svg, img')) found.push(`tela: ${name} vazio`)
    for (const part of [undefined, '::before', '::after']) {
      const style = getComputedStyle(element, part)
      if (style.backgroundImage !== 'none' && !element.matches('select, input')) found.push(`tela: ${name}${part ?? ''} com imagem de fundo`)
      if (part && !/^(none|normal|""|counter)/.test(style.content)) found.push(`tela: ${name}${part} escreve ${style.content}`)
    }
  }
  const [main, footer] = [document.querySelector('main'), document.querySelector('body footer')]
  const reserved = parseFloat(getComputedStyle(main).paddingBottom)
  if (document.querySelector('header') && !footer && reserved) found.push(`tela: ${reserved} px guardados no fim, sem rodapé`)
  if (document.fonts.size) found.push(`tela: ${document.fonts.size} fontes declaradas`)
  return [...new Set(found)]
})

const browsers = {}
async function chrome(app) {
  browsers.main ??= createRequire(join(app, 'package.json'))('playwright').chromium.launch()
  return browsers.main
}
const axe = createRequire(join(repository, 'apps/docs/package.json')).resolve('axe-core/axe.min.js')

async function visit(name, url, run_, options = {}) {
  const browser = await chrome(join(out, name))
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', locale: 'pt-BR', ...options })
  page.setDefaultTimeout(8000)
  const asked = []
  const broken = []
  await page.route((address) => address.origin !== new URL(url).origin, (route) => route.abort())
  page.on('request', (request) => { if (!/^(data|blob):/.test(request.url())) asked.push({ url: request.url(), type: request.resourceType() }) })
  page.on('pageerror', (error) => broken.push(`erro na página: ${error.message.split('\n')[0]}`))
  try {
    await page.goto(url)
    await page.locator('h1').waitFor()
    await page.evaluate(() => document.fonts.ready)
    const problems = (await run_(page)) ?? []
    return { problems: [...broken, ...problems], asked: network(asked, new URL(url).origin) }
  } finally { await page.close() }
}
/** Só a página, o código e o CSS do próprio projeto */
const network = (asked, origin) => [...new Set(asked.filter(({ url, type }) => new URL(url).origin !== origin || !['document', 'script', 'stylesheet'].includes(type)).map(({ url, type }) => `rede: ${type} em ${new URL(url).origin === origin ? new URL(url).pathname.replace(/-[\w-]{8}(?=\.\w+$)/, '') : new URL(url).host}`))]

const box = (page, selector) => page.locator(selector).first().boundingBox()
const equal = (title, found, expected) => (JSON.stringify(found) === JSON.stringify(expected) ? [] : [`${title}: ${JSON.stringify(found)}, e o esperado é ${JSON.stringify(expected)}`])
const violations = async (page) => {
  await page.addScriptTag({ path: axe })
  return (await page.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa', 'best-practice'] })).violations.map((item) => `acessibilidade: ${item.id} em ${item.nodes[0].target}`)))
}
const collapse = (page) => page.locator('aside > button').click()
const seen = (page, selector) => page.locator(selector).filter({ visible: true }).count()

/** O que a instalação neutra precisa fazer, cena por cena */
const NEUTRAL = {
  'casca sem nada': ['cena=casca', async (page) => [
    ...(await look(page)), ...(await violations(page)),
    ...equal('o título começa na margem', (await box(page, 'h1')).x, 32),
    ...(await collapse(page), await look(page)).map((line) => `minimizado: ${line}`),
    ...equal('minimizado, o conteúdo começa depois do menu', (await box(page, 'main')).x, 64),
  ]],
  'casca com tudo': ['cena=casca&cheia', async (page) => {
    const [footer, mark] = [await box(page, 'footer'), await box(page, '[data-brand]')]
    const wide = await page.locator('[data-logo]').filter({ visible: true }).textContent()
    const problems = [...(await look(page)), ...(await violations(page)), ...equal('a assinatura vai até a margem direita', Math.round(footer.x + footer.width - mark.x - mark.width), 32), ...equal('o rodapé diz', await page.locator('footer').innerText().then((text) => text.replace(/\s+/g, ' ')), 'Acme Co. Feito pela Acme')]
    await collapse(page)
    return [...problems, ...(await violations(page)), ...equal('logotipo aberto e minimizado', [wide, await page.locator('[data-logo]').filter({ visible: true }).textContent()], ['Acme', 'A'])]
  }],
  'lista de ponta a ponta': ['cena=lista', async (page) => [...(await look(page)), ...equal('sem rodapé, a lista vai até o fim da janela', await page.locator('main > div').evaluate((element) => element.getBoundingClientRect().bottom), 800)]],
  'lista com rodapé': ['cena=lista&cheia', async (page) => equal('a lista para no rodapé', await page.locator('main > div').evaluate((element) => element.getBoundingClientRect().bottom), 760)],
  'entrada sem nada': ['cena=entrada', async (page) => [...(await look(page)), ...(await violations(page)), ...equal('o título fica à esquerda', await page.locator('h1').evaluate((element) => getComputedStyle(element).textAlign), 'start')]],
  'entrada com tudo': ['cena=entrada&cheia', async (page) => [...(await look(page)), ...(await violations(page)), ...equal('logotipo e assinatura', [await seen(page, '[data-logo]'), await seen(page, 'footer [data-brand]')], [1, 1])]],
  'celular sem logotipo': ['cena=casca', async (page) => {
    await page.locator('header button').click()
    const title = page.getByRole('dialog').locator('h2')
    return [...equal('o painel mostra o título dele', await title.evaluate((element) => [element.textContent, element.getBoundingClientRect().height]), ['Menu', 80]), ...(await look(page)), ...(await violations(page))]
  }, { viewport: { width: 390, height: 800 } }],
  'celular com logotipo': ['cena=casca&cheia', async (page) => {
    await page.locator('header button').click()
    return [...equal('o logotipo no painel', await page.getByRole('dialog').locator('[data-logo]').textContent(), 'Acme'), ...(await violations(page))]
  }, { viewport: { width: 390, height: 800 } }],
  'impressão': ['cena=casca&cheia', async (page) => {
    const problems = []
    const paper = []
    for (const address of [page.url(), page.url().replace('&cheia', '')]) {
      await page.goto(address)
      await page.emulateMedia({ media: 'print' })
      problems.push(...(await look(page)), ...equal('no papel, sem menu, rodapé, logotipo nem assinatura', [await seen(page, 'aside'), await seen(page, 'footer'), await seen(page, '[data-logo]'), await seen(page, '[data-brand]')], [0, 0, 0, 0]))
      paper.push(await box(page, 'h1'), await box(page, '[data-content]'), await page.locator('main').evaluate((element) => getComputedStyle(element).padding))
      await page.emulateMedia({ media: 'screen' })
    }
    return [...problems, ...equal('a folha é a mesma com e sem marca', paper.slice(0, 3), paper.slice(3)), ...equal('sem margem guardada', [paper[1].x, paper[2]], [0, '0px'])]
  }],
  'peças': ['cena=pecas', async (page) => {
    const button = page.getByRole('button', { name: 'Abrir' })
    const style = () => button.evaluate((element) => { const { backgroundColor, color, height, fontFamily } = getComputedStyle(element); return [backgroundColor, color, height, /^(ui-sans-serif|system-ui)/.test(fontFamily)] })
    const problems = [...(await violations(page)), ...equal('botão', await style(), ['rgb(31, 79, 184)', 'rgb(255, 255, 255)', '40px', true]), ...equal('o campo tem nome e ajuda', await page.getByRole('textbox', { name: 'Nome' }).evaluate((element) => document.getElementById(element.getAttribute('aria-describedby')).textContent.trim()), 'Como aparece na lista.')]
    await button.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'Janela' })
    await dialog.waitFor()
    problems.push(...equal('o foco entra na janela', await dialog.evaluate((element) => element.contains(document.activeElement)), true), ...(await look(page)), ...(await violations(page)))
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'detached' }).catch(() => dialog.waitFor({ state: 'hidden' }))
    await page.waitForTimeout(100)
    problems.push(...equal('o foco volta', await button.evaluate((element) => element === document.activeElement), true))
    await page.evaluate(() => { document.documentElement.dataset.genesiMode = 'dark' })
    await page.waitForTimeout(150)
    return [...problems, ...equal('no escuro', (await style()).slice(0, 2), ['rgb(157, 192, 255)', 'rgb(20, 24, 28)'])]
  }],
}

const has = (list, wanted) => wanted.filter((text) => !list.some((line) => line.includes(text))).map((text) => `não apontou: ${text}`)

if (option('serve')) {
  console.log(`${(await serve(join(out, option('serve'), 'dist'))).url}   (Ctrl+C encerra)`)
} else {
  const again = process.argv.includes('--again')
  const ready = again ? Object.keys(PROJECTS) : []
  if (!again) {
  // 1. Montar e empacotar. A montagem plantada parte da mesma
  rmSync(join(out, 'pacotes'), { recursive: true, force: true })
  const folders = assemble(join(out, 'pacotes/neutros'))
  const planted = Object.fromEntries(Object.entries(folders).map(([kind, dir]) => { const copy = join(out, 'pacotes/plantados', kind); cpSync(dir, copy, { recursive: true }); return [kind, copy] }))
  contaminate(planted)
  brand(join(out, 'pacotes/plantados/marca'))
  const marca = async () => { const to = join(out, 'pacotes/plantado'); const { code, output } = await run('npm', ['pack', '--pack-destination', to, '--silent'], { cwd: join(out, 'pacotes/plantados/marca'), env }); if (code) throw new Error(output); return { '@exemplo/marca': join(to, output.trim()) } }
  const [neutral, published, dirty] = await Promise.all([pack(folders, join(out, 'pacotes/neutro')), legacy(join(out, 'pacotes/legado')), pack(planted, join(out, 'pacotes/plantado'))])
  Object.assign(dirty, await marca())

  // 2. O que há dentro dos tarballs
  report('tarballs neutros: manifestos, arquivos, imports e endereços', rules.packages(await open(neutral, join(out, 'pacotes/abertos'))))
  report('tarballs plantados: acusados', has(rules.packages(await open(dirty, join(out, 'pacotes/abertos-plantados'))), ['dependência: @framework/vue: @exemplo/marca', 'dependência: @framework/react: @exemplo/marca', 'endereço: @framework/vue']))
  for (const [title, rule, plant] of STATIC) {
    const copy = mkdtempSync(join(tmpdir(), 'genesi-plantio-'))
    const target = Object.fromEntries(Object.entries(folders).map(([kind, dir]) => { cpSync(dir, join(copy, kind), { recursive: true }); return [kind, join(copy, kind)] }))
    plant(target)
    report(`plantado: ${title}`, has(rules.packages(target), [`${rule}: `]))
    rmSync(copy, { recursive: true, force: true })
  }

  // 3. As instalações
  const files = { neutral, legacy: published, planted: dirty }
  await pool(4, Object.keys(PROJECTS).map((name) => async () => {
    try { await install(name, files[PROJECTS[name].source]); ready.push(name) } catch (error) { report(`${name}: instalado e compilado`, [error.message]) }
  }))
  }

  // 4. A árvore, o compilado, a tela e a rede de cada uma
  await Promise.all(ready.map(async (name) => {
    const { source, adapter } = PROJECTS[name]
    const app = join(out, name)
    const { found, total } = rules.tree(app, rootOf(PROJECTS[name]))
    const built = rules.output(join(app, 'dist'))
    const server = await serve(join(app, 'dist'))
    try {
      if (source === 'neutral') {
        report(`${name}: árvore de ${total} pacotes sem marca, fonte nem imagem`, found)
        report(`${name}: compilado sem marca, fonte nem imagem`, built)
        const requests = []
        await Promise.all(Object.entries(NEUTRAL).map(async ([title, [address, check, options]]) => {
          const { problems, asked } = await visit(name, `${server.url}/?${address}`, check, options).catch((error) => ({ problems: [error.message.split('\n').slice(0, 3).join(' ')], asked: [] }))
          requests.push(...asked)
          report(`${name}: ${title}`, problems)
        }))
        report(`${name}: nenhum pedido além do próprio código`, [...new Set(requests)])
        if (name.endsWith('tw4')) for (const [title, scene, plant] of VISIBLE) {
          const { problems } = await visit(name, `${server.url}/?cena=${scene}`, async (page) => { await page.evaluate(plant); return look(page) })
          report(`${name}, plantado na tela: ${title}`, problems.length ? [] : ['a leitura da tela não viu'])
        }
      } else if (source === 'legacy') {
        // Controle positivo: o contrato de hoje continua, e a mesma conferência enxerga a marca nele
        report(`${name}: a árvore traz a marca e as fontes, como hoje`, has(found, ['@syntelnet/brand foi instalado', '@fontsource-variable/inter foi instalado', '@fontsource-variable/archivo foi instalado']))
        report(`${name}: o compilado traz as fontes, o símbolo e o carmim`, has(built, ['inter-latin', 'archivo-latin', 'syntel-symbol.svg', 'o css carrega uma fonte', 'o css cita', 'o css tem a cor 150 0 24']))
        const credit = await visit(name, `${server.url}/?cena=casca&cheia`, async (page) => {
          const link = page.locator('footer a')
          return [
            ...equal('o crédito', await link.evaluate((element) => [element.href, element.target, element.textContent.trim()]), ['https://syntel.net.br/?utm_source=exemplo&utm_medium=referral&utm_campaign=rodape', '_blank', 'Tecnologia Syntel (abre em nova aba)']),
            ...has(await look(page), ['link para syntel.net.br', '<img>', 'fontes declaradas']),
          ]
        })
        report(`${name}: o crédito aparece no rodapé`, [...credit.problems, ...has(credit.asked, ['syntel-symbol.svg', 'rede: font em'])])
        const empty = await visit(name, `${server.url}/?cena=casca`, async (page) => [...equal('o lugar do logotipo e do rodapé', [(await box(page, 'header > a')).width, await page.locator('main').evaluate((element) => getComputedStyle(element).paddingBottom)], [256, '40px'])])
        report(`${name}: a casca guarda os lugares de antes`, empty.problems)
        const entry = await visit(name, `${server.url}/?cena=entrada`, async (page) => [...equal('BrainRed e SyntelCredit', [await seen(page, 'main svg') > 0, await page.locator('footer a').getAttribute('href')], [true, 'https://syntel.net.br/?utm_source=exemplo&utm_medium=referral&utm_campaign=entrada'])])
        report(`${name}: BrainRed e SyntelCredit vêm da raiz`, entry.problems)
      } else {
        const { problems, asked } = await visit(name, `${server.url}/?cena=casca`, look)
        report(`${name}: marca fictícia acusada na árvore, no compilado, na tela e na rede`, [
          ...has(found, ['@exemplo/marca traz']), ...has(built, ['simbolo.svg', 'fonte.woff2', 'o css carrega uma fonte']),
          ...has(problems, ['<img>', 'fontes declaradas']), ...has(asked, ['image em', 'font em', ...(adapter === 'vue' ? ['marca.exemplo.test'] : [])]),
        ])
      }
    } catch (error) { report(name, [error.message.split('\n').slice(0, 4).join(' ')]) } finally { server.close() }
  }))
  await (await browsers.main)?.close()
  console.log(failures ? `\n${failures} conferências falharam` : '\nTudo confere')
  process.exit(failures ? 1 : 0)
}
