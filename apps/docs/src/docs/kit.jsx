// Partes das páginas de texto (.mdx). São da moldura: só cores doc-* (.storybook/docs.css), nunca as de um exemplo.
import React, { useEffect, useRef, useState } from 'react'
import { addons } from 'storybook/preview-api'
import { NAVIGATE_URL } from 'storybook/internal/core-events'
import { Source } from '@storybook/addon-docs/blocks'
import data from '../../.catalog/catalog.json'
import { COMMON, pageId } from '../../.storybook/navigation.js'
import { DOT, split } from '../../.storybook/wordmark.js'
import { exampleOf } from './examples.js'

/* A tecnologia desta documentação (.storybook/navigation.js). Cada Storybook é de uma só, e a página mostra apenas o que é dela */

const nav = window.genesi
const own = nav.adapters.find(({ id }) => id === nav.current)
export const tech = own.name

/** A parte do menu e, quando ela depende da tecnologia, qual é: "Componentes · React" */
export const placeOf = (section) => (COMMON.includes(section) ? section : `${section} · ${tech}`)

export const docsHref = (title) => `./?path=/docs/${pageId(title)}--visão-geral`

// Dentro da documentação, o link troca só a página: tema, larguras e o menu continuam como estavam. Para outra tecnologia, o tema vai junto
const follow = (event) => {
  if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  event.preventDefault()
  addons.getChannel().emit(NAVIGATE_URL, event.currentTarget.getAttribute('href').slice(2))
}
export const PageLink = ({ href, ...rest }) => <a href={href} target="_top" onClick={href.startsWith('./?path=') ? follow : undefined} {...rest} />

const choose = (id) => (event) => {
  try { localStorage.setItem(nav.key, id) } catch {}
  if (document.documentElement.dataset.genesiMode === 'dark') event.currentTarget.href += '&globals=theme:dark'
}
/** A primeira decisão: abre os primeiros passos da tecnologia escolhida */
export const StartLink = ({ adapter }) => {
  const { id, name, base } = nav.adapters.find((item) => item.id === adapter)
  return <a href={`${base}?path=/docs/${nav.start}`} target="_top" onClick={choose(id)} className={BUTTON}>Começar com {name}</a>
}

/** O que só existe numa tecnologia: um link comum nela, e um aviso nas outras. <OnlyIn adapter="vue" path="/story/…">currículo de exemplo</OnlyIn> */
export const OnlyIn = ({ adapter, path, children }) => {
  const { id, name, base } = nav.adapters.find((item) => item.id === adapter)
  return id === nav.current ? <PageLink href={`./?path=${path}`}>{children}</PageLink> : <>{children} (<a href={`${base}?path=${path}`} target="_top">só em {name}</a>)</>
}

/* A mesma página serve a todas as tecnologias. O que muda entre elas fica lado a lado no texto, e só o trecho desta aparece:
   <Frameworks><Framework name="Vue">…</Framework><Framework name="React">…</Framework></Frameworks> */
export const Framework = ({ name, children }) => (name === tech ? children : null)
export const Frameworks = ({ children }) => children
/** Um nome de código que muda no meio da frase: <In vue="src/main.js" react="src/main.tsx" /> */
export const In = (names) => <code>{names[nav.current]}</code>

// O arquivo de um exemplo público (examples/): <Example name="Button" /> ou <Example name="project/main" />
export const Example = ({ name }) => {
  const example = exampleOf(name)
  if (!example) throw new Error(`Não há exemplo ${name} em examples/`)
  return example[tech] ? <Source code={example[tech].code} language={example[tech].language} /> : null
}

/* O índice das peças, gerado por scripts/catalog.mjs das próprias histórias: o mesmo de llms.txt e das conferências */

export const pieces = data.pieces
export const totals = {
  pieces: pieces.length,
  groups: new Set(pieces.map(({ section, group }) => `${section}/${group}`)).size,
  recipes: pieces.filter(({ customization }) => customization === 'theme+recipes').length,
  states: pieces.reduce((sum, { states }) => sum + states.length, 0),
}

/* Abertura */

// O nome, a promessa e os primeiros passos. Só tipografia: o nome não tem símbolo
export const Hero = ({ title, promise, children, actions, more }) => (
  <header className="mb-12 pt-4">
    <h1 className="text-5xl font-bold leading-none tracking-[-0.04em] text-doc-text sm:text-7xl">{named(title)}</h1>
    <p className="mt-8 max-w-3xl text-2xl font-medium leading-snug tracking-tight text-doc-text sm:text-3xl">{promise}</p>
    <div className="mt-4 max-w-2xl text-lg leading-relaxed text-doc-muted">{children}</div>
    <div className="mt-8 flex flex-wrap gap-3">{actions}</div>
    <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">{more}</div>
  </header>
)

