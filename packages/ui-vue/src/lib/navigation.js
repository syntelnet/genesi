import { getCurrentInstance, inject, markRaw } from 'vue'

/**
 * Link e navegação do projeto, para os componentes com endereço (TextLink, Breadcrumb, Card, Identity, Metric,
 * RankingList, RowActions e FormActions). Configure uma vez, ao criar o app. Sem configuração, vale o link comum
 * (<a>) e a troca de página do navegador.
 *
 *   // Vue Router: um link que repasse href como to
 *   configureNavigation({ link: RouterHref, visit: (href) => router.push(href) })
 *
 *   // Inertia: o adaptador já traz o link, a visita e a guarda de saída
 *   import { inertiaNavigation } from '@syntelnet/ui-vue/inertia'
 *   app.use(genesi({ ...inertiaNavigation() }))
 *
 * link: componente que recebe href e o conteúdo no slot (para o RouterLink, um componente que repasse href como to).
 * visit(href): abre um endereço do próprio app (ações do menu da linha).
 * beforeLeave(allow): chamado pelo FormActions com alterações não salvas; escuta a navegação do app, chama allow()
 * antes de sair (false: fica na tela) e devolve a função que para de escutar. Fechar ou recarregar a aba o
 * FormActions já confere sozinho.
 *
 * O plugin genesi({ link, visit, beforeLeave }) faz o mesmo e prende a configuração ao app.
 */
export const NAVIGATION = Symbol('genesi-navigation')

/**
 * @typedef {{
 *   link: string | import('vue').Component,
 *   visit: (href: string) => void,
 *   beforeLeave: ((allow: () => boolean) => () => void) | null,
 * }} Navigation
 */

const assign = (navigation, { link, visit, beforeLeave } = {}) => {
  if (link) navigation.link = typeof link === 'string' ? link : markRaw(link)
  if (visit) navigation.visit = visit
  if (beforeLeave !== undefined) navigation.beforeLeave = beforeLeave
  return navigation
}

/** @param {Partial<Navigation>} [options] @returns {Navigation} */
export const createNavigation = (options) =>
  assign({ link: 'a', visit: (href) => window.location.assign(href), beforeLeave: null }, options)

const navigation = createNavigation()

/** @param {Partial<Navigation>} [options] */
export function configureNavigation(options = {}) {
  assign(navigation, options)
}

/** A navegação do app (do plugin genesi), ou a de configureNavigation. @returns {Navigation} */
export const useNavigation = () => (getCurrentInstance() ? inject(NAVIGATION, navigation) : navigation)
