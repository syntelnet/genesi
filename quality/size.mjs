/**
 * Quanto pesa cada peça no projeto de quem instala, e o que vem junto sem ninguém pedir. Projeto de fora, pacotes deste
 * checkout, build de produção de verdade.
 *   node quality/size.mjs --out ~/peso [--packages ~/ensaio/pacotes] [--no-install] [--only vue]     compara com size.json
 *   … --record    grava size.json: diga no pull request o que cresceu e por quê
 * --packages reaproveita os pacotes de examples/check.mjs; sem ele, empacota aqui (antes: corepack pnpm build).
 *
 * Reprova: JS ou CSS acima do limite; biblioteca que não vinha com aquela peça; fonte ou outro arquivo que o navegador
 * passou a baixar. O limite é o medido mais 5%, ou 1 KB nas peças pequenas (com as versões fixas de reference/versions.json,
 * duas medidas dão o mesmo número: a folga é para o código crescer um pouco, não para a medida variar).
 */
import { existsSync, globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, relative, resolve } from 'node:path'
import { NPM, PACKAGES, json, option, run, save } from '../reference/lib.mjs'
import { serve } from '../reference/contract.mjs'
import { compare } from './size-rules.mjs'

const repository = join(import.meta.dirname, '..')
const need = createRequire(join(repository, 'apps/docs/package.json'))
const versions = json(join(repository, 'reference/versions.json'))
const baseline = join(import.meta.dirname, 'size.json')
const out = resolve(option('out') ?? '')
if (!option('out')) throw new Error('Diga a pasta do ensaio: --out /caminho')
for (let at = out; at !== dirname(at); at = dirname(at)) if (existsSync(join(at, 'pnpm-workspace.yaml'))) throw new Error(`${out} está dentro do workspace ${at}`)
mkdirSync(out, { recursive: true })

const SHEET = (side) => `@import 'tailwindcss';\n@import '@syntelnet/ui-${side}/styles.css';\n`
const NEUTRAL = (side) => `@import 'tailwindcss';\n@import '@syntelnet/tokens/experimental/theme.css';\n@import '@syntelnet/tokens/experimental.css';\n@import '@syntelnet/recipes/source.css';\n@source '../node_modules/@syntelnet/ui-${side}/${side === 'vue' ? 'src' : 'dist'}';\n`
const PLAIN = () => "@import 'tailwindcss';\n"
const CHART = { categories: ['jan', 'fev'], series: [{ name: 'Pedidos', data: [3, 5] }] }
const TABLE = { caption: 'Projetos', rowKey: 'id', columns: [{ id: 'name', label: 'Nome' }], rows: [{ id: 1, name: 'Manual' }] }
/** O que cada caso importa e desenha. A folha é a do tutorial; em vazio, só a do Tailwind */
const CASES = {
  vazio: { sheet: PLAIN },
  folha: {},
  button: { from: 'button', name: 'Button' },
  'button, pela entrada geral': { from: '', name: 'Button' },
  'data-table': { from: 'data-table', name: 'DataTable', props: TABLE, shows: 'table td' },
  'chart-panel': { from: 'chart-panel', name: 'ChartPanel', props: { title: 'Pedidos', ...CHART }, shows: 'canvas' },
  'neutro, com escopo': { sheet: NEUTRAL, from: 'button', name: 'Button', scope: true },
}
const slug = (name) => name.replace(/\W+/g, '-')

function source(side, { from, name, props = {}, scope }) {
  const values = JSON.stringify(props)
  const lines = [name && `import { ${name} } from '@syntelnet/ui-${side}${from ? `/${from}` : ''}'`, scope && `import { GenesiScope } from '@syntelnet/ui-${side}/experimental'`]
  const piece = name ? `h(${name}, ${values}${name === 'Button' ? `, ${side === 'vue' ? "() => 'Salvar'" : "'Salvar'"}` : ''})` : "h('h1', null, 'Projetos')"
  const root = scope ? (side === 'vue' ? `h(GenesiScope, { identity: { name: 'neutra' } }, () => ${piece})` : `h(GenesiScope, { identity: { name: 'neutra' } }, ${piece})`) : piece
  return [...(side === 'vue' ? ["import { createApp, h } from 'vue'"] : ["import { createElement as h } from 'react'", "import { createRoot } from 'react-dom/client'"]), ...lines,
    side === 'vue' ? `createApp({ render: () => ${root} }).mount('#app')` : `createRoot(document.getElementById('app')).render(${root})`].filter(Boolean).join('\n')
}