const BUTTON = 'inline-flex h-12 items-center rounded-md bg-doc-accent px-6 text-base font-medium text-doc-on-accent no-underline hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-doc-accent'
export const QuietLink = ({ href, children }) => <PageLink href={href} className="text-base text-doc-accent underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-doc-accent">{children}</PageLink>

/** 'light' ou 'dark', o da barra: shared.js o põe no <html>, às vezes depois de a página abrir */
export const useTheme = () => {
  const now = () => document.documentElement.dataset.genesiMode ?? 'light'
  const [theme, setTheme] = useState(now)
  useEffect(() => {
    const observer = new MutationObserver(() => setTheme(now()))
    observer.observe(document.documentElement, { attributeFilter: ['data-genesi-mode'] })
    return () => observer.disconnect()
  }, [])
  return theme
}

// A história de verdade, num quadro à parte: o que o exemplo faz não chega à página, e o que a página tem não chega a ele.
export const Demo = ({ story, title }) => {
  const theme = useTheme()
  const frame = useRef(null)
  const [height, setHeight] = useState()
  // O quadro tem a altura do que mostra: sem rolagem dentro de rolagem
  const measure = () => {
    const root = frame.current.contentDocument.getElementById('storybook-root')
    new ResizeObserver(() => root.scrollHeight && setHeight(root.scrollHeight)).observe(root)
  }
  const query = `id=${encodeURIComponent(story)}&viewMode=story&globals=theme:${theme}`
  return (
    <div className="mb-6">
      <iframe
        ref={frame}
        title={title}
        src={`./iframe.html?${query}`}
        onLoad={measure}
        style={height ? { height } : undefined}
        className="block h-[64rem] w-full rounded-lg border border-doc-border bg-doc-background md:h-[36rem]"
      />
      <p className="mt-3 text-sm text-doc-muted">
        <PageLink href={`./?path=/story/${story}`} className="text-doc-accent underline underline-offset-2">Abrir só a demonstração</PageLink>
      </p>
    </div>
  )
}

// Abertura das demais páginas: a parte do menu, título e resumo
export const PageIntro = ({ eyebrow, title, children }) => (
  <div className="mb-10 border-b border-doc-border pb-8">
    <p className="mb-2 text-sm font-medium text-doc-accent">{placeOf(eyebrow)}</p>
    <h1 className="text-5xl font-semibold leading-none text-doc-text">{named(title)}</h1>
    <div className="mt-4 max-w-3xl text-lg leading-relaxed text-doc-muted">{children}</div>
  </div>
)

/* Números e cartões */

export const Stats = ({ items }) => (
  <dl className="my-8 grid grid-cols-2 border-l border-t border-doc-border lg:grid-cols-4">
    {items.map(([label, value, hint]) => (
      <div key={label} className="border-b border-r border-doc-border p-5">
        <dt className="text-sm text-doc-muted">{label}</dt>
        <dd className="mt-2 text-4xl font-semibold leading-none text-doc-text">{value}</dd>
        {hint && <dd className="mt-2 text-xs text-doc-muted">{hint}</dd>}
      </div>
    ))}
  </dl>
)

