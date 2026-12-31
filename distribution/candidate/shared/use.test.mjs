// O projeto compilado, usado pelo teclado num navegador de verdade. Antes: npm run build
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright'
import { preview } from 'vite'

let [server, browser, page] = []
const [asked, broken] = [[], []]
before(async () => {
  server = await preview({ preview: { port: 0, host: '127.0.0.1' }, logLevel: 'error' })
  browser = await chromium.launch()
  page = await browser.newPage({ reducedMotion: 'reduce' })
  page.setDefaultTimeout(8000)
  page.on('request', (request) => asked.push(request.url()))
  page.on('pageerror', (error) => broken.push(error.message))
  page.on('console', (message) => ['error', 'warning'].includes(message.type()) && broken.push(message.text()))
  await page.goto(server.resolvedUrls.local[0])
  await page.getByRole('heading', { name: 'Novo projeto' }).waitFor()
})
after(async () => { await browser?.close(); await server?.close() })
const style = (locator, name) => locator.evaluate((element, key) => getComputedStyle(element)[key], name)

test('a identidade chega às peças: cor, canto, fonte e a forma da opção', async () => {
  const button = page.getByRole('button', { name: 'Criar projeto' })
  assert.equal(await style(button, 'backgroundColor'), 'rgb(11, 85, 99)')
  assert.equal(await style(button, 'borderRadius'), '8px')
  assert.match(await style(button, 'fontFamily'), /^Georgia/)
  assert.equal(await page.locator('label', { hasText: 'Só eu' }).evaluate((element) => getComputedStyle(element.closest('.rounded-control')).borderTopWidth), '1px')
})

test('campo vazio: o erro aparece ligado ao campo, e o foco vai até ele', async () => {
  await page.getByRole('button', { name: 'Criar projeto' }).press('Enter')
  const field = page.getByRole('textbox', { name: 'Nome do projeto' })
  assert.equal(await field.evaluate((element) => element === document.activeElement), true)
  assert.equal(await field.getAttribute('aria-invalid'), 'true')
  assert.match(await field.evaluate((element) => element.getAttribute('aria-describedby').split(' ').map((id) => document.getElementById(id)?.textContent).join(' ')), /Escreva o nome do projeto\./)
})

test('preencher, escolher pelas setas e enviar', async () => {
  await page.getByRole('textbox', { name: 'Nome do projeto' }).fill('Farol')
  await page.getByRole('radio', { name: 'Minha equipe' }).focus()
  await page.keyboard.press('ArrowUp')
  await page.waitForFunction(() => document.querySelector('[role=radio][aria-checked=true], input[type=radio]:checked')?.value === 'private')
  await page.getByRole('button', { name: 'Criar projeto' }).press('Enter')
  await page.getByText('Farol já aparece na lista da equipe.').waitFor()
})

test('a janela: o foco entra, fica preso, Esc fecha e devolve; a identidade vale nela', async () => {
  const open = page.getByRole('button', { name: 'Descartar rascunho' })
  await open.press('Enter')
  const dialog = page.getByRole('alertdialog').or(page.getByRole('dialog'))
  await dialog.waitFor()
  await page.waitForFunction(() => document.querySelector('[role=alertdialog], [role=dialog]')?.contains(document.activeElement))
  for (let left = 5; left; left--) { await page.keyboard.press('Tab'); assert.equal(await dialog.evaluate((element) => element.contains(document.activeElement)), true) }
  assert.match(await style(dialog, 'fontFamily'), /^Georgia/)
  await page.keyboard.press('Escape')
  await dialog.waitFor({ state: 'hidden' })
  await page.waitForFunction(() => document.activeElement?.textContent.trim() === 'Descartar rascunho')
})

test('no escuro, a mesma tela com os outros valores', async () => {
  await page.evaluate(() => { for (const element of document.querySelectorAll('[data-genesi-mode]')) element.dataset.genesiMode = 'dark' })
  await page.waitForFunction(() => getComputedStyle([...document.querySelectorAll('button')].find((item) => item.textContent.trim() === 'Criar projeto')).backgroundColor === 'rgb(143, 211, 224)')
})

test('nenhum pedido para fora, nenhum erro no console', () => {
  assert.deepEqual(asked.filter((url) => !url.startsWith(server.resolvedUrls.local[0]) && !url.startsWith('data:')), [])
  assert.deepEqual(broken, [])
})
