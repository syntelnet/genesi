import { Switch } from '.'
import FormField from '../../blocks/form-field/FormField.vue'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Ligar e desligar algo que vale na hora, sem botão de salvar.',
  avoid: 'Num formulário que é salvo depois, `Checkbox`. Para escolher entre duas opções que não são "ligado/desligado", `RadioGroup` ou `ContentSwitcher`.',
  keyboard: [
    ['Tab', 'Chega à chave'],
    ['Espaço', 'Liga e desliga'],
  ],
  content: 'O rótulo diz o que a chave liga (**Cadastro aberto**), não a ação ("Abrir cadastro"). Em tela de configuração, use o padrão `SwitchField`, que mostra o retorno de salvo.',
  recipe: 'switch',
  anatomy: {
    root: 'O trilho: fundo ligado, fundo desligado e o anel de foco.',
    thumb: 'A bolinha que desliza.',
  },
  limits: 'Um tamanho e nenhuma cor por propriedade. Não há estado de salvando: use `SwitchField`, que o mostra. O rótulo não vem junto: use `FormField` com `inline`.',
}

export default {
  id: 'componentes-switch',
  title: 'Componentes/Formulários/Switch',
  tags: ['stable'],
  component: Switch,
  parameters: { docs: { guide, description: { component: 'Liga e desliga algo que vale na hora, como abrir as inscrições. Em telas de configuração, use o bloco `SwitchField`, que traz nome, explicação, "Ligado/Desligado" escrito e o estado de salvando.' } } },
}

export const Estados = {
  render: () => ({
    components: { Switch, FormField },
    template: `<div class="space-y-5">
      <FormField label="Inscrições abertas" inline v-slot="{ field }"><Switch v-bind="field" :default-value="true" /></FormField>
      <FormField label="Convites por link" description="Desligado, o botão some para toda a equipe." inline v-slot="{ field }"><Switch v-bind="field" /></FormField>
      <FormField label="Sem permissão para mudar" inline v-slot="{ field }"><Switch v-bind="field" disabled /></FormField>
    </div>`,
  }),
}
