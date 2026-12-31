import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { compat, pieces } from './identity/config.js'
import { bootScript, dataScript, navigation, ORDER } from './navigation.js'
import { docsAddon, PAGES } from './pages.js'

const here = dirname(fileURLToPath(import.meta.url))

/** @type { import('@storybook/vue3-vite').StorybookConfig } */
export default {
  stories: [
    ...PAGES,
    '../src/{playground,demos}/**/*.stories.js',
    ...pieces('ui-vue', 'js'),
    // As páginas da marca ficam fora do site: só a conferência do publicado as abre
    ...(compat ? ['../src/brand/*.mdx'] : []),
  ],
  addons: [docsAddon, '@storybook/addon-a11y'],
  framework: '@storybook/vue3-vite',
  staticDirs: [
    // O ícone da aba e as imagens de exemplo das histórias (./exemplos/...), sem nada de cliente
    '../public',
    // O índice em texto e em dados (catalog.json, llms.txt e llms/), gerado antes por scripts/catalog.mjs: arquivos comuns, para quem lê
    // sem navegador
    '../.catalog',
    // Os logotipos, só para as páginas da marca
    ...(compat ? [{ from: '../node_modules/@syntelnet/brand/svg', to: '/brand' }] : []),
  ],
  docs: { defaultName: 'Visão geral' },
  // Cada tecnologia tem a documentação inteira, com as mesmas páginas e o mesmo menu; o seletor, no topo, troca de uma para a outra
  managerHead: (head, { configType }) => `${head}\n${bootScript(navigation('vue', configType))}`,
  previewHead: (head, { configType }) => `${head ?? ''}\n${dataScript(navigation('vue', configType))}`,
  storySorts: [{ method: 'alphabetical', locales: 'pt-BR', order: ORDER }],
  // Sem a lista de primeiros passos do próprio Storybook: esta documentação tem a sua
  features: { sidebarOnboardingChecklist: false, menuOnboardingChecklist: false },
  core: {
    disableTelemetry: true,
    disableWhatsNewNotifications: true,
    builder: { name: '@storybook/builder-vite', options: { viteConfigPath: `${here}/vite.config.js` } },
  },
}
