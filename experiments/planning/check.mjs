// O mesmo prazo no gráfico, na tabela, na cena, no leitor de tela e no papel, com as duas identidades, em Vue e em React, fora do workspace.
//   node experiments/identity/install.mjs --out ~/ensaio      monta os consumidores (depois de corepack pnpm build)
//   node experiments/planning/check.mjs --out ~/ensaio [--only vue-tw3] [--base neutra] [--cost]
// O PDF é lido com o pdfjs-dist, instalado na pasta do ensaio e fora deste repositório. --cost mede só o peso de cada import.
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { serve } from '../../reference/contract.mjs'
import { KINDS, option, run } from '../../reference/lib.mjs'
import { BASES, output } from '../identity/install.mjs'
import { readPdf } from './pdf.mjs'

const out = output()
const kinds = option('only') ? [option('only')] : KINDS
const bases = option('base') ? [option('base')] : Object.keys(BASES)
const evidence = join(out, 'evidencias')
mkdirSync(evidence, { recursive: true })

// Escritos à mão: se a conta ou o formato mudarem, a conferência acusa
const EXPECTED = {
  'pt-BR': { at: '05/03/2027, 14:30', rows: [['Roteiro de testes', '08/03/2027', '08/03/2027', '0 dia', 'No prazo'], ['Manual de montagem', '12/03/2027', '19/03/2027', '+7 dias', 'Crítico'], ['Treinamento da equipe', '15/03/2027', '12/03/2027', '−3 dias', 'No prazo'], ['Contagem do estoque', '22/03/2027', 'Sem previsão', 'Sem previsão', 'Sem previsão'], ['Abertura ao público', '27/03/2027', '29/03/2027', '+2 dias', 'Atenção']], frames: 'Ver quadro a quadro', action: 'até 10/03/2027' },
  'en-US': { at: '03/05/2027, 02:30 PM', rows: [['Test script', '03/08/2027', '03/08/2027', '0 days', 'On time'], ['Assembly manual', '03/12/2027', '03/19/2027', '+7 days', 'Critical'], ['Support team training', '03/15/2027', '03/12/2027', '−3 days', 'On time'], ['Stock count', '03/22/2027', 'No forecast', 'No forecast', 'No forecast'], ['Opening day', '03/27/2027', '03/29/2027', '+2 days', 'Attention']], frames: 'See still frames', action: 'by 03/10/2027' },
}
// chart-1 e primary de cada identidade: o gráfico usa a primeira, e nunca a segunda
const COLORS = { norte: { light: ['91 63 160', '0 84 120'], dark: ['185 162 245', '120 200 230'] }, sul: { light: ['31 111 120', '150 60 24'], dark: ['98 196 204', '255 176 120'] } }

const clean = (text) => text.replace(/\s+/g, ' ').trim()
const luminance = (rgb) => rgb.map((item) => item / 255).map((item) => (item <= 0.04045 ? item / 12.92 : ((item + 0.055) / 1.055) ** 2.4)).reduce((sum, item, at) => sum + item * [0.2126, 0.7152, 0.0722][at], 0)

const count = (text, part) => text.split(part).length - 1
/** O texto sem os espaços: o PDF quebra a linha onde a coluna acaba */
const tight = (text) => text.replace(/\s+/g, '')

/** Anota o que se escreve e com que cor se pinta em todo canvas da página */
const recorder = () => {
  window.__ink = { text: [], fill: [] }
  const { fillText, fill } = CanvasRenderingContext2D.prototype
  CanvasRenderingContext2D.prototype.fillText = function (text, ...rest) { window.__ink.text.push(String(text)); return fillText.call(this, text, ...rest) }
  CanvasRenderingContext2D.prototype.fill = function (...rest) { window.__ink.fill.push(this.fillStyle); return fill.apply(this, rest) }
}

