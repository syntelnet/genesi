// O que a distribuição neutra é, em dados: nomes, entradas e o que pode ir dentro. build.mjs monta e rules.mjs confere.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

export const repository = join(import.meta.dirname, '..')
const json = (path) => JSON.parse(readFileSync(join(repository, path), 'utf8'))

/** Os nomes no npm (E6): o escopo é só do framework, sem o nome de quem o mantém. Depois da primeira publicação não mudam */
export const NAMES = { base: '@genesi/base', vue: '@genesi/vue', react: '@genesi/react' }
/** Onde a documentação está: o único endereço que os pacotes citam, na página do npm */
export const DOCS = 'https://syntelnet.github.io/genesi/'
/** A versão é uma só para os três, e quem a sobe são os changesets (.changeset/config.json, `fixed`). Lida na hora: a entrega a muda no meio do caminho */
export const manifestOf = (kind) => json(`distribution/packages/${kind}/package.json`)
export const versionOf = () => manifestOf('base').version

/** Entradas dos adaptadores que ficam na rota antiga: a marca. Curingas e caminhos ./blocks/*.vue também não vão */
export const IDENTITY = ['brain-red', 'syntel-credit']

/** As únicas bibliotecas que cada pacote pode pedir. Uma nova entra aqui, com quem revisa vendo */
export const LIBRARIES = {
  base: ['class-variance-authority', 'clsx', 'tailwind-merge', 'highlight.js', 'tailwindcss', '@tailwindcss/forms', '@tailwindcss/typography', 'tailwindcss-animate'],
  vue: ['vue', 'reka-ui', '@vueuse/core', 'lucide-vue-next', 'class-variance-authority', '@inertiajs/vue3', '@internationalized/date', '@tanstack/vue-table', '@tiptap/extensions', '@tiptap/starter-kit', '@tiptap/vue-3', 'chart.js', 'sortablejs'],
  react: ['react', 'react-dom', '@ark-ui/react', 'lucide-react', 'class-variance-authority', '@inertiajs/react', '@tanstack/react-table', '@tiptap/extensions', '@tiptap/react', '@tiptap/starter-kit', 'chart.js', 'sortablejs'],
}

/** Endereços de fora citados no código. A prévia de vídeo só pede algo quando o projeto passa o código de um vídeo */
export const ADDRESSES = [
  { file: /video-preview\/VideoPreview\./, address: /^https:\/\/(img|www)\.youtube\.com\// },
  { file: /rich-text-editor\/RichTextEditor\./, address: /^https:\/\/$/ },
]
/** Desenhos dentro do código: o cursor da animação explicativa e o ícone de campo do próprio Tailwind Forms */
export const DRAWINGS = [/explainer\/ExplainerCursor\./]

const modules = (folder) => readdirSync(join(repository, folder)).filter((file) => file.endsWith('.js') && !/\.test\.|^index\.js$|^experimental-dialog/.test(file)).map((file) => file.slice(0, -3))
const types = (file) => ({ types: file.replace(/\.js$/, '.d.ts'), default: file })

/** As entradas da base: papéis e valores, receitas, regras e textos. Uma por uma, sem curinga */
function base() {
  return {
    '.': types('./core/index.js'),
    ...Object.fromEntries(modules('packages/core/src').map((name) => [`./core/${name}`, types(`./core/${name}.js`)])),
    './recipes': types('./recipes/index.js'),
    './recipes/experimental': types('./recipes/experimental.js'),
    './recipes/experimental-check': types('./recipes/experimental-check.js'),
    './identity': { types: './tokens/experimental/index.d.ts', default: './tokens/experimental/index.js' },
    './tailwind': './tokens/experimental/tailwind.js',
    './styles.css': './styles.css',
    './css/tailwind.css': './css/tailwind.css',
    './css/scope.css': './css/scope.css',
    './css/neutral.css': './css/neutral.css',
  }
}

/** As entradas de um adaptador, tiradas do que já é público, menos a marca. A raiz e a casca também vêm de src/neutral */
function adapter(kind) {
  const published = Object.keys(json(`packages/ui-${kind}/package.json`).exports)
  const folder = kind === 'vue' ? './src' : './dist'
  const entry = (path) => (kind === 'vue' ? `${folder}/${path}.js` : types(`${folder}/${path}.js`))
  const components = readdirSync(join(repository, `packages/ui-${kind}/src/components`))
  const blocks = readdirSync(join(repository, `packages/ui-${kind}/src/blocks`))
  const open = (name) => kind === 'vue' ? components.includes(name) || published.includes(`./${name}`) : published.includes(`./${name}`)
  // Peça com um padrão de marca na rota antiga tem a versão sem ele em src/neutral
  const own = (name) => ['js', 'ts'].some((type) => existsSync(join(repository, `packages/ui-${kind}/src/neutral/${name}.${type}`)))
  const pick = (group, names) => names.filter((name) => open(name) && !IDENTITY.includes(name)).map((name) => [`./${name}`, entry(own(name) ? `neutral/${name}` : `${group}/${name}/index`)])
  return {
    '.': entry('neutral/index'),
    './shell': entry('neutral/shell'),
    ...Object.fromEntries(['explainer', 'inertia', 'experimental'].map((name) => [`./${name}`, entry(`${name}/index`)])),
    ...Object.fromEntries([...pick('components', components), ...pick('blocks', blocks)]),
    './styles.css': './styles.css',
    ...(kind === 'react' ? { './rich-text.css': './rich-text.css' } : {}),
  }
}

export const PACKAGES = {
  base: { from: [['packages/core/src', 'core'], ['packages/core/types', 'core'], ['packages/recipes/src', 'recipes'], ['packages/recipes/types', 'recipes'], ['packages/tokens/experimental', 'tokens/experimental'], ['packages/tokens/src/prose.js', 'tokens/src/prose.js'], ['packages/tokens/dist/experimental.d.ts', 'tokens/experimental/index.d.ts']], manifests: ['core', 'recipes', 'tokens'], exports: base(), description: 'Papéis, receitas, textos e regras do Genesi., sem marca' },
  vue: { from: [['packages/ui-vue/src', 'src']], manifests: ['ui-vue'], exports: adapter('vue'), description: 'Componentes do Genesi. em Vue, sem marca' },
  react: { from: [['packages/ui-react/dist', 'dist']], manifests: ['ui-react'], exports: adapter('react'), description: 'Componentes do Genesi. em React, sem marca' },
}

/** Do nome publicado para o neutro. O que não está aqui (a marca, as fontes, o tema de hoje) não tem para onde ir */
const TOKENS = { '/experimental': '/identity', '/experimental/tailwind': '/tailwind', '/experimental/theme.css': '/css/tailwind.css', '/experimental.css': '/css/scope.css' }
export const rename = (text) => text.replace(/@syntelnet\/(core|recipes|tokens|ui-vue|ui-react)((?:\/[\w-]+)*(?:\.css)?)/g, (whole, name, path) => {
  if (name === 'ui-vue') return NAMES.vue + path
  if (name === 'ui-react') return NAMES.react + path
  if (name === 'core') return path ? `${NAMES.base}/core${path}` : NAMES.base
  if (name === 'recipes') return `${NAMES.base}/recipes${path}`
  return TOKENS[path] ? NAMES.base + TOKENS[path] : whole
})
