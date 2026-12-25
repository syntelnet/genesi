import { Link, router } from '@inertiajs/react'
import type { Navigation } from '../lib/navigation'

/**
 * Navegação do Inertia para o GenesiProvider: o link, a visita (menu da linha) e a guarda de saída do FormActions,
 * que só segura a navegação (get); o envio do formulário passa direto.
 *
 *   const navigation = inertiaNavigation()   // fora do componente: o mesmo objeto a cada tela
 *   <GenesiProvider {...navigation} timeZone="America/Sao_Paulo">
 */
export const inertiaNavigation = (): Navigation => ({
  link: Link as Navigation['link'],
  visit: (href) => router.visit(href),
  beforeLeave: (allow) =>
    router.on('before', (event) => {
      if (event.detail.visit.method === 'get' && !allow()) event.preventDefault()
    }),
})
