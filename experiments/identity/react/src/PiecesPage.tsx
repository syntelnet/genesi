import { GenesiScope, type Identity } from '@syntelnet/ui-react/experimental'
import { Approval } from './Approval'
import { PieceSet } from './PieceSet'
import { norte } from './norte.js'
import { padrao } from './pieces.js'
import { sul } from './sul.js'

// A mesma página com a receita padrão, a que soma (Norte), a que substitui (Sul) e, no fim, sem identidade
const mode = (new URLSearchParams(location.search).get('modo') ?? 'light') as 'light' | 'dark'
const identities: Identity[] = [padrao, norte, sul]

export function PiecesPage() {
  return (
    <main className="grid gap-6 p-6">
      {identities.map((identity) => (
        <GenesiScope key={identity.name} identity={identity} mode={mode} className="grid gap-6 p-6" data-t={identity.name}>
          <h2>{identity.name}</h2>
          <PieceSet />
          <Approval />
        </GenesiScope>
      ))}
      <section className="grid gap-6 p-6" data-t="publicado"><h2>sem identidade</h2><PieceSet /></section>
    </main>
  )
}
