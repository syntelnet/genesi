import FormActions from './FormActions.vue'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Fim de todo formulário de tela: situação (salvando, salvo), Cancelar e Salvar, com a pergunta antes de sair sem salvar.',
  avoid: 'Em janela, `FormDialog`, que já traz os botões. Para a ação principal de uma tela sem formulário, `PageHeader`.',
  keyboard: [
    ['Enter', 'Envia, num campo do formulário'],
    ['Tab', 'Chega aos botões'],
  ],
  content: 'Botão principal com o verbo da tarefa (**Salvar alterações**, **Cadastrar**). O secundário é **Cancelar**.',
}

export default {
  id: 'padrões-formactions',
  title: 'Padrões e exemplos/Formulários/FormActions',
  tags: ['stable'],
  component: FormActions,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Fim do formulário: situação, Cancelar e Salvar. Recebe o `useForm` do Inertia (`:form="form"`) e lê dele se há alteração, se está salvando e se acabou de salvar. Com alteração pendente, pergunta antes de sair da tela. `sticky` prende a barra ao pé da janela, para formulários longos. Sem `guard` nas histórias, para não abrir a pergunta ao navegar pela documentação.',
      },
    },
  },
  args: { guard: false, cancelHref: '#' },
}

const render = (args) => ({
  components: { FormActions },
  setup: () => ({ args }),
  template: '<form @submit.prevent><FormActions v-bind="args" /></form>',
})

export const SemAlteracao = { name: 'Sem alteração', render }
export const ComAlteracao = { name: 'Com alteração', args: { dirty: true }, render }
export const Salvando = { args: { dirty: true, loading: true }, render }
export const Salvo = { args: { saved: true }, render }
export const Criacao = { name: 'Criação', args: { submitLabel: 'Cadastrar cliente', dirty: true }, render }

export const Fixa = {
  name: 'Presa ao pé da janela',
  args: { dirty: true, sticky: true },
  render: (args) => ({
    components: { FormActions },
    setup: () => ({ args }),
    template: `<form @submit.prevent class="space-y-4">
      <p v-for="n in 12" :key="n" class="text-sm text-muted-foreground">Campo {{ n }} do formulário longo.</p>
      <FormActions v-bind="args" />
    </form>`,
  }),
}
