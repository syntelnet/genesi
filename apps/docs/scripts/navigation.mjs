// A documentação como quem chega a usa: escolher a tecnologia, ler, trocar e voltar. Monta o site numa subpasta, como no GitHub Pages, e
// confere o destino, o que está escrito na página e o código que se copia, e não só o endereço.
//   pnpm build-storybook && pnpm --filter @syntelnet/docs navigation                  [--dir storybook-static] [--only voltar]
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ADAPTERS, CATALOG, HOME, MOVED, START } from '../.storybook/navigation.js'
import { browser, option, pool, serve } from './storybook.mjs'

const dir = option('dir', 'storybook-static')
const server = await serve(dir, '/genesi/')
const chrome = await browser()
const root = `${server.url}/genesi/`
const base = Object.fromEntries(ADAPTERS.map(({ id, path }) => [id, `${root}${path}`]))
const NAME = Object.fromEntries(ADAPTERS.map(({ id, name }) => [id, name]))
const index = Object.fromEntries(await Promise.all(ADAPTERS.map(async ({ id, path }) => [id, JSON.parse(await readFile(join(dir, path, 'index.json'), 'utf8')).entries])))
const docs = (id) => `?path=/docs/${id}--visão-geral`

/** Como cada lado se escreve no código: nenhum pode aparecer no outro */
const MARK = { react: /@syntelnet\/ui-react|useState|className=/, vue: /@syntelnet\/ui-vue|<script setup>|v-model/ }

const scenes = []
const scene = (name, run, options = {}) => scenes.push({ name, run, options })

