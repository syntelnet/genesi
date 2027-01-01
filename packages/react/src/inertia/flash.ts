import { router } from '@inertiajs/react'
import { toast, type ToastVariant } from '../components/toast'

type Page = { component: string; props: Record<string, unknown> }

const VARIANTS: Record<string, ToastVariant> = { success: 'success', error: 'destructive', warning: 'warning', info: 'default', expired: 'warning' }

/**
 * A mensagem do servidor (flash) vira aviso rápido: no Laravel, with('success', 'Projeto salvo') no controller.
 * Chame uma vez, ao criar o app, com o Toaster na tela (o AppLayout já tem).
 *
 *   showFlashAsToast()
 *   showFlashAsToast({ show: (page) => !page.component.startsWith('Auth/') })   // telas que mostram na página
 *
 * Lê page.props.flash: success, error, warning, info e expired (página expirada, ver useExpiredRetry).
 * show(page) decide em que telas o aviso aparece. Devolve a função que para de escutar.
 */
export function showFlashAsToast({ show = () => true, key = 'flash' }: { show?: (page: Page) => boolean; key?: string } = {}) {
  let last: unknown
  return router.on('success', ({ detail }) => {
    const flash = detail.page.props[key] as Record<string, string> | undefined
    // Busca parcial devolve o mesmo flash da visita anterior
    if (!flash || flash === last) return
    last = flash
    if (!show(detail.page)) return
    for (const [name, variant] of Object.entries(VARIANTS)) {
      if (flash[name]) toast({ variant, title: flash[name] })
    }
  })
}
