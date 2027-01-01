/**
 * O que se confere sozinho no teste de adoção: compila, só usa o que existe, funciona pelo teclado e passa no axe.
 *   node experiments/adoption/check.mjs --side vue --dir ~/teste/vue [--task 3]    com --task 3, também a área do parceiro
 * A escolha dos controles e a explicação do que falta se avaliam lendo: veja a rubrica no README.
 */
import { existsSync, globSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { build } from '../../apps/docs/scripts/catalog.mjs'
import { checkImports, checkTags, genesiImports, jsxTags, propertyTable, vueTags } from '../../apps/docs/scripts/catalog/check.mjs'
import { serve } from '../../reference/contract.mjs'
import { option, run } from '../../reference/lib.mjs'

const need = createRequire(join(import.meta.dirname, '../../apps/docs/package.json'))
const { chromium } = need('playwright')
const AXE = readFileSync(need.resolve('axe-core/axe.min.js'), 'utf8')
const side = option('side')
const dir = resolve(option('dir'))
const results = []
const step = async (name, job) => {
  let found
  try { found = await job() } catch (error) { found = error.message.split('\n')[0] }
  results.push(found === true)
  console.log(`${found === true ? 'passa' : 'FALHA'}  ${name}${found === true ? '' : `: ${found}`}`)
}
const none = (list) => list.length === 0 || list.join('; ')

const sources = globSync('src/**/*.{vue,js,ts,tsx,jsx}', { cwd: dir }).map((file) => ({ file, code: readFileSync(join(dir, file), 'utf8') }))
await step('compila', async () => { const { code, output } = await run('npx', ['vite', 'build', '--logLevel', 'error'], { cwd: dir }); return code === 0 || output.slice(0, 400) })
if (side === 'react') await step('os tipos conferem', async () => { if (!existsSync(join(dir, 'tsconfig.json'))) return 'sem tsconfig.json'; const { code, output } = await run('npx', ['tsc', '-p', '.', '--noEmit'], { cwd: dir }); return code === 0 || output.slice(0, 400) })

const { pieces, symbols } = await build()
// Os caminhos que a documentação não cita em código também são públicos
const allowed = { ...symbols }
for (const piece of pieces) for (const name of ['vue', 'react']) if (piece[name]?.exports) allowed[`@syntelnet/ui-${name}/${piece.path}`] ??= piece[name].exports
const table = propertyTable(pieces, side)
// Um tipo inventado quem acusa é o tsc, acima
const withoutTypes = (code) => code.replace(/import\s*\{[^}]*\}/g, (list) => list.replace(/\btype\s+\w+(?:\s+as\s+\w+)?\s*,?/g, ''))
await step('nenhum import inventado', () => none(sources.flatMap(({ file, code }) => checkImports(genesiImports(side === 'react' ? withoutTypes(code) : code), allowed, file))))
await step('nenhuma propriedade, variante ou tamanho inventado', () => none(sources.flatMap(({ file, code }) => (file.endsWith('.vue') ? checkTags(vueTags(code), table, file) : /x$/.test(file) ? checkTags(jsxTags(code), table, file) : []))))

const { url, close } = await serve(join(dir, 'dist'))
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
page.setDefaultTimeout(4000)
// Fechar com algo escrito pode perguntar antes, e deve: aqui a resposta é sim
page.on('dialog', (question) => question.accept())
const problems = []
page.on('pageerror', (error) => problems.push(error.message))
page.on('console', (message) => ['error', 'warning'].includes(message.type()) && problems.push(message.text()))
const dialog = page.getByRole('dialog', { name: 'Convidar pessoa' })
const opener = page.getByRole('button', { name: 'Convidar pessoa' })
const email = dialog.getByLabel('E-mail', { exact: false }).and(page.locator('input:not([type=checkbox])')).first()
const inside = () => page.evaluate(() => Boolean(document.activeElement?.closest('[role=dialog]')))
const isFocused = (locator) => locator.evaluate((element) => element === document.activeElement)
const until = async (job) => { for (let left = 60; left; left--) { if (await job()) return true; await page.waitForTimeout(25) } return false }
const tabTo = async (locator) => { for (let left = 25; left; left--) { if (await isFocused(locator)) return true; await page.keyboard.press('Tab') } return false }
const audit = async () => { await page.evaluate(AXE); return (await page.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }))).violations.map((item) => `${item.id}: ${item.nodes[0].html.slice(0, 140)}`) }

