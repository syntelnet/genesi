// O índice e as páginas em texto puro. As páginas do Storybook só têm conteúdo depois de rodar o JavaScript: quem lê o
// endereço sem navegador (um agente, uma busca, o terminal) recebe uma moldura vazia
import { stateList, writeProps } from '../../src/docs/guide.js'
import { ADAPTERS, pageId } from '../../.storybook/navigation.js'

const SITE = 'https://syntelnet.github.io/genesi/'
const code = (value) => `\`${value}\``
const cell = (value) => String(value).replace(/\|/g, '\\|').replace(/\s+/g, ' ')
const table = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((row) => `| ${row.map(cell).join(' | ')} |`)].join('\n')
const kebab = (name) => name.replace(/([A-Z])/g, '-$1').toLowerCase()
const dedent = (text) => { const edge = Math.min(...text.trim().split('\n').slice(1).filter((line) => line.trim()).map((line) => line.search(/\S/)), 99); return text.trim().split('\n').map((line, at) => (at ? line.slice(edge) : line)).join('\n') }
const fence = (language, text) => `\`\`\`${language}\n${text.trim()}\n\`\`\``

const baseOf = (side) => SITE + ADAPTERS.find((adapter) => adapter.id === side).path
/** O endereço da página de uma peça na documentação de cada tecnologia */
export const pageUrl = (id, side = 'vue') => `${baseOf(side)}?path=/docs/${encodeURIComponent(id)}--vis%C3%A3o-geral`

const propRows = (props, side) => props.map(({ name, type = '', values, required, default: value, description = '', deprecated }) => [
  code(side === 'vue' ? kebab(name) : name), values ? values.map((item) => code(item)).join(' ') : type && code(type), required ? 'obrigatória' : value === undefined || value === '' || value === null ? '' : code(value),
  deprecated ? `**Descontinuada:** ${deprecated}` : description,
])

/** O nome da página e, se for outro, o do componente */
const nameOf = (piece) => (piece.label && piece.label !== piece.name ? `${piece.label} (${code(piece.name)})` : piece.name)

/** A versão que se instala, quando a ficha descreve outra */
const aheadText = ({ published, development, ahead } = {}) => (ahead && published ? `No npm: a ${published}. Esta ficha descreve o que virá depois dela${development === published ? '' : `, na ${development}`}, e pode ter algo que ela ainda não tem.` : '')

