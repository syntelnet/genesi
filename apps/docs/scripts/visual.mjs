// Duas perguntas diferentes sobre as fotos das histórias:
//   regressão   a mudança alterou o que já existia? Compara com a main.
//     node scripts/visual.mjs shoot --dir storybook-static --out shots/head
//     node scripts/visual.mjs compare --base shots/base --head shots/head --out shots/diff [--fail]
//   paridade    o React desenha o mesmo que o Vue? Compara os dois lados da mesma revisão.
//     node scripts/visual.mjs parity --vue storybook-static --react storybook-static/react --out shots/paridade [--photos shots/head]
// Na regressão, sem --fail só relata: a diferença pode ser a mudança pedida. Na paridade, só passa o que está em visual/exceptions.mjs.
// Par diferente é fotografado de novo, uma vez: reprova o que se repete. Foto que não saiu e comparação sem nenhum par reprovam sempre.
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { browser, open, option, pool, retry, serve, stories } from './storybook.mjs'
import { compareSeries, confirmDifferences, difference, differences, pairStories, regressionErrors } from './visual/compare.mjs'
import { EXCEPTIONS } from './visual/exceptions.mjs'

const mode = process.argv[2]
const named = (file) => file.replace(/\.png$/, '')

/** Fotografa as histórias; devolve as que não saíram. hide: o que esconder em cada uma, com a conta de quantos achou */
async function shoot(chrome, url, ids, take) {
  const failed = []
  await pool(ids, 4, async (id) => {
    const page = await chrome.newPage({ viewport: { width: 1024, height: 768 }, reducedMotion: 'reduce', deviceScaleFactor: 1 })
    try {
      await retry(() => open(page, url, id))
      await take(page, id)
    } catch (error) {
      failed.push(`não fotografou ${id}: ${error.message.split('\n')[0]}`)
    } finally {
      await page.close()
    }
  })
  return failed
}
const finish = (errors) => {
  errors.forEach((error) => console.log(`- **reprova:** ${error}`))
  process.exit(errors.length ? 1 : 0)
}

if (mode === 'shoot') {
  const dir = option('dir', 'storybook-static')
  const out = option('out', 'shots/head')
  await mkdir(out, { recursive: true })
  const server = await serve(dir)
  const chrome = await browser()
  const list = await stories(dir, { only: option('only') })
  const failed = await shoot(chrome, server.url, list.map(({ id }) => id), (page, id) => page.screenshot({ path: join(out, `${id}.png`), fullPage: true }))
  await chrome.close()
  server.close()
  console.log(`${list.length - failed.length} de ${list.length} histórias fotografadas em ${out}`)
  finish(list.length ? failed : ['nenhuma história para fotografar'])
} else if (mode === 'compare') {
  const out = option('out', 'shots/diff')
  await mkdir(out, { recursive: true })
  const result = await compareSeries(option('base', 'shots/base'), option('head', 'shots/head'), (file, image) => writeFile(join(out, file), image))
  const { compared, changed, added, removed } = result
  const lines = [
    `# Comparação visual`,
    '',
    `${compared} histórias comparadas: ${changed.length} mudaram, ${added.length} novas, ${removed.length} saíram.`,
    '',
    ...changed.map(({ file, pixels, size }) => `- ${named(file)}: ${pixels} pixels${size ? ' (mudou de tamanho)' : ''}`),
    ...added.map((file) => `- ${named(file)}: nova`),
    ...removed.map((file) => `- ${named(file)}: saiu`),
  ]
  await writeFile(join(out, 'README.md'), lines.join('\n') + '\n')
  console.log(lines.join('\n'))
  finish(process.argv.includes('--fail') || !compared ? regressionErrors(result) : [])
} else if (mode === 'parity') {
  const out = option('out', 'shots/paridade')
  await mkdir(out, { recursive: true })
  const dirs = { vue: option('vue', 'storybook-static'), react: option('react', 'storybook-static/react') }
  const [vue, react] = await Promise.all([stories(dirs.vue), stories(dirs.react)])
  const { pairs, alone, errors } = pairStories(vue, react, EXCEPTIONS)
  const servers = { vue: await serve(dirs.vue), react: await serve(dirs.react) }
  const chrome = await browser()
  const photos = { vue: {}, react: {} }
  // As do Vue já foram tiradas para a regressão: --photos as reaproveita
  const ready = option('photos')
  if (ready) for (const id of pairs) if (existsSync(join(ready, `${id}.png`))) photos.vue[id] = await readFile(join(ready, `${id}.png`))
  /** As fotos que faltam em `into`, dos dois lados */
  const fill = async (ids, into) => {
    const failed = await Promise.all(['vue', 'react'].map((side) => shoot(chrome, servers[side].url, ids.filter((id) => !into[side][id]), async (page, id) => { into[side][id] = await page.screenshot({ fullPage: true }) })))
    errors.push(...failed.flat())
    return into
  }
  await fill(pairs, photos)

  const cases = EXCEPTIONS.filter(({ story }) => story && pairs.includes(story))
  const expected = ({ id }) => cases.some(({ story }) => story === id)
  const found = differences(pairs, photos)
  const { different: confirmed, unstable } = await confirmDifferences(found.filter((item) => !expected(item)), (ids) => fill(ids, { vue: {}, react: {} }))
  const different = [...found.filter(expected), ...confirmed]
  const explained = []
  const hidden = { vue: {}, react: {} }
  for (const side of ['vue', 'react']) errors.push(...(await shoot(chrome, servers[side].url, cases.map(({ story }) => story), async (page, id) => {
    const count = await page.evaluate((selector) => { const list = [...document.querySelectorAll(selector)]; list.forEach((element) => { element.style.visibility = 'hidden' }); return list.length }, cases.find(({ story }) => story === id).hide)
    if (!count) throw new Error('o trecho da exceção não existe na página')
    hidden[side][id] = await page.screenshot({ fullPage: true })
  })))
  for (const { id, pixels, size, image } of different) {
    const exception = cases.find(({ story }) => story === id)
    const rest = exception && hidden.vue[id] && hidden.react[id] ? difference(hidden.vue[id], hidden.react[id]) : { pixels, size, image }
    if (exception && !rest.pixels && !rest.size) { explained.push({ id, pixels, why: exception.why }); continue }
    if (rest.image) await writeFile(join(out, `${id}.png`), rest.image)
    errors.push(`${id}: ${rest.pixels} pixels${rest.size ? ' (tamanho diferente)' : ''}${exception ? ', fora do trecho da exceção' : ''}`)
  }
  errors.push(...cases.filter(({ story }) => !different.some(({ id }) => id === story)).map(({ story }) => `exceção sobrando: ${story} já é igual nos dois`))
  await chrome.close()
  Object.values(servers).forEach((server) => server.close())
  const lines = [
    '# Paridade React × Vue',
    '',
    `${pairs.length} pares comparados: ${pairs.length - different.length} iguais, ${explained.length} com diferença explicada. ${alone.length} histórias só de um lado, explicadas.`,
    '',
    ...explained.map(({ id, pixels, why }) => `- ${id}: ${pixels} pixels. ${why}`),
    ...unstable.map(({ id, pixels }) => `- ${id}: ${pixels} pixels só na primeira foto, e igual na segunda`),
  ]
  await writeFile(join(out, 'README.md'), lines.join('\n') + '\n')
  console.log(lines.join('\n'))
  finish(errors)
} else {
  console.log('Use: visual.mjs shoot | compare | parity')
  process.exit(2)
}
