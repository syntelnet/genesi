/**
 * EXPERIMENTAL: pode mudar ou sair em qualquer versão. Entrada neutra para o Tailwind 3: só os nomes, sem valor de cor, sem
 * fonte e sem regra fora dos escopos. Os valores vêm da identidade, dentro de [data-genesi-scope]; para o app inteiro, ponha
 * o atributo no <html>.
 *
 *   // tailwind.config.js
 *   import neutral from '@syntelnet/tokens/experimental/tailwind'
 *   export default { presets: [neutral], content: […] }
 *
 *   // entrada do app, nesta ordem
 *   import './tailwind.css'
 *   import '@syntelnet/tokens/experimental.css'
 *   import './identidade.css'        // o que identityCss gerou
 */
import { createPreset, rgb, system } from './preset.js'

export default createPreset({
  text: system,
  heading: [`var(--font-text, ${system.join(', ')})`],
  variation: 'normal',
  spacing: 'normal',
  base: (titles) => ({
    ':where([data-genesi-scope], [data-genesi-scope] *)': { borderColor: rgb('border') },
    ':where([data-genesi-scope]) :is(h1, h2, h3)': titles,
  }),
})