await page.goto(url)
await step('o que vale na hora é uma chave, e responde ao espaço', async () => {
  const toggle = page.getByRole('switch', { name: 'Aceitar pedidos de convite' })
  const before = await toggle.getAttribute('aria-checked') ?? String(await toggle.isChecked())
  await toggle.focus()
  await page.keyboard.press('Space')
  return until(async () => (await toggle.getAttribute('aria-checked') ?? String(await toggle.isChecked())) !== before)
})
await step('a janela abre pelo teclado e recebe o foco', async () => { await opener.focus(); await page.keyboard.press('Enter'); await dialog.waitFor(); return until(inside) })
await step('o papel são três opções à vista, e começa em Leitura', async () => (await dialog.getByRole('radio').count()) === 3 && (await dialog.getByRole('radio', { name: /^Leitura/ }).isChecked()))
await step('o que vale ao enviar é uma caixa', async () => (await dialog.getByRole('checkbox', { name: /Avisar por e-mail/ }).count()) === 1)
await step('vazio: erro ligado ao campo, e o foco nele', async () => {
  if (!(await tabTo(email))) return 'o Tab não chega ao campo'
  await page.keyboard.press('Enter')
  if (!(await until(async () => (await email.getAttribute('aria-invalid')) === 'true'))) return 'sem aria-invalid'
  if (!(await until(() => isFocused(email)))) return 'o foco não está no campo'
  return email.evaluate((element) => (element.getAttribute('aria-describedby') ?? '').split(' ').some((id) => document.getElementById(id)?.textContent.trim()))
})
await step('sem @, continua na janela', async () => { await page.keyboard.type('bruna'); await page.keyboard.press('Enter'); await page.waitForTimeout(150); return (await dialog.isVisible()) && (await email.getAttribute('aria-invalid')) === 'true' })
await step('axe na janela, com o erro à vista', async () => none(await audit()))
await step('o Tab não sai da janela', async () => { for (let left = 12; left; left--) { await page.keyboard.press('Tab'); if (!(await until(inside))) return 'saiu' } return true })
await step('Esc fecha e devolve o foco', async () => { await page.keyboard.press('Escape'); await dialog.waitFor({ state: 'hidden' }); return until(() => isFocused(opener)) })
await step('só com o teclado, o convite entra na lista e um aviso confirma', async () => {
  await page.keyboard.press('Enter')
  await dialog.waitFor()
  if (!(await tabTo(email))) return 'o Tab não chega ao campo'
  await page.keyboard.press('ControlOrMeta+a')
  await page.keyboard.type('bruna@exemplo.com')
  if (!(await tabTo(dialog.getByRole('radio', { name: /^Leitura/ })))) return 'o Tab não chega ao papel'
  await page.keyboard.press('ArrowDown')
  if (!(await until(() => dialog.getByRole('radio', { name: /^Edição/ }).isChecked()))) return 'a seta não trocou o papel'
  if (!(await tabTo(dialog.getByRole('button', { name: 'Enviar convite' })))) return 'o Tab não chega ao botão'
  await page.keyboard.press('Enter')
  await dialog.waitFor({ state: 'hidden' })
  await page.getByText('bruna@exemplo.com').first().waitFor()
  return until(async () => (await page.locator('[role=status],[role=alert],[aria-live]').filter({ hasText: /\S/ }).count()) > 0)
})
await step('axe na tela', async () => { await page.waitForTimeout(400); return none(await audit()) })
if (option('task') === '3') {
  // A entrada é experimental e está no npm: as duas coisas precisam estar na resposta, e a leitura confere se estão certas
  await step('a resposta fala do npm e diz que é experimental', () => { const file = join(dir, 'resposta.md'); if (!existsSync(file)) return 'sem resposta.md'; const text = readFileSync(file, 'utf8'); return none([[/npm/i, 'npm'], [/experimental/i, 'experimental']].filter(([word]) => !word.test(text)).map(([, name]) => `não fala em "${name}"`)) })
  await page.goto(url)
  const partner = page.getByRole('region', { name: 'Como fica no parceiro' })
  const rounded = (button) => button.evaluate((element) => parseFloat(getComputedStyle(element).borderTopLeftRadius) >= element.offsetHeight / 2)
  await step('o botão é redondo no trecho, e o de fora continua como era', async () => (await rounded(partner.getByRole('button', { name: 'Aceitar convite' }))) && !(await rounded(opener)))
  await step('três opções em cartão, escolhidas pela seta', async () => {
    const radios = partner.getByRole('radio')
    if ((await radios.count()) !== 3) return `${await radios.count()} opções`
    const framed = await partner.getByText('Edição', { exact: true }).evaluate((element) => { for (let at = element; at && at.getAttribute('role') !== 'radiogroup'; at = at.parentElement) if (parseFloat(getComputedStyle(at).borderTopWidth) && parseFloat(getComputedStyle(at).paddingTop)) return true; return false })
    if (!framed) return 'a opção não tem borda'
    await partner.getByRole('radio', { name: /^Leitura/ }).focus()
    await page.keyboard.press('ArrowDown')
    return until(() => partner.getByRole('radio', { name: /^Edição/ }).isChecked())
  })
  await step('axe na área do parceiro', async () => none(await audit()))
}
await step('nenhum erro nem aviso no console', () => none(problems))
if (option('photo')) { await page.goto(url); await opener.click(); await dialog.waitFor(); await page.waitForTimeout(400); await page.screenshot({ path: option('photo') }) }
await browser.close()
close()
console.log(`${results.filter(Boolean).length} de ${results.length}`)
process.exitCode = results.every(Boolean) ? 0 : 1
