// A primeira tela do tutorial, usada de verdade: serve aos exemplos e ao ensaio de atualização entre versões
export const until = async (job) => { for (let left = 40; left; left--) { if (await job()) return true; await new Promise((done) => setTimeout(done, 25)) } return false }

/** Cada passo do tutorial, só com o teclado, e o que ele promete na tela */
export const FIRST = {
  'enviar vazio mostra o erro e leva ao campo': async (page) => {
    await page.getByLabel('Nome do projeto').focus()
    await page.keyboard.press('Enter')
    const field = page.getByLabel('Nome do projeto')
    await page.getByText('Escreva o nome do projeto.').waitFor()
    return (await field.getAttribute('aria-invalid')) === 'true' && (await field.evaluate((element) => document.getElementById(element.getAttribute('aria-describedby'))?.textContent.includes('Escreva o nome') && document.activeElement === element))
  },
  'preencher e enviar mostra o aviso': async (page) => {
    await page.getByLabel('Nome do projeto').focus()
    await page.keyboard.type('Portal de atendimento')
    await page.keyboard.press('Tab')
    await page.keyboard.press('ArrowUp')
    if (!(await until(() => page.getByRole('radio', { name: 'Só eu' }).isChecked()))) return 'a seta não trocou a escolha'
    await page.keyboard.press('Tab')
    await page.keyboard.press('Space')
    if (!(await until(() => page.getByRole('checkbox').isChecked()))) return 'o espaço não marcou a caixa'
    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')
    await page.getByRole('status').filter({ hasText: 'Portal de atendimento já aparece' }).waitFor()
    return (await page.getByLabel('Nome do projeto').inputValue()) === ''
  },
  'a janela prende o foco, fecha com Esc e devolve o foco': async (page) => {
    const opener = page.getByRole('button', { name: 'Descartar rascunho' })
    await opener.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'Descartar o rascunho?' }).or(page.getByRole('alertdialog', { name: 'Descartar o rascunho?' }))
    await dialog.waitFor()
    for (let step = 0; step < 5; step++) {
      await page.waitForFunction(() => document.activeElement?.closest('[role=dialog],[role=alertdialog]'))
      await page.keyboard.press('Tab')
    }
    await page.keyboard.press('Escape')
    await dialog.waitFor({ state: 'hidden' })
    return page.waitForFunction(() => document.activeElement?.textContent.includes('Descartar rascunho')).then(() => true)
  },
  'confirmar apaga o que foi preenchido': async (page) => {
    await page.getByLabel('Nome do projeto').fill('Rascunho')
    await page.getByRole('button', { name: 'Descartar rascunho' }).click()
    const dialog = page.locator('[role=dialog],[role=alertdialog]')
    await dialog.getByRole('button', { name: 'Descartar rascunho' }).click()
    await dialog.waitFor({ state: 'hidden' })
    return (await page.getByLabel('Nome do projeto').inputValue()) === ''
  },
}

/** A primeira tela compilada em `dist`, do envio vazio à criação, e a largura de um celular. Devolve o que falhou e o HTML de chegada */
export async function useFirstScreen(browser, url) {
  const problems = []
  const open = async (width) => {
    const page = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion: 'reduce' })
    page.setDefaultTimeout(8000)
    page.on('console', (message) => ['error', 'warning'].includes(message.type()) && problems.push(`console: ${message.text().slice(0, 200)}`))
    page.on('pageerror', (error) => problems.push(String(error).slice(0, 200)))
    await page.goto(url)
    await page.locator('h1').waitFor()
    return page
  }
  const page = await open(1024)
  // O nome dos arquivos muda com o conteúdo, e deles quem cuida é a comparação do compilado
  const html = await page.evaluate(() => document.body.innerHTML.replace(/\/assets\/[\w.-]+/g, '/assets/…'))
  for (const [name, job] of Object.entries(FIRST)) {
    const found = await job(page).catch((error) => error.message.split('\n')[0])
    if (found !== true) problems.push(`${name}: ${found || 'não foi o que o tutorial promete'}`)
  }
  await page.close()
  const narrow = await open(375)
  const over = await narrow.evaluate(() => [...document.querySelectorAll('body *')].filter((node) => node.getBoundingClientRect().right > window.innerWidth + 0.5 && getComputedStyle(node).position !== 'absolute').map((node) => node.tagName.toLowerCase()).slice(0, 3))
  if (over.length || await narrow.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)) problems.push(`em 375 px, passa da tela: ${over.join(', ') || 'a página'}`)
  await narrow.close()
  return { problems, html }
}
