import { describe, expect, it, vi } from 'vitest'
import { render } from '@testing-library/react'
import { CodeSnippet } from '.'

// O pacote de cores carrega sob demanda: espera a faixa sair do estado de carregando
const settle = (container: HTMLElement) =>
  vi.waitFor(() => {
    const caption = container.querySelector('figcaption')
    if (caption) expect(caption.textContent).not.toBe('')
  })

describe('CodeSnippet', () => {
  it('sem language, mostra o texto como está, sem faixa nem cor', async () => {
    const { container } = render(<CodeSnippet code="sk_live_4f8a" label="Chave de acesso" />)
    await settle(container)
    expect(container.querySelector('figcaption')).toBeNull()
    expect(container.querySelector('pre')!.textContent).toBe('sk_live_4f8a')
    expect(container.querySelector('.syntax')).toBeNull()
  })

  it('com language auto, colore e diz a linguagem; a faixa já existe antes da cor', async () => {
    const code = "<script>\n  gtag('config', 'AW-1');\n</script>"
    const { container } = render(<CodeSnippet code={code} label="Código da tag" variant="multi" language="auto" />)
    expect(container.querySelector('figcaption')).not.toBeNull()
    await settle(container)
    await vi.waitFor(() => expect(container.querySelector('figcaption')!.textContent).toBe('HTML'))
    expect(container.querySelector('.syntax .hljs-tag')).not.toBeNull()
    // O texto copiado e lido continua o original
    expect(container.querySelector('pre')!.textContent).toBe(code)
  })

  it('o código vem escapado, nunca como HTML da página', async () => {
    const { container } = render(<CodeSnippet code={'<img src=x onerror="alert(1)">'} label="Código" language="auto" />)
    await settle(container)
    expect(container.querySelector('pre img')).toBeNull()
  })

  it('texto comum com language auto fica sem cor, com a faixa "Texto"', async () => {
    const { container } = render(<CodeSnippet code="37421-52710" label="Código" language="auto" />)
    await settle(container)
    await vi.waitFor(() => expect(container.querySelector('figcaption')!.textContent).toBe('Texto'))
    expect(container.querySelector('.syntax')).toBeNull()
  })
})