/** Uma aba, com o que se confere em todas: nada falta, nada busca o desenvolvimento, nada dá erro */
async function visit(context, problems) {
  const page = await context.newPage()
  page.setDefaultTimeout(10000)
  page.on('pageerror', (error) => problems.push(`erro na página: ${error.message.split('\n')[0]}`))
  page.on('response', (response) => response.status() >= 400 && !page.missing?.test(response.url()) && problems.push(`${response.status()} em ${response.url()}`))
  page.on('request', (request) => /localhost:|:600\d/.test(request.url()) && problems.push(`busca ${request.url()}`))
  const frame = page.frameLocator('#storybook-preview-iframe')
  const own = {
    page, frame,
    adapter: (name) => page.locator('.genesi-adapters').getByRole('link', { name, exact: true }),
    go: (url) => page.goto(url),
    /** Espera a página pedida, naquela tecnologia, desenhada */
    at: async (side, id, view = 'docs') => {
      await page.waitForURL((url) => url.href.startsWith(`${base[side]}?`) && url.searchParams.get('path') === `/${view}/${id}`)
      if (view === 'docs') await frame.locator('.sbdocs-content h1').first().waitFor()
      else await frame.locator('body.sb-show-main').waitFor({ state: 'attached' })
    },
    says: async (side) => {
      await page.locator('.genesi-adapters-label', { hasText: side ? `Documentação em ${NAME[side]}` : 'Escolha a tecnologia' }).waitFor()
      assert.deepEqual(await page.locator('.genesi-adapter[aria-current]').allInnerTexts(), side ? [NAME[side]] : [])
    },
    /** Só o código desta tecnologia, e a página diz qual é */
    only: async (side) => {
      const body = frame.locator('.sbdocs-content')
      // O código colorido chega depois do texto
      await body.locator('.docblock-source pre').first().waitFor()
      const code = (await body.locator('.docblock-source').allInnerTexts()).join('\n')
      assert.match(code, MARK[side], `falta código em ${NAME[side]}`)
      for (const { id } of ADAPTERS) if (id !== side) assert.doesNotMatch(await body.innerText(), new RegExp(`@syntelnet/ui-${id}`), `a página em ${NAME[side]} mostra o pacote de ${NAME[id]}`)
      assert.ok((await page.title()).endsWith(` · ${NAME[side]} · Genesi.`), `a aba diz "${await page.title()}"`)
      assert.match(await body.innerText(), new RegExp(` · ${NAME[side]}\\b`), 'a página não diz a tecnologia')
    },
    /** O tema fica no endereço, que o Storybook completa logo depois de abrir a página */
    dark: async () => {
      await page.waitForURL(/globals=[^#]*theme:dark/)
      await frame.locator('html.dark').waitFor({ state: 'attached' })
    },
  }
  return own
}

scene('perfil limpo: a abertura é neutra, com as duas opções iguais e sem janela por cima', async ({ go, at, says, frame, page }) => {
  await go(root); await at('vue', HOME); await says(null)
  assert.equal(await frame.getByRole('heading', { level: 1 }).first().innerText(), 'Genesi. Framework')
  const buttons = await Promise.all(ADAPTERS.map(({ name }) => frame.getByRole('link', { name: `Começar com ${name}` }).evaluate((node) => { const { backgroundColor, color, fontSize, fontWeight, height, borderColor } = getComputedStyle(node); return { look: [backgroundColor, color, fontSize, fontWeight, height, borderColor].join(), top: node.getBoundingClientRect().top } })))
  assert.deepEqual(buttons[0], buttons[1])
  assert.equal(await page.locator('[role=dialog]').count(), 0)
})
for (const { id, name } of ADAPTERS) scene(`começar com ${name}: instalação, estilos, configuração e primeiro componente, só dela`, async ({ go, at, says, only, frame, page }) => {
  await go(root); await at('vue', HOME)
  await frame.getByRole('link', { name: `Começar com ${name}` }).click()
  await at(id, START); await says(id); await only(id)
  const text = await frame.locator('.sbdocs-content').innerText()
  for (const need of [`npm install @syntelnet/ui-${id}`, `@syntelnet/ui-${id}/styles.css`, `@syntelnet/ui-${id}/button`, id === 'react' ? 'GenesiProvider' : 'app.use(genesi(']) assert.ok(text.includes(need), `falta ${need}`)
  await page.reload(); await at(id, START); await says(id)
})
for (const { id, name } of ADAPTERS) for (const piece of ['Button', 'Dialog']) scene(`buscar ${piece} em ${name}: um resultado principal, com guia, exemplo e API de ${name}`, async ({ go, at, says, only, frame, page }) => {
  await go(base[id] + `?path=/docs/${START}`); await at(id, START)
  await page.keyboard.press('/')
  await page.locator('#storybook-explorer-searchfield').fill(piece)
  const found = page.locator('[role=listbox] [role=option], #storybook-explorer-menu li').filter({ hasText: new RegExp(`^${piece}(?![a-z])`) })
  await found.first().waitFor()
  assert.equal(await found.filter({ hasText: new RegExp(`^${piece}Componentes`) }).count(), 1)
  await found.first().click()
  await at(id, `componentes-${piece.toLowerCase()}--visão-geral`); await says(id); await only(id)
  const titles = await frame.locator('.sbdocs-content :is(h2, h3)').allInnerTexts()
  for (const title of ['Importação', 'Uso', 'Partes', 'Limites', 'Teclado', 'Exemplo completo', 'Exemplos', 'API']) assert.ok(titles.some((found) => found.trim() === title), `falta a seção ${title}`)
  const api = await frame.locator('.sbdocs-content').innerText()
  if (piece === 'Dialog') assert.match(api, id === 'vue' ? /Ligação: v-model:open/ : /onOpenChange/)
}, { only: 'busca' })

scene('trocar no meio do Dialog leva à mesma seção, com o tema; voltar traz a seção de volta', async ({ go, at, says, only, page, frame, dark }) => {
  const dialog = 'componentes-dialog--visão-geral'
  await go(`${base.react}?path=/docs/${dialog}&globals=theme:dark`); await at('react', dialog)
  await frame.locator('.docblock-source pre').first().waitFor(); await frame.locator('.sb-story button').first().waitFor()
  await frame.locator('.toc-wrapper a', { hasText: 'Teclado' }).click()
  await frame.locator('.toc-wrapper .is-active-link', { hasText: 'Teclado' }).waitFor()
  const seen = () => frame.locator('.sbdocs-content h2#teclado').evaluate((node) => { const { top } = node.getBoundingClientRect(); return top > -40 && top < innerHeight })
  const until = async (what) => { for (let left = 40; left; left--) { if (await seen()) return; await page.waitForTimeout(100) } assert.fail(what) }
  const before = await page.evaluate(() => history.length)
  await page.locator('.genesi-adapters').getByRole('link', { name: 'Vue', exact: true }).click()
  await at('vue', dialog); await says('vue'); await only('vue'); await until('não abriu em Teclado')
  await dark()
  assert.ok(await page.evaluate(() => history.length) - before <= 1, 'a troca deixou mais de um passo no histórico')
  await page.goBack(); await at('react', dialog); await says('react'); await until('voltar perdeu a seção')
  await page.goForward(); await at('vue', dialog)
  await page.locator('.genesi-adapters').getByRole('link', { name: 'React', exact: true }).click()
  await at('react', dialog); await only('react')
})
scene('trocar numa história mantém a história e o tema, nos dois sentidos', async ({ go, at, adapter, dark }) => {
  await go(`${base.react}?path=/story/componentes-dialog--grande&globals=theme:dark`); await at('react', 'componentes-dialog--grande', 'story')
  await adapter('Vue').click(); await at('vue', 'componentes-dialog--grande', 'story'); await dark()
  await adapter('React').click(); await at('react', 'componentes-dialog--grande', 'story'); await dark()
})
scene('o tema escuro acompanha quem começa pela abertura e quem segue um link da página', async ({ go, at, frame, page, dark }) => {
  await go(`${root}?path=/docs/${HOME}&globals=theme:dark`); await at('vue', HOME)
  await frame.getByRole('link', { name: 'Conhecer os fundamentos' }).click()
  await at('vue', 'fundamentos-cores--visão-geral'); await dark()
  await page.goBack(); await at('vue', HOME)
  await frame.getByRole('link', { name: 'Começar com React' }).click()
  await at('react', START); await dark()
})
scene('escolha guardada vale só sem página no endereço; o nome volta à abertura', async ({ go, at, says, page, frame }) => {
  await go(root); await at('vue', HOME); await frame.getByRole('link', { name: 'Começar com React' }).click(); await at('react', START)
  await go(root); await at('react', HOME); await says('react')
  await go(`${root}${docs('componentes-button')}`); await at('vue', 'componentes-button--visão-geral'); await says('vue')
  await page.reload(); await at('vue', 'componentes-button--visão-geral'); await says('vue')
  await page.locator('.genesi-name').click(); await at('vue', HOME)
})
scene('sem armazenamento no navegador, a escolha continua no endereço', async ({ go, at, says, frame, adapter, page }) => {
  await go(root); await at('vue', HOME); await says(null)
  await frame.getByRole('link', { name: 'Começar com React' }).click(); await at('react', START); await says('react')
  await page.reload(); await at('react', START); await says('react')
  await adapter('Vue').click(); await at('vue', START); await says('vue')
}, { storage: false })
scene('outra aba, sem escolha guardada, abre a tecnologia do endereço', async ({ go, at, says, page, adapter }) => {
  await go(`${base.react}${docs('componentes-button')}`); await at('react', 'componentes-button--visão-geral')
  await adapter('Vue').hover()
  const [other] = await Promise.all([page.context().waitForEvent('page'), adapter('Vue').click({ modifiers: ['ControlOrMeta'] })])
  await other.waitForURL((url) => url.href.startsWith(`${base.vue}?path=`) && url.searchParams.get('path') === '/docs/componentes-button--visão-geral')
  await other.locator('.genesi-adapters-label', { hasText: 'Documentação em Vue' }).waitFor()
  await says('react')
})
scene('página que só existe em Vue: explica, fica e oferece o catálogo em React', async ({ go, at, says, page, adapter }) => {
  const [id] = Object.keys(index.vue).filter((key) => !index.react[key] && key.startsWith('modelos-documentos'))
  await go(`${base.vue}?path=/story/${id}`); await at('vue', id, 'story')
  await adapter('React').click()
  const notice = page.getByText(/não existe em React/)
  await notice.waitFor(); await says('vue'); await at('vue', id, 'story')
  await notice.click(); await at('react', CATALOG); await says('react')
  await page.goBack(); await at('vue', id, 'story')
})
for (const { id, name } of ADAPTERS) scene(`com a outra documentação fora do ar, a de ${name} continua`, async ({ go, at, says, only, page, adapter }) => {
  const other = ADAPTERS.find((item) => item.id !== id)
  page.missing = /./
  await page.route((url) => url.href.startsWith(base[other.id]) && !(id !== 'vue' ? url.href.startsWith(base[id]) : false), (route) => route.abort())
  await go(`${base[id]}${docs('componentes-dialog')}`); await at(id, 'componentes-dialog--visão-geral')
  await adapter(other.name).click()
  await page.getByText(`A documentação em ${other.name} não respondeu`).waitFor()
  await at(id, 'componentes-dialog--visão-geral'); await says(id); await only(id)
})
scene('endereços antigos: páginas que mudaram de lugar e o grupo React do menu', async ({ go, at, says, dark }) => {
  for (const [old, now] of Object.entries(MOVED)) { await go(`${root}?path=/docs/${old}&globals=theme:dark`); await at('vue', now); await dark() }
  for (const id of ['componentes-button', 'padrões-siteheader', 'extras-inertia']) { await go(`${root}?path=/docs/react_${encodeURIComponent(id)}--vis%C3%A3o-geral`); await at('react', `${id}--visão-geral`); await says('react') }
  await go(`${root}?path=/story/react_componentes-dialog--grande`); await at('react', 'componentes-dialog--grande', 'story')
})
scene('celular: o seletor está no menu, com alvo de toque, e troca', async ({ go, at, page, adapter }) => {
  await go(`${base.react}${docs('componentes-button')}`); await at('react', 'componentes-button--visão-geral')
  await page.getByRole('button', { name: /navigation menu/i }).click()
  await adapter('Vue').waitFor()
  assert.ok((await adapter('Vue').boundingBox()).height >= 24)
  await adapter('Vue').click(); await at('vue', 'componentes-button--visão-geral')
}, { viewport: { width: 390, height: 844 } })
scene('teclado: Tab chega ao seletor, o foco aparece e Enter troca; o seletor fica parado enquanto o menu rola', async ({ go, at, says, page, adapter }) => {
  await go(`${base.vue}${docs('componentes-button')}`); await at('vue', 'componentes-button--visão-geral')
  const top = (await adapter('React').boundingBox()).y
  await page.locator('#storybook-explorer-tree').hover(); await page.mouse.wheel(0, 900); await page.waitForTimeout(200)
  assert.equal((await adapter('React').boundingBox()).y, top)
  await page.locator('.genesi-name').focus(); await page.keyboard.press('Tab')
  assert.equal(await page.evaluate(() => document.activeElement.textContent), 'React')
  assert.equal(await adapter('React').evaluate((node) => getComputedStyle(node).outlineStyle), 'solid')
  await page.keyboard.press('Enter'); await at('react', 'componentes-button--visão-geral'); await says('react')
})
scene('nenhuma peça tem duas páginas, e as duas documentações têm as mesmas', async () => {
  const pages = (side) => Object.values(index[side]).filter(({ type }) => type === 'docs')
  for (const { id } of ADAPTERS) {
    const leaves = pages(id).map(({ title }) => title.split('/').at(-1))
    assert.deepEqual(leaves.filter((leaf, at) => leaves.indexOf(leaf) !== at && !['Visão geral'].includes(leaf)), [])
  }
  assert.deepEqual(pages('react').map(({ id, title }) => [id, title]), pages('vue').map(({ id, title }) => [id, title]))
})

const only = option('only')
let failed = 0
const chosen = scenes.filter(({ name }) => !only || name.includes(only))
await pool(chosen, 5, async ({ name, run, options: { viewport = { width: 1440, height: 900 }, storage = true } }) => {
  const context = await chrome.newContext({ viewport, reducedMotion: 'reduce' })
  // O navegador que bloqueia o armazenamento dá erro ao tocar nele
  if (!storage) await context.addInitScript(() => { const refuse = () => { throw new DOMException('bloqueado', 'SecurityError') }; for (const name of ['getItem', 'setItem']) Storage.prototype[name] = refuse })
  const problems = []
  try {
    await run(await visit(context, problems))
    assert.deepEqual([...new Set(problems)], [])
    console.log(`✓ ${name}`)
  } catch (error) {
    failed++
    console.log(`✗ ${name}\n  ${[...new Set(problems)].concat(String(error.message).split('\n').slice(0, 8)).join('\n  ')}`)
  } finally { await context.close() }
})
await chrome.close()
server.close()
console.log(`${chosen.length - failed} de ${chosen.length} percursos`)
process.exitCode = failed || !chosen.length ? 1 : 0
