// A documentação pública se apresenta como o Genesi, e não como o material de uma empresa. Olha o site pronto, o do Vue ou o do React:
// aba, ícone, menu, arquivos, o que cada página busca e o texto que se lê. E prova que a moldura e os exemplos não se misturam.
//   pnpm build-storybook && pnpm --filter @syntelnet/docs site                         (React: --dir storybook-static/react)
import { readFile, readdir } from 'node:fs/promises'
import { dirname, extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkClaims, checkIndex, loadEvidence, loadReleases } from './catalog/availability.mjs'
import { browser, open, option, pool, serve } from './storybook.mjs'
import { PROMISE, SIGNATURE, drawings, judgeFiles, judgeFrame, judgeIndex, judgeIsolation, judgeRequests, judgeSide, judgeText } from './site/judge.mjs'

const dir = option('dir', 'storybook-static')
const svgs = join(dirname(fileURLToPath(import.meta.url)), '../../../packages/brand/svg')
const marks = drawings(await Promise.all((await readdir(svgs)).map((file) => readFile(join(svgs, file), 'utf8'))))
const entries = Object.values(JSON.parse(await readFile(join(dir, 'index.json'), 'utf8')).entries)
const problems = []
const opening = entries.find(({ title, type }) => title === 'Introdução/Boas-vindas' && type === 'docs')
if (!opening) problems.push('falta a abertura')

problems.push(...judgeIndex(entries.map(({ title }) => title)))
const paths = (await readdir(dir, { recursive: true, withFileTypes: true })).filter((item) => item.isFile()).map((item) => join(item.parentPath, item.name))
problems.push(...judgeFiles(await Promise.all(paths.map(async (path) => ({ path: path.slice(dir.length + 1), text: ['.js', '.svg', '.css', '.html'].includes(extname(path)) ? await readFile(path, 'utf8') : '' }))), marks))

const server = await serve(dir)
// O que um agente recebe, pelo endereço: o índice em dados e o em texto dizem o que o registro diz, e cada ficha citada existe
{
  const get = async (path) => { const answer = await fetch(`${server.url}/${path}`); if (!answer.ok) { problems.push(`${path}: o site não entrega (${answer.status})`); return '' } return answer.text() }
  const [index, list, releases] = [JSON.parse((await get('catalog.json')) || '{"pieces":[],"experimental":[]}'), await get('llms.txt'), loadReleases()]
  problems.push(...checkIndex(index, releases, loadEvidence(), Object.fromEntries(index.pieces.map((piece) => [piece.name, piece.example]))))
  for (const [name, { published }] of Object.entries(index.packages ?? {})) if (published !== releases.packages[`@syntelnet/${name}`]?.latest) problems.push(`catalog.json: ${name} diz ${published} no npm`)
  if (!index.pieces.length || !index.experimental.length) problems.push('catalog.json: sem peças ou sem as entradas experimentais')
  for (const { import: spec } of index.experimental) if (!list.includes(spec)) problems.push(`llms.txt não cita ${spec}`)
  const sheets = [...new Set([...list.matchAll(/\]\((llms\/[\w-]+\.md)\)/g)].map(([, path]) => path))]
  await pool(sheets, 12, async (path) => { problems.push(...checkClaims(await get(path), index.experimental, path)) })
}
const chrome = await browser()
const watch = (page) => { const urls = []; page.on('request', (request) => urls.push(request.url())); return urls }

// A janela inteira, como quem chega
{
  const page = await chrome.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  const urls = watch(page)
  await page.goto(`${server.url}/`)
  await page.frameLocator('#storybook-preview-iframe').locator('body.sb-show-main').waitFor({ state: 'attached', timeout: 20000 })
  await page.waitForFunction(() => /Genesi\.$/.test(document.title), null, { timeout: 5000 }).catch(() => {})
  const seen = await page.evaluate(async () => {
    const top = document.querySelector('.sidebar-header')
    const icons = await Promise.all([...document.querySelectorAll('link[rel~=icon]')].map(async (link) => ({ href: link.getAttribute('href'), text: await (await fetch(link.href)).text() })))
    return { title: document.title, name: (top?.innerText ?? '').split('\n').map((line) => line.trim()).filter((line) => line && line !== 'Skip to content').join(' '), adapters: [...document.querySelectorAll('.genesi-adapters-label, .genesi-adapter')].map((node) => node.innerText), images: top?.querySelectorAll('img').length ?? 0, icons, description: document.querySelector('meta[name=description]')?.content }
  })
  problems.push(...judgeFrame(seen, marks), ...judgeRequests('chegada', urls, server.url))
  await page.close()
}

