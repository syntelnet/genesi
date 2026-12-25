import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, renderHook } from '@testing-library/react'

// O Inertia simulado: o router guarda as visitas e os ouvintes; a página é um objeto que o teste muda
const { page, listeners, router, toast } = vi.hoisted(() => {
  const listeners: Record<string, (event: unknown) => void> = {}
  return {
    page: { url: '/projetos', props: {} as Record<string, unknown> },
    listeners,
    toast: vi.fn(),
    router: {
      get: vi.fn(),
      visit: vi.fn(),
      cancelAll: vi.fn(),
      remember: vi.fn(),
      on: vi.fn((name: string, callback: (event: unknown) => void) => {
        listeners[name] = callback
        return () => delete listeners[name]
      }),
    },
  }
})
vi.mock('@inertiajs/react', () => ({ router, usePage: () => page, Link: () => null, InfiniteScroll: () => null }))
vi.mock('../components/toast', () => ({ toast: (...args: unknown[]) => toast(...args) }))

const { NewPasswordForm, inertiaNavigation, showFlashAsToast, useExpiredRetry, useServerList } = await import('.')
const { enterToNext, requireFields } = await import('../lib/form')
type FormState = import('.').NewPasswordFormState

beforeEach(() => {
  vi.useFakeTimers()
  router.get.mockClear()
  toast.mockClear()
  page.props = {}
  return () => vi.useRealTimers()
})

describe('useServerList', () => {
  const start = (applied: Record<string, unknown> = {}) =>
    renderHook(() => useServerList({ url: '/projetos', defaults: { search: '', status: 'all' }, applied, list: 'projects', only: ['counts'] })).result
  const lastOptions = () => router.get.mock.calls.at(-1)![2]

  it('digitar espera a pausa e só manda o que foge do padrão, sem os espaços das pontas', () => {
    const list = start()
    act(() => list.current.setFilter('search', ' acme '))
    expect(list.current.loading).toBe(true)
    expect(router.get).not.toHaveBeenCalled()
    act(() => vi.advanceTimersByTime(300))
    expect(router.get).toHaveBeenCalledWith('/projetos', { search: 'acme' }, expect.objectContaining({ only: ['projects', 'counts'], reset: ['projects'], replace: true }))
  })

  it('ordenar vai na hora; a página leva os filtros juntos', () => {
    const list = start({ status: 'late' })
    act(() => list.current.sortBy({ id: 'name', direction: 'desc' }))
    expect(router.get).toHaveBeenLastCalledWith('/projetos', { status: 'late', sort: 'name', direction: 'desc' }, expect.anything())
    act(() => list.current.goToPage(3))
    expect(router.get).toHaveBeenLastCalledWith('/projetos', { status: 'late', sort: 'name', direction: 'desc', page: 3 }, expect.anything())
  })

  it('sem resposta do servidor, a ordem volta e aparece o aviso', () => {
    const list = start()
    act(() => list.current.sortBy({ id: 'name', direction: 'asc' }))
    act(() => lastOptions().onFinish({}))
    expect(list.current.sort).toBeNull()
    expect(toast).toHaveBeenCalledWith({ variant: 'destructive', title: 'Não foi possível atualizar a lista. Tente de novo.' })
  })

  it('a resposta recomeça a rolagem (listKey)', () => {
    const list = start()
    act(() => list.current.sortBy({ id: 'name', direction: 'asc' }))
    act(() => lastOptions().onSuccess())
    expect(list.current.listKey).toBe(1)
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
    const expired = renderHook(() => useExpiredRetry()).result
    let retried = false
    act(() => void (retried = expired.current.retry()))
    expect(retried).toBe(true)
    expect(expired.current.message).toBe('')
    act(() => void (retried = expired.current.retry()))
    expect(retried).toBe(false)
    expect(expired.current.message).toBe('A página ficou aberta muito tempo.')
  })

  it('confere a resposta que acabou de chegar, antes de a tela receber a página nova', () => {
    const expired = renderHook(() => useExpiredRetry()).result
    act(() => listeners.success({ detail: { page: { component: 'Auth/Login', props: { flash: { expired: 'Expirou.' } } } } }))
    let retried = false
    act(() => void (retried = expired.current.retry()))
    expect(retried).toBe(true)
  })
})

describe('inertiaNavigation', () => {
  it('segura só a navegação quando há alteração não salva; o envio passa', () => {
    const stop = inertiaNavigation().beforeLeave!(() => false)
    const visit = (method: string) => {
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
  it('requireFields marca os vazios; enterToNext passa ao próximo vazio e, completo, envia', () => {
    const form = { email: 'ana@example.com', password: '', setError: vi.fn() }
    expect(requireFields(form, { email: 'Informe o e-mail.', password: 'Informe a senha.' })).toBe(false)
    expect(form.setError).toHaveBeenCalledWith('password', 'Informe a senha.')

    document.body.innerHTML = '<input id="email"><input id="password">'
    const submit = vi.fn()
    const press = (id: string) =>
      enterToNext(form, ['email', 'password'], submit)({ key: 'Enter', nativeEvent: {}, target: document.getElementById(id), preventDefault: () => {} } as unknown as React.KeyboardEvent)
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => (callback(0), 0))
    press('email')
    expect(document.activeElement!.id).toBe('password')
    form.password = 'segredo123'
    press('password')
    expect(submit).toHaveBeenCalled()
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
  })
})

describe('NewPasswordForm', () => {
  const useForm = (data: FormState['data']) => {
    const errors: FormState['errors'] = {}
    return {
      data,
      errors,
      processing: false,
      setData: vi.fn(),
      post: vi.fn(),
      reset: vi.fn(),
      clearErrors: () => Object.keys(errors).forEach((key) => delete errors[key as keyof typeof errors]),
      setError: (key: keyof FormState['errors'], message: string) => void (errors[key] = message),
    }
  }

  it('senhas diferentes não são enviadas', () => {
    const form = useForm({ email: 'ana@example.com', password: 'segredo123', password_confirmation: 'outra123' })
    const { container } = render(<NewPasswordForm form={form} action="/redefinir" />)
    fireEvent.submit(container.querySelector('form')!)
    expect(form.post).not.toHaveBeenCalled()
    expect(form.errors.password_confirmation).toBe('As senhas não são iguais.')
  })

  it('senhas iguais vão para o endereço, e as duas são limpas no fim', () => {
    const form = useForm({ email: 'ana@example.com', password: 'segredo123', password_confirmation: 'segredo123' })
    const { container } = render(<NewPasswordForm form={form} action="/redefinir" />)
    fireEvent.submit(container.querySelector('form')!)
    expect(form.post).toHaveBeenCalledWith('/redefinir', expect.any(Object))
    act(() => form.post.mock.calls[0][1].onFinish())
    expect(form.reset).toHaveBeenCalledWith('password', 'password_confirmation')
  })
})
