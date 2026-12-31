// As páginas de texto, as mesmas em todas as tecnologias: uma fonte só, em apps/docs/src/docs. As figuras delas que usam peças do Genesi vêm de
// '#figures', que cada Storybook aponta para a sua versão
import remarkGfm from 'remark-gfm'

/** A partir da pasta .storybook de qualquer app */
export const PAGES = ['../../docs/src/docs/**/*.mdx', '../../docs/src/playground/*.mdx', '../../docs/src/docs/**/*.stories.jsx']

/** Tabelas do Markdown (GFM) nas páginas .mdx */
export const docsAddon = { name: '@storybook/addon-docs', options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } } }
