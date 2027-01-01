// Página de cada componente (autodocs), em português e com a camada acima do nome
import React from 'react'
import { Controls, DocsContainer, Heading, Markdown, Primary, Source, Stories, Subheading, Subtitle, Title, useOf } from '@storybook/addon-docs/blocks'
import { ANATOMY } from '@syntelnet/recipes/experimental-check'
import { exampleOf } from '../src/docs/examples.js'
import { stateList, writeProps } from '../src/docs/guide.js'
import { pieces, STATUS, tech, useTheme } from '../src/docs/kit.jsx'
import * as theme from './theme.js'

// Moldura das páginas: segue o tema escolhido na barra (claro ou escuro), também na tabela de propriedades
export const ThemedDocsContainer = ({ children, context }) => {
  return <DocsContainer context={context} theme={theme[useTheme()]}>{children}</DocsContainer>
}

const side = window.genesi.current

const Table = ({ head, rows }) => (
  <table>
    <thead><tr>{head.map((title) => <th key={title}>{title}</th>)}</tr></thead>
    <tbody>{rows.map((row, at) => <tr key={at}>{row.map((cell, index) => <td key={index}>{cell}</td>)}</tr>)}</tbody>
  </table>
)

// O guia é escrito uma vez, na história em Vue (parameters.docs.guide), e chega às outras tecnologias pelo índice (.catalog/catalog.json)
const guideOf = ({ use, avoid, keyboard, content, recipe, parts, choices, limits }) => ({ use, avoid, keyboard, content, recipe, limits, anatomy: parts && Object.fromEntries(parts.map(({ part, description }) => [part, description])), choices: choices?.map(({ label, props, component }) => [label, props, component]) })