// Roda dentro do projeto de fora, com o Vite de lá
const BUILD = (side) => `import { gzipSync } from 'node:zlib'
import { build } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import plugin from '@vitejs/plugin-${side}'
const found = {}
for (const name of ${JSON.stringify(Object.keys(CASES).map(slug))}) {
  const { output } = await build({ configFile: false, logLevel: 'error', plugins: [plugin(), tailwindcss()], build: { outDir: 'dist/' + name, emptyOutDir: true, assetsInlineLimit: 0, chunkSizeWarningLimit: 9999, rollupOptions: { input: name + '.html' } } })
  const chunks = new Map(output.filter(({ type }) => type === 'chunk').map((chunk) => [chunk.fileName, chunk]))
  const first = new Set()
  const follow = (file) => { if (first.has(file)) return; first.add(file); chunks.get(file)?.imports.forEach(follow) }
  for (const chunk of chunks.values()) if (chunk.isEntry) follow(chunk.fileName)
  const size = (texts) => ({ bytes: texts.reduce((sum, text) => sum + Buffer.byteLength(text), 0), gzip: texts.reduce((sum, text) => sum + gzipSync(text).length, 0) })
  const packages = (list) => [...new Set(list.flatMap((chunk) => Object.entries(chunk.modules).filter(([, item]) => item.renderedLength).map(([id]) => id.replaceAll('\\\\', '/').split('/node_modules/').at(-1)).filter((id) => !id.startsWith('/') && !id.startsWith('\\0')).map((id) => id.split('/').slice(0, id[0] === '@' ? 2 : 1).join('/'))))].sort()
  const all = [...chunks.values()]
  found[name] = {
    js: size(all.filter(({ fileName }) => first.has(fileName)).map(({ code }) => code)),
    later: size(all.filter(({ fileName }) => !first.has(fileName)).map(({ code }) => code)),
    css: size(output.filter(({ fileName }) => fileName.endsWith('.css')).map(({ source }) => String(source))),
    packages: packages(all),
  }
}
console.log('RESULTADO' + JSON.stringify(found))
`

async function install(side, dir, folder) {
  mkdirSync(join(dir, 'src'), { recursive: true })
  const tarballs = Object.fromEntries(PACKAGES.filter((name) => name !== `ui-${side === 'vue' ? 'react' : 'vue'}`).map((name) => {
    const [file] = globSync(`syntelnet-${name}-[0-9]*.tgz`, { cwd: folder })
    if (!file) throw new Error(`falta o pacote ${name} em ${folder}`)
    return [`@syntelnet/${name}`, `file:${relative(dir, join(folder, file))}`]
  }))
  writeFileSync(join(dir, '.npmrc'), '@syntelnet:registry=http://127.0.0.1:9/\n')
  // Sem isto o Tailwind procura classes no compilado do caso anterior, e o CSS cresce com a ordem e com a quantidade de vezes que se mede
  writeFileSync(join(dir, '.gitignore'), 'node_modules\ndist\n')
  const { playwright: _, typescript: __, ...common } = versions.common
  save(join(dir, 'package.json'), { name: `peso-${side}`, private: true, type: 'module', dependencies: { ...tarballs, ...versions[side], ...versions.tw4, ...common }, overrides: Object.fromEntries(Object.keys(tarballs).map((name) => [name, `$${name}`])) })
  const { code, output } = await run('npm', ['install', '--prefer-offline'], { cwd: dir, env: { ...NPM, npm_config_cache: option('cache', join(out, 'npm-cache')) } })
  if (code) throw new Error(`${side}: não instala\n${output.slice(0, 1200)}`)
}

