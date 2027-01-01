// O mesmo roteiro nas duas identidades, no Vue e no React, com Tailwind 3 e 4, sobre o tema de hoje e sobre a entrada neutra:
// foco, erro, espera, janela, tema, vazamento, papéis, densidade, tempos e o CSS que saiu. As peças uma a uma estão em check-pieces.mjs.
//   node experiments/identity/check.mjs --out ~/ensaio [--only vue-tw3] [--base neutra]
import { createRequire } from 'node:module'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { serve } from '../../reference/contract.mjs'
import { KINDS, differences, option } from '../../reference/lib.mjs'
import { BASES, output } from './install.mjs'
import { pieces } from './check-pieces.mjs'

const out = output()
const kinds = option('only') ? [option('only')] : KINDS
const bases = option('base') ? [option('base')] : Object.keys(BASES)
const { chromium } = createRequire(join(out, kinds[0], 'package.json'))('playwright')
const axe = createRequire(join(import.meta.dirname, '../../apps/docs/package.json')).resolve('axe-core/axe.min.js')

const HELP = 'Nome e sobrenome, sem abreviar.'
const EMPTY = 'Informe o nome.'
// Tudo o que uma identidade decide, e o que ela não pode mudar (o resto do roteiro)
const EXPECTED = {
  norte: {
    first: 'name', order: ['Cancelar', 'Salvar', 'Fechar', 'name'], back: 'Fechar', actionsBelowField: true, helpBelowField: true,
    described: [HELP], describedWithError: [EMPTY], font: 'Arial', corner: '0px', button: 32,
    colors: { light: { window: 'rgb(255, 255, 255)', page: 'rgb(255, 255, 255)' }, dark: { window: 'rgb(11, 25, 34)', page: 'rgb(11, 25, 34)' } },
  },
  sul: {
    first: 'name', order: ['Cancelar', 'Salvar', 'name'], back: 'Salvar', actionsBelowField: false, helpBelowField: false,
    described: [HELP], describedWithError: [EMPTY, HELP], font: 'Georgia', corner: '32px', button: 48,
    colors: { light: { window: 'rgb(255, 250, 243)', page: 'rgb(255, 250, 243)' }, dark: { window: 'rgb(38, 22, 16)', page: 'rgb(38, 22, 16)' } },
  },
}

const focused = (page) => page.evaluate(() => { const e = document.activeElement; return e.name || e.textContent.trim().slice(0, 30) || e.tagName })
const settle = (page) => page.waitForTimeout(150)

