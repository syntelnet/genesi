'use client'
import { useContext, useMemo, type HTMLAttributes } from 'react'
import type { Identity } from '@syntelnet/recipes/experimental'
import { ScopeContext, type Mode, type Scope } from './identity'

/**
 * EXPERIMENTAL. Um trecho da página com identidade e modo próprios, inclusive nas janelas que ele abre:
 *   <GenesiScope identity={norte} mode="dark">…</GenesiScope>
 * Os valores vêm do CSS da identidade: [data-genesi-scope='norte'] e [data-genesi-mode='dark'].
 * Sem mode, segue o escopo de fora; sem nenhum, é claro. density é uma das densidades da identidade ([data-genesi-density]);
 * sem ela, também segue o escopo de fora, e a que a identidade não tem não muda nada.
 */
export function GenesiScope({ identity, mode, density, ...rest }: HTMLAttributes<HTMLDivElement> & { identity: Identity; mode?: Mode; density?: string }) {
  const outer = useContext(ScopeContext)
  const current = mode ?? outer?.mode ?? 'light'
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
