import { ref } from 'vue'
import { PinInput } from '.'

// Quando usar, quando não, teclado e textos: aparece antes dos exemplos
const guide = {
  use: 'Código curto recebido por e-mail ou mensagem, uma casa por caractere: verificação em duas etapas, confirmação de e-mail.',
  avoid: 'Para senha, `PasswordInput`. Para códigos longos ou com letras e traços, `Input` ou `MaskedInput`.',
  keyboard: [
    ['Digitar', 'Preenche e passa à próxima casa'],
    ['Backspace', 'Apaga e volta uma casa'],
    ['Setas', 'Andam pelas casas'],
    ['Colar', 'Preenche todas as casas'],
  ],
  content: 'Diga onde está o código e quanto vale: **Enviamos um código de 6 números para o seu e-mail. Ele vale por 10 minutos.**',
}

export default {
  id: 'componentes-pininput',
  title: 'Componentes/Formulários/PinInput',
  tags: ['stable'],
  component: PinInput,
  parameters: { docs: { guide, description: { component: 'Código de verificação com uma casa por número. Colar preenche tudo; o celular oferece o código recebido. Emite `complete` quando termina, para enviar sem botão.' } } },
}

const render = (props = {}) => () => ({
  components: { PinInput },
  setup: () => ({ value: ref(props.value ?? ''), done: ref(''), props }),
  template: `
    <div class="space-y-3">
      <p class="text-xs text-muted-foreground" aria-hidden="true">Código do aplicativo autenticador</p>
      <PinInput v-model="value" :invalid="props.invalid" :disabled="props.disabled" label="Código do aplicativo autenticador" @complete="done = $event" />
      <p v-if="props.invalid" class="text-xs text-error">Código incorreto ou vencido. Gere um novo no aplicativo.</p>
      <p class="text-xs text-muted-foreground" role="status">{{ done ? 'Enviado: ' + done : 'Valor: ' + (value || 'vazio') }}</p>
    </div>`,
})

export const Vazio = { render: render() }
export const Preenchido = { render: render({ value: '482913' }) }
export const ComErro = { name: 'Com erro', render: render({ value: '111111', invalid: true }) }
export const Desabilitado = { render: render({ value: '48', disabled: true }) }
