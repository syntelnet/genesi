import { describe, expect, it } from 'vitest'
import { render } from '@testing-library/react'
import { ContentSection } from '.'
import { Hero } from '../hero'

describe('ContentSection', () => {
  it('é uma seção com nome vindo do título, no nível pedido', () => {
    const { container } = render(<ContentSection title="Como ajudamos" eyebrow="Método" headingLevel={3}><p>Conteúdo</p></ContentSection>)
    const section = container.firstElementChild!
    const title = container.querySelector('h3')!
    expect(section.tagName).toBe('SECTION')
    expect(section.getAttribute('aria-labelledby')).toBe(title.id)
    expect(container.textContent).toContain('Método')
  })

  it('a faixa cinza ajusta os campos, e o centro alinha a chamada para ação', () => {
    const { container } = render(<ContentSection title="Próximo passo" tone="layer" align="center" />)
    expect([...container.firstElementChild!.classList]).toEqual(expect.arrayContaining(['bg-layer', 'on-layer']))
    expect(container.querySelector('header')!.classList).toContain('text-center')
  })
})

describe('Hero', () => {
  it('tem o único h1 da página, com chamada, explicação e ações', () => {
    const { container } = render(<Hero title="Software sob medida" eyebrow="Engenharia" description="Do diagnóstico à produção." actions={<button>Fale conosco</button>} />)
    expect(container.querySelectorAll('h1')).toHaveLength(1)
    expect(container.querySelector('h1')!.textContent).toBe('Software sob medida')
    expect(container.textContent).toContain('Do diagnóstico à produção.')
    expect(container.querySelector('button')).not.toBeNull()
  })

  it('com mídia ao fundo, a mídia e a película ficam fora do leitor de tela', () => {
    const { container } = render(<Hero title="Biblioteca" background={<img src="a.webp" alt="" />} />)
    expect(container.querySelectorAll('[aria-hidden="true"]').length).toBeGreaterThanOrEqual(2)
    expect(container.querySelector('[aria-hidden="true"] img')).not.toBeNull()
  })
})