export const pieceText = (piece, versions, examples, anatomy, packages = {}) => {
  const { guide = {} } = piece.docs
  const out = [`# ${nameOf(piece)}`, piece.docs.description?.component ?? '', `Situação: **${{ stable: 'estável', preview: 'prévia (a interface pode mudar em versão menor)', deprecated: 'descontinuado' }[piece.status]}**. Página: [Vue](${pageUrl(piece.id)}) e [React](${pageUrl(piece.id, 'react')}).`]
  out.push(piece.recipes ? 'O que se personaliza: cores, cantos, medidas e fontes, pela identidade. A forma de cada parte também, por receita.' : 'O que se personaliza: cores, cantos, medidas e fontes, pela identidade. A forma ainda não se troca.')
  const sideText = (side, name, language) => {
    const { exports, needs, components, functions = [] } = piece[side]
    out.push(`## ${name}`, fence(language, `import { ${exports.filter((item) => components[item] || functions.some(({ name: one }) => one === item)).join(', ')} } from '@genesi/${side}/${piece.path}'`), packages[side]?.published === null ? `O pacote ${code(`@genesi/${side}`)} ainda não está no npm.` : `Versão ${versions[side]} de ${code(`@genesi/${side}`)}.`, aheadText(packages[side]))
    if (needs.length) out.push(`Pede também: ${needs.map((need) => `${code(`npm install ${need.library}@${need.version}`)}${need.lazy ? ' (só com o recurso que a usa)' : ''}`).join(', ')}.`)
    if (examples[side]) out.push(piece.evidence ? `Exemplo completo, compilado e usado num projeto de fora em ${piece.evidence.date.slice(0, 10)}:` : 'Exemplo completo. Ainda sem execução registrada, num projeto de fora, do código que está aqui:', fence(language === 'js' ? 'vue' : 'tsx', examples[side]))
    for (const { name: one, signature, description } of functions) out.push(`### ${one}()`, [signature && code(signature), description].filter(Boolean).join('\n\n'))
    for (const [component, { props, events = [], slots = [], inherits }] of Object.entries(components)) {
      out.push(`### ${component}`)
      if (props.length) out.push(table(['Propriedade', 'Valores ou tipo', 'Padrão', 'O que faz'], propRows(props, side)))
      const models = side === 'vue' ? events.filter((event) => event.startsWith('update:')).map((event) => (event === 'update:modelValue' ? 'v-model' : `v-model:${event.slice(7)}`)) : []
      const more = [models.length && `Ligação: ${models.map(code).join(', ')}.`, events.length && `Eventos: ${events.map(code).join(', ')}.`, slots.length && `Slots: ${slots.map(code).join(', ')}.`, inherits && 'Aceita também os atributos do elemento ou da peça de comportamento por baixo.', !props.length && 'Sem propriedade própria.'].filter(Boolean)
      if (more.length) out.push(more.join(' '))
    }
  }
  if (guide.use) out.push('## Uso', guide.use)
  if (guide.avoid) out.push('## Quando não usar', guide.avoid)
  if (guide.anatomy) out.push('## Partes', table(['Parte', 'O que é', 'Estados que pode tratar'], Object.entries(guide.anatomy).map(([part, text]) => [code(part), text, stateList(anatomy[guide.recipe][part]?.states)])), `A forma de uma parte muda em ${code(`${guide.recipe}.<parte>`)}, nas receitas da identidade (\`@genesi/recipes\`).`)
  if (guide.choices) out.push('## Do desenho à propriedade', table(['No desenho', 'Vue', 'React'], guide.choices.map(([label, props, owner]) => [label, ...['vue', 'react'].map((side) => code(`${owner ? `${owner} ` : ''}${writeProps(props, side)}`))])))
  if (guide.limits) out.push('## Limites', guide.limits)
  if (guide.keyboard) out.push('## Teclado', table(['Tecla', 'O que faz'], guide.keyboard))
  if (guide.content) out.push('## Textos', guide.content)
  sideText('vue', 'Vue', 'js')
  sideText('react', 'React', 'ts')
  if (!examples.vue) {
    if (piece.sample) out.push('## Trecho de uma história, em Vue', piece.sampleCode ? fence('js', piece.sampleCode) : fence('vue', dedent(piece.sample)))
    if (piece.reactSample) out.push('## Trecho de uma história, em React', fence('tsx', piece.reactSample))
  }
  if (piece.stories.length) out.push(`Estados mostrados na página: ${piece.stories.join(', ')}.`)
  return `${out.filter(Boolean).join('\n\n')}\n`
}

/** Fora dos blocos de código: dentro deles, o import é do exemplo */
const outside = (text, change) => text.split(/(^```[\s\S]*?^```$)/m).map((part, at) => (at % 2 ? part : change(part))).join('')

const value = (source) => Function(`return (${source})`)()

