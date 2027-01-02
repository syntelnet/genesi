// O Framework Playground funcionando: cada controle muda só a identidade certa. O roteiro é o mesmo para Vue e React.
//   pnpm --filter @genesi/docs build-storybook && pnpm --filter @genesi/docs playground
//   --dir ../docs-react/storybook-static (o de React)   --url http://localhost:6006 (um servidor já aberto)
import assert from 'node:assert/strict'
import { browser, option, serve } from './storybook.mjs'

const url = option('url')
const server = url ? { url, close() {} } : await serve(option('dir', 'storybook-static'))
const chrome = await browser()
const results = []

/** O que o navegador calculou para uma parte de uma coluna */
const style = (page, column, selector, property) => page.locator(`[data-column="${column}"] ${selector}`).first().evaluate((node, name) => getComputedStyle(node)[name], property)
const button = (page, column) => page.locator(`[data-column="${column}"]`).getByRole('button', { name: 'Confirmar' })
const look = (page, column) => button(page, column).evaluate((node) => { const { backgroundColor, borderRadius, fontFamily, height, transitionDuration } = getComputedStyle(node); return { backgroundColor, borderRadius, fontFamily, height, transitionDuration } })
const role = (page, name) => page.locator(`[data-role="${name}"]`)
const section = (page, name) => page.locator('summary', { hasText: name }).click()
const slide = (page, name, value) => role(page, name).locator('input[type=range]').first().fill(String(value))
const choose = (page, name) => page.getByRole('radio', { name, exact: true }).or(page.getByRole('tab', { name, exact: true })).or(page.getByRole('button', { name, exact: true })).first().click()
const inColumn = (page, name) => page.getByRole('region', { name, exact: true })

async function scene(name, story, run, viewport = { width: 1360, height: 900 }, variant = 'playground') {
  const page = await chrome.newPage({ viewport, reducedMotion: 'no-preference' })
  const problems = []
  page.setDefaultTimeout(5000)
  page.on('pageerror', (error) => problems.push(error.message))
  page.on('console', (message) => ['error', 'warning'].includes(message.type()) && problems.push(message.text()))
  try {
    await page.goto(`${server.url}/iframe.html?id=framework-playground-${story}--${variant}&viewMode=story`)
    await page.locator('#storybook-root h1').first().waitFor({ timeout: 20000 })
    await run(page)
    assert.deepEqual(problems, [], 'console sem erros')
    results.push(true)
    console.log(`✓ ${name}`)
  } catch (error) {
    results.push(false)
    console.log(`✗ ${name}\n  ${String(error.message).split('\n').slice(0, 14).join('\n  ')}`)
  } finally {
    await page.close()
  }
}

await scene('a paleta muda só a identidade em edição', 'laboratório', async (page) => {
  const sul = await look(page, 'sul')
  await role(page, 'petroleo').locator('input[type=color]').fill('#7a1fa2')
  await assertStyle(page, 'norte', 'backgroundColor', 'rgb(122, 31, 162)')
  assert.deepEqual(await look(page, 'sul'), sul)
  await page.getByRole('button', { name: 'Restaurar petroleo' }).click()
  await assertStyle(page, 'norte', 'backgroundColor', 'rgb(0, 84, 120)')
})

await scene('tipografia, geometria, altura, elevação e tempo', 'laboratório', async (page) => {
  const sul = await look(page, 'sul')
  await section(page, 'Tipografia'); await role(page, 'font-text').locator('select').selectOption({ label: 'Verdana' })
  await section(page, 'Geometria'); await slide(page, 'corner-control', 12)
  await section(page, 'Espaço e altura'); await slide(page, 'control-height', 3.5)
  await section(page, 'Movimento'); await slide(page, 'duration-fast', 400)
  await assertStyle(page, 'norte', 'height', '56px')
  await assertStyle(page, 'norte', 'transitionDuration', '0.4s')
  assert.match((await look(page, 'norte')).fontFamily, /^Verdana/)
  assert.equal(await style(page, 'norte', 'input', 'borderRadius'), '12px')
  const shadow = await style(page, 'norte', '.shadow-lg', 'boxShadow')
  await section(page, 'Elevação'); await role(page, 'shadow-float').getByLabel('shadow-float: Desfoque').fill('32')
  await page.waitForFunction((before) => getComputedStyle(document.querySelector('[data-column="norte"] .shadow-lg')).boxShadow !== before, shadow)
  assert.match(await style(page, 'norte', '.shadow-lg', 'boxShadow'), /32px/)
  assert.deepEqual(await look(page, 'sul'), sul)
})

