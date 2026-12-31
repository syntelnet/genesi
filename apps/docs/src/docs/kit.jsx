// Partes das páginas de texto (.mdx). As mesmas regras dos componentes: só cores do tema, cantos retos, linhas finas.
import React, { useEffect, useId, useRef, useState } from 'react'
import { createApp, h } from 'vue'
import { colors, neutrals } from '@syntelnet/brand'
import { BrainRed, SyntelCredit } from '@syntelnet/ui-vue'
import { Source } from '@storybook/addon-docs/blocks'
import { exampleOf } from './examples.js'

/* Acervo: lido das próprias histórias, para os números e o catálogo nunca ficarem desatualizados */

const modules = import.meta.glob('../../../../packages/ui-vue/src/**/*.stories.js', { eager: true })

// Mesmo identificador que o Storybook dá a cada página
const sanitize = (text) =>
  text
    .toLowerCase()
    .replace(/[ ’–—―′¿'`~!@#$%^&*()_|+\-=?;:'",.<>{}[\]\\/]/gi, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')

export const docsHref = (title) => `./?path=/docs/${sanitize(title)}--visão-geral`

/* Vue ou React: a escolha vale para todos os exemplos e links das páginas e fica guardada no navegador */

const FRAMEWORK_KEY = 'genesi-framework'
const readFramework = () => {
  try {
    return localStorage.getItem(FRAMEWORK_KEY) === 'React' ? 'React' : 'Vue'
  } catch {
    return 'Vue'
  }
}

export const useFramework = () => {
  const [framework, setFramework] = useState(readFramework)
  useEffect(() => {
    const sync = () => setFramework(readFramework())
    window.addEventListener(FRAMEWORK_KEY, sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener(FRAMEWORK_KEY, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  const choose = (next) => {
    try {
      localStorage.setItem(FRAMEWORK_KEY, next)
    } catch {}
    window.dispatchEvent(new Event(FRAMEWORK_KEY))
  }
  return [framework, choose]
}

// Página de um componente na documentação do framework escolhido (as histórias React ficam no grupo React)
export const componentHref = (title, framework) =>
  framework === 'React' ? `./?path=/docs/react_${sanitize(title)}--visão-geral` : docsHref(title)

// Escolha do framework sem abas, para páginas de links (Catálogo)
export const FrameworkSwitch = () => {
  const [framework, choose] = useFramework()
  return (
    <div role="group" aria-label="Framework das páginas" className="sb-unstyled my-6 inline-flex border border-border">
      {['Vue', 'React'].map((name) => (
        <button
          key={name}
          type="button"
          aria-pressed={framework === name}
          onClick={() => choose(name)}
          className={`px-4 py-1.5 text-sm font-medium transition-colors duration-100 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring ${framework === name ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-layer-hover hover:text-foreground'}`}
        >
          {name}
        </button>
      ))}
    </div>
  )
}

// Um exemplo em cada framework, em abas:
// <Frameworks><Framework name="Vue">…</Framework><Framework name="React">…</Framework></Frameworks>
export const Framework = ({ children }) => children

export const Frameworks = ({ children }) => {
  const [framework, choose] = useFramework()
  const id = useId()
  const panels = React.Children.toArray(children).filter((child) => child.props?.name)
  const names = panels.map((panel) => panel.props.name)
  const current = names.includes(framework) ? framework : names[0]
  const onKeyDown = (event) => {
    const moves = { ArrowLeft: -1, ArrowRight: 1, Home: -names.length, End: names.length }
    if (!(event.key in moves)) return
    event.preventDefault()
    const next = Math.min(Math.max(names.indexOf(current) + moves[event.key], 0), names.length - 1)
    choose(names[next])
    event.currentTarget.children[next]?.focus()
  }
  return (
    <div className="my-6">
      <div role="tablist" aria-label="Framework" onKeyDown={onKeyDown} className="sb-unstyled flex border-b border-border">
        {names.map((name) => {
          const selected = name === current
          return (
            <button
              key={name}
              type="button"
              role="tab"
              id={`${id}-${name}-tab`}
              aria-selected={selected}
              aria-controls={`${id}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => choose(name)}
              className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium transition-colors duration-100 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring ${selected ? 'border-b-primary text-foreground' : 'border-b-transparent text-muted-foreground hover:bg-layer-hover hover:text-foreground'}`}
            >
              {name}
            </button>
          )
        })}
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${current}-tab`}>
        {panels[names.indexOf(current)]?.props.children}
      </div>
    </div>
  )
}

// O arquivo de um exemplo público (examples/), nas mesmas abas: <Example name="Button" /> ou <Example name="project/main" />
export const Example = ({ name }) => {
  const example = exampleOf(name)
  if (!example) throw new Error(`Não há exemplo ${name} em examples/`)
  return (
    <Frameworks>
      {Object.entries(example).map(([side, { code, language }]) => <Framework key={side} name={side}><Source code={code} language={language} /></Framework>)}
    </Frameworks>
  )
}

// Primeira frase da descrição, sem a marcação de código e negrito. Um "Assunto: detalhe." curto entra inteiro.
const summary = (text = '') => {
  const plain = text.replace(/\*\*|`/g, '').replace(/\s+/g, ' ').trim()
  const end = plain.search(/\.(\s|$)/)
  const sentence = end > 0 ? plain.slice(0, end + 1) : plain
  if (sentence.length <= 160) return sentence
  const colon = sentence.search(/:\s/)
  return colon > 0 ? `${sentence.slice(0, colon)}.` : sentence
}

export const catalog = Object.values(modules)
  .map((mod) => {
    const meta = mod.default ?? {}
    const [layer, ...rest] = (meta.title ?? '').split('/')
    const stories = Object.keys(mod).filter((key) => key !== 'default' && key !== '__namedExportsOrder')
    return { title: meta.title, layer, name: rest.join(' / '), summary: summary(meta.parameters?.docs?.description?.component), stories: stories.length, tags: meta.tags ?? [] }
  })
  .filter((item) => item.title)
  .sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))

const count = (layer) => catalog.filter((item) => item.layer === layer).length
export const inventory = {
  components: count('Componentes'),
  patterns: count('Padrões'),
  extras: count('Extras'),
  templates: catalog.filter((item) => item.layer === 'Modelos').reduce((sum, item) => sum + item.stories, 0),
  stories: catalog.reduce((sum, item) => sum + item.stories, 0),
}

// Componente do Genesi (Vue) dentro de uma página de texto (React): o mesmo componente, sem cópia
const VuePiece = ({ component, props = {} }) => {
  const ref = useRef(null)
  useEffect(() => {
    const app = createApp({ render: () => h(component, props) })
    app.mount(ref.current)
    return () => app.unmount()
  }, [])
  // display: contents, para o componente se posicionar pelo elemento em volta
  return <div ref={ref} style={{ display: 'contents' }} />
}

/* Abertura */

// Abertura da documentação: o preto carbono da marca nos dois temas, com o nome no estilo do logotipo do Genesi no
// topo do menu (manager-head.html): Archivo larga e em negrito, ponto em Brain Red no fim e, abaixo, a assinatura,
// nas mesmas proporções. O Brain-Red animado, pequeno, fica no canto de cima, à direita.
export const Hero = ({ title, byline, children, actions }) => (
  <div className="relative isolate mb-12 overflow-hidden px-6 pb-12 pt-10 text-white sm:px-10 sm:pb-14 sm:pt-12" style={{ background: colors.ink }}>
    <div className="pointer-events-none absolute -right-4 -top-4 hidden sm:block">
      <VuePiece component={BrainRed} props={{ size: 36 }} />
    </div>
    <div className="relative max-w-2xl">
      {/* Assinatura com 43% do nome (12 px sob 28 px no menu), a 0,29 do nome dele */}
      <h1 className="flex flex-col items-start gap-[0.29em] text-6xl leading-none sm:text-7xl" style={{ wordSpacing: 0 }}>
        <span className="whitespace-nowrap font-bold" style={{ fontFamily: "'Archivo Variable', Arial, sans-serif", fontVariationSettings: "'wdth' 100", letterSpacing: '-0.02em' }}>
          {title}
          <span aria-hidden="true" className="ml-[0.06em] inline-block h-[0.22em] w-[0.22em] rounded-full" style={{ background: colors.brainRed }} />
        </span>
        {byline && <span className="whitespace-nowrap font-sans font-light tracking-[0.01em]" style={{ fontSize: '0.43em', color: neutrals[2].value }}>{byline}</span>}
      </h1>
      <div className="mt-8 text-lg leading-relaxed text-white/85">{children}</div>
      {actions && <div className="mt-8 flex flex-wrap gap-3">{actions}</div>}
    </div>
  </div>
)

export const HeroLink = ({ href, children, primary = false }) => (
  <a
    href={href}
    target="_top"
    style={primary ? { color: colors.ink } : undefined}
    className={`inline-flex h-12 items-center px-5 text-sm font-medium no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${primary ? 'bg-white hover:bg-white/90' : 'border border-white text-white hover:bg-white/10'}`}
  >
    {children}
  </a>
)

// Abertura das demais páginas: camada, título e resumo
export const PageIntro = ({ eyebrow, title, children }) => (
  <div className="mb-10 border-b border-border pb-8">
    <p className="mb-2 text-sm font-medium text-link">{eyebrow}</p>
    <h1 className="font-heading text-5xl font-semibold leading-none text-foreground">{title}</h1>
    <div className="mt-4 max-w-3xl text-lg leading-relaxed text-muted-foreground">{children}</div>
  </div>
)

/* Valor */

// O que o design system entrega, em cartões sem link
export const Values = ({ items }) => (
  <div className="my-8 grid border-l border-t border-border sm:grid-cols-2 lg:grid-cols-3">
    {items.map(([title, text], index) => (
      <div key={title} className="border-b border-r border-border p-5">
        <span className="font-heading text-sm font-semibold text-link" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        <h3 className="toc-ignore mt-2 font-heading text-xl font-semibold leading-tight text-foreground">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{text}</p>
      </div>
    ))}
  </div>
)

// Destaque em faixa, para uma frase que resume a página
export const Highlight = ({ children }) => (
  <div className="my-10 border-l-4 border-l-brand bg-layer px-6 py-6">
    <div className="max-w-3xl text-xl font-medium leading-relaxed text-foreground">{children}</div>
  </div>
)

/* Números e cartões */

export const Stats = ({ items }) => (
  <dl className="my-8 grid grid-cols-2 border-l border-t border-border lg:grid-cols-4">
    {items.map(([label, value, hint]) => (
      <div key={label} className="border-b border-r border-border p-5">
        <dt className="text-sm text-muted-foreground">{label}</dt>
        <dd className="mt-2 font-heading text-4xl font-semibold leading-none text-foreground">{value}</dd>
        {hint && <dd className="mt-2 text-xs text-muted-foreground">{hint}</dd>}
      </div>
    ))}
  </dl>
)

export const CardGrid = ({ children, columns = 3 }) => (
  <div className={`my-8 grid border-l border-t border-border ${columns === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>{children}</div>
)

export const Card = ({ title, href, eyebrow, children }) => (
  <a
    href={href}
    target="_top"
    className="group flex min-h-40 flex-col border-b border-r border-border p-5 text-foreground no-underline transition-colors duration-100 hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
  >
    {eyebrow && <span className="mb-2 text-xs font-medium text-link">{eyebrow}</span>}
    <span className="font-heading text-xl font-semibold leading-tight">{title}</span>
    <span className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{children}</span>
    <span aria-hidden="true" className="mt-4 text-lg text-link transition-transform duration-100 group-hover:translate-x-1">→</span>
  </a>
)

/* Catálogo: uma tabela por grupo, com a situação de cada um */

const CATALOG_GROUPS = ['Componentes', 'Padrões', 'Extras']
const STATUS_LABEL = { stable: 'Estável', preview: 'Prévia', deprecated: 'Descontinuado' }
const statusOf = (tags) => STATUS_LABEL[Object.keys(STATUS_LABEL).find((tag) => tags.includes(tag))] ?? ''

export const Catalog = () => {
  const [framework] = useFramework()
  return (
  <>
    {CATALOG_GROUPS.map((group) => {
      const items = catalog.filter((item) => item.layer === group)
      if (!items.length) return null
      return (
        <section key={group} className="sb-unstyled my-8">
          <h2 className="mb-3 font-heading text-xl font-semibold text-foreground">{group} <span className="text-base font-normal text-muted-foreground">({items.length})</span></h2>
          <div className="overflow-x-auto border border-border">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-layer-accent text-foreground">
                <tr><th scope="col" className="px-4 py-2.5 font-semibold">Nome</th><th scope="col" className="px-4 py-2.5 font-semibold">Para que serve</th><th scope="col" className="px-4 py-2.5 font-semibold">Situação</th></tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.title} className="border-t border-border align-top">
                    <td className="px-4 py-2.5 font-medium"><a href={componentHref(item.title, framework)} target="_top" className="text-link underline-offset-2 hover:underline">{item.name}</a></td>
                    <td className="px-4 py-2.5 leading-relaxed text-muted-foreground">{item.summary}</td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-muted-foreground">{statusOf(item.tags)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )
    })}
  </>
  )
}

/* Novidades: lidas dos CHANGELOG.md dos pacotes */

const changelogs = import.meta.glob('../../../../packages/*/CHANGELOG.md', { query: '?raw', import: 'default', eager: true })

const PACKAGE_ORDER = ['@syntelnet/ui-vue', '@syntelnet/ui-react', '@syntelnet/core', '@syntelnet/tokens', '@syntelnet/recipes', '@syntelnet/brand']
const byPackage = (a, b) => PACKAGE_ORDER.indexOf(a) - PACKAGE_ORDER.indexOf(b) || a.localeCompare(b)
const shortName = (name) => name.replace('@syntelnet/', '')
const KIND = { 'Major Changes': 'Muda o uso', 'Minor Changes': 'Novidades', 'Patch Changes': 'Correções' }

// Lista em Markdown: o primeiro parágrafo é o resumo; cada "- " é um item, e "  - " um subitem
const parseItems = (lines) => {
  const items = []
  for (const line of lines) {
    const sub = line.match(/^\s{2,}- (.*)/)
    const top = line.match(/^- (.*)/)
    if (sub && items.length) items.at(-1).sub.push(sub[1])
    else if (top) items.push({ text: top[1].replace(/^[0-9a-f]{7,}: /, ''), sub: [] })
    else if (line.trim() && items.length) items.at(-1).text += ` ${line.trim()}`
  }
  return items
}

// CHANGELOG.md: "## versão", "### tipo" e os itens de cada tipo
const releasedChanges = Object.values(changelogs)
  .map((raw) => {
    const name = raw.match(/^#\s+(.+)$/m)?.[1].trim() ?? ''
    const versions = raw.split(/^## /m).slice(1).map((block) => {
      const [version, ...lines] = block.split('\n')
      const groups = block.split(/^### /m).slice(1).map((group) => {
        const [kind, ...items] = group.split('\n')
        return { kind: KIND[kind.trim()] ?? kind.trim(), items: parseItems(items) }
      })
      return { version: version.trim(), groups: groups.length ? groups : [{ kind: '', items: parseItems(lines) }] }
    })
    return { name, versions }
  })
  .filter((item) => item.name)
  .sort((a, b) => byPackage(a.name, b.name))

const ItemList = ({ items }) => (
  <ul className="mt-3 grid gap-2">
    {items.map((item) => (
      <li key={item.text} className="flex gap-3 text-sm leading-relaxed text-foreground">
        <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 bg-primary" />
        <div>
          {inline(item.text)}
          {item.sub.length > 0 && (
            <ul className="mt-1.5 grid gap-1.5">
              {item.sub.map((text) => <li key={text} className="text-muted-foreground">{inline(text)}</li>)}
            </ul>
          )}
        </div>
      </li>
    ))}
  </ul>
)

// Publicado: um bloco por pacote, com as versões da mais nova para a mais antiga
export const ReleasedChanges = () => (
  <div className="sb-unstyled my-6 grid gap-10">
    {releasedChanges.map((item) => (
      <section key={item.name}>
        <h3 id={`publicado-${shortName(item.name)}`} className="font-heading text-xl font-semibold text-foreground">{item.name}</h3>
        <div className="mt-3 border-b border-border">
          {item.versions.map((release) => (
            <div key={release.version} className="grid gap-3 border-t border-border py-5 sm:grid-cols-[9rem_1fr] sm:gap-8">
              <p className="font-heading text-2xl font-semibold leading-none text-foreground">{release.version}</p>
              <div className="grid max-w-3xl gap-4">
                {release.groups.map((group) => (
                  <div key={group.kind}>
                    {group.kind && <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{group.kind}</p>}
                    <ItemList items={group.items} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    ))}
  </div>
)

/* Princípios e conceitos */

export const Principle = ({ number, title, children, practice = [] }) => (
  <section className="grid gap-4 border-t border-border py-8 first-of-type:border-t-0 first-of-type:pt-0 sm:grid-cols-[5rem_1fr]">
    <span className="font-heading text-5xl font-semibold leading-none text-link" aria-hidden="true">{String(number).padStart(2, '0')}</span>
    <div>
      <h2 className="font-heading text-2xl font-semibold text-foreground">{title}</h2>
      <div className="mt-2 max-w-3xl text-base leading-relaxed text-foreground">{children}</div>
      {practice.length > 0 && (
        <ul className="mt-4 grid gap-2 text-sm text-muted-foreground">
          {practice.map((item) => (
            <li key={item} className="flex gap-3"><span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 bg-primary" />{item}</li>
          ))}
        </ul>
      )}
    </div>
  </section>
)

// Fundamentos → Componentes → Padrões → Modelos → Telas. Leva à página da camada quando ela já existe.
const LAYERS = [
  ['Fundamentos', 'Cores, tipografia, espaço, camadas, movimento, ícones, acessibilidade e escrita', 'Fundamentos/Cores'],
  ['Componentes', 'Botão, campo, lista de opções, janela', 'Componentes/Button'],
  ['Padrões', 'Campo com rótulo, cabeçalho, lista, envio de arquivo', 'Padrões/FormField'],
  ['Modelos', 'Telas inteiras e receitas com dados de exemplo', 'Modelos/Animação explicativa'],
  ['Telas', 'No projeto: o modelo ligado aos dados de verdade', null],
]

export const Layers = () => (
  <ol className="my-8 grid gap-px border border-border bg-border sm:grid-cols-5">
    {LAYERS.map(([name, text, title], index) => {
      const body = (
        <>
          <span className="font-heading text-3xl font-semibold text-link">{index + 1}</span>
          <span className="mt-3 block font-heading text-lg font-semibold text-foreground">{name}</span>
          <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{text}</span>
        </>
      )
      return (
        <li key={name} className="bg-background">
          {title ? (
            <a href={docsHref(title)} target="_top" className="block h-full p-4 no-underline hover:bg-layer-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">{body}</a>
          ) : (
            <div className="h-full p-4">{body}</div>
          )}
        </li>
      )
    })}
  </ol>
)

// Garantia, como é conferida e em que pé está: teste automático, revisão ou planejado
const CHECK = {
  test: ['Teste automático', 'bg-accent text-accent-foreground'],
  review: ['Revisão', 'bg-layer-accent text-foreground'],
  planned: ['Planejado', 'border border-border text-muted-foreground'],
}

export const Checks = ({ rows }) => (
  <div className="my-8 grid gap-px border border-border bg-border">
    {rows.map(([title, how, kind]) => (
      <div key={title} className="grid gap-2 bg-background p-4 sm:grid-cols-[1fr_1.4fr_9rem] sm:items-start">
        <span className="font-medium text-foreground">{title}</span>
        <span className="text-sm leading-relaxed text-muted-foreground">{how}</span>
        <span className={`justify-self-start px-2 py-0.5 text-xs ${CHECK[kind][1]}`}>{CHECK[kind][0]}</span>
      </div>
    ))}
  </div>
)

// Faça / evite
export const DoDont = ({ good, bad }) => (
  <div className="my-6 grid gap-px border border-border bg-border sm:grid-cols-2">
    <div className="border-t-4 border-t-success bg-background p-4"><p className="mb-1 text-sm font-semibold text-success">Faça</p><p className="text-sm leading-relaxed text-foreground">{good}</p></div>
    <div className="border-t-4 border-t-error bg-background p-4"><p className="mb-1 text-sm font-semibold text-error">Evite</p><p className="text-sm leading-relaxed text-foreground">{bad}</p></div>
  </div>
)

// Tabela simples de referência: [coluna 1, coluna 2, ...] por linha; nomes de código entre crases viram código
const inline = (text) =>
  String(text).split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((part, index) => {
    if (part.startsWith('`')) return <code key={index} className="border border-border bg-layer px-1 text-[0.85em]">{part.slice(1, -1)}</code>
    if (part.startsWith('**')) return <strong key={index} className="font-semibold">{part.slice(2, -2)}</strong>
    return part
  })

export const RefTable = ({ head, rows }) => (
  <div className="my-6 overflow-x-auto border border-border">
    <table className="w-full border-collapse text-left text-sm">
      <thead className="bg-layer-accent text-foreground">
        <tr>{head.map((title) => <th key={title} scope="col" className="px-4 py-2.5 font-semibold">{title}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row[0]} className="border-t border-border align-top">
            {row.map((value, index) => (
              <td key={index} className={`px-4 py-2.5 leading-relaxed ${index === 0 ? 'font-medium text-foreground' : 'text-muted-foreground'}`}>{inline(value)}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

// Rodapé das páginas, com o mesmo crédito que os projetos usam
export const Credits = () => (
  <footer className="mt-16 flex flex-wrap items-center justify-between gap-6 border-t border-border pt-6 text-sm text-muted-foreground">
    <span>Genesi · Syntel Design System</span>
    <VuePiece component={SyntelCredit} props={{ source: 'genesi', campaign: 'rodape-documentacao' }} />
  </footer>
)
