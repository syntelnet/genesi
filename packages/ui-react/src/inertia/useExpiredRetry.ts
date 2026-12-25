'use client'
import { useEffect, useRef, useState } from 'react'
import { router, usePage } from '@inertiajs/react'

type PageProps = Record<string, unknown>

const expiredOf = (props: PageProps | undefined, key: string) => ((props?.[key] as { expired?: string } | undefined)?.expired ?? '')

/**
 * Página expirada (419): o servidor volta à mesma tela com um token novo e a marca flash.expired (no Laravel, um
 * tratador do 419 que redireciona com 303). O Inertia preserva o formulário, então dá para reenviar uma vez, sem a
 * pessoa perceber. Chame retry() no onFinish do envio; message é o aviso para mostrar quando não houve reenvio
 * (expirou de novo, ou a pessoa chegou com a sessão já encerrada).
 *
 *   const expired = useExpiredRetry()
 *   form.post(url, { onFinish: () => { if (expired.retry()) return submit(); form.reset('password') } })
 *   {expired.message && !form.processing && <Notice status="warning">{expired.message}</Notice>}
 */
export function useExpiredRetry({ key = 'flash' }: { key?: string } = {}) {
  const page = usePage()
  // A página da última resposta: o onFinish roda antes de a tela receber a página nova
  const latest = useRef(page.props)
  useEffect(() => router.on('success', ({ detail }) => void (latest.current = detail.page.props)), [])
  const retrying = useRef(false)
  const [, rerender] = useState(0)
  const retry = () => {
    retrying.current = Boolean(expiredOf(latest.current, key)) && !retrying.current
    rerender((count) => count + 1)
    return retrying.current
  }
  const message = retrying.current ? '' : expiredOf(page.props, key)
  return { retry, message }
}