async function scenario(name, page) {
  const want = EXPECTED[name]
  const area = page.locator(`[data-t="${name}"]`)
  const dialog = page.getByRole('dialog', { name: 'Editar pessoa' })
  const input = dialog.locator('[name=name]')
  const save = dialog.getByRole('button', { name: 'Salvar' })
  const problems = []
  const same = (what, found, expected) => problems.push(...differences(expected, found, `${name}: ${what}`))
  const openWindow = async () => { await area.locator('[data-t=trigger]').focus(); await page.keyboard.press('Enter'); await dialog.waitFor(); await settle(page) }
  const described = () => input.evaluate((element) => (element.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean).map((id) => document.getElementById(id)?.textContent.trim() ?? `falta ${id}`))

  // Só o teclado, do gatilho até salvar
  await openWindow()
  same('foco ao abrir', await focused(page), want.first)
  const order = []
  for (let step = 0; step < want.order.length; step++) { await page.keyboard.press('Tab'); order.push(await focused(page)) }
  same('volta completa do Tab', order, want.order)
  await page.keyboard.press('Shift+Tab')
  same('Shift+Tab a partir do campo', await focused(page), want.back)
  same('nome e descrição da janela', await dialog.evaluate((element) => ['aria-labelledby', 'aria-describedby'].map((attribute) => document.getElementById(element.getAttribute(attribute))?.textContent)), ['Editar pessoa', 'O nome aparece nas listas e nos avisos.'])
  same('rótulo do campo', [await dialog.getByLabel('Nome').count(), await dialog.getByLabel('Código').isDisabled()], [1, true])
  same('ajuda ligada ao campo', await described(), want.described)
  // A estrutura que a identidade escolheu
  const box = async (locator) => locator.boundingBox()
  same('ações embaixo do campo', (await box(save)).y > (await box(input)).y, want.actionsBelowField)
  same('ajuda embaixo do campo', (await box(dialog.getByText(HELP))).y > (await box(input)).y, want.helpBelowField)
  same('forma', await dialog.evaluate((element) => [getComputedStyle(element).borderTopLeftRadius, getComputedStyle(element).fontFamily.split(',')[0]]), [want.corner, want.font])
  same('altura do botão', Math.round((await box(save)).height), want.button)
  // Erro
  await input.fill('')
  await page.keyboard.press('Enter')
  await settle(page)
  same('campo com erro', [await input.getAttribute('aria-invalid'), await described(), await focused(page)], ['true', want.describedWithError, 'name'])
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'detached' })
  await settle(page)
  same('Esc devolve o foco', await focused(page), 'Editar pessoa')
  // Espera: um pedido só, sem fechar
  await openWindow()
  same('reabre sem o erro', [await input.inputValue(), await input.getAttribute('aria-invalid')], ['Ana Souza', null])
  // O servidor só responde quando a prova manda: com a máquina cheia, a resposta chegava antes do Esc, e a janela fechava
  await page.evaluate(() => { window.__server = {} })
  const answer = () => page.evaluate(() => window.__server.reply())
  await input.fill('Falha')
  await save.focus()
  await page.keyboard.press('Enter')
  await page.waitForFunction(() => window.__server.reply)
  await settle(page)
  same('salvando', [await save.getAttribute('aria-busy'), await save.isDisabled(), await dialog.getByRole('button', { name: 'Cancelar' }).isDisabled()], ['true', true, true])
  // Em espera, o botão não fica disabled: o navegador tiraria o foco dele
  const inside = () => dialog.evaluate((element) => element.contains(document.activeElement))
  same('foco no botão em espera', [await inside(), await save.evaluate((element) => element === document.activeElement && !element.disabled)], [true, true])
  await page.keyboard.press('Tab')
  same('Tab enquanto salva', await inside(), true)
  await page.keyboard.press('Escape')
  await settle(page)
  same('Esc não fecha enquanto salva', await dialog.count(), 1)
  await answer()
  await dialog.getByText('Não foi possível salvar').waitFor()
  await settle(page)
  same('erro do servidor', [await focused(page), await save.isDisabled()], ['name', false])
  await page.evaluate(() => { window.__server = undefined })
  await input.fill('Bia Lima')
  await page.keyboard.press('Enter')
  await dialog.waitFor({ state: 'detached' })
  await settle(page)
  same('salvou', [await area.locator('[data-t=saved]').textContent(), await focused(page)], ['Bia Lima', 'Editar pessoa'])
  same('desabilitado', await area.getByRole('button', { name: 'Arquivar' }).isDisabled(), true)
  return problems
}

/** Todo papel da página vira magenta: o que aparecer assim dentro de um escopo veio de fora da identidade */
const poison = (page) => page.evaluate(() => {
  const names = [...document.styleSheets].flatMap((sheet) => [...sheet.cssRules]).flatMap(function deep(rule) { return rule.cssRules?.length ? [...rule.cssRules].flatMap(deep) : rule.style ? [...rule.style].filter((name) => /^--(?!tw-|spacing|text-|font-|radius|corner|shadow|glass-(alpha|blur)|field-outline|gutter|default|ease|animate|container|leading|tracking|color-)/.test(name)) : [] })
  const style = document.createElement('style')
  style.textContent = `:root, .dark { ${[...new Set(names)].map((name) => `${name}: 255 0 255 !important;`).join(' ')} --font-heading: Papyrus !important; --font-text: Papyrus !important; }`
  document.head.append(style)
  return new Set(names).size
})
const leaks = (page) => page.evaluate(() => [...document.querySelectorAll('[data-genesi-scope]:not(html), [data-genesi-scope]:not(html) *')].flatMap((element) =>
  [null, '::placeholder', '::before', '::after'].flatMap((pseudo) => {
    const css = getComputedStyle(element, pseudo)
    return ['color', 'background-color', 'border-top-color', 'border-bottom-color', 'outline-color', 'box-shadow', 'fill', 'stroke', 'caret-color', 'font-family', 'font-variation-settings', 'word-spacing']
      .filter((name) => /255, 0, 255|Papyrus|Archivo|Inter|wdth/.test(css.getPropertyValue(name)) || (name === 'word-spacing' && css.wordSpacing !== '0px'))
      .map((name) => `${element.tagName.toLowerCase()}${pseudo ?? ''} ${name}: ${css.getPropertyValue(name).slice(0, 60)}`)
  })))

