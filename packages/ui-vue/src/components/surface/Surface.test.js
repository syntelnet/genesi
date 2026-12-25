import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import Surface from './Surface.vue'
import Container from '../container/Container.vue'

describe('Surface', () => {
  it('sólida, usa a cor da camada e o ajuste dos campos', () => {
    expect(mount(Surface).classes()).toEqual(expect.arrayContaining(['bg-background', 'text-foreground']))
    expect(mount(Surface, { props: { tone: 'layer' } }).classes()).toEqual(expect.arrayContaining(['bg-layer', 'on-layer']))
    expect(mount(Surface, { props: { tone: 'card', bordered: true } }).classes()).toEqual(expect.arrayContaining(['bg-card', 'on-card', 'border']))
  })

  it('de vidro, troca o fundo pelo material e pega o tom da camada', () => {
    const glass = mount(Surface, { props: { material: 'frosted', tone: 'layer', as: 'nav' } })
    expect(glass.element.tagName).toBe('NAV')
    expect(glass.classes()).toContain('material-frosted')
    expect(glass.classes()).not.toContain('bg-layer')
    expect(glass.attributes('style')).toContain('--glass: var(--layer)')
    expect(glass.attributes('style')).toContain('--glass-lift: 0.06')
    expect(glass.attributes('data-material')).toBe('frosted')
    // No fundo do tema, o tom já é o do token
    expect(mount(Surface, { props: { material: 'frosted' } }).attributes('style')).toBeUndefined()
  })
})

describe('Container', () => {
  it('centra o conteúdo com a margem lateral e a largura do tamanho', () => {
    const box = mount(Container, { slots: { default: 'Texto' } })
    expect(box.classes()).toEqual(expect.arrayContaining(['mx-auto', 'max-w-7xl', 'px-4']))
    expect(mount(Container, { props: { size: 'narrow', as: 'main' } }).classes()).toContain('max-w-3xl')
    expect(mount(Container, { props: { as: 'main' } }).element.tagName).toBe('MAIN')
  })
})
