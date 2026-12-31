// Peças comuns às conferências sobre o Storybook já gerado (storybook-static): servir a pasta, listar as
// histórias e abrir o navegador. Sem dependência além do Playwright.
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { chromium } from 'playwright'

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff', '.mp4': 'video/mp4', '.webm': 'video/webm', '.mp3': 'audio/mpeg' }

/** Serve a pasta numa porta livre; devolve o endereço e a função que fecha. under: a subpasta em que o site fica, como /genesi/ */
export async function serve(dir, under = '/') {
  const server = createServer(async (request, response) => {
    const asked = decodeURIComponent(new URL(request.url, 'http://x').pathname)
    if (!asked.startsWith(under)) return void response.writeHead(404).end()
    const path = normalize(asked.slice(under.length)).replace(/^(\.\.[/\\])+/, '')
    let file = join(dir, path)
    try {
      if ((await stat(file)).isDirectory()) file = join(file, 'index.html')
      response.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' })
      response.end(await readFile(file))
    } catch {
      response.writeHead(404).end()
    }
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() }
}

/** As histórias do catálogo e dos exemplos (sem as páginas de texto). only: um trecho do id, ou vários com vírgula */
export async function stories(dir, { only } = {}) {
  const { entries } = JSON.parse(await readFile(join(dir, 'index.json'), 'utf8'))
  return Object.values(entries).filter((entry) => entry.type === 'story' && (!only || only.split(',').some((part) => entry.id.includes(part))))
}

/** Chromium do Playwright; fora do CI, se ele não estiver instalado, o Chrome da máquina. */
export async function browser() {
  try {
    return await chromium.launch()
  } catch (error) {
    if (process.env.CI) throw error
    return chromium.launch({ channel: 'chrome' })
  }
}

/** A história não desenhou: o erro é do código, abrir de novo não resolve. */
export class StoryError extends Error {}

/** Espera a página parar de buscar arquivos por 150 ms: há peça que só carrega o ícone quando precisa. No máximo 5 s */
function quiet(page) {
  const pending = new Set()
  let last = 0
  const start = (request) => pending.add(request)
  const end = (request) => { pending.delete(request); last = Date.now() }
  page.on('request', start).on('requestfinished', end).on('requestfailed', end)
  return async () => {
    last = Date.now()
    for (const limit = last + 5000; Date.now() < limit && (pending.size || Date.now() - last < 150);) await page.waitForTimeout(25)
    page.off('request', start).off('requestfinished', end).off('requestfailed', end)
  }
}

/** Abre uma história num tema, com o movimento reduzido e sem animações, e espera ela desenhar. */
export async function open(page, base, id, theme = 'light') {
  const settled = quiet(page)
  // a11y.manual: o axe do painel do Storybook não roda junto. Dois ao mesmo tempo derrubavam a conferência, de vez em quando
  await page.goto(`${base}/iframe.html?id=${encodeURIComponent(id)}&viewMode=story&globals=theme:${theme};a11y.manual:!true`, { waitUntil: 'domcontentloaded' })
  // O Storybook marca o body quando a história terminou de desenhar (ou deu erro); janelas vão para fora do root
  // (o body do erro fica escondido: esperar só que a classe exista)
  await page.waitForSelector('body.sb-show-main, body.sb-show-errordisplay', { state: 'attached', timeout: 20000 })
  if (await page.$('body.sb-show-errordisplay')) {
    const message = await page.evaluate(() => document.querySelector('#error-message')?.textContent?.trim() || 'erro sem mensagem')
    throw new StoryError(message)
  }
  await page.addStyleTag({ content: '*, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }' })
  await page.evaluate(() => document.fonts?.ready)
  await settled()
}

/** Roda a tarefa em cada item com algumas páginas em paralelo. */
export async function pool(items, size, task) {
  let next = 0
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, async () => {
    while (next < items.length) await task(items[next++])
  }))
}

/** Tenta de novo uma vez: com várias páginas abertas, uma história pesada às vezes demora a carregar. */
export async function retry(task) {
  try {
    return await task()
  } catch (error) {
    if (error instanceof StoryError) throw error
    return task()
  }
}

export const option = (name, fallback) => {
  const at = process.argv.indexOf(`--${name}`)
  return at === -1 ? fallback : process.argv[at + 1]
}
