import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { Surface } from '.'
import { Container } from '../container'

const root = (element: React.ReactElement) => render(element).container.firstElementChild as HTMLElement
const classes = (element: React.ReactElement) => [...root(element).classList]

describe('Surface', () => {
  it('sólida, usa a cor da camada e o ajuste dos campos', () => {
    expect(classes(<Surface />)).toEqual(expect.arrayContaining(['bg-background', 'text-foreground']))
    expect(classes(<Surface tone="layer" />)).toEqual(expect.arrayContaining(['bg-layer', 'on-layer']))
    expect(classes(<Surface tone="card" bordered />)).toEqual(expect.arrayContaining(['bg-card', 'on-card', 'border']))
  })

  it('de vidro, troca o fundo pelo material e pega o tom da camada', () => {
    const glass = root(<Surface material="frosted" tone="layer" as="nav" />)
    expect(glass.tagName).toBe('NAV')
    expect(glass.classList).toContain('material-frosted')
    expect(glass.classList).not.toContain('bg-layer')
    expect(glass.getAttribute('style')).toContain('--glass: var(--layer)')
    expect(glass.getAttribute('style')).toContain('--glass-lift: 0.06')
    expect(glass.getAttribute('data-material')).toBe('frosted')
    // No fundo do tema, o tom já é o do token
    expect(root(<Surface material="frosted" />).getAttribute('style')).toBeNull()
  })
})

describe('Container', () => {
  it('centra o conteúdo com a margem lateral e a largura do tamanho', () => {
    expect(classes(<Container>Texto</Container>)).toEqual(expect.arrayContaining(['mx-auto', 'max-w-7xl', 'px-4']))
    expect(classes(<Container size="narrow" as="main" />)).toContain('max-w-3xl')
    expect(root(<Container as="main" />).tagName).toBe('MAIN')
  })
})
