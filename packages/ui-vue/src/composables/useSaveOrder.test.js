import { describe, expect, it, vi } from 'vitest'
import { useSaveOrder } from './useSaveOrder'

// Pedido que só termina quando o teste manda
const deferred = () => {
  let resolve, reject
  const promise = new Promise((ok, fail) => ((resolve = ok), (reject = fail)))
  return { promise, resolve, reject }
}
const flush = () => new Promise((resolve) => setTimeout(resolve))

describe('useSaveOrder', () => {
  it('um pedido por vez, e do que chegou no meio só o mais recente', async () => {
    const calls = []
    const send = vi.fn((list) => {
      const call = deferred()
      calls.push({ list, ...call })
      return call.promise
    })
    const { state, save } = useSaveOrder(send)

    save(['a'])
    save(['b'])
    save(['c'])
    expect(state.value).toBe('saving')
    expect(send).toHaveBeenCalledTimes(1)

    calls[0].resolve()
    await flush()
    expect(send).toHaveBeenCalledTimes(2)
    expect(calls[1].list).toEqual(['c'])
    expect(state.value).toBe('saving')

    calls[1].resolve()
    await flush()
    expect(send).toHaveBeenCalledTimes(2)
    expect(state.value).toBe('saved')
  })

  it('se falhar, descarta a fila, apaga o aviso e chama onError', async () => {
    const onError = vi.fn()
    const first = deferred()
    const send = vi.fn().mockReturnValueOnce(first.promise).mockResolvedValue()
    const { state, save } = useSaveOrder(send, { onError })

    save(['a'])
    save(['b'])
    first.reject(new Error('500'))
    await flush()
    expect(onError).toHaveBeenCalledOnce()
    expect(send).toHaveBeenCalledTimes(1)
    expect(state.value).toBe('')

    // E volta a funcionar no próximo toque
    save(['c'])
    await flush()
    expect(send).toHaveBeenLastCalledWith(['c'])
    expect(state.value).toBe('saved')
  })
})
