import { syntelUrl } from '@syntelnet/brand'
import symbol from '@syntelnet/brand/svg/syntel-symbol.svg'
import symbolWhite from '@syntelnet/brand/svg/syntel-symbol-white.svg'
import { assetUrl } from '../../lib/asset'

/**
 * "Tecnologia Syntel" com o Brain-Red (em cor no tema claro, branco no escuro), nos rodapés. Leva ao site da Syntel
 * dizendo de onde veio a visita: source é o projeto; campaign, o lugar do link.
 *
 *   <SyntelCredit source="painel-exemplo" campaign="rodape" />
 */
export function SyntelCredit({ source, campaign }: { source: string; campaign: string }) {
  return (
    <a href={syntelUrl({ source, campaign })} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-foreground hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
      <img src={assetUrl(symbol)} alt="" width="16" height="16" className="h-4 w-auto dark:hidden" />
      <img src={assetUrl(symbolWhite)} alt="" width="16" height="16" className="hidden h-4 w-auto dark:block" />
      Tecnologia Syntel<span className="sr-only"> (abre em nova aba)</span>
    </a>
  )
}
