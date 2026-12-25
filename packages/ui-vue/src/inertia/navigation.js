import { Link, router } from '@inertiajs/vue3'

/**
 * Navegação do Inertia para o plugin genesi: o link, a visita (menu da linha) e a guarda de saída do
 * FormActions, que só segura a navegação (get); o envio do formulário passa direto.
 *
 *   app.use(genesi({ ...inertiaNavigation(), timeZone: 'America/Sao_Paulo' }))
 */
export const inertiaNavigation = () => ({
  link: Link,
  visit: (href) => router.visit(href),
  beforeLeave: (allow) =>
    router.on('before', (event) => {
      if (event.detail.visit.method === 'get' && !allow()) event.preventDefault()
    }),
})
