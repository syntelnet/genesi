'use client'
import { createContext, useContext, type ComponentType, type ReactNode } from 'react'

/**
 * Link e navegação do projeto, para os componentes com endereço (TextLink, Breadcrumb, Card, Identity, Metric,
 * RankingList, RowActions e FormActions). Sem configuração, vale o link comum (<a>) e a troca de página do navegador.
 *
 *   // Next.js
 *   <GenesiProvider link={Link} visit={(href) => router.push(href)}>
 *
 *   // Inertia: o adaptador já traz o link, a visita e a guarda de saída
 *   <GenesiProvider {...inertiaNavigation()}>
 *
 * link: componente que recebe href, className e o conteúdo.
 * visit(href): abre um endereço do próprio app (ações do menu da linha).
 * beforeLeave(allow): chamado pelo FormActions com alterações não salvas; escuta a navegação do app, chama allow()
 * antes de sair (false: fica na tela) e devolve a função que para de escutar.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type LinkProps = { href: string; className?: string; children?: ReactNode; [attribute: string]: any }

export type Navigation = {
  link: ComponentType<LinkProps>
  visit: (href: string) => void
  beforeLeave: ((allow: () => boolean) => () => void) | null
}

/** O link comum, sem roteador */
export const PlainLink = (props: LinkProps) => <a {...props} />

type Options = Partial<Omit<Navigation, 'link'>> & { link?: 'a' | ComponentType<LinkProps> }

const assign = (navigation: Navigation, { link, visit, beforeLeave }: Options = {}) => {
  if (link) navigation.link = link === 'a' ? PlainLink : link
  if (visit) navigation.visit = visit
  if (beforeLeave !== undefined) navigation.beforeLeave = beforeLeave
  return navigation
}

export const createNavigation = (options?: Options): Navigation =>
  assign({ link: PlainLink, visit: (href) => window.location.assign(href), beforeLeave: null }, options)

const navigation = createNavigation()

export function configureNavigation(options: Options = {}) {
  assign(navigation, options)
}

export type NavigationOptions = Options

export const NavigationContext = createContext<Navigation | null>(null)

/** A navegação do app (do GenesiProvider), ou a de configureNavigation */
export const useNavigation = (): Navigation => useContext(NavigationContext) ?? navigation
