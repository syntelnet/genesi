// Fotos de todas as histórias dos dois Storybooks, nos dois temas, com as peças do próprio checkout de referência.
// As histórias que mostram a marca vão para a pasta dela.
//   node reference/photos.mjs --artifacts ~/x --out fotos            (a referência)
//   node reference/photos.mjs --artifacts ~/x --out tmp/repeticao --against fotos    (outra série, comparada com ela)
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { artifacts, json, option, save, sha256 } from './lib.mjs'

const root = artifacts()
const out = join(root, option('out', 'fotos'))
if (existsSync(out)) throw new Error(`${out} já existe: uma referência não se regrava. Escolha outra pasta em --out`)
const checkout = option('checkout', join(root, 'checkout'))
const { browser, open, pool, retry, serve, stories } = await import(join(checkout, 'apps/docs/scripts/storybook.mjs'))
// Pelo nome da história ou pelo que ela desenha. Os logotipos fictícios dos exemplos (Acme) são neutros
const BRAND = /syntel|brain-?red/i
// A história tem relógio próprio (setInterval): a foto depende do instante. Sai na série, e não na comparação
const UNSTABLE = ['componentes-progressbar--animado']
const unstable = (key) => UNSTABLE.some((id) => key.includes(id))
const base = option('against') && json(join(root, option('against'), 'fotos.json')).photos
// O gráfico desenha uma vez só e não refaz o texto quando a fonte chega: com ela já carregada, a história se monta de novo
const remountCanvas = async (storyId) => {
  const before = [...document.querySelectorAll('canvas')]
  if (!before.length) return
  await document.fonts.ready
  window.__STORYBOOK_PREVIEW__.channel.emit('forceRemount', { storyId })
  for (let wait = 0; wait < 100 && before.some((canvas) => canvas.isConnected); wait++) await new Promise((resolve) => setTimeout(resolve, 50))
  if (before.some((canvas) => canvas.isConnected) || !document.querySelector('canvas')) throw new Error('o gráfico não se montou de novo')
  await new Promise((resolve) => setTimeout(resolve, 300))
}
const chrome = await browser()
const failed = []
const varied = []
const photos = {}
await Promise.all(Object.entries({ vue: 'apps/docs/storybook-static', react: 'apps/docs-react/storybook-static' }).map(async ([adapter, dir]) => {
  const server = await serve(join(checkout, dir))
  const list = (await stories(join(checkout, dir), {})).flatMap((story) => ['light', 'dark'].map((theme) => ({ story, theme })))
  await pool(list, 5, async ({ story, theme }) => {
    const shoot = async () => {
      const page = await chrome.newPage({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce', deviceScaleFactor: 1, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo' })
      try {
        await retry(() => open(page, server.url, story.id, theme))
        // Ícones e imagens que só chegam depois do primeiro desenho
        await page.waitForLoadState('networkidle')
        await page.evaluate(remountCanvas, story.id)
        await page.evaluate(async () => {
          await Promise.all([...document.images].map((image) => image.decode().catch(() => {})))
          await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        })
        const branded = BRAND.test(story.id) || (await page.evaluate(() => Boolean(document.querySelector('a[href*="syntel"], img[src*="syntel"], svg[data-brain-red]'))))
        const folder = join(out, branded ? 'marca' : 'neutro', adapter, theme)
        mkdirSync(folder, { recursive: true })
        const file = join(folder, `${story.id}.png`)
        await page.screenshot({ path: file, fullPage: true })
        const png = readFileSync(file)
        const key = file.slice(out.length + 1)
        photos[key] = { sha256: sha256(file), width: png.readUInt32BE(16), height: png.readUInt32BE(20) }
        return key
      } finally {
        await page.close()
      }
    }
    try {
      let key = await shoot()
      // Uma mudança se repete em toda foto; a suavização de uma borda, que varia sozinha, não
      for (let again = 0; base && base[key]?.sha256 !== photos[key].sha256 && !unstable(key) && again < 5; again++) {
        key = await shoot()
        if (base[key]?.sha256 === photos[key].sha256) varied.push(key)
      }
    } catch (error) {
      failed.push(`${adapter} ${theme} ${story.id}: ${error.message.split('\n')[0]}`)
    }
  })
  server.close()
}))
const version = chrome.version()
await chrome.close()
save(join(out, 'fotos.json'), { browser: `Chromium ${version}`, viewport: '1024x768', scale: 1, reducedMotion: true, unstable: UNSTABLE, photos: Object.fromEntries(Object.entries(photos).sort()) })
console.log(`${Object.keys(photos).length} fotos em ${out}${failed.length ? `\n✗ ${failed.length} não saíram\n    ${failed.join('\n    ')}` : ''}`)
let changed = []
if (base) {
  changed = [...new Set([...Object.keys(base), ...Object.keys(photos)])].filter((key) => base[key]?.sha256 !== photos[key]?.sha256 && !unstable(key))
  console.log(changed.length ? `✗ ${changed.length} fotos diferentes\n    ${changed.slice(0, 30).join('\n    ')}` : `✓ iguais a ${option('against')}, byte a byte, fora ${UNSTABLE.length} história com relógio próprio`)
  if (varied.length) console.log(`${varied.length} só ficaram iguais ao repetir a foto\n    ${varied.join('\n    ')}`)
}
process.exit(failed.length || changed.length ? 1 : 0)
