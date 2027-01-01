// O que um pacote do Genesi. pode levar e pedir, e o que uma instalação dele não pode trazer: marca, fonte, imagem, endereço de fora. Cada regra lê o que foi de fato empacotado, instalado ou compilado, e devolve frases.
import { existsSync, readFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { json, walk } from '../tools/lib.mjs'
import { imports, locate, packageOf, withoutComments } from './graph.mjs'

/** As únicas bibliotecas que cada pacote pode pedir. Uma nova entra aqui, com quem revisa vendo */
const LIBRARIES = {
  tokens: ['tailwindcss', '@tailwindcss/forms', '@tailwindcss/typography', 'tailwindcss-animate'],
  recipes: ['class-variance-authority'],
  core: ['clsx', 'tailwind-merge', 'highlight.js'],
  vue: ['vue', 'reka-ui', '@vueuse/core', '@lucide/vue', '@inertiajs/vue3', '@internationalized/date', '@tanstack/vue-table', '@tiptap/extensions', '@tiptap/starter-kit', '@tiptap/vue-3', 'chart.js', 'highlight.js', 'sortablejs'],
  react: ['react', 'react-dom', '@ark-ui/react', 'lucide-react', 'class-variance-authority', '@inertiajs/react', '@tanstack/react-table', '@tiptap/extensions', '@tiptap/react', '@tiptap/starter-kit', 'chart.js', 'highlight.js', 'sortablejs'],
}
/** Quem pode pedir quem: os adaptadores usam a base, e nada da base conhece um adaptador nem um vizinho */
const DIRECTION = { tokens: [], recipes: [], core: [], vue: ['tokens', 'recipes', 'core'], react: ['tokens', 'recipes', 'core'] }
/** Endereços de fora citados no código. A prévia de vídeo só pede algo quando o projeto passa o código de um vídeo */
const ADDRESSES = [
  { file: /video-preview\/VideoPreview\./, address: /^https:\/\/(img|www)\.youtube\.com\// },
  { file: /rich-text-editor\/RichTextEditor\./, address: /^https:\/\/$/ },
]
/** Desenhos dentro do código: o cursor da animação explicativa */
const DRAWINGS = [/explainer\/ExplainerCursor\./]

/** Quem mantém assina só no endereço do repositório e na licença */
const IDENTITY = /syntel/i
const HOME = /(?:github\.com\/syntelnet|syntelnet\.github\.io)\/genesi/g
const CODE = /(?:\.(?:js|vue|css|md|json)|\.d\.ts|^LICENSE)$/
const ASSET = /\.(?:woff2?|ttf|otf|eot|svg|png|jpe?g|gif|webp|avif|ico|mp[34]|webm)$/i

/** O conteúdo de cada tarball já aberto: `folders` é { core, tokens, recipes, vue, react } */
export function packages(folders) {
  const found = []
  const say = (rule, kind, text) => found.push(`${rule}: @genesi/${kind}: ${text}`)
  const manifests = Object.fromEntries(Object.entries(folders).map(([kind, dir]) => [kind, json(join(dir, 'package.json'))]))
  const kindOf = (name) => name.match(/^@genesi\/([\w-]+)$/)?.[1]

  for (const [kind, dir] of Object.entries(folders)) {
    const manifest = manifests[kind]
    const asked = Object.keys({ ...manifest.dependencies, ...manifest.optionalDependencies, ...manifest.peerDependencies })
    for (const name of asked) {
      if (kindOf(name)) { if (!DIRECTION[kind].includes(kindOf(name))) say('direção', kind, `não pode depender de ${name}`) }
      else if (!LIBRARIES[kind].includes(name)) say('dependência', kind, `${name} não está na lista`)
    }
    for (const name of ['preinstall', 'install', 'postinstall']) if (manifest.scripts?.[name]) say('instalação', kind, `roda ${name}`)

    for (const file of walk(dir)) {
      if (!CODE.test(file)) { say('arquivo', kind, `${file} não é código`); continue }
      if (file === 'LICENSE') continue
      const text = readFileSync(join(dir, file), 'utf8').replace(HOME, '')
      const named = text.match(IDENTITY)
      if (named) say('identidade', kind, `${file} cita "${named[0]}"`)
      if (/\.(?:md|json)$/.test(file)) continue
      const code = withoutComments(text)
      for (const [address] of text.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(?<=['"`(=])(?:https?:)?\/\/[^'"`)\s$]*/g)) if (!ADDRESSES.some((item) => item.file.test(file) && item.address.test(address)) && !address.startsWith('http://www.w3.org/')) say('endereço', kind, `${file} aponta para ${address}`)
      if (/@font-face|new FontFace/.test(code)) say('fonte', kind, `${file} carrega uma fonte`)
      if (/url\(\s*['"]?(?![#'"]|\$\{)/.test(code) && file.endsWith('.css') || /data:(?:image|font|application)/.test(code)) say('imagem', kind, `${file} traz uma imagem ou fonte embutida`)
      if (/<(?:svg|path|img)\b[^>]*(?:\bd=|\bviewBox=)|_?jsxs?\("(?:svg|path)"/.test(code) && !DRAWINGS.some((pattern) => pattern.test(file))) say('imagem', kind, `${file} desenha um símbolo`)
      for (const name of imports(file, text)) {
        if (name.startsWith('.')) { if (!locate(dir, file, name) && !file.endsWith('.d.ts')) say('import', kind, `${file} pede ${name}, que não foi`) }
        else if (packageOf(name) !== manifest.name && !asked.includes(packageOf(name))) say('import', kind, `${file} usa ${name} sem declarar`)
      }
    }
  }
  // Ciclo entre eles
  const visit = (kind, path) => {
    if (path.includes(kind)) { say('direção', kind, `ciclo: ${[...path, kind].join(' → ')}`); return }
    for (const name of Object.keys(manifests[kind]?.dependencies ?? {})) if (kindOf(name)) visit(kindOf(name), [...path, kind])
  }
  for (const kind of Object.keys(folders)) visit(kind, [])
  return [...new Set(found)]
}

/** A árvore instalada: o que vem junto de quem pediu só `root`, com os arquivos de cada pacote */
export function tree(app, root) {
  const { packages: lock } = json(join(app, 'package-lock.json'))
  const names = new Map()
  const place = (from, name) => { for (let at = from; ; at = at.slice(0, Math.max(at.lastIndexOf('/node_modules/'), 0))) { const path = `${at ? `${at}/` : ''}node_modules/${name}`; if (lock[path]) return path; if (!at) return null } }
  const visit = (path, chain) => {
    if (!path || names.has(path)) return
    names.set(path, chain)
    const { dependencies = {}, peerDependencies = {}, optionalDependencies = {} } = lock[path]
    for (const name of Object.keys({ ...dependencies, ...peerDependencies, ...optionalDependencies })) visit(place(path, name), [...chain, name])
  }
  visit(`node_modules/${root}`, [root])
  const found = []
  for (const [path, chain] of names) {
    const name = path.split('node_modules/').pop()
    const via = chain.length > 1 ? ` (${chain.join(' → ')})` : ''
    if (existsSync(join(app, path))) { const asset = walk(join(app, path)).find((file) => ASSET.test(file) && !file.includes('node_modules/')); if (asset) found.push(`árvore: ${name} traz ${asset}${via}`) }
  }
  return { found, total: names.size }
}

/** O que o projeto entregaria ao navegador */
export function output(dist) {
  const found = []
  const files = walk(dist)
  for (const file of files) {
    if (ASSET.test(file)) { found.push(`compilado: ${file.replace(/-[\w-]{8}(?=\.\w+$)/, '')}`); continue }
    if (!['.css', '.js', '.html'].includes(extname(file))) continue
    const text = readFileSync(join(dist, file), 'utf8')
    const kind = extname(file).slice(1)
    const named = text.match(IDENTITY)
    if (named) found.push(`compilado: o ${kind} cita "${named[0]}"`)
    if (kind !== 'css') continue
    if (text.includes('@font-face')) found.push('compilado: o css carrega uma fonte')
    // O Tailwind Forms desenha a seta da lista e a marca da caixa em data:image. Fora isso, nenhum endereço
    for (const [, address] of text.matchAll(/url\(\s*["']?((?!data:image\/svg\+xml)[^"')]+)/g)) found.push(`compilado: o css pede ${address.replace(/-[\w-]{8}(?=\.\w+$)/, '')}`)
  }
  return [...new Set(found)]
}
