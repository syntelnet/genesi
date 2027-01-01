import { describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render } from '@testing-library/react'
import { FileUpload } from '.'

// Arquivo do tamanho pedido, sem gastar memória com o conteúdo
const file = (name: string, type: string, bytes = 1024) => {
  const made = new File(['x'], name, { type })
  Object.defineProperty(made, 'size', { value: bytes })
  return made
}
const MB = 1024 * 1024

type Props = Partial<React.ComponentProps<typeof FileUpload>>
// Como numa tela de categorias: os mesmos tipos e limite que o servidor aceita (jpg, jpeg, png, webp; 2048 KB)
const upload = (props: Props = {}, base: Props = { accept: 'image/jpeg,image/png,image/webp', acceptLabel: 'JPG, PNG ou WebP', maxSize: 2, id: 'imagem' }) => {
  const onValueChange = vi.fn()
  const onRemoveCurrent = vi.fn()
  const result = render(<FileUpload onValueChange={onValueChange} onRemoveCurrent={onRemoveCurrent} {...base} {...props} />)
  const { container } = result
  const choose = (...files: File[]) => {
    const input = container.querySelector<HTMLInputElement>('input[type=file]')!
    Object.defineProperty(input, 'files', { value: files, configurable: true })
    fireEvent.change(input)
  }
  const drop = (target: Element, ...files: File[]) => fireEvent.drop(target, { dataTransfer: { files } })
  const alert = () => container.querySelector('[role=alert]')
  const buttons = () => [...container.querySelectorAll('button')]
  return { ...result, onValueChange, onRemoveCurrent, choose, drop, alert, buttons }
}
const visible = (element: HTMLElement) => !element.closest('[style*="display: none"]') && !element.closest('[hidden]')