// Cada página de texto e de peça
const docs = entries.filter(({ type }) => type === 'docs')
const read = (page) => page.evaluate(() => {
  const root = document.querySelector('.sbdocs-content') ?? document.body
  // Rodapé da página, e não o de um exemplo de app
  const own = [...root.querySelectorAll('footer')].filter((node) => !node.closest('.docs-story'))
  const footers = own.map((node) => ({ text: node.innerText, extras: node.querySelectorAll('img, svg, a, canvas').length }))
  own.forEach((node) => { node.hidden = true; node.style.display = 'none' })
  return { body: root.innerText, footers, others: window.genesi.adapters.map(({ id }) => id).filter((id) => id !== window.genesi.current) }
})
await pool(docs, 6, async (entry) => {
  const page = await chrome.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
  const urls = watch(page)
  try {
    await page.goto(`${server.url}/iframe.html?viewMode=docs&id=${encodeURIComponent(entry.id)}`)
    await page.locator('.sbdocs-content h1').first().waitFor({ timeout: 20000 })
    const seen = await read(page)
    problems.push(...judgeText(entry.title, seen, { history: entry.title === 'Referência/Novidades' }), ...(entry.title === 'Referência/Novidades' ? [] : judgeSide(entry.title, seen)), ...judgeRequests(entry.title, urls, server.url))
    if (entry === opening) {
      if (!PROMISE.test(seen.body)) problems.push('a abertura não diz para que o Genesi serve')
      if (seen.footers.at(-1)?.text.trim() !== SIGNATURE) problems.push('a abertura não termina com a assinatura')
    }
  } catch (error) { problems.push(`${entry.title}: não abriu (${String(error.message).split('\n')[0]})`) } finally { await page.close() }
})

// A mesma peça, sozinha e dentro da página: tudo o que o navegador calcula para ela, menos o que depende do lugar
// A história pelo nome: a primeira que aparece na página pode ser outra
const INSIDE = '[id^="story--componentes-button--livre"]'
const PLACE = /^(width|height|inline-size|block-size|perspective-origin|transform-origin)$/
const look = (page, scope) => page.locator(`${scope} button`).first().evaluate((node, place) => Object.fromEntries([...getComputedStyle(node)].filter((name) => !new RegExp(place).test(name)).map((name) => [name, getComputedStyle(node).getPropertyValue(name)])), PLACE.source)
for (const theme of ['light', 'dark']) {
  const page = await chrome.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
  await open(page, server.url, 'componentes-button--livre', theme)
  const alone = await look(page, '#storybook-root')
  await page.goto(`${server.url}/iframe.html?viewMode=docs&id=${encodeURIComponent('componentes-button--visão-geral')}&globals=theme:${theme}`)
  await page.addStyleTag({ content: '*, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }' })
  await page.locator(`${INSIDE} button`).first().waitFor({ timeout: 20000 })
  problems.push(...judgeIsolation(alone, await look(page, INSIDE)).map((message) => `${theme}: ${message}`))
  await page.close()
}

// Trocar as identidades na demonstração da abertura não muda a página em volta
if (opening) {
  const page = await chrome.newPage({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })
  await page.goto(`${server.url}/iframe.html?viewMode=docs&id=${encodeURIComponent(opening.id)}`)
  const demo = page.frameLocator('iframe[title^="Norte e Sul"]')
  const color = (id) => demo.locator(`[data-composition="${id}"]`).evaluate((node) => getComputedStyle(node).backgroundColor)
  const around = () => page.evaluate(() => [document.documentElement.outerHTML.match(/<html[^>]*>/)[0], ...[...document.querySelectorAll('.sbdocs-content :is(h1, h2, p, a, td)')].map((node) => { const { color, fontFamily, fontSize, backgroundColor } = getComputedStyle(node); return [color, fontFamily, fontSize, backgroundColor].join() })].join('\n'))
  try {
    await demo.locator('[data-composition="norte"]').waitFor({ timeout: 10000 })
    const [before, page0] = [[await color('norte'), await color('sul')], await around()]
    await demo.getByRole('button', { name: 'Trocar as identidades' }).click()
    await page.waitForTimeout(300)
    const after = [await color('norte'), await color('sul')]
    if (before[0] === before[1] || after[0] !== before[1] || after[1] !== before[0]) problems.push(`a demonstração não trocou as identidades: ${before} e ${after}`)
    if (await around() !== page0) problems.push('trocar a identidade do exemplo mudou a página em volta')
  } catch { problems.push('a abertura não mostra as duas identidades lado a lado') }
  await page.close()
}

await chrome.close()
server.close()
for (const problem of problems) console.log(`✗ ${problem}`)
console.log(`${docs.length} páginas, ${paths.length} arquivos e ${entries.length} entradas do índice: ${problems.length} problemas`)
process.exitCode = problems.length ? 1 : 0
