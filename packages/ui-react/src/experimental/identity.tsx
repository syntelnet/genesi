'use client'
import { createContext, useContext, type ReactNode } from 'react'
import { Portal } from '@ark-ui/react/portal'
import { recipesOf, type Identity, type Recipes } from '@syntelnet/recipes/experimental'

/**
 * Identidade em uso: as receitas chegam por contexto, que atravessa o portal; as variáveis CSS, não. Por isso o que sai
 * para o fim da página repete os atributos do escopo. Sem escopo, tudo é como sempre foi.
 */
export type Mode = 'light' | 'dark'
export type Scope = { identity: Identity; mode: Mode; density?: string; attributes: { 'data-genesi-scope': string; 'data-genesi-mode': Mode; 'data-genesi-density'?: string } }

export const ScopeContext = createContext<Scope | null>(null)

/** As receitas de uma peça: const r = useRecipes('button'); r.root({ size }) */
export const useRecipes = <Piece extends keyof Recipes>(piece: Piece): Recipes[Piece] => recipesOf(useContext(ScopeContext)?.identity, piece)

/** O portal que devolve ao conteúdo os atributos do escopo, sem criar caixa. Sem escopo, é o portal de sempre */
export function ScopedPortal({ children }: { children?: ReactNode }) {
  const scope = useContext(ScopeContext)
  return <Portal>{scope ? <div {...scope.attributes} style={{ display: 'contents' }}>{children}</div> : children}</Portal>
}
