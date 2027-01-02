import Notice from './Notice.vue'
import { Button } from '../../components/button'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Aviso que faz parte da tela e fica até a situação mudar: cadastro pendente, prazo, tarefa que parou.',
  avoid: 'Para confirmar o que acabou de acontecer, `toast`. Para erro de um campo, o `error` do `FormField`. Antes de apagar, `ConfirmDialog`.',
  content: 'O que está acontecendo e o que fazer, com a ação ao lado: **O cadastro está incompleto. Complete os dados para publicar.** Um aviso por vez.',
}

export default {
  id: 'padrões-notice',
  title: 'Componentes/Feedback/Notice',
  tags: ['stable'],
  component: Notice,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Aviso que faz parte da tela e fica até a situação mudar: cadastro pendente, prazo, importação que parou. Pode ter uma ação (`#action`). O fundo e os textos vêm dos papéis suaves da situação, como `warning-soft`; sem eles, é a camada com os textos de sempre.',
      },
    },
  },
}

export const Tipos = {
  render: () => ({
    components: { Notice, Button },
    template: `<div class="space-y-4">
      <Notice>O cadastro fecha em 30 de abril.</Notice>
      <Notice status="success" title="Cadastro completo">O perfil já aparece para a equipe.</Notice>
      <Notice status="warning" title="Falta o telefone">Sem ele, a equipe não consegue entrar em contato.<template #action><Button size="sm" variant="outline">Preencher telefone</Button></template></Notice>
      <Notice status="error" title="A importação parou na linha 42">O e-mail dessa linha não é válido. Os 41 contatos anteriores foram cadastrados.</Notice>
    </div>`,
  }),
}

export const TextoLongo = {
  name: 'Texto em várias linhas',
  render: () => ({
    components: { Notice },
    template: `<div class="max-w-sm space-y-4">
      <Notice status="error">Não foi possível fazer a verificação de segurança. Recarregue a página e tente de novo.</Notice>
      <Notice status="warning" title="A página expirou">Ficou muito tempo aberta. Tente de novo.</Notice>
    </div>`,
  }),
}
