// O comportamento publicado, lido num navegador de verdade: atributos, nomes acessíveis, foco, eventos, textos,
// estilos calculados e papel, nas mesmas cenas do Vue e do React.
//   node reference/contract.mjs --artifacts ~/x [--only vue-tw3] [--record] [--app pasta]
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { KINDS, artifacts, compareOrRecord, option, run } from './lib.mjs'

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' }
const STYLES = [
  'display', 'position', 'color', 'background-color', 'font-family', 'font-size', 'font-weight', 'line-height', 'height', 'min-height', 'max-width',
  'padding-top', 'padding-right', 'padding-bottom', 'padding-left', 'row-gap', 'column-gap', 'border-top-width', 'border-bottom-width', 'border-bottom-color', 'border-top-left-radius',
  'box-shadow', 'opacity', 'cursor', 'outline-style', 'outline-width', 'outline-color', 'outline-offset', 'z-index', 'text-decoration-line', 'transition-duration',
]

export async function serve(dir) {
  const server = createServer((request, response) => {
    const path = join(dir, new URL(request.url, 'http://x').pathname)
    const file = extname(path) && existsSync(path) ? path : join(dir, 'index.html')
    response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file))
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() }
}

/** Atributos e estilos de um elemento. Os ids gerados viram #1, #2…, na ordem em que aparecem */
const read = (locator) => locator.evaluate((element, names) => {
  const seen = (window.__ids ??= new Map())
  const id = (value) => (/^[a-z]+$/.test(value) || value.startsWith('nome') || value.startsWith('apelido') ? value : (seen.has(value) || seen.set(value, `#${seen.size + 1}`), seen.get(value)))
  const linked = ['id', 'for', 'aria-labelledby', 'aria-describedby', 'aria-controls', 'aria-owns']
  const attributes = Object.fromEntries([...element.attributes].filter(({ name }) => !['class', 'style', 'data-t'].includes(name) && !name.startsWith('data-v-'))
    .map(({ name, value }) => [name, linked.includes(name) ? value.split(' ').filter(Boolean).map(id).join(' ') : value.replace(/:r[a-z0-9]+:|«\w+»|_r_\w+_|reka-[\w-]+-v-[\d-]+/g, '#')]).sort())
  const css = getComputedStyle(element)
  return { tag: element.tagName.toLowerCase(), attributes, styles: Object.fromEntries(names.map((name) => [name, css.getPropertyValue(name)])) }
}, STYLES)

const focused = (page) => page.evaluate(() => {
  const element = document.activeElement
  return element?.getAttribute('data-t') || element?.getAttribute('aria-label') || element?.textContent?.trim().slice(0, 40) || element?.tagName
})
const events = (page) => page.evaluate(() => window.__events.splice(0))
/** Espera o que está em movimento terminar: sem isso, a cor lida é a do meio da transição */
const settle = async (page) => {
  await page.waitForTimeout(120)
  await page.evaluate(() => Promise.all(document.getAnimations().filter((item) => item.effect?.getTiming().iterations !== Infinity).map((item) => item.finished.catch(() => {}))))
  await page.waitForTimeout(50)
}
const tree = async (locator) => (await locator.ariaSnapshot()).split('\n')