await scene('fundo suave: o papel muda o aviso, e sem ele vale a camada', 'laboratório', async (page) => {
  const notice = (column) => page.locator(`[data-column="${column}"] [role=status]`, { hasText: 'Falta o telefone' })
  const colors = () => notice('norte').evaluate((node) => { const [title, body] = node.querySelectorAll('p, p + div'); return [node, title, body].map((item, at) => getComputedStyle(item)[at ? 'color' : 'backgroundColor']) })
  assert.deepEqual(await colors(), ['rgb(255, 241, 208)', 'rgb(74, 48, 0)', 'rgb(107, 78, 20)'])
  await section(page, 'Fundo suave de situação')
  await role(page, 'warning-soft').locator('input[type=color]').fill('#ffd0e0')
  await page.waitForFunction((node) => getComputedStyle(node).backgroundColor === 'rgb(255, 208, 224)', await notice('norte').elementHandle())
})

await scene('caixa, opção e chave: outra forma, o mesmo comportamento', 'laboratório', async (page) => {
  const block = (column) => page.locator(`[data-column="${column}"] [data-choice]`)
  // O lado do círculo em relação ao texto da opção
  const side = (column) => block(column).evaluate((node) => { const item = node.querySelector('input[type=radio], button[role=radio]').closest('label'); const mark = item.querySelector('[data-part=item-control], button[role=radio]').getBoundingClientRect(); const range = document.createRange(); range.selectNodeContents([...item.querySelectorAll('*')].find((part) => part.childElementCount === 0 && part.textContent === 'Aéreo')); return mark.left < range.getBoundingClientRect().left ? 'antes' : 'depois' })
  assert.deepEqual([await side('norte'), await side('sul')], ['antes', 'depois'])
  const state = (column) => block(column).evaluate((node) => ['checkbox', 'switch', 'radio'].map((role) => [...node.querySelectorAll(`[role=${role}], input[type=${role}]:not([role])`)].map((item) => item.matches(':indeterminate') ? 'mixed' : item.getAttribute('aria-checked') ?? String(item.checked)).join(' ')).join(' | '))
  const before = await state('norte')
  assert.equal(before, 'true mixed | true | true false')
  assert.equal(await state('sul'), before)
  await block('sul').getByText('Todas as remessas (parte marcada)').click()
  await block('sul').getByText('Terrestre', { exact: true }).click()
  await block('sul').getByRole('switch', { name: 'Aceitar pedidos' }).focus()
  await page.keyboard.press('Space')
  assert.equal(await state('sul'), 'false true | false | false true')
  assert.equal(await state('norte'), before)
})

await scene('tema da página e tema da coluna', 'laboratório', async (page) => {
  await inColumn(page, 'Sul').getByText('Claro', { exact: true }).click()
  await page.evaluate(() => { document.documentElement.dataset.genesiMode = 'dark' })
  await assertStyle(page, 'norte', 'backgroundColor', 'rgb(120, 200, 230)')
  await assertStyle(page, 'sul', 'backgroundColor', 'rgb(150, 60, 24)')
  await inColumn(page, 'Sul').getByText('Escuro', { exact: true }).click()
  await assertStyle(page, 'sul', 'backgroundColor', 'rgb(255, 176, 120)')
})

await scene('densidade, forma e composição são independentes', 'laboratório', async (page) => {
  const norte = inColumn(page, 'Norte')
  await norte.getByLabel('Densidade').selectOption('touch')
  await assertStyle(page, 'norte', 'height', '44px')
  await norte.getByLabel('Forma (receitas)').selectOption('sul')
  await assertStyle(page, 'norte', 'borderRadius', '999px')
  await assertStyle(page, 'norte', 'backgroundColor', 'rgb(0, 84, 120)')
  await norte.getByLabel('Composição da janela').selectOption('sul')
  await norte.getByRole('button', { name: 'Editar pessoa' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.waitFor()
  assert.equal(await dialog.evaluate((node) => getComputedStyle(node).getPropertyValue('--control-height').trim()), '2.75rem', 'a janela leva a densidade')
  assert.equal(await dialog.getByRole('button').first().textContent().then((value) => value.trim()), 'Cancelar', 'na composição Sul, Cancelar vem primeiro')
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'detached' })
})

