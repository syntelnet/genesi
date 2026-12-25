// Comparação visual: foto de cada história, e a diferença entre duas séries de fotos (a da main e a da mudança).
//   node scripts/visual.mjs shoot --dir storybook-static --out shots/head
//   node scripts/visual.mjs compare --base shots/base --head shots/head --out shots/diff [--fail]
// Sem --fail, só relata: a diferença pode ser a mudança pedida. O relatório diz quais histórias mudaram.
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import pixelmatch from 'pixelmatch'
import { PNG } from 'pngjs'
import { browser, open, option, pool, retry, serve, stories } from './storybook.mjs'

const mode = process.argv[2]

if (mode === 'shoot') {
  const dir = option('dir', 'storybook-static')
  const out = option('out', 'shots/head')
  await mkdir(out, { recursive: true })
  const server = await serve(dir)
  const chrome = await browser()
  const list = await stories(dir, { only: option('only') })
  await pool(list, 4, async (story) => {
    const page = await chrome.newPage({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce', deviceScaleFactor: 1 })
    try {
      await retry(() => open(page, server.url, story.id))
      await page.screenshot({ path: join(out, `${story.id}.png`), fullPage: true })
    } catch (error) {
      console.log(`não fotografou ${story.id}: ${error.message}`)
    } finally {
      await page.close()
    }
  })
  await chrome.close()
  server.close()
  console.log(`${list.length} histórias fotografadas em ${out}`)
} else if (mode === 'compare') {
  const base = option('base', 'shots/base')
  const head = option('head', 'shots/head')
  const out = option('out', 'shots/diff')
  await mkdir(out, { recursive: true })
  const changed = []
  const added = []
  for (const file of (await readdir(head)).filter((name) => name.endsWith('.png'))) {
    if (!existsSync(join(base, file))) {
      added.push(file)
      continue
    }
    const [a, b] = await Promise.all([readFile(join(base, file)), readFile(join(head, file))]).then((files) => files.map((data) => PNG.sync.read(data)))
    const width = Math.max(a.width, b.width)
    const height = Math.max(a.height, b.height)
    const pad = (png) => {
      if (png.width === width && png.height === height) return png.data
      const canvas = new PNG({ width, height })
      PNG.bitblt(png, canvas, 0, 0, png.width, png.height, 0, 0)
      return canvas.data
    }
    const diff = new PNG({ width, height })
    const pixels = pixelmatch(pad(a), pad(b), diff.data, width, height, { threshold: 0.1 })
    if (pixels > 0) {
      changed.push({ file, pixels, size: a.width !== b.width || a.height !== b.height })
      await writeFile(join(out, file), PNG.sync.write(diff))
    }
  }
  const removed = (await readdir(base)).filter((name) => name.endsWith('.png') && !existsSync(join(head, name)))
  const lines = [
    `# Comparação visual`,
    '',
    `${changed.length} histórias mudaram, ${added.length} novas, ${removed.length} saíram.`,
    '',
    ...changed.map(({ file, pixels, size }) => `- ${file.replace(/\.png$/, '')}: ${pixels} pixels${size ? ' (mudou de tamanho)' : ''}`),
    ...added.map((file) => `- ${file.replace(/\.png$/, '')}: nova`),
    ...removed.map((file) => `- ${file.replace(/\.png$/, '')}: saiu`),
  ]
  await writeFile(join(out, 'README.md'), lines.join('\n') + '\n')
  console.log(lines.join('\n'))
  process.exit(process.argv.includes('--fail') && changed.length ? 1 : 0)
} else {
  console.log('Use: visual.mjs shoot | compare')
  process.exit(2)
}
