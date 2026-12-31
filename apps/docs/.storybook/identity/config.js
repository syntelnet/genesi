// Com qual identidade os exemplos aparecem. A moldura (menu, páginas de texto) não muda com ela.
//   de costume             a neutra (distribution/identity.json): é o site público
//   GENESI_DOCS=compat     o tema que os pacotes publicados trazem, com a marca e as fontes deles, mais as peças e páginas da
//                          marca. Só confere que o publicado continua igual (scripts/compat.mjs): nunca vai para o site
import { fileURLToPath } from 'node:url'
import neutral from '@syntelnet/tokens/experimental/tailwind'
import published from '@syntelnet/tokens/tailwind'

export const compat = process.env.GENESI_DOCS === 'compat'

/** O preset do Tailwind: os nomes são os mesmos, e só o publicado traz valores */
export const preset = compat ? published : neutral

/** As cores da moldura, para as classes doc-* (text-doc-muted). Os valores estão em docs.css */
export const doc = Object.fromEntries(['background', 'layer', 'hover', 'border', 'strong', 'text', 'muted', 'accent', 'on-accent', 'good', 'bad'].map((name) => [name, `rgb(var(--doc-${name}) / <alpha-value>)`]))

const file = (name) => fileURLToPath(new URL(name, import.meta.url))
/** import '#identity' nas histórias: a folha e os atributos da identidade escolhida */
export const alias = { find: /^#identity$/, replacement: file(compat ? './published.js' : './neutral.js') }

/** import '#figures' nas páginas de texto: as figuras com peças do Genesi, na versão de cada tecnologia */
export const figures = (path) => ({ find: /^#figures$/, replacement: path })

/** import '@syntelnet/ui-vue' nas histórias: a entrada neutra do pacote, a mesma da distribuição sem marca. A publicada soma os logotipos */
export const root = (adapter, ext) => ({ find: new RegExp(`^@syntelnet/${adapter}$`), replacement: file(`../../../../packages/${adapter}/src/${compat ? '' : 'neutral/'}index.${ext}`) })

/** As histórias de um adaptador. As da marca e as da rota de transição só entram na conferência do publicado */
export const pieces = (adapter, ext) => {
  const source = `../../../packages/${adapter}/src`
  return compat ? [`${source}/**/*.stories.${ext}`] : [`${source}/!(legacy|components)/**/*.stories.${ext}`, `${source}/components/!(brain-red|syntel-credit)/*.stories.${ext}`]
}