await scene('JSON: erro avisado, última versão válida mantida e volta', 'laboratório', async (page) => {
  await choose(page, 'Dados')
  const area = page.getByLabel('Dados da identidade, em JSON')
  const text = await area.inputValue()
  await area.fill('{ "name": ')
  await page.getByRole('alert').filter({ hasText: 'não é um JSON válido' }).waitFor()
  const broken = JSON.parse(text); delete broken.modes.light.primary
  await area.fill(JSON.stringify(broken))
  await page.getByText(/erros? nos dados/).first().waitFor()
  await assertStyle(page, 'norte', 'backgroundColor', 'rgb(0, 84, 120)')
  await area.fill(text.replace('#005478', '#226622'))
  await assertStyle(page, 'norte', 'backgroundColor', 'rgb(34, 102, 34)')
  await page.getByRole('button', { name: 'Restaurar tudo' }).click()
  await assertStyle(page, 'norte', 'backgroundColor', 'rgb(0, 84, 120)')
})

await scene('CSS gerado e DTCG de ida e volta', 'laboratório', async (page) => {
  await choose(page, 'CSS')
  await page.locator('aside').getByText('data-genesi-scope').first().waitFor()
  await choose(page, 'DTCG')
  const area = page.getByLabel('Arquivos DTCG, em JSON')
  await page.waitForFunction(() => document.querySelector('aside textarea')?.value.includes('$value'))
  const before = await look(page, 'norte')
  await area.fill(await area.inputValue())
  await page.getByRole('button', { name: 'Importar o texto' }).click()
  assert.deepEqual(await look(page, 'norte'), before)
  await area.fill('{')
  await page.getByRole('button', { name: 'Importar o texto' }).click()
  await page.getByRole('alert').first().waitFor()
})

await scene('comparar com o padrão, sem identidade', 'laboratório', async (page) => {
  await page.getByRole('button', { name: 'Comparar com o padrão' }).click()
  await assertStyle(page, 'padrao', 'height', '40px')
  const before = await look(page, 'padrao')
  await role(page, 'petroleo').locator('input[type=color]').fill('#7a1fa2')
  await assertStyle(page, 'norte', 'backgroundColor', 'rgb(122, 31, 162)')
  assert.deepEqual(await look(page, 'padrao'), before)
})

await scene('receitas: a forma muda, os nomes e a classe do uso não', 'receitas', async (page) => {
  const read = (selector, ...names) => page.evaluate(([part, list]) => ['padrao', 'norte', 'sul'].map((way) => { const css = getComputedStyle(document.querySelector(`[data-way="${way}"] ${part}`)); return list.map((name) => css[name]).join(' ') }), [selector, names])
  assert.deepEqual(await read('[data-variant=default]', 'borderRadius', 'paddingLeft'), ['0px 16px', '0px 12px', '999px 24px'])
  assert.deepEqual(await read('[data-part=instance] button', 'paddingLeft'), ['40px', '40px', '40px'])
  assert.deepEqual((await read('[data-surface=card-solid]', 'boxShadow')).map((value) => /[1-9]\d*px/.test(value)), [false, false, true])
  assert.equal(await page.getByText('110 combinações conferidas, 0 problemas').count(), 3)
  const names = await page.locator('[data-way] [data-part=button]').evaluateAll((groups) => groups.map((group) => [...group.children].map((item) => item.getAttribute('aria-label') ?? item.textContent.trim()).join()))
  assert.equal(new Set(names).size, 1)
  const color = () => read('[data-variant=default]', 'backgroundColor')
  assert.deepEqual(new Set(await color()), new Set(['rgb(0, 84, 120)']))
  await page.getByText('Sul', { exact: true }).click()
  await page.waitForFunction(() => getComputedStyle(document.querySelector('[data-way="padrao"] [data-variant=default]')).backgroundColor === 'rgb(150, 60, 24)')
  assert.deepEqual(new Set(await color()), new Set(['rgb(150, 60, 24)']), 'os valores trocam, e as três formas ficam')
})

