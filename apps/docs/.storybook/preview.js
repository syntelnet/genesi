import { applyTheme, shared } from './shared.js'
import { h } from 'vue'
import { setup } from '@storybook/vue3-vite'
import { genesi } from '@syntelnet/ui-vue/lib/genesi'
import './frame.css'
import '#identity'
import './docs.css'

// Nas histórias, os links do app não saem da página: o projeto real passa o do seu roteador ao plugin
const StoryLink = (_, { attrs, slots }) =>
  h('a', { ...attrs, onClick: (event) => { event.preventDefault(); attrs.onClick?.(event) } }, slots.default?.())
setup((app) => app.use(genesi({ link: StoryLink, visit: () => {} })))

/** @type { import('@storybook/vue3-vite').Preview } */
// Sem espalhar o objeto comum (...shared): o Storybook lê as tags daqui sem rodar o arquivo, e com o espalhamento não
// as encontra, e as páginas dos componentes (autodocs) somem
export default {
  tags: ['autodocs'],
  parameters: shared.parameters,
  globalTypes: shared.globalTypes,
  initialGlobals: shared.initialGlobals,
  decorators: [
    (story, { globals }) => {
      applyTheme(globals)
      return story()
    },
  ],
}