describe('FileUpload', () => {
  it('aceita os tipos da categoria e entrega o arquivo', () => {
    for (const [name, type] of [['foto.jpg', 'image/jpeg'], ['foto.png', 'image/png'], ['foto.webp', 'image/webp']]) {
      const field = upload()
      const chosen = file(name, type)
      field.choose(chosen)
      expect(field.onValueChange.mock.calls[0]).toEqual([chosen])
      expect(field.alert()).toBeNull()
      field.unmount()
    }
  })

  it('recusa outro tipo antes de enviar, dizendo quais servem', () => {
    for (const [name, type] of [['animacao.gif', 'image/gif'], ['foto.heic', 'image/heic'], ['contrato.pdf', 'application/pdf'], ['sem-tipo.jpg', '']]) {
      const field = upload()
      field.choose(file(name, type))
      expect(field.onValueChange).not.toHaveBeenCalled()
      expect(field.alert()!.textContent!.trim()).toBe(`"${name}" não é um tipo aceito. Envie JPG, PNG ou WebP.`)
      field.unmount()
    }
  })

  it('aceita até 2 MB exatos, o mesmo limite do servidor (max:2048 KB), e recusa um byte a mais', () => {
    const exact = upload()
    exact.choose(file('no-limite.png', 'image/png', 2 * MB))
    expect(exact.onValueChange).toHaveBeenCalledTimes(1)

    const over = upload()
    over.choose(file('grande.png', 'image/png', 2 * MB + 1))
    expect(over.onValueChange).not.toHaveBeenCalled()
    expect(over.alert()!.textContent!.trim()).toBe('"grande.png" tem 2 MB. O limite é 2 MB.')

    const huge = upload()
    huge.choose(file('enorme.png', 'image/png', 5.5 * MB))
    expect(huge.alert()!.textContent).toContain('tem 5,5 MB')
  })

  it('aceita por extensão quando a regra é ".pdf"', () => {
    const field = upload({}, { accept: '.pdf,.xlsx' })
    field.choose(file('PLANILHA.XLSX', ''))
    expect(field.onValueChange).toHaveBeenCalledTimes(1)
  })

  it('mostra o arquivo escolhido, pronto para enviar, e tira com o X', () => {
    const chosen = file('pet.png', 'image/png', 14 * 1024)
    const field = upload({ value: chosen })
    expect(field.container.textContent).toContain('pet.png')
    expect(field.container.textContent).toContain('14 KB · pronto para enviar')
    expect(field.container.querySelector('img')!.getAttribute('src')).toMatch(/^blob:/)
    fireEvent.click(field.container.querySelector('button[aria-label="Remover pet.png"]')!)
    expect(field.onValueChange.mock.calls[0]).toEqual([null])
  })

  it('mostra o salvo com Trocar; com removable, Remover avisa a tela', () => {
    const saved = 'https://arquivos.exemplo/categories/pet-shop.png?assinatura=1'
    const fixed = upload({ current: saved })
    expect(fixed.container.textContent).toContain('pet-shop.png')
    expect(fixed.container.textContent).toContain('Arquivo atual')
    // Além de ampliar a imagem, só Trocar: sem removable, o salvo não sai sem outro no lugar
    expect(fixed.buttons().map((button) => button.textContent).filter((text) => ['Trocar', 'Remover'].includes(text!))).toEqual(['Trocar'])
    fixed.unmount()

    const removable = upload({ current: saved, removable: true })
    fireEvent.click(removable.buttons().find((button) => button.textContent === 'Remover')!)
    expect(removable.onRemoveCurrent).toHaveBeenCalledOnce()
    // Quem decide esconder o salvo é a tela (current = null); a peça não apaga nada sozinha
    expect(removable.onValueChange).not.toHaveBeenCalled()
  })

  it('mostra a miniatura do salvo também com link temporário do armazenamento', () => {
    const url = 'http://localhost:9000/arquivos/capas/abc.webp?X-Amz-Expires=3600&X-Amz-Signature=f00'
    const { container } = upload({ current: { name: 'Imagem atual', url } })
    expect([...container.querySelectorAll('img')].map((img) => img.getAttribute('src'))).toContain(url)
  })

  it('a imagem salva amplia no Lightbox; outro arquivo segue como link', async () => {
    const image = upload({ current: { name: 'Imagem atual', url: '/img/a.png?X-Amz-Signature=1' } }, {})
    fireEvent.click(image.container.querySelector('button[aria-label="Ampliar Imagem atual"]')!)
    await act(() => new Promise((resolve) => setTimeout(resolve)))
    expect(document.querySelector('[role=dialog]')?.textContent).toContain('Arquivo atual')
    image.unmount()

    const pdf = upload({ current: { name: 'contrato.pdf', url: '/docs/contrato.pdf' } })
    expect(pdf.container.querySelector('a[href="/docs/contrato.pdf"]')!.getAttribute('target')).toBe('_blank')
    expect(pdf.container.querySelector('button[aria-label^="Ampliar"]')).toBeNull()
  })

  it('o arquivo novo toma o lugar do salvo na lista', () => {
    const { container } = upload({ current: '/img/antiga.png', value: file('nova.png', 'image/png') })
    expect(container.textContent).toContain('nova.png')
    expect(container.textContent).not.toContain('Arquivo atual')
  })

  it('liga o erro do servidor ao campo e mostra a barra durante o envio', () => {
    const { container } = upload({ value: file('pet.png', 'image/png'), progress: 40, 'aria-invalid': 'true', 'aria-describedby': 'imagem-help' })
    const input = container.querySelector('input[type=file]')!
    expect(input.getAttribute('aria-invalid')).toBe('true')
    expect(input.getAttribute('aria-describedby')).toBe('imagem-help imagem-hint')
    expect(container.querySelector('#imagem-hint')!.textContent).toBe('JPG, PNG ou WebP, até 2 MB')
    expect(container.querySelector('[role=progressbar]')!.getAttribute('aria-valuenow')).toBe('40')
  })

  it('arrastar e soltar passa pela mesma conferência', () => {
    const field = upload()
    const label = field.container.querySelector('label')!
    field.drop(label, file('foto.gif', 'image/gif'))
    expect(field.alert()).not.toBeNull()
    field.drop(label, file('foto.png', 'image/png'))
    expect(field.onValueChange).toHaveBeenCalledTimes(1)
    expect(field.alert()).toBeNull()
  })

  it('desativado não recebe arquivo solto', () => {
    const field = upload({ disabled: true })
    field.drop(field.container.querySelector('label')!, file('foto.png', 'image/png'))
    expect(field.onValueChange).not.toHaveBeenCalled()
    expect(field.container.querySelector<HTMLInputElement>('input[type=file]')!.disabled).toBe(true)
  })

  it('com uma imagem salva, a área de arrastar dá lugar à linha dela, que também aceita o arquivo arrastado', () => {
    const field = upload({ current: { name: 'Logo atual', url: '/logo.png' } })
    expect(visible(field.container.querySelector('label')!)).toBe(false)
    expect(field.container.textContent).toContain('Trocar')

    const chosen = file('nova.png', 'image/png')
    field.drop(field.container.querySelector('ul')!, chosen)
    expect(field.onValueChange.mock.calls[0]).toEqual([chosen])
    field.unmount()

    // Sem nada salvo, a área continua
    expect(visible(upload().container.querySelector('label')!)).toBe(true)
  })
})
