import { reactive } from 'vue'
import FormField from '../../blocks/form-field/FormField.vue'
import { MaskedInput } from '.'

// Exemplo de máscara própria do projeto: número de série em grupos de 4, com o último grupo de tamanho livre
const maskSerial = (text) => (text.toUpperCase().replace(/[^0-9A-Z]/g, '').match(/.{1,4}/g) ?? []).join('-')

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Campo com formato fixo, que se formata enquanto se digita: documento, telefone, código postal, placa.',
  avoid: 'Para número com conta (quantidade, preço), `NumberInput`. Para data e hora, `DatePicker` e `TimeInput`.',
  content: 'O exemplo vai no `placeholder` com o formato completo; o erro diz o que falta: **Telefone incompleto. Use DDD e número.** A máscara só formata: validar é com o projeto.',
}

export default {
  id: 'componentes-maskedinput',
  title: 'Componentes/Formulários/MaskedInput',
  tags: ['stable'],
  component: MaskedInput,
  args: { mask: '0000 0000 0000 0000', modelValue: '' },
  parameters: {
    docs: {
      guide,
      description: {
        component:
          'Campo com máscara enquanto digita, sem jogar o cursor para o fim quando a pessoa corrige no meio. O formato vem do projeto: um padrão em `mask` (`0` número, `A` letra, `*` os dois; o resto entra sozinho) ou uma função `(texto) => texto formatado`. Teclado do celular (`inputmode`), exemplo (`placeholder`) e preenchimento automático vão como atributos. A máscara só formata: validar o valor é com o projeto, no campo e no servidor.',
      },
    },
  },
}

export const Padrao = {
  name: 'Padrão',
  render: (args) => ({
    components: { MaskedInput, FormField },
    setup: () => ({ args }),
    template: `<div class="max-w-sm"><FormField label="Número do cartão" v-slot="{ field }">
      <MaskedInput v-bind="field" v-model="args.modelValue" :mask="args.mask" inputmode="numeric" autocomplete="cc-number" placeholder="0000 0000 0000 0000" />
    </FormField></div>`,
  }),
}

export const Formatos = {
  parameters: { docs: { description: { story: 'Padrões com números, letras e os dois, e uma função própria para o formato que o padrão não descreve.' } } },
  render: () => ({
    components: { MaskedInput, FormField },
    setup: () => ({ form: reactive({ order: 'abc1234', code: '', serial: 'a1b2c3d4e5', expiry: '' }), maskSerial }),
    template: `<div class="grid max-w-3xl gap-6 sm:grid-cols-2">
      <FormField label="Código do pedido" description="Três letras e quatro números." v-slot="{ field }">
        <MaskedInput v-bind="field" v-model="form.order" mask="AAA-0000" autocapitalize="characters" placeholder="ABC-1234" />
      </FormField>
      <FormField label="Código de acesso" v-slot="{ field }">
        <MaskedInput v-bind="field" v-model="form.code" mask="****-****" autocapitalize="characters" placeholder="XXXX-XXXX" />
      </FormField>
      <FormField label="Número de série" description="Função própria: grupos de 4, sem limite." v-slot="{ field }">
        <MaskedInput v-bind="field" v-model="form.serial" :mask="maskSerial" autocapitalize="characters" />
      </FormField>
      <FormField label="Validade" v-slot="{ field }">
        <MaskedInput v-bind="field" v-model="form.expiry" mask="00/00" inputmode="numeric" autocomplete="cc-exp" placeholder="MM/AA" />
      </FormField>
      <FormField label="Desabilitado" v-slot="{ field }">
        <MaskedInput v-bind="field" model-value="ABC-1234" mask="AAA-0000" disabled />
      </FormField>
    </div>`,
  }),
}
