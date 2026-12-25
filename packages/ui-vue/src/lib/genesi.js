import { markRaw } from 'vue'
import { NAVIGATION, createNavigation } from './navigation.js'
import { MESSAGES, defaultMessages, mergeMessages } from './messages.js'
import { configureDates } from './date.js'
import { configureIcons } from './icons.js'

/**
 * Configuração do Genesi num lugar só, ao criar o app:
 *
 *   import { genesi } from '@syntelnet/ui-vue'
 *   app.use(genesi({
 *     link: Link, visit: (href) => router.visit(href),   // roteador (Inertia, Vue Router)
 *     timeZone: 'America/Sao_Paulo',                      // dia e hora mostrados
 *     icons: '/icones.json',                              // lista do IconPicker
 *     messages: { dialog: { close: 'Fechar' } },          // textos fixos (lib/messages.js)
 *   }))
 *
 * Navegação e textos ficam presos ao app (provide): dois apps na mesma página não se misturam. Fuso e lista de
 * ícones valem para a página inteira. configureNavigation, configureDates, configureIcons e configureMessages
 * continuam valendo, para quem já os usa.
 *
 * @param {{
 *   link?: string | import('vue').Component,
 *   visit?: (href: string) => void,
 *   beforeLeave?: ((allow: () => boolean) => () => void) | null,
 *   timeZone?: string,
 *   icons?: string | Array<{ icon: string, name: string, tags?: string }>,
 *   messages?: import('./messages.js').Messages,
 * }} [options]
 * @returns {import('vue').Plugin}
 */
export function genesi({ link, visit, beforeLeave, timeZone, icons, messages } = {}) {
  return {
    install(app) {
      app.provide(NAVIGATION, createNavigation({ link, visit, beforeLeave }))
      app.provide(MESSAGES, markRaw(mergeMessages(defaultMessages, messages)))
      // As datas seguem o idioma dos textos: dd/mm/aaaa em pt-BR, mm/dd/yyyy em en-US
      configureDates({ timeZone, locale: messages?.locale })
      if (icons) configureIcons({ list: icons })
    },
  }
}
