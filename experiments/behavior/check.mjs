// O que só o navegador mostra, com os pacotes instalados fora do workspace: o que o formulário envia, o foco durante a espera,
// a identidade de tudo o que abre fora do lugar e dois apps com idioma e fuso próprios na mesma página. As mesmas cenas no Vue e no React.
//   node experiments/identity/install.mjs --out ~/ensaio      monta os consumidores (depois de corepack pnpm build)
//   node experiments/behavior/check.mjs --out ~/ensaio [--only vue-tw3] [--base neutra] [--browser firefox]
import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { serve } from '../../reference/contract.mjs'
import { KINDS, option } from '../../reference/lib.mjs'
import { BASES, output } from '../identity/install.mjs'

const out = output()
const kinds = option('only') ? [option('only')] : KINDS
const bases = option('base') ? [option('base')] : Object.keys(BASES)
const engine = option('browser', 'chromium')
/** No WebKit, como no Safari, clicar num botão não põe o foco nele: a parte do mouse não se aplica */
const mouse = engine !== 'webkit'

const focused = (page) => page.evaluate(() => { const e = document.activeElement; return e.getAttribute('aria-label') || (e.getAttribute('role') === 'textbox' ? 'editor' : e.textContent.trim().slice(0, 30)) || e.tagName })
/** Anota cada quadro em que o foco está no <body> enquanto alguém espera */
const watchFocus = () => {
  window.__fallen = 0
  const look = () => { if (document.querySelector('button[aria-busy=true]:not(:disabled)') && document.activeElement === document.body) window.__fallen++; requestAnimationFrame(look) }
  requestAnimationFrame(look)
}