/** Uma página .mdx em Markdown comum. O que não tiver tradução fica como está, e a conferência acusa */
export const pageText = (source, examples = {}, languages = {}, stories = {}) => outside(source, (text) => text.replace(/^import .*\n/gm, ''))
  .replace(/<Meta [^>]*\/>|<\/?Unstyled>|<Credits \/>|<\/?Frameworks>|<\/?CardGrid[^>]*>/g, '')
  .replace(/<PageIntro [^>]*?title="([^"]+)"[^>]*>([\s\S]*?)<\/PageIntro>/g, (_, title, text) => `# ${title}\n\n${text.trim().replace(/\n\s+/g, '\n')}`)
  // O que muda por tecnologia: um título em negrito por trecho ou, no meio da frase, o nome antes de cada um
  .replace(/<Framework name="(\w+)">(?=\S)([^\n]*?)<\/Framework>/g, (_, name, text) => `(${name}) ${text} `)
  .replace(/<Framework name="(\w+)">/g, '**$1**').replace(/<\/Framework>/g, '')
  .replace(/<In ((?:\w+="[^"]*"\s*)+)\/>/g, (_, names) => [...names.matchAll(/(\w+)="([^"]*)"/g)].map(([, id, name]) => `${code(name)} (${ADAPTERS.find((adapter) => adapter.id === id).name})`).join(' ou '))
  .replace(/<OnlyIn adapter="(\w+)" path="([^"]+)">([^<]*)<\/OnlyIn>/g, (_, id, path, text) => `[${text}](${baseOf(id)}?path=${path})`)
  .replace(/<Demo story="([^"]+)"[^>]*\/>/g, (_, story) => `*(Demonstração ao vivo, só na [página](${SITE}?path=/story/${encodeURIComponent(story)}).)*`)
  .replace(/<Card (?:[^>]*? )?title="([^"]+)" href=\{docsHref\('([^']+)'\)\}>([\s\S]*?)<\/Card>/g, (_, title, page, text) => `- [${title}](${pageUrl(pageId(page))}): ${text.trim().replace(/\s+/g, ' ')}`)
  .replace(/<RefTable\s+head=\{(\[[\s\S]*?\])\}\s+rows=\{(\[[\s\S]*?\n\s*\])\}\s*\/>/g, (_, head, rows) => table(value(head), value(rows)))
  .replace(/<DoDont\s+good=(?:"|\{')(.+?)(?:"|'\})\s+bad=(?:"|\{')(.+?)(?:"|'\})\s*\/>/g, '- Faça: $1\n- Evite: $2')
  // Demonstração: a lista que ela mostra ou, se for só visual, o aviso de onde vê-la
  .replace(/<(?:Story|Canvas) of=\{S\.(\w+)\}[^>]*\/>/g, (_, name) => (stories[name] ? stories[name].map(([title, text]) => `- **${title}:** ${text}`).join('\n') : `*(Demonstração visual, só na [página](${pageUrl(pageId(source.match(/<Meta title="([^"]+)"/)[1]))}).)*`))
  .replace(/<Example name="([\w./-]+)" \/>/g, (whole, name) => (examples[name] ? ['vue', 'react'].filter((side) => examples[name][side]).map((side) => `**${side === 'vue' ? 'Vue' : 'React'}**\n\n${fence(languages[side][name], examples[name][side])}`).join('\n\n') : whole))
  .replace(/\]\((?:\.\/)?(\?path=|iframe\.html)/g, `](${SITE}$1`)
  .replace(/\n{3,}/g, '\n\n').trim() + '\n'

export const indexText = ({ pieces, versions, pages, packages = {} }) => {
  const shaped = pieces.filter((piece) => piece.recipes)
  const place = ({ section, group }) => (section === group ? section : `${section} · ${group}`)
  const list = ([name, items]) => `## ${name}\n\n${items.map((piece) => `- [${nameOf(piece)}](llms/${piece.slug}.md)${piece.status === 'stable' ? '' : ' (prévia)'}: ${piece.summary}`).join('\n')}`
  return `# Genesi.

> Base em Vue 3 e React 19 para construir um design system: componentes acessíveis, com as mesmas peças e propriedades nos dois. ${Object.values(packages).some(({ published }) => published) ? `${Object.entries(versions).map(([name, version]) => `${name} ${version}${packages[name]?.ahead ? ` (no npm, ${packages[name].published ?? 'ainda não'})` : ''}`).join(', ')}.` : 'Os pacotes ainda não estão no npm: [Comece aqui](llms/getting-started.md) diz como instalá-los.'}

Comece por uma página de "Caminhos". Cada peça tem uma ficha com importação, propriedades, valores aceitos, teclado e limites; o mesmo, em dados, está em [catalog.json](catalog.json). O que não aparece na ficha não é garantido: não deduza propriedade nem variante de outra biblioteca. No Vue, atributo fora da ficha (\`placeholder\`, \`aria-label\`) vai ao elemento, e uma propriedade inventada também, sem aviso e sem efeito. Exemplo com ícone pede \`@lucide/vue\` ou \`lucide-react\`. Se faltar algo, veja "Limites" na ficha e [Como contribuir](llms/contributing.md).

## O que dá para usar

- **Pacotes:** \`@genesi/vue\` ou \`@genesi/react\`, um por projeto. Cada um traz \`@genesi/core\`, \`@genesi/tokens\` e \`@genesi/recipes\`.
- **Identidade:** toda peça troca cores, cantos, medidas e fontes por dados, com \`GenesiScope\`. ${shaped.length} das ${pieces.length} trocam também a forma, por receita: ${shaped.map((piece) => piece.name).join(', ')}.
- **Sem identidade própria:** a neutra, \`@genesi/tokens/neutral.css\`, serve para começar.

## Caminhos

${pages.map((page) => `- [${page.title}](llms/${page.slug}.md): ${page.summary}`).join('\n')}

${[...Map.groupBy(pieces, place)].map(list).join('\n\n')}
`
}
