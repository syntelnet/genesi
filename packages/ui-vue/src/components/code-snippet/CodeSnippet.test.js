import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'
import CodeSnippet from './CodeSnippet.vue'

// O pacote de cores carrega sob demanda: espera a faixa sair do estado de carregando
const settle = (wrapper) =>
  vi.waitFor(async () => {
    await flushPromises()
    if (wrapper.find('figcaption').exists()) expect(wrapper.find('figcaption').text()).not.toBe('')
  })

describe('CodeSnippet', () => {
  it('sem language, mostra o texto como está, sem faixa nem cor', async () => {
    const wrapper = mount(CodeSnippet, { props: { code: 'sk_live_4f8a', label: 'Chave de acesso' } })
    await settle(wrapper)
    expect(wrapper.find('figcaption').exists()).toBe(false)
    expect(wrapper.find('pre').text()).toBe('sk_live_4f8a')
    expect(wrapper.find('.syntax').exists()).toBe(false)
  })

  it('com language auto, colore e diz a linguagem; a faixa já existe antes da cor', async () => {
    const code = '<script>\n  gtag(\'config\', \'AW-1\');\n</script>'
    const wrapper = mount(CodeSnippet, { props: { code, label: 'Código da tag', variant: 'multi', language: 'auto' } })
    expect(wrapper.find('figcaption').exists()).toBe(true)
    await settle(wrapper)
    expect(wrapper.find('figcaption').text()).toBe('HTML')
    expect(wrapper.find('.syntax .hljs-tag').exists()).toBe(true)
    // O texto copiado e lido continua o original
    expect(wrapper.find('pre').text()).toBe(code)
  })

  it('o código vem escapado, nunca como HTML da página', async () => {
    const wrapper = mount(CodeSnippet, { props: { code: '<img src=x onerror="alert(1)">', label: 'Código', language: 'auto' } })
    await settle(wrapper)
    expect(wrapper.find('pre img').exists()).toBe(false)
  })

  it('texto comum com language auto fica sem cor, com a faixa "Texto"', async () => {
    const wrapper = mount(CodeSnippet, { props: { code: '37421-52710', label: 'Código', language: 'auto' } })
    await settle(wrapper)
    expect(wrapper.find('figcaption').text()).toBe('Texto')
    expect(wrapper.find('.syntax').exists()).toBe(false)
  })
})
