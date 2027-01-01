'use client'
import { createContext, useContext, useEffect, useInsertionEffect, useState, type ReactNode } from 'react'
import { Portal } from '@ark-ui/react/portal'
import { recipesOf, type Identity, type Recipes } from '@genesi/recipes'

/**
 * Identidade em uso: as receitas chegam por contexto, que atravessa o portal; as variáveis CSS, não. Por isso o que sai
 * para o fim da página vai para um elemento com os atributos do escopo. Sem escopo, valem as receitas padrão e a identidade do <html>.
 */
export type Mode = 'light' | 'dark'
export type Scope = { identity: Identity; mode?: Mode; density?: string; attributes: { 'data-genesi-scope'?: string; 'data-genesi-mode'?: Mode; 'data-genesi-density'?: string } }

/** A identidade de um trecho. Sem nome, ela só muda a forma: soma as receitas às de fora e fica com o nome, e as cores, de lá */
export const identityWithin = (outer?: Identity, own?: Identity): Identity => (own && !own.name ? { name: outer?.name, recipes: { ...outer?.recipes, ...own.recipes } } : own ?? outer ?? {})

export const ScopeContext = createContext<Scope | null>(null)

/** As receitas de uma peça: const r = useRecipes('button'); r.root({ size }) */
export const useRecipes = <Piece extends keyof Recipes>(piece: Piece): Recipes[Piece] => recipesOf(useContext(ScopeContext)?.identity, piece)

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
  const attributes = scope?.attributes
  useInsertionEffect(() => {
    for (const [name, value] of Object.entries(attributes ?? {})) {
      if (value === undefined) host?.current.removeAttribute(name)
      else host?.current.setAttribute(name, value)
    }
  }, [host, attributes])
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