const SCENES = {
  async button(page) {
    const out = {}
    const at = (name) => page.locator(`[data-t="${name}"]`)
    for (const name of ['default', 'outline', 'secondary', 'ghost', 'destructive', 'link', 'sm', 'md', 'lg', 'icon', 'loading', 'disabled', 'as-child']) out[name] = await read(at(name))
    await at('default').hover()
    await settle(page)
    out.hover = (await read(at('default'))).styles['background-color']
    await page.mouse.move(0, 0)
    await page.keyboard.press('Tab')
    await settle(page)
    out.focus = [await focused(page), Object.fromEntries(Object.entries((await read(at('default'))).styles).filter(([name]) => name.startsWith('outline')))]
    await page.keyboard.press('Enter')
    await page.keyboard.press('Space')
    for (const name of ['outline', 'loading', 'disabled']) await at(name).click({ force: true })
    out.events = await events(page)
    out.tree = await tree(page.locator('main'))
    return out
  },
  async field(page) {
    const input = page.locator('#nome')
    const help = async () => page.evaluate(() => (document.querySelector('#nome').getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean).map((id) => document.getElementById(id)?.textContent.trim() ?? `falta ${id}`))
    const out = { input: await read(input), label: await read(page.locator('label[for="nome"]')), help: await help(), error: await read(page.locator('#nome-help')), tree: await tree(page.locator('main')) }
    await page.locator('label[for="nome"]').click()
    out.labelFocuses = await page.evaluate(() => document.activeElement.id)
    await settle(page)
    out.focus = (await read(input)).styles['outline-color']
    await page.keyboard.type('Ana')
    await settle(page)
    out.events = await events(page)
    out.fixed = { invalid: await input.getAttribute('aria-invalid'), help: await help(), focusKept: await page.evaluate(() => document.activeElement.id) }
    return out
  },
  async dialog(page) {
    const at = (name) => (name === 'content' ? page.getByRole('dialog', { name: 'Editar pessoa' }) : name === 'inner' ? page.getByRole('dialog', { name: 'Confirmar' }) : page.locator(`[data-t="${name}"]`))
    const out = { trigger: await read(at('trigger')) }
    await at('trigger').focus()
    await page.keyboard.press('Enter')
    await at('content').waitFor()
    await settle(page)
    out.open = await read(at('content'))
    out.named = await at('content').evaluate((element) => ['aria-labelledby', 'aria-describedby'].map((name) => document.getElementById(element.getAttribute(name))?.textContent))
    // O que o projeto põe em DialogContent (id, data-*) chega à janela?
    out.attributesReach = await at('content').evaluate((element) => element.hasAttribute('data-t'))
    out.outsideApp = await at('content').evaluate((element) => !document.getElementById('app').contains(element))
    out.scrollLocked = await page.evaluate(() => getComputedStyle(document.body).overflow)
    out.tree = await tree(at('content'))
    out.order = [await focused(page)]
    for (let step = 0; step < 3; step++) { await page.keyboard.press('Tab'); out.order.push(await focused(page)) }
    await page.keyboard.press('Shift+Tab')
    out.order.push(await focused(page))
    // Uma janela sobre a outra: a de cima fica por cima, e o Esc fecha só ela
    await at('more').click()
    await at('inner').waitFor()
    await settle(page)
    out.layers = await Promise.all(['content', 'inner'].map((name) => page.locator('[role="dialog"]', { hasText: name === 'content' ? 'Editar pessoa' : 'Confirmar' }).evaluate((element) => getComputedStyle(element).zIndex)))
    await page.keyboard.press('Escape')
    await at('inner').waitFor({ state: 'detached' })
    await settle(page)
    out.afterInner = { outerOpen: await at('content').count(), focus: await focused(page) }
    await page.keyboard.press('Escape')
    await at('content').waitFor({ state: 'detached' })
    await settle(page)
    out.focusReturns = await focused(page)
    out.scrollBack = await page.evaluate(() => getComputedStyle(document.body).overflow)
    // Pelo X e clicando fora
    for (const close of ['x', 'fora']) {
      await at('trigger').click()
      await at('content').waitFor()
      await settle(page)
      if (close === 'x') await at('content').getByRole('button', { name: 'Fechar' }).click()
      else await page.mouse.click(5, 5)
      await at('content').waitFor({ state: 'detached' })
      await settle(page)
      out[`closes-${close}`] = await focused(page)
    }
    out.events = await events(page)
    return out
  },
  async shell(page) {
    const out = { header: await read(page.locator('header').first()), footer: await page.locator('footer').count(), tree: await tree(page.locator('#app')) }
    out.space = await page.locator('main').evaluate((element) => getComputedStyle(element).marginLeft)
    await page.setViewportSize({ width: 390, height: 844 })
    out.mobile = { overflow: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), space: await page.locator('main').evaluate((element) => getComputedStyle(element).marginLeft) }
    await page.getByRole('button', { name: 'Abrir menu' }).click()
    await page.getByRole('dialog').waitFor()
    await settle(page)
    out.mobile.menu = await tree(page.getByRole('dialog'))
    await page.keyboard.press('Escape')
    await page.getByRole('dialog').waitFor({ state: 'detached' })
    await settle(page)
    out.mobile.focusReturns = await focused(page)
    return out
  },
  async credit(page) {
    const link = page.locator('footer a')
    return {
      footer: await page.locator('footer').count(), link: await read(link),
      images: await link.locator('img').evaluateAll((images) => images.map((image) => ({ alt: image.alt, loaded: image.naturalWidth > 0, shown: getComputedStyle(image).display !== 'none' }))),
      dark: await page.evaluate(() => { document.documentElement.classList.add('dark'); return [...document.querySelectorAll('footer a img')].map((image) => getComputedStyle(image).display !== 'none') }),
    }
  },
  async table(page) {
    const heads = () => page.locator('thead th').evaluateAll((cells) => cells.map((cell) => [cell.textContent.trim(), cell.getAttribute('scope'), cell.getAttribute('aria-sort')]))
    const out = { tree: await tree(page.locator('main')), head: await read(page.locator('thead th').first()), cell: await read(page.locator('tbody td').first()), orders: [await heads()] }
    for (let step = 0; step < 3; step++) { await page.locator('thead button').first().click(); await settle(page); out.orders.push(await heads()) }
    out.events = await events(page)
    await page.setViewportSize({ width: 390, height: 844 })
    await settle(page)
    out.mobile = { tables: await page.locator('table').count(), tree: await tree(page.locator('main')), overflow: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth) }
    return out
  },
  'table-empty': async (page) => ({ tree: await tree(page.locator('main')) }),
  async chart(page) {
    // Quantos pixels do desenho têm a cor de cada série: o gráfico saiu, e com as cores do tema
    const paint = () => page.locator('canvas').evaluate((canvas) => {
      const root = getComputedStyle(canvas)
      const { data } = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height)
      return ['chart-1', 'chart-2', 'chart-3'].map((name) => {
        const [r, g, b] = root.getPropertyValue(`--${name}`).trim().split(' ').map(Number)
        let count = 0
        for (let i = 0; i < data.length; i += 4) if (data[i] === r && data[i + 1] === g && data[i + 2] === b && data[i + 3] === 255) count++
        return [name, `${r} ${g} ${b}`, count > 50]
      })
    })
    await page.locator('canvas').waitFor()
    await page.waitForTimeout(400)
    const out = { canvas: await page.locator('canvas').getAttribute('aria-hidden'), paint: await paint(), tree: await tree(page.locator('main')) }
    await page.evaluate(() => document.documentElement.classList.add('dark'))
    await page.waitForTimeout(400)
    out.dark = await paint()
    await page.getByRole('button', { name: 'Ver como tabela' }).click()
    await settle(page)
    out.asTable = await tree(page.locator('main'))
    return out
  },
  // Séries sem valor positivo aparecem como vazias: comportamento atual, descrito em UI-10
  'chart-negative': async (page) => ({ canvas: await page.locator('canvas').count(), tree: await tree(page.locator('main')) }),
  async print(page) {
    await page.evaluate(() => { document.documentElement.classList.add('dark'); window.print = () => window.__events.push(['print']) })
    await page.getByRole('button', { name: 'Imprimir' }).click()
    const look = () => page.evaluate(() => {
      const css = (selector, name, pseudo) => getComputedStyle(document.querySelector(selector), pseudo).getPropertyValue(name)
      return { body: css('body', 'background-color'), text: css('body', 'color'), layer: css('[data-t="layer"]', 'background-color'), button: css('[data-t="print-button"] button', 'display'), address: css('[data-t="link"]', 'content', '::after'), heading: css('h2', 'break-after') }
    })
    const out = { events: await events(page), screen: await look() }
    await page.emulateMedia({ media: 'print' })
    out.paper = await look()
    const pdf = await page.pdf({ format: 'A4', preferCSSPageSize: true })
    out.pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) ?? []).length
    return out
  },
  async motion(page) {
    const player = page.locator('[data-t="player"] > *')
    const now = async () => [await page.locator('[data-t="scene"]').textContent(), await player.locator('[aria-live]').first().textContent()]
    const out = { player: (await read(player)).attributes, start: await now() }
    await player.locator('button').first().focus()
    for (const key of ['PageDown', 'ArrowLeft', 'ArrowRight', 'End', 'Home']) { await page.keyboard.press(key); await settle(page); out[key] = await now() }
    out.scene = await page.locator('[data-t="scene"]').evaluate((element) => Boolean(element.closest('[aria-hidden="true"]') && element.closest('[inert]')))
    out.slider = (await read(player.locator('[role="slider"]').first())).attributes
    await page.waitForTimeout(600)
    out.still = await now()
    return out
  },
  async english(page) {
    await page.locator('[data-t="trigger"]').click()
    await page.getByRole('dialog').waitFor()
    return { close: await page.getByRole('dialog').getByRole('button').allTextContents() }
  },
}
// Com menos movimento pedido, a cena é um quadro parado por legenda; as duas situações se conferem
SCENES['motion-reduced'] = SCENES.motion
const ADDRESS = { 'motion-reduced': 'scene=motion', credit: 'scene=shell&credit=exemplo', english: 'scene=dialog&lang=en' }