const SCENES = {
  'formulário: só vai o que foi confirmado, pelo teclado, pelo rótulo e depois de limpar': ['formulario', async (page, { vue }) => {
    const box = (name) => page.getByRole('checkbox', { name, exact: true })
    const send = async () => { await page.getByRole('button', { name: 'Enviar' }).click(); return JSON.parse(await page.locator('[data-sent]').textContent() || 'null') }
    const wanted = (...names) => [...names, ...(vue ? ['antiga'] : [])].map((name) => [name, 'sim'])
    const shown = () => Promise.all(['parcial', 'parcial-obrigatoria', 'marcada', 'vazia'].map((name) => box(name).evaluate((element) => element.getAttribute('aria-checked') ?? (element.indeterminate ? 'mixed' : String(element.checked)))))
    const start = ['mixed', 'mixed', 'true', 'false']
    assert.deepEqual(await shown(), start)
    assert.equal(await send(), null, 'a obrigatória parcial segura o envio')
    await box('parcial-obrigatoria').focus()
    await page.keyboard.press('Space')
    assert.deepEqual(await send(), wanted('parcial-obrigatoria', 'marcada'), 'a parcial não vai, e a desligada também não')
    await box('parcial').focus()
    await page.keyboard.press('Space')
    await page.getByText('vazia', { exact: true }).click()
    assert.deepEqual(await send(), wanted('parcial', 'parcial-obrigatoria', 'marcada', 'vazia'), 'confirmadas pelo espaço e pelo rótulo')
    await box('parcial').focus()
    await page.keyboard.press('Space')
    assert.deepEqual(await send(), wanted('parcial-obrigatoria', 'marcada', 'vazia'), 'desmarcada, não vai')
    await page.getByRole('button', { name: 'Limpar' }).click()
    // Quem escuta o formulário ainda pode cancelar a limpeza: a caixa só volta na tarefa seguinte do navegador. Um só setTimeout, sem repetir
    await page.evaluate(() => new Promise((done) => setTimeout(done)))
    assert.deepEqual(await shown(), start, 'limpar volta ao estado de abertura, também na tela')
  }],

  'camadas: tudo o que abre fora do lugar leva identidade, modo e densidade': ['camadas', async (page) => {
    const read = (locator) => locator.evaluate((element) => {
      const css = getComputedStyle(element)
      let at = element
      while (at && /^(transparent|rgba\(0, 0, 0, 0\))$/.test(getComputedStyle(at).backgroundColor)) at = at.parentElement
      const [r = 255, g = 255, b = 255] = at ? getComputedStyle(at).backgroundColor.match(/[\d.]+/g).map(Number) : []
      return { values: ['--primary', '--background', '--control-height', '--font-text'].map((name) => css.getPropertyValue(name).trim()), dark: (r + g + b) / 3 < 110 }
    })
    const values = {}
    for (const [side, dark] of [['norte', true], ['sul', false]]) {
      const scope = page.locator(`[data-t=${side}]`)
      const want = values[side] = (await read(scope)).values
      const press = (name) => scope.getByRole('button', { name, exact: true }).click()
      const inside = (name) => page.locator(`[data-in=${name}]`).filter({ visible: true })
      const LAYERS = {
        lista: [() => scope.getByLabel('Cidade', { exact: true }).click(), page.getByRole('option', { name: 'Ouro Preto' })],
        busca: [() => scope.getByLabel('Busca').click(), page.getByRole('option', { name: 'Ouro Preto' })],
        calendário: [() => scope.getByRole('button', { name: /calend/i }).first().click(), page.locator('[data-value="2027-03-09"]')],
        menu: [() => press('Ações'), page.getByRole('menuitem', { name: 'Editar' })],
        submenu: [async () => { await press('Ações'); await page.getByRole('menuitem', { name: 'Mais' }).hover() }, page.getByRole('menuitem', { name: 'Arquivar' })],
        popover: [() => press('Resumo'), inside('popover')],
        dica: [() => scope.getByRole('button', { name: 'Dica' }).hover(), inside('dica')],
        ajuda: [() => scope.getByRole('button', { name: 'Ajuda' }).click(), inside('ajuda')],
        painel: [() => press('Painel'), inside('painel')],
        'janela longa': [() => press('Janela longa'), inside('longa')],
        janela: [() => press('Janela'), inside('janela')],
        'lista na janela': [async () => { await press('Janela'); await page.getByRole('dialog').getByLabel('Cidade da janela').click() }, page.getByRole('option', { name: 'Ouro Preto' })],
      }
      for (const [name, [open, layer]] of Object.entries(LAYERS)) {
        await open()
        // As listas têm também um <select> escondido, com as mesmas opções
        const shown = layer.filter({ visible: true }).first()
        await shown.waitFor()
        const found = await read(shown)
        assert.deepEqual(found.values, want, `${side}: ${name}`)
        // A dica é escura ou clara por escolha da identidade
        if (name !== 'dica') assert.equal(found.dark, dark, `${side}: o fundo de ${name}`)
        await page.mouse.move(0, 0)
        for (let left = 4; left && await shown.count(); left--) { await page.keyboard.press('Escape'); await page.waitForTimeout(60) }
        // No WebKit, o Esc do submenu não fecha o menu de onde ele saiu
        for (let left = 3; left && await page.locator('[role=dialog], [role=menu]').filter({ visible: true }).count(); left--) { await page.keyboard.press('Escape'); await page.waitForTimeout(60) }
        await shown.waitFor({ state: 'hidden' })
      }
    }
    assert.notDeepEqual(values.norte, values.sul, 'as duas identidades têm valores diferentes')
  }],

  'espera: uma ação por tentativa, e o foco não sai do lugar': ['espera', async (page) => {
    await page.evaluate(watchFocus)
    const sent = () => page.evaluate(() => window.__lab.sent)
    const end = (answer) => page.evaluate((value) => window.__lab.end(value), answer)
    const button = (name) => page.getByRole('button', { name, exact: true })
    const busy = (name) => page.locator('button[aria-busy=true]:not(:disabled)', { hasText: name })
    const ready = (name) => page.locator('button:not([aria-busy]):not(:disabled)', { hasText: name })
    const start = async (name) => { await button(name).focus(); await page.keyboard.press('Enter'); await busy(name).waitFor() }

    await start('Salvar')
    for (const key of ['Enter', 'Enter', 'Space']) await page.keyboard.press(key)
    if (mouse) { const { x, y } = await button('Salvar').boundingBox(); await page.mouse.dblclick(x + 9, y + 9) }
    await page.waitForTimeout(500)
    assert.deepEqual([await sent(), await focused(page), await button('Salvar').getAttribute('aria-disabled')], [1, 'Salvar', 'true'], 'resposta lenta e repetição rápida')
    await end('falha')
    await page.getByRole('alert').waitFor()
    assert.equal(await focused(page), 'Salvar', 'depois da falha')
    await page.keyboard.press('Enter')
    await busy('Salvar').waitFor()
    assert.equal(await sent(), 2, 'nova tentativa')
    await page.keyboard.press('Tab')
    assert.equal(await focused(page), 'Depois', 'Tab durante a espera vai ao controle seguinte')
    await end()
    await ready('Salvar').waitFor()
    assert.equal(await focused(page), 'Depois', 'quem saiu não é trazido de volta')

    await page.getByLabel('Nome').focus()
    await page.keyboard.press('Enter')
    await busy('Enviar').waitFor()
    await page.keyboard.press('Enter')
    assert.deepEqual([await sent(), await focused(page)], [3, 'Nome'], 'Enter no campo não envia de novo')
    await end()
    await ready('Enviar').first().waitFor()

    await button('Excluir item').focus()
    await page.keyboard.press('Enter')
    await page.getByRole('dialog').waitFor()
    await start('Excluir')
    await page.keyboard.press('Escape')
    await page.waitForTimeout(150)
    assert.deepEqual([await focused(page), await page.getByRole('dialog').count()], ['Excluir', 1], 'na janela, que não fecha no meio')
    await end('falha')
    await page.getByText('Não excluiu.').waitFor()
    assert.equal(await focused(page), 'Excluir')
    await page.keyboard.press('Enter')
    await busy('Excluir').waitFor()
    await end()
    await page.getByRole('dialog').waitFor({ state: 'detached' })
    await page.waitForFunction(() => document.activeElement.textContent.trim() === 'Excluir item')
    assert.equal(await sent(), 5)

    await button('Editar item').focus()
    await page.keyboard.press('Enter')
    await page.getByRole('dialog').waitFor()
    await button('Salvar').last().focus()
    await page.keyboard.press('Enter')
    await busy('Enviando…').waitFor()
    await page.keyboard.press('Enter')
    assert.deepEqual([await sent(), await focused(page)], [6, 'Enviando…'], 'janela de formulário')
    await end()
    await page.getByRole('dialog').waitFor({ state: 'detached' })
    await page.waitForFunction(() => document.activeElement.textContent.trim() === 'Editar item')

    await page.locator('[role=textbox][aria-multiline]').click()
    await page.keyboard.press('Control+Enter')
    await busy('Enviando').waitFor()
    await page.waitForTimeout(150)
    await page.keyboard.type('x')
    assert.deepEqual([await sent(), await focused(page), await page.locator('[role=textbox][aria-multiline]').textContent()], [7, 'editor', 'Oi'], 'na mensagem, quem escrevia continua no texto, que não muda')
    await end()
    await ready('Resolver').waitFor()
    await page.keyboard.type('!')
    assert.match(await page.locator('[role=textbox][aria-multiline]').textContent(), /!/, 'e volta a escrever')
    await start('Resolver')
    assert.equal(await focused(page), 'Resolver')
    await end()
    await ready('Resolver').waitFor()

    await start('Aprovar')
    await end()
    await page.getByRole('heading', { name: 'Pedido aprovado' }).waitFor()
    assert.equal(await focused(page), 'Pedido aprovado', 'quando o botão sai da tela, o foco vai aonde ela diz')
    assert.equal(await button('Desligado').evaluate((element) => element.matches(':disabled')), true, 'disabled pedido continua valendo')
    assert.equal(await page.evaluate(() => window.__fallen), 0, 'quadros com o foco no <body> durante a espera')
  }],

  'dois apps na página: cada um com o seu idioma e o seu fuso': ['apps', async (page) => {
    await page.locator('[data-app=segundo] [data-when]').waitFor()
    await page.waitForTimeout(200)
    const text = (name) => page.locator(`[data-app=${name}]`).innerText()
    const [first, second] = [await text('primeiro'), await text('segundo')]
    assert.deepEqual([first.includes('30/12/2026'), first.includes('12.345'), second.includes('12/31/2026'), second.includes('12,345')], [true, true, true, true], `${first} | ${second}`)
  }],
}