async function scenes(kind, base) {
  const { chromium } = createRequire(join(out, kind, 'package.json'))('playwright')
  const axe = createRequire(join(import.meta.dirname, '../../apps/docs/package.json')).resolve('axe-core/axe.min.js')
  const server = await serve(join(out, kind, BASES[base]))
  const chrome = await chromium.launch()
  const results = []
  async function scene(name, query, act, options = {}) {
    const context = await chrome.newContext({ viewport: { width: 1000, height: 900 }, ...options })
    const page = await context.newPage()
    const problems = []
    page.setDefaultTimeout(5000)
    page.on('pageerror', (error) => problems.push(error.message))
    page.on('console', (message) => ['error', 'warning'].includes(message.type()) && problems.push(message.text()))
    try {
      await page.addInitScript(recorder)
      await page.goto(`${server.url}/?planejamento&${query}`)
      await page.locator('[data-planning], [data-series]').first().waitFor()
      await page.waitForTimeout(400)
      await act(page)
      assert.deepEqual(problems, [], 'console sem erros')
      results.push(`  ✓ ${name}`)
    } catch (error) { results.push(`  ✗ ${name}\n      ${String(error.message).split('\n').slice(0, 16).join('\n      ')}`) } finally { await context.close() }
  }
  const cells = (page, scope) => page.locator(`${scope} tbody tr`).evaluateAll((rows) => rows.map((row) => [...row.children].map((cell) => (cell.querySelector('.font-medium') ?? cell).textContent.trim())))

  for (const id of ['norte', 'sul']) for (const locale of ['pt-BR', 'en-US']) await scene(`${id}, ${locale}: mesmo valor e unidade em cada saída`, `id=${id}&idioma=${locale}`, async (page) => {
    const { at, rows, frames, action } = EXPECTED[locale]
    const deviations = rows.map((row) => row[3])
    assert.match(clean(await page.locator('[data-at]').textContent()), new RegExp(at.replace(/[+]/g, '\\+')))
    const table = await cells(page, '[data-table]')
    assert.deepEqual(table.map((row) => row.slice(1, 5)), rows.map((row) => row.slice(1)), 'tabela')
    assert.ok(table.every((row, index) => row[0].startsWith(rows[index][0])))
    const ink = await page.evaluate(() => window.__ink.text)
    assert.deepEqual(deviations.filter((text) => !ink.includes(text)), [], 'escrito no gráfico')
    const spoken = await page.locator('canvas').evaluate((canvas) => canvas.closest('section').querySelector('p.sr-only').textContent)
    for (const row of rows) assert.ok(new RegExp(`${row[0]}[^;]*: ${row[3].replace('+', '\\+')}[;.]`).test(spoken), `leitor de tela: ${row[0]}`)
    await page.locator('footer button').click()
    assert.deepEqual((await page.locator('section:has(footer) table tbody tr').evaluateAll((list) => list.map((row) => row.lastElementChild.textContent))), deviations, 'tabela do gráfico')
    const [, due, forecast, deviation] = rows[1]
    const changed = clean(await page.locator('[data-change]').textContent())
    await page.getByRole('button', { name: frames }).click()
    const steps = clean(await page.locator('[data-steps]').textContent())
    for (const [where, text] of [['resumo', changed], ['quadros', steps]]) assert.deepEqual([due, forecast, deviation].filter((part) => !text.includes(part)), [], where)
    assert.ok(steps.includes(action))
  })

  for (const [id, modes] of Object.entries(COLORS)) for (const [mode, [series, brand]] of Object.entries(modes)) await scene(`${id}, ${mode}: a barra tem a cor da série, e não a da marca`, `id=${id}&modo=${mode}`, async (page) => {
    const hex = (channels) => `#${channels.split(' ').map((item) => Number(item).toString(16).padStart(2, '0')).join('')}`
    const fill = await page.evaluate(() => window.__ink.fill)
    assert.deepEqual([fill.includes(hex(series)), fill.includes(hex(brand))], [true, false])
  })

  await scene('tudo no prazo: o gráfico mostra o zero, e não diz que está vazio', 'caso=no-prazo', async (page) => {
    assert.equal((await page.evaluate(() => window.__ink.text)).filter((text) => text === '0 dia').length >= 5, true)
    assert.equal(await page.locator('canvas').count(), 1)
  })
  await scene('nenhuma previsão: diz o que falta, sem gráfico nem zero inventado', 'caso=sem-previsao', async (page) => {
    assert.equal(await page.locator('canvas').count(), 0)
    await page.getByText('Nenhum item tem previsão. Não há desvio a mostrar.').waitFor()
    assert.equal(count(await page.locator('[data-table]').textContent(), '0 dia'), 0)
  })
  await scene('cinco séries: cada uma com ponto e trama próprios, e quem falta não é zero', 'id=sul&series', async (page) => {
    await page.screenshot({ path: join(evidence, `series-${kind}-${base}.png`), fullPage: true })
    await page.addStyleTag({ content: 'html { filter: grayscale(1) }' })
    await page.screenshot({ path: join(evidence, `series-cinza-${kind}-${base}.png`), fullPage: true })
    // Barra sólida é uma cor; com trama, um padrão: quatro das cinco séries
    assert.equal(await page.evaluate(() => window.__ink.fill.some((item) => item instanceof CanvasPattern)), true)
    await page.getByRole('button', { name: 'Ver como tabela' }).first().click()
    assert.deepEqual(await page.locator('table tbody tr').nth(2).evaluate((row) => [...row.children].map((cell) => cell.textContent)), ['15/02', '14', '11', 'Sem dado', '3', '12'])
  })

  await scene('a animação obedece ao teclado', 'id=norte', async (page) => {
    const time = page.getByRole('slider', { name: 'Tempo do vídeo' })
    const now = async () => [Number(await time.getAttribute('aria-valuenow')), (await time.getAttribute('aria-valuetext')).split(', ').at(-1)]
    await time.focus()
    assert.deepEqual(await now(), [0, 'Prazo original'], 'não começa sozinha')
    await page.keyboard.press('k')
    await page.waitForTimeout(1500)
    await page.keyboard.press('Space')
    const [paused] = await now()
    assert.ok(paused >= 1, 'toca')
    await page.waitForTimeout(1200)
    assert.equal((await now())[0], paused, 'pausada, não anda')
    await page.keyboard.press('Home')
    for (const label of ['O que houve', 'Nova previsão', 'O que fazer']) { await page.keyboard.press('PageDown'); assert.equal((await now())[1], label) }
    await page.keyboard.press('End')
    assert.match(await time.getAttribute('aria-valuetext'), /^(\d:\d\d) de \1, O que fazer$/)
    assert.match(clean(await page.locator('[data-player] svg').first().textContent()), /19\/03\/2027 \+7 dias|19\/03\/2027\+7 dias/)
  })
  const places = (page) => page.evaluate(async () => {
    const seen = new Set()
    const end = performance.now() + 2800
    while (performance.now() < end) { await new Promise(requestAnimationFrame); seen.add(document.querySelector('[data-player] svg[viewBox="0 0 960 540"] g[transform]')?.getAttribute('transform')) }
    return [...seen].filter(Boolean)
  })
  // Do prazo original à nova previsão: com movimento, o marcador percorre o caminho; sem ele, só existe nas pontas
  const toForecast = async (page) => { await page.getByRole('slider', { name: 'Tempo do vídeo' }).focus(); for (const key of ['PageDown', 'PageDown', 'k']) await page.keyboard.press(key) }
  await scene('com menos movimento, o marcador só aparece nas pontas do caminho', 'id=sul', async (page) => {
    await toForecast(page)
    assert.deepEqual((await places(page)).filter((place) => !['translate(200 300)', 'translate(760 300)'].includes(place)), [])
    assert.match(await page.locator('[data-player] svg[viewBox="0 0 960 540"] g[transform]').getAttribute('transform'), /760/)
  }, { reducedMotion: 'reduce' })
  await scene('sem essa preferência, o marcador percorre o caminho', 'id=sul', async (page) => {
    await toForecast(page)
    const seen = await places(page)
    assert.ok(seen.length > 10, `${seen.length} lugares`)
  })

  for (const mode of ['light', 'dark']) await scene(`regras do axe, ${mode}, tela larga e celular`, `id=${mode === 'dark' ? 'sul' : 'norte'}&modo=${mode}`, async (page) => {
    await page.addScriptTag({ path: axe })
    for (const width of [1000, 390]) {
      await page.setViewportSize({ width, height: 844 })
      await page.waitForTimeout(300)
      assert.deepEqual(await page.evaluate(async () => (await window.axe.run(document, { rules: { region: { enabled: false }, 'landmark-one-main': { enabled: false }, 'page-has-heading-one': { enabled: false }, 'heading-order': { enabled: false } } })).violations.map((item) => `${item.id}: ${item.nodes[0].target}`)), [])
      const [content, screen] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth])
      assert.ok(content <= screen, `a página tem ${content}px numa tela de ${screen}px`)
    }
  })

  const pdf = async (page, name) => { const data = await page.pdf({ path: join(evidence, `${name}.pdf`), preferCSSPageSize: true }); return readPdf(out, data) }
  for (const id of ['norte', 'sul']) await scene(`${id}: a folha A4, do tema escuro, sai clara e completa`, `id=${id}&modo=dark`, async (page) => {
    const { at, rows, action } = EXPECTED['pt-BR']
    const pages = await pdf(page, `folha-${id}-${kind}-${base}`)
    assert.deepEqual(pages.map(({ width, height }) => [Math.round(width), Math.round(height)]), pages.map(() => [595, 842]), 'A4')
    assert.ok(pages.length <= 3, `${pages.length} folhas`)
    const all = pages.map(({ text }) => text).join(' ')
    assert.ok(all.includes(at) && tight(all).includes(tight(action)))
    // O valor aparece no resumo, no gráfico, em dois quadros, no texto do quadro 3 e na tabela
    assert.equal(count(tight(all), '+7dias'), 6, 'vezes em que o desvio aparece')
    for (const row of rows) for (const value of row.slice(1)) assert.ok(tight(all).includes(tight(value)), value)
    assert.deepEqual(['Ver como tabela', 'Ver quadro a quadro', 'Tempo do vídeo', 'Por que mudou o prazo'].filter((text) => all.includes(text)), [], 'o que não se usa no papel')
    // Margem de 14 mm dos lados e 16 mm em cima, com 1 pt de folga; embaixo, só o número da folha passa
    const loose = pages.flatMap(({ width, height, items }) => items.filter(({ text, x, y, width: size }) => x < 38.7 || x + size > width - 38.7 || y < 44.4 || (y > height - 44.4 && !/^[\d/ ]+$/.test(text))).map(({ text, x, y }) => `"${text}" em ${Math.round(x)}, ${Math.round(y)}`))
    assert.deepEqual(loose, [], 'fora da margem')
    assert.ok(pages.every(({ text }, index) => text.includes(`${index + 1} / ${pages.length}`)), 'número da folha')
  })
  await scene('o papel não depende do tema, da largura da tela nem da visualização', 'id=norte&modo=light', async (page) => {
    const read = async (query, width) => { await page.setViewportSize({ width, height: 900 }); await page.goto(`${server.url}/?planejamento&id=norte&${query}`); await page.locator('canvas').waitFor(); await page.waitForTimeout(400); return (await readPdf(out, await page.pdf({ preferCSSPageSize: true }))).map(({ text }) => text) }
    const first = await read('modo=light', 1000)
    for (const [query, width] of [['modo=dark', 1400], ['modo=light', 390], ['modo=dark&folha', 1000]]) assert.deepEqual(await read(query, width), first, `${query}, ${width}px`)
  })
  await scene('no papel, todo texto tem contraste em cinza, e cada estado continua à vista', 'id=sul&modo=dark', async (page) => {
    await page.emulateMedia({ media: 'print' })
    await page.waitForTimeout(300)
    const found = await page.evaluate(() => {
      const list = []
      const walker = document.createTreeWalker(document.querySelector('[data-planning]'), NodeFilter.SHOW_TEXT)
      while (walker.nextNode()) {
        const node = walker.currentNode.parentElement
        if (!walker.currentNode.textContent.trim() || !node.checkVisibility({ visibilityProperty: true, opacityProperty: true }) || node.closest('.sr-only')) continue
        const css = getComputedStyle(node)
        list.push([walker.currentNode.textContent.trim().slice(0, 30), (node.closest('svg') ? css.fill : css.color).match(/[\d.]+/g).slice(0, 3).map(Number)])
      }
      return list
    })
    assert.ok(found.length > 40)
    // O contraste já é uma conta de luminosidade: vale igual para a folha em cinza. O fundo é o papel
    assert.deepEqual(found.filter(([, color]) => 1.05 / (luminance(color) + 0.05) < 4.5), [])
    assert.deepEqual(await page.locator('[role=checkbox], [data-scope=checkbox][data-part=root]').evaluateAll((boxes) => [...new Set(boxes.map((box) => getComputedStyle(box).printColorAdjust))]), ['exact'])
    await page.addStyleTag({ content: 'html { filter: grayscale(1) }' })
    await page.screenshot({ path: join(evidence, `cinza-${kind}-${base}.png`), fullPage: true })
  })
  await scene('mais de uma folha de tabela: cabeçalho em todas, e nenhuma linha partida', 'id=norte&caso=longa', async (page) => {
    const pages = await pdf(page, `longa-${kind}-${base}`)
    // O navegador não divide um canvas: o gráfico dos 40 itens tem de caber inteiro numa folha, e nenhuma sai quase vazia
    const drawn = pages.find(({ text }) => text.includes('Desvio por item'))
    assert.deepEqual([count(drawn.text, '−3 dias'), count(drawn.text, 'Sem previsão'), count(drawn.text, 'Manual de montagem')], [8, 8, 8], 'o gráfico inteiro numa folha')
    assert.deepEqual(pages.slice(1).filter(({ items }) => items.length < 12).map(({ text }) => text), [], 'folha quase vazia')
    // O último texto de cada folha, pela posição: a ordem do arquivo é a do desenho. O número da folha fica na margem
    const last = pages.map(({ height, items }) => items.filter(({ y }) => y < height - 44.4).sort((one, other) => one.y - other.y).at(-1).text)
    assert.deepEqual(last.filter((text) => ['Por que mudou', 'Todos os itens', 'Desvio por item'].includes(text)), [], 'título sozinho no pé da folha')
    const withRows = pages.filter(({ items }) => items.filter(({ text }) => /^(08|12|15|22|27)\/03\/2027$/.test(text)).length > 4)
    assert.ok(withRows.length > 3, `${withRows.length} folhas de tabela`)
    assert.deepEqual(withRows.filter(({ text }) => !text.includes('Conferido')).length, 0, 'folha sem cabeçalho')
    // Cada linha da tabela começa pelo item e termina na ação: numa folha, há tantas ações quanto inícios de linha
    const starts = /Roteiro de testes|Manual de montagem|Treinamento da|Contagem do|Abertura ao/g
    const table = withRows.slice(1).map(({ text }) => [text.match(starts).length, text.match(/Ação sugerida:/g).length])
    assert.deepEqual(table.filter(([items, actions]) => items !== actions), [], 'linha partida')
  })

  await chrome.close()
  server.close()
  return [`${kind}, base ${base}`, ...results]
}

