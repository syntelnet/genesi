// A página do consumidor de fora (install.mjs põe esta pasta em src/formats): ?formatos=slides, memo ou tudo, com id, modo, idioma e caso
// como em planejamento, e previsao=2027-03-25 (vazia: sem previsão) para trocar o registro do item que mudou
import { GenesiScope } from '@syntelnet/ui-react/experimental'
import { norte } from '../../norte.js'
import { sul } from '../../sul.js'
import { CASES, withForecast, type LOCALES } from '../../planning/shared/content.js'
import { looks } from '../../planning/shared/looks.js'
import type { Look } from '../../planning/react/types'
import { Memo } from './Memo'
import { Slides } from './Slides'

const query = new URLSearchParams(location.search)
const id = (query.get('id') ?? 'norte') as 'norte' | 'sul'
const locale = (query.get('idioma') ?? 'pt-BR') as keyof typeof LOCALES
const base = CASES[(query.get('caso') ?? 'exemplo') as keyof typeof CASES]
const plan = query.has('previsao') ? withForecast(base, base.changed, query.get('previsao')) : base
const show = query.get('formatos')

export function FormatsPage() {
  return (
    <GenesiScope identity={{ norte, sul }[id]} mode={(query.get('modo') ?? 'light') as 'light' | 'dark'} className="grid min-h-screen content-start gap-6 bg-background p-4 print:block print:min-h-0 print:p-0">
      {show !== 'memo' && <Slides plan={plan} locale={locale} look={looks[id] as Look} />}
      {show !== 'slides' && <Memo plan={plan} locale={locale} />}
    </GenesiScope>
  )
}
