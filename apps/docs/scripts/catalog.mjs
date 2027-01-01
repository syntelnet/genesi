/**
 * O índice do Genesi, para quem lê sem navegador: agente, script ou busca. Sai dos exports, dos tipos e das histórias; não há
 * lista escrita à mão. Fica na raiz do Storybook, como arquivo comum, sem servidor.
 *
 *   node scripts/catalog.mjs            gera em apps/docs/.catalog: catalog.json, llms.txt e llms/<peça>.md
 *   node scripts/catalog.mjs --gaps     não grava; a fila das propriedades sem descrição, as que faltam em mais lugares primeiro
 *   node scripts/catalog.mjs --check    não grava; confere a documentação contra a API e reprova na primeira diferença
 *
 * A conferência lê tudo, também o que é da marca. O índice separa: em pieces, o que serve a qualquer projeto; em legacy, o que só continua
 * para quem já usa; em experimental, o que ainda pode mudar. O que está no npm, e em qual versão, vem de distribution/releases.json; o que
 * foi usado num projeto de fora, de examples/evidence.json.
 */
import { existsSync, globSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative } from 'node:path'
import { availabilityOf, checkClaims, checkDelivered, checkIndex, checkReadme, checkReleases, evidenceOf, loadEvidence, loadReleases, packageStates, packedFiles } from './catalog/availability.mjs'
import { checkCounts, checkImports, checkLevels, checkLibraries, checkLinks, checkNames, checkPieces, checkRetired, checkTags, codeBlocks, emptySections, genesiImports, jsxTags, propertyTable, vueTags } from './catalog/check.mjs'
import { manifest, optionalNeeds, PACKAGES, resolveExport, ROOT } from './catalog/packages.mjs'
import { checkProps, describeProps, gapsOf } from './catalog/glossary.mjs'
import { loadReact } from './catalog/react.mjs'
import { sampleOf } from './catalog/sample.mjs'
import { indexText, legacyText, pageText, pageUrl, pieceText } from './catalog/text.mjs'
import { loadVue, markLegacy } from './catalog/vue.mjs'
import { DOCUMENTS, ORDER, pageId, sectionId } from '../.storybook/navigation.js'
import { levelsOf } from '../src/docs/levels.js'

const read = (file) => readFileSync(join(ROOT, file), 'utf8')
const files = (pattern) => globSync(pattern, { cwd: ROOT, exclude: (name) => ['node_modules', 'dist'].includes(basename(String(name))) }).map(String).sort()

// As páginas que valem a pena em texto: os caminhos de adoção, a escolha de controles, a escrita e a contribuição
const PAGES = [
  ['install', 'apps/docs/src/docs/Install.mdx', 'o que está no npm, o que se instala só localmente e o que falta'],
  ['getting-started', 'apps/docs/src/docs/GettingStarted.mdx', 'instalar, configurar e usar o primeiro componente'],
  ['path-developer', 'apps/docs/src/docs/PathDeveloper.mdx', 'do projeto vazio a um formulário com janela, com as saídas esperadas'],
  ['identity', 'apps/docs/src/docs/Identity.mdx', 'o que se troca pelo tema, pela identidade e por receita, e os limites de hoje'],
  ['path-designer', 'apps/docs/src/docs/PathDesigner.mdx', 'levar uma decisão visual a uma parte e aos estados dela'],
  ['path-communication', 'apps/docs/src/docs/PathCommunication.mdx', 'a mesma informação em tela, slide e documento'],
  ['which-control', 'apps/docs/src/docs/WhichControl.mdx', 'qual peça serve a cada tarefa'],
  ['api', 'apps/docs/src/docs/Api.mdx', 'como se importa, como se escreve cada ideia e o que o projeto configura uma vez'],
  ['writing', 'apps/docs/src/docs/foundations/Writing.mdx', 'como escrever botões, erros, avisos e listas vazias'],
  ['contributing', 'CONTRIBUTING.md', 'pedir uma peça, uma variante ou uma correção, e o que se exige de cada estágio'],
]

// A linguagem de cada arquivo de exemplo, para o bloco de código
const LANGUAGE = {}

