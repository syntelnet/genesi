import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const pkg = (name) => join(here, '../node_modules', name)
// A moldura (fontes, cores e logotipo do menu) é a mesma da documentação principal
const docs = join(here, '../../docs/.storybook')

/** @type { import('@storybook/react-vite').StorybookConfig } */
export default {
  stories: ['../../../packages/ui-react/src/**/*.stories.tsx'],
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
  storySorts: [{ order: ['Componentes', 'Padrões', 'Extras', 'Modelos'] }],
  features: { sidebarOnboardingChecklist: false, menuOnboardingChecklist: false },
  core: { disableTelemetry: true, disableWhatsNewNotifications: true },
  // JSX sem import do React em todos os arquivos, também nos que ficam fora desta pasta (a moldura e o pacote)
  viteFinal: (config) => ({ ...config, esbuild: { ...config.esbuild, jsx: 'automatic' } }),
}