let failures = 0
await Promise.all(kinds.map(async (kind) => {
  const browser = await createRequire(join(out, kind, 'package.json'))('playwright')[engine].launch()
  await Promise.all(bases.map(async (base) => {
    const server = await serve(join(out, kind, BASES[base]))
    const lines = await Promise.all(Object.entries(SCENES).map(async ([title, [scene, act]]) => {
      const page = await browser.newPage({ viewport: { width: 1280, height: 1400 }, reducedMotion: 'reduce', locale: 'pt-BR' })
      const noise = []
      page.setDefaultTimeout(8000)
      page.on('pageerror', (error) => noise.push(error.message.split('\n')[0]))
      // O aviso da regra antiga da caixa parcial é esperado, e só no Vue; o do WebKit é do carregamento do Vite
      page.on('console', (message) => ['error', 'warning'].includes(message.type()) && !/submit-partial|preloaded using link preload/.test(message.text()) && noise.push(message.text().slice(0, 200)))
      try {
        await page.goto(`${server.url}/?comportamento=${scene}`)
        await page.locator('main > *').first().waitFor()
        await act(page, { vue: kind.startsWith('vue') })
        assert.deepEqual(noise, [], 'console sem erros')
        return `  ✓ ${title}`
      } catch (error) {
        failures++
        return `  ✗ ${title}\n      ${String(error.message).split('\n').slice(0, 14).join('\n      ')}`
      } finally { await page.close() }
    }))
    console.log(`${kind}, base ${base}, ${engine}\n${lines.join('\n')}`)
    server.close()
  }))
  await browser.close()
}))
console.log(failures ? `\n${failures} problemas` : '\nTudo certo')
process.exit(failures ? 1 : 0)
