import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { examplePackages } from '../../docs/src/playground/vite.js'

const here = dirname(fileURLToPath(import.meta.url))
const pkg = (name) => join(here, '../node_modules', name)
// A moldura (fontes, cores e logotipo do menu) é a mesma da documentação principal
const docs = join(here, '../../docs/.storybook')

/** @type { import('@storybook/react-vite').StorybookConfig } */
export default {
  stories: ['../src/**/*.stories.tsx', '../../../packages/ui-react/src/**/*.stories.tsx'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y'],
  framework: '@storybook/react-vite',
  staticDirs: [
    { from: '../../docs/public', to: '/' },
    { from: `${pkg('@syntelnet/brand')}/svg`, to: '/brand' },
    { from: `${pkg('@fontsource-variable/inter')}/files`, to: '/fonts/inter' },
    { from: `${pkg('@fontsource-variable/archivo')}/files`, to: '/fonts/archivo' },
  ],
  managerHead: (head) => `${head}\n${readFileSync(join(docs, 'manager-head.html'), 'utf8')}`,
  docs: { defaultName: 'Visão geral' },
  // A mesma ordem do menu da documentação principal
  storySorts: [{ order: ['Framework Playground', ['Laboratório', 'Receitas', 'Casca', 'Composição', 'Temas e isolamento', 'Planejamento'], 'Componentes', 'Padrões', 'Extras', 'Modelos'] }],
  features: { sidebarOnboardingChecklist: false, menuOnboardingChecklist: false },
  core: { disableTelemetry: true, disableWhatsNewNotifications: true },
  // JSX sem import do React em todos os arquivos, também nos que ficam fora desta pasta (a moldura, o pacote e o exemplo).
  // As entradas públicas do pacote apontam para o código, como nas outras histórias: sem dist velho e com uma cópia só
  viteFinal: (config) => ({
    ...config,
    esbuild: { ...config.esbuild, jsx: 'automatic' },
    plugins: [examplePackages(join(here, '..')), ...(config.plugins ?? [])],
    resolve: { ...config.resolve, alias: [
      ...(Array.isArray(config.resolve?.alias) ? config.resolve.alias : Object.entries(config.resolve?.alias ?? {}).map(([find, replacement]) => ({ find, replacement }))),
      { find: /^@syntelnet\/ui-react$/, replacement: join(here, '../../../packages/ui-react/src/index.ts') },
      { find: /^@syntelnet\/ui-react\/experimental$/, replacement: join(here, '../../../packages/ui-react/src/experimental/index.ts') },
      { find: /^@syntelnet\/ui-react\/chart-panel$/, replacement: join(here, '../../../packages/ui-react/src/blocks/chart-panel/index.ts') },
      { find: /^@syntelnet\/ui-react\/date-picker$/, replacement: join(here, '../../../packages/ui-react/src/components/date-picker/index.ts') },
      { find: /^@syntelnet\/ui-react\/explainer$/, replacement: join(here, '../../../packages/ui-react/src/explainer/index.ts') },
    ] },
  }),
}
