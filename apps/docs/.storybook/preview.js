import { addons } from 'storybook/preview-api'
import { GLOBALS_UPDATED, SET_GLOBALS } from 'storybook/internal/core-events'
import { DocsPage, ThemedDocsContainer } from './DocsPage.jsx'
import { h } from 'vue'
import { setup } from '@storybook/vue3-vite'
import { genesi } from '@syntelnet/ui-vue/lib/genesi'
import './frame.css'
import './docs.css'

// Nas histórias, os links do app não saem da página: o projeto real passa o do seu roteador ao plugin
const StoryLink = (_, { attrs, slots }) =>
  h('a', { ...attrs, onClick: (event) => { event.preventDefault(); attrs.onClick?.(event) } }, slots.default?.())
setup((app) => app.use(genesi({ link: StoryLink, visit: () => {} })))

// Tema claro ou escuro também nas páginas só de texto, que não passam pelo decorator das histórias
// Preto e branco: confere que nada depende só da cor (situação, gráfico, link). No <html>, o filtro não muda o
// que fica preso na janela
const applyTheme = (globals) => {
  document.documentElement.classList.toggle('dark', globals?.theme === 'dark')
  document.documentElement.style.filter = globals?.color === 'gray' ? 'grayscale(1)' : ''
}
const channel = addons.getChannel()
channel.on(SET_GLOBALS, ({ globals }) => applyTheme(globals))
channel.on(GLOBALS_UPDATED, ({ globals }) => applyTheme(globals))

/** @type { import('@storybook/vue3-vite').Preview } */
export default {
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    // Idioma das páginas e dos exemplos, para leitores de tela e tradutores
    htmlLang: 'pt-BR',
    controls: { expanded: true, sort: 'requiredFirst' },
    backgrounds: { disable: true },
    docs: {
      lang: 'pt-BR',
      container: ThemedDocsContainer,
      page: DocsPage,
      toc: { headingSelector: 'h2, h3', ignoreSelector: '.toc-ignore, .docs-story *', title: 'Nesta página' },
    },
    // Larguras em que todo componente é conferido
    viewport: {
      options: {
        mobile: { name: 'Celular · 390', styles: { width: '390px', height: '844px' }, type: 'mobile' },
        tablet: { name: 'Tablet · 768', styles: { width: '768px', height: '1024px' }, type: 'tablet' },
        notebook: { name: 'Notebook · 1024', styles: { width: '1024px', height: '768px' }, type: 'desktop' },
        desktop: { name: 'Computador · 1440', styles: { width: '1440px', height: '900px' }, type: 'desktop' },
      },
    },
  },
  globalTypes: {
    theme: {
      description: 'Tema',
      toolbar: { icon: 'mirror', dynamicTitle: true, items: [{ value: 'light', icon: 'sun', title: 'Tema claro' }, { value: 'dark', icon: 'moon', title: 'Tema escuro' }] },
    },
    color: {
      description: 'Cor',
      toolbar: { icon: 'contrast', dynamicTitle: true, items: [{ value: 'color', icon: 'contrast', title: 'Colorido' }, { value: 'gray', icon: 'eyeclose', title: 'Preto e branco' }] },
    },
  },
  initialGlobals: { theme: 'light', color: 'color' },
  decorators: [
    (story, { globals }) => {
      applyTheme(globals)
      return story()
    },
  ],
}