export async function collect(app) {
  const { chromium } = createRequire(join(app, 'package.json'))('playwright')
  const [browser, server] = [await chromium.launch(), await serve(join(app, 'dist'))]
  const out = {}
  const failed = {}
  await Promise.all(Object.entries(SCENES).map(async ([name, scene]) => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1, reducedMotion: name === 'motion' ? 'no-preference' : 'reduce', locale: 'pt-BR', timezoneId: 'America/Sao_Paulo' })
    page.setDefaultTimeout(8000)
    const console_ = []
    page.on('pageerror', (error) => console_.push(`erro: ${error.message.split('\n')[0]}`))
    page.on('request', (request) => !request.url().startsWith(server.url) && !/^(data|blob):/.test(request.url()) && console_.push(`pedido externo: ${request.url()}`))
    try {
      await page.goto(`${server.url}/?${ADDRESS[name] ?? `scene=${name}`}`)
      await page.waitForFunction(() => document.querySelector('#app')?.children.length)
      await page.evaluate(() => document.fonts.ready)
      out[name] = { ...(await scene(page)), console: console_ }
    } catch (error) {
      failed[name] = `${error.message.split('\n').slice(0, 3).join(' ')}`
    } finally {
      await page.close()
    }
  }))
  const version = browser.version()
  await browser.close()
  server.close()
  return { out, failed, version }
}

