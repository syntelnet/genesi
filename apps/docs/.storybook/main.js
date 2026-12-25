import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import remarkGfm from 'remark-gfm'

const here = dirname(fileURLToPath(import.meta.url))
// Pasta do pacote instalado (o pnpm liga cada dependência em node_modules do app)
const pkg = (name) => join(here, '../node_modules', name)

// Páginas de trabalho (src/internal, fora do repositório) só no Storybook local, que liga
// GENESI_INTERNAL (pnpm storybook). Sem ela, como na publicação do GitHub Pages, o site é público e não as leva.
const internal = process.env.GENESI_INTERNAL === '1'

/** @type { import('@storybook/vue3-vite').StorybookConfig } */
export default {
  stories: [
    '../src/docs/*.mdx',
    '../src/docs/foundations/*.mdx',
    ...(internal ? ['../src/internal/*.mdx'] : []),
    '../src/**/*.stories.js',
    '../../../packages/ui-vue/src/**/*.stories.js',
  ],
  addons: [
    // Tabelas do Markdown (GFM) nas páginas .mdx
    { name: '@storybook/addon-docs', options: { mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } } } },
    '@storybook/addon-a11y',
  ],
  framework: '@storybook/vue3-vite',
  staticDirs: [
    // Imagens de exemplo das histórias (./exemplos/...), sem nada de cliente
    '../public',
    // Logotipos do @syntelnet/brand em /brand/..., e as fontes do design system para a moldura (manager-head.html)
    { from: `${pkg('@syntelnet/brand')}/svg`, to: '/brand' },
    { from: `${pkg('@fontsource-variable/inter')}/files`, to: '/fonts/inter' },
    { from: `${pkg('@fontsource-variable/archivo')}/files`, to: '/fonts/archivo' },
  ],
  docs: { defaultName: 'Visão geral' },
  storySorts: [{ order: ['Introdução', ['Boas-vindas', 'Comece aqui', 'Qual controle usar', 'Princípios', 'Qualidade', 'Arquitetura', 'Catálogo', 'Novidades', 'Pendências'], 'Marca', ['Origem', 'Logotipo', 'Cores'], 'Fundamentos', ['Cores', 'Tipografia', 'Espaçamento e grade', 'Camadas', 'Vidro fosco', 'Movimento', 'Ícones', 'Acessibilidade', 'Escrita', 'Impressão'], 'Componentes', 'Padrões', 'Extras', 'Modelos'] }],
  // Sem a lista de primeiros passos do próprio Storybook: esta documentação tem a sua
  features: { sidebarOnboardingChecklist: false, menuOnboardingChecklist: false },
  core: {
    disableTelemetry: true,
    disableWhatsNewNotifications: true,
    builder: { name: '@storybook/builder-vite', options: { viteConfigPath: `${here}/vite.config.js` } },
  },
}