// Guia antes dos exemplos: quando usar, quando não, teclado e textos. Nas peças que leem receitas, também as partes, como cada escolha do
// desenho se escreve e o que não se personaliza
const Guide = ({ guide }) => (
  <>
    {guide.use && (
      <>
        <Heading>Uso</Heading>
        <Markdown>{guide.use}</Markdown>
      </>
    )}
    {guide.avoid && (
      <>
        <Heading>Quando não usar</Heading>
        <Markdown>{guide.avoid}</Markdown>
      </>
    )}
    {guide.anatomy && (
      <>
        <Heading>Partes</Heading>
        <Table head={['Parte', 'O que é', 'Estados que pode tratar']} rows={Object.entries(guide.anatomy).map(([part, text]) => [<code style={{ whiteSpace: 'nowrap' }}>{part}</code>, <Markdown>{text}</Markdown>, stateList(ANATOMY[guide.recipe][part]?.states)])} />
      </>
    )}
    {guide.choices && (
      <>
        <Heading>Do desenho à propriedade</Heading>
        <Table head={['No desenho', `No ${tech}`]} rows={guide.choices.map(([label, props, owner]) => [label, <code>{owner && `${owner} `}{writeProps(props, side)}</code>])} />
      </>
    )}
    {guide.limits && (
      <>
        <Heading>Limites</Heading>
        <Markdown>{guide.limits}</Markdown>
      </>
    )}
    {guide.keyboard?.length > 0 && (
      <>
        <Heading>Teclado</Heading>
        <table>
          <thead>
            <tr>
              <th>Tecla</th>
              <th>O que faz</th>
            </tr>
          </thead>
          <tbody>
            {guide.keyboard.map(([keys, action]) => (
              <tr key={keys}>
                <td>
                  {keys.split(' + ').map((key, i) => (
                    <React.Fragment key={key}>
                      {i > 0 && ' + '}
                      <kbd>{key}</kbd>
                    </React.Fragment>
                  ))}
                </td>
                <td>{action}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </>
    )}
    {guide.content && (
      <>
        <Heading>Textos</Heading>
        <Markdown>{guide.content}</Markdown>
      </>
    )}
  </>
)

const kebab = (name) => name.replace(/([A-Z])/g, '-$1').toLowerCase()
const names = (list) => list.map((name, at) => <React.Fragment key={name}>{at > 0 && ', '}<code>{name}</code></React.Fragment>)

// O import e o que mais a peça pede, como se escrevem nesta tecnologia
const Import = ({ api }) => {
  const shown = api.exports.filter((name) => api.components[name] || api.functions?.some((item) => item.name === name))
  return (
    <>
      <Heading>Importação</Heading>
      <Source code={shown.length > 5 ? `import {\n${shown.map((name) => `  ${name},\n`).join('')}} from '${api.import}'` : `import { ${shown.join(', ')} } from '${api.import}'`} language="tsx" />
      {api.needs.length > 0 && <p>Pede também: {names(api.needs.map(({ library, version, lazy }) => `npm install ${library}@${version}${lazy ? ' (só com o recurso que a usa)' : ''}`))}.</p>}
    </>
  )
}

// A API inteira, lida dos tipos e dos componentes: todas as partes que a peça exporta, com o que cada uma recebe e avisa
const Api = ({ api }) => (
  <>
    <Heading>API</Heading>
    {(api.functions ?? []).map(({ name, signature, description }) => (
      <React.Fragment key={name}>
        <Subheading>{name}()</Subheading>
        {signature && <p><code>{signature}</code></p>}
        {description && <Markdown>{description}</Markdown>}
      </React.Fragment>
    ))}
    {Object.entries(api.components).map(([name, { props, events = [], slots = [], inherits }]) => {
      const models = side === 'vue' ? events.filter((event) => event.startsWith('update:')).map((event) => (event === 'update:modelValue' ? 'v-model' : `v-model:${kebab(event.slice(7))}`)) : []
      const heard = events.filter((event) => !event.startsWith('update:')).map((event) => `@${kebab(event)}`)
      const current = props.filter((prop) => !prop.legacy)
      return (
        <React.Fragment key={name}>
          <Subheading>{name}</Subheading>
          {current.length > 0 && <Table head={['Propriedade', 'Valores ou tipo', 'Padrão', 'O que faz']} rows={current.map((prop) => [
            <code>{side === 'vue' ? kebab(prop.name) : prop.name}</code>,
            prop.values ? names(prop.values.map(String)) : prop.type && <code>{prop.type}</code>,
            prop.required ? 'obrigatória' : prop.default === undefined || prop.default === '' || prop.default === null ? '' : <code>{String(prop.default)}</code>,
            <Markdown>{prop.deprecated ? `**Descontinuada:** ${prop.deprecated}` : prop.description ?? ''}</Markdown>,
          ])} />}
          {models.length > 0 && <p>Ligação: {names(models)}.</p>}
          {heard.length > 0 && <p>Eventos: {names(heard)}.</p>}
          {slots.length > 0 && <p>Slots: {names(slots.map((slot) => `#${slot}`))}.</p>}
          {inherits && <p>Aceita também os atributos do elemento ou da peça de comportamento por baixo.</p>}
          {!current.length && !models.length && !heard.length && !slots.length && !inherits && <p>Sem propriedade própria.</p>}
        </React.Fragment>
      )
    })}
  </>
)

export const DocsPage = () => {
  const { preparedMeta } = useOf('meta')
  const { title, tags, parameters: { docs = {} } } = preparedMeta
  const places = title.split('/')
  const name = places.pop()
  const status = Object.keys(STATUS).find((tag) => tags?.includes(tag))
  const piece = pieces.find(({ id }) => id === preparedMeta.id)
  const guide = docs.guide ?? (piece && guideOf(piece))
  const example = exampleOf(name)?.[tech]
  // O pacote do React diz, no resumo, que o guia está na página do Vue. Não está mais: aqui ele vem junto
  const description = docs.description?.component?.replace(/ A forma de usar e o guia ficam na página do componente em Vue; aqui, a versão React\.$/, '')
  return (
    <>
      <p className="sb-unstyled mb-1 flex flex-wrap items-center gap-2 text-sm font-medium">
        <span className="text-doc-accent">{[...places, tech].join(' · ')}</span>
        {status && <span className="rounded border border-doc-strong px-1.5 text-xs font-normal text-doc-muted">{STATUS[status].label}</span>}
      </p>
      <Title />
      <Subtitle />
      {description && <Markdown>{description}</Markdown>}
      {status && status !== 'stable' && <p><strong>{STATUS[status].label}.</strong> {STATUS[status].hint}</p>}
      {piece && <Import api={piece[side]} />}
      {guide && <Guide guide={guide} />}
      {piece?.customization === 'theme+recipes' && <p>Cores, cantos e fontes mudam pelo tema. A forma de cada parte muda por receita, um recurso <strong>experimental</strong>: está no npm, e pode mudar em qualquer versão.</p>}
      {preparedMeta.component && <Heading>Experimente</Heading>}
      <Primary />
      {preparedMeta.component && <Controls />}
      {example && (
        <>
          <Heading>Exemplo completo</Heading>
          <p>{piece?.testedOutside ? `Para copiar. Este código foi compilado e usado pelo teclado num projeto de fora, com a versão ${piece.evidence.versions[side]}.${piece[side].availability.version === piece.evidence.versions[side] ? '' : ` No npm está a ${piece[side].availability.version}.`}` : 'Para copiar. Este código ainda não tem execução registrada num projeto de fora.'}</p>
          <Source code={example.code} language={example.language} />
        </>
      )}
      <Stories title="Exemplos" />
      {piece && <Api api={piece[side]} />}
    </>
  )
}
