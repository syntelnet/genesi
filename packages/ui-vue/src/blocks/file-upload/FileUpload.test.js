import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import FileUpload from './FileUpload.vue'

// Arquivo do tamanho pedido, sem gastar memória com o conteúdo
const file = (name, type, bytes = 1024) => {
  const made = new File(['x'], name, { type })
  Object.defineProperty(made, 'size', { value: bytes })
  return made
}
const MB = 1024 * 1024

// Como na tela de Categorias: os mesmos tipos e limite que o servidor aceita (jpg, jpeg, png, webp; 2048 KB)
const category = (props = {}) =>
  mount(FileUpload, {
    props: { accept: 'image/jpeg,image/png,image/webp', acceptLabel: 'JPG, PNG ou WebP', maxSize: 2, id: 'imagem', ...props },
  })

const choose = async (wrapper, ...files) => {
  const input = wrapper.find('input[type=file]')
  Object.defineProperty(input.element, 'files', { value: files, configurable: true })
  await input.trigger('change')
}

describe('FileUpload', () => {
  it('aceita os tipos da categoria e entrega o arquivo', async () => {
    for (const [name, type] of [['foto.jpg', 'image/jpeg'], ['foto.png', 'image/png'], ['foto.webp', 'image/webp']]) {
      const wrapper = category()
      const chosen = file(name, type)
      await choose(wrapper, chosen)
      expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([chosen])
      expect(wrapper.find('[role=alert]').exists()).toBe(false)
    }
  })

  it('recusa outro tipo antes de enviar, dizendo quais servem', async () => {
    for (const [name, type] of [['animacao.gif', 'image/gif'], ['foto.heic', 'image/heic'], ['contrato.pdf', 'application/pdf'], ['sem-tipo.jpg', '']]) {
      const wrapper = category()
      await choose(wrapper, file(name, type))
      expect(wrapper.emitted('update:modelValue')).toBeUndefined()
      expect(wrapper.find('[role=alert]').text()).toBe(`"${name}" não é um tipo aceito. Envie JPG, PNG ou WebP.`)
    }
  })

  it('aceita até 2 MB exatos, o mesmo limite do servidor (max:2048 KB), e recusa um byte a mais', async () => {
    const exact = category()
    await choose(exact, file('no-limite.png', 'image/png', 2 * MB))
    expect(exact.emitted('update:modelValue')).toHaveLength(1)

    const over = category()
    await choose(over, file('grande.png', 'image/png', 2 * MB + 1))
    expect(over.emitted('update:modelValue')).toBeUndefined()
    expect(over.find('[role=alert]').text()).toBe('"grande.png" tem 2 MB. O limite é 2 MB.')

    const huge = category()
    await choose(huge, file('enorme.png', 'image/png', 5.5 * MB))
    expect(huge.find('[role=alert]').text()).toContain('tem 5,5 MB')
  })

  it('aceita por extensão quando a regra é ".pdf"', async () => {
    const wrapper = mount(FileUpload, { props: { accept: '.pdf,.xlsx' } })
    await choose(wrapper, file('PLANILHA.XLSX', ''))
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
  })

  it('mostra o arquivo escolhido, pronto para enviar, e tira com o X', async () => {
    const chosen = file('pet.png', 'image/png', 14 * 1024)
    const wrapper = category({ modelValue: chosen })
    expect(wrapper.text()).toContain('pet.png')
    expect(wrapper.text()).toContain('14 KB · pronto para enviar')
    expect(wrapper.find('img').attributes('src')).toMatch(/^blob:/)
    await wrapper.find('button[aria-label="Remover pet.png"]').trigger('click')
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([null])
  })

  it('mostra o salvo com Trocar; com removable, Remover avisa a tela', async () => {
    const saved = 'https://arquivos.exemplo/categories/pet-shop.png?assinatura=1'
    const fixed = category({ current: saved })
    expect(fixed.text()).toContain('pet-shop.png')
    expect(fixed.text()).toContain('Arquivo atual')
    // Além de ampliar a imagem, só Trocar: sem removable, o salvo não sai sem outro no lugar
    expect(fixed.findAll('button').map((b) => b.text()).filter((text) => ['Trocar', 'Remover'].includes(text))).toEqual(['Trocar'])

    const removable = category({ current: saved, removable: true })
    const remove = removable.findAll('button').find((b) => b.text() === 'Remover')
    await remove.trigger('click')
    expect(removable.emitted('removeCurrent')).toHaveLength(1)
    // Quem decide esconder o salvo é a tela (current = null); a peça não apaga nada sozinha
    expect(removable.emitted('update:modelValue')).toBeUndefined()
  })

  it('mostra a miniatura do salvo também com link temporário do armazenamento', () => {
    const url = 'http://localhost:9000/arquivos/capas/abc.webp?X-Amz-Expires=3600&X-Amz-Signature=f00'
    const wrapper = category({ current: { name: 'Imagem atual', url } })
    expect(wrapper.findAll('img').map((img) => img.attributes('src'))).toContain(url)
  })

  it('a imagem salva amplia no Lightbox; outro arquivo segue como link', async () => {
    const wrapper = mount(FileUpload, { attachTo: document.body, props: { current: { name: 'Imagem atual', url: '/img/a.png?X-Amz-Signature=1' } } })
    await wrapper.find('button[aria-label="Ampliar Imagem atual"]').trigger('click')
    await new Promise((resolve) => setTimeout(resolve))
    expect(document.querySelector('[role=dialog]')?.textContent).toContain('Arquivo atual')
    wrapper.unmount()
    document.body.innerHTML = ''

    const pdf = category({ current: { name: 'contrato.pdf', url: '/docs/contrato.pdf' } })
    expect(pdf.find('a[href="/docs/contrato.pdf"]').attributes('target')).toBe('_blank')
    expect(pdf.find('button[aria-label^="Ampliar"]').exists()).toBe(false)
  })

  it('o arquivo novo toma o lugar do salvo na lista', () => {
    const wrapper = category({ current: '/img/antiga.png', modelValue: file('nova.png', 'image/png') })
    expect(wrapper.text()).toContain('nova.png')
    expect(wrapper.text()).not.toContain('Arquivo atual')
  })

  it('liga o erro do servidor ao campo e mostra a barra durante o envio', () => {
    const wrapper = category({ modelValue: file('pet.png', 'image/png'), progress: 40, 'aria-invalid': 'true', 'aria-describedby': 'imagem-help' })
    const input = wrapper.find('input[type=file]')
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('aria-describedby')).toBe('imagem-help imagem-hint')
    expect(wrapper.find('#imagem-hint').text()).toBe('JPG, PNG ou WebP, até 2 MB')
    expect(wrapper.find('[role=progressbar]').attributes('aria-valuenow')).toBe('40')
  })

  it('arrastar e soltar passa pela mesma conferência', async () => {
    const wrapper = category()
    await wrapper.find('label').trigger('drop', { dataTransfer: { files: [file('foto.gif', 'image/gif')] } })
    expect(wrapper.find('[role=alert]').exists()).toBe(true)
    await wrapper.find('label').trigger('drop', { dataTransfer: { files: [file('foto.png', 'image/png')] } })
    expect(wrapper.emitted('update:modelValue')).toHaveLength(1)
    expect(wrapper.find('[role=alert]').exists()).toBe(false)
  })

  it('desativado não recebe arquivo solto', async () => {
    const wrapper = category({ disabled: true })
    await wrapper.find('label').trigger('drop', { dataTransfer: { files: [file('foto.png', 'image/png')] } })
    expect(wrapper.emitted('update:modelValue')).toBeUndefined()
    expect(wrapper.find('input[type=file]').attributes('disabled')).toBeDefined()
  })

  it('com uma imagem salva, a área de arrastar dá lugar à linha dela, que também aceita o arquivo arrastado', async () => {
    const wrapper = category({ current: { name: 'Logo atual', url: '/logo.png' } })
    expect(wrapper.find('label').isVisible()).toBe(false)
    expect(wrapper.text()).toContain('Trocar')

    const chosen = file('nova.png', 'image/png')
    await wrapper.find('ul').trigger('drop', { dataTransfer: { files: [chosen] } })
    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual([chosen])

    // Sem nada salvo, a área continua
    expect(category().find('label').isVisible()).toBe(true)
  })
})