export const CardGrid = ({ children, columns = 3 }) => (
  <div className={`my-8 grid border-l border-t border-doc-border ${columns === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>{children}</div>
)

export const Card = ({ title, href, eyebrow, children }) => (
  <PageLink
    href={href}
    className="group flex min-h-40 flex-col border-b border-r border-doc-border p-5 text-doc-text no-underline transition-colors duration-100 hover:bg-doc-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-doc-accent"
  >
    {eyebrow && <span className="mb-2 text-xs font-medium text-doc-accent">{eyebrow}</span>}
    <span className="text-xl font-semibold leading-tight">{title}</span>
    <span className="mt-2 flex-1 text-sm leading-relaxed text-doc-muted">{children}</span>
    <span aria-hidden="true" className="mt-4 text-lg text-doc-accent transition-transform duration-100 group-hover:translate-x-1">→</span>
  </PageLink>
)

/* Catálogo: uma tabela por grupo do menu, com busca pelo nome e pelo uso */

export const STATUS = {
  stable: { label: 'Estável', hint: 'Pode usar; muda só com aviso.' },
  preview: { label: 'Prévia', hint: 'Pode usar; a interface ainda pode mudar entre versões menores.' },
  deprecated: { label: 'Descontinuado', hint: 'Vai sair; a descrição diz o que usar no lugar.' },
}
const plain = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export const Catalog = () => {
  const [search, setSearch] = useState('')
  const words = plain(search).split(/\s+/).filter(Boolean)
  const found = pieces.filter(({ name, summary, use = '', group }) => { const text = plain(`${name} ${summary} ${use} ${group}`); return words.every((word) => text.includes(word)) })
  return (
    <div className="sb-unstyled my-8">
      <label className="block max-w-xl text-sm font-medium text-doc-text">
        Buscar pelo nome ou pela tarefa
        <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Button, data, janela" className="mt-2 block h-11 w-full rounded-md border border-doc-strong bg-doc-background px-3 text-base text-doc-text placeholder:text-doc-muted focus:outline focus:outline-2 focus:-outline-offset-1 focus:outline-doc-accent focus:ring-0" />
      </label>
      <p role="status" className="mt-3 text-sm text-doc-muted">{found.length === 1 ? '1 peça' : `${found.length || 'Nenhuma'} ${found.length ? 'peças' : 'peça'}`} em {tech}</p>
      {[...Map.groupBy(found, ({ section, group }) => (section === group ? section : `${section} · ${group}`))].map(([place, items]) => (
        <section key={place} className="mt-8">
          <h2 className="mb-3 text-xl font-semibold text-doc-text">{place} <span className="text-base font-normal text-doc-muted">({items.length})</span></h2>
          <div className="overflow-x-auto border border-doc-border">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="bg-doc-layer text-doc-text">
                <tr>{['Nome', 'Para que serve', 'Situação', 'O que se personaliza'].map((title) => <th key={title} scope="col" className="px-4 py-2.5 font-semibold">{title}</th>)}</tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <tr key={item.id} className="border-t border-doc-border align-top">
                    <td className="px-4 py-2.5 font-medium"><PageLink href={`./?path=/docs/${item.id}--visão-geral`} className="text-doc-accent underline-offset-2 hover:underline">{item.label}</PageLink></td>
                    <td className="px-4 py-2.5 leading-relaxed text-doc-muted">{item.summary}</td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-doc-muted">{STATUS[item.status].label}</td>
                    <td className="min-w-44 px-4 py-2.5 text-doc-muted">{item.customization === 'theme+recipes' ? <strong className="font-semibold text-doc-text">Valores e forma</strong> : 'Valores'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  )
}

/* Novidades: lidas dos CHANGELOG.md dos pacotes */

const changelogs = import.meta.glob('../../../../packages/*/CHANGELOG.md', { query: '?raw', import: 'default', eager: true })

const PACKAGE_ORDER = [`@genesi/${nav.current}`, '@genesi/core', '@genesi/tokens', '@genesi/recipes']
const byPackage = (a, b) => PACKAGE_ORDER.indexOf(a) - PACKAGE_ORDER.indexOf(b) || a.localeCompare(b)
const shortName = (name) => name.replace('@genesi/', '')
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

// CHANGELOG.md: "## versão", "### tipo" e os itens de cada tipo. Os cinco pacotes têm o mesmo número: o aviso de que um pede a versão nova
// do outro não diz nada a quem lê
const releasedChanges = Object.values(changelogs)
  .map((raw) => {
    const name = raw.match(/^#\s+(.+)$/m)?.[1].trim() ?? ''
    const versions = raw.split(/^## /m).slice(1).map((block) => {
      const [version, ...lines] = block.split('\n')
      const groups = block.split(/^### /m).slice(1).map((group) => {
        const [kind, ...items] = group.split('\n')
        return { kind: KIND[kind.trim()] ?? kind.trim(), items: parseItems(items).filter(({ text }) => !text.startsWith('Updated dependencies')) }
      })
      return { version: version.trim(), groups: (groups.length ? groups : [{ kind: '', items: parseItems(lines) }]).filter(({ items }) => items.length) }
    }).filter(({ groups }) => groups.length)
    return { name, versions }
  })
  // Os pacotes comuns e o desta tecnologia
  .filter(({ name }) => name && !nav.adapters.some(({ id }) => id !== nav.current && name === `@genesi/${id}`))
  .sort((a, b) => byPackage(a.name, b.name))

const ItemList = ({ items }) => (
  <ul className="mt-3 grid gap-2">
    {items.map((item) => (
      <li key={item.text} className="flex gap-3 text-sm leading-relaxed text-doc-text">
        <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 bg-doc-accent" />
        <div>
          {inline(item.text)}
          {item.sub.length > 0 && (
            <ul className="mt-1.5 grid gap-1.5">
              {item.sub.map((text) => <li key={text} className="text-doc-muted">{inline(text)}</li>)}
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
        <h3 id={`publicado-${shortName(item.name)}`} className="text-xl font-semibold text-doc-text">{item.name}</h3>
        <div className="mt-3 border-b border-doc-border">
          {item.versions.map((release) => (
            <div key={release.version} className="grid gap-3 border-t border-doc-border py-5 sm:grid-cols-[9rem_1fr] sm:gap-8">
              <p className="text-2xl font-semibold leading-none text-doc-text">{release.version}</p>
              <div className="grid max-w-3xl gap-4">
                {release.groups.map((group) => (
                  <div key={group.kind}>
                    {group.kind && <p className="text-xs font-medium uppercase tracking-wide text-doc-muted">{group.kind}</p>}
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
  <section className="grid gap-4 border-t border-doc-border py-8 first-of-type:border-t-0 first-of-type:pt-0 sm:grid-cols-[5rem_1fr]">
    <span className="text-5xl font-semibold leading-none text-doc-accent" aria-hidden="true">{String(number).padStart(2, '0')}</span>
    <div>
      <h2 className="text-2xl font-semibold text-doc-text">{title}</h2>
      <div className="mt-2 max-w-3xl text-base leading-relaxed text-doc-text">{children}</div>
      {practice.length > 0 && (
        <ul className="mt-4 grid gap-2 text-sm text-doc-muted">
          {practice.map((item) => (
            <li key={item} className="flex gap-3"><span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 bg-doc-accent" />{item}</li>
          ))}
        </ul>
      )}
    </div>
  </section>
)

// Garantia, como é conferida e em que pé está: teste automático, revisão ou planejado
const CHECK = {
  test: ['Teste automático', 'bg-doc-layer text-doc-accent'],
  review: ['Revisão', 'bg-doc-layer text-doc-text'],
  planned: ['Planejado', 'border border-doc-border text-doc-muted'],
}

export const Checks = ({ rows }) => (
  <div className="my-8 grid gap-px border border-doc-border bg-doc-border">
    {rows.map(([title, how, kind]) => (
      <div key={title} className="grid gap-2 bg-doc-background p-4 sm:grid-cols-[1fr_1.4fr_9rem] sm:items-start">
        <span className="font-medium text-doc-text">{title}</span>
        <span className="text-sm leading-relaxed text-doc-muted">{inline(how)}</span>
        <span className={`justify-self-start px-2 py-0.5 text-xs ${CHECK[kind][1]}`}>{CHECK[kind][0]}</span>
      </div>
    ))}
  </div>
)

// Faça / evite
export const DoDont = ({ good, bad }) => (
  <div className="my-6 grid gap-px border border-doc-border bg-doc-border sm:grid-cols-2">
    <div className="border-t-4 border-t-doc-good bg-doc-background p-4"><p className="mb-1 text-sm font-semibold text-doc-good">Faça</p><p className="text-sm leading-relaxed text-doc-text">{good}</p></div>
    <div className="border-t-4 border-t-doc-bad bg-doc-background p-4"><p className="mb-1 text-sm font-semibold text-doc-bad">Evite</p><p className="text-sm leading-relaxed text-doc-text">{bad}</p></div>
  </div>
)

// Tabela simples de referência: [coluna 1, coluna 2, ...] por linha; nomes de código entre crases viram código
/** O nome num texto comum: o ponto leva a cor primary. No texto das páginas, wordmark.js já faz isso */
const named = (text) => split(text).map((part, index) => (index % 2 ? <span key={index} className={DOT}>{part}</span> : part))

const inline = (text) =>
  String(text).split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((part, index) => {
    if (part.startsWith('`')) return <code key={index} className="border border-doc-border bg-doc-layer px-1 text-[0.85em]">{part.slice(1, -1)}</code>
    if (part.startsWith('**')) return <strong key={index} className="font-semibold">{inline(part.slice(2, -2))}</strong>
    return <React.Fragment key={index}>{named(part)}</React.Fragment>
  })

export const RefTable = ({ head, rows }) => (
  <div className="my-6 overflow-x-auto border border-doc-border">
    <table className="w-full border-collapse text-left text-sm">
      <thead className="bg-doc-layer text-doc-text">
        <tr>{head.map((title) => <th key={title} scope="col" className="px-4 py-2.5 font-semibold">{title}</th>)}</tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row[0]} className="border-t border-doc-border align-top">
            {row.map((value, index) => (
              <td key={index} className={`px-4 py-2.5 leading-relaxed ${index === 0 ? 'font-medium text-doc-text' : 'text-doc-muted'}`}>{inline(value)}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
)

// Rodapé das páginas. A assinatura é só texto, e só aqui
export const Credits = () => (
  <footer className="mt-16 border-t border-doc-border pt-6 text-sm text-doc-muted">Tecnologia Syntel Soluções</footer>
)
