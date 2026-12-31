// Slides e memorando com as duas identidades, em Vue e em React, fora do workspace: os mesmos valores da tela, cada formato na sua medida.
//   node experiments/identity/install.mjs --out ~/ensaio      monta os consumidores (depois de corepack pnpm build)
//   node experiments/formats/check.mjs --out ~/ensaio [--only vue-tw3] [--base neutra]
import assert from 'node:assert/strict'
import { mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { serve } from '../../reference/contract.mjs'
import { KINDS, option } from '../../reference/lib.mjs'
import { BASES, output } from '../identity/install.mjs'
import { clean, readPdf } from '../planning/pdf.mjs'

const out = output()
const kinds = option('only') ? [option('only')] : KINDS
const bases = option('base') ? [option('base')] : Object.keys(BASES)
const evidence = join(out, 'evidencias')
mkdirSync(evidence, { recursive: true })
const tight = (text) => text.replace(/\s+/g, '')
const CASES = ['exemplo', 'titulo-longo', 'sem-previsao', 'no-prazo', 'longa']
/** Uma família que não existe, e no lugar dela a Verdana, bem mais larga que a Arial e a Georgia: o pior caso da reserva */
const FALLBACK = "[data-genesi-scope] { --font-text: 'Fonte Que Falta', Verdana, sans-serif !important; --font-heading: 'Fonte Que Falta', Verdana, sans-serif !important; }"

/** Texto fora do slide, ou um por cima do outro */
const crowded = () => [...document.querySelectorAll('.fmt-canvas')].flatMap((canvas) => {
  const box = canvas.getBoundingClientRect()
  const texts = []
  const walker = document.createTreeWalker(canvas, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) if (walker.currentNode.textContent.trim()) { const range = document.createRange(); range.selectNodeContents(walker.currentNode); for (const { left, right, top, bottom } of range.getClientRects()) texts.push({ text: walker.currentNode.textContent.trim(), node: walker.currentNode, left, right, top, bottom }) }
  const slack = box.width / 200
  const outside = texts.filter((item) => item.left < box.left + slack || item.right > box.right - slack || item.top < box.top + slack || item.bottom > box.bottom - slack).map(({ text }) => `fora: ${text}`)
  // A caixa da linha é mais alta que a letra: um quarto dela pode encostar na vizinha
  const inset = (item) => (item.bottom - item.top) / 4
  const over = texts.flatMap((one, at) => texts.slice(at + 1).filter((other) => one.node !== other.node && one.left < other.right - 1 && other.left < one.right - 1 && one.top + inset(one) < other.bottom - inset(other) && other.top + inset(other) < one.bottom - inset(one)).map((other) => `${one.text} sobre ${other.text}`))
  return [...outside, ...over]
})

async function scenes(kind, base) {
  const { chromium } = createRequire(join(out, kind, 'package.json'))('playwright')
  const axe = createRequire(join(import.meta.dirname, '../../apps/docs/package.json')).resolve('axe-core/axe.min.js')
  const server = await serve(join(out, kind, BASES[base]))
  const chrome = await chromium.launch()
  const results = [], waiting = []
  const scene = (name, act, options = {}) => waiting.push([waiting.length, name, act, options])
  async function play([at, name, act, options]) {
    const context = await chrome.newContext({ viewport: { width: 1100, height: 900 }, ...options })
    const page = await context.newPage()
    const problems = []
    page.setDefaultTimeout(15000)
    page.on('pageerror', (error) => problems.push(error.message))
    page.on('console', (message) => ['error', 'warning'].includes(message.type()) && problems.push(message.text()))
    page.open = async (query, css) => { await page.goto(`${server.url}/?${query}`); await page.locator('[data-planning], [data-slides], [data-memo]').first().waitFor(); if (css) await page.addStyleTag({ content: css }) }
    try {
      await act(page)
      assert.deepEqual(problems, [], 'console sem erros')
      results[at] = `  ✓ ${name}`
    } catch (error) { results[at] = `  ✗ ${name}\n      ${String(error.message).split('\n').slice(0, 16).join('\n      ')}` } finally { await context.close() }
  }
  const all = (page) => page.locator('.fmt-bar button').last().click()
  const slides = async (page) => (await page.locator('.fmt-slide').allTextContents()).map(clean)
  const rows = (page, scope) => page.locator(`${scope} tbody tr`).evaluateAll((list) => list.map((row) => [...row.children].slice(0, 5).map((cell) => (cell.querySelector('.font-medium') ?? cell).textContent.trim())))

  for (const id of ['norte', 'sul']) scene(`${id}: slides e memorando dizem o mesmo que a tela operacional`, async (page) => {
    for (const [locale, due, forecast, deviation, late] of [['pt-BR', '12/03/2027', '19/03/2027', '+7 dias', '7 dias'], ['en-US', '03/12/2027', '03/19/2027', '+7 days', '7 days']]) {
      await page.open(`planejamento&id=${id}&idioma=${locale}`)
      const table = await rows(page, '[data-table]')
      const measured = clean(await page.locator('[data-at]').textContent())
      assert.deepEqual(table[1].slice(1, 4), [due, forecast, deviation])
      await page.open(`formatos=tudo&id=${id}&idioma=${locale}`)
      const [opening, chart, decision] = await slides(page)
      assert.deepEqual([due, forecast, deviation, measured].filter((part) => !opening.includes(part)), [], 'abertura')
      assert.ok(chart.includes(late) && chart.includes(measured))
      for (const row of table) assert.ok(chart.includes(row[3]), `evidência: ${row[3]}`)
      assert.equal(await page.locator('.fmt-decision li').count(), 2)
      assert.ok(decision.includes(locale === 'pt-BR' ? 'até 10/03/2027' : 'by 03/10/2027'))
      assert.deepEqual(await rows(page, '[data-memo]'), table, 'tabela do memorando')
      assert.ok(clean(await page.locator('[data-memo]').textContent()).includes(measured))
    }
  })
  scene('um registro trocado muda a tela, os slides, o memorando e o PDF', async (page) => {
    for (const [previsao, wanted, title] of [['2027-03-25', '+13 dias', 'passa para 25/03/2027'], ['2027-03-12', '0 dia', 'mantém o prazo de 12/03/2027'], ['', 'Sem previsão', 'ainda não tem nova previsão']]) {
      await page.open(`planejamento&previsao=${previsao}`)
      assert.equal(await page.locator('[data-deviation]').textContent(), wanted)
      const screen = await page.locator('[data-planning]').textContent()
      await page.open(`formatos=tudo&previsao=${previsao}`)
      const [opening] = await slides(page)
      assert.ok(opening.includes(wanted) && opening.includes(title), opening)
      const whole = await page.locator('#app').textContent()
      const printed = (await readPdf(out, await page.pdf({ preferCSSPageSize: true }))).map(({ text }) => text).join(' ')
      assert.ok(tight(printed).includes(tight(wanted)) && tight(printed).includes(tight(title)))
      for (const [where, text] of Object.entries({ screen, whole, printed })) assert.doesNotMatch(tight(text), /19\/03\/2027|[+−-]?\b7dias/, `${where}: sobrou o valor antigo`)
    }
  })
  for (const id of ['norte', 'sul']) for (const [name, css] of [['', undefined], [', sem a fonte da identidade', FALLBACK]]) scene(`${id}: todo texto cabe no slide${name}`, async (page) => {
    for (const locale of ['pt-BR', 'en-US']) for (const sample of [...CASES, 'exemplo&previsao=2027-03-25', 'exemplo&previsao=2028-03-12', 'exemplo&previsao=2030-03-12']) {
      await page.open(`formatos=slides&id=${id}&idioma=${locale}&caso=${sample}`, css)
      await all(page)
      for (const width of [1100, 390]) {
        await page.setViewportSize({ width, height: 900 })
        assert.deepEqual(await page.evaluate(crowded), [], `${sample}, ${locale}, ${width}px`)
      }
    }
  })
  scene('cada formato tem a sua escala, e a unidade não se separa do número', async (page) => {
    for (const id of ['norte', 'sul']) {
      await page.open(`formatos=tudo&id=${id}`)
      await all(page)
      const { slide, memo, broken } = await page.evaluate(() => {
        const sizes = (scope) => [...document.querySelectorAll(`${scope} *`)].filter((node) => [...node.childNodes].some((child) => child.nodeType === 3 && child.textContent.trim())).map((node) => parseFloat(getComputedStyle(node).fontSize))
        const width = document.querySelector('.fmt-slide').clientWidth
        const lines = (node) => { const range = document.createRange(); range.selectNodeContents(node); return new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size }
        return { slide: sizes('.fmt-slide').map((size) => (size / width) * 960), memo: sizes('[data-memo]').map((size) => size * 0.75), broken: [...document.querySelectorAll('.fmt-value')].filter((node) => lines(node) > 1 || !/[a-zã]/i.test(node.textContent)).map((node) => node.textContent) }
      })
      // Em pontos: o slide numa tela de 13,33 pol de largura, e o memorando no papel
      assert.ok(Math.min(...slide) >= 14 && Math.max(...slide) >= 40, `slide de ${Math.min(...slide)} a ${Math.max(...slide)} pt`)
      assert.ok(Math.min(...memo) >= 9 && Math.max(...memo) <= 18, `memorando de ${Math.min(...memo)} a ${Math.max(...memo)} pt`)
      assert.deepEqual(broken, [])
    }
  })
  scene('sem gráfico, os dois formatos dizem por quê, sem eixo nem zero inventado', async (page) => {
    await page.open('formatos=tudo&caso=sem-previsao')
    assert.equal(await page.locator('.fmt-bars, figure').count(), 0)
    assert.ok((await slides(page))[1].includes('Nenhum item tem previsão. Não há desvio a mostrar.'))
    assert.ok((await page.locator('[data-memo]').textContent()).includes('Sem gráfico: nenhum item tem previsão.'))
    assert.doesNotMatch(await page.locator('#app').textContent(), /\b0 dia/)
  })
  scene('a apresentação obedece ao teclado e diz onde está', async (page) => {
    await page.open('formatos=slides')
    const deck = page.locator('[data-slides]')
    const now = async () => [await page.locator('.fmt-slide:visible').getAttribute('aria-label'), clean(await deck.locator('[aria-live]').textContent())]
    await page.keyboard.press('Tab')
    assert.equal(await deck.evaluate((node) => node === document.activeElement), true, 'a primeira parada do Tab')
    assert.deepEqual(await now(), ['1 de 3', '1 de 3: Manual de montagem passa para 19/03/2027'])
    for (const [key, wanted] of [['ArrowLeft', '1 de 3'], ['ArrowRight', '2 de 3'], ['PageDown', '3 de 3'], ['Space', '3 de 3'], ['Home', '1 de 3'], ['End', '3 de 3'], ['PageUp', '2 de 3']]) { await page.keyboard.press(key); assert.equal((await now())[0], wanted, key) }
    assert.equal((await now())[1], '2 de 3: O maior atraso é de 7 dias')
    await page.getByRole('button', { name: 'Slide anterior' }).focus()
    await page.keyboard.press('Space')
    assert.equal((await now())[0], '1 de 3', 'no botão, o espaço é do botão')
  })
  const motion = (page) => page.evaluate(() => [...document.querySelectorAll('.fmt-canvas')].filter((node) => node.checkVisibility()).map((node) => getComputedStyle(node).animationName))
  scene('a troca é animada', async (page) => {
    await page.open('formatos=slides')
    assert.deepEqual(await motion(page), ['none'], 'o primeiro não entra em movimento')
    await page.locator('[data-slides]').press('ArrowRight')
    assert.deepEqual(await motion(page), ['fmt-enter'])
    const one = await slides(page)
    await all(page)
    assert.deepEqual([await motion(page), await slides(page)], [['none', 'none', 'none'], one], 'a versão parada traz os três, com o mesmo texto')
  }, { reducedMotion: 'no-preference' })
  scene('com menos movimento, só troca', async (page) => {
    await page.open('formatos=slides')
    await page.locator('[data-slides]').press('End')
    assert.deepEqual(await motion(page), ['none'])
  }, { reducedMotion: 'reduce' })
  for (const mode of ['light', 'dark']) scene(`regras do axe, ${mode}, tela larga e celular`, async (page) => {
    await page.open(`formatos=tudo&id=${mode === 'dark' ? 'sul' : 'norte'}&modo=${mode}`)
    await page.addScriptTag({ path: axe })
    await all(page)
    for (const width of [1100, 390]) {
      await page.setViewportSize({ width, height: 844 })
      assert.deepEqual(await page.evaluate(async () => (await window.axe.run(document, { rules: { region: { enabled: false }, 'landmark-one-main': { enabled: false }, 'page-has-heading-one': { enabled: false } } })).violations.map((item) => `${item.id}: ${item.nodes[0].target}`)), [])
      const [content, screen] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth])
      assert.ok(content <= screen, `a página tem ${content}px numa tela de ${screen}px`)
    }
  })

  const SLIDE = [960, 540], SHEET = [595, 842]
  const sizes = (pages) => pages.map(({ width, height }) => [Math.round(width), Math.round(height)])
  for (const id of ['norte', 'sul']) scene(`${id}: três slides e uma folha A4 no mesmo PDF, em texto`, async (page) => {
    await page.open(`formatos=tudo&id=${id}&modo=dark`)
    const pages = await readPdf(out, await page.pdf({ path: join(evidence, `formatos-${id}-${kind}-${base}.pdf`), preferCSSPageSize: true, tagged: true }))
    assert.deepEqual(sizes(pages), [SLIDE, SLIDE, SLIDE, SHEET])
    assert.ok(tight(pages[0].text).includes('+7dias') && pages[1].text.includes('O maior atraso é de 7 dias') && tight(pages[2].text).includes('até10/03/2027'))
    assert.deepEqual(pages.slice(0, 3).map(({ headings }) => headings), [['H2'], ['H2'], ['H2']], 'um título por slide, para o leitor de tela')
    assert.deepEqual(pages[3].headings, ['H2', 'H3', 'H3', 'H3'])
    assert.deepEqual(['Ver todos', 'Tela cheia'].filter((text) => pages.some((sheet) => sheet.text.includes(text))), [])
    assert.equal(await page.locator('#app img, #app canvas, #app video').count(), 0, 'nada é foto de tela')
    const [, , , memo] = pages
    assert.deepEqual(memo.items.filter(({ x, y, width }) => x < 50.4 || x + width > memo.width - 50.4 || y < 45).map(({ text }) => text), [], 'fora da margem')
    // No papel, o fundo é o claro mesmo a partir do tema escuro
    await page.emulateMedia({ media: 'print' })
    assert.ok((await page.locator('.fmt-slide').last().evaluate((node) => getComputedStyle(node).backgroundColor)).match(/\d+/g).slice(0, 3).every((channel) => channel > 230))
  })
  scene('o papel de cada formato resiste a um @page posterior da página', async (page) => {
    await page.open('formatos=tudo', '@page { size: A5; margin: 30mm; }')
    assert.deepEqual(sizes(await readPdf(out, await page.pdf({ preferCSSPageSize: true }))), [SLIDE, SLIDE, SLIDE, SHEET])
  })
  scene('memorando: uma folha com qualquer conteúdo curto, mesmo sem a fonte', async (page) => {
    for (const id of ['norte', 'sul']) for (const css of [undefined, FALLBACK]) for (const sample of CASES.slice(0, 4)) {
      await page.open(`formatos=memo&id=${id}&caso=${sample}`, css)
      assert.deepEqual(sizes(await readPdf(out, await page.pdf({ preferCSSPageSize: true }))), [SHEET], `${id}, ${sample}, ${css ? 'sem a fonte' : 'com a fonte'}`)
    }
  })
  scene('memorando de 40 itens: a tabela continua, com cabeçalho em cada folha', async (page) => {
    await page.open('formatos=memo&caso=longa')
    const pages = await readPdf(out, await page.pdf({ path: join(evidence, `memorando-longo-${kind}-${base}.pdf`), preferCSSPageSize: true }))
    const table = pages.filter(({ text }) => (text.match(/08\/03\/2027/g) ?? []).length > 1)
    assert.ok(table.length >= 2)
    assert.deepEqual(table.filter(({ text }) => !text.includes('Situação')).length, 0)
    assert.equal(pages.reduce((sum, { text }) => sum + (text.match(/Crítico|Atenção|No prazo/g) ?? []).length, 0), 32)
  })

  // Três cenas por vez: não dependem uma da outra
  await Promise.all(Array.from({ length: 3 }, async () => { while (waiting.length) await play(waiting.shift()) }))
  await chrome.close()
  server.close()
  return [`${kind}, base ${base}`, ...results]
}

const lines = []
for (const kind of kinds) lines.push(...(await Promise.all(bases.map((base) => scenes(kind, base)))).flat())
console.log(lines.join('\n'))
const all = lines.filter((line) => /^ {2}[✓✗]/.test(line))
const failed = all.filter((line) => line.startsWith('  ✗')).length
console.log(`\n${all.length - failed} de ${all.length} conferências`)
process.exitCode = failed ? 1 : 0
