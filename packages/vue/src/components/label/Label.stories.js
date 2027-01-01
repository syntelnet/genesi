import { Label } from '.'
import { Input } from '../input'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Rótulo de um campo dentro de uma peça que monta o próprio campo.',
  avoid: 'Nas telas, `FormField`, que já liga rótulo, ajuda e erro ao campo. Para um grupo de opções, `FieldGroup`.',
  content: 'Curto e sem dois-pontos: **E-mail**, **Data de início**. O que é opcional leva **(opcional)**.',
}

export default {
  id: 'componentes-label',
  title: 'Componentes/Formulários/Label',
  tags: ['stable'],
  component: Label,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Rótulo de um campo. **Nas telas, use `FormField`**: ele já põe o rótulo, a ajuda, o erro e o "(opcional)", e liga tudo ao campo. `Label` sozinho só serve dentro de peças e blocos que montam o próprio campo. Em vez de `Label` + `Input` + mensagem de erro solta, use um `FormField`.',
      },
    },
  },
}

export const Padrao = {
  name: 'Padrão',
  render: () => ({
    components: { Label, Input },
    template: '<div class="grid max-w-sm gap-2"><Label for="nome-completo">Nome completo</Label><Input id="nome-completo" /></div>',
  }),
}