await scene('receitas: a composição de fora erra, espera e termina', 'receitas', async (page) => {
  const form = page.locator('[data-way="sul"] [data-part=approval]')
  await form.getByRole('button', { name: 'Aprovar' }).click()
  assert.deepEqual(await form.getByLabel('Motivo').evaluate((input) => [document.activeElement === input, input.getAttribute('aria-invalid')]), [true, 'true'])
  await form.getByLabel('Motivo').fill('Conferida')
  await form.getByRole('button', { name: 'Aprovar' }).click()
  await form.locator('button[aria-busy=true]').waitFor()
  await form.getByText('Remessa aprovada.').waitFor()
})

await scene('composição: mesmas primitivas, ordem diferente, identidade trocada', 'composição', async (page) => {
  assert.match(await page.locator('[data-common]').textContent(), /Button.*Dialog.*Input/)
  const order = (id) => page.locator(`[data-composition="${id}"]`).evaluate((node) => { const error = [...node.querySelectorAll('p')].find((item) => item.textContent.includes('Informe o nome')); return Boolean(error.compareDocumentPosition(node.querySelector('input')) & Node.DOCUMENT_POSITION_FOLLOWING) })
  assert.equal(await order('norte'), false, 'no Norte, o erro vem depois do campo')
  assert.equal(await order('sul'), true, 'no Sul, o erro vem antes')
  const color = (id) => page.locator(`[data-composition="${id}"]`).evaluate((node) => getComputedStyle(node).backgroundColor)
  const [norte, sul] = [await color('norte'), await color('sul')]
  await page.getByRole('button', { name: 'Trocar as identidades' }).click()
  await page.waitForFunction((value) => getComputedStyle(document.querySelector('[data-composition="norte"]')).backgroundColor === value, sul)
  assert.equal(await color('sul'), norte)
  assert.equal(await order('sul'), true, 'a ordem é da composição, não da identidade')
})

await scene('uma identidade dentro da outra', 'temas-e-isolamento', async (page) => {
  assert.equal(await page.locator('[data-tile]').count(), 8)
  await page.getByRole('button', { name: 'Abrir a de fora' }).click()
  const dialogs = page.getByRole('dialog', { includeHidden: true })
  await dialogs.first().waitFor()
  await page.getByRole('dialog').getByRole('button', { name: /Abrir/ }).click()
  await page.waitForFunction(() => document.querySelectorAll('[role=dialog]').length === 2)
  const colors = await dialogs.evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).backgroundColor).sort())
  assert.deepEqual(colors, ['rgb(11, 25, 34)', 'rgb(38, 22, 16)'])
})

await scene('a lista aberta num trecho leva a identidade dele, e a espera não tira o foco', 'temas-e-isolamento', async (page) => {
  for (const [id, mode] of [['norte', 'dark'], ['sul', 'light'], ['sul', 'dark']]) {
    const tile = page.locator(`[data-tile="${id}-${mode}-normal"]`)
    const values = (node) => { const { backgroundColor, fontFamily } = getComputedStyle(node); return { font: fontFamily, token: getComputedStyle(node).getPropertyValue('--popover').trim(), backgroundColor } }
    const wanted = await tile.evaluate((node) => ({ font: getComputedStyle(node).fontFamily, token: getComputedStyle(node).getPropertyValue('--popover').trim() }))
    await tile.getByRole('combobox', { name: 'Transporte' }).click()
    const list = page.getByRole('listbox')
    await list.waitFor()
    const { backgroundColor, ...found } = await list.evaluate(values)
    assert.deepEqual(found, wanted, `${id} ${mode}`)
    await page.keyboard.press('Escape')
    await list.waitFor({ state: 'hidden' })
  }
  const save = page.locator('[data-tile="norte-light-normal"]').getByRole('button', { name: 'Guardar' })
  await save.focus()
  await page.keyboard.press('Enter')
  await page.locator('[data-tile="norte-light-normal"] button[aria-busy=true]').waitFor()
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-busy')), 'true', 'o foco fica no botão')
  await page.locator('[data-tile="norte-light-normal"] button[aria-busy=true]').waitFor({ state: 'detached' })
  assert.match(await page.evaluate(() => document.activeElement?.textContent ?? ''), /Guardar/)
})

