import { afterEach, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { RichTextEditor } from './index.js'

afterEach(() => vi.restoreAllMocks())

// No Safari, o editor recebe o foco no meio do comando, e o primeiro clique na barra se perdia
it('formata no primeiro clique, no Safari, com o texto terminando em lista', async () => {
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15')
  const wrapper = mount(RichTextEditor, { props: { modelValue: '<p>Um</p><ul><li><p>Dois</p></li></ul>' }, attachTo: document.body })
  await flushPromises()
  await wrapper.get('button[aria-label="Título"]').trigger('click')
  await flushPromises()
  expect(wrapper.emitted('update:modelValue')?.at(-1)[0]).toContain('<h2>Um</h2>')
  wrapper.unmount()
})
