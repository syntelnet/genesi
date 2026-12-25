import { GenesiProvider } from '../../../packages/ui-react/src/lib/genesi'
import { applyTheme, shared } from '../../docs/.storybook/shared.js'
import '../../docs/.storybook/frame.css'
import '../../docs/.storybook/docs.css'
import '../../../packages/ui-react/rich-text.css'

// Nas histórias, os links do app não saem da página: o projeto real passa o do seu roteador ao provedor
const StoryLink = ({ href, children, onClick, ...rest }) => (
  <a href={href} {...rest} onClick={(event) => { event.preventDefault(); onClick?.(event) }}>{children}</a>
)

/** @type { import('@storybook/react-vite').Preview } */
// Sem espalhar o objeto comum (...shared) aqui: o Storybook lê as tags sem rodar o arquivo (ver a do Vue)
export default {
  tags: ['autodocs'],
  // Para a página de cada componente apontar para a versão Vue, onde fica o guia de uso
  parameters: { ...shared.parameters, framework: 'React' },
  globalTypes: shared.globalTypes,
  initialGlobals: shared.initialGlobals,
  decorators: [
    (Story, { globals }) => {
      applyTheme(globals)
      return (
        <GenesiProvider link={StoryLink} visit={() => {}}>
          <Story />
        </GenesiProvider>
      )
    },
  ],
}
