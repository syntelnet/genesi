// O que saiu do site continua valendo para quem usa os pacotes publicados: a marca, as fontes, o crédito e os lugares guardados da
// casca. Abre o Storybook de compatibilidade, que tem o tema publicado e nunca vai para o site. O mesmo roteiro serve aos dois.
//   pnpm build-storybook:compat && pnpm --filter @syntelnet/docs compat                (React: --dir compat-static/react)
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { browser, open, option, serve } from './storybook.mjs'

const dir = option('dir', 'compat-static')
const { entries } = JSON.parse(await readFile(join(dir, 'index.json'), 'utf8'))
// As páginas da marca são só do Vue
const vue = Object.values(entries).some(({ importPath }) => importPath.includes('ui-vue'))
const server = await serve(dir)
const chrome = await browser()
let failed = 0

async function scene(name, run, story) {
  const page = await chrome.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(5000)
  const fonts = []
  page.on('response', (response) => /\.woff2$/.test(response.url()) && response.ok() && fonts.push(response.url()))
  try {
    if (story) await open(page, server.url, story)
    await run(page, fonts)
    console.log(`✓ ${name}`)
  } catch (error) {
    failed++
    console.log(`✗ ${name}\n  ${String(error.message).split('\n').slice(0, 8).join('\n  ')}`)
  } finally { await page.close() }
}
const legacy = (name) => `compatibilidade-entrada-publicada--${name}`
const home = (page) => page.locator('header a', { hasText: 'Ir para o início' })
const room = (page) => page.locator('main').evaluate((node) => getComputedStyle(node).paddingBottom)

await scene('as histórias da marca e da rota de transição estão aqui', async () => {
  const titles = new Set(Object.values(entries).map(({ title }) => title))
  for (const title of ['Compatibilidade/BrainRed', 'Compatibilidade/SyntelCredit', 'Compatibilidade/Entrada publicada', ...(vue ? ['Marca/Origem', 'Marca/Logotipo', 'Marca/Paleta'] : [])]) assert.ok(titles.has(title), title)
})
await scene('casca com crédito: o endereço leva a origem, e o menu minimiza', async (page) => {
  assert.match(await page.locator('footer a').getAttribute('href'), /utm_source=exemplo.*utm_campaign=rodape|utm_campaign=rodape.*utm_source=exemplo/)
  assert.equal(await room(page), '40px')
  await page.getByRole('button', { name: 'Minimizar menu' }).click()
  assert.match(await home(page).innerText(), /^A\s/)
}, legacy('casca-com-credito'))
await scene('casca vazia: logotipo e rodapé continuam com o lugar guardado', async (page) => {
  assert.deepEqual([await home(page).count(), await room(page)], [1, '40px'])
}, legacy('casca-vazia'))
await scene('entrada com crédito: o símbolo carrega', async (page) => {
  const image = page.locator('a[href*="utm_campaign=entrada"] img:visible, a[href*="utm_campaign=entrada"] svg:visible').first()
  assert.ok(await image.evaluate((node) => node.tagName !== 'IMG' || node.naturalWidth > 0))
}, legacy('entrada-com-credito'))
await scene('sugestões de cor: o carmim na frente', async (page) => {
  await page.getByRole('button').first().click()
  assert.match(await page.locator('[role=dialog], [data-reka-popper-content-wrapper], [data-scope=popover]').last().innerHTML(), /960018|150, 0, 24/i)
}, legacy('sugestoes-de-cor'))
await scene('tema e fontes publicados: botão preto, foco e link em carmim, Inter e Archivo', async (page, fonts) => {
  const seen = await page.evaluate(() => { const style = getComputedStyle(document.documentElement); return [getComputedStyle(document.querySelector('#storybook-root button')).backgroundColor, style.getPropertyValue('--link').trim(), style.getPropertyValue('--ring').trim(), getComputedStyle(document.body).fontFamily.split(',')[0].replaceAll('"', '')] })
  assert.deepEqual(seen, ['rgb(22, 22, 22)', '150 0 24', '150 0 24', 'Inter Variable'])
  await page.evaluate(() => Promise.all([document.fonts.load('16px "Inter Variable"'), document.fonts.load('16px "Archivo Variable"')]))
  for (const name of ['inter', 'archivo']) assert.ok(fonts.some((url) => url.includes(name)), `a fonte ${name} não chegou`)
}, 'componentes-button--livre')
if (vue) await scene('as páginas da marca abrem com os logotipos', async (page) => {
  for (const id of ['marca-origem--visão-geral', 'marca-logotipo--visão-geral', 'marca-paleta--visão-geral']) {
    await page.goto(`${server.url}/iframe.html?viewMode=docs&id=${encodeURIComponent(id)}`)
    await page.locator('.sbdocs-content h1').first().waitFor()
    assert.ok(await page.locator('.origin-hero, .brand-tile').count(), `${id}: vazia`)
    assert.equal(await page.evaluate(async () => { const list = [...document.querySelectorAll('.sbdocs-content img')]; await Promise.all(list.map((item) => item.decode().catch(() => {}))); return list.filter((item) => !item.naturalWidth).length }), 0)
  }
})

await chrome.close()
server.close()
process.exitCode = failed ? 1 : 0
