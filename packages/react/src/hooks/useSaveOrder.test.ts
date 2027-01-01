import { describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useSaveOrder } from './useSaveOrder'

// Pedido que só termina quando o teste manda
const deferred = () => {
  let resolve!: (value?: unknown) => void
  let reject!: (error: Error) => void
  const promise = new Promise((ok, fail) => ((resolve = ok), (reject = fail)))
  return { promise, resolve, reject }
}
const flush = () => act(() => new Promise((resolve) => setTimeout(resolve)))

describe('useSaveOrder', () => {
  it('um pedido por vez, e do que chegou no meio só o mais recente', async () => {
    const calls: ({ list: string[] } & ReturnType<typeof deferred>)[] = []
    const send = vi.fn((list: string[]) => {
      const call = deferred()
      calls.push({ list, ...call })
      return call.promise
    })
    const { result } = renderHook(() => useSaveOrder(send))

    act(() => {
      result.current.save(['a'])
      result.current.save(['b'])
      result.current.save(['c'])
    })
    expect(result.current.state).toBe('saving')
    expect(send).toHaveBeenCalledTimes(1)

    calls[0].resolve()
    await flush()
    expect(send).toHaveBeenCalledTimes(2)
    expect(calls[1].list).toEqual(['c'])
    expect(result.current.state).toBe('saving')

    calls[1].resolve()
    await flush()
    expect(send).toHaveBeenCalledTimes(2)
    expect(result.current.state).toBe('saved')
  })

  it('se falhar, descarta a fila, apaga o aviso e chama onError', async () => {
    const onError = vi.fn()
    const first = deferred()
    const send = vi.fn().mockReturnValueOnce(first.promise).mockResolvedValue(undefined)
    const { result } = renderHook(() => useSaveOrder(send, { onError }))

    act(() => {
      result.current.save(['a'])
      result.current.save(['b'])
    })
    first.reject(new Error('500'))
    await flush()
    expect(onError).toHaveBeenCalledOnce()
    expect(send).toHaveBeenCalledTimes(1)
    expect(result.current.state).toBe('')

    // E volta a funcionar no próximo toque
    act(() => result.current.save(['c']))
    await flush()
    expect(send).toHaveBeenLastCalledWith(['c'])
    expect(result.current.state).toBe('saved')
  })
})