const firstSentence = (text = '') => {
  const plain = text.replace(/\*\*|`/g, '').replace(/\s+/g, ' ').trim()
  const end = plain.search(/\.(\s|$)/)
  return end > 0 ? plain.slice(0, end + 1) : plain
}

// O @param do próprio arquivo, quando o Vue recebe algo diferente do React
const vueSignature = (piece, name) => {
  for (const file of files(`${dirname(piece.vue.entry)}/*.js`)) {
    const [, type, parameter] = read(file).match(new RegExp(`@param \\{(.+)\\} (\\w+)\\n \\*/\\n(?:export )?function ${name}\\(`)) ?? []
    if (type) return `${name}(${parameter}: ${type})`
  }
}

// As entradas que têm uma versão sem marca, ao lado da publicada
const NEUTRAL = files('packages/ui-react/src/neutral/*.ts').map((file) => basename(file, '.ts')).filter((name) => name !== 'index')

// O que ainda pode mudar: as entradas com "experimental" no nome, com a situação de cada uma no npm
const experimentalOf = (symbols, releases) => Object.entries(symbols).filter(([spec]) => /\/experimental(-check)?$/.test(spec)).sort(([a], [b]) => a.localeCompare(b))
  .map(([spec, exports]) => ({ import: spec, exports, maturity: 'experimental', ...availabilityOf(spec, exports, releases) }))

export async function build() {
  const documents = ['README.md', 'CONTRIBUTING.md', ...PACKAGES.map((name) => `packages/${name}/README.md`), ...files('apps/docs/src/**/*.mdx'), ...files('experiments/*/README.md'), 'distribution/README.md'].filter((file) => existsSync(join(ROOT, file))).map((file) => ({ file, text: read(file) }))
  const examples = {}
  for (const side of ['vue', 'react']) for (const file of files(`examples/{${side},project/${side}}/**/*.{vue,tsx,js,css,html,json,sh}`)) {
    const ext = file.split('.').pop()
    ;(examples[`${file.includes('/project/') ? 'project/' : ''}${basename(file, `.${ext}`)}`] ??= {})[side] = read(file)
    ;(LANGUAGE[side] ??= {})[`${file.includes('/project/') ? 'project/' : ''}${basename(file, `.${ext}`)}`] = ext
  }

  const snippets = [
    ...documents.flatMap(({ file, text }) => codeBlocks(text).map((block) => ({ ...block, where: `${file}:${block.line}` }))),
    ...Object.entries(examples).flatMap(([name, sides]) => Object.entries(sides).map(([side, code]) => ({ language: LANGUAGE[side][name], code, where: `examples/${side}/${name}` }))),
  ]
  // Além do que os trechos importam, as entradas com vários nomes: a documentação cita esses nomes fora de código
  const specs = [...new Set([...['ui-vue', 'ui-react'].flatMap((name) => ['', '/shell', '/inertia', '/explainer', '/experimental'].map((path) => `@syntelnet/${name}${path}`)), '@syntelnet/tokens/experimental', ...snippets.flatMap(({ code }) => genesiImports(code)).map(({ spec }) => spec)])]
  const isReact = (spec) => spec.startsWith('@syntelnet/ui-react')
  const tables = Object.fromEntries(PAGES.map(([, file]) => [file, read(file).match(/import \* as S from '\.\/([^']+)'/)?.[1]]).filter(([, name]) => name).map(([file, name]) => [file, join(dirname(file), name)]))
  const { pieces, anatomy, symbols, stories } = await loadVue(specs.filter((spec) => !isReact(spec)), Object.values(tables).filter((file) => /parameters: \{ text:/.test(read(file))))
  for (const doc of documents) doc.stories = stories[tables[doc.file]]
  const reactPaths = specs.filter((spec) => isReact(spec) && !/\.css$/.test(spec)).map((spec) => spec.split('/').slice(2).join('/') || '.')
  const react = loadReact([...new Set([...pieces.map((piece) => piece.path), ...reactPaths])], NEUTRAL)
  const levels = levelsOf(read('inventory/catalog.csv'))
  for (const spec of specs) {
    const [, owner, ...rest] = spec.split('/')
    if (/\.(css|svg)$/.test(spec)) { if (resolveExport(owner, `./${rest.join('/')}`)) symbols[spec] = [] }
    else if (isReact(spec)) { const found = react[rest.join('/') || '.']; if (found) symbols[spec] = [...found.exports, ...found.types] }
  }

  for (const piece of pieces) {
    // Pastas com várias peças (casca, Inertia, animação) têm uma ficha por peça
    piece.slug = ['shell', 'inertia', 'explainer'].includes(piece.path) ? piece.name.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase() : piece.path
    piece.summary = firstSentence(piece.docs.description?.component)
    piece.vue.needs = piece.vue.entry ? optionalNeeds('ui-vue', join(ROOT, piece.vue.entry)) : []
    // Uma história com setup precisa do código em volta para se entender; sem ele, basta a marcação
    const story = sampleOf(read(piece.source))
    if (/setup:/.test(story)) piece.sampleCode = story
    const twin = piece.source.replace('packages/ui-vue', 'packages/ui-react').replace(/\.stories\.js$/, '.stories.tsx')
    if (existsSync(join(ROOT, twin))) piece.reactSample = sampleOf(read(twin))
    const found = react[piece.path]
    if (found) {
      const only = ['shell', 'inertia', 'explainer'].includes(piece.path)
      piece.react = { exports: only ? found.exports.filter((name) => name === piece.name) : found.exports, components: only ? Object.fromEntries(Object.entries(found.components).filter(([name]) => name === piece.name)) : found.components, entry: relative(ROOT, found.entry), needs: optionalNeeds('ui-react', found.entry), ...(!only && found.functions.length && { functions: found.functions }) }
      // No Vue não há tipos: a função de mesmo nome recebe o mesmo
      if (piece.react.functions) piece.vue.functions = piece.react.functions.filter(({ name }) => piece.vue.exports.includes(name)).map((item) => ({ ...item, signature: vueSignature(piece, item.name) ?? item.signature }))
      // Os valores aceitos estão nos tipos do React; a propriedade do Vue de mesmo nome é a mesma receita
      for (const [name, component] of Object.entries(piece.vue.components)) for (const prop of component.props) {
        const values = piece.react.components[name]?.props.find((item) => item.name === prop.name)?.values
        if (values) prop.values = values
      }
      markLegacy(piece.react.components, react[`neutral/${piece.path}`]?.components)
    }
  }
  // O inventário tem uma linha por conjunto (casca, Inertia, animação), e o índice, uma ficha por peça
  for (const piece of pieces) Object.assign(piece, { inventory: ['shell', 'inertia', 'explainer'].includes(piece.path) ? piece.path : piece.slug })
  for (const piece of pieces) Object.assign(piece, { legacy: levels.legacy.has(piece.inventory), recipes: levels.recipes.has(piece.inventory) })
  describeProps(pieces)
  // Na ordem do menu, e pelo nome dentro de cada grupo
  const places = ORDER.flatMap((item, at) => (Array.isArray(item) ? item.map((group) => `${ORDER[at - 1]}/${group}`) : [`${item}/${item}`]))
  const placeOf = ({ section, group }) => { const at = places.indexOf(`${section}/${group}`); return at < 0 ? places.length : at }
  pieces.sort((a, b) => placeOf(a) - placeOf(b) || a.name.localeCompare(b.name, 'pt-BR'))
  const [releases, evidence] = [loadReleases(), loadEvidence()]
  for (const piece of pieces) {
    piece.evidence = evidenceOf(piece.name, examples[piece.name], evidence)
    for (const side of ['vue', 'react']) if (piece[side]) piece[side].availability = availabilityOf(`@syntelnet/ui-${side}/${piece.path}`, piece[side].exports, releases)
  }
  return { pieces, levels, anatomy, symbols, snippets, documents, examples, releases, evidence, packages: packageStates(releases), experimental: experimentalOf(symbols, releases), versions: Object.fromEntries(PACKAGES.map((name) => [name, manifest(name).version])) }
}

/** Tudo o que a documentação diz e a API não confirma */
export function check(data) {
  const { pieces, levels, anatomy, symbols, snippets, documents, examples, versions, releases, evidence, experimental, packed } = data
  const vue = propertyTable(pieces, 'vue')
  const react = propertyTable(pieces, 'react')
  const names = new Set([...pieces.flatMap((piece) => [piece.name, ...piece.vue.exports, ...(piece.react?.exports ?? [])]), ...Object.values(symbols).flat(), ...OUTSIDE])
  // O que o site mostra. A marca e a rota de transição só abrem na conferência de compatibilidade, e um link para lá seria quebrado
  const hidden = (file) => /^apps\/docs\/src\/brand\/|\/src\/legacy\//.test(file)
  const stories = files('{apps/docs/src,packages/ui-vue/src}/**/*.stories.{js,jsx}').filter((file) => !hidden(file) && !pieces.some((piece) => piece.legacy && piece.source === file))
  // O endereço de cada página: o id da história, quando ela tem um, ou o que sai do título
  const pages = [...stories.map((file) => read(file).match(/\bid: '([^']+)',\s+title: '/)?.[1] ?? read(file).match(/title: '([^']+)'/)?.[1]), ...documents.filter(({ file }) => !hidden(file)).map(({ text }) => text.match(/<Meta title="([^"]+)"/)?.[1])].filter(Boolean).map(pageId)
  const text = (piece) => Object.values(piece.docs.guide ?? {}).filter((item) => typeof item === 'string').concat(piece.docs.description?.component ?? '').join('\n')
  const readme = documents.find(({ file }) => file === 'README.md').text
  return [
    ...checkPieces(pieces, anatomy),
    // O nome permanente de cada página de texto, que não muda com o rótulo
    ...documents.filter(({ file }) => !hidden(file)).map(({ file, text }) => [file, text.match(/<Meta title="([^"]+)"/)?.[1]]).filter(([, title]) => title && !Object.values(DOCUMENTS).includes(title)).map(([file, title]) => `${file}: "${title}" sem nome permanente em DOCUMENTS (navigation.js)`),
    ...PAGES.map(([slug, file]) => [slug, file, documents.find((item) => item.file === file)?.text.match(/<Meta title="([^"]+)"/)?.[1]]).filter(([slug, , title]) => title && DOCUMENTS[slug] !== title).map(([slug, file]) => `${file}: o nome ${slug} não é o desta página em DOCUMENTS (navigation.js)`),
    ...pieces.filter((piece) => !piece.legacy && !(sectionId(piece.section) && sectionId(piece.group))).map((piece) => `${piece.name}: ${piece.section} › ${piece.group} sem nome permanente em SECTIONS (navigation.js)`),
    ...checkLevels(pieces, levels, examples),
    ...checkProps(pieces.filter((piece) => !piece.legacy)),
    ...documents.flatMap((doc) => checkCounts(doc.text, pieces, doc.file)),
    ...pieces.flatMap((piece) => checkNames(text(piece), names, piece.file).map((message) => message.replace(/:\d+: /, ': '))),
    ...documents.filter(({ file }) => !file.startsWith('experiments/')).flatMap((doc) => checkNames(doc.text, names, doc.file)),
    ...documents.filter(({ file }) => !hidden(file)).flatMap((doc) => checkLinks(doc.text, pages, doc.file)),
    ...documents.flatMap(({ file, text: body }) => [...body.matchAll(/\]\((?!https?:|#|(?:\.\/)?(?:\?|iframe\.html)|mailto:)([^)#\s]+)/g)].filter(([, link]) => !existsSync(join(ROOT, dirname(file), link))).map(([, link]) => `${file}: o arquivo ${link} não existe`)),
    ...snippets.flatMap(({ language, code, where }) => [
      ...checkImports(genesiImports(code), symbols, where),
      ...(language === 'vue' || language === 'html' ? checkTags(vueTags(code), vue, where) : ['tsx', 'jsx'].includes(language) ? checkTags(jsxTags(code), react, where) : []),
    ]),
    // Nas histórias e nos modelos, só o que saiu: o resto elas já mostram funcionando
    ...files('{apps/docs/src,packages/ui-vue/src}/**/*.{stories.js,vue}').flatMap((file) => {
      const source = read(file)
      const parts = file.endsWith('.vue') ? [source] : [...source.matchAll(/template:\s*`([\s\S]*?)`/g)].map((match) => match[1])
      return parts.flatMap((part) => checkTags(vueTags(part), vue, file, { strict: false }))
    }),
    ...checkLibraries(readme, pieces, 'vue', 'README.md'),
    ...checkLibraries(documents.find(({ file }) => file === 'packages/ui-react/README.md').text, pieces, 'react', 'packages/ui-react/README.md'),
    // O que está no npm: o arquivo, a tabela do README, o índice e as frases soltas dizem a mesma coisa
    ...checkReleases(releases, versions),
    ...checkReadme(readme, releases),
    ...checkIndex(catalogOf(data), releases, evidence, examples),
    ...checkDelivered([...new Set([...Object.keys(symbols), ...pieces.flatMap(({ path }) => [`@syntelnet/ui-vue/${path}`, `@syntelnet/ui-react/${path}`])])], packed),
    ...[...documents.filter(({ file }) => !file.startsWith('experiments/')), { file: 'apps/docs/.storybook/DocsPage.jsx', text: read('apps/docs/.storybook/DocsPage.jsx') }].flatMap(({ file, text: body }) => checkClaims(body, experimental, file)),
    ...Object.entries(examples).filter(([name, sides]) => name !== 'project/tsconfig' && (!sides.vue || !sides.react)).map(([name, sides]) => `examples: ${name} só existe em ${Object.keys(sides).join()}`),
    // Um exemplo é para copiar: a marca de quem mantém o Genesi não vai junto
    ...snippets.filter(({ where, code }) => where.startsWith('examples/') && /@syntelnet\/brand|SyntelCredit|BrainRed/.test(code)).map(({ where }) => `${where}: exemplo público com a marca da Syntel`),
    ...pieces.filter((piece) => piece.docs.guide?.recipe && !examples[piece.name]).map((piece) => `examples: falta o exemplo de ${piece.name}`),
    ...checkRetired(pieces, text),
    ...pageList(documents, examples).flatMap((page) => emptySections(page.text).map((title) => `${page.file}: a seção "${title}" fica vazia na versão em texto`)),
    ...pageList(documents, examples).filter((page) => /<\/?[A-Z]\w*[\s/>]/.test(page.text.replace(/^```[\s\S]*?^```|`[^`\n]*`/gm, ''))).map((page) => `${page.file}: sobrou marcação na versão em texto`),
  ]
}

