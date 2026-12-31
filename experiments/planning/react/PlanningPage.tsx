// A página do consumidor de fora (install.mjs põe esta pasta em src/planning): ?planejamento&id=sul&modo=dark&idioma=en-US&caso=longa&folha, &previsao=2027-03-25 para trocar o registro, e &series para as cinco séries
import { GenesiScope } from '@syntelnet/ui-react/experimental'
import { norte } from '../../norte.js'
import { sul } from '../../sul.js'
import { CASES, withForecast, type LOCALES } from '../shared/content.js'
import { looks } from '../shared/looks.js'
import page from '../shared/page.css?inline'
import { Planning } from './Planning'
import { Series } from './Series'
import type { Look } from './types'

const query = new URLSearchParams(location.search)
const id = (query.get('id') ?? 'norte') as 'norte' | 'sul'
const base = CASES[(query.get('caso') ?? 'exemplo') as keyof typeof CASES]
const plan = query.has('previsao') ? withForecast(base, base.changed, query.get('previsao')) : base

export function PlanningPage() {
  return (
    <GenesiScope identity={{ norte, sul }[id]} mode={(query.get('modo') ?? 'light') as 'light' | 'dark'} className="min-h-screen bg-background p-4 print:min-h-0 print:p-0">
      {/* @page vale para o documento inteiro: só existe com esta página aberta, e não no CSS do app */}
      <style>{page}</style>
      {query.has('series') ? <Series /> : <Planning look={looks[id] as Look} plan={plan} locale={(query.get('idioma') ?? 'pt-BR') as keyof typeof LOCALES} sheet={query.has('folha')} />}
    </GenesiScope>
  )
}
