import { ref } from 'vue'
import FieldGroup from '../../blocks/field-group/FieldGroup.vue'
import { RadioGroup, RadioGroupItem } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Escolha única entre duas a seis opções, todas à vista, quando a diferença entre elas precisa ser lida.',
  avoid: 'Mais de seis opções: `Select` ou `Combobox`. Para ligar e desligar algo na hora, `Switch`. Para trocar a forma de ver, `ContentSwitcher`.',
  keyboard: [
    ['Tab', 'Chega à opção escolhida'],
    ['Setas', 'Trocam a escolha'],
    ['Espaço', 'Escolhe a opção em foco'],
  ],
  content: 'Opções paralelas, que começam da mesma forma. A pergunta vai na legenda do `FieldGroup`. Com uma opção recomendada, ela vem primeiro.',
  recipe: 'radioGroup',
  anatomy: {
    root: 'O grupo: a direção e o espaço entre as opções.',
    item: 'A opção inteira, com texto e círculo. É a área que se toca, e pode virar um cartão.',
    control: 'O círculo.',
    indicator: 'A bolinha da opção escolhida.',
    label: 'O nome da opção.',
    description: 'A explicação, sob o nome.',
  },
  choices: [
    ['Uma opção embaixo da outra', { orientation: 'vertical' }],
    ['Opções lado a lado, com nomes curtos', { orientation: 'horizontal' }],
  ],
  limits: 'Não há variante de cartão nem de botão por propriedade: a opção vira cartão pela receita da parte `item`, numa identidade, o que ainda é experimental. O nome da opção aceita conteúdo próprio no lugar do texto, mas `label` continua obrigatório. Não dá para desmarcar tudo depois da primeira escolha: ofereça **Nenhuma** como opção.',
}

export default {
  id: 'componentes-radiogroup',
  title: 'Componentes/Formulários/RadioGroup',
  tags: ['stable'],
  component: RadioGroup,
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Escolha única entre poucas opções, todas à vista. Use dentro de `FieldGroup` (legenda, ajuda e erro). Setas trocam a escolha; Tab sai do grupo. Mais de seis opções: `Select` ou `Combobox`.',
      },
    },
  },
}

const render = (props = {}) => () => ({
  components: { RadioGroup, RadioGroupItem, FieldGroup },
  setup: () => ({ value: ref(props.value ?? 'team'), props }),
  template: `
    <FieldGroup legend="Tipo de conta" :description="props.description" :error="props.error" v-slot="{ field }">
      <RadioGroup v-model="value" v-bind="field" :orientation="props.orientation" :disabled="props.disabled">
        <RadioGroupItem value="personal" label="Pessoal" :description="props.descriptions ? 'Só você usa' : ''" />
        <RadioGroupItem value="team" label="Equipe" :description="props.descriptions ? 'Até 20 pessoas' : ''" />
        <RadioGroupItem value="organization" label="Organização" :description="props.descriptions ? 'Várias equipes, com permissões' : ''" :disabled="props.oneDisabled" />
      </RadioGroup>
    </FieldGroup>`,
})

export const Padrao = { name: 'Padrão', render: render() }
export const ComDescricao = { name: 'Com descrição', render: render({ descriptions: true, description: 'Define o que a organização vê no painel.' }) }
export const Horizontal = { render: render({ orientation: 'horizontal' }) }
export const ComErro = { name: 'Com erro', render: render({ value: '', error: 'Escolha o tipo de conta.' }) }
export const Desabilitado = { render: render({ disabled: true }) }
export const OpcaoDesabilitada = { name: 'Uma opção desabilitada', render: render({ oneDisabled: true, descriptions: true }) }
export const TextoComprido = {
  name: 'Texto comprido, em coluna estreita',
  render: () => ({
    components: { RadioGroup, RadioGroupItem, FieldGroup },
    setup: () => ({ value: ref('all') }),
    template: `<div class="max-w-64">
      <FieldGroup legend="Quem recebe os avisos" v-slot="{ field }">
        <RadioGroup v-model="value" v-bind="field">
          <RadioGroupItem value="all" label="Todas as pessoas da organização, inclusive convidadas" description="Quem entrou por convite também recebe, até o acesso terminar." />
          <RadioGroupItem value="admins" label="Só administradores" />
        </RadioGroup>
      </FieldGroup>
    </div>`,
  }),
}
