import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import remarkGfm from 'remark-gfm'

const here = dirname(fileURLToPath(import.meta.url))
// Pasta do pacote instalado (o pnpm liga cada dependência em node_modules do app)
const pkg = (name) => join(here, '../node_modules', name)

/** @type { import('@storybook/vue3-vite').StorybookConfig } */
export default {
  stories: [
    '../src/docs/*.mdx',
    '../src/docs/foundations/*.mdx',
    '../src/playground/*.mdx',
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
    // O índice em texto e em dados (catalog.json, llms.txt e llms/), gerado antes por scripts/catalog.mjs: arquivos comuns, para quem lê
    // sem navegador
    '../.catalog',
    // Logotipos do @syntelnet/brand em /brand/..., e as fontes do design system para a moldura (manager-head.html)
    { from: `${pkg('@syntelnet/brand')}/svg`, to: '/brand' },
    { from: `${pkg('@fontsource-variable/inter')}/files`, to: '/fonts/inter' },
    { from: `${pkg('@fontsource-variable/archivo')}/files`, to: '/fonts/archivo' },
  ],
  docs: { defaultName: 'Visão geral' },
  // As histórias React, no mesmo menu: no desenvolvimento, o Storybook delas (corepack pnpm storybook:react); no site,
  // a cópia publicada em /react, ao lado desta
  refs: (config, { configType }) => ({
    react: { title: 'React', url: configType === 'DEVELOPMENT' ? 'http://localhost:6007' : './react', expanded: false },
  }),
  storySorts: [{ order: ['Introdução', ['Boas-vindas', 'Comece aqui', 'Primeira tela', 'Do desenho à peça', 'Da tela ao slide', 'Qual controle usar', 'Princípios', 'Qualidade', 'Arquitetura', 'Catálogo', 'Novidades'], 'Framework Playground', ['Visão geral', 'Laboratório', 'Receitas', 'Casca', 'Composição', 'Temas e isolamento', 'Planejamento'], 'Marca', ['Origem', 'Logotipo', 'Paleta'], 'Fundamentos', ['Cores', 'Tipografia', 'Espaçamento e grade', 'Camadas', 'Vidro fosco', 'Movimento', 'Ícones', 'Acessibilidade', 'Escrita', 'Impressão'], 'Componentes', 'Padrões', 'Extras', 'Modelos'] }],
  // Sem a lista de primeiros passos do próprio Storybook: esta documentação tem a sua
  features: { sidebarOnboardingChecklist: false, menuOnboardingChecklist: false },
  core: {
    disableTelemetry: true,
    disableWhatsNewNotifications: true,
    builder: { name: '@storybook/builder-vite', options: { viteConfigPath: `${here}/vite.config.js` } },
  },
}