/** Página escura: a classe do tema de hoje e, na entrada neutra, o modo da identidade da página */
const darken = () => { const root = document.documentElement; root.classList.add('dark'); if (root.dataset.genesiScope) root.dataset.genesiMode = 'dark' }

/** O valor de cada papel, como o navegador o vê, contra o que os dados dizem. O que não foi declarado não pode vir da página */
async function roles(page, url, { dir, base }) {
  const problems = []
  const { ROLES, resolveIdentity } = await import(pathToFileURL(join(dir, 'node_modules/@syntelnet/tokens/experimental/index.js')))
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  for (const mode of ['light', 'dark']) for (const name of ['norte', 'sul', ...(base === 'neutra' ? ['neutro'] : [])]) {
    const source = JSON.parse(readFileSync(join(dir, `src/${name}.json`), 'utf8'))
    await page.goto(`${url}/?norte=${mode}&sul=${mode}`)
    await page.locator('[data-t=sul]').waitFor()
    // Página no modo oposto e envenenada; a própria página, quando é ela a conferida, só troca de modo
    if (name === 'neutro') await page.evaluate((value) => (document.documentElement.dataset.genesiMode = value), mode)
    else { if (mode === 'light') await page.evaluate(darken); await poison(page) }
    problems.push(...await page.evaluate(({ name, types, values, label }) => {
      const scope = name === 'neutro' ? document.body : document.querySelector(`[data-t=${name}]`)
      const use = {
        color: ['background-color', (text) => (text.startsWith('var') ? `rgb(${text})` : text)], dimension: ['width'], number: ['opacity'], duration: ['transition-duration'],
        curve: ['transition-timing-function'], fontFamily: ['font-family'], fontVariation: ['font-variation-settings'], wordSpacing: ['word-spacing'], shadow: ['box-shadow'],
      }
      const box = document.createElement('div')
      scope.append(box)
      const show = (type, text, className = '') => {
        const [property, wrap = (same) => same] = use[type]
        const outer = document.createElement('div')
        const element = document.createElement('div')
        outer.className = className
        element.style.setProperty(property, wrap(text))
        outer.append(element)
        box.append(outer)
        return getComputedStyle(element).getPropertyValue(property)
      }
      const wrong = []
      const same = (what, found, expected) => found === expected || wrong.push(`${label}: ${what}: ${expected} → ${found}`)
      for (const [role, type] of Object.entries(types)) same(role, show(type, `var(--${role})`), values[role] === undefined ? 'rgba(0, 0, 0, 0)' : show(type, values[role]))
      // O campo sobe um tom conforme o lugar e o modo do escopo
      for (const place of ['on-layer', 'on-page', 'on-card']) same(`campo em .${place}`, show('color', 'var(--field)', place), show('color', values[`field-${place}`]))
      box.remove()
      return wrong
    }, { name, types: Object.fromEntries(Object.entries(ROLES).map(([role, { type }]) => [role, type])), values: resolveIdentity(source)[mode], label: `${name} ${mode}` }))
  }
  return problems
}

/** Densidade: troca a medida no trecho e na janela, sem tocar em cor; a que a identidade não tem não muda nada */
async function density(page, url) {
  await page.goto(url)
  const trigger = (name) => page.locator(`[data-t=${name}] [data-t=trigger]`)
  const height = (locator) => locator.evaluate((element) => Math.round(element.getBoundingClientRect().height))
  const found = {}
  for (const value of [undefined, 'touch', 'compact', 'nenhuma']) {
    await page.evaluate((next) => { window.__lab.density = next }, value)
    await settle(page)
    const heights = [await height(trigger('norte')), await height(trigger('sul'))]
    await trigger('norte').click()
    const dialog = page.getByRole('dialog')
    await dialog.waitFor()
    await settle(page)
    heights.push(await height(dialog.locator('[name=name]')), await dialog.evaluate((element) => getComputedStyle(element).backgroundColor))
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'detached' })
    found[value ?? 'padrão'] = heights
  }
  const white = 'rgb(255, 255, 255)'
  return differences({ padrão: [32, 48, 32, white], touch: [44, 48, 44, white], compact: [32, 40, 32, white], nenhuma: [32, 48, 32, white] }, found)
}

