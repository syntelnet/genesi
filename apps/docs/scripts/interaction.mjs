// Cada história usada só com o teclado, e numa tela de 320 px. O axe olha a página parada; aqui ela é usada.
//   node scripts/interaction.mjs --dir storybook-static [--only button] [--shard 1/2] [--theme dark] [--browser firefox|webkit] [--report uso.json]
//
//   foco invisível      parar num controle com Tab não muda nada que se veja            WCAG 2.4.7
//   foco fraco          muda, mas com menos de 3:1 de contraste                          1.4.11
//   foco encoberto      o controle em foco está fora da tela ou todo atrás de outra coisa  2.4.11
//   teclado preso       o Tab e o Shift+Tab não saem de um controle fora de janela       2.1.2
//   Esc não fecha       a janela, o menu ou a lista que um botão abriu continua aberta   2.1.2, 1.4.13
//   foco perdido        fechou, e o foco não voltou a quem abriu                         2.4.3
//   não cabe em 320 px  a página rola para o lado                                        1.4.10
//   texto cortado       some com o texto em 200% ou com mais espaço entre as letras    1.4.4, 1.4.12
//   movimento           com "menos movimento" ligado, algo continua animando sem parar   2.2.2, 2.3.3
//   erro no console     usar a história escreveu um erro
//
// Só passa o que está em interaction/exceptions.mjs. Passar não é conformidade: leitor de tela e julgamento ficam em quality/README.md.
import { writeFile } from 'node:fs/promises'
import { chromium, firefox, webkit } from 'playwright'
import { option, pool, serve, stories, StoryError } from './storybook.mjs'
import { indicator, unexplained } from './interaction/judge.mjs'
import { DRAWINGS, EXCEPTIONS } from './interaction/exceptions.mjs'
import { READINGS, cutTexts } from './interaction/reading.mjs'

const STOPS = 40
const server = await serve(option('dir', 'storybook-static'))
const side = option('side', option('dir', '').includes('react') ? 'react' : 'vue')
const theme = option('theme', 'light')
const engine = { chromium, firefox, webkit }[option('browser', 'chromium')]
// No WebKit, como no Safari, o Tab pula botões e links; com Option, passa por todos
const [TAB, BACK] = engine === webkit ? ['Alt+Tab', 'Alt+Shift+Tab'] : ['Tab', 'Shift+Tab']
const chrome = await engine.launch()
// Uma em cada tantas, para dividir entre máquinas sem que as telas pesadas caiam todas na mesma
const [part, parts] = option('shard', '1/1').split('/').map(Number)
const list = (await stories(option('dir', 'storybook-static'), { only: option('only') })).filter((_, index) => index % parts === part - 1)
const found = []
const totals = { stops: 0, measured: 0, opened: 0 }

