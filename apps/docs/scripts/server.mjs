// Cada história desenhada no servidor (Node, sem DOM) e assumida pelo navegador. Vale para o código deste checkout, sem publicar nada.
//   node scripts/server.mjs --side vue|react [--only button] [--report servidor.json] [--entry historias.js]
//
//   não importa     abrir o arquivo já usa window ou document
//   não desenha     o servidor falhou, ou devolveu uma página incompleta
//   hidratação      o navegador encontrou um HTML diferente do que ele desenharia
//   vaza            desenhar outras histórias, ou a mesma em inglês ao mesmo tempo, muda o HTML desta
//
// Só passa o que está em server/exceptions.mjs. Cada adaptador é uma execução.
import { createServer as createHttp } from 'node:http'
import { writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { storyNameFromExport, toId } from 'storybook/internal/csf'
import { createServer } from 'vite'
import { browser, option, pool } from './storybook.mjs'
import { unexplained } from './interaction/judge.mjs'
import { EXCEPTIONS } from './server/exceptions.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const side = option('side', 'vue')
const app = join(here, side === 'vue' ? '..' : '../../docs-react')
// --entry: outras histórias no lugar das do catálogo (o teste desta conferência usa as quebradas de propósito)
const entry = option('entry') ? resolve(option('entry')) : side === 'vue' ? join(here, 'server/vue.js') : join(app, 'scripts/server.jsx')
const load = async (path) => (await import(pathToFileURL(path))).default

// A folha de estilo não muda o HTML, e montar o Tailwind levaria a maior parte do tempo
const noStyles = { name: 'sem-estilos', enforce: 'pre', load: (id) => (/\.css($|\?)/.test(id) && !/[?&]raw/.test(id) ? '' : null) }
const stories = { name: 'historias', enforce: 'pre', resolveId: (id) => (id === '/@genesi/stories' ? entry : null) }
async function config(client) {
  const own = side === 'vue'
    ? await load(join(app, '.storybook/vite.config.js'))
    : (await load(join(app, '.storybook/main.js'))).viteFinal({ plugins: [] })
  return {
    ...own,
    configFile: false,
    root: app,
    appType: 'custom',
    logLevel: 'error',
    cacheDir: join(app, `node_modules/.vite-${client ? 'navegador' : 'servidor'}`),
    css: { postcss: { plugins: [] } },
    plugins: [noStyles, stories, ...own.plugins],
    // As histórias do Vue trazem o template em texto: no navegador, o Vue com o compilador. No Node, ele já é o padrão
    resolve: { ...own.resolve, dedupe: ['react', 'react-dom', 'vue'], alias: [...(own.resolve?.alias ?? []), ...(client && side === 'vue' ? [{ find: /^vue$/, replacement: 'vue/dist/vue.esm-bundler.js' }] : [])] },
    ssr: { noExternal: [/^@syntelnet\//] },
    server: { middlewareMode: true, hmr: false, ws: false, watch: null, fs: { strict: false } },
    // Uma dependência descoberta no meio do caminho recarregaria a página
    optimizeDeps: client ? { include: side === 'react' ? ['react-dom/client', 'react/jsx-runtime', 'react/jsx-dev-runtime'] : [], entries: [entry, join(here, 'server/client.js'), ...(side === 'vue' ? ['src/**/*.stories.{js,jsx}', '../../packages/ui-vue/src/**/*.stories.js'] : ['src/**/*.stories.tsx', '../docs/src/docs/**/*.stories.jsx', '../../packages/ui-react/src/**/*.stories.tsx'])] } : { noDiscovery: true, include: [] },
  }
}

const found = []
const say = (id, rule, detail) => found.push({ id, rule, detail: detail.replaceAll(/\s+/g, ' ').slice(0, 260) })
if (typeof window !== 'undefined' || typeof document !== 'undefined') throw new Error('este Node já tem DOM: a conferência não valeria')

const [node, web] = await Promise.all([config(false).then(createServer), config(true).then(createServer)])
const { files, draw } = await node.ssrLoadModule(entry)
const list = []
await pool(Object.keys(files), 8, async (file) => {
  try {
    const module = await files[file]()
    for (const [name, story] of Object.entries(module)) if (name !== 'default' && !name.startsWith('__')) list.push({ id: toId(module.default.id ?? module.default.title, storyNameFromExport(name)), file, name, module, story })
  } catch (error) {
    say(file, 'não importa', error.message)
  }
})
const only = option('only')
const chosen = list.filter(({ id }) => !only || id.includes(only)).sort((a, b) => a.id.localeCompare(b.id))

// 1. Sozinha, na ordem. 2. Todas ao mesmo tempo, cada uma em português e em inglês, como pedidos que se cruzam no servidor
const { EN } = await node.ssrLoadModule(join(here, 'server/en.js'))
for (const item of chosen) try { item.html = await draw(item.module, item.story) } catch (error) { say(item.id, 'não desenha', error.message) }
const drawn = chosen.filter(({ html }) => html != null)
await Promise.all(drawn.flatMap((item) => [draw(item.module, item.story, EN).catch(() => {}), draw(item.module, item.story).then((html) => { item.again = html }, () => {})]))
for (const { id, html, again } of drawn) if (html !== again) {
  let at = 0
  while (html[at] === again?.[at]) at++
  say(id, 'vaza', `…${html.slice(Math.max(0, at - 50), at + 50)}… virou …${again?.slice(Math.max(0, at - 50), at + 50)}…`)
}

const http = createHttp((request, response) => web.middlewares(request, response, async () => {
  response.setHeader('content-type', 'text/html')
  response.end('<!doctype html><html lang="pt-BR"><body></body><script>Object.assign(globalThis, { __VUE_OPTIONS_API__: true, __VUE_PROD_DEVTOOLS__: false, __VUE_PROD_HYDRATION_MISMATCH_DETAILS__: true })</script><script type="module" src="/scripts/server/client.js"></script></html>'.replace('/scripts/server/client.js', `/@fs${join(here, 'server/client.js')}`))
}))
await new Promise((done) => http.listen(0, '127.0.0.1', done))
const chrome = await browser()
let hydrated = 0
const parts = Array.from({ length: 4 }, (_, part) => drawn.filter((_, index) => index % 4 === part))
await Promise.all(parts.filter((part) => part.length).map(async (part) => {
  const page = await chrome.newPage({ timezoneId: process.env.TZ ?? Intl.DateTimeFormat().resolvedOptions().timeZone, locale: 'pt-BR' })
  await page.goto(`http://127.0.0.1:${http.address().port}/`)
  await page.waitForFunction(() => window.__ready, null, { timeout: 60000 })
  for (const { id, file, name, html } of part) {
    const said = await page.evaluate((item) => window.__check(item), { file, name, html })
    hydrated++
    if (said.length) say(id, 'hidratação', said[0])
  }
}))
await chrome.close()
http.close()
await Promise.all([node.close(), web.close()])

const { open, stale } = unexplained(found, EXCEPTIONS, { side, ran: chosen.map(({ id }) => id) })
if (option('report')) await writeFile(option('report'), JSON.stringify(found, null, 1))
open.forEach(({ id, rule, detail }) => console.log(`✗ ${id}: ${rule}, ${detail}`))
stale.forEach((item) => console.log(`✗ exceção sobrando: ${item.story}, ${item.rule}`))
if (!hydrated) console.log('✗ nenhuma história hidratada: nada foi conferido')
console.log(`\n${side}: ${chosen.length} histórias, ${drawn.length} desenhadas no servidor, ${hydrated} hidratadas: ${open.length} problemas, ${found.length - open.length} explicados.`)
process.exit(open.length || stale.length || !hydrated ? 1 : 0)
