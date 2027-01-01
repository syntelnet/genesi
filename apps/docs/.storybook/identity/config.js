// A identidade dos exemplos: a neutra, que vem com o framework. A moldura (menu, páginas de texto) não muda com ela
import { fileURLToPath } from 'node:url'
import genesi from '@genesi/tokens/tailwind'

/** O preset do Tailwind: só os nomes */
export const preset = genesi

/** As cores da moldura, para as classes doc-* (text-doc-muted). Os valores estão em docs.css */
export const doc = Object.fromEntries(['background', 'layer', 'hover', 'border', 'strong', 'text', 'muted', 'accent', 'on-accent', 'good', 'bad'].map((name) => [name, `rgb(var(--doc-${name}) / <alpha-value>)`]))

const file = (name) => fileURLToPath(new URL(name, import.meta.url))
/** import '#identity' nas histórias: a folha e os atributos da identidade */
export const alias = { find: /^#identity$/, replacement: file('./neutral.js') }

/** import '#figures' nas páginas de texto: as figuras com peças do Genesi, na versão de cada tecnologia */
export const figures = (path) => ({ find: /^#figures$/, replacement: path })

/** As histórias de um adaptador, ao lado de cada peça */
export const pieces = (adapter, ext) => [`../../../packages/${adapter}/src/**/*.stories.${ext}`]
