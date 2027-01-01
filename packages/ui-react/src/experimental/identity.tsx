'use client'
import { createContext, useContext, useEffect, useInsertionEffect, useState, type ReactNode } from 'react'
import { Portal } from '@ark-ui/react/portal'
import { recipesOf, type Identity, type Recipes } from '@syntelnet/recipes/experimental'

/**
 * Identidade em uso: as receitas chegam por contexto, que atravessa o portal; as variáveis CSS, não. Por isso o que sai
 * para o fim da página vai para um elemento com os atributos do escopo. Sem escopo, tudo é como sempre foi.
 */
export type Mode = 'light' | 'dark'
export type Scope = { identity: Identity; mode: Mode; density?: string; attributes: { 'data-genesi-scope': string; 'data-genesi-mode': Mode; 'data-genesi-density'?: string } }

export const ScopeContext = createContext<Scope | null>(null)

/** As receitas de uma peça: const r = useRecipes('button'); r.root({ size }) */
export const useRecipes = <Piece extends keyof Recipes>(piece: Piece): Recipes[Piece] => recipesOf(useContext(ScopeContext)?.identity, piece)

/**
 * A classe que só vale no escuro. Dentro de um escopo, o modo é o dele, e o dark: do Tailwind, que lê a página, erraria nos dois sentidos.
 *   const check = useDarkClass('dark:text-link', 'text-link')
 */
export const useDarkClass = (page: string, scoped: string): string => {
  const scope = useContext(ScopeContext)
  if (!scope) return page
  return scope.mode === 'dark' ? scoped : ''
}

const HostContext = createContext<{ current: HTMLElement } | undefined>(undefined)

/**
 * O portal de uma camada. Dentro de um escopo, o conteúdo vai para um elemento com os atributos dele, sem criar caixa; fora, é o portal
 * de sempre. O elemento entra na página com o conteúdo (ScopeArrival) e sai quando ele sai: parado ali, uma janela aberta antes o
 * esconderia do leitor de tela, com a lista que abre dentro dela.
 */
export function ScopedPortal({ children }: { children?: ReactNode }) {
  const scope = useContext(ScopeContext)
  const [host] = useState(() => {
    if (!scope || typeof document === 'undefined') return undefined
    const element = document.createElement('div')
    element.style.display = 'contents'
    return { current: element }
  })
  const { 'data-genesi-scope': name, 'data-genesi-mode': mode, 'data-genesi-density': density } = scope?.attributes ?? {}
  useInsertionEffect(() => {
    if (!host) return
    Object.assign(host.current.dataset, { genesiScope: name, genesiMode: mode, genesiDensity: density })
    if (density === undefined) delete host.current.dataset.genesiDensity
  }, [host, name, mode, density])
  useEffect(() => {
    if (!host) return
    const element = host.current
    // A animação de saída termina antes de o conteúdo sair
    const observer = new MutationObserver(() => { if (!element.firstElementChild) element.remove() })
    observer.observe(element, { childList: true })
    return () => { observer.disconnect(); element.remove() }
  }, [host])
  return <HostContext.Provider value={host}><Portal container={host}>{children}</Portal></HostContext.Provider>
}

/** Vai dentro de cada Positioner: põe o destino do portal na página antes dos efeitos da camada, que contam com ela para o foco e a posição */
export function ScopeArrival() {
  const host = useContext(HostContext)
  useInsertionEffect(() => { if (host && !host.current.isConnected) document.body.append(host.current) }, [host])
  return null
}