/** Tempos e curvas chegam ao botão e à janela; com tudo em zero, o fluxo inteiro continua funcionando */
async function motion(page, url) {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto(url)
  const read = (locator, kind) => locator.evaluate((element, name) => { const css = getComputedStyle(element); return [css.getPropertyValue(`${name}-duration`), css.getPropertyValue(`${name}-timing-function`)] }, kind)
  const found = { sem: await read(page.locator('[data-t=plain] button').first(), 'transition') }
  for (const name of ['norte', 'sul']) {
    const trigger = page.locator(`[data-t=${name}] [data-t=trigger]`)
    found[`${name}, botão`] = await read(trigger, 'transition')
    await trigger.click()
    const dialog = page.getByRole('dialog')
    await dialog.waitFor()
    if (name === 'norte') found['norte, janela'] = await read(dialog, 'animation')
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'detached' })
  }
  const standard = 'cubic-bezier(0.2, 0, 0.38, 0.9)'
  const problems = differences({ sem: ['0.1s', standard], 'norte, botão': ['0.06s', standard], 'norte, janela': ['0.12s', 'cubic-bezier(0, 0, 0.2, 1)'], 'sul, botão': ['0.1s', standard] }, found)
  for (const name of ['norte', 'sul']) {
    await page.goto(url)
    await page.addStyleTag({ content: '[data-genesi-scope][data-genesi-scope][data-genesi-mode] { --duration-fast: 0ms; --duration-normal: 0ms; }' })
    problems.push(...(await scenario(name, page)).map((item) => `tempo zero, ${item}`))
  }
  return problems
}

