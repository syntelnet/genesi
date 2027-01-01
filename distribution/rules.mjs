// O que faz uma instalação ser neutra. Cada regra lê o que foi de fato empacotado, instalado ou compilado, e devolve frases.
import { existsSync, readFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { json, walk } from '../reference/lib.mjs'
import { imports, locate, packageOf, withoutComments } from './graph.mjs'
import { ADDRESSES, DOCS, DRAWINGS, LIBRARIES, NAMES, repository } from './neutral.mjs'

/** Os tons da identidade de hoje, lidos de onde são definidos, em hexadecimal e em canais (150 0 24) */
const palette = json(join(repository, 'packages/tokens/src/palette.json')).palette
const channels = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16))
const COLORS = ['carmine', 'brain-red'].flatMap((name) => { const { $value: hex } = palette[name]; const [r, g, b] = channels(hex); return [hex, `${r} ${g} ${b}`, `${r}, ${g}, ${b}`, `${r},${g},${b}`] })
const IDENTITY = /@syntelnet\/|syntel|brain-?red|brand-symbol|carmi[mn]|archivo|fontsource|inter variable|["']inter["']/i
/** Autoria, repositório e documentação continuam valendo: ficam na licença, nos campos do manifesto e no link do README */
const signed = (file, text) => (file === 'LICENSE' ? '' : file === 'package.json' ? JSON.stringify({ ...JSON.parse(text), repository: undefined, homepage: undefined }) : file === 'README.md' ? text.replaceAll(DOCS, '') : text)
const CODE = /(?:\.(?:js|vue|css|md)|\.d\.ts|^package\.json|^LICENSE)$/
const ASSET = /\.(?:woff2?|ttf|otf|eot|svg|png|jpe?g|gif|webp|avif|ico|mp[34]|webm)$/i

/** O conteúdo de cada tarball já aberto: `folders` é { base, vue, react } */
export function packages(folders) {
  const found = []
  const say = (rule, kind, text) => found.push(`${rule}: ${NAMES[kind]}: ${text}`)
  const manifests = Object.fromEntries(Object.entries(folders).map(([kind, dir]) => [kind, json(join(dir, 'package.json'))]))
  const kindOf = (name) => Object.keys(NAMES).find((kind) => NAMES[kind] === name)

  for (const [kind, dir] of Object.entries(folders)) {
    const manifest = manifests[kind]
    const asked = Object.keys({ ...manifest.dependencies, ...manifest.optionalDependencies, ...manifest.peerDependencies })
    for (const name of asked) {
      if (kindOf(name)) { if (kind === 'base' || name !== NAMES.base) say('direção', kind, `não pode depender de ${name}`) }
      else if (!LIBRARIES[kind].includes(name)) say('dependência', kind, `${name} não está na lista`)
    }
    for (const name of ['preinstall', 'install', 'postinstall']) if (manifest.scripts?.[name]) say('instalação', kind, `roda ${name}`)

    for (const file of walk(dir)) {
      if (!CODE.test(file)) { say('arquivo', kind, `${file} não é código`); continue }
      const text = signed(file, readFileSync(join(dir, file), 'utf8'))
      if (file === 'LICENSE') continue
      const named = text.match(IDENTITY)
      if (named) say('identidade', kind, `${file} cita "${named[0]}"`)
      const color = COLORS.find((value) => text.toLowerCase().includes(value))
      if (color) say('identidade', kind, `${file} tem a cor ${color}`)
      if (file.endsWith('.md') || file === 'package.json') continue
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
  // Ciclo entre os três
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
    if (IDENTITY.test(`${name}/`)) found.push(`árvore: ${name} foi instalado${via}`)
    else if (existsSync(join(app, path))) { const asset = walk(join(app, path)).find((file) => ASSET.test(file) && !file.includes('node_modules/')); if (asset) found.push(`árvore: ${name} traz ${asset}${via}`) }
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
    const color = COLORS.find((value) => text.toLowerCase().includes(value))
    if (color) found.push(`compilado: o ${kind} tem a cor ${color}`)
    if (kind !== 'css') continue
    if (text.includes('@font-face')) found.push('compilado: o css carrega uma fonte')
    // O Tailwind Forms desenha a seta da lista e a marca da caixa em data:image. Fora isso, nenhum endereço
    for (const [, address] of text.matchAll(/url\(\s*["']?((?!data:image\/svg\+xml)[^"')]+)/g)) found.push(`compilado: o css pede ${address.replace(/-[\w-]{8}(?=\.\w+$)/, '')}`)
  }
  return [...new Set(found)]
}