async function open(page, id) {
  await page.goto(`${server.url}/iframe.html?id=${encodeURIComponent(id)}&viewMode=story&globals=theme:${theme};a11y.manual:!true`, { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('body.sb-show-main, body.sb-show-errordisplay', { state: 'attached', timeout: 20000 })
  if (await page.$('body.sb-show-errordisplay')) throw new StoryError('a história não desenhou')
  await page.evaluate(() => { document.fonts?.ready; window.print = () => {} })
  await page.waitForTimeout(150)
}

/** O controle em foco: quem é, onde está e se dá para vê-lo. O campo escondido de uma caixa vale pela caixa que o rótulo mostra */
const current = (page) => page.evaluate(() => {
  let element = document.activeElement
  while (element?.shadowRoot?.activeElement) element = element.shadowRoot.activeElement
  if (!element || element === document.body || element === document.documentElement) return null
  window.__stops ??= new Map()
  if (!window.__stops.has(element)) window.__stops.set(element, window.__stops.size)
  let shown = element
  const small = (node) => { const box = node.getBoundingClientRect(); return box.width < 5 || box.height < 5 || getComputedStyle(node).opacity === '0' }
  for (let step = 0; step < 4 && small(shown) && shown.parentElement; step++) shown = shown.closest('label') && !small(shown.closest('label')) ? shown.closest('label') : shown.parentElement
  // Um campo composto desenha o contorno no quadro de fora, e não em quem tem o foco
  const outlined = (node) => { const { outlineStyle, outlineWidth, outlineColor } = getComputedStyle(node); return outlineStyle !== 'none' && parseFloat(outlineWidth) > 0 && !/, 0\)$/.test(outlineColor) }
  if (!outlined(shown)) for (let up = shown.parentElement, step = 0; up && step < 4; up = up.parentElement, step++) if (outlined(up)) { shown = up; break }
  window.__drawn ??= new Map()
  window.__drawn.set(window.__stops.get(element), shown)
  const { x, y, width, height } = shown.getBoundingClientRect()
  const points = [[0.5, 0.5], [0.1, 0.2], [0.9, 0.2], [0.1, 0.8], [0.9, 0.8]].map(([a, b]) => document.elementFromPoint(x + width * a, y + height * b))
  const seen = points.some((hit) => hit && (shown.contains(hit) || hit.contains(shown) || hit.closest('label')?.contains(element)))
  const name = element.getAttribute('aria-label') || element.labels?.[0]?.textContent || element.textContent || element.getAttribute('placeholder') || ''
  return { at: window.__stops.get(element), label: `${element.tagName.toLowerCase()}${element.getAttribute('role') ? `[${element.getAttribute('role')}]` : ''} "${name.trim().replace(/\s+/g, ' ').slice(0, 40)}"`, box: { x, y, width, height }, seen, modal: Boolean(element.closest('[role=dialog],[role=alertdialog],[role=menu],[role=listbox]')), button: element.matches('button, [role=button], [role=combobox], summary') }
})
const SIZE = { width: 1024, height: 768 }
const clip = ({ x, y, width, height }) => {
  const left = Math.max(0, Math.floor(x - 5)); const top = Math.max(0, Math.floor(y - 5))
  const right = Math.min(SIZE.width, Math.ceil(x + width + 5)); const bottom = Math.min(SIZE.height, Math.ceil(y + height + 5))
  return right - left > 1 && bottom - top > 1 ? { x: left, y: top, width: right - left, height: bottom - top } : null
}

/** Onde o contorno do controle está agora, e se ele tem erro: ao sair do campo o erro pode chegar, e aí as duas fotos não se comparam */
const place = (page, at) => page.evaluate((at) => { const shown = window.__drawn.get(at); const { x, y } = shown?.getBoundingClientRect() ?? {}; const invalid = '[aria-invalid=true]'; return [x, y, scrollX, scrollY, Boolean(shown?.matches(invalid) || shown?.querySelector(invalid))] }, at)

async function walk(page, say) {
  let previous = null
  const seen = new Set()
  for (let step = 0; step < STOPS; step++) {
    await page.keyboard.press(TAB)
    await page.waitForTimeout(30)
    const now = await current(page)
    // O anterior, agora sem foco: a mesma área, para ver o que o foco mudou nela. Sem rolagem entre um e outro
    if (previous?.photo) {
      const box = await place(page, previous.at)
      if (box.join() === previous.where.join() && now?.at !== previous.at) {
        const change = indicator(previous.photo, await page.screenshot({ clip: previous.area }), previous.area, now && clip(now.box))
        totals.measured++
        if (change === 'invisible') say('foco invisível', previous.label)
        else if (change === 'weak') say('foco fraco', previous.label)
      }
    }
    if (!now) break
    if (now.at === previous?.at) {
      if (!now.modal) { await page.keyboard.press(BACK); await page.waitForTimeout(30); if ((await current(page))?.at === now.at && seen.size > 1) say('teclado preso', now.label) }
      break
    }
    if (seen.has(now.at)) break
    seen.add(now.at)
    totals.stops++
    if (!now.seen && !(await arrives(page))) say('foco encoberto', now.label)
    const area = clip(now.box)
    const where = await place(page, now.at)
    previous = { ...now, area, where, photo: now.seen && area && await page.screenshot({ clip: area }) }
  }
  // A volta: subindo a página, quem pode cobrir o foco é o cabeçalho
  for (let left = seen.size - 1; left > 0; left--) {
    await page.keyboard.press(BACK)
    const now = await current(page)
    if (!now) break
    if (!now.seen && !(await arrives(page))) say('foco encoberto', `${now.label}, na volta`)
  }
}

/** O que se lia antes e fica cortado com a letra maior ou mais espaçada */
async function read(page, id, say) {
  const drawing = DRAWINGS.find((item) => item.story === id)
  if (drawing) {
    const texts = await page.locator(drawing.selector).allTextContents()
    if (!texts.some((text) => text.trim() === drawing.text)) say('exceção sobrando', drawing.text)
  }
  const before = new Set((await page.evaluate(cutTexts, drawing)).map(([at]) => at))
  for (const [name, css] of Object.entries(READINGS)) {
    const sheet = await page.addStyleTag({ content: css })
    await page.waitForTimeout(60)
    const lost = (await page.evaluate(cutTexts, drawing)).filter(([at]) => !before.has(at))
    if (lost.length) say('texto cortado', `${name}: ${lost.slice(0, 3).map(([, text]) => `"${text}"`).join(', ')}${lost.length > 3 ? ` e mais ${lost.length - 3}` : ''}`)
    await sheet.evaluate((node) => node.remove())
  }
  await page.waitForTimeout(60)
}

/** As janelas, menus e listas à vista */
const layers = (page) => page.evaluate(() => [...document.querySelectorAll('[role=dialog],[role=alertdialog],[role=menu],[role=listbox],[role=tooltip]')].filter((node) => { const { width, height } = node.getBoundingClientRect(); return width > 4 && height > 4 && getComputedStyle(node).visibility !== 'hidden' && node.closest('[data-state=closed]') === null }).length)
// O WebKit rola até o campo de texto um instante depois do foco
const arrives = (page) => until(async () => (await current(page))?.seen)
const until = async (job) => { for (let left = 24; left; left--) { if (await job()) return true; await new Promise((done) => setTimeout(done, 40)) } return false }

async function press(page, id, say) {
  const done = new Set()
  let lost = 0
  // A volta do Tab terminou no primeiro controle. Se não, começa de uma página nova
  if ((await current(page))?.at !== 0) await open(page, id)
  for (let step = 0; step < STOPS; step++) {
    if (step || !(await current(page))) await page.keyboard.press(TAB)
    const start = await current(page)
    if (!start || done.has(start.at)) break
    done.add(start.at)
    if (!start.button) continue
    const base = await layers(page)
    await page.keyboard.press('Enter')
    let opened = false
    for (let left = 5; left && !opened; left--) { opened = await layers(page) > base; if (!opened) await page.waitForTimeout(40) }
    if (opened) {
      totals.opened++
      // Um instante para o foco entrar
      await page.waitForTimeout(80)
      await page.keyboard.press('Escape')
      if (!(await until(async () => await layers(page) <= base))) say('Esc não fecha', start.label)
      else if (!(await until(async () => (await current(page))?.at === start.at))) say('foco perdido', `${start.label} → ${(await current(page))?.label ?? 'a página'}`)
    }
    if ((await current(page))?.at === start.at && await layers(page) <= base) continue
    // O botão levou o foco ou mudou a tela: página nova, daqui em diante
    if (++lost > 8) break
    await open(page, id)
    done.clear()
    for (let back = 0; back <= step; back++) { await page.keyboard.press(TAB); done.add((await current(page))?.at) }
  }
}

await pool(list, 6, async (story) => {
  const say = (rule, detail = '') => found.push({ id: story.id, rule, detail })
  const context = await chrome.newContext({ viewport: SIZE, reducedMotion: 'reduce' })
  const page = await context.newPage()
  page.on('filechooser', () => {})
  page.on('dialog', (dialog) => dialog.accept())
  const wrong = (text) => say('erro no console', text.split('\n')[0].slice(0, 160))
  page.on('pageerror', (error) => wrong(error.message))
  // O Vue não deixa o erro chegar à página: só escreve no console
  page.on('console', (message) => { if (message.type() === 'error') wrong(message.text()) })
  try {
    // Uma abertura só, que é o mais demorado: estreita, larga, a ida e a volta do Tab, e por fim os botões
    await page.setViewportSize({ width: 320, height: 640 })
    await open(page, story.id)
    const wide = await page.evaluate(() => {
      if (document.documentElement.scrollWidth <= innerWidth) return ''
      const out = [...document.querySelectorAll('body *')].filter((node) => node.getBoundingClientRect().right > innerWidth + 1).filter((node) => { for (let up = node.parentElement; up && up !== document.body; up = up.parentElement) if (getComputedStyle(up).overflowX !== 'visible') return false; return true })
      const node = out.at(-1)
      return `${document.documentElement.scrollWidth} px: ${node ? `${node.tagName.toLowerCase()} "${node.textContent.trim().slice(0, 30)}"` : '?'}`
    })
    if (wide) say('não cabe em 320 px', wide)
    await page.setViewportSize(SIZE)
    await page.waitForTimeout(100)
    await read(page, story.id, say)
    await walk(page, say)
    const running = await page.evaluate(() => document.getAnimations().filter((item) => item.playState === 'running' && item.effect?.getComputedTiming().iterations === Infinity).map((item) => `${item.animationName ?? 'animação'} em ${item.effect.target?.tagName.toLowerCase()}`))
    if (running.length) say('movimento', [...new Set(running)].join(', '))
    await press(page, story.id, say)
  } catch (error) {
    say('não abriu', error.message.split('\n')[0])
  } finally {
    await context.close()
  }
})
await chrome.close()
server.close()

const { open: errors, stale } = unexplained(found, EXCEPTIONS, { side, browser: engine.name(), ran: list.map(({ id }) => id) })
if (option('report')) await writeFile(option('report'), JSON.stringify(found, null, 1))
errors.forEach(({ id, rule, detail }) => console.log(`✗ ${id}: ${rule}${detail ? `, ${detail}` : ''}`))
stale.forEach((item) => console.log(`✗ exceção sobrando: ${item.story}, ${item.rule}`))
if (!totals.stops) console.log('✗ nenhuma parada do teclado: nada foi conferido')
console.log(`\n${list.length} histórias, ${totals.stops} paradas do Tab (${totals.measured} com o contorno medido), ${totals.opened} janelas, menus e listas abertos e fechados: ${errors.length} problemas, ${found.length - errors.length} explicados.`)
process.exit(errors.length || stale.length || !totals.stops ? 1 : 0)