await scene('a casca neutra só tem o que se liga', 'casca', async (page) => {
  const home = page.locator('header a', { hasText: 'Ir para o início' })
  const seen = async () => [await home.count(), await page.locator('footer').count(), await page.locator('main').evaluate((node) => getComputedStyle(node).paddingBottom)]
  assert.deepEqual(await seen(), [0, 0, '0px'])
  for (const name of ['Logotipo', 'Assinatura']) await page.getByText(name, { exact: true }).click()
  assert.deepEqual(await seen(), [1, 1, '40px'])
  assert.equal(await page.locator('footer').innerText(), 'Feito pela Acme')
  await page.getByRole('button', { name: 'Minimizar menu' }).click()
  assert.match(await home.innerText(), /^A\s/)
  await page.getByRole('button', { name: 'Expandir menu' }).click()
})

// A demonstração da abertura: o que ela promete no texto, conferido
await scene('lado a lado: composições diferentes, com o mesmo erro, foco e Esc', 'composição', async (page) => {
  const side = (id) => page.locator(`[data-composition="${id}"]`)
  const boxes = await page.locator('[data-composition]').evaluateAll((nodes) => nodes.map((node) => { const { left, top } = node.getBoundingClientRect(); return [Math.round(left), Math.round(top)] }))
  assert.ok(boxes[0][0] < boxes[1][0] && boxes[0][1] === boxes[1][1], 'uma ao lado da outra')
  const seen = {}
  for (const id of ['norte', 'sul']) {
    const opener = side(id).getByRole('button').last()
    await opener.click()
    const dialog = page.getByRole('dialog')
    await dialog.waitFor()
    const input = dialog.getByRole('textbox').first()
    await input.fill('')
    await dialog.getByRole('button', { name: /Salvar/ }).click()
    await page.waitForFunction((node) => node.getAttribute('aria-invalid') === 'true' && node === document.activeElement, await input.elementHandle())
    seen[id] = await dialog.evaluate((node) => { const input = node.querySelector('input'); const save = [...node.querySelectorAll('button')].find((item) => item.textContent.includes('Salvar')); return { acoesNoAlto: save.getBoundingClientRect().top < input.getBoundingClientRect().top, erro: document.getElementById(input.getAttribute('aria-describedby').split(' ')[0])?.textContent.trim() !== '' } })
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'detached' })
    assert.equal(await opener.evaluate((node) => node === document.activeElement), true, `${id}: o foco volta ao botão`)
  }
  assert.deepEqual([seen.norte.acoesNoAlto, seen.sul.acoesNoAlto], [false, true], 'as ações ficam embaixo no Norte e no alto no Sul')
  assert.deepEqual([seen.norte.erro, seen.sul.erro], [true, true])
}, { width: 1000, height: 800 }, 'lado-a-lado')

await scene('lado a lado: numa tela estreita, um embaixo do outro', 'composição', async (page) => {
  const boxes = await page.locator('[data-composition]').evaluateAll((nodes) => nodes.map((node) => { const { left, bottom, top } = node.getBoundingClientRect(); return { left, bottom, top } }))
  assert.ok(boxes[0].left === boxes[1].left && boxes[0].bottom <= boxes[1].top)
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
}, { width: 390, height: 844 }, 'lado-a-lado')

await scene('planejamento: o mesmo desvio nas duas identidades, em cada saída', 'planejamento', async (page) => {
  const side = (id) => page.locator(`[data-identity="${id}"]`)
  const read = (id) => side(id).evaluate((node) => [node.querySelector('[data-deviation]').textContent, node.querySelectorAll('[data-table] tbody tr')[1].children[3].textContent, node.querySelector('canvas').closest('section').querySelector('p.sr-only').textContent])
  const norte = await read('norte')
  assert.deepEqual([norte[0], norte[1]], ['+7 dias', '+7 dias'])
  assert.match(norte[2], /Manual de montagem: \+7 dias;/)
  assert.deepEqual(await read('sul'), norte)
  await choose(page, 'Inglês')
  await side('sul').getByText('Schedule check').waitFor()
  assert.deepEqual((await read('sul')).slice(0, 2), ['+7 days', '+7 days'])
  await page.getByRole('combobox', { name: 'Dados', exact: true }).selectOption('sem-previsao')
  await side('norte').getByText('No item has a forecast.').waitFor()
})

