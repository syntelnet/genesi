// Página de cada componente (autodocs), em português e com a camada acima do nome
import React, { useEffect, useState } from 'react'
import { Controls, Description, DocsContainer, Heading, Markdown, Primary, Source, Stories, Subtitle, Title, useOf } from '@storybook/addon-docs/blocks'
import { addons } from 'storybook/preview-api'
import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events'
import { ANATOMY } from '@syntelnet/recipes/experimental-check'
import { exampleOf } from '../src/docs/examples.js'
import { stateList, writeProps } from '../src/docs/guide.js'
import { syntel, syntelDark } from './theme.js'

// Moldura das páginas: segue o tema escolhido na barra (claro ou escuro), também na tabela de propriedades
export const ThemedDocsContainer = ({ children, context }) => {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  useEffect(() => {
    const channel = addons.getChannel()
    const apply = ({ globals }) => setDark(globals?.theme === 'dark')
    channel.on(SET_GLOBALS, apply)
    channel.on(GLOBALS_UPDATED, apply)
    return () => {
      channel.off(SET_GLOBALS, apply)
      channel.off(GLOBALS_UPDATED, apply)
    }
  }, [])
  return <DocsContainer context={context} theme={dark ? syntelDark : syntel}>{children}</DocsContainer>
}

// Situação de cada componente (tags da história): a mesma do menu
export const STATUS = {
  stable: { label: 'Estável', hint: 'Pode usar; muda só com aviso.' },
  preview: { label: 'Prévia', hint: 'Pode usar; a interface ainda pode mudar entre versões menores.' },
  deprecated: { label: 'Descontinuado', hint: 'Vai sair; a descrição diz o que usar no lugar.' },
}

const Table = ({ head, rows }) => (
  <table>
    <thead><tr>{head.map((title) => <th key={title}>{title}</th>)}</tr></thead>
    <tbody>{rows.map((row, at) => <tr key={at}>{row.map((cell, index) => <td key={index}>{cell}</td>)}</tr>)}</tbody>
  </table>
)

// Guia antes dos exemplos (parameters.docs.guide): quando usar, quando não, teclado e textos. Nas peças que leem receitas, também as
// partes, como cada escolha do desenho se escreve e o que não se personaliza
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
        <Table head={['No desenho', 'Vue', 'React']} rows={guide.choices.map(([label, props, owner]) => [label, ...['vue', 'react'].map((side) => <code>{owner && `${owner} `}{writeProps(props, side)}</code>)])} />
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

// A mesma página no outro framework. As histórias React entram na documentação do Vue como o grupo React (ids com
// react_); a documentação do React, sozinha na porta 6007 durante o desenvolvimento, aponta para a do Vue na 6006
const VUE_DOCS = import.meta.env.DEV ? 'http://localhost:6006/' : '../'
const otherFramework = (framework, id) =>
  framework === 'React'
    ? { href: `${VUE_DOCS}?path=/docs/${id}--visão-geral`, label: 'Guia de uso e versão Vue' }
    : { href: `./?path=/docs/react_${id}--visão-geral`, label: 'Versão React' }

export const DocsPage = () => {
  const { preparedMeta } = useOf('meta')
  const other = otherFramework(preparedMeta.parameters?.framework, preparedMeta.id)
  const layer = preparedMeta.title.split('/')[0]
  const status = Object.keys(STATUS).find((tag) => preparedMeta.tags?.includes(tag))
  const guide = preparedMeta.parameters?.docs?.guide
  const example = exampleOf(preparedMeta.title.split('/')[1])?.[preparedMeta.parameters?.framework === 'React' ? 'React' : 'Vue']
  return (
    <>
      <div className="sb-unstyled mb-1 flex items-center gap-2 text-sm font-medium">
        <span className="text-link">{layer}</span>
        {status && (
          <span className="border border-border-strong px-1.5 text-xs font-normal text-muted-foreground" title={STATUS[status].hint}>
            {STATUS[status].label}
          </span>
        )}
        <a href={other.href} target="_top" className="ml-auto font-normal text-link underline-offset-2 hover:underline">
          {other.label} <span aria-hidden="true">→</span>
        </a>
      </div>
      <Title />
      <Subtitle />
      <Description />
      {guide && <Guide guide={guide} />}
      <Primary />
      {example && (
        <>
          <Heading>Exemplo completo</Heading>
          <p>Para copiar. É compilado e usado pelo teclado num projeto instalado, a cada mudança.</p>
          <Source code={example.code} language={example.language} />
        </>
      )}
      {preparedMeta.component && (
        <>
          <Heading>Propriedades</Heading>
          <Controls />
        </>
      )}
      <Stories title="Exemplos" />
    </>
  )
}