/** O CSS que saiu: a entrada neutra não traz nada da Syntel, e a de hoje continua trazendo (prova de que a busca acha) */
function compiled({ dir, base }) {
  const assets = readdirSync(join(dir, BASES[base], 'assets'))
  const css = assets.filter((name) => name.endsWith('.css')).map((name) => readFileSync(join(dir, BASES[base], 'assets', name), 'utf8')).join('\n')
  // As páginas nomeadas são dos slides e do memorando (experiments/formats), e não do framework: a margem que interessa é a das outras
  const marks = { 'fonte Archivo': /Archivo/, 'fonte Inter': /Inter Variable/, 'carmim': /150 0 24|#960018/i, 'vermelho do símbolo': /251 44 54|brand-symbol/, 'margem de página': /@page(?! fmt-(?:slide|memo)\b)/, 'valores no .dark': /\.dark\s*\{/ }
  const found = Object.entries({ ...Object.fromEntries(Object.entries(marks).map(([name, pattern]) => [name, pattern.test(css)])), 'arquivo de fonte': assets.some((name) => /woff2?$/.test(name)) })
  const problems = found.filter(([, present]) => present === (base === 'neutra')).map(([name, present]) => `${name}: ${present ? 'está na entrada neutra' : 'não foi achado na entrada de hoje'}`)
  for (const name of ['neutro', 'norte', 'sul']) if (!new RegExp(`\\[data-genesi-scope=['"]?${name}['"]?\\]`).test(css)) problems.push(`falta o CSS de ${name}`)
  return problems
}

async function isolation(page, url) {
  const problems = []
  const same = (what, found, expected) => problems.push(...differences(expected, found, what))
  const color = (locator) => locator.evaluate((element) => getComputedStyle(element).backgroundColor)
  // Os quatro pares de tema, com a página clara e escura
  for (const dark of [false, true]) for (const norte of ['light', 'dark']) for (const sul of ['light', 'dark']) {
    await page.goto(`${url}/?norte=${norte}&sul=${sul}`)
    await page.locator('[data-t=sul]').waitFor()
    if (dark) await page.evaluate(darken)
    const poisoned = await poison(page)
    if (poisoned < 40) problems.push(`a prova de vazamento só achou ${poisoned} papéis`)
    for (const [name, mode] of Object.entries({ norte, sul })) {
      const label = `${name} ${mode}, página ${dark ? 'escura' : 'clara'}`
      await page.locator(`[data-t=${name}] [data-t=trigger]`).click()
      const dialog = page.getByRole('dialog')
      await dialog.waitFor()
      await dialog.locator('[name=name]').fill('')
      await dialog.getByRole('button', { name: 'Salvar' }).click()
      await settle(page)
      same(`${label}: janela no portal`, await color(dialog), EXPECTED[name].colors[mode].window)
      same(`${label}: trecho na página`, await color(page.locator(`[data-t=${name}]`)), EXPECTED[name].colors[mode].page)
      same(`${label}: a outra não mudou`, await color(page.locator(`[data-t=${name === 'norte' ? 'sul' : 'norte'}]`)), name === 'norte' ? EXPECTED.sul.colors[sul].page : EXPECTED.norte.colors[norte].page)
      same(`${label}: fora do aplicativo`, await dialog.evaluate((element) => document.getElementById('app').contains(element)), false)
      same(`${label}: vazamentos`, await leaks(page), [])
      // Troca de tema com a janela aberta: muda na hora e não perde o que foi digitado
      await dialog.locator('[name=name]').fill('Rascunho')
      const other = mode === 'light' ? 'dark' : 'light'
      await page.evaluate(([key, value]) => { window.__lab[key] = value }, [name, other])
      await settle(page)
      same(`${label}: troca com a janela aberta`, [await color(dialog), await dialog.locator('[name=name]').inputValue(), await dialog.getByText(EMPTY).count()], [EXPECTED[name].colors[other].window, 'Rascunho', 1])
      await page.evaluate(([key, value]) => { window.__lab[key] = value }, [name, mode])
      await page.keyboard.press('Escape')
      await dialog.waitFor({ state: 'detached' })
    }
  }
  return problems
}

/** Os mesmos componentes passam de uma identidade a outra; o trecho sem escopo não percebe */
async function swap(page, url) {
  const problems = []
  await page.goto(url)
  const read = (area) => page.locator(`[data-t=${area}]`).evaluate((root) => [root.querySelector('input'), root.querySelector('button'), root.querySelector('label')].map((element) => { const css = getComputedStyle(element); return [css.fontFamily.split(',')[0], css.height, css.borderTopLeftRadius, css.color] }))
  const field = page.locator('[data-t=swap] input')
  await field.fill('texto digitado')
  await page.mouse.move(0, 0)
  const [plain, before] = [await read('plain'), await read('swap')]
  await page.getByRole('button', { name: 'Trocar identidade' }).click()
  await page.mouse.move(0, 0)
  await settle(page)
  if (!differences(before, await read('swap')).length) problems.push('a troca de identidade não mudou nada')
  if ((await field.inputValue()) !== 'texto digitado') problems.push('a troca de identidade perdeu o texto digitado')
  problems.push(...differences(plain, await read('plain'), 'sem escopo'))
  return problems
}

/** A janela de uma identidade sobre a da outra: cada uma com a sua cor, a de cima por cima, e o Esc fecha uma por vez */
async function nested(page, url) {
  await page.goto(url)
  const at = (name) => page.locator('[role=dialog]').filter({ has: page.locator('h2', { hasText: new RegExp(`^${name}$`) }) })
  const look = (locator) => locator.evaluate((element) => [getComputedStyle(element).backgroundColor, getComputedStyle(element).fontFamily.split(',')[0]])
  await page.getByRole('button', { name: 'Abrir a de fora' }).click()
  await at('De fora').waitFor()
  await page.getByRole('button', { name: 'Abrir a de dentro' }).click()
  await at('De dentro').waitFor()
  await settle(page)
  const found = { outside: await look(at('De fora')), inside: await look(at('De dentro')) }
  const z = (locator) => locator.evaluate((element) => Number(getComputedStyle(element).zIndex))
  found.above = (await z(at('De dentro'))) > (await z(at('De fora')))
  found.left = []
  for (const name of ['De dentro', 'De fora']) {
    await page.keyboard.press('Escape')
    await at(name).waitFor({ state: 'detached' })
    await settle(page)
    found.left.push([await page.locator('[role=dialog]').count(), await focused(page)])
  }
  return differences({ outside: ['rgb(11, 25, 34)', 'Arial'], inside: ['rgb(38, 22, 16)', 'Georgia'], above: true, left: [[1, 'Abrir a de dentro'], [0, 'Abrir a de fora']] }, found)
}

/** Conteúdo comprido em tela larga e em celular: só o corpo rola, e as ações ficam à vista */
async function long(page, url) {
  const problems = []
  for (const viewport of [{ width: 1280, height: 720 }, { width: 390, height: 700 }]) for (const name of ['norte', 'sul']) {
    await page.setViewportSize(viewport)
    await page.goto(`${url}/?long`)
    await page.locator(`[data-t=${name}] [data-t=trigger]`).click()
    const dialog = page.getByRole('dialog')
    await dialog.waitFor()
    await settle(page)
    const found = await dialog.evaluate((element) => {
      const inside = (box) => box.top >= 0 && box.left >= 0 && box.right <= innerWidth && box.bottom <= innerHeight
      const scroller = [...element.querySelectorAll('*')].find((item) => item.scrollHeight > item.clientHeight + 1 && getComputedStyle(item).overflowY === 'auto')
      scroller?.scrollTo(0, 1e6)
      const [last] = [...element.querySelectorAll('p')].slice(-1)
      return { window: inside(element.getBoundingClientRect()), actions: [...element.querySelectorAll('button')].every((button) => inside(button.getBoundingClientRect())), scrolls: Boolean(scroller), last: inside(last.getBoundingClientRect()), sideways: element.scrollWidth > element.clientWidth || document.documentElement.scrollWidth > innerWidth }
    })
    problems.push(...differences({ window: true, actions: true, scrolls: true, last: true, sideways: false }, found, `${name}, ${viewport.width} px`))
  }
  return problems
}

/** Regras automáticas de acessibilidade, com cada janela aberta e em erro, nos dois temas */
async function rules(page, url) {
  const problems = []
  for (const mode of ['light', 'dark']) for (const name of ['norte', 'sul']) {
    await page.goto(`${url}/?norte=${mode}&sul=${mode}`)
    await page.addScriptTag({ path: axe })
    const run = async (where, scope) => {
      const { violations } = await page.evaluate((selector) => window.axe.run(selector, { rules: { region: { enabled: false } } }), scope)
      problems.push(...violations.map((item) => `${name} ${mode}, ${where}: ${item.id} em ${item.nodes[0].html.slice(0, 90)}`))
    }
    await run('página', `[data-t=${name}]`)
    await page.locator(`[data-t=${name}] [data-t=trigger]`).click()
    await page.getByRole('dialog').locator('[name=name]').fill('')
    await page.getByRole('button', { name: 'Salvar' }).click()
    await page.mouse.move(0, 0)
    await settle(page)
    await run('janela', '[role=dialog]')
  }
  return problems
}

const browser = await chromium.launch()
// Poucas páginas por vez, para não disputar a máquina
const PAGES = 8
const waiting = []
let busy = 0
const turn = () => (busy < PAGES ? (busy++, null) : new Promise((resolve) => waiting.push(resolve)))
const done = () => { const next = waiting.shift(); next ? next() : busy-- }
let failures = 0
await Promise.all(kinds.flatMap((kind) => bases.map((base) => [kind, base])).map(async ([kind, base]) => {
  const dir = join(out, kind)
  const server = await serve(join(dir, BASES[base]))
  const noise = []
  const tests = {
    'fluxo do Norte': async (page) => { await page.goto(server.url); return scenario('norte', page) },
    'fluxo do Sul': async (page) => { await page.goto(server.url); return scenario('sul', page) },
    'isolamento entre identidades, temas e página': (page) => isolation(page, server.url),
    'troca de identidade': (page) => swap(page, server.url),
    'uma janela sobre a outra': (page) => nested(page, server.url),
    'conteúdo longo': (page) => long(page, server.url),
    'regras de acessibilidade': (page) => rules(page, server.url),
    'cada papel com o valor dos dados': (page) => roles(page, server.url, { dir, base }),
    'densidade': (page) => density(page, server.url),
    'tempos, curvas e tempo zero': (page) => motion(page, server.url),
    'CSS compilado': async () => compiled({ dir, base }),
    ...pieces(server.url, { dir, axe }),
  }
  const lines = await Promise.all(Object.entries(tests).map(async ([title, test]) => {
    await turn()
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce', locale: 'pt-BR' })
    page.setDefaultTimeout(8000)
    page.on('pageerror', (error) => noise.push(error.message.split('\n')[0]))
    page.on('console', (message) => ['error', 'warning'].includes(message.type()) && noise.push(message.text().slice(0, 160)))
    const problems = await test(page).catch((error) => [`não terminou: ${error.message.split('\n').slice(0, 3).join(' ')}`])
    await page.close()
    done()
    failures += problems.length
    return problems.length ? `  ✗ ${title}: ${problems.length}\n      ${problems.slice(0, 12).join('\n      ')}` : `  ✓ ${title}`
  }))
  failures += noise.length
  console.log(`${kind}, base ${base}\n${lines.join('\n')}${noise.length ? `\n  ✗ console: ${[...new Set(noise)].join('\n      ')}` : ''}`)
  server.close()
}))
await browser.close()
console.log(failures ? `\n${failures} problemas` : '\nTudo certo')
process.exit(failures ? 1 : 0)