await scene('planejamento: folha A4, papel e visão', 'planejamento', async (page) => {
  await choose(page, 'Folha A4')
  await page.locator('[data-player]').first().waitFor({ state: 'detached' })
  // 210 mm a 96 pontos por polegada
  assert.deepEqual(await page.locator('[data-planning]').evaluateAll((sheets) => sheets.map((sheet) => Math.round(sheet.getBoundingClientRect().width))), [794, 794])
  await page.getByRole('combobox', { name: 'Visão', exact: true }).selectOption('cinza')
  assert.match(await page.locator('[data-identity=norte]').evaluate((node) => getComputedStyle(node.parentElement).filter), /visao-cinza/)
  await page.emulateMedia({ media: 'print' })
  assert.equal(await page.locator('main h1').isVisible(), false, 'os controles não vão para o papel')
  assert.equal(await page.locator('[data-planning]').last().isVisible(), true)
})

await scene('planejamento: uma data trocada muda tela, folha, slides e memorando', 'planejamento', async (page) => {
  const field = page.getByRole('textbox', { name: /^Nova previsão/ })
  assert.equal(await field.inputValue(), '19/03/2027')
  await field.fill('25/03/2027')
  await field.press('Tab')
  for (const [view, scope] of [['Tela', '[data-planning]'], ['Folha A4', '[data-planning]'], ['Slides', '[data-slides]'], ['Memorando', '[data-memo]']]) {
    await choose(page, view)
    for (const id of ['norte', 'sul']) {
      const text = await page.locator(`[data-identity=${id}] ${scope}`).textContent()
      assert.ok(text.includes('+13 dias') && text.includes('25/03/2027'), `${view}, ${id}`)
      assert.doesNotMatch(text, /19\/03\/2027|\+7 dias/, `${view}, ${id}: sobrou o valor antigo`)
    }
  }
  await page.getByRole('combobox', { name: 'Dados', exact: true }).selectOption('titulo-longo')
  // O campo de data do React acompanha o valor um instante depois, num efeito
  await page.waitForFunction((node) => node.value === '12/03/2027', await field.elementHandle(), { timeout: 3000 }).catch(() => assert.fail('outro exemplo traz a data dele'))
})

await scene('planejamento: três slides por identidade, no teclado e no papel', 'planejamento', async (page) => {
  await choose(page, 'Slides')
  const sul = page.locator('[data-identity=sul]')
  await sul.locator('[data-slides]').press('End')
  assert.equal(await sul.locator('.fmt-slide:visible').getAttribute('aria-label'), '3 de 3')
  assert.equal(await page.locator('[data-identity=norte] .fmt-slide:visible').getAttribute('aria-label'), '1 de 3', 'cada apresentação anda sozinha')
  const boxes = (pdf) => [...pdf.toString('latin1').matchAll(/\/MediaBox \[([\d. ]+)\]/g)].map((match) => match[1].split(' ').slice(2).map((size) => Math.round(size)).join('x'))
  // O complemento de acessibilidade do Storybook põe um svg no fim da página, às vezes depois: sem esperar, a folha a mais escapa
  await page.locator('#storybook-a11y-vision-filters').waitFor({ state: 'attached' })
  assert.deepEqual(boxes(await page.pdf({ preferCSSPageSize: true })), Array(6).fill('960x540'))
  await choose(page, 'Memorando')
  assert.deepEqual(boxes(await page.pdf({ preferCSSPageSize: true })), ['595x842', '595x842'])
})

for (const story of ['laboratório', 'receitas', 'casca', 'composição', 'temas-e-isolamento', 'planejamento']) {
  await scene(`${story} cabe no celular`, story, async (page) => {
    const [content, screen] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth])
    assert.ok(content <= screen, `a página tem ${content}px numa tela de ${screen}px`)
  }, { width: 390, height: 844 })
}

async function assertStyle(page, column, property, value) {
  const target = await button(page, column).elementHandle()
  await page.waitForFunction(([node, name, expected]) => getComputedStyle(node)[name] === expected, [target, property, value], { timeout: 3000 }).catch(async () => assert.fail(`${column}: ${property} é ${(await look(page, column))[property]}, e devia ser ${value}`))
}

await chrome.close()
server.close()
console.log(`${results.filter(Boolean).length} de ${results.length} cenas`)
process.exitCode = results.every(Boolean) ? 0 : 1
