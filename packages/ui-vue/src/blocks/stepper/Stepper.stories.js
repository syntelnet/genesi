import { ref } from 'vue'
import Stepper from './Stepper.vue'
import { Button } from '../../components/button'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Etapas de um fluxo em ordem: cadastro em partes, importação de dados, configuração inicial.',
  avoid: 'Para conteúdos sem ordem, `Tabs`. Fluxo de duas etapas não precisa de indicador.',
  keyboard: [
    ['Tab', 'Passa pelas etapas já feitas'],
    ['Enter', 'Volta à etapa'],
  ],
  content: 'Nome curto de cada etapa, como substantivo (**Dados**, **Endereço**, **Revisão**). Para frente, só pelo botão do formulário.',
}

export default {
  id: 'padrões-stepper',
  title: 'Componentes/Navegação/Stepper',
  tags: ['stable'],
  component: Stepper,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Etapas de um fluxo, no modelo do Carbon: uma faixa por etapa, cheia até a atual. Volta-se a uma etapa já feita clicando nela; para frente, só pelo botão do formulário, que valida antes de avançar. No celular, com mais de 3 etapas, mostra "Etapa 2 de 4" e o nome da atual.',
      },
    },
  },
}

const flow = (steps, start = 1) => () => ({
  components: { Stepper, Button },
  setup: () => ({ step: ref(start), steps }),
  template: `<div class="max-w-3xl space-y-8">
    <Stepper v-model:current="step" :steps="steps" label="Etapas do cadastro" />
    <div class="flex gap-2">
      <Button variant="outline" :disabled="step === 0" @click="step--">Voltar</Button>
      <Button :disabled="step === steps.length - 1" @click="step++">Continuar</Button>
    </div>
  </div>`,
})

export const TresEtapas = { name: 'Três etapas', render: flow(['Seus dados', 'Endereço', 'Acesso']) }
export const ComDescricao = {
  name: 'Com descrição',
  render: flow([
    { label: 'Arquivo', description: 'Planilha com os contatos' },
    { label: 'Conferência', description: 'Erros e duplicadas' },
    { label: 'Importação', description: 'Envio e resultado' },
  ], 0),
}
export const QuatroEtapas = { name: 'Quatro etapas (compacta no celular)', render: flow(['Conta', 'Dados da organização', 'Endereço', 'Fotos'], 2) }
