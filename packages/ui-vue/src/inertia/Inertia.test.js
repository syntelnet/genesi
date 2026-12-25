import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { effectScope, nextTick, reactive } from 'vue'

// O Inertia simulado: o router guarda as visitas e os ouvintes; a página é um objeto que o teste muda
const page = reactive({ url: '/projetos', props: {} })
const listeners = {}
const router = {
  get: vi.fn(),
  visit: vi.fn(),
  cancelAll: vi.fn(),
  remember: vi.fn(),
  on: vi.fn((name, callback) => {
    listeners[name] = callback
    return () => delete listeners[name]
  }),
}
vi.mock('@inertiajs/vue3', () => ({ router, usePage: () => page, Link: { name: 'Link' }, InfiniteScroll: { render: () => null } }))
const toast = vi.fn()
vi.mock('../components/toast', () => ({ toast: (...args) => toast(...args) }))

const { NewPasswordForm, inertiaNavigation, showFlashAsToast, useExpiredRetry, useServerList } = await import('.')
const { enterToNext, requireFields } = await import('../lib/form.js')

beforeEach(() => {
  vi.useFakeTimers()
  router.get.mockClear()
  toast.mockClear()
  page.props = {}
})
afterEach(() => vi.useRealTimers())

describe('useServerList', () => {
  const start = (applied = {}) => {
    const scope = effectScope()
    const list = scope.run(() => useServerList({ url: '/projetos', defaults: { search: '', status: 'all' }, applied: () => applied, list: 'projects', only: ['counts'] }))
    return { list, scope }
  }

  it('digitar espera a pausa e só manda o que foge do padrão, sem os espaços das pontas', async () => {
    const { list } = start()
    list.filters.search = ' acme '
    await nextTick()
    expect(list.loading.value).toBe(true)
    expect(router.get).not.toHaveBeenCalled()
    vi.advanceTimersByTime(300)
    expect(router.get).toHaveBeenCalledWith('/projetos', { search: 'acme' }, expect.objectContaining({ only: ['projects', 'counts'], reset: ['projects'], replace: true }))
  })

  it('ordenar vai na hora; a página leva os filtros juntos', () => {
    const { list } = start({ status: 'late' })
    list.sortBy({ id: 'name', direction: 'desc' })
    expect(router.get).toHaveBeenLastCalledWith('/projetos', { status: 'late', sort: 'name', direction: 'desc' }, expect.anything())
    list.goToPage(3)
    expect(router.get).toHaveBeenLastCalledWith('/projetos', { status: 'late', sort: 'name', direction: 'desc', page: 3 }, expect.anything())
  })

  it('sem resposta do servidor, a ordem volta e aparece o aviso', () => {
    const { list } = start()
    list.sortBy({ id: 'name', direction: 'asc' })
    router.get.mock.calls.at(-1)[2].onFinish({})
    expect(list.sort.value).toBeNull()
    expect(toast).toHaveBeenCalledWith({ variant: 'destructive', title: 'Não foi possível atualizar a lista. Tente de novo.' })
  })

  it('a resposta recomeça a rolagem (listKey)', () => {
    const { list } = start()
    list.sortBy({ id: 'name', direction: 'asc' })
    router.get.mock.calls.at(-1)[2].onSuccess()
    expect(list.listKey.value).toBe(1)
  })
})

describe('showFlashAsToast', () => {
  it('cada mensagem do servidor vira aviso, uma vez só, nas telas escolhidas', () => {
    showFlashAsToast({ show: (visited) => visited.component !== 'Auth/Login' })
    const flash = { success: 'Projeto salvo', expired: 'A página ficou aberta muito tempo.' }
    listeners.success({ detail: { page: { component: 'Projects/Index', props: { flash } } } })
    listeners.success({ detail: { page: { component: 'Projects/Index', props: { flash } } } })
    expect(toast.mock.calls.map(([options]) => options)).toEqual([
      { variant: 'success', title: 'Projeto salvo' },
      { variant: 'warning', title: 'A página ficou aberta muito tempo.' },
    ])
    listeners.success({ detail: { page: { component: 'Auth/Login', props: { flash: { error: 'Falhou' } } } } })
    expect(toast).toHaveBeenCalledTimes(2)
  })
})

describe('useExpiredRetry', () => {
  it('reenvia uma vez; se expirar de novo, mostra o aviso', () => {
    page.props = { flash: { expired: 'A página ficou aberta muito tempo.' } }
    const expired = useExpiredRetry()
    expect(expired.retry()).toBe(true)
    expect(expired.message.value).toBe('')
    expect(expired.retry()).toBe(false)
    expect(expired.message.value).toBe('A página ficou aberta muito tempo.')
  })
})

describe('inertiaNavigation', () => {
  it('segura só a navegação quando há alteração não salva; o envio passa', () => {
    const stop = inertiaNavigation().beforeLeave(() => false)
    const visit = (method) => {
      const event = { detail: { visit: { method } }, preventDefault: vi.fn() }
      listeners.before(event)
      return event.preventDefault.mock.calls.length
    }
    expect(visit('get')).toBe(1)
    expect(visit('post')).toBe(0)
    stop()
  })
})

describe('formulário', () => {
  it('requireFields marca os vazios; enterToNext passa ao próximo vazio e, completo, envia', async () => {
    const form = { email: 'ana@example.com', password: '', setError: vi.fn() }
    expect(requireFields(form, { email: 'Informe o e-mail.', password: 'Informe a senha.' })).toBe(false)
    expect(form.setError).toHaveBeenCalledWith('password', 'Informe a senha.')

    document.body.innerHTML = '<input id="email"><input id="password">'
    const submit = vi.fn()
    const onEnter = enterToNext(form, ['email', 'password'], submit)
    onEnter({ target: document.getElementById('email'), preventDefault: () => {} })
    await nextTick()
    expect(document.activeElement.id).toBe('password')
    form.password = 'segredo123'
    onEnter({ target: document.getElementById('password'), preventDefault: () => {} })
    expect(submit).toHaveBeenCalled()
  })
})

describe('NewPasswordForm', () => {
  const useForm = (values) =>
    reactive({
      ...values,
      errors: {},
      processing: false,
      post: vi.fn(),
      reset: vi.fn(),
      clearErrors() { this.errors = {} },
      setError(key, message) { this.errors[key] = message },
    })

  it('senhas diferentes não são enviadas', async () => {
    const form = useForm({ email: 'ana@example.com', password: 'segredo123', password_confirmation: 'outra123' })
    const wrapper = mount(NewPasswordForm, { props: { form, action: '/redefinir' } })
    await wrapper.find('form').trigger('submit')
    expect(form.post).not.toHaveBeenCalled()
    expect(form.errors.password_confirmation).toBe('As senhas não são iguais.')
  })

  it('senhas iguais vão para o endereço, e as duas são limpas no fim', async () => {
    const form = useForm({ email: 'ana@example.com', password: 'segredo123', password_confirmation: 'segredo123' })
    const wrapper = mount(NewPasswordForm, { props: { form, action: '/redefinir' } })
    await wrapper.find('form').trigger('submit')
    expect(form.post).toHaveBeenCalledWith('/redefinir', expect.any(Object))
    form.post.mock.calls[0][1].onFinish()
    expect(form.reset).toHaveBeenCalledWith('password', 'password_confirmation')
  })
})