// Nomes de fora que a documentação cita entre crases
const OUTSIDE = ['Link', 'Intl', 'Specimen', 'PieceSet', 'Genesi']

const pageList = (documents, examples) => PAGES.map(([slug, file, summary]) => { const doc = documents.find((item) => item.file === file); return { slug, file, summary, source: doc?.text, stories: doc?.stories } }).filter((page) => page.source)
  .map(({ source, stories, ...page }) => ({ ...page, title: source.match(/<Meta title="[^"/]+\/([^"]+)"/)?.[1] ?? source.match(/^# (.+)$/m)[1], text: pageText(source, examples, LANGUAGE, stories) }))

/** O índice em dados: só o que ajuda a escolher, importar e usar */
export const catalogOf = ({ pieces: all, anatomy, versions, examples, experimental, packages = {} }) => {
  const pieces = all.filter((piece) => !piece.legacy)
  const names = new Map(pieces.map((piece) => [piece.name, piece]))
  const side = (name, piece) => ({ import: `@syntelnet/ui-${name}/${piece.path}`, exports: piece[name].exports, needs: piece[name].needs, ...(piece[name].availability && { availability: piece[name].availability }), ...(piece[name].functions && { functions: piece[name].functions }), components: piece[name].components })
  return {
    // 3: cada peça diz o endereço (id) e o lugar no menu (section e group), e a página do React tem endereço próprio. layer saiu
    // As chaves novas só se somam: availability, maturity, evidence e packages. versions é a desta pasta; a do npm está em packages
    schema: 3, versions, packages,
    distributions: DISTRIBUTIONS,
    pieces: pieces.map((piece) => {
      const { use, avoid, keyboard, content, recipe, anatomy: parts, choices, limits } = piece.docs.guide ?? {}
      return {
        name: piece.name, label: piece.label, slug: piece.slug, id: piece.id, section: piece.section, group: piece.group, sectionId: sectionId(piece.section), groupId: sectionId(piece.group), status: piece.status, summary: piece.summary, docs: { vue: pageUrl(piece.id), react: pageUrl(piece.id, 'react') }, text: `llms/${piece.slug}.md`,
        api: piece.vue.availability?.published === false || piece.react?.availability?.published === false ? 'unpublished' : 'published', maturity: piece.status, customization: piece.recipes ? 'theme+recipes' : 'theme', testedOutside: Boolean(piece.evidence), ...(piece.evidence && { evidence: piece.evidence }),
        use, avoid, alternatives: [...new Set([...(avoid ?? '').matchAll(/`([A-Z]\w+)/g)].map((match) => match[1]))].filter((name) => names.has(name) && name !== piece.name),
        keyboard, content, states: piece.stories, vue: side('vue', piece), ...(piece.react && { react: side('react', piece) }),
        ...(recipe && { recipe, parts: Object.entries(anatomy[recipe]).map(([part, { variants, states }]) => ({ part, description: parts[part], variants, states })), choices: (choices ?? []).map(([label, props, component = piece.name]) => ({ label, component, props })), limits }),
        ...(examples[piece.name] && { example: examples[piece.name] }),
      }
    }),
    experimental,
    legacy: {
      text: 'llms/legacy.md',
      pieces: all.filter((piece) => piece.legacy).map((piece) => ({ name: piece.name, vue: side('vue', piece), ...(piece.react && { react: side('react', piece) }) })),
      props: all.filter((piece) => !piece.legacy).flatMap((piece) => Object.entries(piece.vue.components).flatMap(([component, { props }]) => props.filter((prop) => prop.legacy).map((prop) => ({ component, prop: prop.name })))),
    },
  }
}

// O que se instala hoje, e de onde
const DISTRIBUTIONS = [
  { name: '@syntelnet/*', status: 'published', registry: 'npm', theme: 'próprio, com fontes e marca; as cores, os cantos e as fontes se trocam no CSS' },
  { name: '@framework/*', status: 'candidate', registry: null, theme: 'nenhum', note: 'nome provisório, que no npm é de outra organização: não instale do registro. Só pelo candidato local' },
]

if (import.meta.filename === process.argv[1]) {
  const data = await build()
  if (process.argv.includes('--gaps')) {
    const { total, missing } = gapsOf(data.pieces.filter((piece) => !piece.legacy))
    console.log(`${missing.length} de ${total} propriedades sem descrição, ${missing.filter(({ critical }) => critical).length} delas críticas`)
    for (const [name, list] of [...Map.groupBy(missing, ({ prop }) => prop)].sort((a, b) => b[1].length - a[1].length)) console.log(`  ${name}: ${[...new Set(list.map(({ component }) => component))].join(', ')}`)
  } else if (process.argv.includes('--check')) {
    const errors = check({ ...data, packed: await packedFiles() })
    errors.forEach((message) => console.log(`  ${message}`))
    console.log(errors.length ? `${errors.length} diferenças entre a documentação e a API` : `${data.pieces.length} peças, ${data.documents.length} páginas e ${data.snippets.length} trechos de código conferidos com a API`)
    process.exitCode = errors.length ? 1 : 0
  } else {
    const out = join(ROOT, 'apps/docs/.catalog')
    rmSync(out, { recursive: true, force: true })
    mkdirSync(join(out, 'llms'), { recursive: true })
    const pages = pageList(data.documents, data.examples)
    writeFileSync(join(out, 'catalog.json'), JSON.stringify(catalogOf(data)))
    const pieces = data.pieces.filter((piece) => !piece.legacy)
    writeFileSync(join(out, 'llms.txt'), indexText({ ...data, pieces, pages }))
    const sheet = (piece) => pieceText(piece, data.versions, data.examples[piece.name] ?? {}, data.anatomy, data.packages)
    for (const piece of pieces) writeFileSync(join(out, 'llms', `${piece.slug}.md`), sheet(piece))
    // As da marca continuam documentadas para quem já as usa, numa página só
    writeFileSync(join(out, 'llms', 'legacy.md'), legacyText(data.pieces, sheet))
    for (const page of pages) writeFileSync(join(out, 'llms', `${page.slug}.md`), page.text)
    console.log(`índice de ${pieces.length} peças em ${relative(process.cwd(), out)}`)
  }
}
