// Nomes antigos: dão o mesmo resultado do nome novo, com um aviso no console, até a versão de saída ser anunciada.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { Button } from '../src/components/button'
import { Input } from '../src/components/input'
import { ProgressBar } from '../src/components/progress-bar'
import { FormField } from '../src/blocks/form-field'
import { Metric } from '../src/blocks/metric'
import { Hero } from '../src/blocks/hero'
import { ContentSection } from '../src/blocks/content-section'
import { Identity } from '../src/blocks/identity'
import { Notice } from '../src/blocks/notice'
import { StatusIndicator } from '../src/blocks/status-indicator'
import { Section } from '../src/blocks/section'
import { PageHeader } from '../src/blocks/page-header'
import { Attachment } from '../src/blocks/attachment'
import { Pagination } from '../src/blocks/pagination'
import { ConfirmDialog } from '../src/blocks/confirm-dialog'
import { FieldGroup } from '../src/blocks/field-group'
import { FormActions } from '../src/blocks/form-actions'
import { FormDialog } from '../src/blocks/form-dialog'
import { MessageComposer } from '../src/blocks/message-composer'
import { SwitchField } from '../src/blocks/switch-field'
import { DialogFooter, DialogHeader } from '../src/components/dialog'
import { warnDeprecated } from '../src/lib/deprecate.js'

const html = (component, props, slots) => {
  const wrapper = mount(component, { props, slots, attachTo: document.body })
  const result = wrapper.html()
  wrapper.unmount()
  return result
}
const field = { default: '<input />' }

// [componente, props antigas, props novas, slots]
const CASES = [
  ['Button size="icon"', Button, { size: 'icon' }, { size: 'md', iconOnly: true }],
  ['Button size="default"', Button, { size: 'default' }, { size: 'md' }],
  ['Input size="default"', Input, { size: 'default' }, { size: 'md' }],
  ['ProgressBar helper', ProgressBar, { label: 'Enviando', value: 10, helper: '1 de 10' }, { label: 'Enviando', value: 10, description: '1 de 10' }],
  ['FormField hint', FormField, { label: 'Nome', hint: 'Como aparece' }, { label: 'Nome', description: 'Como aparece' }, field],
  ['Metric hint', Metric, { label: 'Ativas', value: 3, hint: 'no mês' }, { label: 'Ativas', value: 3, description: 'no mês' }],
  ['Hero as', Hero, { title: 'Abertura', as: 'h2' }, { title: 'Abertura', headingLevel: 2 }],
  ['ContentSection heading', ContentSection, { title: 'Parte', heading: 'h3' }, { title: 'Parte', headingLevel: 3 }],
  ['Identity kind', Identity, { name: 'Unidade', kind: 'org' }, { name: 'Unidade', variant: 'org' }],
  ['Notice kind', Notice, { kind: 'error', title: 'Falhou' }, { status: 'error', title: 'Falhou' }],
  ['StatusIndicator kind', StatusIndicator, { kind: 'success' }, { status: 'success' }],
  ['Section boxed', Section, { title: 'Dados', boxed: true }, { title: 'Dados', bordered: true }],
  ['Section plain', Section, { title: 'Dados', plain: true }, { title: 'Dados', divider: false }],
  ['PageHeader plain', PageHeader, { plain: true }, { divider: false }],
  ['Attachment large', Attachment, { name: 'foto.png', url: '/foto.png', large: true }, { name: 'foto.png', url: '/foto.png', thumbnailSize: 'lg' }],
  ['Pagination current', Pagination, { current: 2, last: 5, perPage: 10, total: 50 }, { page: 2, last: 5, perPage: 10, total: 50 }],
  ['FieldGroup hint', FieldGroup, { legend: 'Contato', hint: 'Um dos dois' }, { legend: 'Contato', description: 'Um dos dois' }, field],
  ['FormActions processing', FormActions, { dirty: true, processing: true }, { dirty: true, loading: true }],
  ['MessageComposer processing', MessageComposer, { processing: true }, { loading: true }],
  ['SwitchField processing', SwitchField, { label: 'Avisos', processing: true }, { label: 'Avisos', loading: true }],
  ['DialogHeader divided', DialogHeader, { divided: true }, { divider: true }],
  ['DialogFooter divided', DialogFooter, { divided: true }, { divider: true }],
]

describe('nomes antigos', () => {
  afterEach(() => vi.restoreAllMocks())

  it.each(CASES)('%s dá o mesmo resultado do nome novo, com aviso', (_, component, old, current, slots) => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const before = html(component, current, slots)
    expect(warn).not.toHaveBeenCalled()
    expect(html(component, old, slots)).toBe(before)
    expect(warn.mock.calls.flat().join(' ')).toMatch(/\[Genesi\].*descontinuado/)
  })

  it('o aviso diz o que usar e não promete quando sai: a janela está em architecture/deprecations.json', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    warnDeprecated('Peça', 'antigo', 'novo')
    expect(warn.mock.calls.flat().join(' ')).toMatch(/Use "novo"/)
    expect(warn.mock.calls.flat().join(' ')).not.toMatch(/próxima versão/)
  })

  it('ConfirmDialog processing ainda deixa o botão esperando', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = mount(ConfirmDialog, { props: { open: true, title: 'Excluir?', confirmLabel: 'Excluir', processing: true }, attachTo: document.body })
    await flushPromises()
    expect(document.body.querySelector('button[aria-busy="true"]')?.textContent).toContain('Excluir')
    wrapper.unmount()
  })

  it('FormDialog processing ainda segura o envio', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
    const wrapper = mount(FormDialog, { props: { open: true, title: 'Convidar pessoa', processing: true }, attachTo: document.body })
    await flushPromises()
    const submit = document.body.querySelector('[role="dialog"] button[type="submit"]')
    submit.click()
    expect([submit.getAttribute('aria-disabled'), submit.textContent.trim(), wrapper.emitted('submit')]).toEqual(['true', 'Enviando…', undefined])
    expect(warn.mock.calls.flat().join(' ')).toMatch(/FormDialog.*"processing" foi descontinuado/)
    wrapper.unmount()
  })

  it('todo nome trocado no código tem um caso aqui', () => {
    const src = join(import.meta.dirname, '../src')
    const code = readdirSync(src, { recursive: true }).filter((name) => name.endsWith('.vue')).map((name) => readFileSync(join(src, name), 'utf8')).join('\n')
    const renamed = [...code.matchAll(/renamed\(props, '(\w+)', '\w+', '(\w+)'/g)].map(([, old, component]) => `${component} ${old}`)
    const covered = [...CASES.map(([name]) => name), 'ConfirmDialog processing', 'FormDialog processing']
    expect(renamed.length).toBeGreaterThan(15)
    expect(renamed.filter((name) => !covered.includes(name))).toEqual([])
  })

  it('Pagination avisa a página nova pelos dois eventos', async () => {
    const wrapper = mount(Pagination, { props: { page: 2, last: 5, perPage: 10, total: 50 } })
    await wrapper.find('[aria-label="Próxima página"]').trigger('click')
    expect(wrapper.emitted('update:page')).toEqual([[3]])
    expect(wrapper.emitted('go')).toEqual([[3]])
  })
})
