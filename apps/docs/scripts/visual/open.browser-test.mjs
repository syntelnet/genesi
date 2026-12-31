// O que chega sob demanda (o ícone pelo nome, por exemplo) precisa estar na foto, mesmo com a máquina ocupada
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { test } from 'node:test'
import { browser, open } from '../storybook.mjs'

test('open espera o que a história ainda está buscando', async () => {
  const server = createServer((request, response) => {
    if (request.url === '/icone.js') return setTimeout(() => response.writeHead(200, { 'content-type': 'text/javascript' }).end('document.querySelector("p").textContent = "chegou"'), 600)
    response.writeHead(200, { 'content-type': 'text/html' }).end('<!doctype html><body class="sb-show-main"><p>esperando</p><script type="module">import("/icone.js")</script>')
  })
  await new Promise((done) => server.listen(0, done))
  const chrome = await browser()
  try {
    const page = await chrome.newPage()
    await open(page, `http://localhost:${server.address().port}`, 'a')
    assert.equal(await page.textContent('p'), 'chegou')
  } finally {
    await chrome.close()
    server.close()
  }
})
