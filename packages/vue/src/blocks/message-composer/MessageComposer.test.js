import { describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import MessageComposer from './MessageComposer.vue'
// Limites de exemplo, como um projeto passaria (o servidor confere os mesmos)
const MESSAGE_MAX = 5000
const ATTACHMENT = { accept: '.pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.zip,.rar', acceptLabel: 'PDF, Word, imagem, ZIP ou RAR', maxSize: 10 }

const file = (name, type, bytes = 1024) => {
  const made = new File(['x'], name, { type })
  Object.defineProperty(made, 'size', { value: bytes })
  return made
}
const MB = 1024 * 1024

const reply = (props = {}) =>
  mount(MessageComposer, {
    attachTo: document.body,
    props: { modelValue: '', attachment: null, maxLength: MESSAGE_MAX, accept: ATTACHMENT.accept, acceptLabel: ATTACHMENT.acceptLabel, maxSize: ATTACHMENT.maxSize, ...props },
  })
const choose = async (wrapper, chosen) => {
  const input = wrapper.find('input[type=file]')
  Object.defineProperty(input.element, 'files', { value: [chosen], configurable: true })
  await input.trigger('change')
}
// O editor monta o conteúdo depois do primeiro ciclo
const ready = async (wrapper) => {
  await flushPromises()
  return wrapper.find('.ProseMirror')
}

describe('MessageComposer', () => {
  it('entrega o anexo dos tipos que o servidor aceita, mesmo sem o tipo informado pelo navegador', async () => {
    for (const name of ['nota.pdf', 'contrato.doc', 'contrato.docx', 'tela.jpg', 'tela.jpeg', 'tela.png', 'tela.gif', 'fotos.zip', 'fotos.rar', 'TELA.PNG']) {
      const wrapper = reply()
      const chosen = file(name, '')
      await choose(wrapper, chosen)
      expect(wrapper.emitted('update:attachment')?.[0], name).toEqual([chosen])
      wrapper.unmount()
    }
  })

  it('recusa outro tipo e arquivo acima de 10 MB, dizendo o porquê', async () => {
    const wrapper = reply()
    await choose(wrapper, file('planilha.xlsx', ''))
    expect(wrapper.find('[role=alert]').text()).toContain('"planilha.xlsx" não é um tipo aceito. Envie PDF, Word, imagem, ZIP ou RAR.')
    await choose(wrapper, file('video.zip', 'application/zip', 10 * MB + 1))
    expect(wrapper.find('[role=alert]').text()).toContain('O limite é 10 MB.')
    expect(wrapper.emitted('update:attachment')).toBeUndefined()
    wrapper.unmount()
  })

  it('separa o limite do anexo e o atalho, na ajuda', () => {
    const wrapper = reply()
    expect(wrapper.find('[id$=-hint]').text()).toMatch(/10 MB\. \S/)
    wrapper.unmount()
  })

  it('não envia mensagem vazia (nem só com espaços e marcas); Ctrl + Enter envia sem quebrar a linha', async () => {
    const wrapper = reply({ modelValue: '<p>   </p>' })
    await ready(wrapper)
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('submit')).toBeUndefined()
    expect(wrapper.find('[role=alert]').text()).toContain('Escreva a mensagem antes de enviar.')

    await wrapper.setProps({ modelValue: '<p>Obrigado!</p>' })
    const text = await ready(wrapper)
    await text.trigger('keydown', { key: 'Enter', ctrlKey: true })
    expect(wrapper.emitted('submit')).toEqual([[{ resolve: false }]])
    expect(wrapper.emitted('update:modelValue')).toBeUndefined() // nenhuma quebra de linha entrou no texto
    await text.trigger('keydown', { key: 'Enter', metaKey: true }) // ⌘ + Enter, no Mac
    expect(wrapper.emitted('submit')).toHaveLength(2)
    wrapper.unmount()
  })

  it('conta o texto lido, sem as marcas, e não envia acima do limite do servidor', async () => {
    const wrapper = reply({ modelValue: `<p><strong>${'a'.repeat(MESSAGE_MAX)}</strong></p>` })
    await ready(wrapper)
    expect(wrapper.text()).toContain('5.000/5.000')
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('submit')).toHaveLength(1)

    await wrapper.setProps({ modelValue: `<p>${'a'.repeat(MESSAGE_MAX + 1)}</p>` })
    await wrapper.find('form').trigger('submit')
    expect(wrapper.emitted('submit')).toHaveLength(1)
    expect(wrapper.find('[role=alert]').text()).toContain('A mensagem passou de 5.000 caracteres.')
    wrapper.unmount()
  })

  it('a barra só tem o que o servidor guarda: negrito, itálico, listas e link', async () => {
    const wrapper = reply()
    await ready(wrapper)
    const tools = wrapper.findAll('[role=toolbar] button').map((button) => button.attributes('aria-label'))
    expect(tools).toEqual(['Negrito', 'Itálico', 'Lista', 'Lista numerada', 'Link', 'Desfazer', 'Refazer'])
    wrapper.unmount()
  })

  it('"Enviar e resolver" aparece só quando pedido e envia com resolve', async () => {
    const plain = reply({ modelValue: '<p>Pronto.</p>' })
    expect(plain.findAll('button').some((button) => button.text().includes('Enviar e resolver'))).toBe(false)
    plain.unmount()

    const wrapper = reply({ modelValue: '<p>Pronto.</p>', resolveLabel: 'Enviar e resolver' })
    await ready(wrapper)
    await wrapper.findAll('button').find((button) => button.text().includes('Enviar e resolver')).trigger('click')
    expect(wrapper.emitted('submit')).toEqual([[{ resolve: true }]])
    wrapper.unmount()
  })

  it('mostra o erro que o servidor devolveu', async () => {
    const wrapper = reply({ error: 'O anexo não pôde ser salvo.' })
    expect(wrapper.find('[role=alert]').text()).toContain('O anexo não pôde ser salvo.')
    wrapper.unmount()
  })
})
