import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { RichTextEditor } from '.'

afterEach(() => vi.restoreAllMocks())

// No Safari, o editor recebe o foco no meio do comando, e o primeiro clique na barra se perdia
it('formata no primeiro clique, no Safari, com o texto terminando em lista', async () => {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15')
  const change = vi.fn()
  await act(async () => { render(<RichTextEditor value="<p>Um</p><ul><li><p>Dois</p></li></ul>" onValueChange={change} aria-label="Resposta" />) })
  await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Título' })) })
  expect(change.mock.lastCall?.[0]).toContain('<h2>Um</h2>')
})