async function pack() {
  const folder = join(out, 'pacotes')
  mkdirSync(folder, { recursive: true })
  await Promise.all(PACKAGES.map(async (name) => { const { code, output } = await run('corepack', ['pnpm', 'pack', '--pack-destination', folder], { cwd: join(repository, 'packages', name) }); if (code) throw new Error(output) }))
  return folder
}

async function measure(side, folder, chrome) {
  const dir = join(out, side)
  if (!process.argv.includes('--no-install')) await install(side, dir, folder)
  for (const [name, item] of Object.entries(CASES)) {
    const file = slug(name)
    writeFileSync(join(dir, `src/${file}.css`), (item.sheet ?? SHEET)(side))
    writeFileSync(join(dir, `src/${file}.js`), `import './${file}.css'\n${source(side, item)}\n`)
    writeFileSync(join(dir, `${file}.html`), `<!doctype html><html lang="pt-BR"><title>Peso</title><link rel="icon" href="data:,"><body><div id="app"></div><script type="module" src="/src/${file}.js"></script></body></html>`)
  }
  writeFileSync(join(dir, 'medir.mjs'), BUILD(side))
  const { output } = await run('node', ['medir.mjs'], { cwd: dir, env: { NODE_ENV: 'production' } })
  const line = output.split('\n').find((text) => text.startsWith('RESULTADO'))
  if (!line) throw new Error(`${side}: não compila\n${output.slice(0, 1500)}`)
  const built = JSON.parse(line.slice(9))
  return Object.fromEntries(await Promise.all(Object.keys(CASES).map(async (name) => {
    const { url, close } = await serve(join(dir, 'dist', slug(name)))
    const page = await chrome.newPage()
    const asked = []
    const problems = []
    page.on('request', (request) => asked.push(request.url()))
    page.on('pageerror', (error) => problems.push(error.message))
    await page.goto(`${url}/${slug(name)}.html`, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    const drawn = await page.$(`#app ${CASES[name].shows ?? (CASES[name].name ? 'button' : 'h1')}`)
    if (problems.length || !drawn) throw new Error(`${side}, ${name}: não desenhou. ${problems.join(' ')}`)
    await page.close()
    close()
    // O nome sem o resumo do conteúdo: só interessa o que foi pedido além do JS e do CSS da página
    const extra = asked.filter((address) => !address.startsWith('data:') && !/\.(html|js|css)$/.test(address)).map((address) => (address.startsWith(url) ? address.split('/').at(-1).replace(/-[\w-]{8}(?=\.\w+$)/, '') : address)).sort()
    return [name, { ...built[slug(name)], downloaded: extra }]
  })))
}

const sides = option('only') ? [option('only')] : ['vue', 'react']
const folder = process.argv.includes('--no-install') ? '' : option('packages') ? resolve(option('packages')) : await pack()
const chrome = await need('playwright').chromium.launch()
const found = Object.fromEntries(await Promise.all(sides.map(async (side) => [side, await measure(side, folder, chrome)])))
await chrome.close()

const kb = ({ gzip }) => `${(gzip / 1000).toFixed(1)}`.padStart(6)
for (const side of sides) {
  console.log(`\n${side} (KB com gzip)            JS   depois      CSS   baixou`)
  for (const [name, item] of Object.entries(found[side])) console.log(`  ${name.padEnd(28)}${kb(item.js)}   ${kb(item.later)}   ${kb(item.css)}   ${item.downloaded.join(', ') || 'nada'}`)
}
if (process.argv.includes('--record')) {
  save(baseline, { ...(existsSync(baseline) ? json(baseline) : {}), ...found })
  console.log(`\nGravado em ${relative(process.cwd(), baseline)}`)
} else {
  const problems = existsSync(baseline) ? sides.flatMap((side) => compare(json(baseline)[side] ?? {}, found[side]).map((text) => `${side}, ${text}`)) : ['falta size.json: grave com --record']
  problems.forEach((text) => console.log(`✗ ${text}`))
  console.log(problems.length ? '' : '\n✓ dentro dos limites, sem biblioteca nem arquivo a mais')
  process.exit(problems.length ? 1 : 0)
}
