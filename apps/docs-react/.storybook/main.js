import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { alias, figures, pieces, root } from '../../docs/.storybook/identity/config.js'
import { bootScript, dataScript, navigation, ORDER } from '../../docs/.storybook/navigation.js'
import { docsAddon, PAGES } from '../../docs/.storybook/pages.js'
import { examplePackages } from '../../docs/src/playground/vite.js'

const here = dirname(fileURLToPath(import.meta.url))
// A moldura (cores, nome e ícone) é a mesma da documentação principal
const docs = join(here, '../../docs/.storybook')

// Cada entrada pública do pacote, no código dela: @syntelnet/ui-react/button em src/components/button/index.ts
const ui = join(here, '../../../packages/ui-react')
const entries = Object.entries(JSON.parse(readFileSync(join(ui, 'package.json'), 'utf8')).exports).flatMap(([path, { default: file } = {}]) => {
  const source = file?.endsWith('.js') && path !== '.' && join(ui, file.replace('./dist/', 'src/').replace(/\.js$/, ''))
  if (!source) return []
  return { find: new RegExp(`^@syntelnet/ui-react/${path.slice(2).replace('*', '(.+)')}$`), replacement: source.includes('*') ? source.replace('*', '$1') : `${source}.${existsSync(`${source}.tsx`) ? 'tsx' : 'ts'}` }
})

/** @type { import('@storybook/react-vite').StorybookConfig } */
export default {
  stories: [
    ...PAGES,
    '../src/**/*.stories.tsx',
    ...pieces('ui-react', 'tsx'),
  ],
  addons: [docsAddon, '@storybook/addon-a11y'],
  framework: '@storybook/react-vite',
  // As imagens de exemplo e o índice em texto e em dados, os mesmos: os caminhos valem nas duas documentações
  staticDirs: ['../../docs/public', '../../docs/.catalog'],
  managerHead: (head, { configType }) => `${head}\n${readFileSync(join(docs, 'manager-head.html'), 'utf8')}\n${bootScript(navigation('react', configType))}`,
  previewHead: (head, { configType }) => `${head ?? ''}\n${dataScript(navigation('react', configType))}`,
  docs: { defaultName: 'Visão geral' },
  storySorts: [{ method: 'alphabetical', locales: 'pt-BR', order: ORDER }],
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
      alias,
      root('ui-react', 'ts'),
      figures(join(here, '../src/figures/index.tsx')),
      ...entries,
    ] },
  }),
}