/** O crédito é marca: fica numa referência separada, para não ir junto da bateria neutra */
export async function check(kind, { root, app = join(root, 'consumidores', kind), record = false }) {
  const built = await run('npx', ['vite', 'build', '--logLevel', 'error'], { cwd: app })
  if (built.code) return [`o consumidor não compila: ${built.output.trim().split('\n').slice(0, 4).join(' ')}`]
  const { out, failed } = await collect(app)
  const { credit, ...neutral } = out
  mkdirSync(join(root, 'referencia'), { recursive: true })
  mkdirSync(join(root, 'marca/referencia'), { recursive: true })
  const broken = Object.entries(failed).map(([name, message]) => `${name}: a cena não terminou: ${message}`)
  if (broken.length && record) return broken
  const only = (list) => list.filter((line) => !Object.keys(failed).some((name) => line.startsWith(`${name}:`)))
  return [
    ...broken,
    ...only(compareOrRecord(join(root, 'referencia', `contrato-${kind}.json`), Object.fromEntries(Object.entries(neutral).sort()), { record })),
    ...only(compareOrRecord(join(root, 'marca/referencia', `credito-${kind}.json`), { credit }, { record })),
  ]
}

if (import.meta.main) {
  const root = artifacts()
  const kinds = option('only') ? [option('only')] : KINDS
  let failures = 0
  await Promise.all(kinds.map(async (kind) => {
    const list = await check(kind, { root, app: option('app'), record: process.argv.includes('--record') })
    failures += list.length
    console.log(list.length ? `✗ ${kind}: ${list.length} diferenças\n    ${list.slice(0, 15).join('\n    ')}` : `✓ ${kind}: ${Object.keys(SCENES).length} cenas iguais à referência`)
  }))
  process.exit(failures ? 1 : 0)
}
