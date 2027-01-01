'use client'
import { useContext, useMemo, type HTMLAttributes } from 'react'
import type { Identity } from '@genesi/recipes'
import { ScopeContext, identityWithin, type Mode, type Scope } from './scope'

/**
 * Um trecho da página com identidade e modo próprios, inclusive nas janelas que ele abre:
 *   <GenesiScope identity={norte} mode="dark">…</GenesiScope>
 * O que não se diz vem do escopo de fora e, sem nenhum, da página (<html>): <GenesiScope mode="dark"> faz uma faixa escura.
 * Os valores vêm do CSS da identidade: [data-genesi-scope='norte'] e [data-genesi-mode='dark'].
 * Identidade sem name muda só a forma: as receitas dela se somam às de fora, e as cores ficam.
 * density é uma das densidades da identidade ([data-genesi-density]); a que ela não tem não muda nada.
 */
export function GenesiScope({ identity: own, mode, density, ...rest }: HTMLAttributes<HTMLDivElement> & { identity?: Identity; mode?: Mode; density?: string }) {
  const outer = useContext(ScopeContext)
  const identity = useMemo(() => identityWithin(outer?.identity, own), [outer?.identity, own])
  const current = mode ?? outer?.mode
  const measure = density ?? outer?.density
  const scope = useMemo<Scope>(
    () => ({ identity, mode: current, density: measure, attributes: { 'data-genesi-scope': identity.name, 'data-genesi-mode': current, 'data-genesi-density': measure } }),
    [identity, current, measure],
  )
  return (
    <ScopeContext.Provider value={scope}>
      <div {...rest} {...scope.attributes} />
    </ScopeContext.Provider>
  )
}
