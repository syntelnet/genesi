// O lado do Vue e as histórias, carregados de verdade: o Vite do Storybook lê os arquivos em Node, sem navegador. Nada aqui
// repete o que está na história ou no componente; só junta
import { existsSync, globSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { createServer } from 'vite'
import vue from '@vitejs/plugin-vue'
import { pageId } from '../../.storybook/navigation.js'
import { figures } from '../../.storybook/identity/config.js'
import { examplePackages } from '../../src/playground/vite.js'
import { ROOT, resolveExport } from './packages.mjs'

const UI = join(ROOT, 'packages/ui-vue')
// Uma pasta com várias peças: cada história mostra só a sua
const SHARED = ['shell', 'inertia', 'explainer']

const typeName = (type) => [type].flat().filter(Boolean).map((item) => item.name.toLowerCase()).join(' | ')
const plain = (text) => text.replace(/\s+/g, ' ').trim()

// O comentário logo acima de cada propriedade no defineProps: é a documentação dela, no próprio componente
const commentsOf = (source) => {
  const found = {}
  for (const [, block, line, name] of source.matchAll(/(?:\/\*\*((?:(?!\*\/)[\s\S])*)\*\/|((?:[ \t]*\/\/.*\n)+))\s*(\w+):\s*(?:\{|\[|String|Boolean|Number|Array|Object|Function)/g)) {
    found[name] = plain((block ?? line).replace(/^\s*(?:\/\/|\*)/gm, ' '))
  }
  // E o comentário no fim da própria linha: open: { type: Boolean }, // abre a janela
  for (const [, name, note] of source.matchAll(/^[ \t]+(\w+): \{[^\n]*\},?[ \t]*\/\/[ \t]*(.+)$/gm)) found[name] ??= plain(note)
  return found
}

// Os slots que um componente recebe. Com :name="`cell-${id}`", o nome é cell-<…>; quem repassa todos ($slots) recebe os da peça de dentro
const slotsOf = (file) => {
  const source = readFileSync(file, 'utf8')
  const own = [...source.matchAll(/<slot\b((?:[^>"]|"[^"]*")*)/g)].map(([, attrs]) => attrs.match(/(?:^|\s)name="([\w-]+)"/)?.[1] ?? (/:name=/.test(attrs) ? attrs.match(/:name="`([\w-]+-)\$\{/)?.[1].concat('<…>') ?? attrs.match(/:name="(\w+\.\w+)"/)?.[1].replace(/.+/, '<$&>') : 'default')).filter(Boolean)
  if (!/v-for="[^"]*\$slots/.test(source)) return [...new Set(own)]
  const around = source.slice(0, source.search(/v-for="[^"]*\$slots/)).match(/<([A-Z]\w+)(?![\s\S]*<[A-Z]\w+)/)?.[1]
  const from = source.match(new RegExp(`import\\s+(?:${around}|\\{[^}]*\\b${around}\\b[^}]*\\})\\s+from\\s+'([^']+)'`))?.[1]
  const inner = from && [from, `${from}/${around}.vue`].map((path) => join(dirname(file), path)).find((path) => path.endsWith('.vue') && existsSync(path))
  return [...new Set([...own, ...(inner ? slotsOf(inner) : [])])]
}

const describe = (component) => {
  const source = component.__file && existsSync(component.__file) ? readFileSync(component.__file, 'utf8') : ''
  const comments = commentsOf(source)
  const props = Array.isArray(component.props) ? Object.fromEntries(component.props.map((name) => [name, {}])) : component.props ?? {}
  return {
    props: Object.entries(props).filter(([name]) => name !== 'class' && !name.endsWith('Modifiers')).map(([name, { type, required, default: value }]) => ({
      name,
      ...(typeName(type) && { type: typeName(type) }),
      ...(required && { required: true }),
      ...(value !== undefined && typeof value !== 'function' && { default: value }),
      ...(comments[name] && (/^Descontinuado/.test(comments[name]) ? { deprecated: comments[name].replace(/^Descontinuado: /, '') } : { description: comments[name] })),
    })),
    events: [...new Set(Array.isArray(component.emits) ? component.emits : Object.keys(component.emits ?? {}))],
    slots: source ? slotsOf(component.__file) : [],
  }
}

/** Propriedade que a entrada publicada tem e a neutra não: é da marca de quem mantém o Genesi, e fica para quem já usa */
export const markLegacy = (published, neutral) => {
  for (const [name, { props }] of Object.entries(published)) for (const prop of props) if (neutral?.[name] && !neutral[name].props.some((item) => item.name === prop.name)) prop.legacy = true
  return published
}

/** Uma rota de transição que só embrulha a peça neutra recebe, calada, tudo o que ela aceita: o que não declara passa direto */
export const passThrough = (outer, inner, component) => {
  if (!inner || component.inheritAttrs === false) return outer
  const merge = (key, name = (item) => item) => [...outer[key], ...inner[key].filter((item) => !outer[key].some((own) => name(own) === name(item)))]
  return { ...outer, props: merge('props', (item) => item.name), events: merge('events') }
}

/**
 * As peças do catálogo, com os textos das histórias, e o que cada caminho de `specs` exporta de verdade
 * @param {string[]} [specs] caminhos como @syntelnet/ui-vue/lib/date
 * @param {string[]} [tables] histórias das páginas de texto: o que elas mostram em lista (parameters.text) vai junto
 */
export async function loadVue(specs = [], tables = []) {
  const vite = await createServer({
    configFile: false, root: join(ROOT, 'apps/docs'), logLevel: 'error', appType: 'custom', plugins: [examplePackages(join(ROOT, 'apps/docs')), vue()], resolve: { alias: [figures(join(ROOT, 'apps/docs/src/figures/index.js'))] },
    server: { middlewareMode: true, hmr: false, ws: false, watch: null, fs: { strict: false } }, optimizeDeps: { noDiscovery: true, include: [] },
  })
  try {
    const pieces = []
    for (const file of globSync('src/**/*.stories.js', { cwd: UI }).sort()) {
      const { default: meta, __namedExportsOrder, ...stories } = await vite.ssrLoadModule(join(UI, file))
      // Toda peça diz a situação dela; tela de exemplo e rota de transição, não
      const status = ['stable', 'preview', 'deprecated'].find((tag) => meta.tags?.includes(tag))
      if (!status) continue
      const places = meta.title.split('/')
      const folder = file.split('/')[1]
      const shared = SHARED.includes(folder)
      const path = shared ? folder : file.split('/')[2]
      const entry = resolveExport('ui-vue', `./${path}`)
      const exported = entry ? await vite.ssrLoadModule(entry) : {}
      // As histórias mostram a peça sem marca; o caminho público exporta, com o mesmo nome, a da rota de transição. O índice lê a pública
      const own = join(UI, 'src/neutral', `${path}.js`)
      const neutral = existsSync(own) ? await vite.ssrLoadModule(own) : {}
      const main = Object.keys(exported).find((key) => exported[key] === meta.component || neutral[key] === meta.component)
      const components = Object.entries(exported).filter(([key, value]) => /^[A-Z][a-zA-Z]+$/.test(key) && value && typeof value === 'object' && (value.setup || value.render) && (!shared || key === main))
      const inner = Object.fromEntries(Object.entries(neutral).filter(([, value]) => value && typeof value === 'object').map(([key, value]) => [key, describe(value)]))
      const described = markLegacy(Object.fromEntries(components.map(([key, value]) => [key, neutral[key] === value ? inner[key] : passThrough(describe(value), inner[key], value)])), inner)
      pieces.push({
        id: meta.id ?? pageId(meta.title), title: meta.title, section: places[0], group: places.at(-2), label: places.at(-1), source: join('packages/ui-vue', file), name: main ?? meta.component?.__name, path, exported: main !== undefined, file: `packages/ui-vue/${file}`, argTypes: meta.argTypes ?? {},
        status, docs: meta.parameters?.docs ?? {},
        stories: Object.entries(stories).map(([key, story]) => story.name ?? key.replace(/([a-z])([A-Z])/g, '$1 $2')),
        sample: Object.values(stories).map((story) => { try { return (story.render ?? meta.render)?.({ ...meta.args, ...story.args }, {})?.template } catch { return undefined } }).find(Boolean),
        vue: { exports: shared ? [main] : Object.keys(exported), components: described, entry: entry && relative(ROOT, entry) },
      })
    }
    const { ANATOMY } = await vite.ssrLoadModule(join(ROOT, 'packages/recipes/src/experimental-check.js'))
    const symbols = {}
    for (const spec of specs) {
      const [, owner, ...rest] = spec.split('/')
      const file = resolveExport(owner, rest.length ? `./${rest.join('/')}` : '.')
      if (file && /\.(js|mjs)$/.test(file)) symbols[spec] = Object.keys(await vite.ssrLoadModule(file))
    }
    const stories = {}
    for (const file of tables) stories[file] = Object.fromEntries(Object.entries(await vite.ssrLoadModule(join(ROOT, file))).filter(([, story]) => story?.parameters?.text).map(([name, story]) => [name, story.parameters.text]))
    return { pieces, anatomy: ANATOMY, symbols, stories }
  } finally { await vite.close() }
}
