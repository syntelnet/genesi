import { ChartPanel } from '@syntelnet/ui-react/chart-panel'
import { WEEKS } from '../shared/content.js'

/** As cinco cores de gráfico da identidade, em linhas e em barras. Traço, ponto e trama vêm do framework */
export function Series() {
  return (
    <div className="grid gap-6" data-series>
      {(['line', 'bar'] as const).map((type) => <ChartPanel key={type} {...WEEKS} type={type} stacked={type === 'bar'} headingLevel={3} />)}
    </div>
  )
}
