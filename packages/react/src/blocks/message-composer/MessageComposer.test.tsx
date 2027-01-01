import { describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render } from '@testing-library/react'
import { MessageComposer } from '.'

// Limites de exemplo, como um projeto passaria (o servidor confere os mesmos)
const MESSAGE_MAX = 5000
const ATTACHMENT = { accept: '.pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.zip,.rar', acceptLabel: 'PDF, Word, imagem, ZIP ou RAR', maxSize: 10 }
const MB = 1024 * 1024

const file = (name: string, type: string, bytes = 1024) => {
  const made = new File(['x'], name, { type })
  Object.defineProperty(made, 'size', { value: bytes })
  return made
}

type Props = Partial<React.ComponentProps<typeof MessageComposer>>
const reply = (props: Props = {}) => {
  const handlers = { onAttachmentChange: vi.fn(), onSubmit: vi.fn(), onValueChange: vi.fn() }
  const element = (next: Props) => <MessageComposer value="" attachment={null} maxLength={MESSAGE_MAX} {...ATTACHMENT} {...handlers} {...next} />
  const result = render(element(props))
  const alert = () => result.container.querySelector('[role=alert]')!.textContent
  const choose = (chosen: File) => {
    const input = result.container.querySelector<HTMLInputElement>('input[type=file]')!
    Object.defineProperty(input, 'files', { value: [chosen], configurable: true })
    fireEvent.change(input)
  }
  const submit = () => fireEvent.submit(result.container.querySelector('form')!)
  const update = (next: Props) => result.rerender(element({ ...props, ...next }))
  return { ...result, ...handlers, alert, choose, submit, update }
}
// O editor monta o conteúdo depois do primeiro ciclo
const ready = async (container: HTMLElement) => {
  await act(() => new Promise((resolve) => setTimeout(resolve, 0)))
  return container.querySelector('.ProseMirror')!
}

describe('MessageComposer', () => {
  it('entrega o anexo dos tipos que o servidor aceita, mesmo sem o tipo informado pelo navegador', () => {
    for (const name of ['nota.pdf', 'contrato.doc', 'contrato.docx', 'tela.jpg', 'tela.jpeg', 'tela.png', 'tela.gif', 'fotos.zip', 'fotos.rar', 'TELA.PNG']) {
      const composer = reply()
      const chosen = file(name, '')
      composer.choose(chosen)
      expect(composer.onAttachmentChange.mock.calls[0], name).toEqual([chosen])
      composer.unmount()
    }
  })

  it('recusa outro tipo e arquivo acima de 10 MB, dizendo o porquê', () => {
    const composer = reply()
    composer.choose(file('planilha.xlsx', ''))
    expect(composer.alert()).toContain('"planilha.xlsx" não é um tipo aceito. Envie PDF, Word, imagem, ZIP ou RAR.')
    composer.choose(file('video.zip', 'application/zip', 10 * MB + 1))
    expect(composer.alert()).toContain('O limite é 10 MB.')
    expect(composer.onAttachmentChange).not.toHaveBeenCalled()
  })

  it('separa o limite do anexo e o atalho, na ajuda', () => {
    expect(reply().container.querySelector('[id$=-hint]')!.textContent).toMatch(/10 MB\. \S/)
  })

  it('não envia mensagem vazia (nem só com espaços e marcas); Ctrl + Enter envia sem quebrar a linha', async () => {
    const composer = reply({ value: '<p>   </p>' })
    await ready(composer.container)
    composer.submit()
    expect(composer.onSubmit).not.toHaveBeenCalled()
    expect(composer.alert()).toContain('Escreva a mensagem antes de enviar.')

    composer.update({ value: '<p>Obrigado!</p>' })
    const text = await ready(composer.container)
    fireEvent.keyDown(text, { key: 'Enter', ctrlKey: true })
    expect(composer.onSubmit.mock.calls).toEqual([[{ resolve: false }]])
    expect(composer.onValueChange).not.toHaveBeenCalled() // nenhuma quebra de linha entrou no texto
    fireEvent.keyDown(text, { key: 'Enter', metaKey: true }) // ⌘ + Enter, no Mac
    expect(composer.onSubmit).toHaveBeenCalledTimes(2)
  })

  it('conta o texto lido, sem as marcas, e não envia acima do limite do servidor', async () => {
    const composer = reply({ value: `<p><strong>${'a'.repeat(MESSAGE_MAX)}</strong></p>` })
    await ready(composer.container)
    expect(composer.container.textContent).toContain('5.000/5.000')
    composer.submit()
    expect(composer.onSubmit).toHaveBeenCalledTimes(1)

    composer.update({ value: `<p>${'a'.repeat(MESSAGE_MAX + 1)}</p>` })
    await ready(composer.container)
    composer.submit()
    expect(composer.onSubmit).toHaveBeenCalledTimes(1)
    expect(composer.alert()).toContain('A mensagem passou de 5.000 caracteres.')
  })

  it('a barra só tem o que o servidor guarda: negrito, itálico, listas e link', async () => {
    const { container } = reply()
    await ready(container)
    const tools = [...container.querySelectorAll('[role=toolbar] button')].map((button) => button.getAttribute('aria-label'))
    expect(tools).toEqual(['Negrito', 'Itálico', 'Lista', 'Lista numerada', 'Link', 'Desfazer', 'Refazer'])
  })

  it('"Enviar e resolver" aparece só quando pedido e envia com resolve', async () => {
    const plain = reply({ value: '<p>Pronto.</p>' })
    expect([...plain.container.querySelectorAll('button')].some((button) => button.textContent!.includes('Enviar e resolver'))).toBe(false)
    plain.unmount()

    const composer = reply({ value: '<p>Pronto.</p>', resolveLabel: 'Enviar e resolver' })
    await ready(composer.container)
    fireEvent.click([...composer.container.querySelectorAll('button')].find((button) => button.textContent!.includes('Enviar e resolver'))!)
    expect(composer.onSubmit.mock.calls).toEqual([[{ resolve: true }]])
  })

  it('mostra o erro que o servidor devolveu', () => {
    expect(reply({ error: 'O anexo não pôde ser salvo.' }).alert()).toContain('O anexo não pôde ser salvo.')
  })
})
