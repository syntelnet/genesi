// Página de cada componente (autodocs), em português e com a camada acima do nome
import React, { useEffect, useState } from 'react'
import { Controls, Description, DocsContainer, Heading, Markdown, Primary, Stories, Subtitle, Title, useOf } from '@storybook/addon-docs/blocks'
import { addons } from 'storybook/preview-api'
import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events'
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

// Guia antes dos exemplos (parameters.docs.guide): quando usar, quando não, teclado e textos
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

export const DocsPage = () => {
  const { preparedMeta } = useOf('meta')
  const layer = preparedMeta.title.split('/')[0]
  const status = Object.keys(STATUS).find((tag) => preparedMeta.tags?.includes(tag))
  const guide = preparedMeta.parameters?.docs?.guide
  return (
    <>
      <div className="sb-unstyled mb-1 flex items-center gap-2 text-sm font-medium">
        <span className="text-link">{layer}</span>
        {status && (
          <span className="border border-border-strong px-1.5 text-xs font-normal text-muted-foreground" title={STATUS[status].hint}>
            {STATUS[status].label}
          </span>
        )}
      </div>
      <Title />
      <Subtitle />
      <Description />
      {guide && <Guide guide={guide} />}
      <Primary />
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