/** O peso de cada import, num projeto que só tem ele: gráfico e animação não podem vir junto de um botão */
const ENTRIES = {
  'só o Button, da raiz': { vue: "export { Button } from '@syntelnet/ui-vue'", react: "export { Button } from '@syntelnet/ui-react'" },
  'só o Button, da entrada própria': { vue: "export { Button } from '@syntelnet/ui-vue/button'", react: "export { Button } from '@syntelnet/ui-react/button'" },
  ChartPanel: { vue: "export { ChartPanel } from '@syntelnet/ui-vue/chart-panel'", react: "export { ChartPanel } from '@syntelnet/ui-react/chart-panel'" },
  'MotionPlayer e palco': { vue: "export { ExplainerStage, MotionPlayer } from '@syntelnet/ui-vue/explainer'", react: "export { ExplainerStage, MotionPlayer } from '@syntelnet/ui-react/explainer'" },
}
// Textos que só existem em cada parte: um deles no pacote do Button é um import que não devia estar lá
const MARKS = { gráfico: ['BarController', 'genesi-values', 'beforeDatasetsDraw'], animação: ['motion-player-volume', 'fullscreenchange'] }
async function cost(kind) {
  const [adapter] = kind.split('-')
  const dir = join(out, kind)
  const results = []
  for (const [name, code] of Object.entries(ENTRIES)) {
    const folder = join(dir, 'custo')
    rmSync(folder, { recursive: true, force: true })
    mkdirSync(folder)
    writeFileSync(join(folder, 'entry.js'), code[adapter])
    writeFileSync(join(folder, 'vite.config.js'), `import plugin from '@vitejs/plugin-${adapter}'\nexport default { root: ${JSON.stringify(folder)}, logLevel: 'error', define: { 'process.env.NODE_ENV': '"production"' }, plugins: [plugin()], build: { outDir: 'saida', minify: 'esbuild', lib: { entry: 'entry.js', formats: ['es'], fileName: 'x' }, rollupOptions: { external: [${adapter === 'vue' ? "'vue'" : "'react', 'react-dom', 'react/jsx-runtime', 'react-dom/client'"}] } } }\n`)
    const built = await run('npx', ['vite', 'build', '--config', join(folder, 'vite.config.js')], { cwd: dir })
    if (built.code) { results.push(`  ✗ ${name}: não compila\n${built.output.slice(0, 600)}`); continue }
    const text = readdirSync(join(folder, 'saida')).filter((file) => /\.m?js$/.test(file)).map((file) => readFileSync(join(folder, 'saida', file), 'utf8')).join('\n')
    const inside = Object.entries(MARKS).filter(([, marks]) => marks.some((mark) => text.includes(mark))).map(([part]) => part)
    const wanted = name.startsWith('ChartPanel') ? ['gráfico'] : name.startsWith('Motion') ? ['animação'] : []
    results.push(`  ${JSON.stringify(inside) === JSON.stringify(wanted) ? '✓' : '✗'} ${name}: ${(gzipSync(text).length / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} kB comprimidos${inside.length ? `, com ${inside.join(' e ')}` : ', sem gráfico nem animação'}`)
  }
  rmSync(join(dir, 'custo'), { recursive: true, force: true })
  return [`${kind}, peso`, ...results]
}

const only = process.argv.includes('--cost')
const lines = []
for (const kind of kinds) {
  if (!only) for (const base of bases) lines.push(await scenes(kind, base))
  if (kind.endsWith('tw3')) lines.push(await cost(kind))
}
console.log(lines.flat().join('\n'))
const all = lines.flat().filter((line) => /^ {2}[✓✗]/.test(line))
const failed = all.filter((line) => line.startsWith('  ✗')).length
console.log(`\n${all.length - failed} de ${all.length} conferências`)
process.exitCode = failed ? 1 : 0
