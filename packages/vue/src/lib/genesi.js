import { computed, isRef, markRaw } from 'vue'
import { NAVIGATION, createNavigation } from './navigation.js'
import { MESSAGES, defaultMessages, mergeMessages } from './messages.js'
import { ZONE } from './dates.js'
import { ICONS } from './icons.js'

/**
 * Configuração do Genesi num lugar só, ao criar o app:
 *
 *   import { genesi } from '@genesi/vue'
 *   app.use(genesi({
 *     link: Link, visit: (href) => router.visit(href),   // roteador (Inertia, Vue Router)
 *     timeZone: 'America/Sao_Paulo',                      // dia e hora mostrados
 *     icons: '/icones.json',                              // lista do IconPicker
 *     messages: { dialog: { close: 'Fechar' } },          // textos fixos (lib/messages.js)
 *   }))
 *
 * Tudo fica preso ao app (provide): dois apps na mesma página, ou dois pedidos no servidor, não se misturam. As datas seguem o idioma dos
 * textos (locale). No seu código, useDates() dá as mesmas datas; as funções soltas de @genesi/core/date não leem o plugin.
 * configureNavigation, configureDates, configureIcons e configureMessages continuam valendo para quem não usa o plugin.
 *
 * Trocar de idioma sem recarregar: messages (e timeZone) aceita um ref, e a raiz leva :key="idioma". Cada componente lê os textos ao ser
 * montado; sem a key, os que já estão na tela ficariam no idioma anterior.
 *
 * @param {{
 *   link?: string | import('vue').Component,
 *   visit?: (href: string) => void,
 *   beforeLeave?: ((allow: () => boolean) => () => void) | null,
 *   timeZone?: string | import('vue').Ref<string | undefined>,
 *   icons?: string | Array<{ icon: string, name: string, tags?: string }>,
 *   messages?: import('./messages.js').Messages | import('vue').Ref<import('./messages.js').Messages | undefined>,
 * }} [options]
 * @returns {import('vue').Plugin}
 */
export function genesi({ link, visit, beforeLeave, timeZone, icons, messages } = {}) {
  return {
    install(app) {
      app.provide(NAVIGATION, createNavigation({ link, visit, beforeLeave }))
      app.provide(MESSAGES, isRef(messages) ? computed(() => markRaw(mergeMessages(defaultMessages, messages.value))) : markRaw(mergeMessages(defaultMessages, messages)))
      if (timeZone) app.provide(ZONE, timeZone)
      if (icons) app.provide(ICONS, icons)
    },
  }
}
